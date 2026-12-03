import test from 'node:test';
import assert from 'node:assert/strict';
import {createArrivalTrajectory} from '../src/js/interactions/arrival-trajectory.js';
function generator(){let n=123456;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);}
test('arrival stays bounded, varies direction and returns to rest',()=>{
  const next=createArrivalTrajectory(generator());let previous;const quadrants=new Set();
  for(let i=0;i<1000;i++){
    const {poses,duration}=next(false,800),[x,y,tilt]=poses[1],angle=Math.atan2(y,x);
    assert.ok(Math.hypot(x,y)>=2.5-1e-9&&Math.hypot(x,y)<=5.5+1e-9);
    assert.ok(Math.abs(tilt)<=.26&&duration>=620&&duration<=760);
    assert.deepEqual(poses.at(-1),[0,0,0,1]);
    if(previous!==undefined){const d=angle-previous;assert.ok(Math.abs(Math.atan2(Math.sin(d),Math.cos(d)))>=Math.PI/5-1e-9);}
    previous=angle;quadrants.add(String(x>0)+String(y>0));
  }
  assert.equal(quadrants.size,4);
});
test('initial card still rises from half screen height',()=>{
  const {poses,duration}=createArrivalTrajectory(generator())(true,800);
  assert.deepEqual(poses[0],[0,400,0,0]);assert.deepEqual(poses.at(-1),[0,0,0,1]);
  assert.ok(duration>=1060&&duration<=1160);
  assert.ok(poses.every((p,i)=>!i||p[3]>poses[i-1][3]));
});
