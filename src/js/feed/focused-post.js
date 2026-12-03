// Select the visible card by geometry, independently of hit-testing and overlays.
export function focusedPost(feed,height){
  const center=height/2;
  let nearest=null,distance=Infinity;
  for(const article of feed.querySelectorAll(':scope > .post-card')){
    const frame=article.querySelector('.card-frame')||article;
    const rect=frame.getBoundingClientRect();
    if(rect.height<=0||rect.bottom<=0||rect.top>=height)continue;
    const d=Math.abs((rect.top+rect.bottom)/2-center);
    if(d<distance){nearest=article;distance=d;}
  }
  return nearest;
}
