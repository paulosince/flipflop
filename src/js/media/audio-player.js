export function createAudioPlayer({audio,feed,posts,showToast}) {
  let currentAudioId=null;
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
    const rect = event.target.closest('[data-seek]').getBoundingClientRect();
    if (currentAudioId !== id) togglePlayback(id);
    audio.currentTime = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)) * (audio.duration || posts.find((post) => post.id === id).duration);
  }
  document.addEventListener('click', (event) => { const track = event.target.closest('[data-seek]'); if (track) seek(track.dataset.seek, event); });
  audio.addEventListener('timeupdate', syncPlayer);
  audio.addEventListener('play', syncPlayer);
  audio.addEventListener('pause', syncPlayer);
  audio.addEventListener('ended', syncPlayer);
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); });
  function pauseIfMissing(){if (currentAudioId && !feed.querySelector('[data-id="' + currentAudioId + '"]')) audio.pause();}
  function pauseUnless(postId){if(currentAudioId&&!audio.paused&&postId!==currentAudioId)audio.pause();}
  return {togglePlayback,sync:syncPlayer,pause:()=>audio.pause(),pauseIfMissing,pauseUnless};
}
