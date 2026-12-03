export function initPwa({scroller,showToast}) {
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js').catch(console.error);
  }
  
  const indicator = document.querySelector('.refresh-indicator');
  let pull;
  let refreshing = false;
  function resetPull() {
    pull = null;
    if (!refreshing) indicator.hidden = true;
  }
  document.addEventListener('touchstart', event => {
    resetPull();
    if (document.body.classList.contains('immersive-feed') || refreshing || event.touches.length !== 1 || scroller.scrollTop > 0 ||
        event.target.closest('button,a,input,textarea,[role="dialog"],.flip-back')) return;
    const touch = event.touches[0];
    pull = {x:touch.clientX, y:touch.clientY, distance:0};
  }, {passive:true});
  document.addEventListener('touchmove', event => {
    if (!pull) return;
    const touch = event.touches[0];
    const dy = touch.clientY - pull.y;
    const dx = Math.abs(touch.clientX - pull.x);
    if (!pull.distance && Math.max(dx,Math.abs(dy)) < 6) return;
    if (event.touches.length !== 1 || scroller.scrollTop > 0 || (!pull.distance && (dy <= dx || dy < 0))) return resetPull();
    if (!event.cancelable) return resetPull();
    event.preventDefault();
    pull.distance = Math.max(0,dy);
    indicator.hidden = !pull.distance;
    indicator.style.setProperty('--pull', Math.min(90,dy*.65) + 'px');
    indicator.style.setProperty('--angle', dy*4 + 'deg');
  }, {passive:false});
  document.addEventListener('touchcancel',resetPull);
  document.addEventListener('touchend',async () => {
    if (!pull || pull.distance < 68) return resetPull();
    refreshing = true;
    pull = null;
    indicator.classList.add('loading');
    try {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.update();
        const worker = reg.installing || reg.waiting;
        if (worker) {
          await new Promise((resolve,reject) => {
            const timeout = setTimeout(() => finish(false), 20000);
            function finish(ok) {
              clearTimeout(timeout);
              worker.removeEventListener('statechange',changed);
              ok ? resolve() : reject(new Error('update'));
            }
            function changed() {
              if (worker.state === 'installed') worker.postMessage('activate-update');
              if (worker.state === 'activated') finish(true);
              if (worker.state === 'redundant') finish(false);
            }
            worker.addEventListener('statechange',changed);
            changed();
          });
        }
      }
      location.reload();
    } catch {
      refreshing = false;
      indicator.classList.remove('loading');
      resetPull();
      showToast('Não foi possível atualizar agora.');
    }
  });
}
