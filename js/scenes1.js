/* বোর্ডের চলমান চিত্র: ৬৪০×৪০০। প্রতিটি S.নাম(t, p) একবার আঁকে এবং [x, y] ফেরত দেয়, Sai সেদিকে নির্দেশ করে। */
(function () {
const K = window.K = { W: '#F6F1E4', P: '#FF9DB8', B: '#7CCBF2', Y: '#FFDB8C', G: '#A3E3B2', O: '#FFB27A', R: '#FF7C7C', V: '#C6A6FF', D: 'rgba(246,241,228,.38)', F: 'rgba(246,241,228,.12)' };
const { W, P, B, Y, G, O, R, V, D, F } = K;
const S = window.S = {};
let c = null, tf = 1;
/* ছোট্ট সূত্র-লেখক: ক্যানভাসে ভগ্নাংশ আর বর্গমূল খাতার মতো করে আঁকে */
const MX = {
  font(z) { c.font = '600 ' + z + "px 'BnNum','Hind Siliguri','Nirmala UI','Noto Sans Bengali',sans-serif"; },
  parse(s) {
    let i = 0; const grp = () => { const out = []; let txt = ''; const push = () => { txt.split('×').forEach((v, j) => { if (j) out.push({ t: 'x' }); if (v) out.push({ t: 's', v }); }); txt = ''; };
      while (i < s.length) { const ch = s[i];
        if (ch === '}') { i++; break; }
        if (ch === '\\' && (s[i + 1] === 'f' || s[i + 1] === 'r') && s[i + 2] === '{') { push(); const k = s[i + 1]; i += 3; const a = grp(); if (k === 'f') { i++; const b = grp(); out.push({ t: 'f', n: a, d: b }); } else out.push({ t: 'r', v: a }); continue; }
        txt += ch; i++; }
      push(); return out; };
    return grp();
  },
  size(list, z) { let w = 0, a = z * .66, d = z * .3; for (const n of list) { const m = MX.one(n, z); n.m = m; w += m.w; a = Math.max(a, m.a); d = Math.max(d, m.d); } return { w, a, d }; },
  one(n, z) {
    if (n.t === 's') { MX.font(z); return { w: c.measureText(n.v).width, a: z * .66, d: z * .3 }; }
    if (n.t === 'x') return { w: z * .5, a: z * .66, d: z * .3 };
    if (n.t === 'f') { const q = z * .8, N = MX.size(n.n, q), D = MX.size(n.d, q), ax = z * .3, g = z * .14; n.N = N; n.D = D; n.q = q; return { w: Math.max(N.w, D.w) + z * .34, a: ax + g + N.d + N.a, d: g + D.a + D.d - ax }; }
    const I = MX.size(n.v, z); n.I = I; return { w: I.w + z * .62, a: I.a + z * .16, d: I.d + z * .04 };
  },
  draw(list, x, y, z, col) { for (const n of list) { MX.put(n, x, y, z, col); x += n.m.w; } },
  put(n, x, y, z, col) {
    if (n.t === 's') { MX.font(z); c.fillText(n.v, x, y); return; }
    c.lineWidth = Math.max(1.2, z * .07); c.lineCap = 'round';
    if (n.t === 'x') { const h = z * .13, cx = x + z * .25, cy = y - z * .3; c.beginPath(); c.moveTo(cx - h, cy - h); c.lineTo(cx + h, cy + h); c.moveTo(cx + h, cy - h); c.lineTo(cx - h, cy + h); c.stroke(); return; }
    if (n.t === 'f') { const W2 = n.m.w, ax = y - z * .3, g = z * .14; c.beginPath(); c.moveTo(x + z * .1, ax); c.lineTo(x + W2 - z * .1, ax); c.stroke();
      MX.draw(n.n, x + (W2 - n.N.w) / 2, ax - g - n.N.d, n.q, col); MX.draw(n.d, x + (W2 - n.D.w) / 2, ax + g + n.D.a, n.q, col); return; }
    const top = y - n.m.a + c.lineWidth / 2, bot = y + n.I.d; c.beginPath(); c.moveTo(x + z * .04, y - z * .28); c.lineTo(x + z * .16, y - z * .36); c.lineTo(x + z * .32, bot); c.lineTo(x + z * .5, top); c.lineTo(x + n.m.w - z * .02, top); c.stroke();
    MX.draw(n.v, x + z * .56, y, z, col);
  }
};
const H = window.H = {
  use(ctx, textScale) { c = ctx; tf = textScale; },
  cy: (t, T) => (t % T) / T,
  pp: u => u < .5 ? u * 2 : 2 - u * 2,
  es: u => u * u * (3 - 2 * u),
  cl: (x, a, b) => Math.max(a, Math.min(b, x)),
  L(x, y, X, Y2, col = W, w = 2.5, dash) { c.beginPath(); c.moveTo(x, y); c.lineTo(X, Y2); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); },
  A(x, y, X, Y2, col = Y, w = 3.5) {
    const d = Math.hypot(X - x, Y2 - y); if (d < 3) return;
    const a = Math.atan2(Y2 - y, X - x), h = Math.min(13, d * .6);
    H.L(x, y, X - Math.cos(a) * h * .7, Y2 - Math.sin(a) * h * .7, col, w);
    c.beginPath(); c.moveTo(X, Y2); c.lineTo(X - h * Math.cos(a - .45), Y2 - h * Math.sin(a - .45)); c.lineTo(X - h * Math.cos(a + .45), Y2 - h * Math.sin(a + .45)); c.closePath(); c.fillStyle = col; c.fill();
  },
  T(s, x, y, col = W, size = 17, al = 'center', max) {
    s = String(s); let z = size * tf; const room = (al === 'center' ? 2 * Math.min(x, 640 - x) : al === 'right' || al === 'end' ? x : 640 - x) - 10; max = Math.max(40, Math.min(max || 1e9, room));
    /* সূত্র খাতার মতো: \f{উপর}{নিচ} = ভগ্নাংশ, \r{..} = বর্গমূল (উপরে দাগসহ) */
    const tree = MX.parse(s); let m = MX.size(tree, z); if (m.w > max) { z *= max / m.w; m = MX.size(tree, z); }
    const x0 = al === 'center' ? x - m.w / 2 : al === 'right' || al === 'end' ? x - m.w : x;
    if (H.rec) H.rec.push([x0, y + z * .34 - m.a, m.w, m.a + m.d, s]);
    c.fillStyle = col; c.strokeStyle = col; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; MX.draw(tree, x0, y + z * .34, z, col);
  },
  cap(s, col = Y) { H.T(s, 320, 380, col, 18, 'center', 610); },
  Dt(x, y, r = 6, col = P) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, 7); c.fillStyle = col; c.fill(); },
  C(x, y, r, col = W, w = 2.5, dash, a0 = 0, a1 = 6.2832) { c.beginPath(); c.arc(x, y, Math.max(.1, r), a0, a1); c.strokeStyle = col; c.lineWidth = w; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); },
  ball(x, y, r, col = P) { H.Dt(x, y, r, col); H.Dt(x - r * .32, y - r * .36, r * .25, 'rgba(255,255,255,.7)'); },
  Q(x, y, w, h, col = W, fill, r = 5, lw = 2.5) { c.beginPath(); c.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); if (fill) { c.fillStyle = fill; c.fill(); } if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } },
  bk(x, y, w, h, s, col = B) { H.Q(x - w / 2, y - h / 2, w, h, col, 'rgba(124,203,242,.16)'); if (s) H.T(s, x, y + 1, W, 17); },
  G(pts, col = W, w = 2.5, fill, close) { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (col) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } },
  fn(f, a, b, col = P, w = 3, st = 4) { const q = []; for (let x = a; x < b; x += st) q.push([x, f(x)]); q.push([b, f(b)]); H.G(q, col, w); },
  ax(x, y, w, h, xl, yl) { H.A(x, y, x + w, y, D, 2.5); H.A(x, y, x, y - h, D, 2.5); H.T(xl, x + w + 4, y + 20, W, 17, 'right'); H.T(yl, x - 10, y - h + 8, W, 17, 'right'); },
  gr(x, X, y) { H.L(x, y, X, y, W, 2.5); for (let i = x + 4; i < X; i += 15) H.L(i, y + 10, i + 9, y + 1, D, 1.5); },
  spr(x, y, X, Y2, n = 9, a = 11, col = G) { const l = Math.hypot(X - x, Y2 - y), ux = (X - x) / l, uy = (Y2 - y) / l, q = [[x, y]]; for (let i = 0; i <= n * 2; i++) { const u = .08 + .84 * i / (n * 2), s = i % 2 ? a : -a; q.push([x + ux * l * u - uy * s, y + uy * l * u + ux * s]); } q.push([X, Y2]); H.G(q, col, 2.5); },
  ch(x, y, r, s) { H.Dt(x, y, r, s > 0 ? R : '#5EA8F0'); H.L(x - r * .5, y, x + r * .5, y, '#fff', 3); if (s > 0) H.L(x, y - r * .5, x, y + r * .5, '#fff', 3); },
  car(x, y, col = P, s = 1) { H.Q(x - 34 * s, y - 24 * s, 68 * s, 16 * s, 0, col, 6); H.G([[x - 20 * s, y - 24 * s], [x - 12 * s, y - 38 * s], [x + 12 * s, y - 38 * s], [x + 22 * s, y - 24 * s]], 0, 0, col); H.Dt(x - 18 * s, y - 7 * s, 7 * s, '#0c1a2c'); H.Dt(x + 18 * s, y - 7 * s, 7 * s, '#0c1a2c'); H.C(x - 18 * s, y - 7 * s, 7 * s, W, 2); H.C(x + 18 * s, y - 7 * s, 7 * s, W, 2); },
  man(x, y, col = Y, ph = 0, s = 1) { const k = Math.sin(ph) * 9 * s; H.Dt(x, y - 47 * s, 8 * s, col); H.L(x, y - 38 * s, x, y - 18 * s, col, 4 * s); H.L(x, y - 18 * s, x - k, y, col, 3.5 * s); H.L(x, y - 18 * s, x + k, y, col, 3.5 * s); H.L(x, y - 33 * s, x + k, y - 21 * s, col, 3 * s); H.L(x, y - 33 * s, x - k, y - 21 * s, col, 3 * s); },
  /* আলোকরশ্মি: রেখা + ছুটন্ত ফোটন */
  ray(q, t, col = Y, w = 2.5) {
    H.G(q, col, w); let L = 0; const d = []; for (let i = 1; i < q.length; i++) { d.push(Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); L += d[i - 1]; }
    for (let s = (t * 130) % 90; s < L; s += 90) { let r = s, i = 0; while (i < d.length - 1 && r > d[i]) r -= d[i++]; const u = r / (d[i] || 1); H.Dt(q[i][0] + (q[i + 1][0] - q[i][0]) * u, q[i][1] + (q[i + 1][1] - q[i][1]) * u, 4, '#fff'); }
  },
  cx: () => c
};
const { cy, pp, es, cl, L, A, T, cap, Dt, C, ball, Q, bk, G: PL, fn, ax, gr, spr, ch, car, man } = H;
const n2 = (x, d = 1) => (+x).toFixed(d);

