import {cpSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {build} from 'vite';
const env={...process.env,GITHUB_ACTIONS:'false',VITE_FLIPFLOP_BETA:'true',VITE_NEON_AUTH_URL:'https://ep-wandering-cell-bdy7o5ks.neonauth.c-8.us-east-2.aws.neon.tech/neondb/auth'};
const result=spawnSync('npm',['run','build'],{env,stdio:'inherit'});
if(result.status!==0)process.exit(result.status??1);
const out='deploy/cloudflare/out';
rmSync(out,{force:true,recursive:true});mkdirSync(out,{recursive:true});
await build({configFile:false,publicDir:false,define:{'process.env.NODE_ENV':JSON.stringify('production'),'process.env':JSON.stringify({NODE_ENV:'production'}),'import.meta.env.VITE_NEON_AUTH_URL':JSON.stringify(env.VITE_NEON_AUTH_URL)},build:{outDir:out,emptyOutDir:false,lib:{entry:'deploy/cloudflare/login.js',formats:['es'],fileName:()=>'beta-login.js'},rollupOptions:{output:{inlineDynamicImports:true}}}});
cpSync('public/icon-camera-180.png',out+'/beta-icon.png');
cpSync('public/icon-camera-512.png',out+'/beta-icon-512.png');
writeFileSync(out+'/beta.webmanifest',JSON.stringify({
  id:'/flipflop/',name:'Flip Flop · Beta privado',short_name:'Flip Flop',start_url:'/flipflop/',
  scope:'/',display:'standalone',background_color:'#ffffff',theme_color:'#fbfcf7',
  icons:[{src:'/beta-icon.png',sizes:'180x180',type:'image/png'},{src:'/beta-icon-512.png',sizes:'512x512',type:'image/png'}]
}));
if(process.env.FLIPFLOP_BOOTSTRAP==='1'){
  mkdirSync(out+'/flipflop/music',{recursive:true});
  writeFileSync(out+'/flipflop/index.html','<!doctype html><title>Flip Flop beta</title><p>Verificação de acesso do beta</p>');
  writeFileSync(out+'/flipflop/music/prova.txt','Arquivo de teste sem conteúdo do app.');
}else{
  cpSync('dist',out+'/flipflop',{recursive:true});
  writeFileSync(out+'/flipflop/sw.js',"self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('flipflop-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));");
}
