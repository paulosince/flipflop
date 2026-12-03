export function initStories({feed, slides, vote, onPage, notify}) {
  let drag, active, elapsed = 0, last = performance.now(), duration;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const submitting = new Set();
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function turn(deck, page) {
    if (!deck?.dataset.deck || page < 0 || page >= deck.querySelector('.deck-stack').children.length) return;
    onPage(deck,page);
    active = null;
  }

  async function react(article,direction,toggle) {
    const id = article.dataset.id;
    if (submitting.has(id)) return;
    submitting.add(id);
    const next = article.nextElementSibling?.dataset.id;
    const view = document.querySelector('.mobile-nav-item.active')?.dataset.view;
    try {
      const accepted = await vote(id,direction,toggle);
      if (accepted !== true || view !== document.querySelector('.mobile-nav-item.active')?.dataset.view) return;
      if (article.isConnected && !reduced()) {
        const stack = article.querySelector('.deck-stack');
        if (stack) await stack.animate([{transform: getComputedStyle(stack).transform,opacity:1},{transform:'translateX('+direction*110+'%) rotate('+direction*8+'deg)',opacity:0}],{duration:180,easing:'ease-in'}).finished;
      }
      if (next) feed.querySelector('[data-id="'+next+'"]')?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
      notify(direction === 1 ? 'Flip 👍' : 'Flop 👎');
    } finally {
      submitting.delete(id);
      article.querySelector('.deck-stack')?.style.removeProperty('transform');
    }
  }

  feed.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-vote')) react(button.closest('.post-card'),Number(button.dataset.vote),true);
    if (button.hasAttribute('data-page')) turn(button.closest('[data-deck]'),Number(button.dataset.page));
    if (button.hasAttribute('data-story-pause')) { paused = !paused; updatePause(button); }
  });
  function updatePause(button) {
    if (!button) return;
    button.textContent = paused ? '▶' : 'Ⅱ';
    button.setAttribute('aria-label', paused ? 'Retomar avanço automático' : 'Pausar avanço automático');
  }

  feed.addEventListener('pointerdown', event => {
    const stack = event.target.closest('.deck-stack');
    if (!stack || !event.isPrimary || event.button || event.target.closest('button,a,.flip-back,input,textarea') || drag) return;
    drag = {stack,id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now()};
    stack.setPointerCapture(event.pointerId);
  });
  feed.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    if (!drag.axis && Math.max(Math.abs(dx),Math.abs(dy)) > 9) drag.axis = Math.abs(dx)>1.35*Math.abs(dy) ? 'x' : 'y';
    if (drag.axis === 'x') drag.stack.style.transform = 'translateX('+dx+'px) rotate('+dx/drag.stack.offsetWidth*7+'deg)';
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const {stack,x,y,time,axis} = drag; drag = null;
    const dx = event.clientX-x, dy = event.clientY-y;
    if (event.type === 'pointerup' && axis === 'x' && Math.abs(dx)>Math.max(54,stack.offsetWidth*.19) && Math.abs(dx)>1.25*Math.abs(dy)) {
      react(stack.closest('.post-card'),Math.sign(dx),false);
    } else {
      stack.style.removeProperty('transform');
      if (event.type !== 'pointerup' || axis || Math.hypot(dx,dy)>9 || performance.now()-time>400) return;
      const deck = stack.closest('[data-deck]');
      if (!deck) return;
      const fraction = (x-stack.getBoundingClientRect().left)/stack.offsetWidth;
      if (fraction<.4 || fraction>.6) turn(deck,(slides.get(deck.dataset.deck)||0)+(fraction<.4?-1:1));
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) feed.addEventListener(type,release);

  function tick() {
    const now = performance.now(), delta = Math.min(now-last,200);
    last = now;
    if (document.hidden || drag || submitting.size || document.querySelector('dialog[open],#auth-modal:not([hidden])')) return;
    const deck = document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('[data-deck]');
    if (!deck) return;
    const index = slides.get(deck.dataset.deck)||0;
    const stack = deck.querySelector('.deck-stack'), card = stack.children[index];
    if (card.classList.contains('show-back') || card.dataset.turning) return;
    const bar = card.querySelector('[data-page="'+index+'"] i');
    if (!bar) return;
    if (active !== card) {
      active = card; elapsed = 0;
      duration = Math.max(6500,2100+card.querySelector('.visual-caption').textContent.trim().split(/\s+/).length*330);
      updatePause(card.querySelector('[data-story-pause]'));
    }
    if (paused) return;
    elapsed = Math.min(duration,elapsed+delta);
    bar.style.setProperty('--fill',elapsed/duration);
    if (elapsed===duration && index+1<stack.children.length) turn(deck,index+1);
  }
  setInterval(tick,100);
}