/* ১ ভৌত রাশি */
S.units = t => {
  const u = [['m', 'দৈর্ঘ্য', P], ['kg', 'ভর', B], ['s', 'সময়', Y], ['A', 'প্রবাহ', G], ['K', 'তাপমাত্রা', O], ['mol', 'পরিমাণ', V], ['cd', 'দীপন', W]];
  C(320, 182, 128, D, 1.5, [4, 8]); Dt(320, 182, 42 + Math.sin(t * 2) * 2, 'rgba(255,219,140,.18)'); T('SI', 320, 184, Y, 34);
  let f; u.forEach((q, i) => { const a = t * .22 + i * 6.2832 / 7, x = 320 + Math.cos(a) * 205, y = 182 + Math.sin(a) * 122; L(320 + Math.cos(a) * 46, 182 + Math.sin(a) * 46, x, y, F, 2); Dt(x, y, 36, '#1b3350'); C(x, y, 36, q[2]); T(q[0], x, y - 10, q[2], 22); T(q[1], x, y + 18, W, 13); });
  cap('৭টি মৌলিক রাশি থেকেই বাকি সব রাশি তৈরি'); return [320, 182];
};
S.prefix = t => {
  const a = [['n', -9, 'ভাইরাস'], ['μ', -6, 'কোষ'], ['m', -3, 'পিঁপড়া'], ['1', 0, 'মানুষ'], ['k', 3, 'পাহাড়'], ['M', 6, 'পৃথিবী'], ['G', 9, 'সূর্য']], i = Math.floor(t / 1.8) % 7, X = j => 60 + j * 84;
  L(40, 240, 600, 240, W, 3); a.forEach((q, j) => { const on = j === i; L(X(j), 228, X(j), 252, on ? Y : D, 3); T(q[0], X(j), 275, on ? Y : W, 24); T('10' + String(q[1]).replace('-', '⁻').replace('9', '⁹').replace('6', '⁶').replace('3', '³').replace('0', '⁰'), X(j), 308, on ? Y : D, 18); });
  const r = 8 + i * 8; ball(X(i), 222 - r - Math.abs(Math.sin(t * 3.5)) * 14, r, P); T(a[i][2] + ' (মিটারের হিসাবে আকার)', 320, 50, W, 21); cap('এক ধাপ ডানে = ১০০০ গুণ বড়'); return [X(i), 200];
};
S.vernier = (t, p) => {
  const v = Math.round(p.v * 10) / 10, M = Math.floor(v + 1e-6), j = Math.round((v - M) * 10), u = 34, x0 = 150, X = m => x0 + (m - v) * u;
  Q(20, 90, 600, 78, W, 'rgba(246,241,228,.08)'); for (let m = 0; m <= 60; m++) { const x = X(m); if (x < 26 || x > 614) continue; L(x, 168, x, m % 5 ? 146 : 132, W, 2); if (m % 5 === 0) T(m, x, 116, W, 17); }
  Q(x0 - 22, 170, u * 9 + 44, 70, P, 'rgba(255,157,184,.14)'); for (let i = 0; i <= 10; i++) { const x = x0 + i * u * .9, on = i === j; L(x, 170, x, on ? 206 : 192, on ? Y : P, on ? 4 : 2); if (i % 5 === 0 || on) T(i, x, 222, on ? Y : P, 16); }
  const x = x0 + j * u * .9; C(x, 170, 14 + Math.sin(t * 4) * 3, Y, 2.5); T('M = ' + M + ' mm', 170, 290, W, 20); T('V = ' + j, 330, 290, Y, 20); T('VC = 0.1 mm', 490, 290, P, 20); T('L = ' + M + ' + ' + j + ' × 0.1 = ' + n2(v) + ' mm', 320, 340, G, 24); return [x, 170];
};
S.screw = t => {
  const g = pp(cy(t, 9)) * 4 + 1.2, e = 208 + 26 * g, rd = Math.round(g * 100) / 100;
  PL([[170, 128], [112, 128], [84, 160], [84, 230], [112, 266], [345, 266], [345, 156]], B, 9); Q(150, 112, 30, 32, W, 'rgba(246,241,228,.3)'); Q(e - 28, 112, 360 - e + 28, 32, W, 'rgba(246,241,228,.2)'); ball((180 + e - 28) / 2, 128, Math.max(4, (e - 208) / 2), P);
  Q(330, 104, 130, 48, W, '#1b3350'); for (let i = 0; i <= 10; i++) L(340 + i * 11, 128, 340 + i * 11, i % 5 ? 120 : 114, W, 1.5);
  const tx = 372 + 13 * g; Q(tx, 94, 92, 68, Y, '#2a3f55'); const c0 = (rd % 1) * 100; for (let i = -3; i <= 3; i++) { const q = Math.round(c0 / 5) * 5 + i * 5, y = 128 + (c0 - q) * 3.6; if (y > 98 && y < 158) { L(tx, y, tx + 14, y, Y, 1.5); if (Math.abs(y - 128) < 22) T(((q % 100) + 100) % 100, tx + 32, y, Y, 12); } }
  Q(tx + 92, 110, 40, 36, W, 'rgba(246,241,228,.2)'); const l = Math.floor(rd), cc = Math.round((rd - l) * 100); T('L = ' + l + ' mm', 180, 312, W, 20); T('C = ' + cc, 320, 312, Y, 20); T('LC = 0.01 mm', 470, 312, P, 20); cap('ব্যাস = ' + l + ' + ' + cc + ' × 0.01 = ' + n2(l + cc / 100, 2) + ' mm', G); return [tx + 30, 128];
};
const ER = [9.8, 10.3, 9.9, 10.2, 9.7, 10.1]; S.error = t => {
  const k = Math.min(6, Math.floor(t % 10 / 1.2) + 1), X = v => 320 + (v - 10) * 520; L(50, 250, 590, 250, W, 3); for (let i = 0; i <= 10; i++) { const v = 9.5 + i * .1; L(X(v), 250, X(v), i % 5 ? 262 : 272, W, 2); if (i % 5 === 0) T(n2(v), X(v), 292, W, 18); }
  let s = 0; for (let i = 0; i < k; i++) { s += ER[i]; const d = i === k - 1 ? Math.abs(Math.sin(t * 6)) * 6 : 0; ball(X(ER[i]), 232 - d, 11, P); T(n2(ER[i]), X(ER[i]), 198 - (i % 2) * 24, P, 15); } const m = s / k; L(X(m), 110, X(m), 250, Y, 3, [7, 6]); T('গড় = ' + n2(m, 2) + ' cm', X(m), 88, Y, 22); T(k + ' বার মাপা হলো', 320, 40, W, 20); cap('বেশি বার মেপে গড় নিলে দৈব ত্রুটি কমে'); return [X(m), 130];
};

