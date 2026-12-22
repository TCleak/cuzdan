/* Cüzdan: internetsiz çalışma. Her sürüm tek parça iner, dosyalar parmak iziyle doğrulanır; eksik ya da karışık sürüm kurulmaz. */
const V = 'e9be992', C = 'cuzdan-' + V;
const FILES = [["app.js", "1ae26c5c876fccc138adf95d4e3ef474246601e6092336503d4119d28168b3de"], ["fonts/BricolageGrotesque-500-ext.woff2", "89edce53aa5fa2a46df2e2f07204b6540a54a4d109925f9688ca4b753f9e709b"], ["fonts/BricolageGrotesque-500-lat.woff2", "ecd4f3e46605c091451e259a0d134509ed54194f7de422198cfb0706938eba54"], ["fonts/IBMPlexSans-400-ext.woff2", "47da821dc9981975eef36670ca731f64ab166eb1f49d695425340d91a092158e"], ["fonts/IBMPlexSans-400-lat.woff2", "c8382faa2a22e5039ed9903fcb5f56ea6836b37000b40da94da4a3188991f4e8"], ["fonts/fonts.css", "2eef804e35844d116ccc9850e9f44755cf22599e667a705e78d7babfde3ff60f"], ["icons/icon-180.png", "30129b848943428d22d1e562af7a595d761883436f9eccd4dc1fcc98a25677f4"], ["icons/icon-192.png", "6b8b1db9870caba6f88a8aa026a3ee352da26ca8f9677153595a6369c636c1e2"], ["index.html", "14c01552fd877608d658b6150e51726b0ab0072f10b0d2bd0b34f3a6ead60800"], ["logic.js", "f94e20a81f5f70c8eccffbed7e42136a54b751ec7b214dd6072b176497c09781"], ["manifest.webmanifest", "60fc64bab1584780348455b56fe17eb155fa79950b2b0f97126e4825d54a6d35"], ["style.css", "a6c2e8dbb1cd939a5a8f0cde59646cf7fdb55c966b5e201f2cf4929efb4d2f1f"], ["web.js", "4f5fd3fc4086590ecb8feeb910e68cf0cf8251b8cb4989c2e28d1c46dfdbb33b"]];
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/manifest+json; charset=utf-8' };
const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, '0')).join('');
const at = p => new URL(p, self.registration.scope).href;
async function grab(cache, [p, h]) {
  const r = await fetch(at(p) + '?v=' + V, { cache: 'reload', credentials: 'same-origin' });
  if (!r.ok) throw new Error(p + ' ' + r.status);
  const b = await r.arrayBuffer();
  if (hex(await crypto.subtle.digest('SHA-256', b)) !== h) throw new Error(p + ' uyuşmuyor');
  await cache.put(at(p), new Response(b, { headers: { 'content-type': TYPES[p.split('.').pop()] || 'application/octet-stream' } }));
}
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C);
  try { await Promise.all(FILES.map(f => grab(c, f))); } catch (x) { await caches.delete(C); throw x; }
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.indexOf('cuzdan-') === 0 && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'yenile') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url); if (u.href.indexOf(self.registration.scope) !== 0) return;
  e.respondWith((async () => {
    const c = await caches.open(C);
    const hit = r.mode === 'navigate' ? await c.match(at('index.html')) : await c.match(u.origin + u.pathname);
    return hit || fetch(r);
  })());
});
