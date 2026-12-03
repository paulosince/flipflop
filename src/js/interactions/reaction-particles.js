export function emitReaction(button,direction,reduced){
  if(reduced())return;
  const layer=button.closest('.card-frame')?.querySelector('.vote-plume');
  if(!layer)return;
  const origin=button.getBoundingClientRect(), bounds=layer.getBoundingClientRect();
  const particle=document.createElement('i');
  particle.className='vote-particle click-reaction';
  particle.textContent=direction===1?'❤️':'💩';
  particle.style.left=(origin.left+origin.width/2-bounds.left)+'px';
  particle.style.top=(origin.top+origin.height/2-bounds.top)+'px';
  layer.append(particle);
  const drift=(Math.random()-.5)*72;
  const animation=particle.animate([
    {transform:'translate(-50%,-50%) scale(.65)',opacity:1},
    {transform:`translate(calc(-50% + ${drift*.3}px),calc(-50% - 38px)) scale(1.25)`,opacity:1,offset:.18},
    {transform:`translate(calc(-50% + ${drift}px),calc(-50% - 210px)) scale(.5)`,opacity:0}
  ],{duration:1000+Math.random()*280,easing:'ease-out'});
  animation.finished.then(()=>particle.remove(),()=>particle.remove());
}