/* ২ গতি */
S.motion = (t, p) => {
  if (p.k === 0) { gr(30, 610, 280); const x = 70 + pp(cy(t, 7)) * 500; car(x, 280, P, 1.5); A(x, 190, x + (cy(t, 7) < .5 ? 80 : -80), 190); cap('রৈখিক: পথটা একদম সোজা'); return [x, 230]; }
  if (p.k === 1) { const u = pp(cy(t, 7)), f = q => [110 + q * 330, 230 - Math.sin(q * 3.14) * 90]; for (const o of [[0, 0], [90, 0], [0, 60], [90, 60]]) { const q = []; for (let i = 0; i <= 30; i++) { const z = f(i / 30); q.push([z[0] + o[0], z[1] + o[1]]); } PL(q, D, 1.5); } const z = f(u); Q(z[0], z[1], 90, 60, P, 'rgba(255,157,184,.25)'); [[0, 0], [90, 0], [0, 60], [90, 60]].forEach(o => Dt(z[0] + o[0], z[1] + o[1], 6, Y)); cap('চলন: চার কোণের পথই হুবহু সমান'); return [z[0] + 45, z[1] + 30]; }
  if (p.k === 2) { for (let i = 0; i < 3; i++) { const a = t * 2.4 + i * 2.094, x = Math.cos(a), y = Math.sin(a); PL([[320, 185], [320 + x * 125 - y * 22, 185 + y * 125 + x * 22], [320 + x * 135 + y * 14, 185 + y * 135 - x * 14]], B, 2, 'rgba(124,203,242,.3)', 1); } C(320, 185, 140, D, 1.5, [5, 7]); Dt(320, 185, 15, Y); cap('ঘূর্ণন: অক্ষ থেকে দূরত্ব বদলায় না'); return [320, 185]; }
  if (p.k === 3) { const a = t * 1.1 - 1.57, x = 320 + Math.cos(a) * 200, y = 185 + Math.sin(a) * 115; PL(Array.from({ length: 61 }, (_, i) => [320 + Math.cos(i / 60 * 6.2832) * 200, 185 + Math.sin(i / 60 * 6.2832) * 115]), D, 2); ball(320, 185, 32, Y); ball(x, y, 15, B); Dt(320, 70, 6, P); T('একই বিন্দু', 320, 42, P, 17); cap('পর্যাবৃত্ত: নির্দিষ্ট সময় পরপর একই জায়গায়, একই দিকে'); return [x, y]; }
  const a = .65 * Math.sin(t * 2.2), x = 320 + Math.sin(a) * 220, y = 50 + Math.cos(a) * 220; gr(250, 390, 50); C(320, 50, 220, D, 1.5, [5, 7], 1.57 - .65, 1.57 + .65); L(320, 50, 320, 290, D, 1.5, [5, 7]); L(320, 50, x, y, W, 2.5); ball(x, y, 20, P); cap('স্পন্দন: অর্ধেক সময় একদিকে, বাকি অর্ধেক উল্টো দিকে'); return [x, y];
};
S.vector = t => {
  const a = .25 + pp(cy(t, 10)) * 1.1, r = 190, x = 330 + Math.cos(a) * r, y = 290 - Math.sin(a) * r; T('স্কেলার', 130, 40, B, 21); T('ভেক্টর', 430, 40, Y, 21); L(245, 30, 245, 340, D, 1.5, [5, 7]);
  Q(112, 80, 36, 190, W, 'rgba(246,241,228,.07)', 18); const h = 90 + Math.sin(t) * 26; Q(119, 262 - h, 22, h, 0, R, 10); T(Math.round(h / 3.6 + 6) + ' °C', 130, 295, W, 19); T('শুধু মান', 130, 330, B, 18);
  A(330, 290, 610, 290, D, 2); A(330, 290, 330, 80, D, 2); L(x, y, x, 290, B, 2, [6, 6]); L(x, y, 330, y, P, 2, [6, 6]); A(330, 290, x, y, Y, 5); C(330, 290, 46, G, 3, 0, -a, 0); T('θ = ' + Math.round(a * 57.3) + '°', 420, 316, G, 18); T('5 N', (330 + x) / 2 - 20, (290 + y) / 2 - 18, Y, 20); cap('মান 5 N একই, কিন্তু দিক বদলালেই ভেক্টর বদলে যায়'); return [x, y];
};
S.dist = t => {
  const f = u => [80 + u * 480, 220 - Math.sin(u * 6.283 * 1.25) * 95 + u * 30], u = Math.min(1, cy(t, 7) * 1.25), q = [], e = []; for (let i = 0; i <= 60; i++) { e.push(f(i / 60)); if (i / 60 <= u) q.push(f(i / 60)); } PL(e, D, 2); q.push(f(u)); if (q.length > 1) PL(q, P, 4); const z = f(u), s = f(0); A(s[0], s[1], z[0], z[1], Y, 4); Dt(s[0], s[1], 8, W); T('A', s[0] - 20, s[1], W, 20); const b = f(1); Dt(b[0], b[1], 8, W); T('B', b[0] + 22, b[1], W, 20); man(z[0], z[1], G, t * 9, .9); T('দূরত্ব: আঁকাবাঁকা পথ', 190, 34, P, 19); T('সরণ: সোজা তীর', 470, 34, Y, 19); cap('সরণ কখনো দূরত্বের চেয়ে বেশি হয় না'); return [z[0], z[1] - 20];
};
S.eqgraph = (t, p) => {
  const f = [u => u * u, u => Math.sqrt(u), u => u][p.k], n = [['t', 's'], ['s', 'v'], ['t', 'v']][p.k]; ax(110, 320, 440, 270, n[0], n[1]); const X = u => 110 + u * 400, Z = u => 320 - f(u) * 230; fn(x => Z((x - 110) / 400), 110, 510, P, 4); const u = pp(cy(t, 8)); L(X(u), 320, X(u), Z(u), D, 2, [5, 6]); L(110, Z(u), X(u), Z(u), D, 2, [5, 6]); ball(X(u), Z(u), 11, Y); cap(['সময় দ্বিগুণ হলে দূরত্ব চারগুণ', 'দূরত্ব চারগুণ হলে বেগ দ্বিগুণ', 'সময় দ্বিগুণ হলে বেগও দ্বিগুণ'][p.k]); return [X(u), Z(u)];
};
S.nth = t => {
  const s = Math.min(5, cy(t, 8) * 6.2), X = u => 50 + u * u * 21.5, i = Math.min(4, Math.floor(s)); gr(30, 610, 260); for (let j = 0; j <= 5; j++) { L(X(j), 240, X(j), 280, D, 2); T(j + ' s', X(j), 300, W, 16); if (j < 5) { const on = j === i; L(X(j) + 3, 130, X(j + 1) - 3, 130, on ? Y : D, on ? 6 : 3); T((2 * j + 1) + ' m', (X(j) + X(j + 1)) / 2, 106, on ? Y : D, j ? 19 : 14); } } ball(X(s), 240, 17, P); T('a = 2 m/s², u = 0', 320, 46, W, 20); cap((i + 1) + '-তম সেকেন্ডে দূরত্ব = \\f{1}{2} × 2 × (2 × ' + (i + 1) + ' − 1) = ' + (2 * i + 1) + ' m'); return [X(s), 240];
};
S.fall = (t, p) => {
  const g = 9.8; let T0, h, v, sc, lb; if (p.k === 0) { const u = Math.min(cy(t, 5) * 5, 3); h = 44.1 - 4.9 * u * u; v = -g * u; T0 = u; sc = 6; } else if (p.k === 1) { const u = Math.min(cy(t, 7) * 7, 6); h = 29.4 * u - 4.9 * u * u; v = 29.4 - g * u; T0 = u; sc = 6; } else { const T1 = 4.46, u = Math.min(cy(t, 6) * 6, T1); h = 24.5 + 16.4 * u - 4.9 * u * u; h = Math.max(0, h); v = 16.4 - g * u; T0 = u; sc = 6; }
  gr(60, 580, 335); if (p.k !== 1) { const b = p.k ? 24.5 : 44.1; Q(90, 335 - b * sc, 100, b * sc, B, 'rgba(124,203,242,.12)'); for (let i = 1; i < b / 8; i++) for (let j = 0; j < 3; j++) Q(104 + j * 28, 345 - b * sc + (i - 1) * 46, 16, 22, 0, 'rgba(255,219,140,.35)', 2); } const x = 300, y = 323 - h * sc; L(x, 60, x, 330, F, 2, [4, 7]); ball(x, y, 13, P); if (Math.abs(v) > 1 && h > .5) A(x + 26, y, x + 26, Math.min(328, y - v * 2.2), Y, 4); A(x - 34, 150, x - 34, 200, R, 3); T('g', x - 50, 176, R, 19); T('t = ' + n2(T0) + ' s', 480, 120, W, 22); T('v = ' + n2(Math.abs(v)) + ' m/s ' + (v > .4 ? '↑' : v < -.4 ? '↓' : ''), 480, 160, Y, 22); T('উচ্চতা ' + n2(h) + ' m', 480, 200, G, 22); cap(['নামার সময় প্রতি সেকেন্ডে বেগ 9.8 m/s করে বাড়ে', 'ওঠার সময় বেগ কমে, চূড়ায় শূন্য, তারপর নামা', 'আগে ওঠে, তারপর একেবারে মাটি পর্যন্ত নামে'][p.k]); return [x, y];
};
S.height = t => {
  const u = cy(t, 7) * 7, s = Math.min(6, u), h = 29.4 * s - 4.9 * s * s, X = q => 90 + q * 78, Z = q => 320 - q * 5.8; ax(90, 320, 510, 290, 't (s)', 'h'); fn(x => Z(29.4 * ((x - 90) / 78) - 4.9 * ((x - 90) / 78) ** 2), 90, 558, D, 2); for (let i = 1; i <= 6; i++) { L(X(i), 316, X(i), 324, W, 2); T(i, X(i), 340, W, 16); } L(90, Z(44.1), X(3), Z(44.1), Y, 2, [6, 6]); T('H = 44.1 m', 400, Z(44.1) - 4, Y, 18); ball(X(s), Z(h), 12, P); const v = 29.4 - 9.8 * s; if (Math.abs(v) > 2) A(X(s) + 18, Z(h), X(s) + 18, Z(h) - v * 1.9, G, 3); T('ওঠা 3 s', X(1.5), 300, B, 17); T('নামা 3 s', X(4.5), 300, B, 17); cap('T = \\f{2u}{g} = \\f{2 × 29.4}{9.8} = 6 s'); return [X(s), Z(h)];
};
S.graphs = (t, p) => {
  const k = p.k, f = [u => u, () => .55, u => u * u, u => u, () => .55, u => 1 - u][k]; ax(80, 270, 300, 225, 't', k < 3 ? 's' : 'v'); const u = cy(t, 6), X = q => 80 + q * 270, Z = q => 270 - f(q) * 190; if (k > 2) PL([[80, 270], [80, Z(0)], [X(u), Z(u)], [X(u), 270]], 0, 0, 'rgba(163,227,178,.22)', 1); fn(x => Z((x - 80) / 270), 80, 350, P, 4); ball(X(u), Z(u), 10, Y);
  const tx = [['ঢাল সমান', 'বেগ একই'], ['ঢাল শূন্য', 'বস্তু স্থির'], ['ঢাল বাড়ছে', 'বেগ বাড়ছে'], ['ঢাল ধনাত্মক', 'সমত্বরণ'], ['ঢাল শূন্য', 'ত্বরণ নেই'], ['ঢাল ঋণাত্মক', 'সমমন্দন']][k]; T(tx[0], 510, 110, Y, 23); T(tx[1], 510, 150, W, 23); if (k > 2) T('সবুজ ক্ষেত্রফল = দূরত্ব', 510, 205, G, 17); gr(50, 610, 345); const d = [u, .1, u * u, u * u, u, 2 * u - u * u][k]; car(90 + d * 470, 345, B, 1); return [X(u), Z(u)];
};
S.bullet = t => {
  const u = cy(t, 4), n = 5, x = -10 + Math.min(1, u * 1.5) * 470, e = cl((x - 150) / 300, 0, 1), v = Math.sqrt(Math.max(0, 1 - e)); for (let i = 0; i < n; i++) { const X = 160 + i * 62; Q(X, 110, 24, 170, O, 'rgba(255,178,122,.25)', 3); for (let j = 0; j < 3; j++) L(X + 5 + j * 7, 120, X + 5 + j * 7, 270, 'rgba(255,178,122,.4)', 1); if (x > X + 12) { Dt(X + 12, 195, 9, '#0c1a2c'); } } const bx = Math.min(x, 440); L(bx - 70 * v, 195, bx - 10, 195, 'rgba(255,255,255,.4)', 4); Q(bx - 16, 188, 22, 14, 0, Y, 3); c.beginPath(); c.arc(bx + 6, 195, 7, -1.57, 1.57); c.fillStyle = Y; c.fill(); T('বেগ', 530, 110, W, 18); Q(498, 130, 64, 160, W, 0); Q(502, 286 - 152 * v, 56, 152 * v, 0, P, 3); T('প্রতিটি তক্তা সমান গতিশক্তি খরচ করে', 290, 50, W, 19); cap('n তক্তা ⇒ গতিশক্তি n গুণ ⇒ বেগ \\r{n} গুণ'); return [bx, 195];
};
S.race = (t, p) => {
  if (p.k === 2) { const u = cy(t, 6), s = Math.min(1, u * 1.3), x = 110 + (2 * s - s * s) * 380; gr(30, 610, 270); for (let i = 110; i < x - 30; i += 16) L(i, 266, i + 9, 266, '#05101c', 4); car(x, 270, P, 1.5); const v = 10 * (1 - s); if (v > .5) A(x + 60, 235, x + 60 + v * 9, 235, Y, 4); L(110, 310, 490, 310, B, 2); T('S = 25 m', 300, 332, B, 19); T('v = ' + n2(v) + ' m/s', x, 175, Y, 21); cap('u = \\r{2aS} = \\r{2 × 2 × 25} = 10 m/s'); return [x, 225]; }
  const u = cy(t, 8), o = p.k === 0, e = Math.min(1, u * 1.2), T1 = o ? 20 : 4, s = e * T1, f = o ? [300 * s + 12.5 * s * s, 150 * s + 20 * s * s, 11000] : [s * s, 4 * s, 16], X = v => 80 + v / f[2] * 440; gr(30, 610, 180); gr(30, 610, 300); car(X(f[0]), 180, P, 1.3); car(X(f[1]), 300, B, 1.3); T('A', X(f[0]), 108, P, 20); T('B', X(f[1]), 228, B, 20); L(545, 70, 545, 310, G, 3, [8, 6]); T(o ? 'গন্তব্য' : 'ধরে ফেলল!', 545, 54, G, 17); T('t = ' + n2(s) + ' s', 320, 36, W, 22); cap(o ? 't = \\f{2 × (300 − 150)}{40 − 25} = 20 s' : 't = \\f{2V}{a} = \\f{2 × 4}{2} = 4 s'); return [X(f[0]), 150];
};
S.meet = t => {
  const u = Math.min(1, cy(t, 6) * 1.35), s = 4 * u, h1 = 400 - 4.9 * s * s, h2 = 100 * s - 4.9 * s * s, Z = h => 325 - h * .66; gr(60, 580, 335); Q(110, Z(400), 90, 335 - Z(400), B, 'rgba(124,203,242,.12)'); L(200, Z(400), 340, Z(400), D, 2); T('h = 400 m', 155, Z(400) - 16, W, 17); ball(300, Z(h1), 12, P); ball(324, Z(h2), 12, G); if (u >= 1) { for (let i = 0; i < 8; i++) { const a = i * .785 + t; L(312 + Math.cos(a) * 22, Z(h1) + Math.sin(a) * 22, 312 + Math.cos(a) * 36, Z(h1) + Math.sin(a) * 36, Y, 3); } } T('t = ' + n2(s) + ' s', 480, 120, W, 22); T('ওপর থেকে পড়ছে', 480, 165, P, 18); T('নিচ থেকে উঠছে', 480, 200, G, 18); cap('t = \\f{h}{v} = 4 s,  মিলন উচ্চতা = 321.6 m'); return [312, Z(h1)];
};

