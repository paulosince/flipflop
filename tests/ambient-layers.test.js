import test from 'node:test';
import assert from 'node:assert/strict';
import {createAmbientLayers} from '../src/js/feed/ambient-layers.js';
function fixture(reduced=false){
  const nodes=[];
  const container={append(node){nodes.push(node);}};
  const makeArt=visual=>({visual,style:{},remove(){nodes.splice(nodes.indexOf(this),1);},animate(frames,options){this.frames=frames;this.options=options;return {cancel(){}};}});
  const layers=createAmbientLayers({container,makeArt,reduced:()=>reduced});
  const previous={},incoming={},cube={previous,incoming};
  return {nodes,layers,cube,previous,incoming};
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
  assert.equal(nodes[1].options.duration,384);
  layers.handle({phase:'end',cube,commit:true});layers.select(incoming);
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,incoming);
  assert.equal(nodes[0].style.opacity,'1');
});
test('cancelled turn restores the original background; stale events ignored',()=>{
  const {nodes,layers,cube,previous}=fixture();
  layers.select(previous);layers.handle({phase:'begin',cube});
  layers.handle({phase:'progress',cube,progress:.25});
  layers.handle({phase:'settle',cube,progress:0,duration:160,easing:'ease-out'});
  assert.deepEqual(nodes[1].frames,[{opacity:.25},{opacity:0}]);
  layers.handle({phase:'end',cube,commit:false});
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,previous);
  layers.handle({phase:'progress',cube,progress:.9});assert.equal(nodes.length,1);
});
test('scrolling away clears a blend; reduced motion swaps directly',()=>{
  const {nodes,layers,cube,previous}=fixture(),other={};
  layers.select(previous);layers.handle({phase:'begin',cube});
  layers.select(other);layers.handle({phase:'end',cube,commit:true});
  assert.equal(nodes.length,1);assert.equal(nodes[0].visual,other);
  const r=fixture(true);r.layers.select(r.previous);r.layers.handle({phase:'begin',cube:r.cube});
  assert.equal(r.nodes.length,1);r.layers.select(r.incoming);assert.equal(r.nodes[0].visual,r.incoming);
});
