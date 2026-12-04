// Reveal once the feed exists; the splash never waits for network or authentication.
export function revealFeed(){
  const root=document.documentElement;
  if(root.dataset.launch!=='show')return;
  return new Promise(resolve=>{
    const standalone=matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    // An installed PWA already had a system launch screen. Avoid a second pause.
    const hold=standalone?0:160;
    setTimeout(()=>{
      if(root.dataset.launch==='show'){
        root.dataset.launch='fade';
        setTimeout(()=>{if(root.dataset.launch==='fade')delete root.dataset.launch;},300);
      }
      resolve();
    },hold);
  });
}
