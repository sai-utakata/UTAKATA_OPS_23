/* সাইটটাকে "অ্যাপ" হিসেবে ইনস্টল করা যায় এই ফাইলের জন্য। সব সময় আগে ইন্টারনেট থেকে নতুনটা আনে (তাই পুরোনো লেখা আটকে থাকে না);
   ইন্টারনেট না থাকলে শেষবার দেখা পাতা, লেখা আর ছবি দেখায়। ভিডিও আর অন্য সাইটের কিছু এখানে ধরা হয় না। */
const BOX = 'sai-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== BOX) await caches.delete(k); await self.clients.claim(); })()));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || r.headers.has('range') || /\.(mp4|webm|mov|exe|apk|zip)$/i.test(u.pathname) || u.pathname.includes('/admin/')) return;
  e.respondWith((async () => {
    try { const res = await fetch(r.mode === 'navigate' ? new Request(r.url, { cache: 'no-cache' }) : new Request(r, { cache: 'no-cache' })); /* ব্রাউজারের জমানো পুরোনো কপি না, সবসময় GitHub থেকে মিলিয়ে নেয় */ if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(BOX).then(b => b.put(r, c)).catch(() => { }); } return res; }
    catch (x) { const hit = await caches.match(r, { ignoreSearch: r.mode === 'navigate' }) || (r.mode === 'navigate' && await caches.match('./')); if (hit) return hit; throw x; }
  })());
});
