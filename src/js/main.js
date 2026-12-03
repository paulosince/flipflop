import {rpc, setupSharing} from './social.js';
import { trackReading } from './reading-interest.js';
import { initHarbor } from './harbor-sound.js';
import { categories, posts } from './data/content.js';
import { getState, subscribe, toggleLiked, toggleSaved, saveNote, setFilter, setView } from './state.js';
import { initAuth, subscribeAuth, signInWithGoogle, signOut } from './auth.js';
import { renderPost } from './components/post.js';

const feed = document.querySelector('#feed');
const topicScores = new Map();
let profileRequest = 0;
const reading = trackReading(feed, posts);
const stories = document.querySelector('#stories');
const toast = document.querySelector('#toast');
const audio = document.querySelector('#audio-player');
const slides = new Map(posts.map((post) => [post.id, 0]));
let currentAudioId = null;
let toastTimer;
let currentUser = null;
let totals = new Map();
let likesRequest = 0;
let likesReady = false;
const pendingLikes = new Set();
const openShare = setupSharing({user:()=>currentUser,login:()=>{document.querySelector('#auth-modal').hidden=false;}});
const sharedParams = new URLSearchParams(location.search);
const sharedPost = posts.find(post=>post.id === sharedParams.get('post'));
if (sharedPost) {
  const page=Number(sharedParams.get('pagina'));
  slides.set(sharedPost.id,Number.isInteger(page) ? Math.max(0,Math.min(sharedPost.slides.length-1,page-1)) : 0);
  setView('home');setFilter('all');
}

function syncLikes() {
  for(const button of feed.querySelectorAll('.card-social [data-like]')) {
    const id=button.dataset.like, row=totals.get(id);
    const mine=currentUser ? Boolean(row?.mine) : getState().liked.includes(id);
    button.setAttribute('aria-pressed',String(mine));
    button.setAttribute('aria-label',mine?'Remover curtida':'Curtir');
    button.querySelector('[data-total]').textContent=currentUser && row?.total ? row.total : '';
    button.disabled=pendingLikes.has(id);
  }
}
async function loadLikes() {
  const request=++likesRequest;
  if (!currentUser) return;
  const rows=await rpc('like_summary');
  if(request!==likesRequest)return;
  totals=new Map(rows.map(row=>[row.item_id,row]));likesReady=true;syncLikes();
}
async function likePost(id) {
  if(!currentUser){toggleLiked(id);return;}
  if(pendingLikes.has(id))return;
  const owner=currentUser.id;
  pendingLikes.add(id);syncLikes();
  try {
    if(!likesReady)await loadLikes();
    if(currentUser?.id!==owner || !likesReady)return;
    await rpc('set_like',{post:id,wanted:!totals.get(id)?.mine});
    if(currentUser?.id===owner)await loadLikes();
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

function renderStories() {
  stories.innerHTML = categories.map((category) => `<button class="story" data-category="${esc(category.id)}"><span class="story-art"><span>${esc(category.symbol)}</span></span><span class="story-label">${esc(category.label)}</span></button>`).join('');
}

function visiblePosts(state) {
  let list = sharedPost && state.view === 'home' ? [sharedPost,...posts.filter(p=>p!==sharedPost)] : [...posts];
  if (state.view === 'flops') list = list.filter((post) => state.saved.includes(post.id) || Boolean(state.notes?.[post.id]?.trim()));
  if (state.filter === 'audio') list = list.filter((post) => post.kind === 'audio');
  if (state.filter === 'ideas') list = list.filter((post) => post.kind !== 'audio');
  return list;
}

function renderFeed(state, animate = false) {
  if (animate && feed.children.length) {
    feed.classList.add('is-leaving');
    window.setTimeout(() => paintFeed(state), 180);
  } else paintFeed(state);
}
function paintFeed(state) {
  let list = visiblePosts(state);
  if (state.view === 'flips') list.sort((a,b) => (topicScores.get(b.tags[0]) || 0) - (topicScores.get(a.tags[0]) || 0));
  feed.innerHTML = list.length ? list.map((post) => renderPost(post, state)).join('') : `<div class="empty-state"><span>▱</span><h3>Seus Flops começam aqui.</h3><p>Guarde um conteúdo ou anote uma ideia para voltar a ela quando quiser.</p><button class="pill-button" data-view="home">Voltar ao Home</button></div>`;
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
  deck.querySelectorAll('[data-page]').forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
}

function applyView(state, animate = false) {
  document.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === state.view));
  document.body.classList.toggle('home-feed', state.view === 'home');
  const isSocialPlaceholder = ['friends', 'messages'].includes(state.view);
  document.querySelector('.stories-section').hidden = state.view !== 'flips';
  document.querySelector('.feed-section').hidden = isSocialPlaceholder;
  const routeState = document.querySelector('#route-state');
  routeState.hidden = !isSocialPlaceholder;
  routeState.replaceChildren();
  if(state.view==='messages')showInbox();
  renderFeed(state, animate);
}


async function refreshInterests() {
  const generation = ++profileRequest;
  const interests = await reading.interests().catch(() => []);
  if (generation !== profileRequest) return;
  topicScores.clear();
  for (const topic of interests) topicScores.set(topic.tag, topic.score);
  if (getState().view === 'flips') paintFeed(getState());
}

