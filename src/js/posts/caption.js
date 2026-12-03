// Expand only the selected caption; text stays plain and escaped by the renderer.
export function setCaptionExpanded(caption,expanded){
  const button=caption.querySelector('[data-caption-more]');
  if(!button)return;
  caption.classList.toggle('is-expanded',expanded);
  button.setAttribute('aria-expanded',String(expanded));
  button.textContent=expanded?'menos':'mais';
  const extra=caption.querySelector('.slide-more-text');
  if(extra)extra.hidden=!expanded;
  const text=caption.querySelector('.slide-subtitle');
  if(text&&!expanded)text.scrollTop=0;
}
export function initCaptions(feed){
  let frame=0;
  function refresh(){
    frame=0;
    for(const caption of feed.querySelectorAll('[data-slide-caption]')){
      const text=caption.querySelector('.slide-subtitle'),button=caption.querySelector('[data-caption-more]');
      if(!text||!button||!text.clientHeight)continue;
      button.hidden=!caption.classList.contains('is-expanded')&&!caption.querySelector('.slide-more-text')&&text.scrollHeight<=text.clientHeight+1;
    }
  }
  function schedule(){
    if(!frame)frame=requestAnimationFrame(refresh);
  }
  feed.addEventListener('click',event=>{
    const button=event.target.closest('[data-caption-more]');
    if(!button)return;
    const caption=button.closest('[data-slide-caption]');
    if(caption)setCaptionExpanded(caption,button.getAttribute('aria-expanded')!=='true');
  });
  new MutationObserver(schedule).observe(feed,{childList:true});
  window.addEventListener('resize',schedule);
  document.fonts?.ready.then(schedule);
  schedule();
  return {schedule};
}
