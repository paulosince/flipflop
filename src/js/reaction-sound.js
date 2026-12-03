let context;

// Resume during the tap or swipe, while the browser still has user activation.
export async function prepareReactionSound() {
  try {
    context ??= new AudioContext();
    if (context.state !== 'running') await context.resume();
    return context;
  } catch {
    return null;
  }
}

export function playReactionSound(audio, direction) {
  if (!audio || document.hidden || audio.state !== 'running') return;
  const start = audio.currentTime;
  function chirp(type, delay, duration, from, to, volume) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    const time = start + delay;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from,time);
    oscillator.frequency.exponentialRampToValueAtTime(to,time + duration);
    envelope.gain.setValueAtTime(.0001,time);
    envelope.gain.exponentialRampToValueAtTime(volume,time + .007);
    envelope.gain.exponentialRampToValueAtTime(.0001,time + duration);
    oscillator.connect(envelope).connect(audio.destination);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(time);
    oscillator.stop(time + duration);
  }
  if (direction === 1) {
    chirp('triangle',0,.09,460,860,.11);
    chirp('sine',.055,.13,820,1340,.09);
  } else {
    chirp('triangle',0,.105,420,180,.11);
    chirp('sine',.035,.20,290,105,.17);
  }
}
