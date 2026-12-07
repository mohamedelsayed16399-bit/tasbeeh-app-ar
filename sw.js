const CACHE = 'tasbeeh-app-ar-v21';
const PREFIX = 'tasbeeh-app-ar-';
const LEGACY = ['v20-tasbeeh-app-ar'];
function isOwnCache(k) { return (k.startsWith(PREFIX) || LEGACY.indexOf(k) !== -1) && k !== CACHE; }
const CORE = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './ikhlas.mp3', './salawat.mp3', './birds.mp3', './rain.mp3', './water.mp3', './adhan.mp3', './adhan_ali.mp3', './adhan_basit.mp3', './adhan_fashni.mp3', './adhan_hosary.mp3', './adhan_ismail.mp3', './adhan_refaat.mp3'];
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); });
self.addEventListener('activate', e => { caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(isOwnCache).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; }).catch(() => caches.match(r).then(m => m || caches.match('./index.html'))));
});
