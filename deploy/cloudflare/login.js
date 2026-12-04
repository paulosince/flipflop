import { createInternalNeonAuth } from '@neon/auth';


const button=document.querySelector('#beta-google'),message=document.querySelector('#beta-status');
const current=new URL(location.href);
const returning=current.searchParams.get('retorno')==='google'||current.searchParams.has('neon_auth_session_verifier');
const failed=current.searchParams.get('retorno')==='erro'||current.searchParams.has('error');
function betaDestination(value){
  if(!value||!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return '/flipflop/';
  const p=new URL(value,location.origin);
  return p.origin===location.origin&&p.pathname.startsWith('/flipflop/')?p.pathname+p.search:'/flipflop/';
}
const next=betaDestination(current.searchParams.get('next'));
const compactJwt=/^[\w-]+\.[\w-]+\.[\w-]+$/;
let neon;
try {neon=createInternalNeonAuth(import.meta.env.VITE_NEON_AUTH_URL);}
catch {message.textContent='Não foi possível carregar o acesso. Atualize a página e tente novamente.';}

function finish() {
  const clean=new URL('/beta-entrar',location.origin);
  clean.searchParams.set('next',next);
  history.replaceState(history.state,'',clean.href);
  button.disabled=false;
}
async function resume(){
  try {
    const {data,error}=await neon.adapter.getSession();
    if(error)throw error;
    if(!data?.user){
      message.textContent=returning?'O Google voltou, mas a sessão não foi recuperada. Tente entrar novamente.':'Apenas para a conta autorizada.';
      return;
    }
    let token=await neon.getJWTToken();
    if(!compactJwt.test(token??'')){
      const {data,error}=await neon.adapter.token();
      if(error)throw error;
      token=data?.token;
    }
    if(!compactJwt.test(token??''))throw new Error('Sessão ausente');
    const response=await fetch('/beta/session',{method:'POST',headers:{authorization:'Bearer '+token},cache:'no-store'});
    if(response.status===204){finish();location.replace(next);return;}
    if(response.status===403)message.textContent='Esta conta não está autorizada no beta. Use a conta Google aprovada.';
    else message.textContent='Não foi possível confirmar a sessão. Tente novamente.';
  } catch {message.textContent='Não foi possível confirmar a sessão. Tente novamente.';}
  finally {if(button.disabled)finish();}
}
if(neon){
  button.addEventListener('click',async()=>{
    button.disabled=true;
    message.textContent='Abrindo o Google…';
    try {
      const callbackURL=new URL('/beta-entrar',location.origin);
      callbackURL.searchParams.set('next',next);
      callbackURL.searchParams.set('retorno','google');
      const errorCallbackURL=new URL(callbackURL);
      errorCallbackURL.searchParams.set('retorno','erro');
      const {data,error}=await neon.adapter.signIn.social({provider:'google',callbackURL:callbackURL.href,errorCallbackURL:errorCallbackURL.href});
      if(error||!data?.url)throw new Error('Google indisponível');
      // The SDK normally performs the navigation; keep an explicit fallback.
      if(!data.redirect)location.assign(data.url);
    } catch {
      message.textContent='Não foi possível abrir o Google. Tente novamente.';
      button.disabled=false;
    }
  });
  if(failed){
    message.textContent='A entrada com Google não foi concluída. Tente novamente.';
    finish();
  } else {
    if(returning)message.textContent='Confirmando a entrada no Flip Flop…';
    void resume();
  }
}
