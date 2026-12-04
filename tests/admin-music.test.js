import test from 'node:test';
import assert from 'node:assert/strict';
import {createAdminMusic} from '../src/js/auth/admin-music.js';

function fixture({rpc,demo='beautiful-things'}={}) {
  const events=[];
  const button={hidden:true,addEventListener(_event,fn){this.click=fn;}};
  const tracks={openAdminDemo(track){events.push(['open',track.id]);},closeAdminDemo(){events.push(['close']);}};
  const ctl=createAdminMusic({rpc,tracks,button,demo,showToast(msg){events.push(['toast',msg]);},closeAccount(){events.push(['close-account']);}});
  return {ctl,button,events};
}

test('signed-out and member accounts never request experimental tracks',async()=>{
  const calls=[];
  const {ctl,button,events}=fixture({rpc:async(name)=>{calls.push(name);return 'member';}});
  await ctl.accountChanged(null);
  assert.deepEqual(calls,[]);
  await ctl.accountChanged({id:'normal',email:'admin@mock.invalid'});
  await button.click();
  assert.equal(button.hidden,true);
  assert.deepEqual(calls,['account_role']);
  assert.ok(!events.some(([name])=>name==='open'));
});

test('admin opens only the result returned by the server',async()=>{
  const calls=[];
  const {ctl,button,events}=fixture({rpc:async(name,args)=>{
    calls.push([name,args]);return name==='account_role'?'admin':{id:'beautiful-things'};
  }});
  await ctl.accountChanged({id:'owner'});
  assert.equal(button.hidden,false);
  assert.deepEqual(calls,[['account_role',undefined],['admin_music_demo',{demo_id:'beautiful-things'}]]);
  assert.ok(events.some(([name])=>name==='open'));
  await ctl.accountChanged(null);
  assert.equal(button.hidden,true);
  assert.deepEqual(events.at(-1),['close']);
});

test('a denied or pending response does not survive account changes',async()=>{
  let resolve;
  const {ctl,button,events}=fixture({rpc:async(name)=>name==='account_role'?'admin':new Promise(r=>{resolve=r;})});
  const pending=ctl.accountChanged({id:'owner'});
  await Promise.resolve();
  await ctl.accountChanged(null);
  resolve({id:'beautiful-things'});
  await pending;
  assert.equal(button.hidden,true);
  assert.ok(!events.some(([name])=>name==='open'));
});
