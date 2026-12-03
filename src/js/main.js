import demoVotes from './data/demo-votes.json';
import { initStories } from './stories.js';
import { createReactionLab } from './reaction-lab.js';
import {rpc, setupSharing} from './social.js';
import { trackReading } from './reading-interest.js';
import { initHarbor } from './harbor-sound.js';
import { posts } from './data/content.js';
import { getState, subscribe, toggleVote, toggleSaved, saveNote, setFilter, setView } from './state.js';
import { initAuth, subscribeAuth, signInWithGoogle, signOut } from './auth.js';
import { renderPost } from './components/post.js';

const feed = document.querySelector('#feed');
const scroller = document.querySelector('.app-shell');

const reading = trackReading(feed, posts);
const toast = document.querySelector('#toast');
const audio = document.querySelector('#audio-player');
const slides = new Map(posts.map((post) => [post.id, 0]));
let currentAudioId = null;
let toastTimer;
let currentUser = null;
const demoTotals = new Map(demoVotes.map(row => [row.item_id,row]));
let totals = new Map();
let likesRequest = 0;
let likesReady = false;
const pendingLikes = new Set();
const reactionLab = createReactionLab({rpc, user:()=>currentUser, remote:import.meta.env.VITE_MULTI_REACTIONS_REMOTE === 'true'});
const openShare = setupSharing({user:()=>currentUser,login:()=>{document.querySelector('#auth-modal').hidden=false;}});
const sharedParams = new URLSearchParams(location.search);
const sharedPost = posts.find(post=>post.id === sharedParams.get('post'));
if (sharedPost) {
  const page=Number(sharedParams.get('pagina'));
  slides.set(sharedPost.id,Number.isInteger(page) ? Math.max(0,Math.min(sharedPost.slides.length-1,page-1)) : 0);
  setView('home');setFilter('all');
}

function voteCount(id, direction, state = getState()) {
  const field = direction === 1 ? 'flips' : 'flops';
  const row = totals.get(id) || demoTotals.get(id);
  const local = !currentUser && state[direction === 1 ? 'liked' : 'disliked'].includes(id);
  return Number(row?.[field] || 0) + Number(local) + reactionLab.count(id,direction);
}
function syncLikes() {
  for (const button of feed.querySelectorAll('.card-social [data-vote]')) {
    const id = button.dataset.post, direction = Number(button.dataset.vote);
    const row = totals.get(id);
    const kind = direction === 1 ? 'Flip' : 'Flop';
    button.removeAttribute('aria-pressed');
    button.setAttribute('aria-label', 'Dar '+kind);
    const simulated = demoTotals.get(id)?.[direction === 1 ? 'flips' : 'flops'] || 0;
    const count = voteCount(id,direction);
    const description = count + ' votos' + (simulated ? ' (' + simulated + ' simulados)' : '');
    button.setAttribute('aria-description',description);
    button.title = kind + ' · ' + description;
    button.disabled = false;
    const counter = button.querySelector('[data-total]');
    if(counter) counter.textContent = count ? String(count) : '';
  }
}
function refreshVotes() {
  if (['flips','flops'].includes(getState().view)) paintFeed(getState());
  else syncLikes();
}
async function loadLikes() {
  const request=++likesRequest;
  if (!currentUser) return;
  const rows=await rpc('vote_summary');
  if(request!==likesRequest)return;
  totals=new Map(rows.map(row=>[row.item_id,row]));likesReady=true;refreshVotes();
}
async function likePost(id, direction, toggle = true) {
  if (!currentUser) {
    const chosen = getState()[direction === 1 ? 'liked' : 'disliked'].includes(id);
    if (toggle || !chosen) toggleVote(id,direction);
    return !(toggle && chosen);
  }
  if(pendingLikes.has(id))return;
  const owner=currentUser.id;
  pendingLikes.add(id);syncLikes();
  try {
    if(!likesReady)await loadLikes();
    if(currentUser?.id!==owner || !likesReady)return;
    const choice = toggle && totals.get(id)?.mine === direction ? 0 : direction;
    await rpc('set_vote',{post:id,choice});
    if(currentUser?.id!==owner)return;
    await loadLikes();
    return choice !== 0;
  } catch(err){likesReady=false;showToast(err.message);}
  finally{pendingLikes.delete(id);syncLikes();}
}

