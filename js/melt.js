/* রং ধুয়ে যাওয়া: অধ্যায়ের শেষে আর প্রথম আউটরোতে একটু নিচে স্ক্রল করলেই বৃষ্টি নামে, সামনের পাতাটা ভেজা রঙের মতো গলে যায়,
   আর আগে থেকে পেছনে বসানো পরের পাতাটা বেরিয়ে আসে। রং পুরোটাই সামনের পাতা থেকে নেওয়া। */
(function () {
  const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p),w=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),w.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),w.x),w.y);}
`;
  /* যে হিসাব শুধু কলামের ওপর নির্ভর করে সেটা প্রতি বিন্দুতে না করে ৫১২টা কলামে একবার হয়, তাই দুর্বল কম্পিউটারেও মসৃণ চলে */
  const COLS = 512, VS = `attribute vec2 a;varying vec2 u;varying vec3 k;uniform float asp;
` + NOISE + `void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);float x=u.x*asp/1.78;
  k=vec3(vn(vec2(x*5.,1.7))*.7+vn(vec2(x*13.,4.2))*.3,smoothstep(.6,1.,vn(vec2(x*38.,2.3)))*.16+smoothstep(.72,1.,vn(vec2(x*110.,6.7)))*.07,vn(vec2(x*4.,3.3)));gl_Position=vec4(a,0.,1.);}`;
  const FS = `precision highp float;varying vec2 u;varying vec3 k;uniform sampler2D T;uniform float m,t,asp;uniform vec3 tint;
` + NOISE + `/* এক স্তর বৃষ্টি: n ঘনত্ব, s গতি, l ফোঁটার দৈর্ঘ্য */
float rain(vec2 p,float n,float s,float l,float k){p.x+=p.y*.07;float c=floor(p.x*n),r=hash(vec2(c,k));float y=fract(p.y*.8-t*s*(.8+.4*r)+r*7.);
 float x=abs(fract(p.x*n)-.5);return smoothstep(.16,.0,x)*smoothstep(1.-l,1.,y)*step(y,.995)*step(.45,hash(vec2(c,k+3.)));}
