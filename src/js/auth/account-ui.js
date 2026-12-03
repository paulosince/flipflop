import {initAuth,subscribeAuth,signInWithGoogle,signOut} from '../auth.js';
export function createAccountUI({reading,showToast,onUser}) {
  let accountUser=null;
  function updateAuthUI(user) {
    accountUser=user;
    reading.setReader(user?.id || user?.uid || user?.sub);
    syncReadingPreference();
    onUser(user);
    document.querySelectorAll('[data-auth-button]').forEach((button) => {
      button.hidden = Boolean(user);
      button.textContent = button.classList.contains('desktop-auth') ? 'Entrar com Google' : 'Entrar';
      button.title = 'Entrar com Google';
    });
    document.querySelectorAll('[data-account]').forEach(button => {
      button.textContent = user ? 'Perfil' : 'Entrar';
    });
    document.querySelector('#auth-title').innerHTML = user ? 'Você já está no Flip Flop<span>.</span>' : 'Entre no Flip Flop<span>.</span>';
    document.querySelector('#google-sign-in').hidden = Boolean(user);
    document.querySelector('#google-sign-out').hidden = !user;
    document.querySelector('#auth-status-copy').textContent = user?.email || 'Sua estante e suas notas ficam na sua conta.';
  }
  
  const preferenceButton = document.querySelector('#reading-preference');
  function syncReadingPreference() {
    preferenceButton.textContent = reading.isPaused() ? 'Retomar a contagem de leitura' : 'Pausar e zerar meu tempo de leitura';
  }
  async function setReadingPreference(paused) {
    try {
      await reading.setPaused(paused);
      showToast(paused ? 'Tempo de leitura zerado. Contagem pausada.' : 'Contagem de leitura retomada.');
      return true;
    } catch {
      showToast('O histórico não pôde ser atualizado. Tente novamente.');
      return false;
    } finally {
      syncReadingPreference();
    }
  }
  preferenceButton.addEventListener('click', () => setReadingPreference(!reading.isPaused()));
  subscribeAuth(updateAuthUI);
  const pauseRequested = location.hash === '#pausar-leitura';
  const resetGuest = pauseRequested ? setReadingPreference(true) : Promise.resolve(true);
  initAuth().then(async ({user}) => {
    updateAuthUI(user);
    if (!pauseRequested) return;
    const accountDone = !user || await setReadingPreference(true);
    if (await resetGuest && accountDone) history.replaceState(null, '', location.pathname + location.search);
  });
  return {handleClick(target){
  if (target.matches('[data-auth-button]')) {
    if (accountUser) signOut().then(() => showToast('Saiu da sua conta.')).catch(() => showToast('Não foi possível sair agora.'));
    else document.querySelector('#auth-modal').hidden = false;
  }
  if (target.matches('[data-auth-close]') || target.matches('#auth-modal')) document.querySelector('#auth-modal').hidden = true;
  if (target.matches('#google-sign-in')) signInWithGoogle().catch((error) => showToast(error.message || 'Não foi possível iniciar o Google agora.'));
  if (target.matches('[data-sign-out]')) signOut().then(() => showToast('Saiu da sua conta.')).catch(() => showToast('Não foi possível sair agora.'));
  if (target.matches('[data-account]')) document.querySelector('#auth-modal').hidden = false;
  if (target.matches('#google-sign-out')) signOut().then(() => { document.querySelector('#auth-modal').hidden = true; showToast('Saiu da sua conta.'); }).catch(() => showToast('Não foi possível sair agora.'));
}};
}
