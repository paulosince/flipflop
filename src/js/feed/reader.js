import {captureCard,frameBox,morphCard} from './reader-motion.js';
import {FEED_CUBE_LIMIT} from './deck-layout.js';
import {createMagazineReader} from './magazine.js';
import {focusedPost} from './focused-post.js';

// One feed, two presentation modes. Preserve the live cards, page state and audio.
export function createReader({feed,scroller,magazines=new Map(),magazineOptions,getPage=()=>0,setPage=()=>{},onLayout=()=>{}}){
  const root=document.body;
  const closeButton=document.createElement('button');
  closeButton.type='button';
  closeButton.className='reader-close';
  closeButton.setAttribute('aria-label','Voltar ao feed');
  closeButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  closeButton.hidden=true;
  root.append(closeButton);
  let active=false,returnFocus,entryId,transition;
  function transitionTo(snapshot,article,mode){
    transition?.cancel();
    transition=morphCard(snapshot,frameBox(article),{pane:scroller,mode});
  }
  const magazine=createMagazineReader(magazineOptions);
  function align(article){
    if(!article)return;
    // Use scroll-margin and scroll-padding of the current layout.
    const margin=parseFloat(getComputedStyle(article).scrollMarginTop)||0;
    const padding=parseFloat(getComputedStyle(scroller).scrollPaddingTop)||0;
    const top=scroller.scrollTop+article.getBoundingClientRect().top-scroller.getBoundingClientRect().top-padding-margin;
    scroller.scrollTo({top:Math.max(0,top),behavior:'instant'});
  }
  function apply(article,open){
    active=open;
    root.classList.toggle('immersive-feed',open);
    closeButton.hidden=!open;
    align(article);
    onLayout();
  }
  function open(article,{fromPage=null}={}){
    if(active||!article?.isConnected||!feed.contains(article))return false;
    const story=magazines.get(article.dataset.id);
    if(story)return magazine.open(article,story,fromPage);
    const snapshot=captureCard(article);
    entryId=article.dataset.id;
    returnFocus=document.activeElement;
    // Browser Back closes the immersive mode instead of leaving the app.
    history.pushState({...history.state,flipFlopReader:true},'',location.href);
    apply(article,true);
    const deck=article.querySelector('[data-deck]');
    if(fromPage!==null&&deck?.querySelector('.deck-stack')?.children[fromPage])setPage(deck,fromPage);
    transitionTo(snapshot,article,'expand');
    closeButton.focus({preventScroll:true});
    return true;
  }
  function exit(){
    if(!active)return;
    const article=focusedPost(feed,innerHeight)||[...feed.querySelectorAll(':scope > .post-card')].find(card=>card.dataset.id===entryId);
    const snapshot=captureCard(article);
    // A post read beyond the preview may still be at that page when visited later.
    for(const deck of feed.querySelectorAll('[data-deck]')){
      if(getPage(deck)>=FEED_CUBE_LIMIT)setPage(deck,FEED_CUBE_LIMIT-1);
    }
    apply(article,false);
    transitionTo(snapshot,article,'return');
    if(returnFocus?.isConnected&&article?.contains(returnFocus))returnFocus.focus({preventScroll:true});
  }
  function close(done){
    if(magazine.isOpen())return magazine.close(typeof done==='function'?done:undefined);
    if(!active)return;
    if(history.state?.flipFlopReader)history.back();
    else exit();
  }
  closeButton.addEventListener('click',close);
  window.addEventListener('popstate',()=>{
    if(active&&!history.state?.flipFlopReader)exit();
    else if(!active&&history.state?.flipFlopReader){
      // Forward restores the immersive view at the current card, without pushing history.
      const article=focusedPost(feed,innerHeight);
      if(article)apply(article,true);
    }
  });
  window.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&active&&!document.querySelector('dialog[open],#auth-modal:not([hidden])')){
      event.preventDefault();close();
    }
  });
  feed.addEventListener('keydown',event=>{
    if((event.key==='Enter'||event.key===' ')&&event.target.matches('.scene-window')&&!active){
      event.preventDefault();open(event.target.closest('.post-card'));
    }
  });
  return {open,close,isMagazineOpen:magazine.isOpen,updateVotes:magazine.updateVotes,isOpen:()=>active||magazine.isOpen()};
}