/* ৩ বল */
S.newton = (t, p) => {
  if (p.k === 0) { const u = cy(t, 6), go = u < .55, x = 90 + (go ? es(u / .55) * 330 : 330), lean = go ? (u < .18 ? -1 : 0) * Math.sin(u / .18 * 3.14) * 22 : Math.max(0, 1 - (u - .55) / .2) * 34; gr(30, 610, 290); Q(x - 80, 170, 180, 96, B, 'rgba(124,203,242,.14)', 12); for (const d of [-40, 60]) { Dt(x + d, 274, 16, '#0c1a2c'); C(x + d, 274, 16, W, 3); } const hx = x + 10 + lean; L(x + 10, 258, hx, 216, Y, 6); Dt(hx + lean * .15, 202, 13, Y); if (Math.abs(lean) > 5) A(hx, 150, hx + lean * 1.8, 150, P, 4); cap(u < .2 ? 'বাস ছাড়ল: শরীর স্থির থাকতে চায়, তাই পেছনে হেলে' : go ? 'বাস চলছে, যাত্রীও একই বেগে চলছে' : 'ব্রেক! শরীর চলতে চায়, তাই সামনে ঝোঁকে'); return [hx, 200]; }
  if (p.k === 1) { const u = cy(t, 5); gr(30, 610, 180); gr(30, 610, 320); const a = u * u; const x1 = 90 + a * 420, x2 = 90 + a * 210; bk(x1, 152, 54, 54, 'm', P); A(x1 - 85, 152, x1 - 30, 152); bk(x2, 280, 78, 78, '2m', B); A(x2 - 97, 280, x2 - 42, 280); T('F', x1 - 70, 130, Y, 18); T('F', x2 - 82, 258, Y, 18); cap('একই বল F, ভর দ্বিগুণ হলে ত্বরণ অর্ধেক: a = \\f{F}{m}'); return [x1, 150]; }
  const d = Math.abs(Math.sin(t * 1.5)) * 8; gr(60, 580, 310); Q(430, 80, 44, 230, B, 'rgba(124,203,242,.2)', 2); man(350 - d, 310, Y, .9, 2.4); L(350 - d, 232, 428, 200, Y, 7); A(440, 180, 560, 180, P, 5); A(418, 145, 298, 145, G, 5); T('দেয়ালের ওপর বল', 552, 152, P, 16); T('মানুষের ওপর বল', 330, 118, G, 16); cap('দুটো বল সমান ও বিপরীত, কিন্তু আলাদা বস্তুর ওপর'); return [430, 190];
};
S.collide = (t, p) => {
  const u = cy(t, 5) * 5, h = 2.2, el = p.k === 0; gr(30, 610, 260); let x1, x2, v1, v2; if (u < h) { x1 = 90 + u * 85; x2 = 320; v1 = 1; v2 = 0; } else { const s = u - h; if (el) { x1 = 277; x2 = 320 + s * 85; v1 = 0; v2 = 1; } else { x1 = 277 + s * 42; x2 = 320 + s * 42; v1 = v2 = .5; } } ball(x1, 238, 21, P); ball(x2, 238, 21, B); if (v1) A(x1, 198, x1 + v1 * 80, 198, P); if (v2) A(x2, 178, x2 + v2 * 80, 178, B); if (!el && u > h && u < h + .7) for (let i = 0; i < 7; i++) { const a = i * .9; L(298 + Math.cos(a) * 30, 230 + Math.sin(a) * 30, 298 + Math.cos(a) * (44 + (u - h) * 30), 230 + Math.sin(a) * (44 + (u - h) * 30), Y, 3); }
  const ke = el || u < h ? 1 : .5; T('ভরবেগ', 150, 60, W, 18); Q(200, 48, 130, 22, W); Q(202, 50, 126, 18, 0, G, 4); T('গতিশক্তি', 400, 60, W, 18); Q(455, 48, 130, 22, W); Q(457, 50, 126 * ke, 18, 0, ke < 1 ? O : G, 4); cap(el ? 'দুটো সমান ভর: A থামে, B পুরো বেগ পায়' : 'একসাথে চলে: ভরবেগ ঠিক, গতিশক্তি কমে তাপ ও শব্দ হয়'); return [x2, 230];
};
S.friction = (t, p) => {
  const u = cy(t, 5); if (p.k === 3) { const y = 70 + u * 190; Q(190, 40, 260, 300, B, 'rgba(124,203,242,.14)'); for (let i = 0; i < 9; i++) { const yy = 340 - ((t * 40 + i * 37) % 290); C(215 + i * 26, yy, 3 + i % 3, D, 1.5); } ball(320, y, 24, P); A(320, y + 24, 320, y + 84, Y); A(320, y - 24, 320, y - 66, G); T('ওজন', 372, y + 66, Y, 17); T('বাধা', 372, y - 52, G, 17); cap('প্রবাহী ঘর্ষণ: পানি বা বাতাস চলায় বাধা দেয়'); return [320, y]; }
  gr(30, 610, 270); for (let i = 34; i < 606; i += 14) PL([[i, 270], [i + 5, 265], [i + 10, 270]], D, 1.5); if (p.k === 2) { const x = 80 + u * 470, a = (x - 80) / 34; Dt(x, 234, 34, '#1b3350'); C(x, 234, 34, P, 4); for (let i = 0; i < 4; i++) L(x, 234, x + Math.cos(a + i * 1.57) * 32, 234 + Math.sin(a + i * 1.57) * 32, P, 3); A(x - 4, 256, x - 46, 256, G, 3); T('f (খুব কম)', x - 60, 170, G, 17); cap('আবর্ত ঘর্ষণ: গড়ালে বাধা সবচেয়ে কম'); return [x, 234]; }
  const st = p.k === 0, x = st ? 290 + Math.sin(t * 30) * (u > .75 ? 1.5 : 0) : 150 + u * 330, F1 = st ? 30 + u * 70 : 100, f = st ? F1 : 65; bk(x, 232, 90, 66, 'm', P); A(x + 45, 232, x + 45 + F1, 232, Y); A(x - 45, 256, x - 45 - f, 256, G); A(x, 198, x, 128, B); A(x, 232 + 33, x, 335, R); T('F', x + 60 + F1, 232, Y, 18); T('f', x - 62 - f, 256, G, 18); T('R', x + 18, 138, B, 18); T('mg', x + 24, 325, R, 18); cap(st ? 'স্থিতি ঘর্ষণ: বল যত বাড়ে f-ও তত বাড়ে, বস্তু নড়ে না' : 'গতি ঘর্ষণ: f = μR, বস্তু পিছলে চলছে'); return [x, 232];
};
S.pulley = (t, p) => {
  const u = es(pp(cy(t, 7))), d = u * 90, wh = (x, y, r = 24) => { C(x, y, r, W, 3); Dt(x, y, 4, W); for (let i = 0; i < 3; i++) { const a = u * 4 + i * 2.1; L(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, D, 2); } };
  if (p.k === 0) { gr(220, 420, 46); L(320, 46, 320, 90, W, 3); wh(320, 90, 40); L(280, 90, 280, 150 + d, Y, 2.5); L(360, 90, 360, 250 - d, Y, 2.5); bk(280, 182 + d, 66, 64, 'm₁', P); bk(360, 274 - d, 48, 46, 'm₂', B); A(225, 170 + d, 225, 220 + d, G); T('a', 205, 195 + d, G, 19); cap('a = \\f{(m₁ − m₂)g}{m₁ + m₂}'); return [320, 90]; }
  const fr = p.k > 2, three = p.k === 2 || p.k === 4; L(three ? 170 : 90, 170, 470, 170, W, 4); L(three ? 200 : 130, 170, three ? 200 : 130, 340, W, 4); L(440, 170, 440, 340, W, 4); if (fr) for (let i = 180; i < 460; i += 13) PL([[i, 170], [i + 5, 164], [i + 10, 170]], O, 2);
  wh(494, 156); L(470, 170, 494, 156, W, 3); const x = (three ? 270 : 190) + d; L(x + 37, 132, 494, 132, Y, 2.5); L(518, 156, 518, 200 + d, Y, 2.5); if (three) { wh(146, 156); L(170, 170, 146, 156, W, 3); L(x - 37, 132, 146, 132, Y, 2.5); L(122, 156, 122, 300 - d, Y, 2.5); bk(x, 138, 74, 56, 'm₂', B); bk(518, 228 + d, 62, 56, 'm₁', P); bk(122, 316 - d, 48, 40, 'm₃', V); } else { bk(x, 138, 74, 56, 'm₁', B); bk(518, 228 + d, 58, 56, 'm₂', P); } A(570, 206 + d, 570, 256 + d, G); T('a', 590, 230 + d, G, 19); if (fr) { A(x - 37, 156, x - 85, 156, O); T('f', x - 80, 190, O, 18); }
  cap(['', 'a = \\f{m₂g}{m₁ + m₂}', 'a = \\f{(m₁ − m₃)g}{m₁ + m₂ + m₃}', 'a = \\f{(m₂ − μm₁)g}{m₁ + m₂}', 'a = \\f{(m₁ − μm₂ − m₃)g}{m₁ + m₂ + m₃}'][p.k]); return [x, 138];
};
S.impulse = t => {
  const u = cy(t, 4), h = .45, x = u < h ? 90 + u / h * 418 : 508 - (u - h) / (1 - h) * 300, sq = Math.max(0, 1 - Math.abs(u - h) / .06); gr(30, 610, 290); Q(540, 70, 40, 220, B, 'rgba(124,203,242,.2)', 2); c.save(); c.translate(x + sq * 8, 200); c.scale(1 - sq * .25, 1 + sq * .15); ball(0, 0, 30, P); c.restore(); if (u < h) { A(x + 36, 200, x + 112 > 535 ? 535 : x + 112, 200); T('u = 5 m/s', x, 150, Y, 18); } else { A(x - 36, 200, x - 84, 200, G); T('v = −3 m/s', x, 150, G, 18); } if (sq > .1) A(530, 240, 450, 240, R, 5); T('2 kg', 90, 60, W, 20); cap('J = m(v − u) = 2 × (−3 − 5) = −16 kg m/s'); return [x, 200];
};
S.merge = (t, p) => {
  const u = cy(t, 6) * 6; gr(30, 610, 280); if (p.k === 0) { let x1, x2, m = u > 2.4; if (!m) { x1 = 80 + u * 88; x2 = 430 - u * 35; } else { x1 = 291 + (u - 2.4) * 47; x2 = x1 + 61; } bk(x1, 244, 70, 70, '10 kg', P); bk(x2, 254, 50, 50, '5 kg', B); if (!m) { A(x1, 190, x1 + 90, 190, P); A(x2, 205, x2 - 40, 205, B); T('5 m/s', x1 + 30, 148, P, 17); T('2 m/s', x2 + 20, 180, B, 17); } else { A(x1 + 20, 185, x1 + 72, 185); T('2.67 m/s', x1 + 46, 160, Y, 18); } cap('V = \\f{10 × 5 − 5 × 2}{15} = 2.67 m/s'); return [x1, 244]; }
  const f = u > 1, s = Math.max(0, u - 1), r = Math.min(70, s * 30), x = 240 - r; PL([[x - 60, 190], [x + 110, 190], [x + 110, 206], [x + 20, 210], [x + 10, 232], [x - 2, 232], [x - 6, 212], [x - 60, 236]], W, 2.5, 'rgba(246,241,228,.2)', 1); const b = f ? x + 120 + s * 260 + r : x + 100; if (b < 640) { Q(b, 192, 20, 12, 0, Y, 5); } if (f && s < .35) { for (let i = 0; i < 6; i++) L(x + 116, 198, x + 116 + 34 * Math.cos(i - 2.5) * (1 + s), 198 + 30 * Math.sin((i - 2.5) * .5), O, 3); } if (f) A(x - 40, 150, x - 110, 150, P); T(f ? 'বন্দুক −1 m/s' : 'ট্রিগার টানা হবে…', 170, 110, P, 19); T('গুলি 500 m/s →', 470, 110, Y, 19); cap('V = −\\f{mv}{M} = −\\f{0.01 × 500}{5} = −1 m/s'); return [x, 200];
};
S.nheight = t => {
  const u = Math.min(1, cy(t, 6) * 1.3), h = 50 * (1 - u * u), Z = q => 320 - q * 5, pe = h / 50; gr(60, 400, 333); L(150, Z(50), 150, Z(0), W, 2); [[50, 'h'], [37.5, '¾h'], [12.5, '¼h'], [0, '0']].forEach(q => { L(142, Z(q[0]), 300, Z(q[0]), q[0] === 37.5 ? Y : q[0] === 12.5 ? G : D, 2, [6, 6]); T(q[1], 115, Z(q[0]), W, 18); }); ball(230, Z(h), 14, P); T('Eₚ = 3Eₖ', 356, Z(37.5), Y, 18); T('Eₖ = 3Eₚ', 356, Z(12.5), G, 18); for (const [x, v, col, n] of [[470, pe, B, 'Eₚ'], [550, 1 - pe, P, 'Eₖ']]) { Q(x - 24, 70, 48, 250, W); Q(x - 21, 317 - 244 * v, 42, 244 * v, 0, col, 3); T(n, x, 48, col, 20); } cap('x = \\f{nh}{n + 1} = \\f{3 × 50}{4} = 37.5 m'); return [230, Z(h)];
};

