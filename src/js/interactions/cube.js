export function createCube({slides,reduced,onStart,onPage,onTransition=()=>{}}) {
  function prepare(deck,page){
    const stack=deck.querySelector('.deck-stack'),current=slides.get(deck.dataset.deck)||0;
    const previous=stack.children[current],incoming=stack.children[page];
    if(!incoming||page===current||stack.classList.contains('paging'))return null;
    onStart();
    const direction=page>current?1:-1,radius=stack.clientWidth/2,camera=Math.round(radius*3.9);
    const pose=progress=>`perspective(${camera}px) translateZ(-${radius}px) rotateY(${-direction*90*progress}deg)`;
    stack.classList.add('paging');
    previous.style.visibility=incoming.style.visibility='visible';
    previous.style.transform=`translateZ(${radius}px)`;
    incoming.style.transform=`rotateY(${direction*90}deg) translateZ(${radius}px)`;
    stack.style.transform=pose(0);
    const cube={deck,stack,page,previous,incoming,direction,pose,progress:0};
    onTransition({phase:'begin',cube});
    return cube;
  }
  function cleanup(cube,commit){
    onTransition({phase:'end',cube,commit});
    if(commit&&cube.deck.isConnected){onPage(cube.deck,cube.page);}
    cube.stack.style.removeProperty('transform');
    for(const face of [cube.previous,cube.incoming]){
      face.style.removeProperty('transform');face.style.removeProperty('visibility');
    }
    cube.stack.classList.remove('paging');
  }
  function show(cube,progress){
    cube.progress=Math.min(1,Math.max(0,progress));
    cube.stack.style.transform=cube.pose(cube.progress);
    onTransition({phase:'progress',cube,progress:cube.progress});
  }
  function settle(cube,commit){
    const target=commit?1:0;
    if(reduced()){cleanup(cube,commit);return;}
    const remaining=Math.abs(target-cube.progress);
    const ms=Math.max(100,Math.round(640*remaining));
    const easing='cubic-bezier(.22,.65,.32,1)';
    const animation=cube.stack.animate([{transform:cube.pose(cube.progress)},{transform:cube.pose(target)}],
      {duration:ms,easing,fill:'both'});
    onTransition({phase:'settle',cube,progress:target,duration:ms,easing});
    animation.finished.then(()=>{cleanup(cube,commit);animation.cancel();},()=>cleanup(cube,false));
  }
  return {prepare,cleanup,show,settle};
}
