// Load nearby faces before their first animated arrival. Do not block gestures.
export function createImageWarmup(feed,Observer=globalThis.IntersectionObserver){
  const warm=card=>{
    for(const image of card.querySelectorAll('.scene-image')){
      image.loading='eager';
      image.decode?.().catch(()=>{});
    }
  };
  const observer=Observer?new Observer(entries=>{
    for(const entry of entries){
      if(!entry.isIntersecting)continue;
      warm(entry.target);observer.unobserve(entry.target);
    }
  },{root:feed.closest('.app-shell'),rootMargin:'100% 0px',threshold:0}):null;
  return function refresh(){
    observer?.disconnect();
    const cards=feed.querySelectorAll(':scope > .post-card');
    // The first two cards are immediately relevant after a fresh render.
    for(let i=0;i<cards.length;i++){
      if(i<2)warm(cards[i]);
      else observer?.observe(cards[i]);
    }
  };
}