let inboxRequest=0;
async function showInbox() {
  const request=++inboxRequest, panel=document.querySelector('#route-state');
  panel.innerHTML='<h2>Mensagens</h2>';
  if(!currentUser){panel.insertAdjacentHTML('beforeend','<p>Entre para receber posts compartilhados com você.</p><button class="pill-button" data-account>Entrar</button>');return;}
  try {
    const rows=await rpc('inbox');
    if(request!==inboxRequest||getState().view!=='messages')return;
    const links=rows.flatMap(row=>{
      const post=posts.find(p=>p.id===row.item_id);
      return post ? ['<a class="inbox-post" href="?post='+encodeURIComponent(post.id)+'"><small>'+esc(row.sender_name||'Leitor do Flip Flop')+'</small>'+esc(post.title)+'</a>'] : [];
    });
    panel.insertAdjacentHTML('beforeend',links.join('') || '<p>Os posts que enviarem para você aparecem aqui.</p>');
  } catch(err){if(request===inboxRequest && getState().view==='messages')panel.append(err.message);}
}

const esc = (value) => value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
}

function visiblePosts(state) {
  let list = sharedPost && state.view === 'home' ? [sharedPost,...posts.filter(p=>p!==sharedPost)] : [...posts];
  if (state.view === 'saved') list = list.filter((post) => state.saved.includes(post.id) || Boolean(state.notes?.[post.id]?.trim()));
  if (state.view === 'flips' || state.view === 'flops') {
    const score = post => {
      const balance = voteCount(post.id,1,state) - voteCount(post.id,-1,state);
      return state.view === 'flips' ? balance : -balance;
    };
    list = list.filter(post => score(post) > 0).sort((a,b) => score(b) - score(a));
  }
  if (state.filter === 'audio') list = list.filter((post) => post.kind === 'audio');
  if (state.filter === 'ideas') list = list.filter((post) => post.kind !== 'audio');
  return list;
}

function renderFeed(state, animate = false) {
  if (animate && feed.children.length) {
    feed.classList.add('is-leaving');
    window.setTimeout(() => paintFeed(getState()), 180);
  } else paintFeed(state);
}
function paintFeed(state) {
  let list = visiblePosts(state);
  const empty = {flips:'Nenhum post com mais Flips por aqui.',flops:'Nenhum post com mais Flops por aqui.',saved:'Você ainda não guardou nenhum post.'};
  feed.innerHTML = list.length ? list.map(post => renderPost(post,state)).join('') : `<div class="empty-state"><h3>${empty[state.view] || 'Nenhum post por aqui.'}</h3><button class="pill-button" data-view="home">Voltar ao início</button></div>`;
  feed.classList.remove('is-leaving');
  bindSlidePositions();
  syncPlayer();
  syncLikes();
  if (currentAudioId && !feed.querySelector('[data-id="' + currentAudioId + '"]')) audio.pause();
}
function bindSlidePositions() {
  feed.querySelectorAll('[data-deck]').forEach(deck => arrangeDeck(deck, slides.get(deck.dataset.deck) || 0));
}
function arrangeDeck(deck, index, direction = 1) {
  const cards = [...deck.querySelector('.deck-stack').children];
  cards.forEach((card, i) => {
    const depth = ((i - index) * direction + cards.length) % cards.length;
    card.style.setProperty('--depth', depth);
    card.style.zIndex = 2 * (cards.length - depth);
    card.inert = depth !== 0;
  });
  deck.querySelectorAll('.story-bars [data-page]').forEach((button,page) => {
    button.setAttribute('aria-current',String(page === index));
    button.firstElementChild.style.setProperty('--fill',page < index ? 1 : 0);
  });

}

