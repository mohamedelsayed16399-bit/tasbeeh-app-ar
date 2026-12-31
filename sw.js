// INJECT=false يوقف حقن icons-fix.js من غير ما تشيل الـSW
const INJECT = false;
const CACHE = 'tasbeeh-app-ar-v34-assets';
const PREFIX = 'tasbeeh-app-ar-';
const LEGACY = ['v20-tasbeeh-app-ar'];
function isOwnCache(k) { return (k.startsWith(PREFIX) || LEGACY.indexOf(k) !== -1) && k !== CACHE; }
const CORE = ["./tasbeeh3d.js","./three.min.js",'./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './ikhlas.mp3', './salawat.mp3', './birds.mp3', './rain.mp3', './water.mp3', './adhan.mp3', './adhan_ali.mp3', './adhan_basit.mp3', './adhan_fashni.mp3', './adhan_hosary.mp3', './adhan_ismail.mp3', './adhan_refaat.mp3'];
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => { caches.open(CACHE).then(c => c.addAll(CORE)).catch(() => {}); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(isOwnCache).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const EMOJI_SNIP = "<script src=\"./icons-fix.js?v=4\"></script>";
function injectHtml(res) {
  const ct = res.headers.get('content-type') || '';
  if (!(res.type === 'basic' || res.type === 'default') && res.status !== 200) return res;
  return res.text().then(h => {
    if (h.indexOf('icons-fix.js') !== -1) return new Response(h, {status: 200, headers: {'Content-Type': 'text/html; charset=utf-8'}});
    return new Response(h.replace('</body>', EMOJI_SNIP + '</body>'), {status: 200, headers: {'Content-Type': 'text/html; charset=utf-8'}});
  });
}
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET' && e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(res => { const cp = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', cp)); return res; }).catch(() => caches.match('./index.html')));
    return;
  }
  if (!INJECT) return;
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const fresh = r.url.indexOf("icons-fix.js") !== -1 ? fetch(new Request(r, {cache: "reload"})) : fetch(r);
  e.respondWith(fresh.then(res => {
    const ct = res.headers.get('content-type') || '';
    const isHtml = r.mode === 'navigate' || ct.indexOf('text/html') === 0;
    if (!isHtml) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); return res; }
    return injectHtml(res);
  }).catch(() => caches.match(r).then(m => (m || caches.match('./index.html')))).then(res => {
    if (!res) return res;
    const ct = res.headers.get('content-type') || '';
    if (r.mode !== 'navigate' && ct.indexOf('text/html') !== 0) return res;
    return injectHtml(res);
  }));
});
