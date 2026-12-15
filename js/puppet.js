/* ছবিকে জীবন্ত করে: চুল দোলে, মাথা হেলে, শ্বাস নেয়, আঙুল নাচে, চোখ আর মুখের ভাব বদলায় */
(function () {
  const W = 702, H = 960, T = 512, INK = '#1B191F', PIV = [330, 500], HAND = [488, 560, 165], WRIST = [572, 628];
  const P = window.Puppet = { ready: null, W, H, tip: [480, 452], wrist: WRIST };
  const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = s; });
  const pen = (c, w, col = INK) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; };
  const at = (c, x, y, a, f) => { c.save(); c.translate(x, y); c.rotate(a); f(); c.restore(); };
  const two = (c, f) => { at(c, 182, 354, -.5, () => f(34, -1)); at(c, 322, 280, -.22, () => f(43, 1)); };
  /* দুই প্রান্তে সরু, মাঝে মোটা দাগ */
  const lash = (c, r, h, w) => { c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, h * 2, r, 0); c.quadraticCurveTo(0, h * 2 + w * 2 * Math.sign(h), -r, 0); c.fillStyle = INK; c.fill(); pen(c, 3); c.stroke(); };
  const EYE = {
    shut: c => two(c, r => lash(c, r, 9, 4)),
    happy: c => two(c, r => lash(c, r, -15, 4.5)),
    squint: c => two(c, (r, s) => { pen(c, 8); c.beginPath(); c.moveTo(s * r * .7, -17); c.lineTo(-s * r * .55, 0); c.lineTo(s * r * .7, 15); c.stroke(); }),
    wow: c => two(c, r => { const g = c.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#191B3A'); g.addColorStop(1, '#5C6AA8'); c.beginPath(); c.ellipse(0, 0, r * .86, 25, 0, 0, 7); c.fillStyle = '#fff'; c.fill(); c.beginPath(); c.ellipse(0, 1, r * .5, 20, 0, 0, 7); c.fillStyle = g; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-6, -8, 6, 0, 7); c.arc(7, 8, 3, 0, 7); c.fill(); pen(c, 6); c.beginPath(); c.ellipse(0, 0, r * .9, 26, 0, 3.4, 6.02); c.stroke(); pen(c, 2.5); c.beginPath(); c.ellipse(0, 0, r * .84, 25, 0, .7, 2.4); c.stroke(); })
  };
  const gap = (c, r, h) => { c.beginPath(); c.moveTo(-r, -4); c.quadraticCurveTo(0, 6, r, -4); c.bezierCurveTo(r * .9, h, -r * .9, h, -r, -4); c.closePath(); c.fillStyle = '#FBA394'; c.fill(); pen(c, 5); c.stroke(); };
  const fang = (c, x, y) => { c.beginPath(); c.moveTo(x - 8, y - 1); c.lineTo(x, y + 14); c.lineTo(x + 8, y - 2); c.closePath(); c.fillStyle = '#fff'; c.fill(); pen(c, 3.5); c.stroke(); };
  const MOUTH = {
    smile: c => at(c, 294, 400, -.36, () => { pen(c, 6); c.beginPath(); c.moveTo(-46, -8); c.quadraticCurveTo(0, 26, 46, -10); c.stroke(); fang(c, 18, 6); }),
    mid: c => at(c, 294, 398, -.36, () => { gap(c, 42, 48); fang(c, 18, 0); }),
    o: c => at(c, 298, 406, -.36, () => { c.beginPath(); c.ellipse(0, 0, 15, 19, 0, 0, 7); c.fillStyle = '#FBA394'; c.fill(); pen(c, 5); c.stroke(); }),
    flat: c => at(c, 296, 402, -.36, () => { pen(c, 6); c.beginPath(); c.moveTo(-30, 2); c.quadraticCurveTo(-14, -9, 0, 0); c.quadraticCurveTo(14, 9, 30, -2); c.stroke(); })
  };
  let base, skin, wt, made = {};
  /* চোখ আর মুখ আলাদা, তাই যেকোনো জোড়া বানানো যায়; একবার বানালে জমা থাকে */
  const look = (e, m) => {
    const k = e + '-' + m; if (made[k]) return made[k]; const c = document.createElement('canvas'); c.width = c.height = T; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.setTransform(T / W, 0, 0, T / H, 0, 0); x.drawImage(base, 0, 0, W, H);
    const wipe = (...r) => { for (const [a, b, w, h] of r) x.drawImage(skin, a, b, w, h, a, b, w, h); };
    if (EYE[e]) { wipe([130, 300, 96, 94], [258, 240, 122, 70]); EYE[e](x); } if (MOUTH[m]) { wipe([226, 335, 138, 135]); MOUTH[m](x); } return made[k] = c;
  };
  P.ready = Promise.all([load(ART.girl), load(ART.girlS), load(ART.girlW)]).then(r => { [base, skin, wt] = r; init(); });
  let gl, cv, loc, tex = new Map(), dead = false;
  function init() {
    cv = document.createElement('canvas'); cv.width = cv.height = 16; gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false }); if (!gl) { dead = true; return; }
    cv.addEventListener('webglcontextlost', () => { dead = true; });
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x,1.-a.y);gl_Position=vec4(a*2.-1.,0.,1.);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 u;uniform sampler2D I,M;uniform float t,R,N,F;const vec2 S=vec2(${W}.,${H}.),V=vec2(${PIV[0]}.,${PIV[1]}.),Q=vec2(${WRIST[0]}.,${WRIST[1]}.);
      vec2 turn(vec2 p,vec2 o,float a){p-=o;return o+vec2(p.x*cos(a)-p.y*sin(a),p.x*sin(a)+p.y*cos(a));}
      void main(){vec2 p=u*S;vec3 w=texture2D(M,u).rgb;vec2 s=turn(p,V,-R*w.g);
      float h=1.-smoothstep(.5,1.,distance(p,vec2(${HAND[0]}.,${HAND[1]}.))/${HAND[2]}.);s=mix(s,turn(p,Q,-F),h);
      s.x-=w.r*(8.*(sin(t*1.5+p.y*.012)+.45*sin(t*2.6+p.x*.016+p.y*.006))+N);s.y-=w.r*2.*sin(t*1.9+p.x*.02);s.y+=w.b*3.5*sin(t*1.9);
      vec2 e=s/S;gl_FragColor=texture2D(I,clamp(e,0.,1.))*step(0.,e.y);}`));
    gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(pr)); dead = true; return; }
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0); gl.enable(gl.SCISSOR_TEST);
    loc = {}; for (const k of 'IMtRNF') loc[k] = gl.getUniformLocation(pr, k); gl.uniform1i(loc.I, 0); gl.uniform1i(loc.M, 1);
  }
  function bind(u, src, mip) {
    gl.activeTexture(gl.TEXTURE0 + u); let x = tex.get(src); if (x) { gl.bindTexture(gl.TEXTURE_2D, x); return; }
    x = gl.createTexture(); tex.set(src, x); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  /* ctx-এর বর্তমান মাপে ছবির নিজের পিক্সেল-স্থানাঙ্কে আঁকে */
  P.draw = (ctx, o = {}) => {
    const im = look(o.eye, o.mouth); if (dead || !gl) { ctx.drawImage(im, 0, 0, W, H); return; }
    const m = ctx.getTransform(), k = Math.min(1, Math.max(.1, Math.hypot(m.a, m.b) * 1.1)), w = Math.ceil(W * k), h = Math.ceil(H * k);
    if (cv.width < w + 3 || cv.height < h + 3) { cv.width = Math.max(cv.width, w + 3); cv.height = Math.max(cv.height, h + 3); }
    gl.viewport(0, cv.height - h, w, h); gl.scissor(0, cv.height - h - 3, w + 3, h + 3); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); bind(1, wt); bind(0, im, true);
    gl.uniform1f(loc.t, o.t || 0); gl.uniform1f(loc.R, o.rot || 0); gl.uniform1f(loc.N, o.wind || 0); gl.uniform1f(loc.F, o.hand || 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    ctx.drawImage(cv, 0, 0, w, h, 0, 0, W, H);
  };
  P.face = (e, m, x, y, r) => { const c = document.createElement('canvas'); c.width = c.height = 160; const q = c.getContext('2d'); q.setTransform(80 / r, 0, 0, 80 / r, 80 - x * 80 / r, 80 - y * 80 / r); q.drawImage(look(e, m), 0, 0, W, H); return `url(${c.toDataURL()})`; };
})();
