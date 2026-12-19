/* প্রথম পাতায় বিষয় বাছাই আর লোডিং ভিডিও শেষ হলে তবেই সূচিপত্র শুরু হয় (js/gate.js) */
(window.Gate ? Gate.ready : Promise.resolve()).then(function () {
  /* অ্যাডমিন প্যানেলের পাশের নমুনায় সেভ না করা খসড়াটাই দেখায় */
  let draft = false; try { if (/[?&]draft/.test(location.search) && parent !== window && parent.DRAFT) { window.SITE = JSON.parse(JSON.stringify(parent.DRAFT)); draft = true; } } catch (e) { }
  const SITE = window.SITE, CHEM = SITE.subject === 'chem', HP = CHEM ? '#/c/' : '#/', HRE = CHEM ? /^#\/c\/(\d+)(?:\/(\d+))?/ : /^#\/(\d+)(?:\/(\d+))?/, CFG = SITE.site, BOOK = SITE.chapters, META = SITE.scenes, src = (e, f, poster) => { if (poster) e.poster = poster; if (f) e.src = f; };
  const $ = (s, e = document) => e.querySelector(s), bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, ms)), SPEED = 1.35;
  const menu = $('#menu'), chap = $('#chapter'), film = $('#film'), list = $('#list'), notes = $('#notes'), outro = $('#outro'), mob = () => innerWidth < 900;
  const store = { get() { try { return JSON.parse(localStorage.getItem(CHEM ? 'sai-read-c' : 'sai-read')) || {}; } catch (e) { return {}; } }, set(k) { try { const o = store.get(); o[k] = 1; localStorage.setItem(CHEM ? 'sai-read-c' : 'sai-read', JSON.stringify(o)); } catch (e) { } } };
  const JOKE = SITE.jokes.length ? SITE.jokes : ['হুম।'], BYE = SITE.byes.length ? SITE.byes : ['অধ্যায় শেষ!'];
  let bi = 0, bgMine = '';