function applyView(state, animate = false) {
  document.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === state.view));
  const nav = document.querySelector('.mobile-nav');
  const tabs = [...nav.querySelectorAll('[data-view]')];
  const selected = tabs.findIndex(tab => tab.dataset.view === state.view);
  nav.style.setProperty('--tab-count',tabs.length);
  nav.toggleAttribute('data-no-selection',selected < 0);
  if (selected >= 0) nav.style.setProperty('--selected-tab',selected);
  tabs.forEach((tab,index) => {
    if (index === selected) tab.setAttribute('aria-current','page');
    else tab.removeAttribute('aria-current');
  });
  document.body.classList.toggle('home-feed', state.view === 'home');
  const isSocialPlaceholder = ['friends', 'messages'].includes(state.view);
  document.querySelector('.feed-section').hidden = isSocialPlaceholder;
  const routeState = document.querySelector('#route-state');
  routeState.hidden = !isSocialPlaceholder;
  routeState.replaceChildren();
  if(state.view==='messages')showInbox();
  renderFeed(state, animate);
}


function navigate(view) {
  document.querySelector('#auth-modal').hidden = true;
  if (!view) return;
  setView(view);
  document.querySelector('.main-content').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function setPostFilter(filter) {
  setFilter(filter);
}

function togglePlayback(id) {
  const post = posts.find((item) => item.id === id);
  if (!post?.audioUrl) return;
  if (currentAudioId === id && !audio.paused) { audio.pause(); return; }
  const harbor = feed.querySelector('[data-harbor-sound][aria-pressed="true"]');
  if (harbor) harbor.click();
  if (currentAudioId !== id) { audio.loop = Boolean(post.trackName); audio.src = post.audioUrl; currentAudioId = id; }
  audio.play().then(() => syncPlayer()).catch(() => showToast('Não foi possível carregar este áudio agora.'));
}
function syncPlayer() {
  document.querySelectorAll('[data-play]').forEach((button) => {
    const isPlaying = button.dataset.play === currentAudioId && !audio.paused;
    const label = button.querySelector('.sound-state');
    if (label) label.textContent = isPlaying ? 'Pausar' : 'Ouvir';
    else button.textContent = isPlaying ? 'Ⅱ' : '▶';
    button.setAttribute('aria-pressed', String(isPlaying));
    button.setAttribute('aria-label', isPlaying ? 'Pausar áudio' : 'Reproduzir áudio');
    button.closest('.audio-player')?.querySelector('.audio-wave')?.classList.toggle('playing', isPlaying);
  });
  if (currentAudioId) {
    const progress = document.querySelector(`[data-progress="${currentAudioId}"]`);
    const counter = document.querySelector(`[data-duration="${currentAudioId}"]`);
    const post = posts.find((item) => item.id === currentAudioId);
    if (progress && audio.duration) progress.style.width = `${audio.currentTime / audio.duration * 100}%`;
    if (counter) counter.textContent = `${formatTime(audio.currentTime)} / ${formatTime(Number.isFinite(audio.duration) ? audio.duration : post?.duration || 0)}`;
  }
}
function formatTime(value) { const seconds = Math.floor(value || 0); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }
function seek(id, event) {
  const rect = event.currentTarget.getBoundingClientRect();
  if (currentAudioId !== id) togglePlayback(id);
  audio.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * (audio.duration || posts.find((post) => post.id === id).duration);
}

applyView(getState());
let previous=getState();
subscribe(state=>{
  const likesOnly=previous.liked!==state.liked;
  previous=state;
  if(likesOnly)refreshVotes();else applyView(state,true);
});

document.addEventListener('click', async (event) => {
  const target = event.target.closest('button, a, .audio-track');
  if (!target) return;
  if (target.matches('[data-view]')) { event.preventDefault(); navigate(target.dataset.view); }
  if (target.matches('[data-auth-button]')) {
    if (currentUser) signOut().then(() => showToast('Saiu da sua conta.')).catch(() => showToast('Não foi possível sair agora.'));
    else document.querySelector('#auth-modal').hidden = false;
  }
  if (target.matches('[data-auth-close]') || target.matches('#auth-modal')) document.querySelector('#auth-modal').hidden = true;
  if (target.matches('#google-sign-in')) signInWithGoogle().catch((error) => showToast(error.message || 'Não foi possível iniciar o Google agora.'));
  if (target.matches('[data-sign-out]')) signOut().then(() => showToast('Saiu da sua conta.')).catch(() => showToast('Não foi possível sair agora.'));
  if (target.matches('[data-account]')) document.querySelector('#auth-modal').hidden = false;
  if (target.matches('#google-sign-out')) signOut().then(() => { document.querySelector('#auth-modal').hidden = true; showToast('Saiu da sua conta.'); }).catch(() => showToast('Não foi possível sair agora.'));
  if (target.matches('[data-flip]')) {
    const visual = target.closest('.post-visual');
    if (visual.dataset.turning) return;
    visual.dataset.turning = '1';
    const opening = !visual.classList.contains('show-back');
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150;
    const edge = opening ? 89.9 : -89.9;
    const phase = (from, to, easing) => visual.animate(
      [{rotate:'y ' + from + 'deg'}, {rotate:'y ' + to + 'deg'}],
      {duration, easing, fill:'forwards'}
    );
    const outgoing = phase(0, edge, 'ease-in');
    await outgoing.finished;
    visual.classList.toggle('show-back', opening);
    const incoming = phase(-edge, 0, 'ease-out');
    outgoing.cancel();
    await incoming.finished;
    incoming.cancel();
    delete visual.dataset.turning;
    if (!visual.inert) visual.querySelector(opening ? '.flip-return' : '.flip-front [data-flip]').focus({preventScroll:true});
  }
  if (target.matches('[data-flop]')) {
    const card = target.closest('.post-card');
    card?.classList.add('note-open');
    card?.querySelector('[data-note-input]')?.focus({ preventScroll: true });
  }
  if (target.matches('[data-flop-close]')) target.closest('.post-card')?.classList.remove('note-open');
  if (target.matches('[data-note-save]')) {
    const id = target.dataset.noteSave;
    const value = feed.querySelector(`[data-note-input="${id}"]`)?.value ?? '';
    saveNote(id, value);
    showToast('Anotação salva neste navegador por enquanto.');
    feed.querySelector(`[data-id="${id}"]`)?.classList.remove('note-open');
  }
  if (target.matches('[data-filter]')) setPostFilter(target.dataset.filter);

  if (target.matches('[data-save]')) {
    const wasSaved = getState().saved.includes(target.dataset.save);
    toggleSaved(target.dataset.save);
    showToast(wasSaved ? 'Removido dos guardados.' : 'Guardado para depois.');
  }

  if (target.matches('[data-like]')) likePost(target.dataset.like,1);

  if (target.matches('[data-harbor-sound]')) audio.pause();
  if (target.matches('[data-play]')) togglePlayback(target.dataset.play);
  if (target.matches('[data-share]')) {
    const post = posts.find((item) => item.id === target.dataset.share);
    if(post)openShare(post, slides.get(post.id) || 0);
  }
});

document.addEventListener('click', (event) => { const track = event.target.closest('[data-seek]'); if (track) seek(track.dataset.seek, event); });
audio.addEventListener('timeupdate', syncPlayer);
audio.addEventListener('play', syncPlayer);
audio.addEventListener('pause', syncPlayer);
audio.addEventListener('ended', syncPlayer);
document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });

