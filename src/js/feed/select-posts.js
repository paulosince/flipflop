export function selectPosts({posts,sharedPost,state,voteCount}) {
  let list = sharedPost && state.view === 'home' ? [sharedPost,...posts.filter(p=>p!==sharedPost)] : [...posts];
  if (state.view === 'saved') list = list.filter((post) => state.saved.includes(post.id) || Boolean(state.notes?.[post.id]?.trim()));
  if (state.view === 'flips' || state.view === 'flops') {
    const score = post => {
      const balance = voteCount(post.id,1,state) - voteCount(post.id,-1,state);
      return state.view === 'flips' ? balance : -balance;
    };
    list = list.filter(post => score(post) > 0).sort((a,b) => score(b) - score(a));
  }
  if (state.filter === 'audio') list = list.filter((post) => post.kind === 'audio');
  if (state.filter === 'ideas') list = list.filter((post) => post.kind !== 'audio');
  return list;
}
