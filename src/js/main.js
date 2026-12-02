import { categories, posts } from './data/content.js';
import { getState, subscribe, toggleLiked, toggleSaved, saveNote, setFilter, setView } from './state.js';
import { initAuth, subscribeAuth, signInWithGoogle, signOut } from './auth.js';
import { renderPost } from './components/post.js';

const feed = document.querySelector('#feed');
const stories = document.querySelector('#stories');
const toast = document.querySelector('#toast');
const audio = document.querySelector('#audio-player');
const slides = new Map(posts.map((post) => [post.id, 0]));
let currentAudioId = null;
let toastTimer;
let currentUser = null;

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
  let list = [...posts];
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
  const list = visiblePosts(state);
  feed.innerHTML = list.length ? list.map((post) => renderPost(post, state)).join('') : `<div class="empty-state"><span>▱</span><h3>Seus Flops começam aqui.</h3><p>Guarde um conteúdo ou anote uma ideia para voltar a ela quando quiser.</p><button class="pill-button" data-view="home">Voltar ao Home</button></div>`;
  feed.classList.remove('is-leaving');
  bindSlidePositions();
}
function bindSlidePositions() {
  feed.querySelectorAll('[data-post-visual]').forEach((visual) => updateSlide(visual.dataset.postVisual));
}
function updateSlide(id) {
  const post = posts.find((item) => item.id === id);
  const visual = feed.querySelector(`[data-post-visual="${id}"]`);
  if (!post || !visual) return;
  const index = slides.get(id) || 0;
  const slide = post.slides[index];
  visual.querySelector('[data-slide-caption]').innerHTML = `${esc(slide.title)}<small>${esc(slide.subtitle)}</small>`;
  visual.querySelector('[data-slide-label]').textContent = slide.label;
  const deck = visual.closest('[data-deck]');
  deck?.querySelectorAll('[data-page]').forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
  deck?.querySelectorAll('.deck-layer').forEach((layer, i) => { layer.hidden = i >= post.slides.length - index - 1; });
  visual.querySelector('[data-slide-count]').textContent = `${index + 1} / ${post.slides.length}`;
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
  renderFeed(state, animate);
}

function navigate(view) {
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
  if (currentAudioId !== id) { audio.src = post.audioUrl; currentAudioId = id; }
  audio.play().then(() => syncPlayer()).catch(() => showToast('Não foi possível carregar este áudio agora.'));
}
function syncPlayer() {
  document.querySelectorAll('[data-play]').forEach((button) => {
    const isPlaying = button.dataset.play === currentAudioId && !audio.paused;
    button.textContent = isPlaying ? 'Ⅱ' : '▶';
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
subscribe((state) => applyView(state, true));

document.addEventListener('click', (event) => {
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
  if (target.matches('[data-auth-avatar]')) document.querySelector('#auth-modal').hidden = false;
  if (target.matches('#google-sign-out')) signOut().then(() => { document.querySelector('#auth-modal').hidden = true; showToast('Saiu da sua conta.'); }).catch(() => showToast('Não foi possível sair agora.'));
  if (target.matches('[data-flip]')) target.closest('.post-card')?.classList.toggle('flipped');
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
  if (target.matches('[data-like]')) toggleLiked(target.dataset.like);
  if (target.matches('[data-page]')) {
    const id = target.closest('[data-deck]').dataset.deck;
    slides.set(id, Number(target.dataset.page));
    updateSlide(id);
  }
  if (target.matches('[data-play]')) togglePlayback(target.dataset.play);
  if (target.matches('[data-share]')) {
    const post = posts.find((item) => item.id === target.dataset.share);
    if (navigator.share) navigator.share({ title: post.title || post.category, text: post.caption }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(post.caption).then(() => showToast('Texto copiado para compartilhar.'));
    else showToast('Compartilhamento: chegando logo.');
  }
});

document.addEventListener('click', (event) => { const track = event.target.closest('[data-seek]'); if (track) seek(track.dataset.seek, event); });
audio.addEventListener('timeupdate', syncPlayer);
audio.addEventListener('play', syncPlayer);
audio.addEventListener('pause', syncPlayer);
audio.addEventListener('ended', syncPlayer);

function updateAuthUI(user) {
  currentUser = user;
  document.querySelectorAll('[data-auth-button]').forEach((button) => {
    button.hidden = Boolean(user);
    button.textContent = button.classList.contains('desktop-auth') ? 'Entrar com Google' : 'Entrar';
    button.title = 'Entrar com Google';
  });
  document.querySelectorAll('[data-auth-avatar]').forEach((avatar) => {
    avatar.hidden = false;
    avatar.setAttribute('aria-label', user ? `Perfil de ${user.name || user.email || 'usuário'}` : 'Entrar ou abrir perfil');
    avatar.replaceChildren();
    if (user?.image) {
      const image = document.createElement('img');
      image.src = user.image;
      image.alt = '';
      avatar.append(image);
    } else {
      avatar.textContent = user ? (user.name || 'f').trim().charAt(0).toUpperCase() : '☺';
    }
  });
  document.querySelector('#auth-title').innerHTML = user ? 'Você já está no Flip Flop<span>.</span>' : 'Entre no Flip Flop<span>.</span>';
  document.querySelector('#google-sign-in').hidden = Boolean(user);
  document.querySelector('#google-sign-out').hidden = !user;
  document.querySelector('#auth-status-copy').textContent = user?.email || 'Sua estante e suas notas ficam na sua conta.';
}

subscribeAuth(updateAuthUI);
initAuth().then(({ user }) => updateAuthUI(user));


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
    const bounds = visual.getBoundingClientRect();
    if (!bounds.height) continue;
    const distance = Math.abs(bounds.top + bounds.height / 2 - center);
    if (distance < nearest) {
      nearest = distance;
      selected = visual;
    }
  }
  if (!selected || selectedArt === selected.className) return;
  selectedArt = selected.className;
  const art = document.createElement('div');
  art.className = selectedArt;
  art.append(selected.querySelector('.visual-orb').cloneNode(true));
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
feed.addEventListener('pointerdown', event => {
  const stack = event.target.closest('.deck-stack');
  if (!stack || !event.isPrimary || event.button !== 0 || event.target.closest('button,a,.flip-back')) return;
  drag = { stack, id: event.pointerId, x: event.clientX, y: event.clientY };
  stack.setPointerCapture(event.pointerId);
});
feed.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  if (Math.abs(dx) > Math.abs(event.clientY - drag.y)) drag.stack.style.setProperty('--drag', Math.max(-80, Math.min(80, dx)) + 'px');
});
function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const {stack, x, y} = drag;
  drag = null;
  stack.style.removeProperty('--drag');
  const dx = event.clientX - x;
  if (event.type !== 'pointerup' || Math.abs(dx) < 30 || Math.abs(dx) <= Math.abs(event.clientY - y)) return;
  const id = stack.closest('[data-deck]').dataset.deck;
  const count = stack.parentElement.querySelectorAll('[data-page]').length;
  slides.set(id, Math.max(0, Math.min(count - 1, (slides.get(id) || 0) - Math.sign(dx))));
  updateSlide(id);
}
feed.addEventListener('pointerup', endDrag);
feed.addEventListener('pointercancel', endDrag);
