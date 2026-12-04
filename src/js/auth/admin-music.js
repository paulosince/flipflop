const id='beautiful-things';
export function createAdminMusic({rpc,tracks,button,demo,showToast,closeAccount}){
  let account=null,revision=0,allowed=false,autoTried=false,opening=false;
  async function open() {
    if(!allowed||opening)return;
    opening=true;
    const generation=revision;
    try {
      const track=await rpc('admin_music_demo',{demo_id:id});
      if(generation!==revision)return;
      if(track?.id!==id){showToast('O teste não está liberado para esta conta.');return;}
      closeAccount();
      tracks.openAdminDemo(track);
    } catch {
      if(generation===revision)showToast('Não foi possível abrir o teste de música agora.');
    } finally { if(generation===revision) opening=false; }
  }
  button.addEventListener('click',open);
  return {async accountChanged(user){
    const key=user?.id??user?.uid??user?.sub??null;
    if(!key&&!account)return;
    if(key&&key===account)return;
    account=key;
    const generation=++revision;
    button.hidden=true;
    tracks.closeAdminDemo();
    allowed=false;
    opening=false;
    autoTried=false;
    if(!key)return;
    try {
      const role=await rpc('account_role');
      if(generation!==revision||role!=='admin')return;
      allowed=true;
      button.hidden=false;
      if(demo===id&&!autoTried){autoTried=true;await open();}
    } catch { /* Fail closed, without affecting the rest of the app. */ }
  }};
}