void main(){
  float x=u.x*asp/1.78,y=u.y;
  /* f: এই কলামে রং কতদূর ধুয়ে গেছে। কোথাও তাড়াতাড়ি, কোথাও আস্তে, মাঝে মাঝে সরু ধারা। */
  float cn=k.x,g=pow(m,1.35),drip=k.y;
  float fs=-.22+g*(1.55+.9*cn),f=fs+drip*smoothstep(.05,.35,m),below=y-f;
  /* রং নিচের দিকে টেনে নামে, কিনারার কাছে বেশি */
  float wet=smoothstep(0.,.15,m),pull=(.03+.12*m)*(.6+.8*k.z)*exp(-max(y-fs,0.)*4.)*wet;
  float wob=(vn(vec2(x*26.,y*5.-m*3.))-.5)*.012*wet*exp(-max(below,0.)*5.);
  /* ছবি একবারই পড়া হয়: ধোয়া অংশে কিনারার রংটাই পাতলা ধারা হয়ে থাকে */
  vec3 c=texture2D(T,clamp(vec2(u.x+wob,max(y,f+.012)-pull),0.,1.)).rgb,raw=c;
  float a=smoothstep(-.015,.025,below);
  c*=1.-.34*exp(-abs(below)*38.)*a;
  c+=(tint*.5+.5)*.16*exp(-abs(below-.012)*90.)*a*wet;
  float run=smoothstep(.78,.97,vn(vec2(x*180.,y*1.5-m*4.)))*a*wet;
  c=mix(c,c*.72+tint*.24,run*.5);
  float st=smoothstep(.72,.97,vn(vec2(x*210.,y*.6-m*5.)))*smoothstep(f-.34,f,y)*(1.-a)*.5*smoothstep(1.,.72,m)*wet;
  vec4 o=vec4(c*a+raw*.92*st,a+st);
  float R=(rain(vec2(x,y),70.,2.1,.2,1.)*.3+rain(vec2(x,y),34.,2.8,.26,7.)*.34+rain(vec2(x,y),130.,1.6,.15,5.)*.2)*smoothstep(0.,.2,m)*smoothstep(1.,.7,m);
  gl_FragColor=o*(1.-R)+vec4((tint*.35+.65)*R,R);
}`;
  const DPR = () => { const w = innerWidth, h = innerHeight; return Math.min(devicePixelRatio || 1, 2, Math.sqrt(2.8e6 / (w * h))); };
  const now = () => performance.now(), cl = (v, a, b) => Math.max(a, Math.min(b, v)), still = {}, pics = {};
  const pic = u => { if (!pics[u]) { pics[u] = new Image(); pics[u].src = u; } return pics[u].complete && pics[u].naturalWidth ? pics[u] : null; };
  const bgUrl = s => { const q = /^url\(["']?(data:[^"')]+)/.exec(s); return q && q[1]; };

  /* এই মুহূর্তের পর্দাটা ক্যানভাসে আঁকা। safe: ফাইল থেকে সরাসরি খুললে ব্রাউজার ভিডিওর ফ্রেম পড়তে দেয় না, তখন জমানো ছবি। */
  function paint(cv, roots, safe) {
    const k = DPR(), W = document.documentElement.clientWidth, H = innerHeight, x = cv.getContext('2d', { willReadFrequently: true }); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
    x.setTransform(k, 0, 0, k, 0, 0); x.fillStyle = getComputedStyle(document.documentElement).backgroundColor; x.fillRect(0, 0, W, H);
    const seen = r => r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < H && r.right > 0 && r.left < W, shown = e => !e.checkVisibility || e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
    const fit = (im, w, h, r, pos, how) => { const s = (how === 'contain' ? Math.min : Math.max)(r.width / w, r.height / h), p = pos.split(' ').map(v => parseFloat(v) / 100); x.save(); x.beginPath(); x.rect(r.left, r.top, r.width, r.height); x.clip(); x.drawImage(im, r.left + (r.width - w * s) * p[0], r.top + (r.height - h * s) * p[1], w * s, h * s); x.restore(); };
    let ok = true;
    for (const root of roots) {
      const E = []; (function walk(e) { const r = e.getBoundingClientRect(); if (e !== root && e.matches('.card, .own') && !seen(r)) return; if (seen(r) && shown(e)) E.push(e); for (const c of e.children) walk(c); })(root); /* পর্দার বাইরের কার্ডের ভেতরে ঢোকে না */
      const vids = E.filter(e => e.tagName === 'VIDEO' || e.tagName === 'IMG' && e.parentElement.id === 'bg').sort((a, b) => (+a.style.zIndex || 0) - (+b.style.zIndex || 0));
      const box = e => {
        const r = e.getBoundingClientRect(), s = getComputedStyle(e), q = Math.min(parseFloat(s.borderTopLeftRadius) * (s.borderTopLeftRadius.endsWith('%') ? r.width / 100 : 1) || 0, r.width / 2, r.height / 2), g = /^linear-gradient\((rgba?\([^)]+\))/.exec(s.backgroundImage), u = bgUrl(s.backgroundImage);
        x.beginPath(); x.roundRect(r.left, r.top, r.width, r.height, q); x.fillStyle = s.backgroundColor; x.fill(); if (g) { x.fillStyle = g[1]; x.fill(); }
        if (u && pic(u)) { x.save(); x.clip(); fit(pic(u), pic(u).naturalWidth, pic(u).naturalHeight, r, '50% 50%'); x.restore(); }
        const b = parseFloat(s.borderBottomWidth), c = parseFloat(s.borderTopWidth); if (b) { x.fillStyle = s.borderBottomColor; x.fillRect(r.left, r.bottom - b, r.width, b); } if (c) { x.fillStyle = s.borderTopColor; x.fillRect(r.left, r.top, r.width, c); }
        if (e.tagName === 'LI') { x.fillStyle = '#B9E08F'; x.beginPath(); x.roundRect(r.left + 3, r.top + parseFloat(s.fontSize) * .62, 11, 11, [12, 1, 12, 1]); x.fill(); }
      };
      box(root);
      for (const v of vids) { const im = safe ? still[v.getAttribute('src')] : v; if (im && (im.naturalWidth || v.readyState > 1)) fit(im, im.naturalWidth || v.videoWidth, im.naturalHeight || v.videoHeight, v.getBoundingClientRect(), getComputedStyle(v).objectPosition, getComputedStyle(v).objectFit); else if (safe) ok = false; }
      for (const e of E) { if (e === root || vids.includes(e) || e.ownerSVGElement) continue; box(e); if (e.tagName === 'CANVAS' && e.width && e.height || !safe && e.tagName === 'IMG' && e.naturalWidth) { const r = e.getBoundingClientRect(); x.drawImage(e, r.left, r.top, r.width, r.height); } }
      const R = document.createRange(); let last = null, s, up, dn, size;
      x.textBaseline = 'alphabetic';
      for (const p of E) for (const n of p.childNodes) {
        if (n.nodeType !== 3 || !n.data.trim()) continue;
        if (p !== last) { last = p; s = getComputedStyle(p); size = parseFloat(s.fontSize); x.shadowBlur = 0; x.font = `${s.fontStyle} ${s.fontWeight} ${size}px ${s.fontFamily}`; const M = x.measureText('ক'); up = M.fontBoundingBoxAscent; dn = M.fontBoundingBoxDescent; x.fillStyle = s.color; const sh = /^(rgba?\([^)]+\)) (\S+)px (\S+)px (\S+)px/.exec(s.textShadow); x.shadowColor = sh ? sh[1] : 'transparent'; if (sh) { x.shadowOffsetY = sh[3] * k; x.shadowBlur = sh[4] * k; } }
        for (const w of n.data.matchAll(/\S+/g)) { R.setStart(n, w.index); R.setEnd(n, w.index + w[0].length); const r = R.getBoundingClientRect(); if (!seen(r)) continue; const z = r.height / (up + dn) || 1, b = r.top + up * z; if (Math.abs(z - 1) < .03) x.fillText(w[0], r.left, b); else { x.save(); x.translate(r.left, b); x.scale(z, z); x.fillText(w[0], 0, 0); x.restore(); } if (p.tagName === 'DT') x.fillText(' :', r.right, b); if (p.tagName === 'SUMMARY' && !w.index) x.fillText(p.parentElement.open ? '▾' : '▸', p.getBoundingClientRect().left + parseFloat(s.paddingLeft), b); }
      }
      x.shadowColor = 'transparent'; x.shadowBlur = x.shadowOffsetY = 0;
    }
    return ok;
  }

  /* বৃষ্টির শব্দ: ছাঁকা নয়েজ, আলাদা ফাইল লাগে না */
  let ac = null, white, brown;
  function wetSound() {
    try {
      if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); const n = ac.sampleRate * 4, mk = f => { const b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; d[i] = f ? (l = (l + .02 * w) / 1.02) * 3.5 : w; } return b; }; white = mk(0); brown = mk(1); }
      ac.resume(); const t = ac.currentTime + .02;
      for (const [b, ty, f, fe, at, rel, v] of [[white, 'bandpass', 3200, 1500, .15, 1.8, .3], [brown, 'lowpass', 600, 200, .2, 1.6, .3], [brown, 'bandpass', 500, 1400, .25, 1.4, .25]]) {
        const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; q.type = ty; q.Q.value = .5; q.frequency.setValueAtTime(f, t); q.frequency.exponentialRampToValueAtTime(fe, t + at + rel);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * .8, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + rel); s.connect(q).connect(g).connect(ac.destination); s.start(t, Math.random()); s.stop(t + at + rel + .1);
      }
    } catch (e) { }
  }

  window.Melt = class {
    static MS = 1400;
    /* stops(): [{ paint: [যা গলবে], from: এর পরে নামলে শুরু, to: যেখানে থামবে, next: পরের পাতা, ease: পরের পাতার যে অংশ আস্তে এসে বসে }] */
    constructor(o) {
      Object.assign(this, o); this.busy = false; this.z = 0; this.run = 0; this.quiet = this.keep = 0; this.w = innerWidth;
      const el = this.el = document.createElement('div'); el.id = 'melt'; el.setAttribute('aria-hidden', 'true'); this.snap = document.createElement('canvas'); this.cv = document.createElement('canvas'); el.append(this.snap, this.cv); document.body.append(el);
      if (location.protocol === 'file:' && window.MELT_ART) for (const k in MELT_ART) { still[k] = new Image(); still[k].src = MELT_ART[k]; }
      this.cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ready = false; this.lost = true; });
      this.cv.addEventListener('webglcontextrestored', () => { this.lost = false; this.init(); });
      this.inT = this.relT = this.wa = this.sg = this.wT = this.fc = this.wF = 0; this.hold = this.nav = null; this.veil = document.createElement('div'); this.veil.id = 'veil'; document.body.append(this.veil);
      /* Lenis: লম্বা পাতার ভেতরে মসৃণ স্ক্রল। ফোনে আঙুলের স্ক্রলও (ছেড়ে দেওয়ার পরের ধাক্কাসহ) Lenis চালায়, তাই সীমানা পার হওয়ার ফ্রেমেই ধরা পড়ে, এক পিক্সেলও আগে দেখা যায় না। অধ্যায়ের বাইরে, তালিকা আর জানালার ভেতরে ব্রাউজারের নিজের স্ক্রল */
      if (window.Lenis && !this.calm) this.lenis = new Lenis({ lerp: .085, wheelMultiplier: .9, syncTouch: true, prevent: n => !this.live() || n.matches('#toc nav, #list, dialog') });
      /* চাকা/আঙুল/কিবোর্ডের শেষ সময় রাখা হয়: স্ক্রল পুরো থামল কি না সেটা বোঝার জন্য */
      const input = e => {
        const T = now(), held = this.hold && !this.busy;
        if (e.type === 'wheel') {
          const a = Math.abs(e.deltaY), g = Math.sign(e.deltaY), at = e.timeStamp > 0 ? e.timeStamp : T, gap = at - this.wT; /* ইভেন্ট আসলে কখন ঘটেছে সেই সময়: পাতা ব্যস্ত থাকায় দেরিতে পৌঁছালেও ভুল হয় না */
          /* পাতা ব্যস্ত থাকলে ব্রাউজার কয়েকটা ইভেন্ট জুড়ে একটা বড় ইভেন্ট দেয়, সেটা নতুন ধাক্কার মতো দেখায়।
             তাই আগের স্ক্রলের পরে পাতা অন্তত ৮টা ফ্রেম স্বাভাবিক আঁকা হলে, আর জোর না কমলে, তবেই সেটা নতুন স্ক্রল। */
          const calmF = this.fc - this.wF >= 8, shrink = g === this.sg && (a < this.wa || a === this.wa && a < 50);
          const tail = g === this.sg && (!calmF || gap < 200 && shrink);
          /* নামার পরে নতুন স্ক্রল (আগের স্ক্রল থেমে গিয়েছিল) সাথে সাথেই কাজ করে, ০.৪৫ সেকেন্ডের অপেক্ষা লাগে না */
          if (held && gap >= 200 && calmF && !shrink) this.free(T);
          this.wa = a; this.sg = g; this.wT = at; this.wF = this.fc;
          /* ছেড়ে দেওয়ার ঠিক পরে রেশ এলে সেটাও আটকানো, যাতে পরের সীমানা পার না হয় */
          if (!this.busy && !this.hold && T - this.relT < 600 && tail) { this.relT = T; this.inT = T; if (e.cancelable) e.preventDefault(); return void e.stopImmediatePropagation(); }
        }
        if (e.type === 'touchstart' && held) this.free(T); /* আঙুল নতুন করে ছোঁয়া মানেই নতুন স্ক্রল */
        this.inT = T; if (e.type !== 'touchstart') this.nav = null; if ((this.busy || this.hold) && e.cancelable && e.type !== 'touchstart') e.preventDefault();
      };
      for (const t of ['wheel', 'touchmove', 'touchstart']) addEventListener(t, input, { passive: false, capture: true });
      addEventListener('keydown', e => this.key(e), true);
      addEventListener('scroll', () => { clearTimeout(this.rest); this.rest = setTimeout(() => this.rehearse(), 350); }, { passive: true });
      addEventListener('resize', () => { this.keep = now() + 400; if (innerWidth !== this.w || innerWidth > 899) { this.quiet = now() + 300; if (this.busy) this.finish(); } this.w = innerWidth; });
      const loop = T => { requestAnimationFrame(loop); this.fc++; if (this.lenis) this.lenis.raf(T); this.step(now()); }; requestAnimationFrame(loop);
    }
    /* অধ্যায় খোলার সময়ই শেডার তৈরি থাকে, যাতে শুরুতে আটকে না যায় */
    prepare() { this.stop(); document.querySelectorAll('.tb, .fx').forEach(e => e.setAttribute('data-lenis-prevent-touch', '')); this.quiet = now() + 1000; if (!this.calm && this.on) this.warm(); if (!this.calm && !this.gl) this.init(); for (const v of ['--g1', '--g2']) { const u = bgUrl(getComputedStyle(document.documentElement).getPropertyValue(v).trim()); if (u) pic(u); } }
    /* ক্যানভাসে কোনো ফন্ট প্রথমবার আঁকতে দেরি হয়; পড়ার ফাঁকে একটা একটা করে আগেই আঁকিয়ে রাখা */
    warm() {
      if (this.warmed) return; this.warmed = true; const idle = window.requestIdleCallback || (f => setTimeout(f, 60)), x = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      setTimeout(() => { const F = new Set([...document.querySelectorAll('#cname *, #home, summary, #bye, #outro button, .card h2, .card small, .blk, .blk b, .m, .m *, dt, .bn')].map(e => { const s = getComputedStyle(e); return `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; })), L = [...F].slice(0, 40); const go = () => { const f = L.pop(); if (!f) return; x.font = f; x.measureText('ক'); x.fillText('কমিশ্র Ag=2−', 0, 40); idle(go); }; idle(go); }, 1800);
    }
    init() {
      try {
        const gl = this.gl = this.gl || this.cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!gl || gl.isContextLost()) return;
        const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); }
        gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join('\n')); return; }
        gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(Array.from({ length: COLS * 2 + 2 }, (_, i) => [(i >> 1) / COLS * 2 - 1, i % 2 ? 1 : -1]).flat()), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
        this.u = {}; for (const k of ['m', 't', 'asp', 'tint']) this.u[k] = gl.getUniformLocation(p, k); this.ready = true;
        /* প্রথমবার আঁকতে সময় লাগে, তাই আগেই একবার আঁকিয়ে রাখা */
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); this.tint = [1, 1, 1]; this.draw(0);
      } catch (e) { console.warn(e); this.ready = false; }
    }
    draw(m) { const gl = this.gl, u = this.u; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.uniform1f(u.m, m); gl.uniform1f(u.t, m * 1.4 + 3); gl.uniform1f(u.asp, this.cv.width / this.cv.height); gl.uniform3f(u.tint, ...this.tint); gl.drawArrays(gl.TRIANGLE_STRIP, 0, COLS * 2 + 2); }
    max() { return document.documentElement.scrollHeight - innerHeight; }
    /* পাতা এক জায়গায় বসানো। Lenis-কেও জানানো হয়, নইলে সে পরের ফ্রেমে আগের জায়গায় টেনে নেয় */
    put(y) {
      y = Math.round(cl(y, 0, this.max())); const L = this.lenis;
      if (L) { if (y > L.limit) L.resize(); L.scrollTo(y, { immediate: true, force: true }); }
      if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: 'instant' });
    }
    /* আটকানো: চাকা আর আঙুলের স্ক্রল কিছুই করে না। স্ক্রলবার থাকলে overflow বদলানো হয় না, নইলে পাতা পাশে সরে যায় */
    lock() { if (this.lenis) this.lenis.stop(); if (innerWidth === document.documentElement.clientWidth) document.documentElement.style.overflow = 'hidden'; }
    free(T) { this.hold = null; this.relT = T; this.unlock(); }
    unlock() { document.documentElement.style.overflow = ''; if (this.lenis) { this.lenis.start(); this.lenis.reset(); } }
    /* প্রতিটা সীমানার মাপ প্রতিবার নতুন করে নেওয়া হয় (মোবাইলে অ্যাড্রেস বারে পাতার উচ্চতা বদলায়) */
    edges() { const M = this.max(); return this.stops().map(s => Object.assign(s, { to: Math.min(s.to, M), from: Math.min(s.from, M) })); }
    /* প্রতি ফ্রেমে: পাতা কোথায় আছে আর কোন দিক থেকে এসেছে (z = কোন পাতায় ছিল) দেখে ঠিক করা হয়।
       দুই পাতার মাঝের জায়গা কখনো দেখানো হয় না: নিচে নামলে রং-ধোয়া, ওপরে উঠলে আগের পুরো পাতা। */
    step(T) {
      if (!this.on || !this.live()) return;
      const h = this.hold;
      if (h) {
        const s = this.edges()[h.i]; if (!s) { this.hold = null; return this.unlock(); }
        if (Math.abs(scrollY - s[h.k]) > 1) this.put(s[h.k]);
        if (this.busy && T - this.t0 > Melt.MS + 2500) this.finish(); /* কোনো কারণে আটকে গেলেও পাতা বন্দি থাকে না */
        /* শেষ হওয়ার পরেও স্ক্রল পুরো থেমে না যাওয়া পর্যন্ত (১৫০ ms কোনো চাকা/আঙুল নেই) পাতা ধরে রাখা */
        if (!this.busy && T >= h.until && T - this.inT >= 150) { this.hold = null; this.relT = T; this.unlock(); }
        return;
      }
      if (this.nav) return; /* টপিক তালিকা থেকে যাওয়ার পথে মাঝের অ্যানিমেশন চলে না */
      const S = this.edges(), y = scrollY; let k = -1;
      for (let i = 0; i < S.length; i++) {
        const s = S[i]; if (y >= s.to - 1) { this.z = Math.max(this.z, i + 1); continue; }
        if (y > s.from + 1) k = i; else this.z = Math.min(this.z, i); break;
      }
      if (k < 0) return; const s = S[k];
      /* রিফ্রেশ বা মাপ বদলের ঠিক পরে: অ্যানিমেশন ছাড়াই কাছের পুরো পাতায় */
      if (T < this.keep) return this.put(this.z > k ? s.to : s.from); /* মাপ বদলে পাতা সরে গেলে যে পাতায় ছিল সেখানেই থাকা */
      if (T < this.quiet) { const up = y - s.from < s.to - y; this.z = up ? k : k + 1; return this.put(up ? s.from : s.to); }
      if (this.z <= k) this.start(k, s); else this.back(k, s);
    }
    /* ওপরে ফেরা: আগের পাতার পুরোটায়, ছোট একটা ফেড দিয়ে */
    back(i, s) {
      this.z = i; this.lock(); this.put(s.from); this.hold = { i, k: 'from', until: now() + 500 };
      if (!this.calm) this.veil.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' });
    }
    goto(y, instant) {
      const S = this.on && this.live() ? this.edges() : []; y = cl(y, 0, this.max());
      for (const s of S) if (y > s.from + 1 && y < s.to - 1) { y = s.from; break; }
      if (this.hold && !this.busy) { this.hold = null; this.unlock(); } if (this.busy) return;
      /* অন্য পাতায় যেতে হলে (মাঝে সীমানা পড়লে) গড়িয়ে না গিয়ে সোজা লাফ, ছোট ফেড দিয়ে; তাই অর্ধেক পাতা দেখা যায় না */
      const zone = v => S.filter(s => v >= s.to - 1).length, far = zone(y) !== zone(scrollY);
      if (far) { this.z = zone(y); if (!this.calm) this.veil.animate([{ opacity: .5 }, { opacity: 0 }], { duration: 320, easing: 'ease-out' }); }
      if (!this.lenis || instant || far) { this.nav = null; return this.put(y); }
      const id = this.nav = {}, d = cl(Math.abs(y - scrollY) / 2600, .5, 1.3), off = () => { if (this.nav === id) this.nav = null; };
      this.lenis.scrollTo(y, { duration: d, easing: t => 1 - (1 - t) ** 3, onComplete: off }); setTimeout(off, d * 1000 + 400);
    }
    /* কিবোর্ড (তীর, Page Down, Space, Home, End) Lenis দিয়েই চলে, তাই চাকার মতোই একই নিয়ম */
    key(e) {
      if (!this.live() || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return; const t = e.target, K = e.key, H = innerHeight;
      if (t.closest && t.closest('input, textarea, select, [contenteditable], dialog')) return; const btn = t.closest && t.closest('button, a, summary');
      const d = K === 'ArrowDown' ? 70 : K === 'ArrowUp' ? -70 : K === 'PageDown' ? H * .875 : K === 'PageUp' ? -H * .875 : K === ' ' && !btn ? (e.shiftKey ? -1 : 1) * H * .875 : K === 'Home' || K === 'End' ? 0 : null;
      if (d === null) return; if (this.hold && !this.busy && !e.repeat) this.free(now()); this.inT = now(); if (this.busy || this.hold) return void e.preventDefault(); if (!this.lenis || !this.on) return; e.preventDefault();
      if (K === 'Home') return this.goto(0); if (K === 'End') { const s = this.edges()[this.z]; return this.goto(s ? s.from : this.max()); }
      this.nav = null; this.lenis.scrollTo(this.lenis.targetScroll + d);
    }
    /* শেষের কাছে এসে পাঠক থামলে পর্দাটা একবার আড়ালে এঁকে রাখা: ফন্ট আর ছবি তৈরি থাকে, তাই গলা শুরুর সময় ধাক্কা লাগে না */
    rehearse() {
      if (this.calm || !this.ready || this.busy || this.hold || !this.on || !this.live()) return; const s = this.stops()[this.z]; if (!s || this.done1 === this.z || s.from - scrollY > innerHeight) return; this.done1 = this.z;
      const L = [...s.paint], idle = window.requestIdleCallback || (f => setTimeout(f, 60)), cv = document.createElement('canvas'), run = this.run, go = () => { const e = L.shift(); if (!e || this.busy || run !== this.run) return; try { paint(cv, [e], !!this.safe); } catch (x) { } idle(go); }; idle(go);
    }
    /* নিচে নামা: স্ক্রল সীমানা ছাড়ালেই শুরু। পর্দার ছবি তোলা, পরের পাতা সাথে সাথে পেছনে বসানো, তারপর সময় ধরে গলা */
    start(i, s) {
      this.busy = true; this.z = i + 1; this.nav = null; const id = ++this.run; this.t0 = now(); this.lock(); this.begin(s); let gl = false, dark = false;
      this.put(s.from); const roots = [...s.paint];
      try { if (this.safe) { dark = true; throw 0; } paint(this.snap, roots, false); dark = true; this.snap.getContext('2d').getImageData(0, 0, 1, 1); gl = true; } catch (e) { if (dark) { this.safe = true; const keep = document.createElement('canvas'); if (paint(keep, roots, true)) { this.snap.replaceWith(keep); this.snap = keep; gl = true; } } }
      gl = gl && this.ready && !this.calm;
      if (gl) try {
        const c = document.createElement('canvas'); c.width = c.height = 1; const x = c.getContext('2d'); x.drawImage(this.snap, 0, 0, 1, 1); const q = x.getImageData(0, 0, 1, 1).data, M = Math.max(q[0], q[1], q[2], 1); this.tint = [q[0] / M, q[1] / M, q[2] / M];
        this.cv.width = this.snap.width; this.cv.height = this.snap.height; this.gl.texImage2D(this.gl.TEXTURE_2D, 0, this.gl.RGBA, this.gl.RGBA, this.gl.UNSIGNED_BYTE, this.snap); this.draw(0);
      } catch (e) { console.warn(e); gl = false; }
      this.el.style.opacity = 1; this.snap.style.display = gl ? 'none' : ''; this.cv.style.display = gl ? '' : 'none'; this.el.classList.add('on');
      this.hold = { i, k: 'to', until: Infinity }; this.put(s.to); if (gl) this.sound() && wetSound();
      let m = 0, last = 0, fade = 0, n = 0, dt = 16, p = 0, low = false;
      if (!this.calm) this.eases = s.ease.map(([e, k]) => e.animate(k, { duration: Melt.MS * 1.05, easing: 'cubic-bezier(.22,.7,.25,1)', fill: 'backwards' }));
      const tick = T => {
        if (this.run !== id) return; const raw = last ? Math.min(100, T - last) : 0; last = T; n++;
        /* ছবি তোলার ধাক্কাটা সময়ের হিসাবে ধরা হয় না; এক ফ্রেম দেরি হলেও গতি হঠাৎ লাফায় না */
        if (n < 3) dt = Math.min(34, raw || 16); else dt += (raw - dt) * .35;
        /* মাঝপথে WebGL হারালে স্থির ছবিটাই আস্তে মিলিয়ে দিয়ে পরের পাতায় যাওয়া হয়; ফিরে এলে পরের বার আবার রং-ধোয়া চলে */
        if (gl && (!this.ready || this.gl.isContextLost())) { gl = false; this.snap.style.display = ''; this.cv.style.display = 'none'; }
        if (gl) {
          if (n > 2) p += dt / Melt.MS;
          /* কার্ড ধীর হলে একটু কম বিন্দুতে আঁকা */
          if (!low && n === 12 && dt > 24) { low = true; this.cv.width = this.snap.width * .68; this.cv.height = this.snap.height * .68; }
          m = p * .55 + (.5 - .5 * Math.cos(Math.PI * Math.min(1, p))) * .45; this.draw(Math.min(1, m)); if (p >= 1) return this.finish();
        } else { fade += dt / 350; this.el.style.opacity = 1 - fade; if (fade >= 1) return this.finish(); }
        requestAnimationFrame(tick);
      }; requestAnimationFrame(tick);
    }
    /* শেষ: পরের পাতা আগে থেকেই জায়গায় আছে। আরও ০.৪৫ সেকেন্ড আর স্ক্রল থামা পর্যন্ত ধরে রাখা হয় */
    finish() {
      if (!this.busy) return; this.run++; this.busy = false; this.el.classList.remove('on');
      if (this.hold) this.hold.until = now() + 450; this.done();
    }
    stop() { this.run++; this.busy = false; this.hold = this.nav = null; if (this.eases) this.eases.forEach(a => a.cancel()); this.z = 0; this.done1 = -1; this.el.classList.remove('on'); this.unlock(); }
  };
})();