function updateAuthUI(user) {
  reading.setReader(user?.id || user?.uid || user?.sub);
  syncReadingPreference();
  ++likesRequest;
  currentUser = user;
  totals.clear();likesReady=false;syncLikes();
  reactionLab.load().then(syncLikes).catch(err=>showToast(err.message));
  if(user)loadLikes().catch(()=>{});
  if(getState().view==='messages')showInbox();
  refreshVotes();
  document.querySelectorAll('[data-auth-button]').forEach((button) => {
    button.hidden = Boolean(user);
    button.textContent = button.classList.contains('desktop-auth') ? 'Entrar com Google' : 'Entrar';
    button.title = 'Entrar com Google';
  });
  document.querySelectorAll('[data-account]').forEach(button => {
    button.textContent = user ? 'Perfil' : 'Entrar';
  });
  document.querySelector('#auth-title').innerHTML = user ? 'Você já está no Flip Flop<span>.</span>' : 'Entre no Flip Flop<span>.</span>';
  document.querySelector('#google-sign-in').hidden = Boolean(user);
  document.querySelector('#google-sign-out').hidden = !user;
  document.querySelector('#auth-status-copy').textContent = user?.email || 'Sua estante e suas notas ficam na sua conta.';
}

const preferenceButton = document.querySelector('#reading-preference');
function syncReadingPreference() {
  preferenceButton.textContent = reading.isPaused() ? 'Retomar a contagem de leitura' : 'Pausar e zerar meu tempo de leitura';
}
async function setReadingPreference(paused) {
  try {
    await reading.setPaused(paused);
    showToast(paused ? 'Tempo de leitura zerado. Contagem pausada.' : 'Contagem de leitura retomada.');
    return true;
  } catch {
    showToast('O histórico não pôde ser atualizado. Tente novamente.');
    return false;
  } finally {
    syncReadingPreference();
  }
}
preferenceButton.addEventListener('click', () => setReadingPreference(!reading.isPaused()));
subscribeAuth(updateAuthUI);
const pauseRequested = location.hash === '#pausar-leitura';
const resetGuest = pauseRequested ? setReadingPreference(true) : Promise.resolve(true);
initAuth().then(async ({user}) => {
  updateAuthUI(user);
  if (!pauseRequested) return;
  const accountDone = !user || await setReadingPreference(true);
  if (await resetGuest && accountDone) history.replaceState(null, '', location.pathname + location.search);
});


