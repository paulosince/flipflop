import flip from '../assets/reactions/flip.mp3?no-inline';
import flop from '../assets/reactions/flop.mp3?no-inline';

const player = document.createElement('audio');
player.preload = 'auto';
player.hidden = true;
player.id = 'reaction-audio';
document.body.append(player);

// Invoke play directly from the tap or pointer release, before awaiting the vote.
export function playReactionSound(direction, notify) {
  const url = direction === 1 ? flip : flop;
  if (player.getAttribute('src') !== url) player.src = url;
  else player.currentTime = 0;
  player.play().catch(error => {
    if (error.name !== 'AbortError') notify('Não foi possível tocar o som da reação.');
  });
}
