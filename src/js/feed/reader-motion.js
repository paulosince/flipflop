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

const pose=(base,target)=>`translate3d(${target.x-base.x}px,${target.y-base.y}px,0) scale(${target.w/base.w},${target.h/base.h})`;
const identity='translate3d(0,0,0) scale(1,1)';

export function morphCard(snapshot,other,{mount=document.body,pane=null,mode='expand'}={}){
  if(!snapshot||!other||prefersStill())return null;
  const {box,shell}=snapshot;
  const closing=mode!=='expand';
  const foldReader=mode==='fold';
  const duration=closing?360:440;
  const endpoint=pose(box,other);
  Object.assign(shell.style,{left:box.x+'px',top:box.y+'px',width:box.w+'px',height:box.h+'px'});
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
    if(foldReader){
      handles.push(shell.animate([
        {transform:endpoint,opacity:0,borderRadius:'0px'},
        {transform:identity,opacity:1,borderRadius:'22px'},
      ],{duration,easing,fill:'both'}));
      if(pane)handles.push(pane.animate([
        {transform:identity,opacity:1,borderRadius:'0px'},
        {transform:pose(other,box),opacity:0,borderRadius:'22px'},
      ],{duration:duration*.95,easing,fill:'both'}));
    }else{
      handles.push(shell.animate([
        {transform:identity,opacity:1,borderRadius:closing?'0px':'22px'},
        {transform:endpoint,opacity:1,borderRadius:closing?'22px':'0px'},
      ],{duration,easing,fill:'both'}));
      handles.push(shell.animate([{opacity:1},{opacity:1,offset:.48},{opacity:0}],{duration,easing:'ease-out',fill:'both'}));
      if(pane)handles.push(pane.animate([{opacity:0},{opacity:0,offset:.26},{opacity:1}],{duration,easing:'ease-out',fill:'both'}));
    }
    Promise.allSettled(handles.map(animation=>animation.finished)).then(clean);
    timer=setTimeout(clean,duration+180);
  }catch{clean();}
  return {finished,cancel:clean};
}