function navigate(view) {
  if (view === 'flips') refreshInterests();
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

renderStories();
applyView(getState());
let previous=getState();
subscribe(state=>{
  const likesOnly=previous.liked!==state.liked;
  previous=state;
  if(likesOnly)syncLikes();else applyView(state,true);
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
  if (target.matches('[data-category]')) {
    const category = categories.find((item) => item.id === target.dataset.category);
    if (category?.id === 'sound') setPostFilter('audio');
    else if (category?.id === 'art') setPostFilter('ideas');
    else showToast(`${category?.label}: estamos preparando esse Flip.`);
    document.querySelector('.feed-section').scrollIntoView({ behavior: 'smooth' });
  }
  if (target.matches('[data-save]')) {
    const wasSaved = getState().saved.includes(target.dataset.save);
    toggleSaved(target.dataset.save);
    showToast(wasSaved ? 'Removido dos guardados.' : 'Guardado para depois.');
  }
  if (target.matches('[data-like]')) likePost(target.dataset.like);
  if (target.matches('[data-page]')) {
    turnDeck(target.closest('[data-deck]'), Number(target.dataset.page));
  }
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
  if(user)loadLikes().catch(()=>{});
  if(getState().view==='messages')showInbox();
  refreshInterests();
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
    refreshInterests();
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
  if (!selected || selectedArt === selected) return;
  selectedArt = selected;
  const art = document.createElement('div');
  art.className = selected.className;
  const scene = selected.querySelector('.scene-image');
  if (scene) {
    function tintHeader() {
      if(selected!==selectedArt || !scene.naturalWidth)return;
      const ctx=document.createElement('canvas').getContext('2d');
      if(!ctx)return;
      ctx.drawImage(scene,0,0,1,1);
      const [r,g,b]=ctx.getImageData(0,0,1,1).data;
      const color='rgb('+[r,g,b].map(n=>Math.round(112+n*.52)).join(',')+')';
      document.documentElement.style.setProperty('--header-tone',color);
      document.querySelector('meta[name="theme-color"]').content=color;
    }
    if(scene.complete)tintHeader();else scene.addEventListener('load',tintHeader,{once:true});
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
window.addEventListener('scroll', scheduleAmbient, {passive:true});
window.addEventListener('resize', scheduleAmbient);
scheduleAmbient();

let drag;
async function turnDeck(deck, next, dx = 0) {
  const id = deck.dataset.deck;
  const current = slides.get(id) || 0;
  if (deck.dataset.busy || current === next) return;
  const stack = deck.querySelector('.deck-stack');
  const card = stack.children[current];
  const incoming = stack.children[next];
  const side = Math.sign(dx) || (next > current ? -1 : 1);
  const away = 'translateX(' + side * Math.max(stack.offsetWidth * 1.12, Math.abs(dx)) + 'px) rotate(' + side * 9 + 'deg)';
  const start = getComputedStyle(card).transform;
  deck.dataset.busy = '1';
  const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 165;
  incoming.style.zIndex = 2 * stack.children.length - 1;
  incoming.style.setProperty('--depth', 0);
  const out = card.animate([{transform:start},{transform:away}], {duration,fill:'forwards',easing:'ease-out'});
  await out.finished;
  slides.set(id, next);
  arrangeDeck(deck, next);
  scheduleAmbient();
  card.style.removeProperty('transform');
  out.cancel();
  const rest = getComputedStyle(card).transform;
  const back = card.animate([{transform:away},{transform:rest}], {duration, easing:'ease-out'});
  await back.finished;
  delete deck.dataset.busy;
}
feed.addEventListener('pointerdown', event => {
  const stack = event.target.closest('.deck-stack');
  if (!stack?.parentElement.hasAttribute('data-deck') || drag || stack.parentElement.dataset.busy || !event.isPrimary || event.button || event.target.closest('button,a,.flip-back')) return;
  const deck = stack.parentElement;
  const index = slides.get(deck.dataset.deck) || 0;
  drag = {stack, deck, index, card:stack.children[index], id:event.pointerId, x:event.clientX, y:event.clientY};
  stack.setPointerCapture(event.pointerId);
});
feed.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  if (!drag.horizontal && Math.abs(dx) <= Math.abs(event.clientY - drag.y)) return;
  drag.horizontal = true;
  arrangeDeck(drag.deck, drag.index, dx > 0 ? -1 : 1);
  drag.card.style.transform = 'translateX(' + dx + 'px) rotate(' + dx / drag.stack.offsetWidth * 9 + 'deg)';
});
function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const {card, deck, stack, x, y, index, horizontal} = drag;
  drag = null;
  const dx = event.clientX - x;
  if (horizontal && event.type === 'pointerup' && Math.abs(dx) >= 10 && Math.abs(dx) > Math.abs(event.clientY - y)) {
    const next = (index - Math.sign(dx) + stack.children.length) % stack.children.length;
    turnDeck(deck, next, dx);
  } else {
    const start = getComputedStyle(card).transform;
    card.style.removeProperty('transform');
    arrangeDeck(deck,index);
    if (horizontal) card.animate([{transform:start},{transform:getComputedStyle(card).transform}],{duration:150,easing:'ease-out'});
  }
}
feed.addEventListener('pointerup', endDrag);
feed.addEventListener('pointercancel', endDrag);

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
  if (refreshing || event.touches.length !== 1 || scrollY > 0 ||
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
  if (event.touches.length !== 1 || scrollY > 0 || (!pull.distance && (dy <= dx || dy < 0))) return resetPull();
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
