// Two layers maximum: rapid scrolling queues only the latest destination.
export function createAmbientLayers({container,makeArt,reduced=()=>false,wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))}){
  let selected,base,overlay,transition,animation,vertical,desired,request=0;
  function stopAnimation(){animation?.cancel();animation=null;}
  function discardOverlay(){stopAnimation();overlay?.remove();overlay=null;transition=null;vertical=null;}
  function add(visual){
    const layer=makeArt(visual);
    layer.style.opacity='1';
    container.append(layer);
    return layer;
  }
  function promote(visual){
    stopAnimation();
    overlay.style.opacity='1';
    base?.remove();base=overlay;overlay=null;selected=visual;transition=null;vertical=null;
  }
  function direct(visual){
    discardOverlay();base?.remove();base=add(visual);selected=visual;
  }
  function fadeTo(visual){
    if(visual===selected||transition||vertical||!visual)return;
    if(reduced()){direct(visual);return;}
    const next={visual};vertical=next;
    overlay=add(visual);overlay.style.opacity='0';
    animation=overlay.animate([{opacity:0},{opacity:1}],{
      duration:1050,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'
    });
    animation.finished.then(()=>{
      if(vertical!==next)return;
      promote(visual);
      if(desired!==selected)schedule();
    },()=>{
      if(vertical!==next)return;
      discardOverlay();
      if(desired!==selected)schedule();
    });
  }
  function schedule(){
    const token=++request;
    if(transition||vertical||desired===selected||!desired)return;
    // Wait briefly for the focus to stabilize; intermediate posts need not flash.
    wait(130).then(()=>{
      if(token===request&&!transition&&!vertical)fadeTo(desired);
    });
  }
  function select(visual){
    if(!visual)return;
    if(transition&&(visual===transition.previous||visual===transition.incoming))return;
    if(desired===visual)return;
    desired=visual;
    if(!base||reduced()){++request;direct(visual);return;}
    if(transition){
      // Preserve the currently visible blend if a vertical scroll interrupts the cube.
      const amount=Number(overlay.style.opacity);
      if(amount<=0)discardOverlay();
      else {
        transition=null;
        const next={visual:desired};
        vertical=next;
        stopAnimation();
        animation=overlay.animate([{opacity:amount},{opacity:0}],{duration:Math.max(180,Math.round(450*amount)),easing:'ease-out',fill:'both'});
        animation.finished.then(()=>{
          if(vertical!==next)return;
          discardOverlay();schedule();
        },()=>{});
      }
    }
    schedule();
  }
  function setProgress(progress){
    if(!overlay)return;
    stopAnimation();
    overlay.style.opacity=String(Math.min(1,Math.max(0,progress)));
  }
  function handle({phase,cube,progress,duration,easing,commit}){
    if(phase==='begin'){
      if(selected!==cube.previous||vertical||reduced())return;
      ++request;discardOverlay();
      desired=selected;transition=cube;overlay=add(cube.incoming);overlay.style.opacity='0';
      return;
    }
    if(transition!==cube||!overlay)return;
    if(phase==='progress')setProgress(progress);
    if(phase==='settle'){
      const from=Number(overlay.style.opacity);
      stopAnimation();
      animation=overlay.animate([{opacity:from},{opacity:progress}],{duration,easing,fill:'both'});
    }
    if(phase==='end'){
      if(commit){promote(cube.incoming);desired=selected;}
      else discardOverlay();
    }
  }
  return {select,handle};
}
