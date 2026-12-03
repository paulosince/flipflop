import {focusedPost} from './focused-post.js';

// One feed, two presentation modes. Preserve the live cards, page state and audio.
export function createReader({feed,scroller,onLayout=()=>{}}){
  const root=document.body;
  const closeButton=document.createElement('button');
  closeButton.type='button';
  closeButton.className='reader-close';
  closeButton.setAttribute('aria-label','Voltar ao feed');
  closeButton.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg>';
  closeButton.hidden=true;
  root.append(closeButton);
  let active=false,returnFocus,entryId;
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
  function open(article){
    if(active||!article?.isConnected||!feed.contains(article))return false;
    entryId=article.dataset.id;
    returnFocus=document.activeElement;
    // Browser Back closes the immersive mode instead of leaving the app.
    history.pushState({...history.state,flipFlopReader:true},'',location.href);
    apply(article,true);
    closeButton.focus({preventScroll:true});
    return true;
  }
  function exit(){
    if(!active)return;
    const article=focusedPost(feed,innerHeight)||[...feed.querySelectorAll(':scope > .post-card')].find(card=>card.dataset.id===entryId);
    apply(article,false);
    if(returnFocus?.isConnected&&article?.contains(returnFocus))returnFocus.focus({preventScroll:true});
  }
  function close(){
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
  return {open,close,isOpen:()=>active};
}
