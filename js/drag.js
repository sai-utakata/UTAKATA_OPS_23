/* আউটরোর নিচের ছবি: মেঘ ভাসে, চুল ওড়ে, চোখ পিটপিট করে, ছেলেটা দীর্ঘশ্বাস ফেলে। নিচে লেখা ফোটে। */
(function () {
  const N = 564, $ = (s, e) => e.querySelector(s), load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  window.Drag = class {
    constructor(el, calm, E) {
      el.hidden = !E.on; const own = E.image; $('#dtext', el).textContent = (E.text + ' ' + E.big).trim();
      this.el = el; this.calm = calm; this.cv = $('#dpic canvas', el); this.t = 0; this.on = false; this.run = 0; this.puffs = []; this.fx = $('#dfx', el);
      const h = $('#dtext', el); this.L = []; h.setAttribute('aria-label', h.textContent.trim());
      h.innerHTML = h.textContent.trim().split(' ').map((w, n) => `<span class="dw ${n >= E.text.trim().split(' ').filter(Boolean).length ? 'drag' : ''}" aria-hidden="true">${[...w].map(c => `<i data-c="${c}">${c}</i>`).join('')}</span>`).join(' ') + '<b aria-hidden="true"></b>';
      this.L = [...h.querySelectorAll('i')]; this.car = $('b', h); this.h = h; this.dots = [...el.querySelectorAll('.dot')]; this.bub = $('#bub', el); el.style.setProperty('--pic', `url("${own ? new URL(own, document.baseURI).href : DRAG.img}")`);
      if (el.hidden) return; if (own) { this.cv.remove(); this.fx.remove(); this.plain = true; return; }
      Promise.all([load(DRAG.img), load(DRAG.lid), load(DRAG.w)]).then(r => this.init(r)).catch(() => { });
    }
    init([im, lid, wt]) {
      const shut = document.createElement('canvas'); shut.width = shut.height = N; const x = shut.getContext('2d'); x.drawImage(im, 0, 0); x.drawImage(lid, DRAG.at[0], DRAG.at[1]);
      const gl = this.gl = this.cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: true }); if (!gl) return;
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D I,S,W;uniform float t,b,g;
        void main(){vec2 p=u*564.;vec3 w=texture2D(W,u).rgb;
        p.x-=w.r*(4.2*sin(t*1.3+p.y*.022)+2.*sin(t*2.3+p.x*.03+p.y*.01)+1.5);p.y-=w.r*1.4*sin(t*1.7+p.x*.03);
        vec2 q=p-vec2(160.,335.);float r=-w.g*(.022*sin(t*.8)-.045*g);p=vec2(160.,335.)+vec2(q.x*cos(r)-q.y*sin(r),q.x*sin(r)+q.y*cos(r));p.y-=w.g*(3.5*g+sin(t*1.6));
        vec2 f=vec2(17.,2.*sin(t*.2))*w.b;float a=fract(t*.07),c=fract(t*.07+.5),m=abs(a-.5)*2.;
        vec3 A=mix(texture2D(I,(p-f*(a-.5))/564.).rgb,texture2D(I,(p-f*(c-.5))/564.).rgb,m),B=texture2D(S,p/564.).rgb;
        gl_FragColor=vec4(mix(A,B,b*step(w.b,.01)),1.);}`));
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(p)); this.gl = null; return; }
      gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      [im, shut, wt].forEach((s, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, s); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); });
      this.u = {}; for (const k of 'ISWtbg') this.u[k] = gl.getUniformLocation(p, k); gl.uniform1i(this.u.I, 0); gl.uniform1i(this.u.S, 1); gl.uniform1i(this.u.W, 2); this.draw(0, 0);
    }
    draw(b, g) { const gl = this.gl, d = Math.min(2, devicePixelRatio || 1), n = Math.round(this.cv.clientWidth * d) || N; if (this.cv.width !== n) this.cv.width = this.cv.height = n; gl.viewport(0, 0, n, n); gl.uniform1f(this.u.t, this.t); gl.uniform1f(this.u.b, b); gl.uniform1f(this.u.g, g); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); this.cv.classList.add('ok'); }
    frame(dt) {
      if (!this.on || this.calm || this.plain) return; this.t += dt; const t = this.t, c = t % 4.3, b = c < .07 ? c / .07 : c < .15 ? 1 : c < .24 ? (.24 - c) / .09 : 0, k = t % 5.5, g = k > 2 && k < 4 ? Math.sin((k - 2) * Math.PI / 2) ** 2 : 0;
      if (this.gl) this.draw(b, g);
      /* দীর্ঘশ্বাসের ধোঁয়া */
      const f = this.fx, w = f.clientWidth; if (f.width !== w) { f.width = w; f.height = f.clientHeight; } const x = f.getContext('2d'), s = w / N; x.clearRect(0, 0, w, w);
      if (k > 2.9 && !this.hu) { this.hu = true; for (let i = 0; i < 5; i++) this.puffs.push([148 - i * 2, 331, -16 - i * 9, 5 + i * 3, -i * .11, 4 + i * 1.3]); } if (k < 1) this.hu = false;
      this.puffs = this.puffs.filter(q => (q[4] += dt / 1.5) < 1); for (const q of this.puffs) { if (q[4] < 0) continue; q[0] += q[2] * dt; q[1] += q[3] * dt; x.globalAlpha = .62 * Math.sin(Math.PI * Math.min(1, q[4] + .12)); x.beginPath(); x.arc(q[0] * s, q[1] * s, q[5] * (1 + q[4] * 1.5) * s, 0, 7); x.fillStyle = '#F4F1FA'; x.fill(); } x.globalAlpha = 1;
    }
    /* কমিকের ভাবনা: মাথা থেকে ফোঁটা ফোঁটা গোল, তারপর বড় গোলটা, তার ভেতরে লেখা টাইপ হয় */
    async play() {
      if (this.on) return; this.on = true; this.el.classList.add('in'); if (this.calm) { this.el.classList.add('say'); return; }
      const id = ++this.run, live = () => this.run === id, zz = ms => new Promise(r => setTimeout(r, ms)), drag = this.L.filter(i => i.parentNode.classList.contains('drag')); this.reset(); this.el.classList.add('in');
      const pop = (e, ms) => { e.style.opacity = 1; this.hold(e.animate([{ transform: 'scale(0)' }, { transform: 'scale(1.18,1.1)', offset: .55 }, { transform: 'scale(.95,.98)', offset: .78 }, { transform: 'none' }], { duration: ms, easing: 'ease-out' })); };
      await zz(350); for (const d of this.dots) { if (!live()) return; pop(d, 210); await zz(190); } /* আগের চেয়ে প্রায় দ্বিগুণ দ্রুত */
      if (!live()) return; pop(this.bub, 340); await zz(380); if (!live()) return; this.el.classList.add('say');
      for (const i of this.L) { if (!live()) return; i.style.opacity = 1; i.after(this.car); this.hold(i.animate([{ transform: 'translateY(-.35em) scale(1.6) rotate(-8deg)' }, { transform: 'scale(.92)', offset: .7 }, { transform: 'none' }], { duration: 150, easing: 'ease-out' })); await zz(i.nextElementSibling === this.car && !this.car.nextElementSibling ? 160 : drag.includes(i) ? 100 : 55); }
      await zz(450); this.car.style.opacity = 0;
      while (live()) {
        drag.forEach((i, n) => this.hold(i.animate([{ transform: 'none' }, { transform: `translateY(${.06 + n % 4 * .03}em) rotate(${[8, -6, 10, 20][n % 4]}deg)`, offset: .22, easing: 'ease-in-out' }, { transform: `translateY(${.08 + n % 4 * .035}em) rotate(${[10, -8, 12, 24][n % 4]}deg)`, offset: .72 }, { transform: 'translateY(-.06em)', offset: .86 }, { transform: 'none' }], { duration: 3300, delay: n * 110, easing: 'cubic-bezier(.5,0,.3,1.3)' })));
        await zz(5200);
      }
    }
    hold(a) { (this.A = (this.A || []).filter(x => x.playState !== 'finished')).push(a); return a; }
    reset() { (this.A || []).forEach(a => a.cancel()); this.A = []; [...this.dots, this.bub].forEach(d => { d.style.opacity = 0; }); this.L.forEach(i => { i.style.opacity = 0; }); this.car.style.opacity = ''; this.h.prepend(this.car); this.el.classList.remove('in', 'say'); }
    stop() { if (!this.on) return; this.on = false; this.run++; if (!this.calm) this.reset(); }
  };
})();
