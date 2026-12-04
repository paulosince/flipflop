const rpc='https://ep-wandering-cell-bdy7o5ks.apirest.c-8.us-east-2.aws.neon.tech/neondb/rest/v1/rpc/account_role';
const cookie='__Host-flipflop-session';
const login='/beta-entrar';
const flags='; Path=/; Secure; HttpOnly; SameSite=Lax';
const headers={'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer','x-content-type-options':'nosniff'};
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
const page='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flip Flop · Beta privado</title><style>body{font:1rem system-ui;background:#f8fbf5;color:#153b2b;margin:0;min-height:100svh;display:grid;place-items:center}main{padding:2rem;width:min(88vw,23rem);box-sizing:border-box}button{border:0;border-radius:.85rem;padding:.8rem 1rem;background:#c8eb93;color:#153b2b;font:inherit;font-weight:700}</style><main><h1>Flip Flop</h1><p>Beta privado</p><button id="beta-google">Continuar com Google</button><p id="beta-status" role="status"></p></main><script type="module" src="/beta-login.js"></script></html>';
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
  if(u.pathname==='/beta-login.js'&&['GET','HEAD'].includes(req.method))return asset(req,env,u);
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
