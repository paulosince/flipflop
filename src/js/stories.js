import {FEED_CUBE_LIMIT} from './feed/deck-layout.js';
import {focusedPost as findFocusedPost} from './feed/focused-post.js';
import {createStoryPlayback} from './interactions/story-playback.js';
import {createArrival} from './interactions/arrival.js';
import {createCube} from './interactions/cube.js';
import {emitReaction} from './interactions/reaction-particles.js';
import { playReactionSound } from './reaction-sound.js';

export function initStories({feed, slides, voteCount, vote, onPage, notify, onTransition, reader, openingReady}) {
  let drag,last=performance.now();
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const arrival=createArrival({reduced});
  const stopArrival=arrival.stop, arrive=arrival.arrive;
  let focusedPost;

  const first=feed.querySelector(':scope > .post-card:first-child');
  if(first && document.body.classList.contains('home-feed') &&
     !document.hidden && feed.closest('.app-shell')?.scrollTop<=1){
    focusedPost=first.dataset.id;
    Promise.resolve(openingReady).then(()=>{
      if(first.isConnected && !reader.isOpen() && !document.hidden &&
        feed.closest('.app-shell')?.scrollTop<=1) arrive(first,true);
    });
  }

  const {prepare,cleanup,show,settle}=createCube({slides,reduced,onStart:stopArrival,onTransition,onPage});
  const playback=createStoryPlayback({turn,reduced});
  const compactCount=count=>reader.isOpen()?count:Math.min(count,FEED_CUBE_LIMIT);
  function continueReading(deck){
    return reader.open(deck?.closest('.post-card'),{fromPage:FEED_CUBE_LIMIT});
  }
  function turn(deck,page){
    if(!deck?.dataset.deck||drag)return;
    if(!reader.isOpen() && page>=FEED_CUBE_LIMIT)return;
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
    if(button.hasAttribute('data-story-more'))continueReading(button.closest('[data-deck]'));
    if(button.hasAttribute('data-page'))turn(button.closest('[data-deck]'),Number(button.dataset.page));
    if(button.hasAttribute('data-story-pause')){
      const deck=button.closest('[data-deck]');
      const stack=deck?.querySelector('.deck-stack');
      const index=slides.get(deck?.dataset.deck)||0;
      const card=stack?.children[index];
      if(!card)return;
      playback.toggle(deck,index,card,compactCount(stack.children.length));
    }
  });

  feed.addEventListener('pointerdown',event=>{
    const stack=event.target.closest('.deck-stack'),deck=stack?.closest('[data-deck]');
    if(arrival.frame?.contains(event.target))stopArrival();
    const interactive=event.target.closest('button,a,input,textarea,select,[contenteditable="true"]');
    const disclosure=interactive?.hasAttribute('data-caption-more');
    if(!stack||stack.classList.contains('paging')||!event.isPrimary||event.button||drag||
       event.target.closest('.flip-back')||(interactive&&!disclosure))return;
    const now=performance.now();
    stopArrival();
    drag={stack,deck,id:event.pointerId,x:event.clientX,y:event.clientY,time:now,lastX:event.clientX,lastTime:now,velocity:0,
      canTapCard:!disclosure&&!event.target.closest('[data-slide-caption].is-expanded')};
  });
  window.addEventListener('pointermove',event=>{
    if(drag?.id!==event.pointerId)return;
    const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
    if(!drag.axis&&Math.max(Math.abs(dx),Math.abs(dy))>9){
      drag.axis=Math.abs(dx)>1.35*Math.abs(dy)?'x':'y';
      // A press can still be a tap or a native vertical scroll. Claim only a lateral swipe.
      if(drag.axis==='x'&&drag.stack.isConnected)drag.stack.setPointerCapture(event.pointerId);
    }
    if(drag.axis!=='x'||!drag.deck)return;
    const now=performance.now();
    drag.velocity=(event.clientX-drag.lastX)/Math.max(1,now-drag.lastTime);
    drag.lastX=event.clientX;drag.lastTime=now;
    const current=slides.get(drag.deck.dataset.deck)||0;
    const direction=dx<0?1:-1,page=current+direction;
    if(drag.cube&&drag.cube.page!==page){cleanup(drag.cube,false);drag.cube=null;}
    if(!drag.cube&&page<compactCount(drag.stack.children.length))drag.cube=prepare(drag.deck,page);
    if(drag.cube)show(drag.cube,Math.abs(dx)/(drag.stack.clientWidth*.8));
  });
  function release(event){
    if(drag?.id!==event.pointerId)return;
    // Touch has implicit capture on the original child. Its loss when we transfer
    // capture to the stack is not the end of the gesture.
    if(event.type==='lostpointercapture'&&event.target!==drag.stack)return;
    const gesture=drag;drag=null;
    const {stack,deck,x,y,time,axis,cube,canTapCard}=gesture;
    const dx=event.clientX-x,dy=event.clientY-y;
    if(cube){
      const fast=performance.now()-gesture.lastTime<100&&Math.abs(gesture.velocity)>.5&&Math.sign(gesture.velocity)===Math.sign(dx);
      const commit=event.type==='pointerup'&&(cube.progress>=.32||(fast&&Math.abs(dx)>24));
      settle(cube,commit);return;
    }
    if(event.type==='pointerup'&&axis==='x'&&deck&&!reader.isOpen()&&dx<0&&
       stack.children.length>FEED_CUBE_LIMIT&&(slides.get(deck.dataset.deck)||0)===FEED_CUBE_LIMIT-1){
      const fast=performance.now()-gesture.lastTime<100&&gesture.velocity<-.5;
      if(-dx>=stack.clientWidth*.8*.32||(fast&&-dx>24))continueReading(deck);
      return;
    }
    if(event.type!=='pointerup'||axis||!canTapCard||!stack.isConnected||Math.hypot(dx,dy)>9||performance.now()-time>400)return;
    if(!reader.isOpen()){reader.open(stack.closest('.post-card'));return;}
    if(!deck)return;
    const fraction=(x-stack.getBoundingClientRect().left)/stack.offsetWidth;
    if(fraction<.4||fraction>.6)turn(deck,(slides.get(deck.dataset.deck)||0)+(fraction<.4?-1:1));
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,release);
  function tick() {
    const now = performance.now(), delta = Math.min(now-last,200);
    last = now;
    if (document.hidden || drag || document.querySelector('dialog[open],#auth-modal:not([hidden])')) {
      stopArrival();
      return;
    }
    const article = findFocusedPost(feed,innerHeight);
    if(arrival.frame && (!arrival.frame.isConnected || reduced() ||
       arrival.frame.querySelector('.post-visual.show-back:not([inert]),.post-visual[data-turning]')))stopArrival();
    if(article?.dataset.id!==focusedPost){
      stopArrival();
      focusedPost=article?.dataset.id;
      if(!reader.isOpen())arrive(article);
    }
    const deck = article?.querySelector('[data-deck]');
    if (!deck) return;
    const index = slides.get(deck.dataset.deck)||0;
    const stack = deck.querySelector('.deck-stack'), card = stack.children[index];
    if (!card||stack.classList.contains('paging')||card.classList.contains('show-back')||card.dataset.turning||card.querySelector('.visual-caption.is-expanded'))return;
    playback.tick(deck,index,card,compactCount(stack.children.length),delta);
  }
  setInterval(tick,100);
}
