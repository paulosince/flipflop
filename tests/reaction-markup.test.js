import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPost} from '../src/js/components/post.js';

test('Flop precedes Flip and both counters are inline spans',()=>{
  const slide={title:'Title',subtitle:'Body',image:'/photo.webp',alt:'Photo'};
  const html=renderPost({id:'test',kind:'ideas',visual:'edition',themes:['Theme'],tags:['Theme'],slides:[slide,slide]}, {saved:[],liked:[],notes:{}});
  const strips=[...html.matchAll(/<div class="reaction-strip card-social"[^>]*>(.*?)<\/div>/gs)];
  assert.equal(strips.length,2);
  for(const [,strip] of strips){
    assert.ok(strip.indexOf('data-vote="-1"')<strip.indexOf('data-vote="1"'));
    assert.equal((strip.match(/class="reaction-count" data-total/g)||[]).length,2);
    assert.equal((strip.match(/class="reaction-icon"/g)||[]).length,2);
    assert.ok(!strip.includes('<small'));
  }
});