/* ৪ কাজ ক্ষমতা শক্তি */
S.work = (t, p) => {
  const a = p.v / 57.2958, cs = Math.cos(a), s = cs > .02 ? es(pp(cy(t, 6))) : 0, x = 130 + s * 250; gr(30, 610, 280); bk(x, 246, 90, 64, 'm', P); const X = x + 45 + Math.cos(a) * 130, Y2 = 240 - Math.sin(a) * 130; A(x + 45, 240, X, Y2, Y, 5); if (a > .03) { L(X, Y2, X, 240, D, 2, [5, 6]); C(x + 45, 240, 42, G, 3, 0, -a, 0); T('θ', x + 45 + Math.cos(a / 2) * 60, 240 - Math.sin(a / 2) * 60, G, 18); } if (cs > .05) A(x + 45, 240, X, 240, B, 4); T('F = 10 N', X + 10, Y2 - 18, Y, 18); L(130, 312, 380, 312, D, 2); T('s = 4 m', 255, 332, W, 18); T('W = ' + n2(40 * cs) + ' J', 520, 60, G, 26); cap('W = 10 × 4 × cos ' + Math.round(p.v) + '°' + (p.v > 89.5 ? '  ⇒ কাজ শূন্য!' : '')); return [X, Y2];
};
S.workenergy = t => {
  const u = Math.min(1, cy(t, 6) * 1.25), v = Math.sqrt(9 + 16 * u), x = 100 + u * 330; gr(30, 610, 250); car(x, 250, P, 1.5); A(x - 120, 225, x - 56, 225, Y, 5); T('F', x - 92, 200, Y, 19); A(x + 10, 165, x + 10 + v * 16, 165, G); T('v = ' + n2(v) + ' m/s', x + 30, 140, G, 19); T('কাজ W', 160, 290, Y, 17); Q(230, 280, 320, 20, W); Q(232, 282, 316 * u, 16, 0, Y, 4); T('গতিশক্তির বৃদ্ধি', 160, 325, P, 17); Q(230, 315, 320, 20, W); Q(232, 317, 316 * u, 16, 0, P, 4); cap('W = \\f{1}{2} × 2 × (5² − 3²) = 16 J'); return [x, 220];
};
S.kepe = t => {
  const f = x => 290 - 190 * (Math.cos((x - 320) / 320 * 3.14 * .88) * -.5 + .5) * 1.05, ph = Math.cos(t * 1.4), x = 320 + ph * 238, y = f(x); fn(x => f(x) + 14, 60, 580, W, 4); const e = cl((290 - y) / (290 - f(558)), 0, 1); ball(x, y, 15, P); for (const [X, v, col, n] of [[280, e, B, 'Eₚ'], [360, 1 - e, P, 'Eₖ']]) { Q(X - 20, 60, 40, 130, W); Q(X - 17, 187 - 124 * v, 34, 124 * v, 0, col, 3); T(n, X, 40, col, 19); } T('উঁচুতে: Eₚ বেশি', 110, 50, B, 17); T('নিচে: Eₖ বেশি', 320, 340, P, 17); cap('Eₖ = \\f{1}{2}mv²   ও   Eₚ = mgh'); return [x, y];
};
S.conserve = t => {
  const u = Math.min(1, cy(t, 6) * 1.3), h = 1 - u * u, Z = q => 310 - q * 240; gr(60, 330, 322); L(120, Z(1), 120, Z(0), W, 2); [[1, 'A'], [.5, 'B'], [0, 'C']].forEach(q => { L(112, Z(q[0]), 260, Z(q[0]), D, 2, [5, 6]); T(q[1], 92, Z(q[0]), Y, 21); }); ball(200, Z(h), 16, P); if (u > .1) A(230, Z(h), 230, Z(h) + u * 60, G); [[400, h, B, 'Eₚ'], [475, 1 - h, P, 'Eₖ']].forEach(q => { Q(q[0] - 24, 70, 48, 240, W); Q(q[0] - 21, 307 - 234 * q[1], 42, 234 * q[1], 0, q[2], 3); T(q[3], q[0], 48, q[2], 20); }); Q(526, 70, 48, 240, W); Q(529, 73, 42, 234 * (1 - h), 0, P, 3); Q(529, 73 + 234 * (1 - h), 42, 234 * h, 0, B, 3); T('মোট', 550, 48, Y, 20); cap('মোট শক্তি সবসময় mgH, একটুও কমে না'); return [200, Z(h)];
};
S.spring = t => {
  const d = Math.sin(t * 1.8) * 85, x = 310 + d; Q(50, 130, 18, 150, W, 'rgba(246,241,228,.2)', 2); gr(50, 610, 280); spr(68, 235, x - 40, 235, 10, 18); bk(x, 235, 80, 80, 'm', P); L(310, 120, 310, 300, D, 2, [5, 6]); T('সাম্যাবস্থান', 310, 104, W, 16); if (Math.abs(d) > 8) { A(x, 175, x - d, 175, R, 4); T('F = −kx', x - d / 2, 152, R, 19); L(310, 318, x, 318, Y, 3); T('x', (310 + x) / 2, 338, Y, 18); } const e = (d / 85) ** 2; T('\\f{1}{2}kx²', 540, 70, B, 18); Q(500, 86, 80, 16, W); Q(502, 88, 76 * e, 12, 0, B, 3); cap('বল সবসময় সাম্যাবস্থানের দিকে'); return [x, 235];
};
S.power = (t, p) => {
  if (p.k === 0) { gr(60, 580, 325); const u = cy(t, 6); [[200, 1.9, P, '2 s', 'P বেশি'], [440, .95, B, '4 s', 'P কম']].forEach(q => { const h = Math.min(1, u * q[1] * 1.15) * 180; C(q[0], 70, 20, W, 3); L(q[0] + 20, 70, q[0] + 20, 290 - h, Y, 2.5); bk(q[0] + 20, 300 - h, 54, 46, 'm', q[2]); L(q[0] - 20, 70, q[0] - 60, 300, Y, 2.5); man(q[0] - 70, 325, q[2], t * 5); T(q[3] + ' ⇒ ' + q[4], q[0], 30, q[2], 19); }); cap('একই কাজ, কম সময়ে করলে ক্ষমতা বেশি: P = \\f{W}{t}'); return [220, 200]; }
  if (p.k === 1) { A(40, 180, 190, 180, Y, 26 * .5); T('100 J', 110, 145, Y, 22); T('দেওয়া', 110, 215, W, 17); for (let i = 0; i < 8; i++) { const a = t + i * .785; L(280 + Math.cos(a) * 52, 180 + Math.sin(a) * 52, 280 + Math.cos(a) * 68, 180 + Math.sin(a) * 68, B, 12); } C(280, 180, 50, B, 10); T('মোটর', 280, 182, W, 18); A(370, 150, 560, 150, G, 9); T('70 J কাজে লাগল', 480, 120, G, 19); A(350, 235, 470, 305, O, 5); for (let i = 0; i < 3; i++) fn(x => 300 + i * 12 + Math.sin(x * .12 + t * 5) * 5, 485, 560, O, 2); T('30 J অপচয়', 520, 268, O, 18); cap('η = \\f{70}{100} × 100% = 70%'); return [280, 180]; }
  const u = pp(cy(t, 9)), y = 120 + u * 130; Q(150, 90, 200, 240, W, 'rgba(246,241,228,.05)', 2); L(150, 90, 350, 90, '#12233B', 6); Q(153, y, 194, 327 - y, 0, 'rgba(124,203,242,.45)', 2); fn(x => y + Math.sin(x * .08 + t * 4) * 3, 153, 347, B, 3); L(330, 320, 330, 60, Y, 6); L(330, 60, 440, 60, Y, 6); if (u > .02) for (let i = 0; i < 5; i++) Dt(446 + i * 3, 66 + ((t * 120 + i * 24) % 110), 5, B); L(120, 90, 120, 120, P, 3); T('A', 100, 106, P, 18); L(135, 90, 135, 250, G, 3); T('B', 100, 210, G, 18); L(153, 185, 380, 185, Y, 2, [6, 5]); T('গড় উচ্চতা h = \\f{A + B}{2}', 490, 210, Y, 18); cap('P = \\f{ρπr²Lgh}{t}'); return [250, y];
};

