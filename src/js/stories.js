import { playReactionSound } from './reaction-sound.js';

export function initStories({feed, slides, voteCount, vote, onPage, notify}) {
  let drag, active, elapsed=0, last=performance.now(), duration;
  // Manual by default; the existing play control can resume automatic advance.
  let paused=true;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  let arrivalFrame, arrivalMotion, focusedPost;
  function stopArrival(){
    arrivalMotion?.cancel();
    arrivalMotion=arrivalFrame=null;
  }
  let lastArrivalDirection;
  function arrivalTrajectory(opening,height){
    const range=(min,max)=>min+(max-min)*Math.random();
    // Exclude a narrow arc around the last direction, not an entire side.
    const direction=lastArrivalDirection===undefined
      ? range(0,2*Math.PI)
      : (lastArrivalDirection+range(Math.PI/5,9*Math.PI/5))%(2*Math.PI);
    lastArrivalDirection=direction;
    const amplitude=range(2.5,5.5), x=Math.cos(direction)*amplitude,y=Math.sin(direction)*amplitude;
    const tilt=range(-.26,.26);
    // A small tangential component makes the return curve gently toward rest.
    const bend=range(-.14,.14);
    const start=opening ? Math.round(height*.5) : range(6,10);
    const peak=opening ? range(.68,.74) : range(.38,.47);
    const tail=peak+(1-peak)*.48;
    const poses=[[0,start,0,0]];
    if(opening)poses.push([x*.24,3,tilt*.25,.54]);
    poses.push([x,y,tilt,peak],
      [x*.28-y*bend,y*.28+x*bend,tilt*.28,tail],[0,0,0,1]);
    return {poses,duration:Math.round(opening?range(1060,1160):range(620,760))};
  }
  function arrive(article, opening=false){
    const frame=article?.querySelector('.card-frame');
    const stack=frame?.querySelector('.deck-stack');
    if(!stack || reduced() || stack.classList.contains('paging') ||
       stack.querySelector('.post-visual.show-back:not([inert]),.post-visual[data-turning]'))return;
    stopArrival();
    arrivalFrame=frame;
    // Move the frame, not the stack whose transform owns the finger-driven cube.
    // Sample a fresh, bounded trajectory once per arrival; never jitter per frame.
    const {poses,duration}=arrivalTrajectory(opening,innerHeight);
    const motion=frame.animate(poses.map(([x,y,angle,offset],index)=>({
      transform:`translate(${x}px,${y}px) rotate(${angle}deg)`,
      offset,easing:index===0 ? 'cubic-bezier(.16,.72,.28,1)' : 'cubic-bezier(.30,.15,.32,1)'
    })),{duration});
    arrivalMotion=motion;
    const clear=()=>{
      if(arrivalMotion===motion)arrivalMotion=arrivalFrame=null;
    };
    motion.finished.then(clear,clear);
  }

  const first=feed.querySelector(':scope > .post-card:first-child');
  if(first && document.body.classList.contains('home-feed') &&
     !document.hidden && feed.closest('.app-shell')?.scrollTop<=1){
    focusedPost=first.dataset.id;
    arrive(first,true);
  }

  function prepare(deck,page){
    const stack=deck.querySelector('.deck-stack'),current=slides.get(deck.dataset.deck)||0;
    const previous=stack.children[current],incoming=stack.children[page];
    if(!incoming||page===current||stack.classList.contains('paging'))return null;
    stopArrival();
    const direction=page>current?1:-1,radius=stack.clientWidth/2,camera=Math.round(radius*3.9);
    const pose=progress=>`perspective(${camera}px) translateZ(-${radius}px) rotateY(${-direction*90*progress}deg)`;
    stack.classList.add('paging');
    previous.style.visibility=incoming.style.visibility='visible';
    previous.style.transform=`translateZ(${radius}px)`;
    incoming.style.transform=`rotateY(${direction*90}deg) translateZ(${radius}px)`;
    stack.style.transform=pose(0);
    return {deck,stack,page,previous,incoming,direction,pose,progress:0};
  }
  function cleanup(cube,commit){
    if(commit&&cube.deck.isConnected){onPage(cube.deck,cube.page);active=null;}
    cube.stack.style.removeProperty('transform');
    for(const face of [cube.previous,cube.incoming]){
      face.style.removeProperty('transform');face.style.removeProperty('visibility');
    }
    cube.stack.classList.remove('paging');
  }
  function show(cube,progress){
    cube.progress=Math.min(1,Math.max(0,progress));
    cube.stack.style.transform=cube.pose(cube.progress);
  }
  function settle(cube,commit){
    const target=commit?1:0;
    if(reduced()){cleanup(cube,commit);return;}
    const remaining=Math.abs(target-cube.progress);
    const ms=Math.max(100,Math.round(640*remaining));
    const animation=cube.stack.animate([{transform:cube.pose(cube.progress)},{transform:cube.pose(target)}],
      {duration:ms,easing:'cubic-bezier(.22,.65,.32,1)',fill:'both'});
    animation.finished.then(()=>{cleanup(cube,commit);animation.cancel();},()=>cleanup(cube,false));
  }
  function turn(deck,page){
    if(!deck?.dataset.deck||drag)return;
    const cube=prepare(deck,page);
    if(cube)settle(cube,true);
  }

  function emitReaction(button,direction){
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
  feed.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-vote')){
      const direction=Number(button.dataset.vote);
      const id=button.closest('.post-card')?.dataset.id;
      if(!id)return;
      stopArrival();
      emitReaction(button,direction);
      playReactionSound(direction,notify);
      // Each click is a separate increment; never toggle, debounce or advance the feed.
      Promise.resolve(vote(id,direction)).catch(err=>notify(err.message));
    }
    if(button.hasAttribute('data-page'))turn(button.closest('[data-deck]'),Number(button.dataset.page));
    if(button.hasAttribute('data-story-pause')){paused=!paused;updatePause(button);}
  });
  function updatePause(button){
    if(!button)return;
    button.textContent=paused?'▶':'Ⅱ';
    button.setAttribute('aria-label',paused?'Retomar avanço automático':'Pausar avanço automático');
  }

  feed.addEventListener('pointerdown',event=>{
    const stack=event.target.closest('.deck-stack'),deck=stack?.closest('[data-deck]');
    if(arrivalFrame?.contains(event.target))stopArrival();
    if(!deck||stack.classList.contains('paging')||!event.isPrimary||event.button||drag||
       event.target.closest('button,a,.flip-back,input,textarea'))return;
    stopArrival();
    drag={stack,deck,id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now(),lastX:event.clientX,lastTime:performance.now(),velocity:0};
    stack.setPointerCapture(event.pointerId);
  });
  feed.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>9)drag.axis=Math.abs(dx)>1.35*Math.abs(dy)?'x':'y';
    if(drag.axis!=='x')return;
    const now=performance.now();
    drag.velocity=(event.clientX-drag.lastX)/Math.max(1,now-drag.lastTime);
    drag.lastX=event.clientX;drag.lastTime=now;
    const current=slides.get(drag.deck.dataset.deck)||0;
    const direction=dx<0?1:-1,page=current+direction;
    if(drag.cube&&drag.cube.page!==page){cleanup(drag.cube,false);drag.cube=null;}
    if(!drag.cube)drag.cube=prepare(drag.deck,page);
    if(drag.cube)show(drag.cube,Math.abs(dx)/(drag.stack.clientWidth*.8));
  });
  function release(event){
    if(drag?.id!==event.pointerId)return;
    const gesture=drag;drag=null;
    const {stack,deck,x,y,time,axis,cube}=gesture;
    const dx=event.clientX-x,dy=event.clientY-y;
    if(cube){
      const fast=performance.now()-gesture.lastTime<100&&Math.abs(gesture.velocity)>.5&&Math.sign(gesture.velocity)===Math.sign(dx);
      const commit=event.type==='pointerup'&&(cube.progress>=.32||(fast&&Math.abs(dx)>24));
      settle(cube,commit);return;
    }
    if(event.type!=='pointerup'||axis||Math.hypot(dx,dy)>9||performance.now()-time>400)return;
    const fraction=(x-stack.getBoundingClientRect().left)/stack.offsetWidth;
    if(fraction<.4||fraction>.6)turn(deck,(slides.get(deck.dataset.deck)||0)+(fraction<.4?-1:1));
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])feed.addEventListener(type,release);
  function tick() {
    const now = performance.now(), delta = Math.min(now-last,200);
    last = now;
    if (document.hidden || drag || document.querySelector('dialog[open],#auth-modal:not([hidden])')) {
      stopArrival();
      return;
    }
    const article = document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.post-card');
    if(arrivalFrame && (!arrivalFrame.isConnected || reduced() ||
       arrivalFrame.querySelector('.post-visual.show-back:not([inert]),.post-visual[data-turning]')))stopArrival();
    if(article?.dataset.id!==focusedPost){
      stopArrival();
      focusedPost=article?.dataset.id;
      arrive(article);
    }
    const deck = article?.querySelector('[data-deck]');
    if (!deck) return;
    const index = slides.get(deck.dataset.deck)||0;
    const stack = deck.querySelector('.deck-stack'), card = stack.children[index];
    if (stack.classList.contains('paging') || card.classList.contains('show-back') || card.dataset.turning) return;
    const bar = deck.querySelector('[data-page="'+index+'"] i');
    if (!bar) return;
    if (active !== card) {
      active = card; elapsed = 0;
      duration = Math.max(6500,2100+card.querySelector('.slide-subtitle').textContent.trim().split(/\s+/).length*330);
      updatePause(deck.querySelector('[data-story-pause]'));
    }
    if (paused) return;
    elapsed = Math.min(duration,elapsed+delta);
    bar.style.setProperty('--fill',elapsed/duration);
    if (elapsed===duration && index+1<stack.children.length) turn(deck,index+1);
  }
  setInterval(tick,100);
}
