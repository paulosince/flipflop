import test from 'node:test';
import assert from 'node:assert/strict';
import {commentRows} from '../src/js/social/comments.js';
test('replies are grouped once, oldest first, and orphaned replies remain visible',()=>{
 const rows=[{id:'r2',parent_id:'a'},{id:'r1',parent_id:'a'},{id:'orphan',parent_id:'missing'},{id:'a',parent_id:null}];
 const groups=commentRows(rows);
 assert.deepEqual(groups.map(x=>x.row.id),['a','orphan']);
 assert.deepEqual(groups[0].replies.map(x=>x.id),['r1','r2']);
});
