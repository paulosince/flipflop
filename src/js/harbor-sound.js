export function initHarbor(feed, toast) {
  let playing;
  const observer = new IntersectionObserver(entries => {
    if (entries.some(e => e.target === playing?.deck && !e.isIntersecting)) stop();
  });
  function stop() {
    if (!playing) return;
    const {ctx, timer, button, master} = playing;
    playing = null;
    observer.disconnect();
    clearInterval(timer);
    button.setAttribute('aria-pressed','false');
    master.gain.setTargetAtTime(0,ctx.currentTime,.03);
    setTimeout(() => ctx.close().catch(() => {}),140);
  }
  async function start(button) {
    const ctx = new AudioContext();
    const deck = button.closest('[data-deck]');
    const master = ctx.createGain();
    master.gain.value=.5;
    master.connect(ctx.destination);
    const active = {ctx,deck,button,master};
    playing=active;
    observer.observe(deck);
    button.setAttribute('aria-pressed','true');
    await ctx.resume();
    if (playing !== active) return;
    const waves=ctx.createBufferSource();
    const buffer=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
    waves.buffer=buffer;
    waves.loop=true;
    const water=ctx.createBiquadFilter();
    water.type='lowpass';
    water.frequency.value=800;
    const swell=ctx.createGain();
    swell.gain.value=.16;
    const tide=ctx.createOscillator();
    const depth=ctx.createGain();
    tide.frequency.value=.16;
    depth.gain.value=.11;
    tide.connect(depth).connect(swell.gain);
    waves.connect(water).connect(swell).connect(master);
    waves.start(); tide.start();
    function note(hz,end,length,volume) {
      const t=ctx.currentTime;
      const tone=ctx.createOscillator();
      const gain=ctx.createGain();
      tone.type='triangle';
      tone.frequency.setValueAtTime(hz,t);
      tone.frequency.exponentialRampToValueAtTime(end,t+length);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(volume,t+.012);
      gain.gain.exponentialRampToValueAtTime(.0001,t+length);
      tone.connect(gain).connect(master);
      tone.start(t); tone.stop(t+length+.02);
    }
    let beat=0;
    function tick() {
      const page=Number(deck.querySelector('[aria-current="true"][data-page]')?.dataset.page || 0);
      if(page===0 && beat%5===0) note(230,118,.58,.075);
      if(page===2 && [0,2,5].includes(beat%8)) {
        note(760,250,.085,.22); note(210,130,.19,.1);
      }
      if ((page===1 || page===3) && beat%4===0) {
        const melody=page===1 ? [220,330,294,247] : [330,294,247,220];
        const hz=melody[Math.floor(beat/4)%4];
        note(hz,hz,1.7,.085);
      }
      beat++;
    }
    tick(); active.timer=setInterval(tick,520);
  }
  feed.addEventListener('click',event => {
    const button=event.target.closest('[data-harbor-sound]');
    if(!button) return;
    if(playing) stop();
    else start(button).catch(() => {stop();toast('Não foi possível iniciar o som.');});
  });
  new MutationObserver(() => {if(playing && !playing.deck.isConnected) stop();}).observe(feed,{childList:true});
  document.addEventListener('visibilitychange',() => {if(document.hidden) stop();});
  window.addEventListener('pagehide',stop);
}
