import test from 'node:test';
import assert from 'node:assert/strict';
import {relatedTrackPosts} from '../src/js/media/track-sheet.js';
import {renderPost} from '../src/js/components/post.js';

test('track discovery uses the recording ID, not matching song titles',()=>{
  const posts=[
    {id:'one',trackId:'single',trackName:'A música'},
    {id:'two',trackId:'single',trackName:'A música'},
    {id:'three',trackId:'alternate',trackName:'A música'},
    {id:'four'},
  ];
  assert.deepEqual(relatedTrackPosts(posts,'single','one'),[posts[1]]);
  assert.deepEqual(relatedTrackPosts(posts,undefined,'one'),[]);
});

test('track details and audio playback are separate controls',()=>{
  const slide={title:'Título',subtitle:'Texto',image:'/foto.webp'};
  const html=renderPost({id:'test',kind:'ideas',visual:'edition',themes:[],tags:[],slides:[slide,slide],audioUrl:'/trilha.mp3',trackName:'Trilha'}, {saved:[],liked:[],notes:{}});
  const details=[...html.matchAll(/<button[^>]*data-track-post="test"[^>]*>/g)];
  const audio=[...html.matchAll(/<button[^>]*class="post-track-control"[^>]*>/g)];
  assert.equal(details.length,2);
  assert.equal(audio.length,2);
  assert.ok(details.every(([tag])=>!tag.includes('data-play')));
  assert.ok(audio.every(([tag])=>tag.includes('data-play="test"')));
});
