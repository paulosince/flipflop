// Only the Google flow and session operations are exposed on the beta origin.
const authBase='https://ep-wandering-cell-bdy7o5ks.neonauth.c-8.us-east-2.aws.neon.tech/neondb/auth';
const authCookie=/^__Secure-neon-auth\.[\w.-]+$/;
const methods=new Map([['get-session','GET'],['token','GET'],['sign-in/social','POST'],['sign-out','POST']]);
const nameOf=value=>value.slice(0,value.indexOf('='));
const verifier='neon_auth_session_verifier';

export function betaDestination(value,origin){
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.includes('\\'))return '/flipflop/';
  const candidate=new URL(value,origin);
  return candidate.origin===origin&&candidate.pathname.startsWith('/flipflop/')?candidate.pathname+candidate.search:'/flipflop/';
}
function loginLocation(origin,next,returnState){
  const url=new URL('/beta-entrar',origin);
  url.searchParams.set('next',betaDestination(next,origin));
  url.searchParams.set('retorno',returnState);
  return url.href;
}
function rewriteCookie(cookie){
  const [pair,...attributes]=cookie.split(';').map(x=>x.trim());
  if(!authCookie.test(nameOf(pair)))return null;
  // Mirror Neon's first-party proxy: host-only, no Partitioned, SameSite=Lax.
  const expiration=attributes.filter(x=>/^(max-age|expires)=/i.test(x));
  return [pair,'Path=/beta-auth','Secure','HttpOnly','SameSite=Lax',...expiration].join('; ');
}

export async function proxyBetaAuth(req,url,fetcher,securityHeaders){
  const route=url.pathname.slice('/beta-auth/'.length);
  const reply=(status,body=null,extra={})=>new Response(body,{status,headers:{...securityHeaders,...extra}});
  const method=methods.get(route);
  if(!method)return reply(404);
  if(req.method!==method)return reply(405,null,{allow:method});
  const origin=req.headers.get('origin');
  if((method==='POST'&&origin!==url.origin)||(origin&&origin!==url.origin))return reply(403);
  const site=req.headers.get('sec-fetch-site');
  if(site&&site!=='same-origin'&&site!=='none')return reply(403);

  const upstream=new URL(authBase+'/'+route);
  const headers=new Headers({origin:url.origin,'x-neon-auth-middleware':'true',accept:'application/json'});
  for(const key of ['user-agent','x-neon-client-info']){
    const value=req.headers.get(key);
    if(value)headers.set(key,value);
  }
  const cookies=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).filter(x=>authCookie.test(nameOf(x)));
  if(cookies.length)headers.set('cookie',cookies.join('; '));
  let body;
  if(route==='get-session'){
    const value=url.searchParams.get(verifier);
    if(value){
      if(value.length>4096)return reply(400);
      upstream.searchParams.set(verifier,value);
    }
  } else if(route==='sign-in/social'){
    const type=req.headers.get('content-type')||'';
    if(!/^application\/json(?:;|$)/i.test(type))return reply(415);
    if(Number(req.headers.get('content-length'))>4096)return reply(413);
    let input;
    try{
      const raw=await req.text();
      if(raw.length>4096)return reply(413);
      input=JSON.parse(raw);
    }catch{return reply(400);}
    if(input?.provider!=='google')return reply(400);
    let next;
    try{
      const callback=new URL(input.callbackURL);
      if(callback.origin!==url.origin||callback.pathname!=='/beta-entrar')return reply(400);
      next=callback.searchParams.get('next');
    }catch{return reply(400);}
    headers.set('content-type','application/json');
    body=JSON.stringify({
      provider:'google',
      callbackURL:loginLocation(url.origin,next,'google'),
      errorCallbackURL:loginLocation(url.origin,next,'erro')
    });
  } else if(route==='sign-out'){
    headers.set('content-type','application/json');
    body='{}';
  }
  let stage='request';
  try {
    const res=await fetcher(upstream.href,{method,headers,body,redirect:'error',signal:AbortSignal.timeout(12000)});
    if([301,302,303,307,308].includes(res.status))return reply(502,null,{'x-beta-auth-stage':'redirect'});
    stage='headers';
    const out=new Headers(securityHeaders);
    for(const key of ['content-type','set-auth-jwt']){
      const value=res.headers.get(key);
      if(value)out.set(key,value);
    }
    const setCookies=typeof res.headers.getAll==='function'?res.headers.getAll('Set-Cookie'):res.headers.getSetCookie();
    for(const raw of setCookies){
      const cookie=rewriteCookie(raw);
      if(cookie)out.append('set-cookie',cookie);
    }
    return new Response(res.body,{status:res.status,headers:out});
  }catch{return reply(502,JSON.stringify({message:'Não foi possível confirmar a sessão agora.'}),{'content-type':'application/json','x-beta-auth-stage':stage});}
}
