import test from 'node:test';
import assert from 'node:assert/strict';
import {createReactionLab} from '../src/js/reaction-lab.js';
test('repeated reactions persist and remain account-scoped',async()=>{
  const data=new Map();Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)}});
  let account=null;const config={rpc:async()=>{throw Error('unexpected RPC');},user:()=>account};
  let lab=createReactionLab(config);
  await Promise.all([lab.add('p',1),lab.add('p',1),lab.add('p',-1)]);
  assert.equal(lab.count('p',1),2);assert.equal(lab.count('p',-1),1);
  lab=createReactionLab(config);assert.equal(lab.count('p',1),2);
  account={id:'new'};assert.equal(lab.count('p',1),0);
  await lab.add('p',-1);assert.equal(lab.count('p',-1),1);
  account=null;assert.equal(lab.count('p',-1),1);
  await assert.rejects(lab.add('p',0));
});
