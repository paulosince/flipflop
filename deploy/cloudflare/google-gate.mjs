const rpc='https://ep-wandering-cell-bdy7o5ks.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1/rpc/account_role';
const cookie='__Host-flipflop-session';
const login='/beta-entrar';
const flags='; Path=/; Secure; HttpOnly; SameSite=Lax';
const headers={'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','referrer-policy':'strict-origin','x-content-type-options':'nosniff'};
const respond=(body,status=200,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
const redirect=location=>respond(null,303,{location});
const memo=new Map(), enc=new TextEncoder();
function expiry(token) {
  if(typeof token!=='string'||token.length>2800||!/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token))return 0;
  try {
    const raw=token.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    const exp=JSON.parse(atob(raw)).exp;
    return Number.isSafeInteger(exp)?exp*1000:0;
  } catch{return 0;}
}
async function authorized(token,{fresh=false,fetcher=fetch,now=Date.now()}={}){
  const exp=expiry(token);
  if(exp<=now)return 401;
  const id=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(token)))).join(',');
  if(!fresh && (memo.get(id)||0)>now)return 204;
  try {
    const r=await fetcher(rpc,{method:'POST',redirect:'error',headers:{authorization:'Bearer '+token,'content-type':'application/json','content-profile':'social','accept-profile':'social'},body:'{}'});
    if(r.status===401||r.status===403)return 403;
    if(!r.ok)return 503;
    if(await r.json()!=='admin')return 403;
    if(memo.size>=64)memo.delete(memo.keys().next().value);
    memo.set(id,Math.min(exp,now+30000));
    return 204;
  } catch{return 503;}
}
const publicBrandFiles=new Set(['/beta-login.js','/beta-icon.png','/beta-icon-512.png','/beta.webmanifest']);
const page=`<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#fbfcf7">
<meta name="apple-mobile-web-app-title" content="Flip Flop">
<link rel="apple-touch-icon" href="/beta-icon.png">
<link rel="icon" type="image/png" href="/beta-icon.png">
<link rel="manifest" href="/beta.webmanifest">
<title>Flip Flop · Beta privado</title>
<style>
:root{color-scheme:light;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#183a2a;background:#fbfcf7}
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;padding:max(24px,env(safe-area-inset-top)) 22px max(24px,env(safe-area-inset-bottom));background:radial-gradient(ellipse at 15% 26%,#e4f3ce 0%,transparent 52%),radial-gradient(ellipse at 87% 68%,#fff4ba 0%,transparent 49%),#fbfcf7}
main{text-align:center;inline-size:min(100%,26rem);padding:clamp(1.45rem,6vw,2.65rem);background:#ffffffd9;border:1px solid #fff;border-radius:2rem;box-shadow:0 18px 60px #34481512}
img.mark{display:block;width:87px;height:87px;border-radius:23px;margin:0 auto 1.15rem;box-shadow:0 5px 18px #153d2015}
.badge{display:inline-flex;align-items:center;gap:.4rem;font-size:.77rem;font-weight:700;padding:.38rem .66rem;background:#edf6df;border-radius:99px;color:#3e5a2b}
.badge:before{content:"";inline-size:.38rem;block-size:.38rem;border-radius:50%;background:#6c9e47}
h1{font-size:clamp(2.3rem,9vw,3.3rem);letter-spacing:-.085em;line-height:1.04;margin:.65rem 0 .65rem;font-weight:830}
.intro{margin:0 auto;max-width:23ch;color:#4d5b4e;line-height:1.5}
button{width:100%;min-height:48px;margin-top:1.4rem;display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px;border:1px solid #747775;border-radius:999px;background:#fff;color:#1f1f1f;font:600 .92rem Roboto,Arial,sans-serif;cursor:pointer}
button svg{flex:none;width:18px;height:18px}
button:hover{background:#f7f8f8}
button:focus-visible{outline:3px solid #82a65f;outline-offset:3px}
button:disabled{opacity:.65;cursor:progress}
#beta-status{font-size:.81rem;color:#4d5b4e;line-height:1.45;min-height:1.3rem;margin:.62rem 0 0}
@media(prefers-reduced-motion:no-preference){main{animation:arrival .3s ease-out both}@keyframes arrival{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:none}}}
</style>
</head>
<body><main>
<img class="mark" src="/beta-icon.png" width="87" height="87" alt="">
<span class="badge">Beta privado</span>
<h1>flip flop</h1>
<p class="intro">O app ainda não está aberto ao público.</p>
<button id="beta-google" type="button" disabled>
<svg aria-hidden="true" viewBox="0 0 48 48"><path fill="#4285F4" d="M43.61 24.46c0-1.36-.12-2.66-.35-3.92H24v7.43h11a9.4 9.4 0 0 1-4.08 6.17v5.14h6.6c3.86-3.56 6.09-8.77 6.09-14.82z"/><path fill="#34A853" d="M24 44c5.51 0 10.13-1.82 13.51-4.91l-6.6-5.14c-1.82 1.22-4.15 1.95-6.91 1.95-5.33 0-9.85-3.6-11.47-8.44H5.74v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.53 27.46a12.06 12.06 0 0 1 0-6.92v-5.3H5.74a20.03 20.03 0 0 0 0 17.52l6.79-5.3z"/><path fill="#EA4335" d="M24 12.1c3 0 5.66 1.03 7.78 3.05l5.83-5.83C34.08 5.97 29.49 4 24 4A20 20 0 0 0 5.74 15.24l6.79 5.3C14.15 15.7 18.67 12.1 24 12.1z"/></svg>
<span>Continuar com Google</span></button>
<p id="beta-status" role="status">Carregando o acesso de teste…</p>
<noscript>Ative o JavaScript para entrar no beta.</noscript>
</main><script type="module" src="/beta-login.js"></script></body></html>`;
async function asset(req,env,u) {
  const range=req.method==='GET'&&/\.(mp3|m4a)$/i.test(u.pathname) ? req.headers.get('range') : null;
  const h=new Headers(req.headers);
  h.delete('cookie'); h.delete('authorization');
  if(range) h.delete('range');
  const res=await env.ASSETS.fetch(new Request(req.url,{method:req.method,headers:h}));
  const out=new Headers(res.headers);
  for(const [k,v] of Object.entries(headers))out.set(k,v);
  if (range&&res.status===200) {
    const bytes=await res.arrayBuffer(), size=bytes.byteLength, m=/^bytes=(\d*)-(\d*)$/i.exec(range);
    const start=m&&m[1]?Number(m[1]):Math.max(0,size-Number(m?.[2]));
    const end=m&&m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
    if (!m||(!m[1]&&!m[2])||!Number.isSafeInteger(start)||start>end||start>=size) {
      return respond(null,416,{'content-range':'bytes */'+size,'accept-ranges':'bytes'});
    }
    out.delete('content-encoding');out.set('accept-ranges','bytes');out.set('content-range','bytes '+start+'-'+end+'/'+size);out.set('content-length',String(end-start+1));
    return new Response(bytes.slice(start,end+1),{status:206,headers:out});
  }
  return new Response(res.body,{status:res.status,headers:out});
}
export function createGate(fetcher=fetch) {return {async fetch(req,env){
  const u=new URL(req.url);
  const token=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
  if(u.pathname===login && ['GET','HEAD'].includes(req.method))return respond(req.method==='HEAD'?null:page,200,{
    'content-type':'text/html;charset=utf-8',
    'content-security-policy':"default-src 'self'; style-src 'unsafe-inline'; connect-src 'self' https://ep-wandering-cell-bdy7o5ks.neonauth.c-8.us-east-2.aws.neon.tech; frame-src https://ep-wandering-cell-bdy7o5ks.neonauth.c-8.us-east-2.aws.neon.tech; frame-ancestors 'none'; object-src 'none'; base-uri 'none'"
  });
  if(publicBrandFiles.has(u.pathname)&&['GET','HEAD'].includes(req.method))return asset(req,env,u);
  if(['/beta/session','/beta/sair'].includes(u.pathname)){
    if(req.method!=='POST')return respond(null,405,{allow:'POST'});
    if(req.headers.get('origin')!==u.origin)return respond(null,403);
    if(u.pathname==='/beta/sair')return respond(null,204,{'set-cookie':cookie+'=; Max-Age=0'+flags});
    const incoming=req.headers.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
    const status=await authorized(incoming,{fresh:true,fetcher});
    return respond(null,status,status===204?{'set-cookie':cookie+'='+incoming+'; Max-Age='+Math.min(900,Math.max(0,Math.floor((expiry(incoming)-Date.now())/1000)))+flags}:{});
  }
  if(!['GET','HEAD'].includes(req.method))return respond(null,405,{allow:'GET, HEAD'});
  if(await authorized(token,{fetcher})!==204){
    const document=u.pathname==='/'||u.pathname==='/flipflop/'||req.headers.get('sec-fetch-dest')==='document';
    const next=u.pathname==='/'?'/flipflop/'+u.search:u.pathname+u.search;
    return document?redirect(login+'?'+new URLSearchParams({next})):respond('Beta privado.',401);
  }
  if(u.pathname==='/'||u.pathname==='/flipflop')return redirect('/flipflop/'+u.search);
  return asset(req,env,u);
}};}
export default createGate();
