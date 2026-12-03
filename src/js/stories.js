import {createArrival} from './interactions/arrival.js';
import {createCube} from './interactions/cube.js';
import {emitReaction} from './interactions/reaction-particles.js';
import { playReactionSound } from './reaction-sound.js';

export function initStories({feed, slides, voteCount, vote, onPage, notify, onTransition}) {
  let drag, active, elapsed=0, last=performance.now(), duration;
  // Manual by default; the existing play control can resume automatic advance.
  let paused=true;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrival=createArrival({reduced});
  const stopArrival=arrival.stop, arrive=arrival.arrive;
  let focusedPost;

  const first=feed.querySelector(':scope > .post-card:first-child');
  if(first && document.body.classList.contains('home-feed') &&
     !document.hidden && feed.closest('.app-shell')?.scrollTop<=1){
    focusedPost=first.dataset.id;
    arrive(first,true);
  }

  const {prepare,cleanup,show,settle}=createCube({slides,reduced,onStart:stopArrival,onTransition,onPage(deck,page){onPage(deck,page);active=null;}});
  function turn(deck,page){
    if(!deck?.dataset.deck||drag)return;
    const cube=prepare(deck,page);
    if(cube)settle(cube,true);
  }


  feed.addEventListener('click',event=>{
    const button=event.target.closest('button');
    if(!button)return;
    if(button.hasAttribute('data-vote')){
      const direction=Number(button.dataset.vote);
      const id=button.closest('.post-card')?.dataset.id;
      if(!id)return;
      stopArrival();
      emitReaction(button,direction,reduced);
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
    if(arrival.frame?.contains(event.target))stopArrival();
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
    if(arrival.frame && (!arrival.frame.isConnected || reduced() ||
       arrival.frame.querySelector('.post-visual.show-back:not([inert]),.post-visual[data-turning]')))stopArrival();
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
