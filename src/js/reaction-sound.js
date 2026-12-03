import flip from '../assets/reactions/flip.mp3?url';
import flop from '../assets/reactions/flop.mp3?url';

let context;
const clips = new Map();

export async function prepareReactionSound(direction) {
  try {
    context ??= new AudioContext();
    // Start the audio session during the tap or swipe for iOS.
    const ready = context.state === 'running' ? null : context.resume();
    const url = direction === 1 ? flip : flop;
    if (!clips.has(url)) {
      clips.set(url,fetch(url).then(response => {
        if (!response.ok) throw new Error('Áudio indisponível');
        return response.arrayBuffer();
      }).then(bytes => context.decodeAudioData(bytes)).catch(error => {
        clips.delete(url);
        throw error;
      }));
    }
    const [,buffer] = await Promise.all([ready,clips.get(url)]);
    return buffer;
  } catch {
    return null;
  }
}

export function playReactionSound(buffer) {
  if (!buffer || document.hidden || context?.state !== 'running') return;
  const source = context.createBufferSource();
  const gain = context.createGain();
  source.buffer = buffer;
  gain.gain.value = .65;
  source.connect(gain).connect(context.destination);
  source.onended = () => { source.disconnect(); gain.disconnect(); };
  source.start();
}
