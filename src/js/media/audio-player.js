export function createAudioPlayer({audio,feed,posts,showToast}) {
  let currentAudioId=null, audible=false;
  function togglePlayback(id) {
    const post = posts.find((item) => item.id === id);
    if (!post?.audioUrl) return;
    if (currentAudioId === id && !audio.paused) { audio.pause(); audible=false; syncPlayer(); return; }
    const harbor = feed.querySelector('[data-harbor-sound][aria-pressed="true"]');
    if (harbor) harbor.click();
    if (currentAudioId !== id) {
      audible=false; audio.loop = Boolean(post.trackName); audio.src = post.audioUrl; currentAudioId = id;
    }
    audio.play().then(() => syncPlayer()).catch(error => {
      syncPlayer();
      if (error.name!=='AbortError') showToast('Não foi possível carregar este áudio agora.');
    });
  }
  function fitTrackText(button, enabled) {
    for (const line of button.closest('.post-track')?.querySelectorAll('.post-track-info > span') || []) {
      const width = line.clientWidth;
      const overflow = enabled && width > 0 ? line.firstElementChild.offsetWidth - width : 0;
      if (overflow > 1) line.style.setProperty('--track-shift',`-${Math.ceil(overflow)}px`);
      else line.style.removeProperty('--track-shift');
      line.toggleAttribute('data-scroll-track',overflow > 1);
    }
  }
  function syncPlayer() {
    document.querySelectorAll('[data-play]').forEach((button) => {
      const isPlaying = button.dataset.play === currentAudioId && !audio.paused;
      const state = !isPlaying ? 'idle' : audible ? 'playing' : 'loading';
      if (button.dataset.playState === state) return;
      button.dataset.playState = state;
      const label = button.querySelector('.sound-state');
      const track = button.dataset.trackLabel;
      if (label) label.textContent = state==='playing' ? 'Tocando' : state==='loading' ? 'Abrindo…' : 'Ouvir';
      else button.textContent = isPlaying ? 'Ⅱ' : '▶';
      button.setAttribute('aria-pressed', String(isPlaying));
      button.setAttribute('aria-label',track ? `${isPlaying ? 'Pausar' : 'Ouvir'} ${track}` : (isPlaying ? 'Pausar áudio' : 'Reproduzir áudio'));
      button.closest('.audio-player')?.querySelector('.audio-wave')?.classList.toggle('playing', isPlaying);
      if (track) fitTrackText(button,state==='playing');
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
    const rect = event.target.closest('[data-seek]').getBoundingClientRect();
    if (currentAudioId !== id) togglePlayback(id);
    audio.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * (audio.duration || posts.find((post) => post.id === id).duration);
  }
  document.addEventListener('click', (event) => { const track = event.target.closest('[data-seek]'); if (track) seek(track.dataset.seek, event); });
  window.addEventListener('resize', () => {
    feed.querySelectorAll('.post-track [data-play-state="playing"]').forEach(button=>fitTrackText(button,true));
  });
  audio.addEventListener('timeupdate', syncPlayer);
  audio.addEventListener('play', syncPlayer);
  audio.addEventListener('playing', () => { audible=true; syncPlayer(); });
  for (const event of ['waiting','pause','ended','emptied','error']) {
    audio.addEventListener(event, () => { audible=false; syncPlayer(); });
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });
  function pauseIfMissing(){if (currentAudioId && !feed.querySelector('[data-id="' + currentAudioId + '"]')) audio.pause();}
  function pauseUnless(postId){if(currentAudioId&&!audio.paused&&postId!==currentAudioId)audio.pause();}
  return {togglePlayback,sync:syncPlayer,pause:()=>audio.pause(),pauseIfMissing,pauseUnless};
}