const ambient = document.createElement('div');
ambient.className = 'ambient';
ambient.setAttribute('aria-hidden', 'true');
document.body.prepend(ambient);
const header = document.querySelector('.topbar');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const colorBands = new WeakMap();
let lastTopColor;

function syncTopColor(fallback) {
  const y = Math.max(1, Math.round(header.getBoundingClientRect().bottom) - 2);
  const visual = document.elementsFromPoint(innerWidth / 2, y)
    .map(element => element.closest('[data-post-visual]')).find(Boolean) || fallback;
  const image = visual?.querySelector('.scene-image');
  if (!image?.naturalWidth) return;
  let colors = colorBands.get(image);
  if (!colors) {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 24;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      ctx.drawImage(image,0,0,1,24);
      colors = ctx.getImageData(0,0,1,24).data;
    } catch { return; }
    colorBands.set(image,colors);
  }
  const rect = image.getBoundingClientRect();
  const height = Math.min(rect.height, rect.width * image.naturalHeight / image.naturalWidth);
  if (!height) return;
  const top = rect.top + (rect.height-height)/2;
  const band = Math.max(0,Math.min(23,Math.floor(24*(y-top)/height)));
  const rgb = colors.slice(band*4,band*4+3);
  const color = 'rgb(' + Array.from(rgb,n => Math.round(255*.28+n*.72)).join(',') + ')';
  if (color === lastTopColor) return;
  lastTopColor = color;
  document.documentElement.style.setProperty('--header-tone',color);
  themeMeta.content = color;
}
feed.addEventListener('load',event => {
  if (event.target.matches?.('.scene-image')) scheduleAmbient();
},true);
let selectedArt;
function syncAmbient() {
  const center = window.innerHeight / 2;
  let nearest = Infinity;
  let selected;
  for (const visual of feed.querySelectorAll('[data-post-visual]')) {
    if (visual.inert) continue;
    const bounds = visual.getBoundingClientRect();
    if (!bounds.height) continue;
    const distance = Math.abs(bounds.top + bounds.height / 2 - center);
    if (distance < nearest) {
      nearest = distance;
      selected = visual;
    }
  }
  if (currentAudioId && !audio.paused && selected?.dataset.postVisual !== currentAudioId) audio.pause();
  syncTopColor(selected);
  if (!selected || selectedArt === selected) return;
  selectedArt = selected;
  const art = document.createElement('div');
  art.className = selected.className;
  const scene = selected.querySelector('.scene-image');
  if (scene) {
    art.style.backgroundImage = `url("${scene.currentSrc || scene.src}")`;
    art.style.backgroundSize = 'cover';
    art.style.backgroundPosition = 'center';
  } else {
    const orb = selected.querySelector('.visual-orb');
    if (orb) art.append(orb.cloneNode(true));
  }
  ambient.replaceChildren(art);
}
let frame = 0;
function scheduleAmbient() {
  if (frame) return;
  frame = requestAnimationFrame(() => { frame = 0; syncAmbient(); });
}
new MutationObserver(scheduleAmbient).observe(feed, {childList:true});
scroller.addEventListener('scroll', scheduleAmbient, {passive:true});
window.addEventListener('resize', scheduleAmbient);
scheduleAmbient();

