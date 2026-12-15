/* ছোট্ট সঙ্গী: একই চরিত্রের তিন রূপ, পরিস্থিতি বুঝে বদলায়।
   go = হাঁটা, ওড়া, রাগ | joy = খুশিতে লাফ | sit = বসে থাকা, ঝিমানো
   প্রতিটা ছবি কয়েকটা স্তরে কাটা, প্রতি স্তর একটা জাল; হাড় ঘোরালে জালটা বাঁকে। */
(function () {
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sin = Math.sin, abs = Math.abs, TAU = 6.2832, N = 512;
  const DPR = () => Math.min(2, devicePixelRatio || 1);
  /* cx = মাঝখান, H = পর্দায় উচ্চতার ভাগ */
  const FIG = { go: { cx: 430, H: 1 }, joy: { cx: 540, H: .95 }, sit: { cx: 470, H: .88 } };
  const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });

  /* ---------- মুখের ভাব: ছবির ওপর একবার এঁকে রাখা ---------- */
  const skin = (c, x, y, rx, ry, col) => { c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, .72, 0, 0, 1); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); };
  const lid = (c, x, y, r, up, w, col) => { c.beginPath(); c.moveTo(x - r, y); c.quadraticCurveTo(x, y + (up ? -r * 1.25 : r * .85), x + r, y); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const dot = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const EYE = { go: [[292, 253], [380, 253]], joy: [[402, 572], [622, 568]], sit: [[383, 147], [436, 148]] }, INK = { go: '#141216', joy: '#33161F', sit: '#4A1F22' };
  const FACE = {
    go: {
      blink(c) { for (const [x, y] of EYE.go) { skin(c, x, y, 27, 27, '#FFF4EF'); lid(c, x, y + 2, 17, false, 7, INK.go); } },
      happy(c) { for (const [x, y] of EYE.go) { skin(c, x, y - 12, 34, 40, '#FFF4EF'); lid(c, x, y + 8, 18, true, 8, INK.go); } },
      wow(c) { for (const [x, y] of EYE.go) { skin(c, x, y - 12, 34, 40, '#FFF4EF'); dot(c, x, y, 22, INK.go); dot(c, x, y, 17, '#fff'); dot(c, x, y, 7, INK.go); lid(c, x, y - 34, 13, true, 4, INK.go); } }
    },
    joy: {
      blink(c) { for (const [x, y] of EYE.joy) { skin(c, x, y, 82, 74, '#FBD9C8'); lid(c, x, y + 12, 56, false, 13, INK.joy); } },
      happy(c) { for (const [x, y] of EYE.joy) { skin(c, x, y, 82, 74, '#FBD9C8'); lid(c, x, y + 26, 54, true, 14, INK.joy); skin(c, x, y + 58, 48, 18, '#F59A94'); } }
    },
    sit: {
      blink(c) { for (const [x, y] of EYE.sit) { skin(c, x, y, 12, 12, '#FCF1DF'); lid(c, x, y, 9, false, 4, INK.sit); } },
      happy(c) { for (const [x, y] of EYE.sit) { skin(c, x, y, 12, 12, '#FCF1DF'); lid(c, x, y + 4, 9, true, 4, INK.sit); } },
      wow(c) { for (const [x, y] of EYE.sit) { skin(c, x, y, 12, 12, '#FCF1DF'); dot(c, x, y, 10, INK.sit); dot(c, x - 3, y - 4, 3.4, '#fff'); } }
    }
  };

  /* ---------- স্তর তৈরি ---------- */
  let gl, gc, loc; const R = {};
  const ready = Promise.all(Object.keys(CHIBI).map(async k => {
    const C = CHIBI[k], G = C.G, n = (G + 1) * (G + 1);
    R[k] = Object.assign({ k: C.h, foot: C.foot }, FIG[k], {
      L: await Promise.all(C.L.map(async l => {
        const im = await load(l.src), tex = {}, bake = f => { const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, N, N); if (f) { x.setTransform(N / l.w, 0, 0, N / l.h, C.pad * N / l.w, C.pad * N / l.h); f(x); } return c; };
        tex.base = bake(); if (l.b.some(b => b[0] === 'face')) for (const f in FACE[k]) tex[f] = bake(FACE[k][f]);
        const A = tex.base.getContext('2d').getImageData(0, 0, N, N).data, idx = [], P = new Float32Array(n * 2), U = new Float32Array(n * 2);
        for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const q = j * (G + 1) + i; P[q * 2] = i / G * l.w - C.pad; P[q * 2 + 1] = j / G * l.h - C.pad; U[q * 2] = i / G; U[q * 2 + 1] = j / G; }
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { let on = false; for (let y = j * N / G | 0; y < (j + 1) * N / G && !on; y += 3) for (let x = i * N / G | 0; x < (i + 1) * N / G; x += 3) if (A[(y * N + x) * 4 + 3] > 2) { on = true; break; } if (on) { const a = j * (G + 1) + i, b = a + 1, c = a + G + 1; idx.push(a, b, c, b, c + 1, c); } }
        return { w: l.w, h: l.h, pad: C.pad, tex, P, U, O: new Float32Array(n * 2), I: new Uint16Array(idx), n, gt: {}, b: l.b.map(b => { const s = atob(b[3]), W = new Float32Array(n); for (let i = 0; i < n; i++) W[i] = s.charCodeAt(i) / 255; return { n: b[0], x: b[1], y: b[2], W }; }) };
      }))
    });
  })).then(() => {
    gc = document.createElement('canvas'); gl = gc.getContext('webgl', { antialias: true }); if (!gl) return;
    gc.addEventListener('webglcontextlost', () => { gl = null; });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a,b;uniform vec2 S;varying vec2 u;void main(){u=b;gl_Position=vec4(a.x/S.x*2.-1.,1.-a.y/S.y*2.,0.,1.);}'));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 u;uniform sampler2D I;void main(){gl_FragColor=texture2D(I,u,-.6);}')); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { gl = null; return; }
    gl.useProgram(p); loc = { a: gl.getAttribLocation(p, 'a'), b: gl.getAttribLocation(p, 'b'), S: gl.getUniformLocation(p, 'S') }; gl.enableVertexAttribArray(loc.a); gl.enableVertexAttribArray(loc.b); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const k in R) for (const l of R[k].L) {
      l.bo = gl.createBuffer(); l.bu = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, l.bu); gl.bufferData(gl.ARRAY_BUFFER, l.U, gl.STATIC_DRAW); l.bi = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, l.bi); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, l.I, gl.STATIC_DRAW);
      for (const f in l.tex) { const x = l.gt[f] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l.tex[f]); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    }
  });

  class Chibi {
    constructor(cv, h) { Object.assign(this, { cv, c: cv.getContext('2d'), t: 2, ph: 0, walk: 0, walkTo: 0, fly: 0, flyTo: 0, vx: 0, dir: 1, d: -1, look: 0, lk: 0, hop: 0, hv: 0, sq: 0, sv: 0, mood: 'smile', mt: 0, bl: 2, fig: 'go', next: null, tr: 1, hold: 0, still: 0, sp: {}, fxs: [], foot2: 0, act: 0, bird: 9, wow: 0 }); this.size(h); }
    size(h) { if (h === this.H) return; this.H = h; this.w = Math.ceil(h * 2); this.h = Math.ceil(h * 2.1); this.foot = Math.ceil(h * .3); const d = DPR(); this.cv.width = this.w * d; this.cv.height = this.h * d; this.cv.style.width = this.w + 'px'; this.cv.style.height = this.h + 'px'; }
    feel(m, s = 1.5) { if (m === 'wow' && this.mt > 0 && this.mood !== 'smile') { return; } if (m === 'wow' && this.mood !== 'wow') this.wow = .7; this.mood = m; this.mt = s; if (m !== 'smile') this.still = Math.min(this.still, 3); }
    jump(v = 1) { if (!this.hop && !this.hv) { this.hv = 3.1 * v; this.sv -= 3; } }
    /* স্প্রিং: জামা, চুল আর বিনুনি নিজে থেকে পিছিয়ে দোলে */
    spring(n, to, k = 90, c = 9, dt) { const s = this.sp[n] || (this.sp[n] = { a: to, v: 0 }); s.v += ((to - s.a) * k - s.v * c) * dt; s.a += s.v * dt; return s.a; }
    puff(n, kind, x, y, v) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random() * .6); this.fxs.push({ kind, x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q * .8 - v * .25, r: Math.random() * TAU, s: .6 + Math.random() * .7, u: 0, i }); } if (this.fxs.length > 70) this.fxs.splice(0, this.fxs.length - 70); }

    choose(dt) {
      const moving = this.flyTo > .5 || this.walkTo > .1; this.still = moving ? 0 : this.still + dt; this.hold += dt;
      const want = this.mood === 'happy' ? 'joy' : this.mood === 'angry' || moving ? 'go' : this.still > .7 ? 'sit' : this.fig === 'joy' ? 'joy' : this.fig;
      if (want !== this.fig && this.tr >= 1 && this.hold > (want === 'joy' ? .25 : .7)) { this.next = want; this.tr = 0; }
      if (this.tr < 1) { this.tr = Math.min(1, this.tr + dt / .36); if (this.next && this.tr > .36) { this.fig = this.next; this.next = null; this.hold = 0; this.sp = {}; this.sv += 4; this.puff(9, 'petal', 0, -this.H * .42, this.H * 1.5); this.puff(5, 'puff', 0, -this.H * .3, this.H * .8); if (this.fig === 'joy') this.bird = .5; } }
    }

    /* প্রতিটা রূপের ভঙ্গি: হাড়ের নাম → [ঘূর্ণন, x, y] */
    pose(dt) {
      const t = this.t, w = this.walk, f = this.fly, ph = this.ph, S = (n, to, k, c) => this.spring(n, to, k, c, dt), wind = cl(this.vx * this.d / 520, -.75, .75), up = this.hv * .12, lx = this.lk * this.dir * this.d, B = {}, o = { R: 0, y: 0, sx: 1, sy: 1 };
      if (this.fig === 'go') {
        const mad = this.mood === 'angry', st = mad ? sin(t * 17) : 0, flap = sin(t * 15) * .2 * f, sw = sin(ph) * w;
        o.R = cl(this.vx / 2600, -.2, .2) * (f + w * .5) + sw * .075 + st * .05; o.y = abs(sin(ph)) * .075 * w + f * (.05 + sin(t * 5) * .025) + abs(st) * .035;
        const pr = abs(sin(ph)); o.sy = 1 + w * (pr - .5) * .07; o.sx = 1 - w * (pr - .5) * .06;
        B.slL = [S('slL', sw * .3 + f * .42 + flap + st * .35 + up + sin(t * 1.8) * .05, 160, 15)]; B.slR = [S('slR', sw * .3 - f * .42 - flap + st * .35 - up - sin(t * 1.8 + .6) * .05, 160, 15)];
        B.train = [S('train', sw * .07 - f * .14 - up * .5 + sin(t * 2.1) * .02 + f * sin(t * 9) * .05, 70, 8)]; B.hemL = [S('hemL', sw * .12 + f * .1 + up * .4, 90, 9)];
        B.brL = [S('brL', wind * .8 - sw * .16 - o.R * this.d + st * .2 + sin(t * 2) * .04, 62, 5)]; B.brR = [S('brR', wind * .8 - sw * .16 - o.R * this.d + st * .2 + sin(t * 2 + .9) * .04, 50, 4.6)];
        B.rib = [S('rib', sin(t * 6) * .05 + wind * .4 + sw * .12, 120, 7)]; B.face = [0, lx * 10, f * -3];
        B.head = [S('head', -o.R * this.d * .55 + lx * .05 + sin(t * 1.4) * .02 + sin(ph * 2 + .6) * .03 * w, 80, 11), 0, S('hy', -sin(ph * 2) * 5 * w - this.hv * 6, 160, 12)];
      } else if (this.fig === 'joy') {
        const q = t * 8.5, b = abs(sin(q / 2)), v = .5 + .5 * sin(q); o.y = b * .11 + f * .05; o.sy = .95 + b * .1; o.sx = 1.05 - b * .09; o.R = sin(q / 2) * .06 + cl(this.vx / 3000, -.16, .16) * f;
        B.slL = [S('slL', -.12 + v * .42 + up, 190, 13)]; B.slR = [S('slR', .12 - v * .42 - up, 190, 13)];
        B.head = [S('head', sin(q / 2 - .5) * .075 + lx * .03, 100, 10), 0, S('hy', -b * 18 - this.hv * 8, 150, 11)]; B.face = [0, lx * 16, 0];
        B.brL = [S('brL', wind * .6 - sin(q / 2 - 1) * .13 + .04, 60, 5)]; B.brR = [S('brR', wind * .6 - sin(q / 2 - 1.2) * .13 - .04, 60, 5)]; B.rib = [S('rib', sin(q) * .14, 150, 7)];
        const u = this.bird -= dt; if (u < -2.6) this.bird = 2.2 + Math.random() * 2; const z = u < 0 ? cl(-u / 2.6, 0, 1) : 0, a = z * TAU; B.bird = [z ? sin(t * 9) * .15 : sin(q + 1) * .06, sin(a) * 330, z ? -sin(z * Math.PI) * 190 + sin(a * 2) * 40 : -Math.max(0, sin(q)) * 16]; this.bz = z;
      } else {
        const dz = this.still > 7, br = sin(t * (dz ? 1.5 : 2.2)); this.doze += ((dz ? 1 : 0) - this.doze) * Math.min(1, dt * 2) || 0; const z = this.doze, nod = z * (.1 + .05 * sin(t * 1.5)) , kick = (sin(t * .8) > .2 ? 1 : .2) * (1 - z);
        o.sy = 1 + br * .014; o.sx = 1 - br * .008; o.R = sin(t * 1.1) * .012;
        B.feet = [S('feet', sin(t * 6.5) * .07 * kick, 140, 12), 0, 0]; B.tail = [S('tail', sin(t * 1.5) * .05 + wind * .4, 50, 6)];
        B.head = [S('head', -nod + lx * .05 + sin(t * .9) * .045 * (1 - z), 60, 9), 0, S('hy', z * 5 - br * 2, 80, 10)]; B.face = [0, lx * 6 * (1 - z), 0];
      }
      return [B, o];
    }
    face() {
      const m = this.mood, k = this.fig; if (m === 'wow' && k !== 'joy') return 'wow'; if (k === 'joy') return m === 'happy' && sin(this.t * 2.2) > -.35 ? 'happy' : this.bl < 0 ? 'blink' : 'base';
      if (k === 'sit' && this.doze > .4) return 'blink'; if (k === 'sit' && this.bl < -2) return 'happy'; return this.bl < 0 ? 'blink' : 'base';
    }

    frame(dt) {
      if (!R[this.fig]) return; dt = Math.min(dt, .05); const e = k => Math.min(1, dt * k), H = this.H; this.t += dt; if (this.doze == null) this.doze = 0;
      this.walk += (this.walkTo - this.walk) * e(9); this.fly += (this.flyTo - this.fly) * e(8); this.lk += (this.look - this.lk) * e(7); this.ph += dt * 10.5 * (this.walk > .04 ? 1 : 0); this.wow -= dt;
      if (this.mt > 0 && (this.mt -= dt) <= 0) this.mood = 'smile'; this.bl -= dt; if (this.bl < -.13) this.bl = 1.5 + Math.random() * 3;
      if (this.hv || this.hop) { this.hop += this.hv * dt; this.hv -= dt * 13; if (this.hop <= 0) { this.hop = 0; this.hv = 0; this.sv -= 5; if (this.fly < .4) this.puff(5, 'dust', 0, 0, H * .7); } }
      this.sv += (-this.sq * 260 - this.sv * 13) * dt; this.sq = cl(this.sq + this.sv * dt, -.3, .3); this.choose(dt); if (this.fig !== 'sit') this.doze = 0;
      const F = R[this.fig], face = this.fig === 'joy' ? 1 : this.dir > 0 ? -1 : 1; this.d += (face - this.d) * e(13); const n = Math.floor(this.ph / Math.PI); if (n !== this.foot2) { this.foot2 = n; if (this.walk > .4 && this.fly < .3) this.puff(2, 'dust', -this.dir * H * .12, 0, H * .35); }
      const [B, o] = this.pose(dt), u = this.tr, tw = u < .36 ? 1 - u / .36 * .5 : 1 + sin((u - .36) / .64 * 4.4) * .16 * (1 - u) * 2 - (u < .5 ? (.5 - u) * 3 : 0), k = H * F.H / F.k, sx = k * (abs(this.d) < .1 ? .1 * (this.d < 0 ? -1 : 1) : this.d) * o.sx * (1 - this.sq * .7) * tw, sy = k * o.sy * (1 + this.sq) * tw;
      const c = this.c, D = DPR(), gx = this.w / 2, gy = this.h - this.foot, oy = gy - (o.y + this.hop * .62) * H, cr = Math.cos(o.R), sr = sin(o.R);
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); c.setTransform(D, 0, 0, D, 0, 0);
      const air = this.fig === 'joy' ? 0 : 1 - cl(this.fly * 1.6, 0, 1); if (air > .02) { c.globalAlpha = .22 * air; c.fillStyle = '#241B33'; c.beginPath(); c.ellipse(gx, gy, H * (this.fig === 'sit' ? .5 : .36) * (1 - cl(this.hop, 0, .6)), H * .055, 0, 0, 7); c.fill(); c.globalAlpha = 1; }
      this.fx(dt, gx, gy, false); if (this.fig === 'joy') this.cloud(gx, oy, H, true);
      /* জাল বাঁকানো */
      if (gl) { if (gc.width !== this.cv.width || gc.height !== this.cv.height) { gc.width = this.cv.width; gc.height = this.cv.height; } gl.viewport(0, 0, gc.width, gc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform2f(loc.S, this.w, this.h); }
      const fc = this.face();
      for (const l of F.L) {
        if (!gl) { c.save(); c.translate(gx, oy); c.rotate(o.R); c.scale(sx, sy); c.translate(-F.cx, -F.foot); c.drawImage(l.tex[fc] || l.tex.base, -l.pad, -l.pad, l.w, l.h); c.restore(); continue; }
        const P = l.P, O = l.O, bs = l.b.map(b => { const q = B[b.n] || [0]; return [b, q[0] || 0, q[1] || 0, q[2] || 0]; });
        for (let i = 0; i < l.n; i++) {
          let x = P[i * 2], y = P[i * 2 + 1];
          for (const [b, r, dx, dy] of bs) { const W = b.W[i]; if (!W) continue; if (r) { const a = r * W, ca = Math.cos(a), sa = sin(a), X = x - b.x, Y = y - b.y; x = b.x + X * ca - Y * sa; y = b.y + X * sa + Y * ca; } x += dx * W; y += dy * W; }
          x = (x - F.cx) * sx; y = (y - F.foot) * sy; O[i * 2] = gx + x * cr - y * sr; O[i * 2 + 1] = oy + x * sr + y * cr;
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, l.bo); gl.bufferData(gl.ARRAY_BUFFER, O, gl.DYNAMIC_DRAW); gl.vertexAttribPointer(loc.a, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, l.bu); gl.vertexAttribPointer(loc.b, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, l.bi); gl.bindTexture(gl.TEXTURE_2D, l.gt[fc] || l.gt.base); gl.drawElements(gl.TRIANGLES, l.I.length, gl.UNSIGNED_SHORT, 0);
      }
      if (gl) c.drawImage(gc, 0, 0, this.w, this.h);
      if (this.fig === 'joy') { if (this.bz > 0 && this.bz < 1) { const q = B.bird, x = gx + (545 + q[1] - F.cx) * sx, y = oy + (85 + q[2] - F.foot) * sy, a = sin(this.t * 34); c.fillStyle = '#8A5A48'; c.strokeStyle = '#4B2C28'; c.lineWidth = .8; for (const m of [-1, 1]) { c.save(); c.translate(x + m * H * .025, y); c.scale(m, 1); c.rotate(-.2 - a * .7); c.beginPath(); c.ellipse(H * .05, 0, H * .055, H * .022, 0, 0, 7); c.fill(); c.stroke(); c.restore(); } } this.cloud(gx, oy, H, false); }
      this.fx(dt, gx, gy, true); this.marks(gx, oy, H);
    }
    /* খুশির রূপটা বুক পর্যন্ত আঁকা, তাই সে একটা মেঘে চড়ে থাকে */
    cloud(x, y, H, back) {
      const c = this.c, t = this.t, q = back ? [[-.36, -.06, .13], [-.12, -.1, .15], [.14, -.1, .15], [.37, -.06, .13]] : [[-.44, .01, .11], [-.27, .035, .15], [-.05, .05, .165], [.18, .045, .155], [.36, .02, .13], [.47, .0, .09]];
      const path = g => { c.beginPath(); for (const [a, b, r] of q) { const X = x + a * H, Y = y + (b + sin(t * 4 + a * 9) * .008) * H; c.moveTo(X + r * H + g, Y); c.arc(X, Y, r * H + g, 0, 7); } };
      path(1.6); c.fillStyle = '#E58FA8'; c.fill(); path(0); const g = c.createLinearGradient(0, y - H * .14, 0, y + H * .2); g.addColorStop(0, '#FFFDFD'); g.addColorStop(1, '#FFC9D6'); c.fillStyle = g; c.fill();
    }
    petal(x, y, s, r, i) { const c = this.c; c.save(); c.translate(x, y); c.rotate(r); if (i % 3 === 2) { for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * 1.5, k * .5 - .72, k * .5 - .3); c.closePath(); c.fillStyle = k % 2 ? '#F2A25C' : '#E88C9A'; c.fill(); } } else { c.fillStyle = i % 2 ? '#FF9FB0' : '#FFC1CB'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(Math.cos(k * 1.2566) * s * .62, sin(k * 1.2566) * s * .62, s * .48, 0, 7); c.fill(); } c.beginPath(); c.arc(0, 0, s * .25, 0, 7); c.fillStyle = '#FFF0C2'; c.fill(); } c.restore(); }
    fx(dt, gx, gy, front) {
      const c = this.c, H = this.H; if (front) { if (this.fig === 'joy' && Math.random() < dt * 5) this.fxs.push({ kind: 'petal', x: (Math.random() - .5) * H * 1.5, y: -H * 1.25, vx: 8, vy: H * .4, r: 0, s: .7, u: 0, i: Math.random() * 6 | 0, g: 0 }); this.fxs = this.fxs.filter(p => (p.u += dt * (p.kind === 'petal' ? .85 : 1.9)) < 1); }
      for (const p of this.fxs) { if ((p.kind === 'petal') !== front) continue; if (front || p.kind !== 'petal') { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 1 - dt * 1.8; p.vy *= 1 - dt * 1.8; if (p.kind === 'petal') { p.vy += H * .5 * dt; p.r += dt * 3; } } c.globalAlpha = (1 - p.u) * (p.kind === 'petal' ? 1 : .75); const X = gx + p.x, Y = gy + p.y; if (p.kind === 'petal') this.petal(X, Y, H * .05 * p.s, p.r, p.i); else { c.beginPath(); c.arc(X, Y, H * (p.kind === 'puff' ? .16 : .05) * p.s * (.5 + p.u), 0, 7); c.fillStyle = p.kind === 'puff' ? '#FFF3F6' : '#E9DCE6'; c.fill(); } }
      c.globalAlpha = 1;
    }
    /* মাথার ওপরের ছোট চিহ্ন: z, ! আর রাগের দাগ */
    marks(x, y, H) {
      const c = this.c, t = this.t, side = -this.dir; c.lineJoin = 'round'; c.textAlign = 'center'; const word = (s, X, Y, z, col) => { c.font = `800 ${z}px "Baloo Da 2",sans-serif`; c.lineWidth = z * .28; c.strokeStyle = '#fff'; c.strokeText(s, X, Y); c.fillStyle = col; c.fillText(s, X, Y); };
      if (this.fig === 'sit') {
        if (this.doze > .5) for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; c.globalAlpha = sin(k * Math.PI); word('z', x - side * H * (.2 + k * .25), y - H * (.82 + k * .4), H * (.13 + k * .1), '#7A6BC4'); }
        else for (let i = 0; i < 4; i++) { const k = (t * .4 + i * .27) % 1, a = i * 1.9 + Math.floor(t * .4 + i * .27) * 2.1, r = H * .06 * sin(k * Math.PI), X = x + Math.cos(a) * H * .55, Y = y - H * .62 + sin(a) * H * .34; c.globalAlpha = .95; c.fillStyle = '#FFF2C4'; c.strokeStyle = '#F0B7A0'; c.lineWidth = .7; c.beginPath(); c.moveTo(X, Y - r * 1.5); c.quadraticCurveTo(X, Y, X + r, Y); c.quadraticCurveTo(X, Y, X, Y + r * 1.5); c.quadraticCurveTo(X, Y, X - r, Y); c.quadraticCurveTo(X, Y, X, Y - r * 1.5); c.fill(); c.stroke(); }
      }
      c.globalAlpha = 1; if (this.wow > 0 && this.fig !== 'joy') word('!', x - side * H * .34, y - H * (1 + .12 * sin(Math.min(1, (.7 - this.wow) * 6) * 1.57)), H * .3, '#E0567C');
      if (this.mood === 'angry') { const X = x + side * H * .3, Y = y - H * 1.02, r = H * .085 * (1 + .2 * sin(t * 14)); c.strokeStyle = '#D93A4A'; c.lineWidth = H * .028; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; c.save(); c.translate(X, Y); c.rotate(a); c.beginPath(); c.moveTo(r * .35, -r); c.quadraticCurveTo(r * .35, -r * .35, r, -r * .35); c.stroke(); c.restore(); } }
    }
  }
  Chibi.ready = ready; Chibi.pic = (k, f, x, y, r) => { const l = R[k].L.find(l => l.tex.happy), c = document.createElement('canvas'); c.width = c.height = 160; const s = 80 / r; const g = c.getContext('2d'); g.drawImage(l.tex[f], (-l.pad - x + r) * s, (-l.pad - y + r) * s, l.w * s, l.h * s); return `url(${c.toDataURL()})`; };
  window.Chibi = Chibi;
})();
