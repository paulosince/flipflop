import test from 'node:test';
import assert from 'node:assert/strict';
import {renderPost} from '../src/js/components/post.js';
import {setCaptionExpanded} from '../src/js/posts/caption.js';
test('additional text is escaped, initially hidden, and scoped to a slide',()=>{
  const slide={title:'Title',subtitle:'Body',moreText:'<script>extra</script>',image:'/photo.webp',alt:'Photo'};
  const html=renderPost({id:'test',kind:'ideas',visual:'edition',themes:['Theme'],tags:['Theme'],slides:[slide,slide]}, {saved:[],liked:[],notes:{}});
  assert.match(html,/id="caption-test-0"/);assert.match(html,/aria-controls="caption-test-1"/);
  assert.match(html,/class="slide-more-text" hidden/);
  assert.ok(html.includes('&lt;script&gt;extra&lt;/script&gt;'));
  assert.ok(!html.includes('<script>extra'));
});
test('more and less synchronize content, label and accessibility state',()=>{
  const classes=new Set(),button={setAttribute(k,v){this[k]=v;}},extra={hidden:true},text={scrollTop:24};
  const caption={classList:{toggle(k,v){v?classes.add(k):classes.delete(k);}},querySelector(s){return s==='[data-caption-more]'?button:s==='.slide-more-text'?extra:text;}};
  setCaptionExpanded(caption,true);assert.ok(classes.has('is-expanded'));assert.equal(extra.hidden,false);assert.equal(button.textContent,'menos');assert.equal(button['aria-expanded'],'true');
  setCaptionExpanded(caption,false);assert.equal(extra.hidden,true);assert.equal(button.textContent,'mais');assert.equal(text.scrollTop,0);assert.equal(classes.size,0);
});
