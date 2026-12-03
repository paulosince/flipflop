import test from 'node:test';
import assert from 'node:assert/strict';
import {createAmbientLayers} from '../src/js/feed/ambient-layers.js';
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function fixture(reduced=false){
  const nodes=[],waits=[];
  const container={append(node){nodes.push(node);}};
  const makeArt=visual=>({visual,style:{},remove(){nodes.splice(nodes.indexOf(this),1);},animate(frames,options){
    this.frames=frames;this.options=options;
    let resolve,reject;const finished=new Promise((res,rej)=>{resolve=res;reject=rej;});
    // Cube animations have no completion handler in this module.
    finished.catch(()=>{});
    this.finish=resolve;return {finished,cancel(){reject(Error('cancel'));}};
  }});
  const layers=createAmbientLayers({container,makeArt,reduced:()=>reduced,wait:()=>new Promise(resolve=>waits.push(resolve))});
  const previous={},incoming={},cube={previous,incoming};
  async function advance(){for(const resolve of waits.splice(0))resolve();await flush();}
  return {nodes,layers,cube,previous,incoming,advance};
}
test('background follows the cube and commits only the incoming layer',()=>{
  const {nodes,layers,cube,previous,incoming}=fixture();
  layers.select(previous);layers.handle({phase:'begin',cube});
  assert.equal(nodes.length,2);assert.equal(nodes[1].style.opacity,'0');
  layers.handle({phase:'progress',cube,progress:.4});
  assert.equal(nodes[1].style.opacity,'0.4');
  layers.select(previous);
  layers.handle({phase:'settle',cube,progress:1,duration:384,easing:'ease-out'});
  assert.deepEqual(nodes[1].frames,[{opacity:.4},{opacity:1}]);
  layers.handle({phase:'end',cube,commit:true});layers.select(incoming);
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,incoming);
});
test('cancelled cube restores original and ignores stale events',()=>{
  const {nodes,layers,cube,previous}=fixture();
  layers.select(previous);layers.handle({phase:'begin',cube});
  layers.handle({phase:'progress',cube,progress:.25});
  layers.handle({phase:'settle',cube,progress:0,duration:160,easing:'ease-out'});
  assert.deepEqual(nodes[1].frames,[{opacity:.25},{opacity:0}]);
  layers.handle({phase:'end',cube,commit:false});
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,previous);
  layers.handle({phase:'progress',cube,progress:.9});assert.equal(nodes.length,1);
});
test('rapid vertical scroll skips transient destinations and keeps two layers maximum',async()=>{
  const {nodes,layers,previous,incoming,advance}=fixture();
  const transient={},last={},latest={};
  layers.select(previous);layers.select(transient);layers.select(incoming);
  assert.equal(nodes.length,1);await advance();
  assert.equal(nodes.length,2);assert.equal(nodes[1].visual,incoming);
  assert.equal(nodes[1].options.duration,1050);
  layers.select(last);layers.select(latest);
  assert.equal(nodes.length,2);nodes[1].finish();await flush();
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,incoming);
  await advance();assert.equal(nodes.length,2);assert.equal(nodes[1].visual,latest);
  nodes[1].finish();await flush();
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,latest);
});
test('reduced motion swaps directly',()=>{
  const {nodes,layers,cube,previous,incoming}=fixture(true);
  layers.select(previous);layers.handle({phase:'begin',cube});
  assert.equal(nodes.length,1);layers.select(incoming);assert.equal(nodes[0].visual,incoming);
});
