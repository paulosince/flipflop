import {createArrivalTrajectory} from './arrival-trajectory.js';
export function createArrival({reduced}) {
  let arrivalFrame, arrivalMotion;
  function stopArrival(){
    arrivalMotion?.cancel();
    arrivalMotion=arrivalFrame=null;
  }
  const arrivalTrajectory=createArrivalTrajectory();
  function arrive(article, opening=false){
    const frame=article?.querySelector('.card-frame');
    const stack=frame?.querySelector('.deck-stack');
    if(!stack || reduced() || stack.classList.contains('paging') ||
       stack.querySelector('.post-visual.show-back:not([inert]),.post-visual[data-turning]'))return;
    stopArrival();
    arrivalFrame=frame;
    // Move the frame, not the stack whose transform owns the finger-driven cube.
    // Sample a fresh, bounded trajectory once per arrival; never jitter per frame.
    const {poses,duration}=arrivalTrajectory(opening,innerHeight);
    const motion=frame.animate(poses.map(([x,y,angle,offset],index)=>({
      transform:`translate(${x}px,${y}px) rotate(${angle}deg)`,
      offset,easing:index===0 ? 'cubic-bezier(.16,.72,.28,1)' : 'cubic-bezier(.30,.15,.32,1)'
    })),{duration});
    arrivalMotion=motion;
    const clear=()=>{
      if(arrivalMotion===motion)arrivalMotion=arrivalFrame=null;
    };
    motion.finished.then(clear,clear);
  }
  return {stop:stopArrival,arrive,get frame(){return arrivalFrame;}};
}
