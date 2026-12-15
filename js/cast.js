/* চিত্রের পাশের বন্ধু: দেখায়, কথা বলে, হাসে, নানা কাণ্ড করে */
(function () {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), ln = (a, b, k) => a + (b - a) * k, st = u => u * u * (3 - 2 * u);
  const DPR = () => Math.min(2, devicePixelRatio || 1);

  /* ---------- তারা: আঙুল থেকে উড়ে গিয়ে আসল জায়গাটা দেখায় ---------- */
  function star(c, x, y, a, r) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); for (let i = 0; i < 4; i++) { const p = i * Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](Math.cos(p) * r, Math.sin(p) * r); c.quadraticCurveTo(Math.cos(p + .785) * r * .16, Math.sin(p + .785) * r * .16, Math.cos(p + 1.571) * r, Math.sin(p + 1.571) * r); }
    c.closePath(); c.lineJoin = 'round'; c.lineWidth = r * .22; c.strokeStyle = 'rgba(60,20,50,.75)'; c.stroke(); c.fillStyle = '#FFE45C'; c.fill(); c.restore();
  }

  const ACTS = ['peek', 'left', 'duck', 'sleep', 'hang', 'stroll', 'nod', 'rise'];
  const MOOD = { flat: ['half', 'smile'], side: ['half', 'flat'], sleep: ['shut', 'o'], happy: ['happy', 'open'], squint: ['squint', 'open'], laugh: ['half', 'open'], wow: ['wow', 'o'] }, TALK = ['open', 'mid', 'smile', 'mid', 'open', 'smile'];
  class Buddy {
    constructor(cv, i) { Object.assign(this, { cv, c: cv.getContext('2d'), act: ACTS[i % ACTS.length], t: i * 1.7, face: null, ft: 0, out: false, pop: 0, mx: .8, talk: 0, hand: 0 }); this.side = this.act === 'left' || this.act === 'rise' ? 'l' : 'r'; }
    size(w, h) { const d = DPR(); this.W = w; this.H = h; this.cv.width = w * d; this.cv.height = h * d; }
    feel(f, s = 1.6) { this.face = f; this.ft = s; this.pop = 1; }
    say(text) { this.talk = cl(text.length * .05, .8, 2.6); }
    frame(dt) {
      this.t += dt; const t = this.t, c = this.c, d = DPR(), W = this.W, H = this.H, A = this.act; if (!W) return; if (this.ft > 0 && (this.ft -= dt) <= 0) this.face = null; this.pop = Math.max(0, this.pop - dt * 1.8); this.talk = Math.max(0, this.talk - dt);
      const s = H / Puppet.H, w = Puppet.W * s, cyc = (t / 9) % 1, bump = (a, b) => cyc < a || cyc > b ? 0 : st(Math.min(1, Math.min(cyc - a, b - cyc) / .06));
      let x = W - w, y = 0, fl = 1, vf = 1, rot = Math.sin(t * .9) * .045, f = Math.sin(t * .55) > .5 ? 'laugh' : 'flat', wind = 0;
      if (this.side === 'l') { fl = -1; x = w; }
      if (A === 'duck') { const k = bump(.5, .95); y = H * .36 * k; if (k > .5) f = 'side'; else if (cyc > .95 || cyc < .08) f = 'wow'; }
      if (A === 'rise') { y = H * .36 * (1 - st(cl(Math.sin(t * .7) * 1.6 + .5, 0, 1))); f = y > H * .2 ? 'side' : 'laugh'; }
      if (A === 'hang') { vf = -1; y = H + Math.sin(t * 1.1) * 3 - 3; rot += Math.sin(t * 1.1) * .05; wind = Math.sin(t * 1.1) * 8; f = cyc > .7 ? 'squint' : 'laugh'; }
      if (A === 'sleep') { rot = .05 + Math.sin(t * .75) * .05 - (cyc > .9 ? .12 * Math.sin((cyc - .9) * 31.4) : 0); f = cyc > .9 && cyc < .97 ? 'wow' : 'sleep'; }
      if (A === 'stroll') { const u = st(cl((Math.sin(t * .35) * 1.5 + 1) / 2, 0, 1)); x = ln(W - w * 1.3, W - w, u); wind = Math.cos(t * .35) * 12; if (u > .02 && u < .98) { y = Math.abs(Math.sin(t * 5)) * 7; rot += Math.sin(t * 5) * .04; } }
      if (A === 'nod') { rot = Math.max(0, Math.sin(t * 2.4)) * .1 - .03; f = Math.sin(t * .4) > .4 ? 'happy' : 'flat'; }
      if (this.talk > 0 && (f === 'sleep' || f === 'side')) f = 'flat'; if (this.face) f = this.face;
      const ha = f === 'happy' || f === 'squint' || f === 'laugh'; if (ha) { y += Math.abs(Math.sin(t * 8)) * H * .014; rot += Math.sin(t * 8) * .008; } y += (1 - Math.cos(this.pop * 9)) * this.pop * 4;
      /* তারা উড়লে আঙুল তুলে দেখায়, কথা বলার সময় আঙুল নাচায় */
      const to = f === 'sleep' ? .16 : this.out ? -.13 + Math.sin(t * 5) * .05 : this.talk > 0 ? Math.sin(t * 9) * .11 : Math.sin(t * 1.6) * .05; this.hand += (to - this.hand) * Math.min(1, dt * 12);
      let [eye, mouth] = MOOD[f]; if (eye === 'half' && t % 3.7 < .13) eye = 'shut'; if (this.talk > 0) mouth = TALK[(t * 9 | 0) % TALK.length];
      const br = 1 + Math.sin(t * 1.9) * .008; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H); c.save(); c.translate(x, y); c.scale(fl * s, vf * s); c.translate(0, Puppet.H + 6); c.scale(1, br); c.translate(0, -Puppet.H);
      Puppet.draw(c, { t, rot, eye, mouth, wind, hand: this.hand }); const [wx, wy] = Puppet.wrist, qx = Puppet.tip[0] - wx, qy = Puppet.tip[1] - wy, h = this.hand, tx = wx + qx * Math.cos(h) - qy * Math.sin(h), ty = wy + qx * Math.sin(h) + qy * Math.cos(h) - 34;
      if (!this.out && f !== 'sleep') star(c, tx, ty, t * 1.5, 40 + Math.sin(t * 4) * 5); this.mx = (x + tx * s * fl) / W; c.restore();
      if (f === 'sleep') { c.font = "700 20px 'Baloo Da 2',sans-serif"; c.fillStyle = '#FFE9F0'; for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1; c.globalAlpha = Math.sin(u * 3.14); c.fillText('Z', x + w * .04 - u * 18, H * .42 - u * H * .3); } c.globalAlpha = 1; }
    }
  }

  window.Cast = { Buddy, star };
})();
