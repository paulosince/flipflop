import { playReactionSound } from './reaction-sound.js';

export function initStories({feed, slides, voteCount, vote, onPage, notify}) {
  let drag, active, elapsed = 0, last = performance.now(), duration;
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const submitting = new Set();
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A small lateral sway hints at the voting gesture without moving the feed.
  // Only the card in focus animates; never compete for its transform.
  let idleStack, idleMotion;
  function stopIdle() {
    idleMotion?.cancel();
    idleMotion = idleStack = null;
  }
  function floatCard(stack) {
    if (!stack || reduced() || stack.classList.contains('paging') ||
        stack.hasAttribute('data-reaction') ||
        stack.querySelector('.post-visual.show-back:not([inert])')) {
      stopIdle();
      return;
    }
    if (idleStack === stack && idleMotion) return;
    stopIdle();
    idleStack = stack;
    idleMotion = stack.animate([
      {transform:'translate(0,0) rotate(0deg)',offset:0},
      {transform:'translate(-5px,-2px) rotate(-.65deg)',offset:.25},
      {transform:'translate(0,-3px) rotate(0deg)',offset:.5},
      {transform:'translate(5px,-2px) rotate(.65deg)',offset:.75},
      {transform:'translate(0,0) rotate(0deg)',offset:1}
    ].map(frame => ({...frame,easing:'ease-in-out'})),
    {duration:5800,iterations:Infinity});
  }

  function turn(deck, page) {
    if (!deck?.dataset.deck) return;
    const stack = deck.querySelector('.deck-stack');
    const current = slides.get(deck.dataset.deck) || 0;
    const incoming = stack.children[page];
    if (!incoming || current === page || stack.classList.contains('paging')) return;
    const previous = stack.children[current];
    stopIdle();
    onPage(deck,page);
    active = null;
    if (reduced()) return;

    stack.classList.add('paging');
    previous.style.visibility = 'visible';
    const direction = page > current ? 1 : -1;
    const radius = stack.clientWidth / 2;
    // Mount both pages on perpendicular faces, then rotate their common parent.
    previous.style.transform = `translateZ(${radius}px)`;
    incoming.style.transform = `rotateY(${direction*90}deg) translateZ(${radius}px)`;
    const camera = Math.round(radius*3.9);
    const pose = angle => `perspective(${camera}px) translateZ(-${radius}px) rotateY(${angle}deg)`;
    const rotation = stack.animate([{transform:pose(0)},{transform:pose(-direction*90)}], {
      duration:640,easing:'cubic-bezier(.38,.08,.38,.96)',fill:'both'
    });
    rotation.finished.catch(() => {}).finally(() => {
      rotation.cancel();
      previous.style.removeProperty('transform');
      incoming.style.removeProperty('transform');
      previous.style.removeProperty('visibility');
      stack.classList.remove('paging');
    });
  }

  function tint(stack, direction, strength) {
    stack.dataset.reaction = direction > 0 ? 'Flip' : 'Flop';
    stack.style.setProperty('--reaction-strength',Math.min(1,strength));
  }
  function clearFeedback(stack) {
    delete stack.dataset.reaction;
    stack.style.removeProperty('--reaction-strength');
    stack.style.removeProperty('transform');
  }

  async function react(article,direction,toggle) {
    const id = article.dataset.id;
    if (submitting.has(id)) return;
    submitting.add(id);
    stopIdle();
    const stack = article.querySelector('.deck-stack');
    const button = article.querySelector('[data-vote="'+direction+'"]');
    const retracting = toggle && button?.getAttribute('aria-pressed') === 'true';
    if (!retracting) playReactionSound(direction,notify);
    if (stack && !retracting) tint(stack,direction,1);
    const next = article.nextElementSibling?.dataset.id;
    const view = document.querySelector('.mobile-nav-item.active')?.dataset.view;
    try {
      const accepted = await vote(id,direction,toggle);
      if (accepted !== true || view !== document.querySelector('.mobile-nav-item.active')?.dataset.view) return;
      if (stack?.isConnected) {
        const start = getComputedStyle(stack).transform;
        const lean = stack.style.transform || 'translateX('+direction*12+'px) rotate('+direction*2+'deg)';
        const frames = reduced() ? [{opacity:1},{opacity:1}] : [
          {transform:start,opacity:1,offset:0},
          {transform:lean+' scale(1.015)',opacity:1,offset:.45},
          {transform:'translateX('+direction*110+'%) rotate('+direction*9+'deg)',opacity:0}
        ];
        await stack.animate(frames,{duration:reduced()?220:480,easing:'ease-in'}).finished;
      }
      if (next) feed.querySelector('[data-id="'+next+'"]')?.scrollIntoView({block:'start',behavior:reduced()?'instant':'smooth'});
    } finally {
      submitting.delete(id);
      if (stack) clearFeedback(stack);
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
    if (!stack || stack.classList.contains('paging') || !event.isPrimary || event.button || event.target.closest('button,a,.flip-back,input,textarea') || drag || submitting.has(stack.closest('.post-card').dataset.id)) return;
    stopIdle();
    drag = {stack,id:event.pointerId,x:event.clientX,y:event.clientY,time:performance.now()};
    stack.setPointerCapture(event.pointerId);
  });
  feed.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
    if (!drag.axis && Math.max(Math.abs(dx),Math.abs(dy)) > 9) drag.axis = Math.abs(dx)>1.35*Math.abs(dy) ? 'x' : 'y';
    if (drag.axis === 'x') {
      const ratio = dx / drag.stack.offsetWidth;
      tint(drag.stack,Math.sign(dx),Math.abs(ratio)*4.5);
      if (!reduced()) drag.stack.style.transform = 'translateX('+dx+'px) rotate('+ratio*7+'deg)';
    }
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    const {stack,x,y,time,axis} = drag; drag = null;
    const dx = event.clientX-x, dy = event.clientY-y;
    if (event.type === 'pointerup' && axis === 'x' && Math.abs(dx)>Math.max(54,stack.offsetWidth*.19) && Math.abs(dx)>1.25*Math.abs(dy)) {
      react(stack.closest('.post-card'),Math.sign(dx),false);
    } else {
      clearFeedback(stack);
      if (event.type !== 'pointerup' || axis || Math.hypot(dx,dy)>9 || performance.now()-time>400) return;
      const deck = stack.closest('[data-deck]');
      if (!deck) return;
      const fraction = (x-stack.getBoundingClientRect().left)/stack.offsetWidth;
      if (fraction<.4 || fraction>.6) turn(deck,(slides.get(deck.dataset.deck)||0)+(fraction<.4?-1:1));
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) feed.addEventListener(type,release);

  let plumeLayer, emitted, nextEmission = 0;
  function showVotePlumes(article, now) {
    const layer = article?.querySelector('.vote-plume');
    if (layer !== plumeLayer) {
      plumeLayer?.querySelectorAll('.vote-particle').forEach(particle => particle.remove());
      plumeLayer = layer;
      emitted = {flips:0,flops:0};
      nextEmission = 0;
    }
    if (!layer || reduced() || now < nextEmission || !layer.getClientRects().length) return;
    nextEmission = now + 160;
    for (const direction of [-1,1]) {
      const field = direction === 1 ? 'flips' : 'flops';
      const total = voteCount(article.dataset.id,direction);
      emitted[field] = Math.min(emitted[field],total);
      if (emitted[field] >= total) continue;
      emitted[field]++;
      const particle = document.createElement('i');
      particle.className = 'vote-particle ' + field;
      particle.setAttribute('aria-hidden','true');
      particle.textContent = direction === 1 ? '❤️' : '💩';
      // Both sides drift toward the photo as the reaction rises.
      const inward = -direction * (48 + Math.random()*32);
      const height = 104 + Math.random()*68;
      const tilt = (Math.random()-.5)*32;
      const pose = (x,y,scale,angle) =>
        `translate(calc(-50% + ${x}px),calc(-50% - ${y}px)) rotate(${angle}deg) scale(${scale})`;
      layer.append(particle);
      const lift = particle.animate([
        {opacity:1,transform:pose(0,0,1,direction*12)},
        {opacity:.76,offset:.32,transform:pose(inward*.55,height*.3,.72,0)},
        {opacity:.38,offset:.7,transform:pose(inward*.75,height*.72,.42,tilt*.6)},
        {opacity:0,transform:pose(inward,height,.16,tilt)}
      ],{duration:1450+Math.random()*450,easing:'ease-out'});
      lift.finished.then(() => particle.remove(),() => particle.remove());
    }
  }

  function tick() {
    const now = performance.now(), delta = Math.min(now-last,200);
    last = now;
    if (document.hidden || drag || submitting.size || document.querySelector('dialog[open],#auth-modal:not([hidden])')) {
      stopIdle();
      return;
    }
    const article = document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest('.post-card');
    floatCard(article?.querySelector('.deck-stack'));
    if (!article?.querySelector('.post-visual.show-back:not([inert])')) showVotePlumes(article,now);
    const deck = article?.querySelector('[data-deck]');
    if (!deck) return;
    const index = slides.get(deck.dataset.deck)||0;
    const stack = deck.querySelector('.deck-stack'), card = stack.children[index];
    if (stack.classList.contains('paging') || card.classList.contains('show-back') || card.dataset.turning) return;
    const bar = deck.querySelector('[data-page="'+index+'"] i');
    if (!bar) return;
    if (active !== card) {
      active = card; elapsed = 0;
      duration = Math.max(6500,2100+card.querySelector('.visual-caption').textContent.trim().split(/\s+/).length*330);
      updatePause(deck.querySelector('[data-story-pause]'));
    }
    if (paused) return;
    elapsed = Math.min(duration,elapsed+delta);
    bar.style.setProperty('--fill',elapsed/duration);
    if (elapsed===duration && index+1<stack.children.length) turn(deck,index+1);
  }
  setInterval(tick,100);
}
