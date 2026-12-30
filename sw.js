// Gương Thần – service worker (cache shell + MediaPipe; AI/Apps Script luôn đi mạng)
const V = 'gt-v22-1';
const SHELL = ['index.html','app.html','beta.html','splash.jpg','spirit.jpg','icon-192.png','icon-512.png','manifest.webmanifest','privacy.html','terms.html','privacy-en.html','terms-en.html'];
const HEAVY = ['face_mesh.js','face_mesh.binarypb','face_mesh_solution_packed_assets.data','face_mesh_solution_packed_assets_loader.js','face_mesh_solution_simd_wasm_bin.js','face_mesh_solution_simd_wasm_bin.wasm','face_mesh_solution_wasm_bin.js','face_mesh_solution_wasm_bin.wasm'];
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(SHELL.map(u => c.add(u).catch(() => {})));
    // tệp nặng: tải nền, lỗi cũng không chặn cài đặt
    HEAVY.forEach(u => c.add(u).catch(() => {}));
    self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== V && k.startsWith('gt-')) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return; // Apps Script, fonts… đi thẳng mạng
  const isDoc = r.mode === 'navigate' || u.pathname.endsWith('.html');
  e.respondWith((async () => {
    const c = await caches.open(V);
    if (isDoc) { // mạng trước để luôn có bản mới, mất mạng thì dùng cache
      try { const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; }
      catch (_) { return (await c.match(r, {ignoreSearch: true})) || (await c.match('app.html')) || Response.error(); }
    }
    const hit = await c.match(r); if (hit) return hit;
    try { const n = await fetch(r); if (n.ok) c.put(r, n.clone()); return n; } catch (_) { return Response.error(); }
  })());
});
