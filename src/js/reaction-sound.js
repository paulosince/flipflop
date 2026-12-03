import flip from '../assets/reactions/flip.mp3?no-inline';
import flop from '../assets/reactions/flop.mp3?no-inline';

const player = document.createElement('audio');
player.preload = 'auto';
player.hidden = true;
player.id = 'reaction-audio';
document.body.append(player);

// Load both short clips in full. Blob URLs also work under an older installed
// service worker that ignores byte ranges when serving cached media.
const sources = new Map();
for (const url of [flip,flop]) {
  fetch(url).then(async response => {
    if (!response.ok) return;
    const bytes = await response.arrayBuffer();
    sources.set(url, URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'})));
  }).catch(() => {});
}

// Invoke play directly from the tap or pointer release, before awaiting the vote.
export function playReactionSound(direction, notify) {
  const url = direction === 1 ? flip : flop;
  const source = sources.get(url) || url;
  if (player.getAttribute('src') !== source) player.src = source;
  else player.currentTime = 0;
  player.play().catch(error => {
    if (error.name === 'NotAllowedError') notify('O navegador bloqueou o áudio da reação.');
    else if (error.name !== 'AbortError') notify('Falha ao abrir o áudio da reação (' + (player.error?.code || error.name) + ').');
  });
}
