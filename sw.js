// שומר את האפליקציה לשימוש בלי אינטרנט. קוד: קודם מהרשת. תמונות וקול: קודם מהזיכרון, אחרי שנטענו פעם אחת.
const SHELL = 'theory-shell-5', MEDIA = 'theory-media-1';
const FILES = ['./', 'style.css', 'questions.js', 'explain.js', 'extra.js', 'logic.js', 'drive.js', 'drive-ui.js', 'spots.js', 'spot.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'rubik-hebrew.woff2', 'rubik-latin.woff2'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('theory-') && n !== SHELL && n !== MEDIA).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const media = /\/(img|audio|film)\//.test(u.pathname);
  e.respondWith((async () => {
    const c = await caches.open(media ? MEDIA : SHELL);
    if (media) { const hit = await c.match(e.request); if (hit) return hit; }
    try { const r = await fetch(e.request); if (r.status === 200) c.put(e.request, r.clone()).catch(() => {}); return r; }
    catch (err) { const hit = await c.match(e.request, { ignoreSearch: true }) || (e.request.mode === 'navigate' && await c.match('./')); if (hit) return hit; throw err; }
  })());
});
