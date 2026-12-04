import { createInternalNeonAuth } from '@neon/auth';
const button=document.querySelector('#beta-google'),message=document.querySelector('#beta-status');
let neon;
try {neon=createInternalNeonAuth(import.meta.env.VITE_NEON_AUTH_URL);}
catch {message.textContent='Não foi possível carregar o acesso. Atualize a página e tente novamente.';}
const requested=new URL(location.href).searchParams.get('next')||'/flipflop/';
function nextPath(value) {
  if(!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return '/flipflop/';
  const p=new URL(value,location.origin);
  return p.origin===location.origin&&p.pathname.startsWith('/flipflop/') ? p.pathname+p.search : '/flipflop/';
}
async function resume(){
  try {
    const {data}=await neon.adapter.getSession();
    if(!data?.user)return;
    const token=await neon.getJWTToken();
    if(typeof token!=='string'||!token)return;
    const response=await fetch('/beta/session',{method:'POST',headers:{authorization:'Bearer '+token},cache:'no-store'});
    if(response.ok) location.replace(nextPath(requested));
    else if(response.status===403)message.textContent='Esta conta não está autorizada no beta. Use a conta Google aprovada.';
    else message.textContent='Não foi possível confirmar a sessão. Tente novamente.';
  } catch {message.textContent='Não foi possível confirmar a sessão. Tente novamente.';}
}
if(neon){
button.disabled=false;
message.textContent='Apenas para a conta autorizada.';
button.addEventListener('click',async()=>{
  button.disabled=true;
  message.textContent='Abrindo o Google…';
  try {
    const {error}=await neon.adapter.signIn.social({provider:'google',callbackURL:location.origin+'/beta-entrar?'+new URLSearchParams({next:nextPath(requested)})});
    if(error)throw error;
    await resume();
  } catch {message.textContent='Não foi possível abrir o Google. Tente novamente.';}
  finally {button.disabled=false;}
});
resume();
}
