import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';

export default defineConfig({
  base: '/flipflop/',
  plugins: [{
    name: 'offline-feed',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [...Object.keys(bundle), 'manifest.webmanifest', 'icon-weave-192.png', 'icon-weave-512.png'];
      const version = createHash('sha256').update(JSON.stringify(files)).update('range-v1').update(String(bundle['index.html']?.source)).digest('hex').slice(0,16);
      this.emitFile({type:'asset', fileName:'sw.js', source:`
const cacheName = 'flipflop-' + ${JSON.stringify(version)};
const root = self.registration.scope;
const assets = new Set(${JSON.stringify(files)}.map(file => new URL(file, root).href));
self.addEventListener('message', event => {
  if (event.data === 'activate-update') event.waitUntil(self.skipWaiting());
});
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...assets])));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith('flipflop-') && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
async function cachedAsset(request) {
  const cache = await caches.open(cacheName);
  const full = await cache.match(request.url);
  if (!full || full.status !== 200) return fetch(request);
  const range = request.headers.get('Range');
  if (!range) return full;
  const match = /^bytes=([0-9]*)-([0-9]*)$/i.exec(range);
  if (!match || (!match[1] && !match[2])) return fetch(request);
  const bytes = await full.blob();
  const size = bytes.size;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]),size-1) : size-1;
  if (start > end || start >= size) return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
  return new Response(bytes.slice(start,end+1),{status:206,headers:{
    'Content-Type':full.headers.get('Content-Type') || 'application/octet-stream',
    'Content-Range':'bytes '+start+'-'+end+'/'+size,
    'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
  }});
}
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && [root,root+'index.html'].includes(url.origin+url.pathname)) {
    event.respondWith(fetch(event.request, {cache:'no-cache'}).catch(() => caches.open(cacheName).then(cache => cache.match(root+'index.html'))));
  } else if (assets.has(url.href)) {
    event.respondWith(cachedAsset(event.request));
  }
});`});
    },
  }],
});
