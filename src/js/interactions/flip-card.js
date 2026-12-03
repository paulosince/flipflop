export async function flipCard(target) {
    const visual = target.closest('.post-visual');
    if (visual.dataset.turning) return;
    visual.dataset.turning = '1';
    const opening = !visual.classList.contains('show-back');
    const duration = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150;
    const edge = opening ? 89.9 : -89.9;
    const phase = (from, to, easing) => visual.animate(
      [{rotate:'y ' + from + 'deg'}, {rotate:'y ' + to + 'deg'}],
      {duration, easing, fill:'forwards'}
    );
    const outgoing = phase(0, edge, 'ease-in');
    await outgoing.finished;
    visual.classList.toggle('show-back', opening);
    const incoming = phase(-edge, 0, 'ease-out');
    outgoing.cancel();
    await incoming.finished;
    incoming.cancel();
    delete visual.dataset.turning;
    if (!visual.inert) visual.querySelector(opening ? '.flip-return' : '.flip-front [data-flip]').focus({preventScroll:true});
}
