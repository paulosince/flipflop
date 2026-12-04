const gate = '/beta-entrar';
const cookie = '__Host-flipflop-beta';
const lifetime = 7*24*60*60;
const enc=new TextEncoder();
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const headers={'cache-control':'private, no-store','x-robots-tag':'noindex, nofollow','referrer-policy':'no-referrer'};
const respond=(body,status=200,extra={})=>new Response(body,{status,headers:{...headers,...extra}});
const redirect=(location,extra={})=>respond(null,303,{location,...extra});
function nextPath(s,u) {
  if (typeof s!=='string'||!s.startsWith('/')||s.startsWith('//')||s.includes('\\')) return '/flipflop/';
  try { const p=new URL(s,u.origin); return p.origin===u.origin && (p.pathname==='/'||p.pathname.startsWith('/flipflop/')) ? p.pathname+p.search : '/flipflop/'; }
  catch {return '/flipflop/';}
}
async function key(secret) {
  return crypto.subtle.importKey('raw',enc.encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function matches(secret,value) {
  if(typeof value!=='string'||value.length>72) return false;
  const k=await key(secret);
  const tag=await crypto.subtle.sign('HMAC',k,enc.encode('password:'+secret));
  return crypto.subtle.verify('HMAC',k,tag,enc.encode('password:'+value));
}
async function session(req,secret) {
  const v=req.headers.get('cookie')?.split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1);
  const m=/^(\d{10})\.([a-f0-9]{64})$/.exec(v??'');
  if(!m || Number(m[1])<=Math.floor(Date.now()/1e3))return false;
  const sig=Uint8Array.from(m[2].match(/../g),x=>parseInt(x,16));
  return crypto.subtle.verify('HMAC',await key(secret),sig,enc.encode('session:'+m[1]));
}
function page(next,bad=false) {
  const html='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flip Flop · Beta privado</title><style>body{font:1rem system-ui;background:#f8fbf5;color:#153b2b;margin:0;min-height:100svh;display:grid;place-items:center}main{padding:2rem;width:min(82vw,23rem);box-sizing:border-box}h1{margin-bottom:.25rem}input,button{box-sizing:border-box;display:block;margin:.55rem 0 1rem;width:100%;border-radius:.7rem;padding:.75rem;font:inherit}input{border:1px solid #879e8e}button{border:0;background:#c8eb93;color:#153b2b;font-weight:700}</style><main><h1>Flip Flop</h1><p>Beta privado</p><form method="post" action="'+gate+'"><input type="hidden" name="next" value="'+esc(next)+'"><label for="password">Senha do beta</label><input id="password" name="password" type="password" autocomplete="current-password" maxlength="72" required>'+(bad?'<p role="alert">Senha incorreta.</p>':'')+'<button>Entrar</button></form></main></html>';
  return respond(html,bad?401:200,{'content-type':'text/html;charset=utf-8','content-security-policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"});
}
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
export default {async fetch(req,env) {
  const secret=env.BETA_PASSWORD;
  if (typeof secret!=='string'||secret.length<24) return respond('Beta indisponível.',503);
  const u=new URL(req.url);
  if (u.pathname===gate) {
    if(req.method==='GET')return page(nextPath(u.searchParams.get('next'),u));
    if(req.method!=='POST')return respond(null,405,{allow:'GET, POST'});
    if(req.headers.get('origin')!==u.origin)return respond(null,403);
    if(!req.headers.get('content-type')?.startsWith('application/x-www-form-urlencoded'))return respond(null,415);
    if(Number(req.headers.get('content-length'))>2048)return respond(null,413);
    const data=await req.text();
    if(data.length>2048)return respond(null,413);
    const fields=new URLSearchParams(data);
    const next=nextPath(fields.get('next'),u);
    if(!(await matches(secret,fields.get('password'))))return page(next,true);
    const exp=Math.floor(Date.now()/1e3)+lifetime;
    const sig=Array.from(new Uint8Array(await crypto.subtle.sign('HMAC',await key(secret),enc.encode('session:'+exp))),n=>n.toString(16).padStart(2,'0')).join('');
    return redirect(next,{'set-cookie':cookie+'='+exp+'.'+sig+'; Max-Age='+lifetime+'; Path=/; Secure; HttpOnly; SameSite=Lax'});
  }
  if (!(await session(req,secret))) {
    const doc=u.pathname==='/'||u.pathname==='/flipflop/'||req.headers.get('sec-fetch-dest')==='document';
    return doc&&req.method==='GET'?redirect(gate+'?next='+encodeURIComponent(nextPath(u.pathname+u.search,u))):respond('Beta privado.',401);
  }
  if(!['GET','HEAD'].includes(req.method))return respond(null,405,{allow:'GET, HEAD'});
  if(u.pathname==='/'||u.pathname==='/flipflop')return redirect('/flipflop/'+u.search);
  return asset(req,env,u);
}};