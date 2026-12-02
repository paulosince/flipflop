import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';

export default defineConfig({
  base: '/flipflop/',
  plugins: [{
    name: 'offline-feed',
    enforce: 'post',
    generateBundle(_, bundle) {
      const files = [...Object.keys(bundle), 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
      const version = createHash('sha256').update(JSON.stringify(files)).update(String(bundle['index.html']?.source)).digest('hex').slice(0,16);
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
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (event.request.mode === 'navigate' && [root,root+'index.html'].includes(url.origin+url.pathname)) {
    event.respondWith(fetch(event.request, {cache:'no-cache'}).catch(() => caches.open(cacheName).then(cache => cache.match(root+'index.html'))));
  } else if (assets.has(url.href)) {
    event.respondWith(caches.open(cacheName).then(async cache => await cache.match(event.request) || fetch(event.request)));
  }
});`});
    },
  }],
});
