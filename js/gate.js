/* সবার আগের পাতা: ভিডিওর মেয়েটার দুই হাতে Physics আর Chemistry; বেছে নিলে লোডিং ভিডিও (Skip সহ), তারপর সেই বিষয়ের সূচিপত্র */
(function () {
  const $ = s => document.querySelector(s), SITE = window.SITE, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let done; const ready = new Promise(r => done = r);
  /* ভিডিওর হাতের জায়গা (720×540 ছবিতে), প্রতি 0.1 সেকেন্ডে: বাম x,y, ডান x,y */
  const TRK = [126,476,574,425,126,476,573,425,125,475,572,424,125,473,571,423,126,471,569,421,127,468,566,419,129,464,563,417,133,459,559,414,138,454,554,410,145,448,547,406,153,441,540,401,161,434,534,396,168,429,529,392,173,424,524,389,178,421,521,387,182,418,519,385,186,416,518,383,189,414,517,382,192,413,516,382,195,412,516,381,197,412,516,381,200,412,516,381,202,412,516,381,205,412,517,381,207,413,517,381,208,414,518,382,210,415,518,382,212,416,519,383,213,417,519,384,214,419,520,384,215,420,520,385,216,421,520,386,216,423,521,386,217,424,521,387,217,426,521,387,217,427,522,387,217,428,522,387,217,429,522,388,216,430,522,388,216,431,522,388,215,432,522,388,214,432,522,388,214,433,522,388,213,433,522,388,212,433,522,388,211,433,522,388,211,433,522,388,210,432,522,388,209,432,522,388,209,431,522,388,209,430,522,388,208,429,522,388,208,427,522,387,208,426,522,387,208,424,522,387,208,423,522,386,208,421,523,385,209,420,523,385,209,418,524,384,210,417,524,384,210,415,524,384,211,414,525,383,212,413,525,383,213,412,525,383,213,411,526,382,214,410,526,382,215,410,526,382,215,409,526,382,216,409,526,382,216,409,526,382,217,409,526,382,217,409,526,382,217,409,526,382,217,410,525,382,217,411,525,382,217,411,524,382,217,412,524,382,217,413,523,382,217,415,522,382,217,416,522,382,217,417,521,382,217,418,521,382,216,420,520,382,216,421,520,382,216,422,519,382,215,423,519,382,215,424,519,382,215,424,519,382,214,425,519,382,214,425,519,382,213,426,519,382,213,426,519,382,212,426,519,382,211,426,519,382,210,425,519,382,209,425,519,382,208,424,518,382,207,423,518,382,206,421,517,382,204,420,516,382,203,419,516,382,202,417,515,382,200,416,515,381,199,414,514,381,197,413,513,381,196,411,512,381,194,410,511,381,193,408,510,381,192,407,509,381,191,406,509,381,190,405,508,381,189,405,507,381,189,404,507,381,188,404,506,382,188,404,506,382,188,404,506,382,188,404,506,382,188,405,506,382,188,405,506,382,189,406,506,382,190,407,506,382,191,408,507,382,192,408,507,382,193,409,508,382,194,410,509,382,196,411,510,381,197,412,511,381,199,413,512,381,201,414,513,380,202,414,514,380,204,415,515,379,206,416,515,379,207,416,516,379,209,417,517,378,210,417,518,378,211,417,518,378,211,418,519,377,212,418,519,377,212,418,519,377,212,418,519,377,212,418,519,377,212,418,519,377,212,418,519,377,211,418,519,377,211,418,519,377,210,418,518,378,209,418,518,378,208,417,518,378,207,416,517,379,206,416,517,379,205,415,517,379,203,415,516,380,202,414,516,380,201,413,516,380,199,412,516,380,198,411,516,380,197,410,516,380,196,409,516,380,195,408,516,380,194,407,516,380,193,405,515,380,192,404,515,380,192,403,515,379,191,402,514,379,190,401,514,378,190,400,514,377,190,400,513,377,189,399,513,376,189,399,512,375,188,398,512,374,188,398,512,373,188,398,511,372,188,398,511,371,188,398,510,371,188,398,510,370,189,399,510,369,189,399,510,368,190,400,510,368,191,401,510,367,192,401,510,367,193,402,510,367,194,403,510,367,195,404,510,367,196,404,510,367,197,405,510,367,198,406,510,367,199,407,510,367,200,407,510,367,200,408,510,367,200,409,510,367,200,409,510,367,200,410,510,368,200,410,510,368,200,410,509,369,199,410,508,370,199,410,508,370,198,410,507,371,197,410,507,372,197,410,507,372,196,410,506,373,195,410,506,374,194,410,506,375,194,409,506,375,193,409,506,376,193,408,506,377,192,408,507,377,192,407,507,378,192,407,508,378,192,406,508,379,192,405,509,379,192,404,510,379,192,404,511,379,192,403,512,379,193,403,512,379,193,402,513,379,193,402,514,379,194,402,515,379,194,402,516,379,194,402,516,379,195,402,517,379,195,403,517,379,195,403,518,379,196,404,518,379,196,405,518,379,197,406,519,379,197,408,519,379,197,409,519,379,198,410,519,380,198,412,520,380,198,414,521,381,197,417,522,382,196,420,523,384,195,423,525,385,193,426,528,387,191,430,530,389,188,434,533,392,185,438,537,395,182,442,542,397,178,446,547,400,174,451,552,403,170,455,557,406,166,458,563,408,162,462,568,411,158,465,573,413,155,467,577,414,153,469,580,416,152,469,581,416,152,469,581,416,152,469,581,416,152,469,581,416,152,469,581,416], NT = TRK.length / 4;
  function apply(s) {
    if (s === 'chem' && window.CHEM) { SITE.subject = 'chem'; SITE.chapters = CHEM.chapters; SITE.scenes = Object.assign({}, SITE.scenes, CHEM.scenes); SITE.site = Object.assign({}, SITE.site, { subtitle: CHEM.subtitle }); }
    else SITE.subject = 'phy';
    document.documentElement.dataset.subj = SITE.subject; window.Gate.subject = SITE.subject;
    /* সূচিপত্রের ওপরের বোতাম: অন্য বিষয়ে যেতে আবার প্রথম পাতায় */
    const sw = $('#subj'); if (sw) { sw.innerHTML = '← <b>Physics</b> / <b>Chemistry</b>'; sw.title = 'আবার বিষয় বাছাইয়ের পাতায় যাও'; sw.setAttribute('aria-label', 'বিষয় বাছাইয়ের পাতায় ফিরে যাও'); sw.onclick = () => { location.href = location.pathname; }; }
  }
  window.Gate = { ready, subject: 'phy', clicked: false };
  /* মোবাইলে "Download our app" আর "Create / Drop yours" নামের ঠিক নিচে যায়, ওপরের ভিডিও খালি থাকে; বড় পর্দায় আগের জায়গায় */
  { const mq = matchMedia('(max-width: 899px)'), under = $('#under'), top = $('#top'), put = () => { [$('#top .yours') || $('#under .yours'), $('#getapp')].forEach(e => { if (e) (mq.matches ? under : top).append(e); }); }; if (under && top) { put(); mq.addEventListener('change', put); } }
  const h = location.hash, draft = /[?&]draft/.test(location.search);
  /* অধ্যায়ের লিংক বা রিফ্রেশে সরাসরি সেই অধ্যায়: প্রথম পাতা আর লোডিং ভিডিও আসে না */
  if (draft || /^#\/(c\/)?\d+/.test(h)) { apply(/^#\/c\//.test(h) ? 'chem' : 'phy'); $('#gate').remove(); $('#go').remove(); done(); return; }

  const gate = $('#gate'), gv = $('#gvid'), gb = $('#gblur'), gc = gb.getContext('2d'), L = $('#gphy'), R = $('#gchem'), snd = $('#gsnd');
  document.documentElement.classList.add('gated');
  /* শব্দসহ চালানোর চেষ্টা; ব্রাউজার আটকালে নিঃশব্দে চলে, প্রথম ছোঁয়ায় শব্দ ফেরে */
  let want = true; const sui = () => snd.classList.toggle('off', gv.muted);
  const play = () => { gv.muted = !want; gv.play().catch(() => { gv.muted = true; gv.play().catch(() => { }); sui(); }).then(sui); };
  play();
  const wake = e => { if (e.target.closest && e.target.closest('#gsnd')) return; if (want && gv.muted) { gv.muted = false; gv.play().catch(() => { }); sui(); } };
  gate.addEventListener('pointerdown', wake); addEventListener('keydown', wake, { once: true });
  snd.onclick = () => { want = gv.muted; gv.muted = !want; gv.play().catch(() => { }); sui(); };

  /* ভিডিওর মাপ: দুই হাতই যেন পর্দায় থাকে; চারপাশ ঝাপসা ভিডিও দিয়ে ভরা */
  let F = { s: 1, x: 0, y: 0 };
  const fit = () => { const W = innerWidth, H = innerHeight, s = Math.min(Math.max(W / 720, H / 540), W / 430), w = 720 * s, hh = 540 * s; let y = hh <= H ? (H - hh) / 2 : (H - hh) * .75; y = Math.min(y, H - 30 - 440 * s); /* লম্বা পর্দায় মাথা কাটা না পড়ে, হাত দুটোও যেন দেখা যায় */ F = { s, x: Math.min(0, Math.max(W - w, W / 2 - 357 * s)), y, W }; Object.assign(gv.style, { width: w + 'px', height: hh + 'px', left: F.x + 'px', top: F.y + 'px' }); gate.classList.toggle('tight', w < W - 4); };
  fit(); addEventListener('resize', fit);
  let raf = 0;
  const frame = () => {
    raf = requestAnimationFrame(frame); if (gate.hidden) return;
    if (gv.readyState >= 2) { gc.drawImage(gv, 0, 0, gb.width, gb.height); }
    const u = (gv.currentTime || 0) * 10, i = Math.min(NT - 1, Math.floor(u)), j = Math.min(NT - 1, i + 1), k = u - Math.floor(u), q = n => TRK[i * 4 + n] + (TRK[j * 4 + n] - TRK[i * 4 + n]) * k;
    const t = performance.now() / 1000, b = calm ? 0 : Math.sin(t * 2.2) * 4;
    /* লেখার নিচের মাঝখানটা হাতের ঠিক ওপরে */
    /* পর্দার কিনারা থেকে বের হয়ে যায় না */
    const put = (el, x, y) => { const hw = el.offsetWidth / 2 + 6; el.style.translate = Math.max(hw, Math.min(F.W - hw, x)).toFixed(1) + 'px ' + y.toFixed(1) + 'px'; };
    put(L, F.x + q(0) * F.s, F.y + (q(1) - 26) * F.s + b); put(R, F.x + q(2) * F.s, F.y + (q(3) - 26) * F.s - b);
  };
  frame();

  /* ---------- বিষয় বাছাই ---------- */
  const go = $('#go'), ov = $('#govid'), ob = $('#goblur'), oc = ob.getContext('2d'), skip = $('#skip'), bc = $('#gobud');
  let bud = null, bt = 0, last = 0, gone = false;
  const finish = () => { if (gone) return; gone = true; ov.pause(); go.classList.add('out'); done(); setTimeout(() => { go.remove(); cancelAnimationFrame(raf); }, 600); };
  const pick = s => {
    if (Gate.clicked) return; Gate.clicked = true; apply(s); history.pushState(null, '', s === 'chem' ? '#/c/' : '#/'); /* ব্রাউজারের Back চাপলে আবার প্রথম পাতায় */ addEventListener('popstate', () => { if (location.hash.length < 2) location.reload(); }); try { sessionStorage.setItem('sai-subj', s); } catch (e) { }
    /* iPhone/Safari: সূচিপত্রের ভিডিওকে এই ছোঁয়ার মধ্যেই একবার চালিয়ে "অনুমতি" নিয়ে রাখি, নইলে লোডিং ভিডিওর পরে নিজে চলে না (ফাঁকা থাকে) */
    const f = $('#film'); if (f && !f.getAttribute('src')) { const TH = SITE.themes.filter(t => t.video); let v = null; try { v = localStorage.getItem('sai-theme'); } catch (e) { } const T = TH.find(t => t.video === v) || TH[0]; if (T) { f.src = T.video; if (T.poster) f.poster = T.poster; f.muted = true; const p = f.play(); if (p) p.then(() => { if (!gone) f.pause(); }, () => { }); } }
    (s === 'chem' ? R : L).classList.add('chosen'); gate.classList.add('leave'); gv.pause(); gate.hidden = true; document.documentElement.classList.remove('gated');
    if (calm) return finish();
    go.hidden = false; ov.muted = !want; ov.currentTime = 0; ov.play().catch(() => { ov.muted = true; ov.play().catch(finish); }); ov.onended = finish; ov.onerror = finish;
    setTimeout(() => go.classList.add('on'), 30);
    /* স্ক্রল ডাউনের সেই মেয়েটা Skip-এর পাশে এসে লাফায় */
    Puppet.ready.then(() => { bud = new Cast.Buddy(bc, 6); bud.size(bc.clientWidth, bc.clientHeight); bud.feel('happy', 2); last = performance.now(); bt = 0; });
    (function tick(T) {
      if (gone) return; requestAnimationFrame(tick); const dt = Math.min(.05, (T - last) / 1000 || 0); last = T;
      if (ov.readyState >= 2) oc.drawImage(ov, 0, 0, ob.width, ob.height);
      if (!bud) return; if (bud.W !== bc.clientWidth) bud.size(bc.clientWidth, bc.clientHeight); bud.frame(dt);
      const was = bt % 1.1; bt += dt; const u = bt % 1.1; if (u < was && Math.random() < .5) bud.feel('happy', 1);
      const inn = Math.min(1, bt / .7), e = 1 - (1 - inn) ** 3, y = bt < .7 ? 0 : (u < .5 ? -Math.sin(Math.PI * u / .5) * (innerWidth < 900 ? 14 : 22) : 0);
      bc.style.translate = ((1 - e) * 180).toFixed(1) + 'px ' + y.toFixed(1) + 'px';
    })(performance.now());
  };
  L.onclick = () => pick('phy'); R.onclick = () => pick('chem');
  skip.onclick = finish; addEventListener('keydown', e => { if (e.key === 'Escape' && !go.hidden) finish(); });
})();
