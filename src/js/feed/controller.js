import {createImageWarmup} from '../media/image-warmup.js';
import {selectPosts} from './select-posts.js';
import {arrangeDeck} from './deck-layout.js';
import {renderPost} from '../components/post.js';
export function createFeedController({feed,posts,sharedPost,slides,getState,voteCount,syncLikes,player,showInbox}) {
  const warmImages=createImageWarmup(feed);
  let localPosts=[], onVideosRendered=()=>{};
  function renderFeed(state, animate = false) {
    if (animate && feed.children.length) {
      feed.classList.add('is-leaving');
      window.setTimeout(() => paintFeed(getState()), 180);
    } else paintFeed(state);
  }
  function paintFeed(state) {
    let list = selectPosts({posts,sharedPost,state,voteCount});
    if(state.view==='home'&&state.filter!=='audio')list=[...localPosts,...list];
    const empty = {flips:'Nenhum post com mais Flips por aqui.',flops:'Nenhum post com mais Flops por aqui.',saved:'Você ainda não guardou nenhum post.'};
    feed.innerHTML = list.length ? list.map(post => renderPost(post,state)).join('') : `<div class="empty-state"><h3>${empty[state.view] || 'Nenhum post por aqui.'}</h3><button class="pill-button" data-view="home">Voltar ao início</button></div>`;
    feed.classList.remove('is-leaving');
    bindSlidePositions();
    warmImages();
    player.sync();
    syncLikes();
    player.pauseIfMissing();
    onVideosRendered();
  }
  function bindSlidePositions() {
    feed.querySelectorAll('[data-deck]').forEach(deck => arrangeDeck(deck, slides.get(deck.dataset.deck) || 0));
  }
  function applyView(state, animate = false) {
    document.querySelectorAll('[data-view]').forEach((button) => button.classList.toggle('active', button.dataset.view === state.view));
    const nav = document.querySelector('.mobile-nav');
    const tabs = [...nav.querySelectorAll('[data-view]')];
    const selected = tabs.findIndex(tab => tab.dataset.view === state.view);
    nav.style.setProperty('--tab-count',tabs.length);
    nav.toggleAttribute('data-no-selection',selected < 0);
    if (selected >= 0) nav.style.setProperty('--selected-tab',selected);
    tabs.forEach((tab,index) => {
      if (index === selected) tab.setAttribute('aria-current','page');
      else tab.removeAttribute('aria-current');
    });
    document.body.classList.toggle('home-feed', state.view === 'home');
    const isSocialPlaceholder = ['friends', 'messages'].includes(state.view);
    document.querySelector('.feed-section').hidden = isSocialPlaceholder;
    const routeState = document.querySelector('#route-state');
    routeState.hidden = !isSocialPlaceholder;
    routeState.replaceChildren();
    if(state.view==='messages')showInbox();
    renderFeed(state, animate);
  }
  return {paintFeed,renderFeed,applyView,setLocalPosts(posts,bind){localPosts=posts;onVideosRendered=bind;paintFeed(getState());}};
}
