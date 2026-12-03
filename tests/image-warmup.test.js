import test from 'node:test';
import assert from 'node:assert/strict';
import {createImageWarmup} from '../src/js/media/image-warmup.js';

test('warms nearby images and disconnects stale observations on feed replacement',()=>{
  const image=()=>({loading:'lazy',decode(){this.decoded=true;return Promise.resolve();}});
  const images=Array.from({length:5},image);
  const cards=images.map(img=>({querySelectorAll:()=>[img]}));
  let current=cards,instance;
  const root={};
  class Observer{
    constructor(callback,options){this.callback=callback;this.options=options;this.targets=new Set();instance=this;}
    observe(card){this.targets.add(card);}
    unobserve(card){this.targets.delete(card);}
    disconnect(){this.targets.clear();}
  }
  const refresh=createImageWarmup({closest:()=>root,querySelectorAll:()=>current},Observer);
  refresh();
  assert.equal(instance.options.root,root);
  assert.deepEqual(images.map(img=>img.loading),['eager','eager','lazy','lazy','lazy']);
  instance.callback([{target:cards[2],isIntersecting:true},{target:cards[3],isIntersecting:false}]);
  assert.equal(images[2].loading,'eager');
  assert.equal(images[3].loading,'lazy');
  assert.equal(instance.targets.has(cards[2]),false);
  current=cards.slice(0,2);refresh();
  assert.equal(instance.targets.size,0);
});