/* ৫ চাপ */
S.pressure = (t, p) => {
  const a = p.v, w = 40 + a * 42, P1 = 600 / a, dp = 8 + 70 / a + Math.sin(t * 3) * 1.5; Q(60, 240, 520, 100, 0, 'rgba(255,178,122,.28)', 4); L(60, 240, 320 - w / 2, 240, O, 3); L(320 + w / 2, 240, 580, 240, O, 3); PL([[320 - w / 2, 240], [320 - w / 2, 240 + dp], [320 + w / 2, 240 + dp], [320 + w / 2, 240]], O, 3, '#12233B'); Q(320 - w / 2, 150 + dp, w, 90, B, '#24466a'); A(320, 60, 320, 145 + dp, Y, 6); T('F = 600 N', 400, 90, Y, 20); T('A = ' + n2(a) + ' m²', 320, 196 + dp, W, 18); const n = Math.round(w / 34); for (let i = 0; i < n; i++) { const x = 320 - w / 2 + (i + .5) * w / n; A(x, 244 + dp, x, 254 + dp + Math.min(46, P1 / 9), P, 3); } cap('P = \\f{F}{A} = \\f{600}{' + n2(a) + '} = ' + n2(P1, 0) + ' Pa'); return [320, 240 + dp];
};
S.density = t => {
  const a = [['কর্ক', .25, O], ['কাঠ', .5, '#c99566'], ['বরফ', .92, '#cfeefc'], ['কাঁচ', 2.6, G], ['লোহা', 7.8, '#a9b4c4'], ['সোনা', 19.3, Y]]; Q(40, 150, 560, 190, B, 'rgba(124,203,242,.18)', 4); fn(x => 150 + Math.sin(x * .05 + t * 2.4) * 3, 42, 598, B, 3); let f; a.forEach((q, i) => { const x = 92 + i * 91, y = q[1] < 1 ? 150 - 25 + q[1] * 50 + Math.sin(t * 2 + i) * 3 : 120 + Math.min(1, cy(t, 8) * (1 + q[1] * .25)) * 192; Q(x - 26, y - 26, 52, 52, q[2], q[2] + '66'); const n = Math.min(9, Math.ceil(q[1] * .9)); for (let j = 0; j < n; j++) Dt(x - 15 + (j % 3) * 15, y - 15 + Math.floor(j / 3) * 15, 4, '#0c1a2c'); T(q[0], x, 46, q[2], 18); T(q[1], x, 76, W, 17); if (i === 5) f = [x, y]; }); cap('ঘনত্ব 1 g/cm³-এর কম হলে পানিতে ভাসে'); return f;
};
S.liquid = (t, p) => {
  const h = p.v, y = 80 + h * 23; Q(90, 50, 280, 290, W, 0, 4); L(92, 50, 368, 50, '#12233B', 6); Q(92, 80, 276, 258, 0, 'rgba(124,203,242,.28)', 3); fn(x => 80 + Math.sin(x * .07 + t * 3) * 3, 92, 368, B, 3); Q(205, 80, 50, Math.max(1, y - 80), P, 'rgba(255,157,184,.3)', 0, 1.5); L(195, y, 265, y, Y, 5); T('A', 283, y, Y, 18); if (h > .3) { A(130, 80, 130, y, G, 2.5); T('h', 114, (80 + y) / 2, G, 19); } const r = 6 + h * 4.2; for (let i = 0; i < 4; i++) { const a = i * 1.57 + .78; A(230 + Math.cos(a) * (r + 18), y + 3 + Math.sin(a) * (r + 18) * .55, 230 + Math.cos(a) * 10, y + Math.sin(a) * 8, R, 2.5); } T('h = ' + n2(h) + ' m', 495, 110, G, 22); T('P = ' + Math.round(h * 9800).toLocaleString('en'), 495, 150, Y, 22); T('Pa', 495, 180, Y, 20); Q(475, 205, 40, 130, W); Q(478, 332 - 124 * h / 10, 34, 124 * h / 10, 0, Y, 3); cap('P = hρg: যত গভীরে, চাপ তত বেশি'); return [230, y];
};
S.buoy = t => {
  const b = Math.sin(t * 1.5) * 5; Q(120, 50, 330, 290, W, 0, 4); L(122, 50, 448, 50, '#12233B', 6); Q(122, 75, 326, 263, 0, 'rgba(124,203,242,.26)', 3); fn(x => 75 + Math.sin(x * .06 + t * 2.5) * 3, 122, 448, B, 3); const y = 160 + b; Q(240, y, 100, 80, P, 'rgba(255,157,184,.35)'); T('V', 290, y + 40, W, 22); A(290, y - 42, 290, y - 2, B, 4); T('F₁', 314, y - 26, B, 18); A(290, y + 152, 290, y + 84, Y, 7); T('F₂', 318, y + 122, Y, 18); for (const s of [0, 1]) { A(s ? 382 : 198, y + 40, s ? 344 : 236, y + 40, D, 3); } T('h₁', 170, (75 + y) / 2, W, 17); L(150, 75, 150, y, W, 2); L(138, 75, 138, y + 80, W, 2); T('h₂', 170, y + 66, W, 17); T('F₂ > F₁', 535, 150, Y, 22); T('তাই ওপরে', 535, 185, W, 18); T('ঠেলে', 535, 210, W, 18); cap('প্লবতা F = F₂ − F₁ = Vρg'); return [290, y + 90];
};
S.float = (t, p) => {
  const k = p.k, u = Math.min(1, cy(t, 6) * 1.6), w = [1.5, 1, .55][k]; Q(140, 60, 360, 280, W, 0, 4); L(142, 60, 498, 60, '#12233B', 6); Q(142, 120, 356, 218, 0, 'rgba(124,203,242,.26)', 3); fn(x => 120 + Math.sin(x * .06 + t * 2.5) * 3, 142, 498, B, 3); const y = k === 0 ? 100 + es(u) * 198 : k === 1 ? 215 + Math.sin(t * 1.5) * 5 : 120 + 40 - 34 - 0 + Math.sin(t * 2) * 4; Q(280, y - 40, 80, 80, P, ['#8e5566', '#a37486', '#d7a5b5'][k]); A(320, y, 320, y + 62 * w + 10, R, 5); T('W₁', 350, y + 52 * w + 20 > 345 ? 330 : y + 52 * w + 22, R, 18); const up = k === 0 ? 1 : w; A(300, y, 300, y - 62 * up - 10, G, 5); T('প্লবতা', 240, y - 52 * up - 10 < 30 ? 40 : y - 52 * up, G, 17); cap(['ওজন > প্লবতা ⇒ ডুবে যায়', 'ওজন = প্লবতা ⇒ যেখানে রাখো সেখানেই থাকে', 'খানিকটা ডুবেই ওজনের সমান প্লবতা পেয়ে যায়'][k]); return [320, y];
};
S.pascal = (t, p) => {
  const r = p.v, w2 = 40 * Math.sqrt(r) * 1.5, w1 = 50, u = es(pp(cy(t, 6))), d = u * 80, e = d / r, x2 = 440; Q(110, 280, x2 + w2 / 2 - 110, 50, W, 'rgba(124,203,242,.35)', 3); const y1 = 130 + d, y2 = 190 - e; Q(110, y1, w1, 285 - y1, 0, 'rgba(124,203,242,.35)', 0); Q(x2 - w2 / 2, y2, w2, 285 - y2, 0, 'rgba(124,203,242,.35)', 0); L(110, 100, 110, 282, W); L(160, 100, 160, 282, W); L(x2 - w2 / 2, 130, x2 - w2 / 2, 282, W); L(x2 + w2 / 2, 130, x2 + w2 / 2, 282, W); Q(111, y1 - 12, 48, 14, Y, '#5b5330', 2); Q(x2 - w2 / 2 + 1, y2 - 14, w2 - 2, 16, P, '#66404f', 2); A(135, y1 - 66, 135, y1 - 14, Y, 4); T('F₁ = 10 N', 172, y1 - 40, Y, 18, 'left'); car(x2, y2 - 14, P, 1.1); A(x2 + w2 / 2 + 22, y2, x2 + w2 / 2 + 22, y2 - 70, G, 6); T('F₂ = ' + n2(10 * r, 0) + ' N', x2, 70, G, 22); for (let i = 0; i < 5; i++) { const q = ((t * .5 + i / 5) % 1); Dt(170 + q * (x2 - 190), 305, 4, 'rgba(255,255,255,.6)'); } cap('F₂ = F₁ × \\f{A₂}{A₁} = 10 × ' + n2(r) + ' = ' + n2(10 * r, 0) + ' N'); return [135, y1];
};
S.barometer = t => {
  const h = 190 + Math.sin(t * 1.2) * 3; Q(170, 280, 260, 60, W, 'rgba(200,210,225,.4)', 4); Q(280, 40, 40, 262, W, '#12233B', 18); Q(283, 300 - h, 34, h + 22, 0, '#b7c3d4', 4); T('প্রায় শূন্যস্থান', 425, 66, W, 17); L(330, 66, 350, 66, D, 1.5); L(350, 300 - h, 350, 280, Y, 3); L(342, 300 - h, 358, 300 - h, Y, 3); L(342, 280, 358, 280, Y, 3); T('76 cm', 396, 195, Y, 24); for (const x of [195, 230, 365, 400]) { const o = (t * 30 + x) % 30; A(x, 215 + o * .5, x, 262 + o * .5, B, 4); } T('বায়ুর চাপ', 120, 230, B, 18); T('পারদ', 520, 310, '#b7c3d4', 18); cap('বাতাস নিচে ঠেলে, তাই পারদ নলের ভেতরে 76 cm ওঠে'); return [300, 300 - h];
};
S.strain = t => {
  const u = es(pp(cy(t, 5))), e = u * 110, w = 64 - u * 12; Q(60, 90, 18, 200, W, 'rgba(246,241,228,.2)', 2); Q(78, 120, 260, 50, D, 0, 2, 1.5); T('L₀', 208, 100, W, 18); Q(78, 205 + (64 - w) / 2, 260 + e, w, P, 'rgba(255,157,184,.3)', 4); A(345 + e, 237, 415 + e, 237, Y, 5); T('F', 432 + e, 237, Y, 20); L(338, 175, 338, 300, D, 2, [5, 6]); if (e > 6) { L(338, 295, 338 + e, 295, G, 3); T('ΔL', 338 + e / 2, 318, G, 19); } T('বিকৃতি = \\f{ΔL}{L₀}', 510, 92, G, 19); T('পীড়ন = \\f{F}{A}', 510, 152, Y, 19); cap('বল সরালে আগের দৈর্ঘ্যে ফেরে: স্থিতিস্থাপকতা'); return [338 + e, 237];
};
S.hooke = t => {
  ax(120, 320, 420, 275, 'বিকৃতি', ''); T('পীড়ন', 130, 30, W, 17, 'left'); const f = u => u < .55 ? u * 330 : 181.5 + 62 * (1 - Math.exp(-(u - .55) * 5)), X = u => 120 + u * 400; fn(x => 320 - f((x - 120) / 400), 120, X(.55), P, 4); fn(x => 320 - f((x - 120) / 400), X(.55), 520, O, 4); Dt(X(.55), 320 - 181.5, 8, R); T('E', X(.55) - 4, 115, R, 21); L(X(.55), 138, X(.55), 320, D, 2, [5, 6]); const u = pp(cy(t, 8)); ball(X(u), 320 - f(u), 11, Y); T('এখানে সমানুপাতিক', 225, 339, P, 16); T('সীমা পার', 440, 339, O, 16); cap(u < .55 ? 'ঢাল স্থির ⇒ \\f{পীড়ন}{বিকৃতি} = ধ্রুবক' : 'সীমা পেরিয়ে গেছে, আর পুরো ফিরবে না', u < .55 ? G : O); return [X(u), 320 - f(u)];
};

