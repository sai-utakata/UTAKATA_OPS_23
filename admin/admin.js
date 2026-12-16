/* অ্যাডমিন প্যানেল। সব কিছু data/content.js এর window.SITE এ থাকে; এখানে বদলে সেভ করলে পুরো ফাইলটা নতুন করে লেখা হয়। */
(function () {
  const $ = (s, e = document) => e.querySelector(s), bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const api = async (p, o = {}) => { const r = await fetch('/api/' + p, { ...o, headers: { 'X-Admin': '1', ...o.headers } }); if (!r.ok) throw new Error(await r.text()); return r; };
  const parse = t => JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
  const load = async f => { const r = await fetch('../data/' + f, { cache: 'no-store' }); if (!r.ok) throw new Error('not found: ' + f); return parse(await r.text()); };
  const el = (tag, at = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const k in at) { if (k in e) e[k] = at[k]; else e.setAttribute(k, at[k]); }
    e.append(...kids.flat(9).filter(x => x)); return e;
  };
  const btn = (t, fn, cls = '', more = {}) => el('button', { type: 'button', textContent: t, onclick: fn, className: cls, ...more });
  let D, saved, snap, orig, lib = { media: [], backups: [] }, at = { tab: 'site', ch: null, tp: null };
  const hist = [];

  /* ---------- বদল, পেছনে যাওয়া, সেভ ---------- */
  const ui = () => { const ch = snap !== saved; $('#save').disabled = !ch; $('#undo').disabled = !hist.length; $('#state').textContent = ch ? 'সেভ করা হয়নি' : 'সব সেভ আছে'; };
  let typed = 0;
  /* পরপর টাইপ করা অক্ষরগুলো এক ধাপ হিসেবে ধরা হয় */
  const changed = (typing = false) => {
    const s = JSON.stringify(D), now = Date.now(); if (s === snap) return;
    if (!typing || now - typed > 1200) hist.push({ s: snap, at: { ...at } }); if (hist.length > 80) hist.shift();
    typed = typing ? now : 0; snap = s; ui(); show();
  };
  const undo = () => { const h = hist.pop(); if (!h) return; D = JSON.parse(h.s); snap = h.s; at = h.at; typed = 0; ui(); draw(); show(); };
  const toast = (t, act, fn) => {
    const b = $('#toast'); b.replaceChildren(t, ...(act ? [btn(act, () => { b.hidden = true; fn(); })] : [])); b.hidden = false;
    clearTimeout(toast.t); toast.t = setTimeout(() => { b.hidden = true; }, act ? 9000 : 6000);
  };
  const lost = e => toast(e instanceof TypeError ? 'অ্যাডমিন বন্ধ হয়ে গেছে। এই পাতা খোলা রেখেই "Admin Panel" ফাইলে আবার ডাবল ক্লিক করো, তারপর এখানে ফিরে আবার চেষ্টা করো।' : 'কাজটা হয়নি: ' + e.message);
  async function save() {
    const s = snap; $('#save').disabled = true;
    try {
      await api('save', { method: 'POST', body: 'window.SITE = ' + JSON.stringify(JSON.parse(s), null, 1) + ';\n' });
      saved = s; toast('সেভ হয়েছে। ওয়েবসাইট খোলা থাকলে একবার রিফ্রেশ দাও।');
      lib = await (await api('list')).json(); if (at.tab === 'back') draw();
    } catch (e) { lost(e); } ui();
  }
  /* মোছার আগে জিজ্ঞেস না করে ফেরানোর সুযোগ দিই */
  const drop = (arr, i, what) => { arr.splice(i, 1); changed(); draw(); toast(what + ' মুছে ফেলা হয়েছে।', 'ফিরিয়ে আনো', undo); };
  const move = (arr, i, d) => { const [x] = arr.splice(i, 1); arr.splice(i + d, 0, x); changed(); draw(); };
  const arrows = (arr, i) => [
    btn('↑', () => move(arr, i, -1), '', { disabled: i === 0, title: 'উপরে তোলো' }),
    btn('↓', () => move(arr, i, 1), '', { disabled: i === arr.length - 1, title: 'নিচে নামাও' })];

  /* ---------- পাশের নমুনা ---------- */
  let sT = 0, sN = 0;
  const fit = () => { const f = $('#frame'), k = f.clientWidth / 1280, i = $('iframe', f); f.style.height = 720 * k + 'px'; if (i) i.style.transform = `scale(${k})`; };
  function show(now) {
    clearTimeout(sT);
    sT = setTimeout(() => {
      window.DRAFT = D; let h = '';
      if (at.tab === 'ch' && at.ch != null) h = '#/' + (at.ch + 1) + (at.tp != null ? '/' + (at.tp + 1) : '');
      $('#frame').replaceChildren(el('iframe', { src: `../index.html?draft=${++sN}${h}`, title: 'ওয়েবসাইটের নমুনা' })); fit();
    }, now ? 0 : 900);
  }

  /* ---------- ঘর বানানোর ছোট কাজ ---------- */
  const lab = (t, x) => el('label', { className: 'f' }, el('span', { textContent: t }), x);
  const text = (o, k, t) => lab(t, el('input', { type: 'text', value: o[k] ?? '', oninput: e => { o[k] = e.target.value; changed(true); } }));
  const check = (o, k, t) => el('label', { className: 'ck' }, el('input', { type: 'checkbox', checked: !!o[k], onchange: e => { o[k] = e.target.checked; changed(); } }), t);
  const range = (o, k, t, a, b) => {
    const s = el('span'), say = () => { s.textContent = `${t}: ${bn(o[k])}%`; }; say();
    return el('label', { className: 'f' }, s, el('input', { type: 'range', min: a, max: b, value: o[k], oninput: e => { o[k] = +e.target.value; say(); changed(true); } }));
  };
  const lines = (o, k, t, n) => lab(t, el('textarea', { rows: n, value: o[k].join('\n'), oninput: e => { o[k] = e.target.value.split('\n').map(x => x.trim()).filter(Boolean); changed(true); } }));

  const V = 'video/mp4,video/webm,.mov', I = 'image/jpeg,image/png,image/webp,image/gif', TYPE = { v: V, i: I, a: V + ',' + I };
  const isV = f => /\.(mp4|webm|mov)$/i.test(f || '');
  const thumb = f => !f ? el('div', { textContent: 'কিছু নেই' }) : isV(f) ? el('video', { src: '../' + f, muted: true, preload: 'metadata' }) : el('img', { src: '../' + f, alt: '' });
  const upload = async (blob, name) => {
    const n = await (await api('upload?name=' + encodeURIComponent(name), { method: 'POST', body: blob })).text();
    lib.media.push({ name: n, size: blob.size }); return 'media/' + n;
  };
  /* ভিডিও থেকে একটা স্থির ছবি তুলে রাখা: ভিডিও চালু হওয়ার আগে এটাই দেখা যায় */
  async function still(f) {
    const v = el('video', { muted: true, preload: 'auto' }), name = f.slice(6).replace(/\.\w+$/, '');
    await new Promise((ok, no) => {
      v.onloadeddata = ok; v.onerror = () => no(new Error('এই ভিডিওটা ব্রাউজারে চলে না। MP4 ভিডিও দাও।'));
      setTimeout(() => no(new Error('ভিডিওটা খোলা গেল না।')), 20000); v.src = '../' + f;
    });
    const shot = async (w, nm) => {
      const c = el('canvas'), k = Math.min(1, w / v.videoWidth); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
      c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return upload(await new Promise(r => c.toBlob(r, 'image/jpeg', .86)), nm);
    };
    return { poster: await shot(1600, name + '-poster.jpg'), thumb: await shot(240, name + '-thumb.jpg'), sec: v.duration };
  }
  function media(o, k, t, kind, after) {
    const set = async f => {
      const tab = at; b.textContent = 'একটু অপেক্ষা করো…'; b.disabled = true;
      try { const x = after ? await still(f) : null; o[k] = f; if (after) after(x); changed(); } catch (e) { lost(e); }
      if (at === tab) draw();
    };
    const inp = el('input', { type: 'file', accept: TYPE[kind], hidden: true, onchange: async e => {
      const f = e.target.files[0]; if (!f) return; b.textContent = 'ফাইল আসছে…'; b.disabled = true;
      try { await set(await upload(f, f.name)); } catch (er) { lost(er); draw(); }
    } });
    const b = btn({ v: 'নতুন ভিডিও দাও', i: 'নতুন ছবি দাও', a: 'ছবি বা ভিডিও দাও' }[kind], () => inp.click());
    return el('div', { className: 'f' }, el('span', { textContent: t }), el('div', { className: 'med' }, thumb(o[k]), el('div', {},
      el('p', { textContent: o[k] ? o[k].replace('media/', '') : 'এখনো কিছু দেওয়া হয়নি' }),
      el('div', { className: 'row' }, b, inp, btn('আগেরগুলো থেকে নাও', () => choose(kind, set)), o[k] && kind !== 'v' ? btn('সরাও', () => { o[k] = ''; changed(); draw(); }, 'del') : null))));
  }
  function choose(kind, set) {
    const d = $('#pick'), L = lib.media.filter(m => kind === 'a' || isV(m.name) === (kind === 'v'));
    $(':scope > div', d).replaceChildren(el('div', { className: 'lib' }, L.map(m => el('button', { type: 'button', onclick: () => { d.close(); set('media/' + m.name); } }, thumb('media/' + m.name), el('b', { textContent: m.name })))));
    d.showModal();
  }

  /* ---------- পাতা ---------- */
  const h1 = (t, h) => [el('h1', { textContent: t }), h ? el('p', { className: 'hint', textContent: h }) : null], h2 = t => el('h2', { textContent: t }), box = (...x) => el('div', { className: 'box' }, x);
  const open = (ch, tp = null) => { at = { tab: 'ch', ch, tp }; draw(); $('#form').scrollTop = 0; show(true); };
  const strip = s => { const t = el('div'); t.innerHTML = TeX.inl(s || ''); return t.textContent; };

  function pSite() {
    const S = D.site;
    return [h1('নাম ও সেটিং'),
      box(text(S, 'name', 'ওয়েবসাইটের নাম'), text(S, 'subtitle', 'নামের নিচের লেখা'), lab('নামের রং', el('input', { type: 'color', value: S.nameColor, oninput: e => { S.nameColor = e.target.value; changed(true); } }))),
      box(range(S, 'glass', 'লেখার পেছনের ছায়া কত গাঢ়', 20, 95), range(S, 'textSize', 'পড়ার লেখা কত বড়', 80, 140)),
      box(check(D.drop = D.drop || { on: true, clientId: '' }, 'on', '"Create / Drop yours" বোতামটা দেখাও'), text(D.drop, 'clientId', 'Google Client ID (এটা না দিলে Gmail সাইন ইন চলে না)')),
      box(check(S, 'sound', 'ওয়েবসাইট খুললে শব্দ চালু থাকবে'), check(S, 'chibi', 'সাথে ঘোরা ছোট চরিত্রটা দেখাও'), check(S, 'buddy', 'চিত্রের পাশের কথা বলা চরিত্রটা দেখাও'))];
  }
  function pThemes() {
    const T = D.themes;
    return [h1('থিম ভিডিও', 'প্রথম পাতার ভিডিও। তালিকার প্রথমটা নিজে থেকে চলে, বাকিগুলো উপরে ছোট ছবি হয়ে থাকে।'),
      T.map((t, i) => {
        const p = t.pos = t.pos || [50, 50];
        return box(el('div', { className: 'row head' }, el('b', { textContent: 'থিম ' + bn(i + 1) + (i ? '' : ' (শুরুতে এটাই চলে)') }), arrows(T, i), btn('মুছে ফেলো', () => drop(T, i, 'থিম'), 'del', { disabled: T.length < 2 })),
          text(t, 'title', 'নাম'), media(t, 'video', 'ভিডিও', 'v', x => { t.poster = x.poster; t.thumb = x.thumb; }), media(t, 'thumb', 'ছোট ছবি', 'i'), check(t, 'silent', 'এই ভিডিওতে শব্দ নেই'), check(t, 'tall', 'লম্বা ভিডিও (মোবাইলে তোলা): কাটবে না, পুরোটা দেখাবে'),
          el('div', { className: 'two' }, ['কম্পিউটারে', 'মোবাইলে'].map((n, j) => lab(n + ' কোন পাশটা দেখাবে (বাঁ ↔ ডান)', el('input', { type: 'range', min: 0, max: 100, value: p[j], oninput: e => { p[j] = +e.target.value; changed(true); } })))));
      }),
      btn('+ নতুন থিম', () => { T.push({ title: 'নতুন থিম', video: '', poster: '', thumb: '', pos: [50, 50] }); changed(); draw(); $('#form').scrollTop = 1e6; }, 'pri')];
  }
  function pMedia() {
    const clip = (k, n) => { const c = D.clips[k]; return [h2(n), box(check(c, 'on', 'চালু'), media(c, 'video', 'ভিডিও', 'v', x => { delete c.ar; c.sec = Math.min(4, Math.floor(x.sec * 100) / 100); }), lab('কত সেকেন্ড চলবে', el('input', { type: 'number', min: 0.5, max: 60, step: 'any', value: c.sec, oninput: e => { const v = +e.target.value; if (v > 0) { c.sec = v; changed(true); } } })))]; };
    return [h1('অন্য ভিডিও ও ছবি'),
      h2('অধ্যায়ের পেছনের ভিডিও'), box(media(D.chapterBg, 'video', 'ভিডিও', 'v', x => { D.chapterBg.poster = x.poster; })),
      clip('enter', 'অধ্যায়ে ঢোকার সময়'), clip('leave', 'অধ্যায় থেকে বের হওয়ার সময়'),
      h2('আউটরোর আগে রং ধুয়ে যাওয়া'), box(check(D.melt = D.melt || { on: true }, 'on', 'চালু (বন্ধ করলে সাধারণ স্ক্রল হবে)')),
      h2('অধ্যায় শেষের ভিডিও'), box(check(D.outro, 'on', 'চালু'), media(D.outro, 'video', 'ভিডিও', 'v', x => { D.outro.poster = x.poster; })),
      h2('সবার নিচের ছবি ও ভাবনার লেখা'), box(check(D.ending, 'on', 'চালু'), media(D.ending, 'image', 'ছবি (খালি রাখলে এখনকার নড়াচড়া করা ছবিটাই থাকে)', 'i'), el('div', { className: 'two' }, text(D.ending, 'text', 'প্রথম লাইন'), text(D.ending, 'big', 'বড় লাল লেখা')))];
  }
  const pTalk = () => [h1('মজার কথা', 'প্রতি লাইনে একটা করে কথা। লাইন মুছলে কথাটা চলে যায়, নতুন লাইন দিলে যোগ হয়।'), box(lines(D, 'jokes', 'চরিত্রটা মাঝে মাঝে যা বলে', 14)), box(lines(D, 'byes', 'অধ্যায় শেষে যা লেখা থাকে', 10))];
  function pFiles() {
    const use = snap + saved, o = JSON.stringify(orig);
    return [h1('সব ফাইল', 'মোছা ফাইল কম্পিউটারের Recycle Bin এ যায়। যেটা ওয়েবসাইটে লাগছে সেটা মোছা যায় না।'),
      el('div', { className: 'lib' }, lib.media.map(m => {
        const f = `"media/${m.name}"`, u = use.includes(f), b = o.includes(f);
        return el('div', {}, thumb('media/' + m.name), el('b', { textContent: m.name }),
          el('small', { textContent: bn(m.size > 1e6 ? (m.size / 1e6).toFixed(1) : Math.ceil(m.size / 1e3)) + (m.size > 1e6 ? ' MB' : ' KB') + (u ? ' • ব্যবহার হচ্ছে' : b ? ' • শুরুর ফাইল' : '') }),
          u || b ? null : btn('মুছে ফেলো', async () => { try { await api('delete?name=' + encodeURIComponent(m.name), { method: 'POST' }); lib.media = lib.media.filter(x => x !== m); draw(); toast('ফাইলটা Recycle Bin এ গেছে।'); } catch (e) { lost(e); } }, 'del'));
      }))];
  }
  function pBack() {
    const use = async f => { try { D = await load(f); changed(); draw(); toast('আনা হয়েছে। ঠিক থাকলে সেভ দাও।', 'আগের মতো করো', undo); } catch (e) { lost(e); } };
    const when = b => bn(b.replace('.js', '').replace(/ (\d+)-(\d+)-(\d+)$/, ', সময় $1:$2:$3'));
    return [h1('ব্যাকআপ', 'প্রতিবার সেভ দিলে তার আগের অবস্থাটা এখানে জমা থাকে (শেষ ৪০টা)। কিছু আনলে ডান পাশে দেখে নাও, তারপর সেভ দাও।'),
      el('div', { className: 'it' }, el('span', { textContent: 'একদম শুরুর অবস্থা' }), btn('এটা আনো', () => use('original.js'))),
      lib.backups.map(b => el('div', { className: 'it' }, el('span', { textContent: when(b) }), btn('এটা আনো', () => use('backups/' + encodeURIComponent(b)))))];
  }
  function pChapters() {
    const c = D.chapters[at.ch];
    if (!c) return [h1('অধ্যায় ও পড়া', 'নামে চাপলে অধ্যায়টা খুলবে। ওখানে টপিক, লেখা, ছবি আর প্রশ্ন বদলানো যায়।'),
      D.chapters.map((c, i) => el('div', { className: 'it' }, el('button', { type: 'button', onclick: () => open(i) }, `${bn(i + 1)}. ${c.n} `, el('small', { textContent: `${bn(c.C.length)}টা টপিক` })), arrows(D.chapters, i), btn('মুছে ফেলো', () => drop(D.chapters, i, 'অধ্যায়'), 'del', { disabled: D.chapters.length < 2 }))),
      btn('+ নতুন অধ্যায়', () => { D.chapters.push({ n: 'নতুন অধ্যায়', C: [{ t: 'টপিক ০১: নতুন টপিক', b: 'এখানে লেখো।' }], Q: [] }); changed(); open(D.chapters.length - 1); }, 'pri')];
    if (at.tp != null && c.C[at.tp]) return pTopic(c, c.C[at.tp]);
    return [btn('← সব অধ্যায়', () => { at = { tab: 'ch', ch: null, tp: null }; draw(); show(true); }, 'back'), h1('অধ্যায় ' + bn(at.ch + 1)),
      box(text(c, 'n', 'অধ্যায়ের নাম'), text(c, 'en', 'ইংরেজি নাম (বাংলা নামের নিচে থাকে)'), c.own != null ? check(c, 'own', 'উপরে "এই অধ্যায়ের পাতা PDF-এ ছিল না" লেখাটা দেখাও') : null),
      h2('টপিক'),
      c.C.map((o, i) => el('div', { className: 'it' }, btn(strip(o.t) || '(নাম নেই)', () => open(at.ch, i)), arrows(c.C, i), btn('মুছে ফেলো', () => drop(c.C, i, 'টপিক'), 'del'))),
      btn('+ নতুন টপিক', () => { c.C.push({ t: `টপিক ${bn(String(c.C.length + 1).padStart(2, '0'))}: নতুন টপিক`, b: 'এখানে লেখো।' }); changed(); open(at.ch, c.C.length - 1); }, 'pri'),
      h2('শেষের প্রশ্ন'), el('p', { className: 'hint', textContent: 'সঠিক উত্তরের বাঁ পাশের গোল ঘরটায় চাপ দাও।' }),
      c.Q.map((q, i) => box(
        el('div', { className: 'row head' }, el('b', { textContent: 'প্রশ্ন ' + bn(i + 1) }), arrows(c.Q, i), btn('মুছে ফেলো', () => drop(c.Q, i, 'প্রশ্ন'), 'del')), text(q, 0, 'প্রশ্ন'),
        q[1].map((x, j) => el('div', { className: 'row' },
          el('input', { type: 'radio', name: 'q' + i, checked: q[2] === j, title: 'এটাই সঠিক উত্তর', onchange: () => { q[2] = j; changed(); } }),
          el('input', { type: 'text', value: x, 'aria-label': 'উত্তর ' + bn(j + 1), oninput: e => { q[1][j] = e.target.value; changed(true); } }),
          btn('×', () => { q[1].splice(j, 1); if (q[2] === j) q[2] = 0; else if (q[2] > j) q[2]--; changed(); draw(); }, 'del', { disabled: q[1].length < 3, title: 'উত্তরটা মুছে ফেলো' }))),
        el('div', { className: 'row' }, btn('+ উত্তর', () => { q[1].push(''); changed(); draw(); })))),
      btn('+ নতুন প্রশ্ন', () => { c.Q.push(['নতুন প্রশ্ন?', ['উত্তর ১', 'উত্তর ২', 'উত্তর ৩', 'উত্তর ৪'], 0]); changed(); draw(); }, 'pri')];
  }
  /* [বোতামের নাম, আগে, পরে, খালি থাকলে যা বসবে] */
  const TOOLS = [['মোটা', '**', '**', 'লেখা'], ['উপশিরোনাম', '\n# ', '', 'উপশিরোনাম'], ['তালিকা', '\n- ', '', 'একটা কথা'], ['সূত্র', '\n= ', '', 'F = ma'], ['চলক', '\n~ ', '', 'm: ভর'],
    ['উদাহরণ', '\n> ', '', 'উদাহরণের লেখা'], ['ঠিক করে নাও', '\n! ', '', 'যে ভুলটা সবাই করে'], ['টেবিল', '\n', '', '| রাশি | একক |\n| ভর | kg |\n| বল | N |'],
    ['লেখার মাঝে সূত্র', '$', '$', 'v = u + at'], ['ভগ্নাংশ', '\\f{', '}{2}', '1'], ['বর্গমূল', '\\r{', '}', 'x'], ['ঘাত', '^{', '}', '2'], ['নিচের ছোট লেখা', '_{', '}', '0']];
  function pTopic(c, o) {
    const ta = el('textarea', { className: 'body', value: o.b || '', spellcheck: false, oninput: e => { o.b = e.target.value; changed(true); } });
    const put = ([, a, z, ph]) => {
      const s = ta.selectionStart, e = ta.selectionEnd, x = ta.value.slice(s, e) || ph; if (a[0] === '\n' && (s === 0 || ta.value[s - 1] === '\n')) a = a.slice(1);
      ta.focus(); ta.setRangeText(a + x + z, s, e); ta.setSelectionRange(s + a.length, s + a.length + x.length); o.b = ta.value; changed();
    };
    const names = {}; orig.chapters.forEach(q => q.C.forEach(x => { if (x.s && !names[x.s]) names[x.s] = `${q.n}: ${strip(x.t).replace(/^(টপিক\s+[^:]+:|[০-৯]+।)\s*/, '')}`; }));
    const sel = el('select', { onchange: e => { if (e.target.value) o.s = e.target.value; else delete o.s; changed(); draw(); } }, el('option', { value: '', textContent: 'কোনো চলমান চিত্র নেই' }), Object.keys(D.scenes).map(k => el('option', { value: k, textContent: names[k] || k })));
    sel.value = o.s || '';
    return [btn('← ' + c.n, () => open(at.ch), 'back'), h1('টপিক বদলাও'),
      box(text(o, 't', 'টপিকের নাম'), el('div', { className: 'f' }, el('span', { textContent: 'লেখা' }), el('p', { className: 'hint', textContent: 'লাইনের শুরুর চিহ্ন দেখে লেখাটা সাজানো হয়। চিহ্ন মনে রাখতে হবে না, নিচের বোতাম চাপলেই বসে যাবে।' }), el('div', { className: 'tools' }, TOOLS.map(t => btn(t[0], () => put(t)))), ta)),
      h2('চলমান চিত্র'), box(lab('পাশে কোন চিত্র থাকবে', sel), D.scenes[o.s] ? text(D.scenes[o.s], 'tip', 'এই চিত্রে চরিত্রটা যা বলে') : null),
      h2('নিজের ছবি বা ভিডিও'), box(media(o, 'm', 'পড়ার লেখার উপরে দেখাবে', 'a'), text(o, 'mc', 'ছবির নিচের ছোট লেখা (না দিলেও চলে)'))];
  }

  const PAGES = { site: ['নাম ও সেটিং', pSite], ch: ['অধ্যায় ও পড়া', pChapters], themes: ['থিম ভিডিও', pThemes], media: ['অন্য ভিডিও ও ছবি', pMedia], talk: ['মজার কথা', pTalk], files: ['সব ফাইল', pFiles], back: ['ব্যাকআপ', pBack] };
  function draw() {
    $('#nav').replaceChildren(...Object.entries(PAGES).map(([k, [n]]) => btn(n, () => { at = { tab: k, ch: null, tp: null }; draw(); $('#form').scrollTop = 0; show(true); }, '', k === at.tab ? { 'aria-current': 'page' } : {})));
    const f = $('#form'), y = f.scrollTop; f.replaceChildren(...[PAGES[at.tab][1]()].flat(9).filter(Boolean)); f.scrollTop = y;
  }

  /* ---------- শুরু ---------- */
  $('#save').onclick = save; $('#undo').onclick = undo; $('#again').onclick = () => show(true); addEventListener('resize', fit);
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.code === 'KeyS') { e.preventDefault(); if (snap !== saved) save(); } });
  addEventListener('beforeunload', e => { if (snap !== saved) e.preventDefault(); });
  const beat = () => api('ping', { headers: { 'X-Beat': '1' } }).catch(() => { }); setInterval(beat, 20000); beat();
  (async () => {
    try { orig = await load('original.js'); D = await load('content.js').catch(() => JSON.parse(JSON.stringify(orig))); lib = await (await api('list')).json(); snap = saved = JSON.stringify(D); ui(); draw(); show(true); }
    catch (e) { $('#form').textContent = 'অ্যাডমিন প্যানেল খোলা গেল না। "Admin Panel" ফাইলে ডাবল ক্লিক করে খোলো।'; }
  })();
})();
