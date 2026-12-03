const IDLE_MS = 60_000;
const MIN_VISIT_MS = 1500;

function openHistory() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('flipflop-reading', 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore('history', {keyPath: ['reader', 'id']}).createIndex('reader', 'reader');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function trackReading(feed, posts) {
  const database = openHistory().catch(() => null);
  const catalog = new Map(posts.map(post => [post.id, post]));
  const modal = document.querySelector('#auth-modal');
  let reader = 'device', active = null, start = 0, credited = false;
  let lastInput = performance.now(), pending = 0, focused = document.hasFocus();

  const pauseKey = owner => 'flipflop-reading-paused:' + owner;
  const isPaused = owner => localStorage.getItem(pauseKey(owner)) === '1';

  async function setPaused(paused) {
    const owner = reader;
    active = null;
    credited = false;
    if (!paused) {
      localStorage.removeItem(pauseKey(owner));
      activity();
      return;
    }
    localStorage.setItem(pauseKey(owner), '1');
    const db = await database;
    if (!db) throw new Error('Histórico indisponível');
    await new Promise((resolve, reject) => {
      const tx = db.transaction('history', 'readwrite');
      const cursor = tx.objectStore('history').index('reader').openCursor(owner);
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (row) { row.delete(); row.continue(); }
      };
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error);
    });
  }
  window.addEventListener('storage', event => {
    if (event.key === pauseKey(reader)) { active = null; sample(); }
  });

  async function save(owner, id, ms, first) {
    const db = await database;
    if (!db || isPaused(owner)) return;
    const store = db.transaction('history', 'readwrite').objectStore('history');
    const request = store.get([owner, id]);
    request.onsuccess = () => {
      const row = request.result || {reader: owner, id, ms: 0, visits: 0};
      row.ms += Math.round(ms);
      if (first) row.visits++;
      store.put(row);
    };
  }
  function flush(now) {
    const ms = Math.min(now, lastInput + IDLE_MS) - start;
    if (active && ms > 0 && (credited || ms >= MIN_VISIT_MS)) {
      save(reader, active, ms, !credited).catch(() => {});
      credited = true;
      start = now;
    }
  }
  function visiblePost() {
    if (isPaused(reader) || !focused || document.hidden || (modal && !modal.hidden)) return null;
    const y = innerHeight / 2;
    for (const article of feed.children) {
      const rect = article.getBoundingClientRect();
      if (rect.top <= y && rect.bottom > y) return article.dataset.id || null;
    }
    return null;
  }
  function sample() {
    const now = performance.now();
    const next = now - lastInput < IDLE_MS ? visiblePost() : null;
    if (next !== active) {
      flush(now);
      active = next;
      start = now;
      credited = false;
    }
  }
  function activity() {
    if (performance.now() - lastInput >= IDLE_MS) sample();
    lastInput = performance.now();
    if (!pending) pending = requestAnimationFrame(() => { pending = 0; sample(); });
  }
  for (const event of ['scroll','pointerdown','keydown','touchstart']) {
    window.addEventListener(event, activity, {passive:true,capture:event === 'scroll'});
  }
  window.addEventListener('resize', sample);
  window.addEventListener('blur', () => { focused = false; sample(); });
  window.addEventListener('focus', () => { focused = true; activity(); });
  window.addEventListener('pagehide', () => { focused = false; sample(); });
  window.addEventListener('pageshow', () => { focused = document.hasFocus(); activity(); });
  document.addEventListener('visibilitychange', () => document.hidden ? sample() : activity());
  new MutationObserver(sample).observe(feed, {childList:true});
  if (modal) new MutationObserver(sample).observe(modal, {attributes:true, attributeFilter:['hidden']});
  setInterval(() => { sample(); flush(performance.now()); }, 5000);
  sample();
  return {
    setPaused,
    isPaused: () => isPaused(reader),
    setReader(id) {
      const next = id ? 'account:' + id : 'device';
      if (next === reader) return;
      flush(performance.now());
      active = null;
      reader = next;
      sample();
    },
    async interests() {
      if (isPaused(reader)) return [];
      flush(performance.now());
      const db = await database;
      if (!db) return [];
      const rows = await new Promise((resolve, reject) => {
        const query = db.transaction('history').objectStore('history').index('reader').getAll(reader);
        query.onsuccess = () => resolve(query.result);
        query.onerror = () => reject(query.error);
      });
      const topics = new Map();
      for (const row of rows) {
        const topic = catalog.get(row.id)?.tags[0];
        if (!topic) continue;
        const total = topics.get(topic) || {tag:topic, posts:0, seconds:0};
        total.posts++;
        total.seconds += Math.min(60, row.ms / (1000 * Math.max(1,row.visits)));
        topics.set(topic, total);
      }
      // Require more than one book and temper estimates from small samples.
      return [...topics.values()].filter(t => t.posts >= 2)
        .map(t => ({tag:t.tag, score:t.seconds / (t.posts + 2)}))
        .sort((a,b) => b.score - a.score);
    }
  };
}
