import {createAmbientLayers} from './ambient-layers.js';
export function initAmbient({feed,scroller,onFocus}) {
  const ambient = document.createElement('div');
  ambient.className = 'ambient';
  ambient.setAttribute('aria-hidden', 'true');
  document.body.prepend(ambient);
  const header = document.querySelector('.topbar');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const colorBands = new WeakMap();
  let tone=[184,177,171], targetTone=tone.slice(), toneFrame=0,lastToneTime=0,lastMetaTime=0;
  const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  function paintTone(now){
    toneFrame=0;
    const delta=lastToneTime?Math.min(50,now-lastToneTime):16;
    lastToneTime=now;
    const alpha=reduced()?1:1-Math.exp(-delta/330);
    tone=tone.map((v,i)=>v+(targetTone[i]-v)*alpha);
    const done=tone.every((v,i)=>Math.abs(v-targetTone[i])<.6);
    if(done)tone=targetTone.slice();
    const color='rgb('+tone.map(Math.round).join(',')+')';
    document.documentElement.style.setProperty('--header-tone',color);
    if(themeMeta&&(done||now-lastMetaTime>=100)){
      themeMeta.content=color;lastMetaTime=now;
    }
    if(!done)toneFrame=requestAnimationFrame(paintTone);
    else lastToneTime=0;
  }
  function setTone(rgb){
    if(rgb.every((v,i)=>v===targetTone[i]))return;
    targetTone=rgb;
    if(!toneFrame)toneFrame=requestAnimationFrame(paintTone);
  }
  
  function syncTopColor(fallback) {
    const y = Math.max(1, Math.round(header.getBoundingClientRect().bottom) - 2);
    const visual = document.elementsFromPoint(innerWidth / 2, y)
      .map(element => element.closest('[data-post-visual]')).find(Boolean) || fallback;
    const image = visual?.querySelector('.scene-image');
    if (!image?.naturalWidth) return;
    let colors = colorBands.get(image);
    if (!colors) {
      const canvas = document.createElement('canvas');
      canvas.width = 1;
      canvas.height = 24;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      try {
        ctx.drawImage(image,0,0,1,24);
        colors = ctx.getImageData(0,0,1,24).data;
      } catch { return; }
      colorBands.set(image,colors);
    }
    const rect = image.getBoundingClientRect();
    const height = Math.min(rect.height, rect.width * image.naturalHeight / image.naturalWidth);
    if (!height) return;
    const top = rect.top + (rect.height-height)/2;
    const band = Math.max(0,Math.min(23,Math.floor(24*(y-top)/height)));
    const rgb = colors.slice(band*4,band*4+3);
    setTone(Array.from(rgb,n=>Math.round(255*.28+n*.72)));
  }
  feed.addEventListener('load',event => {
    if (event.target.matches?.('.scene-image')) scheduleAmbient();
  },true);
  function makeArt(visual) {
    const art=document.createElement('div');
    art.className=visual.className;
    const scene=visual.querySelector('.scene-image');
    if(scene){
      art.style.backgroundImage=`url("${scene.currentSrc || scene.src}")`;
      art.style.backgroundSize='cover';
      art.style.backgroundPosition='center';
    }else{
      const orb=visual.querySelector('.visual-orb');
      if(orb)art.append(orb.cloneNode(true));
    }
    return art;
  }
  const layers=createAmbientLayers({container:ambient,makeArt,reduced});
  function syncAmbient() {
    const center = window.innerHeight / 2;
    let nearest = Infinity;
    let selected;
    for (const visual of feed.querySelectorAll('[data-post-visual]')) {
      if (visual.inert) continue;
      const bounds = visual.getBoundingClientRect();
      if (!bounds.height) continue;
      const distance = Math.abs(bounds.top + bounds.height / 2 - center);
      if (distance < nearest) {
        nearest = distance;
        selected = visual;
      }
    }
    onFocus(selected?.dataset.postVisual);
    syncTopColor(selected);
    layers.select(selected);
  }
  let frame = 0;
  function scheduleAmbient() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; syncAmbient(); });
  }
  new MutationObserver(scheduleAmbient).observe(feed, {childList:true});
  scroller.addEventListener('scroll', scheduleAmbient, {passive:true});
  window.addEventListener('resize', scheduleAmbient);
  scheduleAmbient();
  return {schedule:scheduleAmbient,transition:layers.handle};
}
