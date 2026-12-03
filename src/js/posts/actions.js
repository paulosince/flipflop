import {flipCard} from '../interactions/flip-card.js';
export function createPostActions({feed,posts,slides,getState,toggleSaved,saveNote,showToast,player,openShare,likePost,setPostFilter}) {
  async function handleClick(target){
    if(target.matches('[data-flip]')) await flipCard(target);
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
  
    if (target.matches('[data-harbor-sound]')) player.pause();
    if (target.matches('[data-play]')) player.togglePlayback(target.dataset.play);
    if (target.matches('[data-share]')) {
      const post = posts.find((item) => item.id === target.dataset.share);
      if(post)openShare(post, slides.get(post.id) || 0);
    }
  }
  return handleClick;
}