let view = 'menu', ci = 0, busy = false, boards = [], io, wio, mouse = { x: innerWidth / 2, y: innerHeight / 2, seen: false, t: 0, v: 0, el: null };

  /* ---------- ছোট ঝিকিমিকি ---------- */
  const fx = $('#fx'), fc = fx.getContext('2d'); let sp = [];
  const burst = (x, y, n) => { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 190; sp.push([x, y, Math.cos(a) * v, Math.sin(a) * v - 60, 0, 2 + Math.random() * 4, i % 3]); } };
  function fxFrame(dt) { if (!sp.length && !fx.on) return; fc.clearRect(0, 0, fx.width, fx.height); fx.on = sp.length; sp = sp.filter(p => (p[4] += dt * 1.2) < 1); for (const p of sp) { p[0] += p[2] * dt; p[1] += p[3] * dt; p[3] += 160 * dt; const r = p[5] * (1 - p[4]); fc.globalAlpha = 1 - p[4]; fc.fillStyle = ['#FFE45C', '#fff', '#BFD6FF'][p[6]]; fc.beginPath(); fc.moveTo(p[0], p[1] - r * 2); fc.quadraticCurveTo(p[0], p[1], p[0] + r * 2, p[1]); fc.quadraticCurveTo(p[0], p[1], p[0], p[1] + r * 2); fc.quadraticCurveTo(p[0], p[1], p[0] - r * 2, p[1]); fc.quadraticCurveTo(p[0], p[1], p[0], p[1] - r * 2); fc.fill(); } fc.globalAlpha = 1; }

  /* ---------- প্রথম পর্দা ---------- */
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  { const R = document.documentElement.style, t = $('#name text'), fit = () => { const w = t.getBBox().width; if (w > 60) $('#name svg').setAttribute('viewBox', `0 0 ${Math.max(900, w + 50)} 230`); };
    t.textContent = CFG.name; $('#name').setAttribute('aria-label', CFG.name); $('#sub').textContent = CFG.subtitle; t.style.fill = CFG.nameColor; fit(); if (document.fonts) document.fonts.load('160px "Great Vibes"', CFG.name).then(fit, () => { });
    R.setProperty('--ga', CFG.glass / 100); R.setProperty('--tz', CFG.textSize / 100); document.body.classList.toggle('nochibi', !CFG.chibi); document.body.classList.toggle('nobuddy', !CFG.buddy); if (BOOK.length > 14) list.classList.add('many');
    list.style.setProperty('--rows', Math.max(7, Math.ceil(BOOK.length / 2))); if (SITE.outro.on) outro.querySelectorAll('video').forEach(v => src(v, SITE.outro.video, SITE.outro.poster)); else outro.querySelectorAll('video').forEach(v => { v.hidden = true; }); }
  BOOK.forEach((c, i) => { const b = document.createElement('button'); b.className = 'ch'; b.style.setProperty('--d', i * 45 + 'ms'); b.innerHTML = `<span class="no">${bn(i + 1)}</span><span class="nm"><b>${esc(c.n)}</b>${c.en ? `<small lang="en">${esc(c.en)}</small>` : ''}</span>`; b.onclick = () => enter(i, b); b.onpointerenter = () => fol.s.feel('happy', .9); list.append(b); });
  /* থিম: প্রথমটা ডিফল্ট। যেটা চলছে সেটা বাদে বাকি দুটো উপরে দেখা যায়। */
  const THEME = SITE.themes.filter(t => t.video); let th = 0, own = null, sound = CFG.sound !== false && !draft, held = false;
  const snd = $('#snd'), now = () => own || THEME[th], quiet = () => !!(now() && now().silent);
  const sndUI = () => { const on = sound; /* ব্রাউজার শব্দ আটকে রাখলেও সাউন্ড চালুই দেখায়: প্রথম ছোঁয়াতেই বাজবে */ snd.classList.toggle('off', !on); snd.setAttribute('aria-label', on ? 'সাউন্ড বন্ধ করো' : 'সাউন্ড চালু করো'); snd.title = quiet() ? 'এই ভিডিওতে সাউন্ড নেই' : on ? 'সাউন্ড বন্ধ করো' : 'সাউন্ড চালু করো'; };
  /* কোনো চাপ বা বার্তা ছাড়াই সব শুরু হয়। ব্রাউজার শব্দ আটকালে ভিডিও তখনই নিঃশব্দে চলে, আর পাতায় প্রথম যে চাপই পড়ুক তার সাথেই গান চালু হয়। */
  /* ব্রাউজার শব্দসহ চালাতে না দিলে যেসব ভিডিও নিঃশব্দে চালানো হয়েছে, প্রথম ছোঁয়াতেই সবগুলোর শব্দ ফেরে */
  const hushed = new Set(), hush = v => { held = true; v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); hushed.add(v); hint.show(); }; /* Safari শুধু muted বৈশিষ্ট্য থাকলে নিজে চালায় */
  /* শব্দ আটকে থাকলে ছোট চরিত্রটা লাফিয়ে ডাকে। একবার ছুঁলে চিরদিনের জন্য চলে যায়। */
  const hint = {
    el: $('#hint'), s: null, x: 0, from: 0, to: 0, u: 1, wait: .8, on: false, gone: false, /* প্রতিবার সাইট খুললেই আসে, প্রথম ক্লিকে চলে যায় */
    /* রিফ্রেশ (F5, Ctrl+R) বা শুধু Ctrl/Shift চাপা কে "ক্লিক" ধরা হয় না, নইলে রিফ্রেশেই চরিত্রটা চিরদিনের জন্য চলে যেত */
    real(e) { if (!e || e.type !== 'keydown') return !!e; return !(e.ctrlKey || e.metaKey || e.altKey || /^(F\d+|Control|Shift|Alt|Meta|CapsLock|Tab|Escape|BrowserRefresh)$/.test(e.key)); },
    show() { if (this.gone || this.on) return; this.on = true; this.el.hidden = false; this.make(); },
    /* অধ্যায়ের চিত্রের পাশের সেই মেয়েটা, একই আকারে */
    make() { if (this.s || !this.on || !hint.ready) return; const c = $('canvas', this.el); this.s = new Cast.Buddy(c, 6); this.s.size(c.clientWidth, c.clientHeight); this.s.feel('happy', 2); this.s.say('Click on me and play the sound'); },
    bye() { this.gone = true; if (!this.on) return; this.on = false; this.el.classList.add('bye'); setTimeout(() => { this.el.hidden = true; }, 400); },
    /* ডানদিকের ফাঁকা কোণেই অল্প এদিক-ওদিক লাফায়, কোনো লেখার ওপরে যায় না */
    frame(dt) {
      const s = this.s; if (!this.on || !s) return; const away = view !== 'menu'; if (this.el.classList.toggle('away', away), away) return; /* অধ্যায়ের লেখার ওপর আসে না, শুধু প্রথম পাতায় */ s.frame(dt); if (calm) return;
      if (this.u >= 1) { this.wait -= dt; if (this.wait <= 0) { this.from = this.x; this.to = this.x < -10 ? 0 : -(mob() ? 36 : 90); this.u = 0; this.wait = 1.1 + Math.random() * .8; if (Math.random() < .5) s.feel('happy', 1.2); } }
      let y = 0; if (this.u < 1) { this.u = Math.min(1, this.u + dt / .7); const k = this.u < .5 ? 2 * this.u * this.u : 1 - (-2 * this.u + 2) ** 2 / 2; this.x = this.from + (this.to - this.from) * k; y = -Math.sin(Math.PI * this.u) * (mob() ? 12 : 18); }
      this.el.style.translate = `${this.x.toFixed(1)}px ${y.toFixed(1)}px`;
    }
  };
  /* লেখার শেষে আর প্রথম আউটরোতে কোণে সেই মেয়েটা "Scroll down" দেখায়; শুধু একটু লাফায় */
  const more = {
    el: $('#more'), s: null, t: 0,
    frame(dt) {
      const L = notes.lastElementChild, last = sigh.el.hidden ? outro : sigh.el; /* লেখার শেষ অংশ (প্রশ্ন) থেকে প্রথম আউটরো পর্যন্ত; একদম শেষ পাতায় আর না */
      const on = view === 'chapter' && !trip && !chap.hidden && !!L && L.getBoundingClientRect().bottom < innerHeight + 4 && last.getBoundingClientRect().top > innerHeight * .5; if (this.el.hidden === on) this.el.hidden = !on; if (!on) return;
      const c = $('canvas', this.el); if (!this.s) { this.s = new Cast.Buddy(c, 6); this.w = 0; } if (this.w !== c.clientWidth) { this.w = c.clientWidth; this.s.size(c.clientWidth, c.clientHeight); }
      this.s.frame(dt); if (calm) return; const was = this.t % 1.7; this.t += dt; const u = this.t % 1.7; if (u < was) this.s.feel('happy', 1.1);
      const y = u < .55 ? -Math.sin(Math.PI * u / .55) * (mob() ? 11 : 17) : 0; this.el.style.translate = `0 ${y.toFixed(1)}px`;
    }
  };
  const playFilm = async () => {
    if (!now()) return film.pause(); film.muted = !sound; held = false;
    try { await film.play(); } catch (e) { /* শব্দ ছাড়াও আটকে দিলে (ব্যাটারি সেভার, লো পাওয়ার মোড) প্রথম ছোঁয়াতেই চলবে: unlock দেখো */ if (e.name === 'NotAllowedError') { hush(film); film.play().catch(() => { }); } } sndUI();
    /* কোনো কারণে তবুও না চললে (Safari কখনো চুপচাপ থেমে থাকে) একবার শব্দ ছাড়া চালাই; প্রথম ছোঁয়ায় শব্দ ফেরে */
    setTimeout(() => { if (view === 'menu' && film.paused && now() && !document.hidden) { hush(film); film.play().catch(() => { }); sndUI(); } }, 1800);
  };
  const setTheme = i => { th = i; const T = now(); if (!T) { $('#themes').innerHTML = ''; return; } const p = T.pos || [50, 50]; menu.classList.toggle('tall', !!T.tall); $('#filmbg').style.backgroundImage = T.tall ? `url("${T.poster}")` : ''; /* লম্বা (মোবাইলে তোলা) ভিডিও পুরোটা দেখায়, পাশে তারই ঝাপসা রং */ menu.style.setProperty('--px', p[0] + '%'); menu.style.setProperty('--pm', p[1] + '%'); [...$('#themes').children].forEach((b, j) => b.hidden = !own && j === i); if (film.getAttribute('src') !== T.video) { const first = !film.getAttribute('src'); film.removeAttribute('poster'); src(film, T.video, T.poster); if (!first && view === 'menu') playFilm(); } sndUI(); };
  THEME.forEach((T, i) => { const b = document.createElement('button'), m = new Image(); b.title = T.title; b.setAttribute('aria-label', 'থিম: ' + T.title); m.alt = ''; m.src = T.thumb || T.poster || ''; b.append(m); b.onclick = () => { if (own) mine.pick('', 'menu'); setTheme(i); try { localStorage.setItem('sai-theme', T.video); } catch (e) { } }; $('#themes').append(b); });
  /* অ্যাপের ভেতর থেকে খুললে (?app=win) "Download our app" বোতাম আর দেখায় না */
  /* শুধু অ্যাপের নিজের জানালায় (sessionStorage); আগে localStorage-এ রাখায় Android অ্যাপ খোলার পর সাধারণ Chrome-এও বোতাম হারিয়ে যেত */
  try { localStorage.removeItem('sai-app'); if (/[?&]app=/.test(location.search)) { sessionStorage.setItem('sai-app', '1'); history.replaceState(null, '', location.pathname + location.hash); } if (sessionStorage.getItem('sai-app')) $('#getapp').hidden = true; } catch (e) { }
  /* শেষবার যে থিম বেছেছিল, পরের বার সেটাই চলে (ব্রাউজারের ডেটা না মুছলে) */
  { let k = -1; try { const v = localStorage.getItem('sai-theme'); k = THEME.findIndex(T => T.video === v); } catch (e) { } setTheme(k > 0 ? k : 0); }
  /* অ্যাপ হিসেবে রাখার ব্যবস্থা (ব্রাউজারের নিজের ইনস্টল আইকন দিয়ে) */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => { });
  snd.onclick = () => { if (held) return unlock(); sound = !sound; film.muted = !sound; if (bg.on) bg.V[bg.n].muted = !sound; sndUI(); };
  const unlock = e => { if (!held || e && (e.key === 'Escape' || e.target.closest && e.target.closest('#snd')) || navigator.userActivation && !navigator.userActivation.hasBeenActive) return; held = false; if (hint.real(e)) hint.bye(); film.muted = !sound; if (view === 'menu' && film.paused && now()) film.play().catch(() => { }); hushed.forEach(v => { v.removeAttribute('muted'); v.defaultMuted = false; if (v !== film) v.muted = !sound; }); hushed.clear(); sndUI(); };
  for (const n of ['pointerdown', 'mousedown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, unlock, true);
  async function intro() {
    await mineUp; playFilm(); await Promise.race([document.fonts ? document.fonts.load('160px "Great Vibes"', CFG.name) : 0, wait(1600)]).catch(() => { });
    const m = $('#nm'), t0 = performance.now(), D = calm ? 1 : 1500, box = $('#name').getBoundingClientRect(); let n = 0;
    await new Promise(ok => { (function f() { const u = cl((performance.now() - t0) / D, 0, 1); m.setAttribute('width', 1060 * u * (1.35 - .35 * u)); if (u < 1 && ++n % 5 === 0) burst(box.left + box.width * u * .95, box.top + box.height * .55, 1); u < 1 ? setTimeout(f, 16) : ok(); })(); });
    menu.classList.add('on'); fol.greet = true;
  }
  function toMenu(push = true) {
    view = 'menu'; busy = false; menu.hidden = false; chap.hidden = true; bg.stop(); $('#bar').hidden = true; clear(); playFilm(); document.title = CFG.name + ' • ' + CFG.subtitle.split(',')[0]; if (push && location.hash.length > HP.length) history.pushState(null, '', HP); menu.classList.add('on'); $('#nm').setAttribute('width', 1060); const o = store.get(); [...list.children].forEach((b, i) => b.classList.toggle('read', !!o[i])); fol.size(); scrollTo(0, 0);
  }
  /* ---------- লুপ ভিডিও: দুই কপি পালা করে মিলিয়ে যায়, তাই লুপের জোড়া চোখে পড়ে না ---------- */
  const Loop = (el, voice) => ({
    V: [...el.querySelectorAll('video')], n: 0, on: false,
    load() { if (!calm) this.V.forEach(v => v.preload = 'auto'); },
    roll(v) { v.currentTime = 0; v.muted = !voice || !sound; v.play().catch(e => { if (e.name === 'NotAllowedError' && !v.muted) { hush(v); v.play().catch(() => { }); } }); },
    play() { if (calm || this.on || this.off) return; this.on = true; this.V.forEach((v, i) => { v.style.zIndex = i === this.n ? 1 : 0; }); this.roll(this.V[this.n]); },
    stop() { this.on = false; this.V.forEach(v => v.pause()); },
    frame() { if (!this.on) return; const a = this.V[this.n], b = this.V[1 - this.n]; if (!a.duration || a.currentTime < a.duration - .45) return; this.n = 1 - this.n; a.muted = true; this.roll(b); b.style.zIndex = 1; a.style.zIndex = 0; b.animate([{ opacity: 0 }, { opacity: 1 }], 400); }
  });
  const end = Loop(outro, true), bg = Loop($('#bg'), true), sigh = new Drag($('#drag'), calm, SITE.ending);

  /* ---------- Drop yours: নিজের ভিডিও, প্রথম পাতা আর অধ্যায়ের জন্য আলাদা ---------- */
  const DROP = SITE.drop || {}, mine = new Mine({
    clientId: (DROP.clientId || '').trim(), at: () => view === 'menu' ? 'menu' : 'chap', pic: w => w === 'menu' ? (THEME[th] || {}).thumb : (BGS[bi] || SITE.chapterBg).poster,
    use(w, u) {
      if (w === 'menu') { own = u ? { video: u, poster: '' } : null; return setTheme(th); }
      bgMine = u || ''; showBg();
    }
  }), mineUp = DROP.on === false || draft ? 0 : mine.start().catch(() => { });
  /* অধ্যায়ের পেছনের ছবি/ভিডিও: বোতাম দিয়ে বেছে নেওয়া যায়, শেষবারেরটা মনে থাকে */
  const BGS = [SITE.chapterBg, ...(SITE.chapterBgs || [])].filter(B => B && (B.video || B.poster));
  function showBg() {
    const B = BGS[bi] || {}, u = bgMine || B.video || '', img = $('#bg img'), box = $('#bg'); box.classList.toggle('tall', !bgMine && !!B.tall); box.style.setProperty('--fill', B.tall ? `url("${new URL(B.poster, location.href).href}")` : 'none'); bg.stop(); bg.n = 0; bg.off = !u;
    img.hidden = !!u; if (u) img.removeAttribute('src'); else img.src = B.poster;
    bg.V.forEach(v => { v.hidden = !u; v.removeAttribute('poster'); if (u) { if (v.getAttribute('src') !== u) src(v, u, bgMine ? '' : B.poster); } else if (v.getAttribute('src')) { v.removeAttribute('src'); v.load(); } });
    document.querySelectorAll('#bgs button').forEach((b, i) => b.setAttribute('aria-pressed', i === bi && !bgMine));
    if (view === 'chapter' && u) bg.play();
  }
  BGS.forEach((B, i) => { const b = document.createElement('button'), m = new Image(); b.type = 'button'; b.title = B.title || 'আসল ছবি'; b.setAttribute('aria-label', 'পেছনের ছবি: ' + b.title); m.alt = ''; m.src = B.thumb || B.poster || ''; b.append(m);
    b.onclick = () => { if (bgMine) mine.pick('', 'chap'); bi = i; bgMine = ''; showBg(); try { localStorage.setItem('sai-bg', B.video || B.poster); } catch (e) { } }; $('#bgs').append(b); });
  $('#bgs').hidden = BGS.length < 2;
  { let k = -1; try { const v = localStorage.getItem('sai-bg'); k = BGS.findIndex(B => (B.video || B.poster) === v); } catch (e) { } bi = k > 0 ? k : 0; showBg(); }
  document.querySelectorAll('.yours').forEach(b => { b.hidden = DROP.on === false; b.onclick = () => mine.open(); });

  /* ---------- রং ধুয়ে পরের পাতা ----------
     গলা চলার সময় পরের পাতা পেছনে স্থির থাকে; শেষ হলে তবেই তার গান আর লেখা শুরু হয় */
  const top = e => e.getBoundingClientRect().top + scrollY; let late = new Map();
  const melt = new Melt({
    calm, on: !SITE.melt || SITE.melt.on !== false, live: () => view === 'chapter' && !trip && !mine.box.open, sound: () => sound,
    stops: () => { const a = top(outro), S = [{ paint: [$('#bg'), notes, $('#art')], from: a - innerHeight, to: a, next: outro, ease: [...end.V.map(v => [v, { scale: ['1.07', '1'] }]), [$('#bye').parentElement, { translate: ['0 46px', '0 0'] }]] }]; if (!sigh.el.hidden) { const b = top(sigh.el); S.push({ paint: [outro], from: b - innerHeight, to: b, next: sigh.el, ease: [[$('#dpic'), { scale: ['1.06', '1'] }]] }); } return S; },
    begin: () => { end.stop(); bg.V[bg.n].pause(); if (!calm && !sigh.on) sigh.reset(); }, done: () => { if (bg.on) bg.V[bg.n].play().catch(() => { }); const E = [...late.values()]; late = new Map(); E.forEach(seen); }
  });

  /* ---------- ঢোকা আর ফেরার ভিডিও ----------
     len: কত সেকেন্ড চলবে, ar: ছবির আসল অনুপাত, k: চওড়া/লম্বা পর্দায় কতটা বড় করা যাবে। বাকি জায়গা একই ভিডিওর ঝাপসা রঙে ভরে। */
  const CLIP = { enter: {}, leave: {} }, clip = $('#clip'), bc = $('#clip canvas').getContext('2d'); let trip = null;
  for (const n in CLIP) { const c = CLIP[n], o = SITE.clips[n]; c.box = $(`[data-c=${n}]`); c.v = $('video', c.box); c.on = o.on && o.video; if (c.on) src(c.v, o.video); c.shape = () => { c.len = o.sec > 0 ? o.sec : c.v.duration || 4; c.ar = o.ar || c.v.videoWidth / c.v.videoHeight || 16 / 9; c.k = c.ar > 1.5 ? [1.2, 1.7] : [1, 1.35]; }; c.shape(); }
  const fitClip = c => { const W = innerWidth, H = innerHeight, w0 = Math.min(W, H * c.ar), w = Math.min(Math.max(W, H * c.ar), w0 * c.k[W > H ? 0 : 1]); c.box.style.width = Math.ceil(w) + 'px'; c.box.style.height = Math.ceil(w / c.ar) + 'px'; };
  function stopTrip() { if (!trip) return; const t = trip; trip = null; busy = false; t.v.pause(); clip.classList.remove('on'); t.fade = setTimeout(() => { if (trip !== t) { t.box.classList.remove('on'); t.v.currentTime = 0; } }, 240); }
  function play(name, then) {
    if (trip) return; if (calm || !CLIP[name].on) return then(); const c = CLIP[name], v = c.v, t0 = performance.now(); clearTimeout(c.fade); trip = c; busy = true; c.t0 = t0; c.end = null;
    for (const n in CLIP) CLIP[n].box.classList.toggle('on', CLIP[n] === c); film.pause(); bg.stop(); c.shape(); fitClip(c); const ar = c.ar; if (v.currentTime) v.currentTime = 0; v.volume = 1; v.muted = !sound; clip.classList.add('on');
    v.play().catch(e => { if (trip === c && e.name === 'NotAllowedError') { hush(v); v.play().catch(() => { c.end = 1; }); } else if (e.name !== 'AbortError') c.end = 1; });
    let n = 0, seen = 0, lastT = 0;
    const tickClip = () => {
      if (trip !== c) return; const T = performance.now(), u = v.currentTime; if (u !== lastT) { lastT = u; seen = T; } if (v.videoWidth && !c.known) { c.known = 1; c.shape(); fitClip(c); }
      if (n++ % 3 === 0 && v.readyState > 1) { const h = Math.min(v.videoHeight, v.videoWidth / c.ar); bc.drawImage(v, 0, (v.videoHeight - h) / 2, v.videoWidth, h, 0, 0, 48, 27); }
      v.volume = cl((c.len - u) / .35, 0, 1);
      /* ভিডিও না এলে বা আটকে গেলে কাউকে বসিয়ে রাখা হয় না */
      if (c.end || u >= c.len || v.ended || T - (seen || t0) > 1800) { then(); stopTrip(); } else requestAnimationFrame(tickClip);
    }; tickClip();
  }
  const skip = e => { if (!trip) return; e.preventDefault(); e.stopPropagation(); if (e.type !== 'wheel' && !e.repeat && performance.now() - trip.t0 > 700) trip.end = 1; };
  addEventListener('keydown', skip, true); clip.addEventListener('click', skip); clip.addEventListener('wheel', skip, { passive: false });
  function enter(i, b) { if (busy) return; b.classList.add('pick'); play('enter', () => { b.classList.remove('pick'); go(i, 0); }); }
  const leave = push => play('leave', () => toMenu(push));

  /* ---------- অধ্যায় ---------- */
  function clear() { melt.stop(); late.clear(); end.stop(); sigh.stop(); outro.hi = false; if (io) io.disconnect(); if (wio) wio.disconnect(); boards = []; notes.innerHTML = ''; }
  const DIG = /^(টপিক\s+[০-৯]+(?:\s+ও\s+[০-৯]+)?:|[০-৯]+।)\s*/;
  function go(i, topic, fancy) {
    const C = BOOK[i]; if (!C) return toMenu(); clear(); ci = i; view = 'chapter'; menu.hidden = true; film.pause(); chap.hidden = false; end.load(); bg.play(); $('#bar').hidden = false; document.title = C.n + ' • ' + CFG.name; const h = HP + (i + 1) + (topic ? '/' + (topic + 1) : ''); if (location.hash !== h) history.pushState(null, '', h);
    $('#cname').innerHTML = `<span>${bn(i + 1)}</span><h1>${esc(C.n)}</h1>`; $('#toc').open = false;
    $('#toc nav').innerHTML = C.C.map((o, j) => `<button data-j="${j}">${TeX.inl(o.t)}</button>`).join('');
    notes.innerHTML = C.C.map((o, j) => {
      const m = o.t.match(DIG), M = o.s && META[o.s], scene = M && S[o.s];
      return `<article class="card ${scene ? 'has' : ''}" data-j="${j}"><h2 class="wr">${m ? `<small>${m[1]}</small> ` : ''}${TeX.inl(o.t.replace(DIG, ''))}</h2>` + (scene ? `<figure class="fig" data-s="${o.s}"><div class="scr"><canvas class="bd"></canvas></div><div class="wz"><canvas aria-hidden="true"></canvas><p aria-live="off"></p></div><figcaption><button class="pp"></button>${M.k ? `<div class="chips">${M.k.map((k, q) => `<button aria-pressed="${!q}">${k}</button>`).join('')}</div>` : ''}${M.v ? `<label class="sl"><span>${M.v[0]}</span><input type="range" min="${M.v[1]}" max="${M.v[2]}" step="${o.s === 'vernier' || M.v[2] - M.v[1] <= 12 ? .1 : 1}" value="${M.v[3]}"><output></output></label>` : ''}</figcaption></figure>` : '') + (o.m ? `<figure class="own-pic">${/\.(mp4|webm|mov)$/i.test(o.m) ? `<video src="${esc(o.m)}" controls playsinline preload="metadata"></video>` : `<img src="${esc(o.m)}" alt="" loading="lazy">`}${o.mc ? `<p>${TeX.inl(o.mc)}</p>` : ''}</figure>` : '') + TeX.body(o.b || '') + '</article>';
    }).join('') + (C.Q.length ? quiz(C) : '');
    $('#bye').textContent = BYE[i % BYE.length]; $('#next').textContent = i < BOOK.length - 1 ? `পরের অধ্যায়: ${BOOK[i + 1].n}` : 'সব অধ্যায় শেষ!'; $('#next').hidden = i > BOOK.length - 2;
    notes.querySelectorAll('.fig').forEach((f, q) => boards.push(new Board(f, q))); split(); resize(); bindQuiz(C); watch(); scrollTo({ top: 0, behavior: 'instant' }); fol.size(); fol.op = 0;
    if (topic) requestAnimationFrame(() => jump(topic, true)); if (fancy && !calm) chap.animate([{ clipPath: 'circle(0% at 50vw 50vh)' }, { clipPath: 'circle(150vmax at 50vw 50vh)' }], { duration: 700, easing: 'cubic-bezier(.3,0,.2,1)' });
  }
  const jump = (j, now) => { const e = notes.querySelector(`[data-j="${j}"]`); if (e) melt.goto(e.getBoundingClientRect().top + scrollY - (mob() ? 70 : 24), now || calm); };

  /* লেখা যেন চোখের সামনে লেখা হচ্ছে: প্রতিটি শব্দ ডানদিকে ফুটে ওঠে */
  function split() {
    if (calm || draft) return; notes.classList.add('ink');
    notes.querySelectorAll('.card .blk').forEach(e => e.classList.add('wr'));
    notes.querySelectorAll('.wr').forEach(b => {
      const W = []; (function f(n) { for (const c of [...n.childNodes]) { if (c.nodeType === 3) { if (!c.data.trim()) continue; const g = document.createDocumentFragment(); c.data.split(/(\s+)/).forEach(s => { if (!s) return; if (/^\s+$/.test(s)) g.append(s); else { const w = document.createElement('span'); w.className = 'w'; w.textContent = s; g.append(w); W.push(w); } }); c.replaceWith(g); } else if (c.nodeType === 1) { if (c.classList.contains('m') || c.classList.contains('pic')) { c.classList.add('w'); W.push(c); } else f(c); } } })(b);
      const st = Math.min(34, 1500 / Math.max(1, W.length)); W.forEach((w, i) => w.style.setProperty('--w', (i * st | 0) + 'ms')); b._w = W; b._d = W.length * st + 260;
    });
  }
  const pen = $('#pen'); let penA = null;
  function write(b, delay) {
    if (b.classList.contains('on')) return; b.style.setProperty('--b', delay + 'ms'); b.classList.add('on');
    setTimeout(() => b.classList.add('done'), delay + b._d + 300); if (!b._w.length || mob() && delay > 900) return;
    setTimeout(() => { const W = b._w, n = Math.min(16, W.length), k = []; for (let i = 0; i < n; i++) { const r = W[n < 2 ? 0 : Math.round(i * (W.length - 1) / (n - 1))].getBoundingClientRect(); k.push({ transform: `translate(${r.right + scrollX}px,${r.bottom + scrollY - 26}px) rotate(${i % 2 ? 6 : -6}deg)`, opacity: 1 }); } k.push({ ...k[k.length - 1], opacity: 0 }); if (penA) penA.cancel(); penA = pen.animate(k, { duration: b._d + 150 }); }, delay);
  }
  const seen = e => { if (melt.busy && (e.target === outro || e.target === sigh.el)) return void late.set(e.target, e); const b = boards.find(x => x.el === e.target); if (b) b.vis = e.isIntersecting; if (e.target === sigh.el) { if (e.intersectionRatio > .45) sigh.play(); else if (!e.isIntersecting) sigh.stop(); } if (e.target === outro) { outro.vis = e.isIntersecting; if (e.isIntersecting && e.intersectionRatio > .45) { if (!outro.hi) { outro.hi = true; store.set(ci); bg.V.forEach(v => { v.muted = true; }); end.play(); } } else if (!e.isIntersecting) { outro.hi = false; end.stop(); if (bg.on) bg.V[bg.n].muted = !sound; } } };
  function watch() {
    melt.prepare(); io = new IntersectionObserver(E => E.forEach(seen), { threshold: [0, .5] });
    boards.forEach(b => io.observe(b.el)); outro.vis = false; io.observe(outro); if (!sigh.el.hidden) io.observe(sigh.el); if (calm) return;
    wio = new IntersectionObserver(E => { let q = 0; E.filter(e => e.isIntersecting).forEach(e => { wio.unobserve(e.target); const up = e.boundingClientRect.top < 0; write(e.target, up ? 0 : q); if (!up) q = Math.min(1500, q + Math.min(420, e.target._d * .55)); }); }, { rootMargin: '0px 0px -7% 0px' });
    notes.querySelectorAll('.wr').forEach(e => wio.observe(e));
  }

  /* ---------- চলমান চিত্র ---------- */
  class Board {
    constructor(el, q) {
      const s = el.dataset.s, M = META[s]; this.el = el; this.f = S[s]; this.M = M; this.cv = $('.bd', el); this.c = this.cv.getContext('2d'); this.P = { k: 0, v: M.v ? M.v[3] : 0 }; this.t = calm ? 2 : 0; this.play = !calm; this.foc = [320, 200]; this.lt = q * 1.3; this.lx = 320; this.ly = 440; this.vis = false;
      this.w = new Cast.Buddy($('.wz canvas', el), q + ci); el.classList.add(this.w.side); this.say = $('.wz p', el); this.n = q + ci * 3; this.jk = { sleep: 'ঘুমাইনি। চোখ দুটো বিশ্রামে আছে।', hang: 'উল্টো থেকে দেখলে অঙ্ক সোজা লাগে। লাগে না?', stroll: 'হাঁটছি। কোথাও যাচ্ছি না।', rise: 'উঁকি দিয়ে দেখছি তুমি পড়ছ কি না।' }[this.w.act] || JOKE[this.n % JOKE.length]; this.say.textContent = this.jk; this.st = 0; this.told = false;
      const pp = $('.pp', el), upd = () => { pp.textContent = this.play ? '❚❚' : '▶'; pp.setAttribute('aria-label', this.play ? 'চিত্র থামাও' : 'চিত্র চালাও'); }; pp.onclick = () => { this.play = !this.play; upd(); this.w.feel(this.play ? 'happy' : 'side'); }; upd();
      const ch = $('.chips', el); if (ch) ch.onclick = e => { const b = e.target.closest('button'); if (!b) return; [...ch.children].forEach((x, i) => { x.setAttribute('aria-pressed', x === b); if (x === b) this.P.k = i; }); this.t = calm ? 2 : 0; this.w.feel('wow', .8); if (!this.play) this.draw(0); };
      if (ch && ch.children.length > 1) { /* নেজুকো দেখায়: বাকি অপশনগুলোও চেপে দেখো */ const h = document.createElement('div'); h.className = 'nzh'; h.innerHTML = '<span class="nz" aria-hidden="true"></span><b></b>'; this.nzh = h; $('figcaption', el).after(h); ch.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b === ch.children[0] || !this.nzh) return; this.nzh = null; h.classList.add('bye'); setTimeout(() => h.remove(), 450); }); }
      const r = $('.sl input', el); if (r) { const o = $('.sl output', el), f = () => { this.P.v = +r.value; o.textContent = (+r.step < 1 ? this.P.v.toFixed(1) : this.P.v) + ' ' + (M.v[4] || ''); r.style.setProperty('--f', (r.value - r.min) / (r.max - r.min) * 100 + '%'); }; r.oninput = () => { f(); this.w.feel('wow', .5); if (!this.play) this.draw(0); }; f(); }
      $('.wz', el).onclick = () => { this.w.feel(['squint', 'happy', 'wow'][this.n % 3]); this.n++; this.told = !this.told; this.speak(this.told ? M.tip : JOKE[this.n % JOKE.length]); this.st = -6; };
    }
    speak(s) { this.say.textContent = s; this.w.say(s); if (!calm) this.say.animate([{ transform: 'scale(.9)', opacity: .2 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' }); }
    nzFit() { const h = this.nzh; if (!h) return; const ch = $('.chips', this.el), fc = $('figcaption', this.el), k = ch.children; h.classList.remove('side'); fc.after(h); const one = k[k.length - 1].offsetTop === k[0].offsetTop; if (!one) { h.classList.add('side'); fc.append(h); } $('b', h).textContent = one ? 'উপরের অপশনগুলোও চেপে দেখো!' : 'বাম দিকের অপশনগুলোও চেপে দেখো!'; }
    size() { this.nzFit(); const w = this.cv.clientWidth, d = Math.min(2, devicePixelRatio || 1); this.bw = w; this.cv.width = w * d; this.cv.height = w * .625 * d; const z = this.w.cv; this.w.size(z.clientWidth, z.clientHeight); this.draw(0); }
    draw(dt) {
      const c = this.c, k = this.cv.width / 640; if (!k) return; if (this.play) this.t += dt * SPEED; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 640, 400); c.lineCap = c.lineJoin = 'round'; H.use(c, this.bw < 460 ? 1.26 : 1); const f = this.f(this.t, this.P), e = Math.min(1, dt * 7); if (f) { this.foc[0] += (f[0] - this.foc[0]) * e; this.foc[1] += (f[1] - this.foc[1]) * e; }
      /* তারা উড়ে গিয়ে আসল জায়গাটা দেখায় */
      if (!calm) { this.lt += dt; const u = this.lt % 11, out = u > 2 && u < 9.6, a = this.lt * 2.6, home = [this.w.mx * 640, 430], to = out ? [this.foc[0] + Math.cos(a) * 34, this.foc[1] + Math.sin(a) * 24] : home, g = Math.min(1, dt * (out ? 3.4 : 4.5)), ox = this.lx, oy = this.ly; this.lx += (to[0] - ox) * g; this.ly += (to[1] - oy) * g; const near = !out && this.ly > 408; this.w.out = !near; if (!near && this.ly < 420) { c.globalAlpha = .95; Cast.star(c, this.lx, this.ly, this.lt * 3, 17); c.globalAlpha = 1; } }
    }
    frame(dt) { this.draw(dt); this.w.frame(dt); this.st += dt; if (this.st > 5.5) { this.st = -5; this.told = !this.told; this.speak(this.told ? this.M.tip : JOKE[++this.n % JOKE.length]); } }
  }

  /* ---------- শেষে ছোট যাচাই ---------- */
  const quiz = C => `<details class="card quiz"><summary>চাইলে ${bn(C.Q.length)}টা প্রশ্নে নিজেকে যাচাই করো</summary>${C.Q.map((q, i) => `<fieldset data-q="${i}"><legend>${bn(i + 1)}. ${TeX.inl(q[0])}</legend>${q[1].map((x, j) => `<button data-a="${j}">${TeX.inl(x)}</button>`).join('')}</fieldset>`).join('')}</details>`;
  function bindQuiz(C) { notes.querySelectorAll('fieldset').forEach(f => f.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const ok = C.Q[f.dataset.q][2]; f.querySelectorAll('button').forEach((x, j) => { x.disabled = true; if (j === ok) x.classList.add('ok'); }); if (+b.dataset.a === ok) { fol.s.feel('happy', 2); fol.s.jump(); const r = b.getBoundingClientRect(); burst(r.left + r.width / 2, r.top, 16); } else { b.classList.add('bad'); fol.s.feel('angry', 2); } }); }

  /* ---------- ছোট্ট সঙ্গী: মাউস, আঙুল আর কার্ডের কিনারায় ---------- */
  const hover = matchMedia('(hover:hover) and (pointer:fine)');
  const fol = {
    s: null, x: -80, y: 400, op: 0, to: 0, touch: 0, idle: 9, wt: 0, wx: 0, size() { if (!this.s) return; this.s.size(mob() ? 84 : 97); },
    ground() {
      if (view === 'menu') { if (!this.greet) return null; const r = list.getBoundingClientRect(); return mob() ? null : { a: r.left + 50, b: r.right - 50, y: r.top + 3 }; }
      let best = null; for (const c of notes.children) { const r = c.getBoundingClientRect(); if (r.top > 120 && r.top < innerHeight - 10) { best = { a: r.left + 50, b: r.right - 50, y: r.top + 5 }; break; } } return best;
    },
    frame(dt) {
      const s = this.s, T = performance.now(); let a = 1, sc = 1; if (!s) return; this.idle += dt; this.touch -= dt;
      {
        const g = this.ground(), act = hover.matches && mouse.seen && (this.idle < .8 || this.idle < 3 && s.mood !== 'smile' && s.mood !== 'wow'); let tx = this.x, ty = this.y, home = false;
        if (this.touch > 0) { tx = this.tx; ty = this.ty; this.to = this.touch < .35 ? 0 : 1; }
        else if (act) { const L = mouse.x > innerWidth - 130; tx = mouse.x + (L ? -58 : 58); ty = cl(mouse.y + 74, 120, innerHeight + 20); this.to = 1; }
        else if (g) { home = true; if (T > this.wt || this.wx < g.a || this.wx > g.b) { this.wt = T + 7000 + Math.random() * 8000; this.wx = g.a + Math.random() * (g.b - g.a); if (Math.random() < .3) { s.feel('happy', 1.8); s.jump(.8); } } tx = cl(this.wx, g.a, g.b); ty = g.y; if (this.op < .04) { this.x = tx; this.y = ty; } this.to = 1; }
        else this.to = 0;
        const dx = tx - this.x, dy = ty - this.y, land = home && Math.abs(dy) < 60 && this.op > .04; let vx, vy = 0;
        if (land) { vx = Math.abs(dx) < 5 ? 0 : cl(dx * 3, -85, 85); this.x += vx * dt; this.y = Math.abs(dy) < 14 ? ty : this.y + dy * Math.min(1, dt * 12); } else { const k = 1 - Math.exp(-dt * 6.5); vx = dx * k / Math.max(dt, .008); vy = dy * k / Math.max(dt, .008); this.x += dx * k; this.y += dy * k; }
        s.vx = cl(vx, -420, 420); s.flyTo = land || this.touch > 0 || Math.hypot(vx, vy) < 25 && home ? 0 : 1; s.walkTo = land && vx ? .8 : 0; if (Math.abs(vx) > 22) s.dir = vx > 0 ? 1 : -1; s.look = cl((mouse.x - this.x) / 260, -1, 1) * s.dir;
        this.op += (this.to - this.op) * Math.min(1, dt * 9); a = this.op;
      }
      const c = s.cv.style; c.opacity = a < .03 ? 0 : a; if (a < .03) return; c.transformOrigin = `50% ${s.h * .6}px`; c.transform = `translate(${this.x - s.w / 2}px,${this.y - s.h + s.foot}px) scale(${sc})`; s.frame(dt);
    }
  };
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return; const T = performance.now(), d = Math.hypot(e.clientX - mouse.x, e.clientY - mouse.y); mouse.v = mouse.v * .8 + d / Math.max(8, T - mouse.t) * .2; Object.assign(mouse, { x: e.clientX, y: e.clientY, t: T, seen: true }); if (d > 1) fol.idle = 0;
    if (fol.s && e.target !== mouse.el) { mouse.el = e.target; const el = e.target.closest ? e.target : null; if (el && el.closest('button,input,summary')) fol.s.feel('happy', 1); else if (el && el.closest('.fx,.fig,.nb')) fol.s.feel('wow', .8); } if (mouse.v > 5 && fol.s) { fol.s.feel('wow', .7); mouse.v = 0; }
  });
  addEventListener('pointerdown', e => {
    if (!fol.s) return; fol.idle = 0; if (e.pointerType === 'touch') { mouse.x = e.clientX; mouse.y = e.clientY; if (busy) return; fol.touch = 1.6; fol.tx = cl(e.clientX + (e.clientX > innerWidth / 2 ? -58 : 58), 46, innerWidth - 46); fol.ty = cl(e.clientY + 30, 170, innerHeight); fol.x = fol.tx; fol.y = fol.ty; fol.op = .05; fol.s.feel('happy', 1.4); fol.s.jump(.8); burst(fol.tx, fol.ty - 70, 8); } else { fol.s.jump(); fol.s.feel('happy', 1.5); burst(e.clientX, e.clientY, 5); }
  });

  /* ---------- নিয়ন্ত্রণ ---------- */
  $('#home').onclick = $('#back').onclick = () => leave(); $('#next').onclick = () => go(ci + 1, 0, true); $('#toc nav').onclick = e => { const b = e.target.closest('button'); if (b) { $('#toc').open = false; jump(+b.dataset.j); } };
  addEventListener('keydown', e => { if (e.key === 'Escape' && view === 'chapter' && !mine.box.open) { if ($('#toc').open) $('#toc').open = false; else leave(); } }); addEventListener('click', e => { if ($('#toc').open && !e.target.closest('#toc')) $('#toc').open = false; });
  addEventListener('scroll', () => { const h = document.documentElement.scrollHeight - innerHeight; $('#bar').style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`; }, { passive: true });
  const route = e => { stopTrip(); const m = location.hash.match(HRE); if (m && BOOK[m[1] - 1]) go(m[1] - 1, m[2] ? m[2] - 1 : 0); else if (e && view === 'chapter') leave(false); else toMenu(false); };
  addEventListener('popstate', route);
  const fitEq = () => notes.querySelectorAll('.eq').forEach(e => { e.style.fontSize = ''; const p = e.parentElement, w = p.clientWidth - 42, r = w / e.offsetWidth; if (r < 1) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * Math.max(.55, r) + 'px'; });
  let lw = 0; function resize() { fx.width = innerWidth; fx.height = innerHeight; if (view === 'chapter' && fol.s) { boards.forEach(b => b.size()); fitEq(); } }
  addEventListener('resize', () => { if (trip) fitClip(trip); if (innerWidth === lw && mob()) return; lw = innerWidth; resize(); fol.size(); });
  let last = performance.now(), tick = 0;
  function step(dt) { hint.frame(dt); more.frame(dt); if (trip) return; tick++; fxFrame(dt); fol.frame(dt); if (view === 'chapter') { if (!melt.busy) boards.forEach(b => b.vis && b.frame(dt)); end.frame(); bg.frame(); sigh.frame(dt); } }
  function loop(T) { const dt = cl((T - last) / 1000, 0, .05); last = T; step(dt); requestAnimationFrame(loop); }
  const start = () => {
    lw = innerWidth; hint.ready = true; if (!(window.Gate && Gate.clicked)) hint.show(); hint.make(); ['pointerdown', 'keydown'].forEach(n => addEventListener(n, e => { if (hint.on && hint.real(e)) hint.bye(); }, true)); fol.s = new Chibi($('#fol'), 97); fol.size(); const R = document.documentElement.style; R.setProperty('--g1', Chibi.pic('joy', 'happy', 520, 560, 250)); R.setProperty('--g2', Puppet.face('half', 'smile', 262, 290, 225));
    if (HRE.test(location.hash)) { $('#nm').setAttribute('width', 1060); route(); } resize(); requestAnimationFrame(loop); if (document.fonts) document.fonts.ready.then(resize);
  };
  Promise.all([Puppet.ready, Chibi.ready]).then(start); if (!HRE.test(location.hash)) { toMenu(false); menu.classList.remove('on'); $('#nm').setAttribute('width', 0); intro(); }
});
