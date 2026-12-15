/* Drop yours: নিজের ভিডিও।
   সাইন ইন হয় শুধু এই জানালায়, Google এর নিজের পাতায়। ভিডিও থাকে ব্যবহারকারীর নিজের Google Drive এ ("Sai Utakata" ফোল্ডার)।
   অনুমতি drive.file: এই সাইট শুধু নিজের রাখা ফাইলগুলোই দেখতে পায়, Drive এর আর কিছু না।
   একবার আনা ভিডিও এই ব্রাউজারেও রাখা হয় (IndexedDB), তাই পরের বার সাথে সাথে চলে। */
(function () {
  const SCOPE = 'https://www.googleapis.com/auth/drive.file', API = 'https://www.googleapis.com/drive/v3/', UP = 'https://www.googleapis.com/upload/drive/v3/files';
  const ls = { get(s, k) { try { return JSON.parse(s.getItem(k)); } catch (e) { return null; } }, set(s, k, v) { try { v ? s.setItem(k, JSON.stringify(v)) : s.removeItem(k); } catch (e) { } } };
  const el = (t, at = {}, ...kids) => { const e = document.createElement(t); for (const k in at) k in e ? e[k] = at[k] : e.setAttribute(k, at[k]); e.append(...kids.filter(x => x)); return e; };
  const oops = (code, more) => Object.assign(new Error(code), { code }, more);
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);

  /* ---------- এই ব্রাউজারের কপি ---------- */
  let dbp; const db = () => dbp = dbp || new Promise((ok, no) => { const r = indexedDB.open('sai-mine', 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const idb = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('v', mode), r = f(t.objectStore('v')); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => no(t.error); }); };
  const keep = { get: k => idb('readonly', s => s.get(k)).catch(() => null), put: (k, v) => idb('readwrite', s => s.put(v, k)).catch(() => { }), del: k => idb('readwrite', s => s.delete(k)).catch(() => { }), wipe: () => idb('readwrite', s => s.clear()).catch(() => { }) };

  window.Mine = class {
    /* o: { clientId, at() → 'menu' | 'chap', use(where, url | null) } */
    constructor(o) {
      this.o = o; this.me = ls.get(localStorage, 'sai-me'); const t = ls.get(sessionStorage, 'sai-token'); this.tok = t && this.me && t.uid === this.me.uid && t.end > Date.now() ? t : null;
      this.list = []; this.jobs = []; this.urls = new Map(); this.msg = ''; this.run = 0;
      this.box = el('dialog', { id: 'drop', 'aria-labelledby': 'dropt' }); document.body.append(this.box);
      this.box.addEventListener('click', e => { if (e.target === this.box) this.box.close(); });
      for (const n of ['dragover', 'drop']) this.box.addEventListener(n, e => { e.preventDefault(); if (n === 'drop' && this.ready()) this.add([...e.dataTransfer.files]); });
      for (const n of ['wheel', 'keydown', 'touchmove']) this.box.addEventListener(n, e => e.stopPropagation());
    }
    ready() { return !!(this.me && this.tok && this.tok.end > Date.now()); }
    key(id) { return this.me.uid + '/' + id; }
    save() { ls.set(localStorage, 'sai-me', this.me); }
    /* সাইট খোলার সময়: আগে বেছে রাখা নিজের ভিডিও থাকলে সেটাই দেখায়। সাইন ইনের কথা এখানে কখনো আসে না। */
    async start() { if (!this.me) return; for (const w of ['menu', 'chap']) if (this.me[w]) { const r = await keep.get(this.key(this.me[w])); if (r) this.o.use(w, this.url(this.me[w], r.blob)); } }
    url(id, blob) { if (!this.urls.has(id)) this.urls.set(id, URL.createObjectURL(blob)); return this.urls.get(id); }

    /* ---------- Google ---------- */
    gis() { return this._gis = this._gis || new Promise((ok, no) => { if (window.google && google.accounts) return ok(); const s = el('script', { src: 'https://accounts.google.com/gsi/client', async: true, onload: ok, onerror: () => { this._gis = null; s.remove(); no(oops('net')); } }); document.head.append(s); }); }
    /* চাপের সাথে সাথেই Google এর জানালা খুলতে হয়, নইলে ব্রাউজার আটকে দেয়। তাই স্ক্রিপ্ট আগে থেকেই আনা থাকে। */
    login() {
      if (!/^https?:$/.test(location.protocol)) return this.say('ফাইল থেকে খোলা পাতায় Google সাইন ইন দেয় না। ওয়েবসাইটের লিংক থেকে খুলে চেষ্টা করো।');
      if (!this.o.clientId) return this.say('Google সাইন ইন এখনো চালু করা হয়নি।');
      if (!(window.google && google.accounts)) { this.say('Google আসছে। কয়েক সেকেন্ড পরে আবার চাপ দাও।'); return void this.gis().then(() => this.say('এবার চাপ দাও।'), e => this.fail(e)); }
      const asked = this.me && this.me.email;
      google.accounts.oauth2.initTokenClient({
        client_id: this.o.clientId, scope: SCOPE, prompt: asked ? '' : 'select_account', ...(asked ? { login_hint: asked } : {}),
        callback: r => this.signed(r).catch(e => this.fail(e)),
        error_callback: e => this.say(e.type === 'popup_failed_to_open' ? 'ব্রাউজার Google এর জানালা আটকে দিয়েছে। পপআপ চালু করে আবার চাপ দাও।' : 'সাইন ইন শেষ হয়নি। আবার চাপ দাও।')
      }).requestAccessToken();
    }
    async signed(r) {
      if (r.error || !r.access_token) return this.say('সাইন ইন শেষ হয়নি। আবার চাপ দাও।');
      if (!google.accounts.oauth2.hasGrantedAllScopes(r, SCOPE)) return this.say('ভিডিও রাখতে Drive এর অনুমতিটা লাগবে। আবার চাপ দিয়ে অনুমতি দাও।');
      this.tok = { key: r.access_token, end: Date.now() + (r.expires_in - 60) * 1000 }; this.msg = '';
      const u = (await this.api(API + 'about?fields=user(emailAddress,permissionId)')).user;
      if (this.me && this.me.uid !== u.permissionId) await this.forget();
      this.me = { ...this.me, uid: u.permissionId, email: u.emailAddress }; this.save(); this.tok.uid = this.me.uid; ls.set(sessionStorage, 'sai-token', this.tok); this.list = []; this.draw(); await this.load();
    }
    async api(u, o = {}) {
      let r; try { r = await fetch(u, { ...o, headers: { Authorization: 'Bearer ' + this.tok.key, ...o.headers } }); } catch (e) { throw e.name === 'AbortError' ? e : oops('net'); }
      if (!r.ok) { const t = await r.text(); throw this.bad(r.status, t); } return o.raw ? r : r.status === 204 ? null : r.json();
    }
    bad(s, t) { if (s === 401) { this.tok = null; ls.set(sessionStorage, 'sai-token', null); return oops('auth'); } return oops(/storageQuotaExceeded/.test(t) ? 'full' : s === 404 ? 'gone' : /accessNotConfigured|SERVICE_DISABLED/.test(t) ? 'off' : 'google'); }
    fail(e) {
      if (!e.code) console.warn(e);
      this.say({ net: 'ইন্টারনেট পাওয়া যাচ্ছে না। সংযোগ দেখে আবার চেষ্টা করো।', auth: 'সাইন ইনের সময় শেষ। আবার একবার Gmail দিয়ে ঢোকো।', full: 'তোমার Google Drive এ জায়গা নেই। কিছু জায়গা খালি করে আবার দাও।', gone: 'ভিডিওটা তোমার Drive এ আর নেই।', off: 'Google Drive API এখনো চালু করা হয়নি।' }[e.code] || 'কাজটা হয়নি। একটু পরে আবার চেষ্টা করো।');
    }
    /* অন্য অ্যাকাউন্ট বা বের হওয়া: এই ব্রাউজারের সব কপি মুছে যায়, Drive এর গুলো থাকে */
    async forget() { this.run++; for (const j of this.jobs) j.stop && j.stop(); this.jobs = []; this.o.use('menu', null); this.o.use('chap', null); for (const u of this.urls.values()) URL.revokeObjectURL(u); this.urls.clear(); this.list = []; this.dir = null; this.me = null; this.save(); await keep.wipe(); }
    async out() { const t = this.tok; this.tok = null; ls.set(sessionStorage, 'sai-token', null); await this.forget(); if (t && window.google && google.accounts) google.accounts.oauth2.revoke(t.key, () => { }); this.say(''); }

    /* ---------- ভিডিও ---------- */
    async load() {
      const run = this.run, L = []; let page = '';
      do { const r = await this.api(API + 'files?' + new URLSearchParams({ q: "trashed=false and mimeType contains 'video/'", orderBy: 'createdTime desc', pageSize: 100, fields: 'nextPageToken,files(id,name,size,thumbnailLink)', ...(page ? { pageToken: page } : {}) })); L.push(...r.files); page = r.nextPageToken; } while (page);
      for (const f of L) { const c = await keep.get(this.key(f.id)); f.pic = c && c.pic || f.thumbnailLink || ''; } if (run !== this.run) return;
      this.list = L; this.loaded = true; for (const w of ['menu', 'chap']) if (this.me[w] && !L.some(f => f.id === this.me[w])) { this.me[w] = ''; this.o.use(w, null); } this.save(); this.draw();
    }
    /* ভিডিওটা ব্রাউজারে চলে কি না দেখা আর ছোট ছবি নেওয়া */
    probe(f) {
      return new Promise((ok, no) => {
        const v = el('video', { muted: true, playsInline: true, preload: 'auto' }), u = URL.createObjectURL(f), end = (g, x) => { clearTimeout(t); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(u); g(x); }, t = setTimeout(() => end(no, oops('play')), 15000);
        v.onerror = () => end(no, oops('play')); v.onloadeddata = () => { if (!v.videoWidth) return end(no, oops('play')); v.onseeked = () => { const c = el('canvas', { width: 240, height: 150 }), s = Math.max(240 / v.videoWidth, 150 / v.videoHeight), w = v.videoWidth * s, h = v.videoHeight * s; c.getContext('2d').drawImage(v, (240 - w) / 2, (150 - h) / 2, w, h); end(ok, c.toDataURL('image/jpeg', .8)); }; v.currentTime = Math.min(2, (v.duration || 1) / 3); }; v.src = u;
      });
    }
    add(F) { this.msg = ''; for (const f of F) this.jobs.push({ f, name: f.name, p: 0 }); this.draw(); if (!this.going) this.going = this.work().finally(() => { this.going = null; }); }
    async work() {
      for (let j; j = this.jobs.find(x => !x.err);) {
        const run = this.run; this.job = j;
        try {
          const pic = await this.probe(j.f), x = await this.send(j); if (run !== this.run) return;
          await keep.put(this.key(x.id), { blob: j.f, pic }); this.jobs.splice(this.jobs.indexOf(j), 1); this.list.unshift({ id: x.id, name: j.name, size: j.f.size, pic });
          this.pick(x.id, this.o.at());
        } catch (e) { if (run !== this.run) return; if (e.code === 'play') j.err = 'এই ফাইলটা ব্রাউজারে চলে না। MP4 ভিডিও দাও।'; else if (e.code === 'stop') this.jobs.splice(this.jobs.indexOf(j), 1); else { j.err = 'আপলোড হয়নি।'; this.fail(e); } } this.draw();
      }
    }
    async folder() {
      if (this.dir) return this.dir; const T = 'application/vnd.google-apps.folder', r = await this.api(API + 'files?' + new URLSearchParams({ q: `mimeType='${T}' and name='Sai Utakata' and trashed=false`, fields: 'files(id)' }));
      return this.dir = r.files[0] ? r.files[0].id : (await this.api(API + 'files?fields=id', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Sai Utakata', mimeType: T }) })).id;
    }
    async send(j) {
      const type = j.f.type || 'video/mp4', r = await this.api(UP + '?uploadType=resumable&fields=id', { raw: true, method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Upload-Content-Type': type, 'X-Upload-Content-Length': j.f.size }, body: JSON.stringify({ name: j.name, mimeType: type, parents: [await this.folder()] }) });
      return new Promise((ok, no) => {
        const x = new XMLHttpRequest(); x.open('PUT', r.headers.get('Location')); x.setRequestHeader('Content-Type', type); j.stop = () => x.abort();
        x.upload.onprogress = e => { j.p = e.loaded / e.total; if (j.bar) { j.bar.value = j.p; j.pc.textContent = bn(Math.round(j.p * 100)) + '%'; } };
        x.onload = () => x.status < 300 ? ok(JSON.parse(x.responseText)) : no(this.bad(x.status, x.responseText)); x.onerror = () => no(oops('net')); x.onabort = () => no(oops('stop')); x.send(j.f);
      });
    }
    /* বেছে নেওয়া: যে পাতা থেকে জানালা খোলা হয়েছে সেই পাতার ভিডিও বদলায় */
    async pick(id, w) {
      const run = this.run; this.msg = '';
      if (!id) { this.me[w] = ''; this.save(); this.o.use(w, null); return this.draw(); }
      let r = await keep.get(this.key(id)); const f = this.list.find(x => x.id === id);
      if (!r) {
        if (!this.ready()) return this.fail(oops('auth')); if (this.bring) return; this.bring = id; this.draw();
        try { r = { blob: await (await this.api(API + `files/${encodeURIComponent(id)}?alt=media`, { raw: true })).blob(), pic: '' }; r.pic = await this.probe(r.blob); if (run !== this.run) return; if (f) f.pic = r.pic; await keep.put(this.key(id), r); } catch (e) { return this.fail(e.code === 'play' ? oops('google') : e); } finally { this.bring = null; }
      }
      if (run !== this.run) return; this.me[w] = id; this.save(); this.o.use(w, this.url(id, r.blob)); this.draw();
    }
    async del(f) {
      try { await this.api(API + 'files/' + encodeURIComponent(f.id) + '?fields=id', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"trashed":true}' }); } catch (e) { if (e.code !== 'gone') return this.fail(e); }
      for (const w of ['menu', 'chap']) if (this.me[w] === f.id) { this.me[w] = ''; this.o.use(w, null); } this.save(); keep.del(this.key(f.id)); if (this.urls.has(f.id)) { URL.revokeObjectURL(this.urls.get(f.id)); this.urls.delete(f.id); } this.list = this.list.filter(x => x !== f); this.say('ভিডিওটা তোমার Drive এর Trash এ গেছে।');
    }

    /* ---------- জানালা ---------- */
    open() { this.msg = ''; if (this.o.clientId && /^http/.test(location.protocol)) this.gis().catch(() => { }); this.draw(); this.box.showModal(); if (this.ready() && !this.loaded) this.load().catch(e => this.fail(e)); }
    say(t) { this.msg = t; this.draw(); }
    draw() {
      const w = this.o.at(), b = (t, f, c = '') => el('button', { type: 'button', textContent: t, onclick: f, className: c }), K = [b('✕', () => this.box.close(), 'x')]; K[0].setAttribute('aria-label', 'বন্ধ করো');
      K.push(el('h2', { id: 'dropt', textContent: 'Drop yours' }));
      if (!this.ready()) {
        const g = b('', () => this.login(), 'gg'); g.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.540 0 6.710 1.220 9.210 3.600l6.850-6.850C35.900 2.380 30.470 0 24 0 14.620 0 6.510 5.380 2.560 13.220l7.980 6.190C12.430 13.720 17.740 9.5 24 9.5z"/><path fill="#4285F4" d="M46.980 24.550c0-1.570-.15-3.090-.38-4.550H24v9.020h12.940c-.58 2.960-2.260 5.480-4.780 7.180l7.730 6c4.510-4.180 7.090-10.360 7.090-17.650z"/><path fill="#FBBC05" d="M10.530 28.590c-.48-1.450-.76-2.990-.76-4.590s.27-3.140.76-4.590l-7.980-6.190C.92 16.460 0 20.120 0 24c0 3.880.92 7.540 2.560 10.780l7.970-6.190z"/><path fill="#34A853" d="M24 48c6.480 0 11.930-2.130 15.890-5.810l-7.730-6c-2.150 1.450-4.920 2.300-8.160 2.300-6.260 0-11.570-4.220-13.470-9.910l-7.980 6.190C6.510 42.620 14.620 48 24 48z"/></svg><span>Continue with your Gmail account</span>';
        K.push(g);
      } else {
        const inp = el('input', { type: 'file', accept: 'video/*', multiple: true, hidden: true, onchange: () => this.add([...inp.files]) });
        K.push(el('div', { className: 'who' }, el('span', { textContent: this.me.email }), b('বের হও', () => this.out())), el('p', { textContent: (w === 'menu' ? 'যেটায় চাপ দেবে সেটা প্রথম পাতায় চলবে।' : 'যেটায় চাপ দেবে সেটা অধ্যায়ের পেছনে চলবে।') }), b('+ ভিডিও আপলোড করো', () => inp.click(), 'up'), inp);
        for (const j of this.jobs) K.push(el('div', { className: 'job' }, el('span', { textContent: j.name }), j.err ? el('em', { textContent: j.err }) : j.bar = el('progress', { max: 1, value: j.p }), j.err ? null : j.pc = el('small', { textContent: bn(Math.round(j.p * 100)) + '%' }), b(j.err ? 'সরাও' : 'থামাও', () => { if (j.stop && !j.err) return j.stop(); this.jobs.splice(this.jobs.indexOf(j), 1); this.draw(); })));
        const on = this.me[w], card = (id, pic, t, f) => { const m = b('', () => this.pick(id, w), 'v'); if (pic) m.append(el('img', { src: pic, alt: '', referrerPolicy: 'no-referrer', onerror: e => e.target.remove() })); m.append(el('span', { textContent: this.bring === id && id ? 'আসছে…' : t })); m.setAttribute('aria-pressed', (on || '') === id); return el('div', {}, m, f ? b('মুছে ফেলো', () => this.del(f), 'del') : null); };
        K.push(el('div', { className: 'grid' }, card('', this.o.pic ? this.o.pic(w) : '', 'সাইটের ভিডিও'), ...this.list.map(f => card(f.id, f.pic, f.name, f))));
      }
      K.push(el('p', { className: 'msg', role: 'status', textContent: this.msg })); this.box.replaceChildren(...K);
    }
  };
})();