/* ৬ তাপ */
const rnd = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };
const gas = (x, y, w, h, n, sp, t, col) => { for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, v = sp * (.6 + rnd(i + 50) * .8), tri = (q, m) => { q = ((q % (2 * m)) + 2 * m) % (2 * m); return q > m ? 2 * m - q : q; }; const X = x + 8 + tri(rnd(i + 9) * w + Math.cos(a) * v * t, w - 16), Z = y + 8 + tri(rnd(i + 23) * h + Math.sin(a) * v * t, h - 16); Dt(X, Z, 6.5, col); } };
S.heat = (t, p) => {
  const T0 = p.v, q = T0 / 100, col = 'rgb(' + [Math.round(110 + q * 145), Math.round(180 - q * 70), Math.round(240 - q * 150)] + ')'; p.ph = (p.ph || 0) + Math.min(.05, t - (p.pt || t)) * (.35 + q * 1.5); p.pt = t; Q(70, 60, 330, 270, W, 'rgba(246,241,228,.05)', 8); gas(70, 60, 330, 270, 26, 110, p.ph + 3, col); Q(488, 60, 34, 210, W, 0, 17); Dt(505, 285, 28, R); Q(495, 262 - q * 190, 20, 20 + q * 190, 0, R, 8); T(Math.round(T0) + ' °C', 505, 335, W, 20); T('অণু', 235, 36, col, 18); cap(q < .3 ? 'ঠান্ডা: অণুগুলো ধীরে ছোটে' : q < .7 ? 'গড় গতিশক্তি বাড়ছে, মানে তাপমাত্রা বাড়ছে' : 'গরম: অণুগুলো খুব জোরে ছুটছে!'); return [235, 190];
};
S.calorie = t => {
  const u = Math.min(1, cy(t, 5) * 1.3); Q(220, 110, 150, 150, W, 0, 6); L(222, 110, 368, 110, '#12233B', 6); Q(222, 160, 146, 98, 0, 'rgba(124,203,242,.4)', 4); fn(x => 160 + Math.sin(x * .09 + t * 3) * 2, 222, 368, B, 3); T('1 g পানি', 295, 212, W, 18); for (let i = 0; i < 3; i++) { const x = 265 + i * 30, h = 34 + Math.sin(t * 9 + i * 2) * 8; PL([[x - 10, 325], [x - 8, 325 - h * .5], [x, 325 - h], [x + 8, 325 - h * .5], [x + 10, 325]], O, 2, 'rgba(255,178,122,.5)'); } Q(450, 70, 24, 190, W, 0, 12); Dt(462, 272, 20, R); Q(457, 160 - u * 40, 10, 115 + u * 40, 0, R, 4); L(480, 160, 496, 160, W, 2); T('30 °C', 530, 160, W, 18); L(480, 120, 496, 120, Y, 2); T('31 °C', 530, 120, Y, 18); T(n2(u * 4.2) + ' J', 110, 180, G, 30); T('তাপ দেওয়া হলো', 110, 215, W, 16); cap('1 g পানি 1 °C বাড়াতে 4.2 J = 1 ক্যালরি'); return [295, 210];
};
S.thermo = (t, p) => {
  const u = es(pp(cy(t, 7))); if (p.k === 0) { Q(298, 40, 44, 230, W, 'rgba(246,241,228,.06)', 22); Dt(320, 290, 36, R); Q(310, 250 - u * 185, 20, 40 + u * 185, 0, R, 8); for (let i = 0; i <= 10; i++) { L(344, 250 - i * 18.5, 344 + (i % 5 ? 10 : 18), 250 - i * 18.5, W, 2); if (i % 5 === 0) T(i * 10, 388, 250 - i * 18.5, W, 18); } for (let i = 0; i < 9; i++) Dt(305 + (i % 3) * 15 + Math.sin(t * (4 + u * 14) + i) * (1 + u * 3), 278 + Math.floor(i / 3) * 12, 4, '#fff8'); T('পারদ প্রসারিত হয়', 160, 150, R, 20); T('তাই ওপরে ওঠে', 160, 180, W, 18); cap('তাপমাত্রিক ধর্ম: পারদের প্রসারণ'); return [320, 250 - u * 185]; }
  PL([[150, 230], [280, 120], [470, 120]], O, 5); PL([[150, 230], [280, 300], [470, 300]], B, 5); T('লোহা', 330, 98, O, 18); T('তামা', 330, 326, B, 18); Dt(150, 230, 12 + u * 4, R); for (let i = 0; i < 3; i++) { const h = (30 + Math.sin(t * 9 + i * 2) * 7) * (.4 + u); PL([[122 + i * 20, 320], [130 + i * 20, 320 - h], [138 + i * 20, 320]], O, 2, 'rgba(255,178,122,.5)'); } C(520, 210, 60, W, 3); L(470, 120, 500, 154, O, 4); L(470, 300, 500, 266, B, 4); const a = -2.4 + u * 1.7; A(520, 225, 520 + Math.cos(a) * 46, 225 + Math.sin(a) * 46, Y, 3); T('mV', 520, 248, Y, 17); T('গরম সংযোগ', 130, 185, R, 17); cap('সংযোগ গরম হলে দুই ধাতুতে ভোল্টেজ (EMF) তৈরি হয়'); return [150, 230];
};
S.triple = t => {
  ax(110, 320, 450, 285, 'তাপমাত্রা', ''); T('চাপ', 120, 24, W, 17, 'left'); const O1 = [290, 230]; PL([[130, 305], [200, 280], O1], W, 3); PL([O1, [400, 180], [520, 70]], W, 3); PL([O1, [276, 60]], W, 3); T('বরফ', 190, 150, '#cfeefc', 24); T('পানি', 365, 100, B, 24); T('বাষ্প', 440, 270, P, 24); C(O1[0], O1[1], 14 + Math.sin(t * 3) * 5, Y, 3); Dt(O1[0], O1[1], 8, Y); T('ত্রৈধবিন্দু', 225, 215, Y, 17); for (let i = 0; i < 3; i++) { const a = t + i * 2.09; Dt(O1[0] + Math.cos(a) * 30, O1[1] + Math.sin(a) * 30, 6, ['#cfeefc', B, P][i]); } cap('0.01 °C (273.16 K) ও 0.006 atm: তিন অবস্থা একসাথে'); return O1;
};
S.scales = (t, p) => {
  const v = p.v, q = v / 100; [[130, v, '°C', P, 0, 100], [320, v * 1.8 + 32, '°F', Y, 32, 212], [510, v + 273, 'K', B, 273, 373]].forEach(a => { const x = a[0]; Q(x - 15, 50, 30, 230, W, 0, 15); Dt(x, 290, 25, a[3]); Q(x - 8, 252 - q * 180, 16, 30 + q * 180, 0, a[3], 6); L(x + 18, 252, x + 32, 252, W, 2); T(a[4], x + 54, 252, W, 17); L(x + 18, 72, x + 32, 72, W, 2); T(a[5], x + 54, 72, W, 17); T(n2(a[1], 1) + ' ' + a[2], x, 336, a[3], 22); }); L(60, 252 - q * 180, 570, 252 - q * 180, 'rgba(255,255,255,' + (.35 + .15 * Math.sin(t * 3)) + ')', 1.5, [6, 6]); cap('একই তাপমাত্রা, তিন রকম সংখ্যা'); return [130, 252 - q * 180];
};
S.expand = (t, p) => {
  const u = es(pp(cy(t, 5))); if (p.k === 0) { Q(120, 100, 300, 34, D, 0, 3, 1.5); T('L₁', 270, 80, W, 19); const e = u * 70; Q(120, 180, 300 + e, 34, P, 'rgba(255,' + Math.round(157 - u * 60) + ',150,.5)', 3); L(420, 90, 420, 250, D, 2, [5, 6]); if (e > 5) { L(420, 240, 420 + e, 240, Y, 3); T('ΔL', 420 + e / 2, 262, Y, 18); } for (let i = 0; i < 8; i++) { const h = 20 + Math.sin(t * 9 + i * 2) * 6; PL([[140 + i * 36, 322], [150 + i * 36, 322 - h * (.5 + u)], [160 + i * 36, 322]], O, 2, 'rgba(255,178,122,.45)'); } cap('α = \\f{ΔL}{L₁ΔT}'); return [420 + e, 197]; }
  const s = 150 + u * 40, m = p.k === 2, x = 250, y = 260; Q(x - 75, y - 150, 150, 150, D, 0, 0, 1.5); const x0 = x - 75, y0 = y; PL([[x0, y0], [x0 + s, y0], [x0 + s, y0 - s], [x0, y0 - s]], P, 3, 'rgba(255,157,184,.35)', 1); if (m) { const d = s * .35; PL([[x0, y0 - s], [x0 + d, y0 - s - d * .7], [x0 + s + d, y0 - s - d * .7], [x0 + s, y0 - s]], P, 3, 'rgba(255,157,184,.2)', 1); PL([[x0 + s, y0 - s], [x0 + s + d, y0 - s - d * .7], [x0 + s + d, y0 - d * .7], [x0 + s, y0]], P, 3, 'rgba(255,157,184,.15)', 1); } A(x0 + s, y0 + 20, x0 + s + 40, y0 + 20, Y); A(x0 - 20, y0 - s, x0 - 20, y0 - s - 34, Y); T(m ? 'γ = 3α' : 'β = 2α', 500, 160, Y, 30); T(m ? 'তিন দিকে বাড়ে' : 'দুই দিকে বাড়ে', 500, 205, W, 18); cap(m ? 'γ = \\f{ΔV}{V₁ΔT}' : 'β = \\f{ΔA}{A₁ΔT}'); return [x0 + s, y0 - s];
};
S.liqexp = t => {
  const u = cy(t, 8), g = u < .25 ? es(u / .25) : 1, l = u < .25 ? 0 : es(Math.min(1, (u - .25) / .45)), a = 190, yB = a + 34, y = a + g * 34 - l * (34 + 80), r = 62 + g * 5; C(260, 290, r, W, 3); Dt(260, 290, r - 4, 'rgba(255,157,184,.5)'); Q(246, 50, 28, 190, W, '#12233B', 3); Q(249, y, 22, 246 - y, 0, '#c98098', 2); [['C', a - 80, G], ['A', a, W], ['B', yB, Y]].forEach(q => { L(280, q[1], 330, q[1], q[2], 2, [5, 5]); T(q[0], 345, q[1], q[2], 20); }); L(400, a, 400, yB, Y, 4); T('AB: পাত্র', 480, a + 17, Y, 18); L(380, a - 80, 380, a, B, 4); T('AC: আপাত', 480, a - 45, B, 18); L(570, a - 80, 570, yB, P, 4); T('BC: প্রকৃত', 555, 250, P, 18); for (let i = 0; i < 3; i++) { const h = 22 + Math.sin(t * 9 + i * 2) * 6; PL([[66 + i * 20, 340], [76 + i * 20, 340 - h], [86 + i * 20, 340]], O, 2, 'rgba(255,178,122,.5)'); } T('তাপ →', 100, 290, O, 17); cap(u < .25 ? 'আগে পাত্র বাড়ে, তাই তল A থেকে B-তে নামে' : 'এবার তরল বাড়ে, তল উঠে যায় C-তে'); return [260, y];
};
S.gas = (t, p) => {
  const T0 = p.v, h = T0 / 600 * 220, y = 320 - h; p.ph = (p.ph || 0) + Math.min(.05, t - (p.pt || t)) * Math.sqrt(T0 / 300); p.pt = t; L(140, 60, 140, 322, W, 4); L(340, 60, 340, 322, W, 4); L(140, 322, 340, 322, W, 4); gas(142, y, 196, h, 18, 110, p.ph + 3, T0 > 400 ? O : B); Q(143, y - 18, 194, 18, Y, '#5b5330', 2); bk(240, y - 40, 60, 40, '', P); T('P স্থির', 240, y - 40, W, 14); T('T = ' + Math.round(T0) + ' K', 490, 120, Y, 24); T('V = ' + n2(T0 / 300 * 24.9, 1) + ' L', 490, 165, G, 24); T('\\f{V}{T} = স্থির', 490, 210, W, 20); T('(n = 1 mol, P = 100 kPa)', 490, 245, D, 15); cap('তাপমাত্রা দ্বিগুণ (K-এ) হলে আয়তনও দ্বিগুণ'); return [240, y];
};
})();
