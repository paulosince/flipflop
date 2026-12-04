import {createReactionLab} from '../reaction-lab.js';
export function createVotes({feed,demoVotes,getState,toggleVote,rpc,user,showToast,paintFeed,onSync=()=>{},remote=false}) {
  const demoTotals = new Map(demoVotes.map(row => [row.item_id,row]));
  let totals = new Map();
  let likesRequest = 0;
  let likesReady = false;
  const pendingLikes = new Set();
  const reactionLab = createReactionLab({rpc,user,remote});
  function voteCount(id, direction, state = getState()) {
    const field = direction === 1 ? 'flips' : 'flops';
    const row = totals.get(id) || demoTotals.get(id);
    const local = !user() && state[direction === 1 ? 'liked' : 'disliked'].includes(id);
    return Number(row?.[field] || 0) + Number(local) + reactionLab.count(id,direction);
  }
  function syncLikes() {
    for (const button of feed.querySelectorAll('.card-social [data-vote]')) {
      const id = button.dataset.post, direction = Number(button.dataset.vote);
      const kind = direction === 1 ? 'Flip' : 'Flop';
      button.removeAttribute('aria-pressed');
      button.setAttribute('aria-label', 'Dar '+kind);
      const simulated = demoTotals.get(id)?.[direction === 1 ? 'flips' : 'flops'] || 0;
      const count = voteCount(id,direction);
      const description = count + ' votos' + (simulated ? ' (' + simulated + ' simulados)' : '');
      button.setAttribute('aria-description',description);
      button.title = kind + ' · ' + description;
      button.disabled = false;
      const counter = button.querySelector('[data-total]');
      if(counter) counter.textContent = count ? String(count) : '';
    }
    onSync();
  }
  function refreshVotes() {
    if (['flips','flops'].includes(getState().view)) paintFeed(getState());
    else syncLikes();
  }
  async function loadLikes() {
    const request=++likesRequest;
    if (!user()) return;
    const rows=await rpc('vote_summary');
    if(request!==likesRequest)return;
    totals=new Map(rows.map(row=>[row.item_id,row]));likesReady=true;refreshVotes();
  }
  async function likePost(id, direction, toggle = true) {
    if (!user()) {
      const chosen = getState()[direction === 1 ? 'liked' : 'disliked'].includes(id);
      if (toggle || !chosen) toggleVote(id,direction);
      return !(toggle && chosen);
    }
    if(pendingLikes.has(id))return;
    const owner=user().id;
    pendingLikes.add(id);syncLikes();
    try {
      if(!likesReady)await loadLikes();
      if(user()?.id!==owner || !likesReady)return;
      const choice = toggle && totals.get(id)?.mine === direction ? 0 : direction;
      await rpc('set_vote',{post:id,choice});
      if(user()?.id!==owner)return;
      await loadLikes();
      return choice !== 0;
    } catch(err){likesReady=false;showToast(err.message);}
    finally{pendingLikes.delete(id);syncLikes();}
  }
  function accountChanged(account) {
    ++likesRequest;
    totals.clear();likesReady=false;syncLikes();
    reactionLab.load().then(syncLikes).catch(err=>showToast(err.message));
    if(account)loadLikes().catch(()=>{});
  }
  async function addReaction(id,direction){
    try { await reactionLab.add(id,direction); syncLikes(); return true; }
    catch(err){syncLikes();showToast(err.message);return false;}
  }
  return {voteCount,syncLikes,refreshVotes,likePost,addReaction,accountChanged};
}
