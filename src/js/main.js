import demoVotes from './data/demo-votes.json';
import {posts} from './data/content.js';
import {getState,subscribe,toggleVote,toggleSaved,saveNote,setFilter,setView} from './state.js';
import {trackReading} from './reading-interest.js';
import {initHarbor} from './harbor-sound.js';
import {initStories} from './stories.js';
import {rpc} from './storage/rpc.js';
import {setupSharing} from './social/sharing.js';
import {createVotes} from './social/votes.js';
import {createInbox} from './social/inbox.js';
import {createToast} from './core/toast.js';
import {createAudioPlayer} from './media/audio-player.js';
import {initTrackSheet} from './media/track-sheet.js';
import {createFeedController} from './feed/controller.js';
import {createNavigation} from './feed/navigation.js';
import {arrangeDeck,FEED_CUBE_LIMIT} from './feed/deck-layout.js';
import {initAmbient} from './feed/ambient.js';
import {createAccountUI} from './auth/account-ui.js';
import {createAdminMusic} from './auth/admin-music.js';
import {createPostActions} from './posts/actions.js';
import {createVideoDemo} from './posts/video-demo.js';
import {initPwa} from './core/pwa.js';
import {revealFeed} from './core/launch.js';
import {createReader} from './feed/reader.js';
import {initCaptions} from './posts/caption.js';
import {initComments} from './social/comments.js';

const feed=document.querySelector('#feed'),scroller=document.querySelector('.app-shell');
const reading=trackReading(feed,posts);
const showToast=createToast(document.querySelector('#toast'));
const player=createAudioPlayer({audio:document.querySelector('#audio-player'),feed,posts,showToast});
const slides=new Map(posts.map(post=>[post.id,0]));
let currentUser=null;
const user=()=>currentUser;
let reader;
const login=()=>{
  const show=()=>{document.querySelector('#auth-modal').hidden=false;};
  if(reader?.isMagazineOpen())reader.close(show);else show();
};
const openShare=setupSharing({user,login});
const sharedParams = new URLSearchParams(location.search);
let sharedReaderPage=null;
const sharedPost = posts.find(post=>post.id === sharedParams.get('post'));
if (sharedPost) {
  const page=Number(sharedParams.get('pagina'));
  const index=Number.isInteger(page) ? Math.max(0,Math.min(sharedPost.slides.length-1,page-1)) : 0;
  if(index>=FEED_CUBE_LIMIT||sharedParams.get('leitura')==='1')sharedReaderPage=index;
  slides.set(sharedPost.id,Math.min(index,FEED_CUBE_LIMIT-1));
  setView('home');setFilter('all');
}
const showInbox=createInbox({posts,user,getState,rpc});
const votes=createVotes({feed,demoVotes,getState,toggleVote,rpc,user,showToast,onSync:()=>reader?.updateVotes(),
  paintFeed:state=>controller.paintFeed(state),remote:import.meta.env.VITE_MULTI_REACTIONS_REMOTE==='true'});
const controller=createFeedController({feed,posts,sharedPost,slides,getState,
  voteCount:votes.voteCount,syncLikes:votes.syncLikes,player,showInbox});
const navigation=createNavigation({setView,setFilter});
const postActions=createPostActions({feed,posts,slides,getState,toggleSaved,saveNote,showToast,player,
  openShare,likePost:votes.likePost,setPostFilter:navigation.setPostFilter});

controller.applyView(getState());
let previous=getState();
subscribe(state=>{
  const likesOnly=previous.liked!==state.liked;
  previous=state;
  if(likesOnly)votes.refreshVotes();else controller.applyView(state,true);
});

const magazineComments=initComments({feed,rpc,user,showToast,login,inline:true});
const tracks=initTrackSheet({feed,posts,base:import.meta.env.BASE_URL});
const adminMusic=createAdminMusic({rpc,tracks,button:document.querySelector('#admin-music-test'),
  demo:sharedParams.get('musica'),showToast,closeAccount(){document.querySelector('#auth-modal').hidden=true;}});
const videoDemo=import.meta.env.VITE_FLIPFLOP_BETA==='true'?createVideoDemo({
  feed,scroller,player,showToast,
  goHome(){setView('home');setFilter('all');},
  onPosts(items){controller.setLocalPosts(items.map(item=>({...item,localVideo:true})),()=>videoDemo.attachVideos());}
}):null;
const account=createAccountUI({reading,showToast,onUser(next){
  currentUser=next;
  void videoDemo?.accountChanged(next);
  adminMusic.accountChanged(next);
  votes.accountChanged(next);
  magazineComments.refresh();
  if(getState().view==='messages')showInbox();
  votes.refreshVotes();
}});
document.addEventListener('click',async event=>{
  const target=event.target.closest('button,a,.audio-track');
  if(!target)return;
  if(target.matches('[data-view]')){event.preventDefault();navigation.navigate(target.dataset.view);}
  account.handleClick(target);
  await postActions(target);
});

const ambient=initAmbient({feed,scroller,onFocus:player.pauseUnless});
const captions=initCaptions(feed);
function positionPage(deck,index){
  slides.set(deck.dataset.deck,index);arrangeDeck(deck,index);captions.schedule();ambient.schedule();
}
reader=createReader({
  magazineOptions:{comments:magazineComments,voteCount:votes.voteCount,react:votes.addReaction,share(id,page){
    const post=posts.find(item=>item.id===id);
    if(post)openShare(post,Math.min(page,post.slides.length-1),{reading:true});
  }},
  feed,scroller,magazines:new Map(posts.filter(p=>p.magazine).map(p=>[p.id,p.magazine])),
  getPage:deck=>slides.get(deck.dataset.deck)||0,setPage:positionPage,
  onLayout(){captions.schedule();ambient.schedule();}
});
initStories({feed,slides,reader,openingReady:revealFeed(),voteCount:votes.voteCount,notify:showToast,vote:votes.addReaction,onTransition:ambient.transition,onPage:positionPage});
if(sharedReaderPage!==null)requestAnimationFrame(()=>{
  const article=Array.from(feed.children).find(el=>el.dataset.id===sharedPost.id);
  if(article)reader.open(article,{fromPage:sharedReaderPage});
});
initComments({feed,rpc,user,showToast,login});
initPwa({scroller,showToast});
initHarbor(feed,showToast);
