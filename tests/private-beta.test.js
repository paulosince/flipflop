import test from 'node:test';
import assert from 'node:assert/strict';
import {createGate} from '../deploy/cloudflare/google-gate.mjs';
test('private beta gates every app asset on the existing Google admin session', async()=>{
  const base='https://beta.example';
  const expiration=Math.floor(Date.now()/1000)+600;
  const makeToken=id=>'header.'+Buffer.from(JSON.stringify({exp:expiration,jti:id})).toString('base64url')+'.sig';
  const member=makeToken('member'),admin=makeToken('owner');
  const gate=createGate(async(url,opts)=>{
    assert.match(url,/\/rpc\/account_role$/);
    const auth=opts.headers.authorization;
    if(auth==='Bearer '+admin)return Response.json('admin');
    if(auth==='Bearer '+member)return Response.json('member');
    return new Response(null,{status:401});
  });
  const assets=[];
  const env={ASSETS:{fetch:async(req)=>{assets.push(req);return new Response('testing',{headers:{'content-type':'audio/mpeg'}});}}};
  const request=(path,init={})=>gate.fetch(new Request(base+path,init),env);
  const exchange=(token,origin=base)=>request('/beta/session',{method:'POST',headers:{origin,authorization:'Bearer '+token}});
  assert.equal((await request('/')).status,303);
  const entry=await request('/beta-entrar');
  assert.equal(entry.status,200);
  assert.match(await entry.text(), /rel="apple-touch-icon" href="\/beta-icon.png"/);
  assert.equal((await request('/beta-icon.png')).status,200);
  assert.equal((await request('/beta.webmanifest')).status,200);
  assert.equal((await request('/flipflop/icon-camera-180.png')).status,401);
  assert.equal((await request('/beta-login.js')).status,200);
  for(const p of ['/flipflop/sw.js','/flipflop/assets/main.js','/flipflop/music/test.mp3','/flipflop/manifest.webmanifest'])assert.equal((await request(p)).status,401);
  assert.equal((await exchange('bogus')).status,401);
  assert.equal((await exchange(member)).status,403);
  assert.equal((await exchange(admin,'https://elsewhere.example')).status,403);
  const r=await exchange(admin);
  assert.equal(r.status,204);
  const c=r.headers.get('set-cookie');
  assert.match(c,/Secure; HttpOnly; SameSite=Lax/);
  const o=await request('/flipflop/music/test.mp3',{headers:{cookie:c.split(';')[0],range:'bytes=0-1'}});
  assert.equal(o.status,206);
  assert.equal(await o.text(),'te');
  assert.equal(assets.at(-1).headers.has('cookie'),false);
});

test('Google callbacks only exchange Neon cookies on the beta origin; never trust callback input',async()=>{
  const origin='https://beta.example',verifier='mock-one-time-value';
  const challenge='__Secure-neon-auth.session_challenge';
  const session='__Secure-neon-auth.session_token';
  let upstreamCalls=0;
  const gate=createGate(async (target,opts)=>{
    upstreamCalls++;
    const u=new URL(target);
    assert.match(u.hostname,/\.neonauth\./);
    assert.equal(opts.headers.get('origin'),origin);
    assert.equal(opts.headers.get('x-neon-auth-middleware'),'true');
    assert.equal(opts.redirect,'error');
    if(u.pathname.endsWith('/sign-in/social')){
      assert.deepEqual(JSON.parse(opts.body),{
        provider:'google',
        callbackURL:origin+'/beta-entrar?next=%2Fflipflop%2F%3Fmusica%3Dbeautiful-things&retorno=google',
        errorCallbackURL:origin+'/beta-entrar?next=%2Fflipflop%2F%3Fmusica%3Dbeautiful-things&retorno=erro',
      });
      return Response.json({url:'https://accounts.google.com/',redirect:true},{headers:{
        'set-cookie':challenge+'=value; Domain=bad.example; Path=/old; Secure; HttpOnly; SameSite=None; Partitioned; Max-Age=300',
        'access-control-allow-origin':'*'
      }});
    }
    if(u.pathname.endsWith('/get-session')){
      assert.equal(u.searchParams.get('neon_auth_session_verifier'),verifier);
      assert.equal(u.searchParams.has('other'),false);
      assert.equal(opts.headers.get('cookie'),challenge+'=value');
      assert.equal(opts.headers.has('authorization'),false);
      const h=new Headers({'content-type':'application/json','set-auth-jwt':'mock.test.token'});
      h.append('set-cookie',session+'=valid; Path=/; Secure; HttpOnly; SameSite=None; Partitioned');
      h.append('set-cookie',challenge+'=; Path=/; Secure; Max-Age=0');
      h.append('set-cookie','__Host-flipflop-session=foreign; Secure; Path=/');
      return new Response(JSON.stringify({user:{id:'mock'},session:{token:'opaque'}}),{headers:h});
    }
    if(u.pathname.endsWith('/sign-out')){
      assert.equal(opts.headers.get('cookie'),session+'=valid');
      return Response.json({success:true},{headers:{'set-cookie':session+'=; Path=/; Secure; Max-Age=0'}});
    }
    throw new Error('Unallowlisted upstream route');
  });
  const env={ASSETS:{fetch:()=>assert.fail('auth traffic should never reach assets')}};
  const request=(path,init={})=>gate.fetch(new Request(origin+path,init),env);
  const start=(provider,callbackURL,from=origin)=>request('/beta-auth/sign-in/social',{
    method:'POST',headers:{origin:from,'content-type':'application/json'},body:JSON.stringify({provider,callbackURL}),
  });
  assert.equal((await request('/beta-auth/sign-up/email')).status,404);
  assert.equal((await request('/beta-auth/get-session',{headers:{'sec-fetch-site':'cross-site'}})).status,403);
  assert.equal((await start('github',origin+'/beta-entrar')).status,400);
  assert.equal((await start('google','https://wrong.example/beta-entrar')).status,400);
  assert.equal((await start('google',origin+'/beta-entrar','https://wrong.example')).status,403);
  assert.equal(upstreamCalls,0);
  const signIn=await start('google',origin+'/beta-entrar?next=%2Fflipflop%2F%3Fmusica%3Dbeautiful-things');
  assert.equal(signIn.status,200);
  assert.equal(signIn.headers.get('access-control-allow-origin'),null);
  assert.equal(signIn.headers.get('set-cookie'),challenge+'=value; Path=/beta-auth; Secure; HttpOnly; SameSite=Lax; Max-Age=300');
  const resume=await request('/beta-auth/get-session?neon_auth_session_verifier='+verifier+'&other=value',{
    headers:{cookie:challenge+'=value; __Host-flipflop-session=private','authorization':'Bearer private'},
  });
  assert.equal(resume.status,200);
  assert.equal(resume.headers.get('set-auth-jwt'),'mock.test.token');
  assert.deepEqual(resume.headers.getSetCookie(),[
    session+'=valid; Path=/beta-auth; Secure; HttpOnly; SameSite=Lax',
    challenge+'=; Path=/beta-auth; Secure; HttpOnly; SameSite=Lax; Max-Age=0',
  ]);
  const logout=await request('/beta-auth/sign-out',{method:'POST',headers:{origin,cookie:session+'=valid'}});
  assert.equal(logout.status,200);
  assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
  assert.equal((await request('/flipflop/',{headers:{cookie:session+'=valid'}})).status,303);
});