initStories({feed, slides, voteCount, notify:showToast, vote:async(id,direction)=>{
  try { await reactionLab.add(id,direction); syncLikes(); return true; }
  catch(err){syncLikes();showToast(err.message);return false;}
}, onPage(deck,index) {
  slides.set(deck.dataset.deck,index);
  arrangeDeck(deck,index);
  scheduleAmbient();
}});

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(console.error);
}

const indicator = document.querySelector('.refresh-indicator');
let pull;
let refreshing = false;
function resetPull() {
  pull = null;
  if (!refreshing) indicator.hidden = true;
}
document.addEventListener('touchstart', event => {
  resetPull();
  if (refreshing || event.touches.length !== 1 || scroller.scrollTop > 0 ||
      event.target.closest('button,a,input,textarea,[role="dialog"],.flip-back')) return;
  const touch = event.touches[0];
  pull = {x:touch.clientX, y:touch.clientY, distance:0};
}, {passive:true});
document.addEventListener('touchmove', event => {
  if (!pull) return;
  const touch = event.touches[0];
  const dy = touch.clientY - pull.y;
  const dx = Math.abs(touch.clientX - pull.x);
  if (!pull.distance && Math.max(dx,Math.abs(dy)) < 6) return;
  if (event.touches.length !== 1 || scroller.scrollTop > 0 || (!pull.distance && (dy <= dx || dy < 0))) return resetPull();
  if (!event.cancelable) return resetPull();
  event.preventDefault();
  pull.distance = Math.max(0,dy);
  indicator.hidden = !pull.distance;
  indicator.style.setProperty('--pull', Math.min(90,dy*.65) + 'px');
  indicator.style.setProperty('--angle', dy*4 + 'deg');
}, {passive:false});
document.addEventListener('touchcancel',resetPull);
document.addEventListener('touchend',async () => {
  if (!pull || pull.distance < 68) return resetPull();
  refreshing = true;
  pull = null;
  indicator.classList.add('loading');
  try {
    const reg = await navigator.serviceWorker?.getRegistration();
    if (reg) {
      await reg.update();
      const worker = reg.installing || reg.waiting;
      if (worker) {
        await new Promise((resolve,reject) => {
          const timeout = setTimeout(() => finish(false), 20000);
          function finish(ok) {
            clearTimeout(timeout);
            worker.removeEventListener('statechange',changed);
            ok ? resolve() : reject(new Error('update'));
          }
          function changed() {
            if (worker.state === 'installed') worker.postMessage('activate-update');
            if (worker.state === 'activated') finish(true);
            if (worker.state === 'redundant') finish(false);
          }
          worker.addEventListener('statechange',changed);
          changed();
        });
      }
    }
    location.reload();
  } catch {
    refreshing = false;
    indicator.classList.remove('loading');
    resetPull();
    showToast('Não foi possível atualizar agora.');
  }
});

initHarbor(feed,showToast);
