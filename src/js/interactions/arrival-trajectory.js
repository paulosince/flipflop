export function createArrivalTrajectory(random=Math.random) {
  let lastArrivalDirection;
  function arrivalTrajectory(opening,height){
    const range=(min,max)=>min+(max-min)*random();
    // Exclude a narrow arc around the last direction, not an entire side.
    const direction=lastArrivalDirection===undefined
      ? range(0,2*Math.PI)
      : (lastArrivalDirection+range(Math.PI/5,9*Math.PI/5))%(2*Math.PI);
    lastArrivalDirection=direction;
    const amplitude=range(2.5,5.5), x=Math.cos(direction)*amplitude,y=Math.sin(direction)*amplitude;
    const tilt=range(-.26,.26);
    // A small tangential component makes the return curve gently toward rest.
    const bend=range(-.14,.14);
    const start=opening ? Math.round(height*.5) : range(6,10);
    const peak=opening ? range(.68,.74) : range(.38,.47);
    const tail=peak+(1-peak)*.48;
    const poses=[[0,start,0,0]];
    if(opening)poses.push([x*.24,3,tilt*.25,.54]);
    poses.push([x,y,tilt,peak],
      [x*.28-y*bend,y*.28+x*bend,tilt*.28,tail],[0,0,0,1]);
    return {poses,duration:Math.round(opening?range(1060,1160):range(620,760))};
  }
  return arrivalTrajectory;
}
