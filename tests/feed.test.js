import test from 'node:test';
import assert from 'node:assert/strict';
import {selectPosts} from '../src/js/feed/select-posts.js';
import {arrangeDeck} from '../src/js/feed/deck-layout.js';
const posts=[{id:'a',kind:'ideas'},{id:'b',kind:'audio'},{id:'c',kind:'ideas'}];
const base={view:'home',filter:'all',saved:[],notes:{}};
const counts={a:[2,5],b:[9,1],c:[2,0]};
const select=(state,sharedPost)=>selectPosts({posts,state:{...base,...state},sharedPost,voteCount:(id,d)=>counts[id][d===1?0:1]});
test('feed ordering, deep links, filters and saved notes',()=>{
  assert.deepEqual(select({},posts[2]).map(p=>p.id),['c','a','b']);
  assert.deepEqual(select({view:'flips'}).map(p=>p.id),['b','c']);
  assert.deepEqual(select({view:'flops'}).map(p=>p.id),['a']);
  assert.deepEqual(select({filter:'audio'}).map(p=>p.id),['b']);
  assert.deepEqual(select({view:'saved',saved:['a'],notes:{c:'note'}}).map(p=>p.id),['a','c']);
});
test('deck exposes only the selected face',()=>{
  const cards=Array.from({length:3},()=>({style:{setProperty(){}},inert:false}));
  const buttons=Array.from({length:3},()=>({setAttribute(k,v){this[k]=v;},firstElementChild:{style:{setProperty(k,v){this[k]=v;}}}}));
  arrangeDeck({querySelector:()=>({children:cards}),querySelectorAll:()=>buttons},1);
  assert.deepEqual(cards.map(c=>c.inert),[true,false,true]);
  assert.deepEqual(buttons.map(b=>b['aria-current']),['false','true','false']);
});
