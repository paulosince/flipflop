import test from 'node:test';
import assert from 'node:assert/strict';
import {createStoryPlayback} from '../src/js/interactions/story-playback.js';
import {focusedPost} from '../src/js/feed/focused-post.js';

function fixture(reduced=false){
  const turns=[],fills=[];
  const button={textContent:'Ⅱ',setAttribute(k,v){this[k]=v;}};
  const bars=[0,1].map(i=>({style:{setProperty(k,v){fills[i]=v;}}}));
  const cards=[0,1].map(()=>({querySelector:()=>({textContent:'A short story.'})}));
  const deck={querySelector(s){if(s==='[data-story-pause]')return button;return bars[Number(s.match(/\d+/)[0])];}};
  const playback=createStoryPlayback({turn:(d,i)=>turns.push(i),reduced:()=>reduced});
  return {deck,cards,button,turns,fills,playback,tick:(i,dt)=>playback.tick(deck,i,cards[i],cards.length,dt),toggle:i=>playback.toggle(deck,i,cards[i],cards.length)};
}
test('autoplay starts by default; pause freezes elapsed, play resumes without restarting',()=>{
  const f=fixture();
  f.tick(0,2000);assert.equal(f.button.textContent,'Ⅱ');assert.equal(f.fills[0],2000/6500);
  f.toggle(0);assert.equal(f.button.textContent,'▶');
  f.tick(0,9000);assert.equal(f.fills[0],2000/6500);assert.deepEqual(f.turns,[]);
  f.toggle(0);f.tick(0,4500);assert.deepEqual(f.turns,[1]);
  f.tick(1,100);assert.equal(f.fills[1],100/6500);
});
test('last page stops and play restarts at first page',()=>{
  const f=fixture();f.tick(1,6500);assert.equal(f.button.textContent,'▶');
  assert.equal(f.button['aria-label'],'Reproduzir novamente');assert.deepEqual(f.turns,[]);
  f.toggle(1);assert.deepEqual(f.turns,[0]);assert.equal(f.button.textContent,'Ⅱ');
});
test('reduced motion starts paused and still permits manual playback',()=>{
  const f=fixture(true);f.tick(0,9000);assert.deepEqual(f.turns,[]);
  f.toggle(0);f.tick(0,6500);assert.deepEqual(f.turns,[1]);
});
test('focus is based on visible frame geometry rather than overlay hit-testing',()=>{
  const article=(top,bottom)=>({querySelector:()=>({getBoundingClientRect:()=>({top,bottom,height:bottom-top})})});
  const hidden=article(0,0),a=article(-400,100),b=article(120,720),c=article(740,1340);
  assert.equal(focusedPost({querySelectorAll:()=>[hidden,a,b,c]},844),b);
  assert.equal(focusedPost({querySelectorAll:()=>[hidden,article(900,1300)]},844),null);
});
