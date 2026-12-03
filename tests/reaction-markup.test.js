import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPost} from '../src/js/components/post.js';

test('each face has an independent action rail with Flip, Flop, share and counts',()=>{
  const slide={title:'Title',subtitle:'Body',image:'/photo.webp',alt:'Photo'};
  const html=renderPost({id:'test',kind:'ideas',visual:'edition',themes:['Theme'],tags:['Theme'],slides:[slide,slide]}, {saved:[],liked:[],notes:{}});
  const strips=[...html.matchAll(/<div class="reaction-strip card-social"[^>]*>(.*?)<\/div>/gs)];
  assert.equal(strips.length,2);
  for(const [,strip] of strips){
    assert.ok(strip.indexOf('data-vote="1"')<strip.indexOf('data-vote="-1"'));
    assert.ok(strip.indexOf('data-vote="-1"')<strip.indexOf('data-share="test"'));
    assert.equal((strip.match(/class="reaction-count" data-total/g)||[]).length,2);
    assert.equal((strip.match(/<svg class="reaction-icon"/g)||[]).length,2);
    assert.ok(!strip.includes('❤️')&&!strip.includes('💩'));
  }
  assert.equal((html.match(/class="scene-image"/g)||[]).length,2);
  assert.ok(!html.includes('scene-bleed'));
});
