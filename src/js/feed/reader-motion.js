const prefersStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const easing='cubic-bezier(.24,.78,.26,1)';

export function frameBox(article){
  const r=article?.querySelector('.card-frame')?.getBoundingClientRect();
  if(!r||r.width<100||r.height<120||r.right<0||r.bottom<0||
     r.left>innerWidth||r.top>innerHeight)return null;
  return {x:r.left,y:r.top,w:r.width,h:r.height};
}
export function viewportBox(){
  return {x:0,y:0,w:document.documentElement.clientWidth||innerWidth,h:innerHeight};
}

export function captureCard(article){
  if(prefersStill()||!Element.prototype.animate)return null;
  const box=frameBox(article);
  const original=article?.querySelector('.card-frame');
  const active=original?.querySelector('.deck-stack > .post-visual:not([inert])');
  if(!box||!active||active.closest('.paging'))return null;

  // Preserve the face’s selectors without cloning the whole carousel.
  const shell=document.createElement('div');
  shell.className='feed reader-morph-ghost';
  shell.inert=true;
  shell.setAttribute('aria-hidden','true');
  const card=article.cloneNode(false);
  const deck=original.closest('.deck')?.cloneNode(false)??document.createElement('section');
  deck.classList.add('deck');
  const frame=original.cloneNode(false);
  const stack=original.querySelector('.deck-stack').cloneNode(false);
  const face=active.cloneNode(true);
  face.removeAttribute('inert');
  face.style.removeProperty('transform');
  face.style.removeProperty('visibility');
  stack.removeAttribute('style');
  frame.removeAttribute('style');
  card.removeAttribute('style');
  stack.append(face);
  frame.append(stack);
  const controls=original.querySelector('.story-controls');
  if(controls)frame.append(controls.cloneNode(true));
  deck.append(frame);
  card.append(deck);
  shell.append(card);
  shell.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
  // The visual is already loaded; reuse that URL rather than its lazy placeholder.
  shell.querySelectorAll('img').forEach(img=>{img.loading='eager';});
  return {box,shell};
}

// Animate the clipping box, not a non-uniform scale of the picture.
const rectFrame=(base,target,radius)=>({
  transform:`translate3d(${target.x-base.x}px,${target.y-base.y}px,0)`,
  width:target.w+'px',height:target.h+'px',borderRadius:radius+'px'
});
const clipTo=(outer,inner,radius)=>{
  const top=Math.max(0,inner.y-outer.y);
  const left=Math.max(0,inner.x-outer.x);
  const right=Math.max(0,outer.x+outer.w-inner.x-inner.w);
  const bottom=Math.max(0,outer.y+outer.h-inner.y-inner.h);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
};

export function morphCard(snapshot,other,{mount=document.body,pane=null,mode='expand'}={}){
  if(!snapshot||!other||prefersStill())return null;
  const {box,shell}=snapshot;
  const closing=mode!=='expand';
  const foldReader=mode==='fold';
  const duration=closing?360:440;
  Object.assign(shell.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px',contain:'layout paint'});
  shell.dataset.direction=closing?'close':'open';
  mount.append(shell);
  const handles=[];
  let timer;
  let finish;
  let done=false;
  const finished=new Promise(resolve=>{finish=resolve;});
  const clean=()=>{
    if(done)return;
    done=true;
    clearTimeout(timer);
    shell.remove();
    handles.forEach(animation=>animation.cancel());
    finish();
  };
  try{
    const geometry={duration,easing,fill:'both'};
    const fade={duration,easing:'linear',fill:'both'};
    if(foldReader){
      handles.push(shell.animate([rectFrame(box,other,0),rectFrame(box,box,22)],geometry));
      handles.push(shell.animate([
        {opacity:0,offset:0},{opacity:0,offset:.14,easing:'ease-in-out'},
        {opacity:1,offset:.69},{opacity:1,offset:1}
      ],fade));
      if(pane){
        // Clip the reader in place while it folds, so its photo and type never squash.
        handles.push(pane.animate([
          {clipPath:'inset(0px 0px 0px 0px round 0px)'},
          {clipPath:clipTo(other,box,22)}
        ],geometry));
        handles.push(pane.animate([
          {opacity:1,offset:0},{opacity:1,offset:.14,easing:'ease-in-out'},
          {opacity:0,offset:.69},{opacity:0,offset:1}
        ],fade));
      }
    }else{
      handles.push(shell.animate([
        rectFrame(box,box,closing?0:22),rectFrame(box,other,closing?22:0)
      ],geometry));
      const revealAt=closing ? .45 : .6;
      handles.push(shell.animate([
        {opacity:1,offset:0},{opacity:1,offset:revealAt,easing:'ease-in-out'},{opacity:0,offset:1}
      ],fade));
      if(pane)handles.push(pane.animate([
        {opacity:0,offset:0},{opacity:0,offset:revealAt,easing:'ease-in-out'},{opacity:1,offset:1}
      ],fade));
    }
    Promise.allSettled(handles.map(animation=>animation.finished)).then(clean);
    timer=setTimeout(clean,duration+180);
  }catch{clean();}
  return {finished,cancel:clean};
}
