// Two background layers. The cube supplies progress, but owns no background DOM.
export function createAmbientLayers({container,makeArt,reduced=()=>false}){
  let selected,base,overlay,transition,animation;
  function stopAnimation(){animation?.cancel();animation=null;}
  function discardOverlay(){stopAnimation();overlay?.remove();overlay=null;transition=null;}
  function add(visual){
    const layer=makeArt(visual);
    layer.style.opacity='1';
    container.append(layer);
    return layer;
  }
  function select(visual){
    if(!visual)return;
    if(transition&&(visual===transition.previous||visual===transition.incoming))return;
    if(visual===selected)return;
    discardOverlay();
    base?.remove();
    base=add(visual);selected=visual;
  }
  function setProgress(progress){
    if(!overlay)return;
    stopAnimation();
    overlay.style.opacity=String(Math.min(1,Math.max(0,progress)));
  }
  function handle({phase,cube,progress,duration,easing,commit}){
    if(phase==='begin'){
      if(selected!==cube.previous||reduced())return;
      discardOverlay();
      transition=cube;overlay=add(cube.incoming);overlay.style.opacity='0';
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
      if(commit){
        stopAnimation();
        overlay.style.opacity='1';
        base?.remove();base=overlay;overlay=null;selected=cube.incoming;transition=null;
      }else discardOverlay();
    }
  }
  return {select,handle};
}
