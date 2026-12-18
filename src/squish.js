/* عالم الصغار — squishy engine (App.Squish).
   A toy is a picture (three faces: open / squeezed / happy) plus a baked normal map that makes it look
   soft and pillowy. WebGL lights the picture with that normal map and with "dents": every finger pushes
   a soft hollow into the surface — it darkens, catches the light on its rim and pinches the picture
   towards the finger. Foam dents rise back slowly like memory foam (and dragging leaves a trench);
   jelly ("mochi") dents spring back and the whole toy wobbles. */
(function () {
  const { rand, Sound } = App;
  const MAXD = 24, TEX = 1024, NM = 512;

  const MATS = {
    foam: {
      gloss: 0.05, pow: 12, rim: 0.03, ao: 0.22, pinch: 0.5, dmax: 0.088, r0: 0.08, press: 0.16, squash: 0.3,
      sk: 95, sc: 19, impact: 2.4, trail: true, spring: false, hs: 1,
    },
    mochi: {
      gloss: 0.62, pow: 70, rim: 0.32, ao: 0.1, pinch: 0.7, dmax: 0.062, r0: 0.085, press: 0.09, squash: 0.42,
      sk: 175, sc: 5.5, impact: 3.6, trail: false, spring: true, dk: 150, dc: 7, hs: 1.15,
    },
  };

  // ---------------------------------------------------------------- painting helpers (1024×1024)
  const rng = (a) => () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  function lin(x, x0, y0, x1, y1, stops) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }
  function rad(x, cx, cy, r, stops) {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    stops.forEach(([o, c]) => g.addColorStop(o, c));
    return g;
  }
  // soft round glow: rgb is "r,g,b"
  function blob(x, cx, cy, rx, ry, rgb, a, rot = 0) {
    x.save();
    x.translate(cx, cy);
    x.rotate(rot);
    x.scale(1, ry / rx);
    x.fillStyle = rad(x, 0, 0, rx, [[0, `rgba(${rgb},${a})`], [1, `rgba(${rgb},0)`]]);
    x.beginPath();
    x.arc(0, 0, rx, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
  function speckle(x, R, n, box, rgb, a, s0, s1) {
    for (let i = 0; i < n; i++) {
      const px = box[0] + R() * (box[2] - box[0]), py = box[1] + R() * (box[3] - box[1]), s = s0 + R() * (s1 - s0);
      x.fillStyle = `rgba(${rgb},${(a * (0.35 + R() * 0.65)).toFixed(3)})`;
      x.beginPath();
      x.ellipse(px, py, s, s * (0.55 + R() * 0.5), R() * 3.14, 0, Math.PI * 2);
      x.fill();
    }
  }
  // kawaii face. modes: open · squeeze ("><" + "o") · happy ("^^")
  function face(x, o) {
    const {
      x: cx, y: cy, s = 1, mode = 'open', ink = '#2a2257', gap = 160, mouth = 'smile', mouthY = 44, eyeWhite = false,
      cheek = '255,110,150', cheekA = 0.5, beak = '#ff9a2e',
    } = o;
    const e = gap / 2;
    x.save();
    x.translate(cx, cy);
    x.scale(s, s);
    blob(x, -e - 46, 52, 56, 34, cheek, mode === 'squeeze' ? cheekA + 0.25 : cheekA);
    blob(x, e + 46, 52, 56, 34, cheek, mode === 'squeeze' ? cheekA + 0.25 : cheekA);
    x.lineCap = 'round';
    x.lineJoin = 'round';
    const line = eyeWhite ? '#ffffff' : ink;
    for (const sg of [-1, 1]) {
      const X = sg * e;
      if (mode === 'open') {
        if (eyeWhite) {
          x.fillStyle = '#fff';
          x.beginPath(); x.ellipse(X, 0, 30, 34, 0, 0, Math.PI * 2); x.fill();
        }
        x.fillStyle = ink;
        x.beginPath(); x.ellipse(X, 2, 21, 27, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = '#fff';
        x.beginPath(); x.arc(X + 7, -9, 8.5, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.arc(X - 6, 11, 4, 0, Math.PI * 2); x.fill();
      } else if (mode === 'squeeze') {
        const d = -sg; // left eye ">" , right eye "<"
        x.strokeStyle = line;
        x.lineWidth = 12;
        x.beginPath(); x.moveTo(X - 17 * d, -17); x.lineTo(X + 14 * d, 0); x.lineTo(X - 17 * d, 17); x.stroke();
      } else {
        x.strokeStyle = line;
        x.lineWidth = 12;
        x.beginPath(); x.arc(X, 14, 21, Math.PI * 1.12, Math.PI * 1.88); x.stroke();
      }
    }
    x.strokeStyle = ink;
    x.fillStyle = ink;
    x.lineWidth = 9;
    const my = mouthY;
    if (mouth === 'beak') {
      x.fillStyle = beak;
      if (mode === 'squeeze') {
        x.beginPath(); x.moveTo(-26, my - 14); x.lineTo(26, my - 14); x.lineTo(0, my + 2); x.closePath(); x.fill();
        x.fillStyle = '#c2410c';
        x.beginPath(); x.moveTo(-18, my + 8); x.lineTo(18, my + 8); x.lineTo(0, my + 28); x.closePath(); x.fill();
      } else {
        x.beginPath(); x.moveTo(-26, my - 8); x.lineTo(26, my - 8); x.lineTo(0, my + 22); x.closePath(); x.fill();
        x.fillStyle = 'rgba(255,255,255,.45)';
        x.beginPath(); x.moveTo(-14, my - 4); x.lineTo(4, my - 4); x.lineTo(-4, my + 6); x.closePath(); x.fill();
      }
    } else if (mode === 'squeeze') {
      x.beginPath(); x.ellipse(0, my + 8, 17, 21, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ff7d9a';
      x.beginPath(); x.ellipse(0, my + 18, 10, 7, 0, 0, Math.PI * 2); x.fill();
    } else if (mouth === 'cat') {
      x.beginPath(); x.moveTo(-28, my - 2); x.quadraticCurveTo(-14, my + 18, 0, my); x.quadraticCurveTo(14, my + 18, 28, my - 2); x.stroke();
    } else if (mouth !== 'none') {
      x.beginPath(); x.moveTo(-21, my); x.quadraticCurveTo(0, my + 20, 21, my); x.stroke();
    }
    x.restore();
  }
  function inside(x, path, px, py, rule) {
    x.save();
    x.setTransform(1, 0, 0, 1, 0, 0);
    const ok = x.isPointInPath(path, px, py, rule || 'nonzero');
    x.restore();
    return ok;
  }
  const P = { rng, lin, rad, blob, speckle, face, inside };

  // ---------------------------------------------------------------- baking: picture + normal map
  function cnv(n) { const c = document.createElement('canvas'); c.width = c.height = n; return c; }
  function silhouette(item, n) {
    const c = cnv(n), x = c.getContext('2d');
    x.scale(n / TEX, n / TEX);
    x.fillStyle = '#fff';
    item.sil(x);
    return c;
  }
  function blur(a, N, r, passes) {
    const t = new Float32Array(N * N), w = 2 * r + 1;
    const cl = (i) => (i < 0 ? 0 : i >= N ? N - 1 : i);
    for (let p = 0; p < passes; p++) {
      for (let y = 0; y < N; y++) {
        const o = y * N;
        let acc = 0;
        for (let i = -r; i <= r; i++) acc += a[o + cl(i)];
        for (let x = 0; x < N; x++) { t[o + x] = acc / w; acc += a[o + cl(x + r + 1)] - a[o + cl(x - r)]; }
      }
      for (let x = 0; x < N; x++) {
        let acc = 0;
        for (let i = -r; i <= r; i++) acc += t[cl(i) * N + x];
        for (let y = 0; y < N; y++) { a[y * N + x] = acc / w; acc += t[cl(y + r + 1) * N + x] - t[cl(y - r) * N + x]; }
      }
    }
  }
  const shapes = new Map();
  function bakeShape(item) {
    if (shapes.has(item.id)) return shapes.get(item.id);
    const N = NM;
    const px = silhouette(item, N).getContext('2d').getImageData(0, 0, N, N).data;
    const m = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) m[i] = px[i * 4 + 3] / 255;
    // bounds of the toy
    let x0 = N, x1 = 0, y0 = N, y1 = 0;
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        if (m[y * N + x] > 0.5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
    }
    // height: "inflate" the silhouette. A blurred copy of the shape rises smoothly from its edge, so the
    // toy gets a soft rounded rim (small blur) and a gentle overall puff (big blur) with no creases.
    const round = item.round || 0.12, puff = item.puff != null ? item.puff : 0.06;
    const b1 = Float32Array.from(m), b2 = Float32Array.from(m);
    blur(b1, N, Math.max(2, Math.round(round * N * 0.45)), 3);
    blur(b2, N, Math.max(4, Math.round(0.16 * N)), 3);
    const H = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      if (m[i] <= 0.02) continue;
      const e1 = Math.min(1, Math.max(0, (b1[i] - 0.5) * 2)), e2 = Math.min(1, Math.max(0, (b2[i] - 0.5) * 2));
      H[i] = (round * 0.85 * (1 - Math.pow(1 - e1, 2.4)) + puff * (1 - (1 - e2) * (1 - e2))) * Math.min(1, m[i] * 1.2);
    }
    if (item.bump) {
      const b = cnv(N), bx = b.getContext('2d');
      bx.fillStyle = '#000'; bx.fillRect(0, 0, N, N);
      bx.scale(N / TEX, N / TEX);
      bx.fillStyle = '#fff'; bx.strokeStyle = '#fff';
      item.bump(bx);
      const bd = bx.getImageData(0, 0, N, N).data, bb = new Float32Array(N * N);
      for (let i = 0; i < N * N; i++) bb[i] = bd[i * 4] / 255;
      blur(bb, N, 5, 2);
      const k = item.bumpH || 0.03;
      for (let i = 0; i < N * N; i++) if (m[i] > 0.5) H[i] += bb[i] * k * Math.min(1, Math.max(0, (b1[i] - 0.5) * 2.5));
    }
    blur(H, N, 2, 2);
    let maxH = 0.0001;
    for (let i = 0; i < N * N; i++) if (H[i] > maxH) maxH = H[i];
    const nrm = new Uint8Array(N * N * 4), sh = new Uint8Array(N * N * 4);
    for (let y = 0; y < N; y++) {
      for (let x = 0; x < N; x++) {
        const i = y * N + x;
        let gx = (H[y * N + Math.min(N - 1, x + 1)] - H[y * N + Math.max(0, x - 1)]) * N * 0.5;
        let gy = (H[Math.min(N - 1, y + 1) * N + x] - H[Math.max(0, y - 1) * N + x]) * N * 0.5;
        const gl = Math.hypot(gx, gy);
        if (gl > 6) { gx *= 6 / gl; gy *= 6 / gl; }
        const inv = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        nrm[i * 4] = Math.round((-gx * inv * 0.5 + 0.5) * 255);
        nrm[i * 4 + 1] = Math.round((-gy * inv * 0.5 + 0.5) * 255);
        nrm[i * 4 + 2] = Math.round((inv * 0.5 + 0.5) * 255);
        nrm[i * 4 + 3] = Math.round((H[i] / maxH) * 255);
      }
    }
    const s = Float32Array.from(m);
    blur(s, N, 11, 3);
    for (let i = 0; i < N * N; i++) { const v = Math.round(Math.min(1, s[i]) * 255); sh[i * 4] = v; sh[i * 4 + 3] = 255; }
    const mask = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) mask[i] = m[i] > 0.5 ? 1 : 0;
    const out = {
      nrm, sh, mask,
      box: { x0: x0 / N, x1: (x1 + 1) / N, y0: y0 / N, y1: (y1 + 1) / N },
      anchor: (y1 + 1) / N,
    };
    shapes.set(item.id, out);
    return out;
  }
  const MODES = ['open', 'squeeze', 'happy'];
  let paintCanvas = null, maskCanvas = null;
  function paintFace(item, mode) {
    if (!paintCanvas) { paintCanvas = cnv(TEX); maskCanvas = cnv(TEX); }
    if (!maskCanvas._for || maskCanvas._for !== item.id) {
      const mx = maskCanvas.getContext('2d');
      mx.globalCompositeOperation = 'source-over';
      mx.clearRect(0, 0, TEX, TEX);
      mx.fillStyle = '#000';
      item.sil(mx);
      maskCanvas._for = item.id;
    }
    const x = paintCanvas.getContext('2d');
    x.save();
    x.globalCompositeOperation = 'source-over';
    x.clearRect(0, 0, TEX, TEX);
    item.paint(x, mode, rng(item.seed || 11));
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(maskCanvas, 0, 0);
    x.restore();
    return paintCanvas;
  }

  // small 2-D picture of a toy for menus and shelves
  function thumb(item, size = 160) {
    const c = cnv(size), x = c.getContext('2d');
    x.save();
    x.scale(size / TEX, size / TEX);
    item.paint(x, 'open', rng(item.seed || 11));
    x.restore();
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(silhouette(item, size), 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = rad(x, size * 0.38, size * 0.32, size * 0.5, [[0, 'rgba(255,255,255,.38)'], [1, 'rgba(255,255,255,0)']]);
    x.fillRect(0, 0, size, size);
    x.fillStyle = rad(x, size * 0.5, size * 0.5, size * 0.48, [[0.55, 'rgba(60,30,90,0)'], [1, 'rgba(60,30,90,.3)']]);
    x.fillRect(0, 0, size, size);
    return c;
  }

  // ---------------------------------------------------------------- WebGL
  const VS = `attribute vec2 aP; uniform vec2 uRes; varying vec2 vP;
void main(){ vP = vec2((aP.x*0.5+0.5)*uRes.x, (0.5-aP.y*0.5)*uRes.y); gl_Position = vec4(aP,0.0,1.0); }`;
  const FS = `precision highp float;
varying vec2 vP;
uniform vec4 uBox; uniform vec4 uSq; uniform float uOff;
uniform vec4 uD[${MAXD}]; uniform int uCount;
uniform vec4 uMat; uniform vec4 uMat2; uniform vec2 uFace;
uniform sampler2D uA; uniform sampler2D uB; uniform sampler2D uC; uniform sampler2D uN; uniform sampler2D uS;
void main(){
  vec2 m = (vP - uBox.xy) / uBox.zw;
  m.y -= uOff;
  float ay = uSq.z;
  vec2 mu;
  mu.y = ay + (m.y - ay) / uSq.y;
  mu.x = 0.5 + (m.x - 0.5 - uSq.w * (mu.y - ay)) / uSq.x;
  if (mu.x < -0.05 || mu.x > 1.05 || mu.y < -0.05 || mu.y > 1.1) { gl_FragColor = vec4(0.0); return; }
  float S3 = 0.0; vec2 G3 = vec2(0.0); vec2 off = vec2(0.0);
  for (int i = 0; i < ${MAXD}; i++) {
    if (i >= uCount) break;
    vec4 d = uD[i];
    vec2 v = mu - d.xy;
    float r2 = d.z * d.z;
    float e = exp(-dot(v, v) / r2);
    float h = d.w * e;
    float h3 = h * h * h;
    S3 += h3;
    G3 += (2.0 / r2) * h3 * v;
    off += v * (uMat2.x * d.w / d.z) * e;
  }
  float D = sign(S3) * pow(abs(S3), 1.0 / 3.0);
  vec2 G = G3 / max(D * D, 1e-7);
  float ol = length(off);
  if (ol > 0.05) off *= 0.05 / ol;
  vec2 q = mu + off;
  vec4 alb = mix(mix(texture2D(uA, q), texture2D(uB, q), uFace.x), texture2D(uC, q), uFace.y);
  float al = alb.a;
  vec3 base = alb.rgb / max(al, 0.004);
  vec4 nt = texture2D(uN, q);
  vec3 nb = nt.xyz * 2.0 - 1.0;
  vec2 gr = (-nb.xy / max(nb.z, 0.15)) * uMat2.z + G * 1.55;
  vec3 N = normalize(vec3(-gr, 1.0));
  vec3 L = normalize(vec3(-0.45, -0.62, 0.78));
  float ndl = dot(N, L);
  float wrap = clamp((ndl + 0.4) / 1.4, 0.0, 1.0);
  float dd = clamp(D / uMat2.y, 0.0, 1.0);
  vec3 lit = mix(vec3(0.5, 0.47, 0.62), vec3(1.06, 1.04, 1.0), wrap);
  vec3 col = base * lit * (1.0 - uMat.w * dd * dd);
  col = mix(col, col * col * 1.15, dd * 0.12);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(N, H), 0.0), uMat.y) * uMat.x;
  float rim = pow(1.0 - clamp(N.z, 0.0, 1.0), 2.0) * uMat.z;
  col *= 1.0 + uMat.z * (nt.a - 0.5) * 0.7;
  col = min(col + vec3(spec) + base * rim, vec3(1.0));
  float sh = texture2D(uS, mu - vec2(0.014, 0.034)).r * 0.24 * (1.0 - al) * uMat2.w;
  gl_FragColor = vec4(col * al + vec3(0.17, 0.12, 0.32) * sh, al + sh);
}`;

  function compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('squish shader:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  function program(gl) {
    const v = compile(gl, gl.VERTEX_SHADER, VS), f = compile(gl, gl.FRAGMENT_SHADER, FS);
    if (!v || !f) return null;
    const p = gl.createProgram();
    gl.attachShader(p, v); gl.attachShader(p, f);
    gl.bindAttribLocation(p, 0, 'aP');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('squish link:', gl.getProgramInfoLog(p)); return null; }
    return p;
  }

  // ---------------------------------------------------------------- sounds (soft, not squeaky)
  const Snd = {
    press(mat, s) {
      if (mat === 'mochi') {
        if (App.SFX.play('mochi', { rate: rand(0.9, 1.12), vol: 0.9 })) return;
        Sound.noise({ dur: 0.17, vol: 0.16 + s * 0.06, freq: 1000, type: 'lowpass', sweep: 240, attack: 0.01 });
        Sound.tone({ freq: 230, slide: 120, dur: 0.12, vol: 0.08 });
        return;
      }
      if (App.SFX.play('foam', { rate: rand(0.9, 1.1), vol: 0.9 })) return;
      // squeezing foam: many tiny crackles of air leaving the pores, plus a soft "fff"
      const n = 7 + Math.floor(s * 5);
      for (let i = 0; i < n; i++) {
        Sound.noise({ dur: rand(0.012, 0.03), vol: (0.07 + 0.09 * s) * (1 - i / (n + 2)), freq: rand(1500, 3200), q: 1.3, type: 'bandpass', delay: i * rand(0.01, 0.024) });
      }
      Sound.noise({ dur: 0.24, vol: 0.05 + 0.04 * s, freq: 700, type: 'lowpass', attack: 0.04 });
    },
    drag(mat) {
      if (mat === 'mochi') { Sound.noise({ dur: 0.08, vol: 0.06, freq: 700, type: 'lowpass', sweep: 300 }); return; }
      for (let i = 0; i < 3; i++) Sound.noise({ dur: rand(0.01, 0.025), vol: 0.05, freq: rand(1600, 3000), q: 1.3, delay: i * rand(0.012, 0.03) });
    },
    release(mat) {
      if (mat === 'mochi') {
        if (App.SFX.has('mochi')) return;
        Sound.tone({ freq: 175, slide: 430, dur: 0.12, vol: 0.08 });
        return;
      }
      Sound.noise({ dur: 0.7, vol: 0.026, freq: 520, type: 'lowpass', attack: 0.22 });
    },
    land(mat, v) {
      Sound.tone({ freq: mat === 'mochi' ? 150 : 95, slide: 55, dur: 0.14, vol: Math.min(0.2, 0.06 + v * 0.05) });
      Sound.noise({ dur: 0.1, vol: Math.min(0.14, 0.04 + v * 0.04), freq: 420, type: 'lowpass' });
    },
  };

  // ---------------------------------------------------------------- the engine
  function create(g, host, opts = {}) {
    const cv = document.createElement('canvas');
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block';
    host.append(cv);
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    const prog = gl && program(gl);
    if (!gl || !prog) return fallback(g, host, cv, opts);

    // geometry and textures
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);
    const U = {};
    ['uRes', 'uBox', 'uSq', 'uOff', 'uD', 'uCount', 'uMat', 'uMat2', 'uFace', 'uA', 'uB', 'uC', 'uN', 'uS'].forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
    const texs = [0, 1, 2, 3, 4].map((u) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + u);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return t;
    });
    gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uC, 2); gl.uniform1i(U.uN, 3); gl.uniform1i(U.uS, 4);
    gl.disable(gl.BLEND);

    function uploadPicture(unit, canvas) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texs[unit]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, canvas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    }
    function uploadData(unit, data) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texs[unit]);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, NM, NM, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    }

    // ---- state
    let item = null, M = MATS.foam, B = null, W = 1, Hh = 1, dpr = 1;
    const box = { x: 0, y: 0, w: 1 };
    const dents = [];
    let S = 0, Sv = 0, shear = 0, shv = 0, shT = 0, off = 0, offV = 0, falling = false;
    let faceS = 0, faceH = 0, happyUntil = 0, blinkUntil = 0, nextBlink = 0, now = 0, lastDrag = 0;
    const dentBuf = new Float32Array(MAXD * 4);

    function layout() {
      const r = host.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = Math.max(2, Math.round(r.width * dpr)); Hh = Math.max(2, Math.round(r.height * dpr));
      cv.width = W; cv.height = Hh;
      if (!B) return;
      const bw = B.box.x1 - B.box.x0, bh = B.box.y1 - B.box.y0;
      const fit = opts.fit || 0.86;
      box.w = Math.min((W * fit) / bw, (Hh * fit) / bh);
      box.x = W / 2 - box.w * (B.box.x0 + bw / 2);
      box.y = Hh * 0.53 - box.w * (B.box.y0 + bh / 2);
    }

    function setItem(it, plop = true) {
      item = it;
      M = Object.assign({}, MATS[it.mat || 'foam'], it.tune || {});
      B = bakeShape(it);
      MODES.forEach((mode, i) => uploadPicture(i, paintFace(it, mode)));
      uploadData(3, B.nrm);
      uploadData(4, B.sh);
      dents.length = 0;
      S = Sv = shear = shv = shT = 0;
      faceS = faceH = 0;
      layout();
      if (plop) { off = -(B.box.y1 + 0.15); offV = 0; falling = true; } else { off = 0; falling = false; }
    }

    // screen point → toy coordinates (undoing the squash), same maths as the shader
    function toModel(e) {
      const r = cv.getBoundingClientRect();
      const px = (e.clientX - r.left) * (W / r.width), py = (e.clientY - r.top) * (Hh / r.height);
      const mx = (px - box.x) / box.w, my = (py - box.y) / box.w - off;
      const sx = 1 + 0.14 * S, sy = 1 - 0.2 * S, ay = B.anchor;
      const y = ay + (my - ay) / sy;
      const x = 0.5 + (mx - 0.5 - shear * (y - ay)) / sx;
      return { x, y };
    }
    function hit(p, pad = 0.025) {
      const N = NM;
      for (const [dx, dy] of [[0, 0], [pad, 0], [-pad, 0], [0, pad], [0, -pad]]) {
        const ix = Math.floor((p.x + dx) * N), iy = Math.floor((p.y + dy) * N);
        if (ix >= 0 && iy >= 0 && ix < N && iy < N && B.mask[iy * N + ix]) return true;
      }
      return false;
    }
    function addDent(d) {
      if (dents.length >= MAXD) {
        // forget the shallowest released dent
        let k = -1, best = 1e9;
        dents.forEach((o, i) => { if (!o.held && Math.abs(o.d) < best) { best = Math.abs(o.d); k = i; } });
        if (k < 0) return null;
        dents.splice(k, 1);
      }
      dents.push(d);
      return d;
    }

    const held = new Map();
    g.on(cv, 'pointerdown', (e) => {
      if (!B || falling) return;
      const p = toModel(e);
      if (!hit(p)) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      const d = addDent({ x: p.x, y: p.y, r: M.r0 * 0.8, d: 0, v: 0, held: true, t0: now, lx: p.x, ly: p.y });
      if (!d) return;
      held.set(e.pointerId, { d, px: p.x, t: now });
      Snd.press(item.mat, Math.min(1, held.size * 0.5 + 0.4));
      if (opts.onPress) opts.onPress(held.size);
    });
    g.on(cv, 'pointermove', (e) => {
      const h = held.get(e.pointerId);
      if (!h) return;
      const p = toModel(e), d = h.d;
      if (!hit(p, 0)) { release(e.pointerId); return; }
      const dt = Math.max(0.008, (now - h.t) / 1000);
      shT = Math.max(-0.22, Math.min(0.22, ((p.x - h.px) / dt) * (M.spring ? 0.06 : 0.015)));
      h.px = p.x; h.t = now;
      d.x = p.x; d.y = p.y;
      if (M.trail && Math.hypot(p.x - d.lx, p.y - d.ly) > d.r * 0.45 && d.d > M.dmax * 0.3) {
        // the finger ploughs through the foam and leaves a slowly rising trench behind
        addDent({ x: d.lx, y: d.ly, r: d.r, d: d.d * 0.92, v: 0, held: false });
        d.lx = p.x; d.ly = p.y;
        if (now - lastDrag > 70) { lastDrag = now; Snd.drag(item.mat); }
      } else if (!M.trail && now - lastDrag > 140) { lastDrag = now; Snd.drag(item.mat); }
    });
    function release(id) {
      const h = held.get(id);
      if (!h) return;
      held.delete(id);
      h.d.held = false;
      h.d.v = 0;
      if (!held.size) { happyUntil = now + 900; Snd.release(item.mat); }
      if (opts.onRelease) opts.onRelease();
    }
    g.on(cv, 'pointerup', (e) => release(e.pointerId));
    g.on(cv, 'pointercancel', (e) => release(e.pointerId));

    function tick(dt) {
      let sum = 0;
      for (let i = dents.length - 1; i >= 0; i--) {
        const d = dents[i];
        if (d.held) {
          const tgt = M.dmax * (1 - Math.exp(-(now - d.t0) / 1000 / M.press));
          d.d += (tgt - d.d) * Math.min(1, dt * 18);
          d.r += (M.r0 * (0.82 + 0.45 * (d.d / M.dmax)) - d.r) * Math.min(1, dt * 10);
        } else if (M.spring) {
          d.v += (-M.dk * d.d - M.dc * d.v) * dt;
          d.d += d.v * dt;
          if (Math.abs(d.d) < 0.0004 && Math.abs(d.v) < 0.004) dents.splice(i, 1);
        } else {
          const rise = item.rise || 1.4;
          d.d *= Math.exp(-dt / rise);
          d.r *= 1 + (dt * 0.12) / rise;
          if (d.d < 0.0007) dents.splice(i, 1);
        }
        if (d.d > 0) sum += d.d;
      }
      // the whole toy flattens a little under the fingers (and breathes gently when left alone)
      const breathe = 0.012 * Math.sin((now / 1000) * 1.9);
      const tgt = Math.min(0.8, (sum / M.dmax) * M.squash) + breathe;
      Sv += (M.sk * (tgt - S) - M.sc * Sv) * dt;
      S += Sv * dt;
      shT *= Math.exp(-dt * 5);
      shv += (M.sk * (shT - shear) - M.sc * shv) * dt;
      shear += shv * dt;
      if (falling) {
        offV += 6.5 * dt;
        off += offV * dt;
        if (off >= 0) {
          const v = offV;
          off = 0;
          Sv += v * M.impact;
          offV = M.spring && v > 0.6 ? -v * 0.22 : 0;
          falling = offV < 0;
          Snd.land(item.mat, v);
        }
      }
      const anyHeld = held.size > 0;
      if (!anyHeld && now > nextBlink) { blinkUntil = now + 150; nextBlink = now + 2600 + Math.random() * 2600; }
      faceS += ((anyHeld ? 1 : 0) - faceS) * Math.min(1, dt * 16);
      const happy = !anyHeld && (now < happyUntil || now < blinkUntil) ? 1 : 0;
      faceH += (happy - faceH) * Math.min(1, dt * 18);
    }

    function draw() {
      gl.viewport(0, 0, W, Hh);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (!B) return;
      const n = dents.length;
      for (let i = 0; i < n; i++) {
        const d = dents[i];
        dentBuf[i * 4] = d.x; dentBuf[i * 4 + 1] = d.y; dentBuf[i * 4 + 2] = Math.max(0.01, d.r); dentBuf[i * 4 + 3] = d.d;
      }
      gl.uniform2f(U.uRes, W, Hh);
      gl.uniform4f(U.uBox, box.x, box.y, box.w, box.w);
      gl.uniform4f(U.uSq, 1 + 0.14 * S, 1 - 0.2 * S, B.anchor, shear);
      gl.uniform1f(U.uOff, off);
      gl.uniform4fv(U.uD, dentBuf);
      gl.uniform1i(U.uCount, n);
      gl.uniform4f(U.uMat, M.gloss, M.pow, M.rim, M.ao);
      gl.uniform4f(U.uMat2, M.pinch, M.dmax, M.hs, 1);
      gl.uniform2f(U.uFace, Math.min(1, faceS), Math.min(1, faceH));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    g.loop((dt, t) => { now = t; if (B) tick(dt); draw(); });
    g.onResize(layout);
    layout();

    cv.addEventListener('webglcontextlost', (e) => e.preventDefault());
    const prev = g.cleanup;
    g.cleanup = () => {
      if (prev) prev();
      try { const ext = gl.getExtension('WEBGL_lose_context'); if (ext) ext.loseContext(); } catch (e) {}
    };
    const api = {
      ok: true,
      canvas: cv,
      setItem,
      layout,
      get item() { return item; },
      // little nudge used when the game wants attention (no sound)
      wiggle() { Sv += 1.2; shv += 0.8; },
      get _dbg() { return { dents, box, S, off, shear, W, Hh, anchor: B && B.anchor, bbox: B && B.box }; },
    };
    App.Squish.last = api;
    return api;
  }

  // without WebGL: a flat picture that squashes as a whole
  function fallback(g, host, cv, opts) {
    const x = cv.getContext('2d');
    let item = null, S = 0, Sv = 0, press = 0;
    function draw() {
      const r = host.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
      if (!item) return;
      const side = Math.min(cv.width, cv.height) * 0.95;
      x.save();
      x.translate(cv.width / 2, (cv.height + side) / 2 - side * 0.08);
      x.scale(1 + 0.14 * S, 1 - 0.2 * S);
      x.drawImage(item._pic, -side / 2, -side * 0.92, side, side);
      x.restore();
    }
    g.on(cv, 'pointerdown', (e) => { e.preventDefault(); press++; Snd.press(item && item.mat, 0.6); if (opts.onPress) opts.onPress(1); });
    const up = () => { if (press) { press--; Snd.release(item && item.mat); if (opts.onRelease) opts.onRelease(); } };
    g.on(cv, 'pointerup', up);
    g.on(cv, 'pointercancel', up);
    g.loop((dt) => {
      Sv += (90 * ((press ? 0.6 : 0) - S) - 14 * Sv) * dt;
      S += Sv * dt;
      draw();
    });
    return {
      ok: false,
      canvas: cv,
      setItem(it) { item = it; const c = cnv(TEX); c.getContext('2d').drawImage(paintFace(it, 'open'), 0, 0); item._pic = c; },
      layout() {},
      get item() { return item; },
      wiggle() { Sv += 1; },
    };
  }

  // ---------------------------------------------------------------- a game: one toy on the table + a shelf
  function collection(def) {
    const id = def.id;
    App.style(`
.g-${id} .sqc-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:rgba(255,255,255,.92);border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(22px,5vmin,44px);box-shadow:0 .9vmin 0 rgba(42,34,87,.1),0 2vmin 4vmin rgba(42,34,87,.1)}
.g-${id} .sqc-ask:active{transform:translateX(-50%) scale(.96)}
.g-${id} .sqc-ask .spk{font-size:.7em}
.g-${id} .sqc-stage{position:absolute;top:calc(var(--top) + clamp(50px,9vmin,86px));bottom:calc(var(--bot) + var(--shelf) + 1.5vmin);left:0;right:0}
.g-${id} .sqc-table{position:absolute;left:-10%;right:-10%;bottom:0;height:calc(var(--bot) + var(--shelf) + 14vmin);border-radius:50% 50% 0 0/12vmin 12vmin 0 0;background:linear-gradient(180deg,rgba(255,255,255,.6),rgba(255,255,255,.15));pointer-events:none}
.g-${id} .sqc-shelf{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--shelf);display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:var(--gap)}
.g-${id} .sqc-pick{width:var(--th);height:var(--th);border-radius:28%;background:rgba(255,255,255,.7);box-shadow:0 .6vmin 0 rgba(42,34,87,.12);display:grid;place-items:center;padding:calc(var(--th) * .08);transition:transform .2s,background .2s}
.g-${id} .sqc-pick canvas{width:100%;height:100%;display:block}
.g-${id} .sqc-pick.on{background:#fff;transform:translateY(-.8vmin) scale(1.08);box-shadow:0 0 0 .55vmin #ffd23f,0 .6vmin 0 .55vmin rgba(42,34,87,.12)}
.g-${id} .sqc-pick:active{transform:scale(.92)}
`);
    const SOFT_F = def.softF || ['ما أنعمها!', 'طرية جداً!'], SOFT_M = def.softM || ['ما أنعمه!', 'طري جداً!'];
    App.register({
      id, name: def.name, emoji: def.emoji, colors: def.colors, bg: def.bg, cat: 'squishy', rank: def.rank,
      start(g) {
        const TOYS = def.toys;
        let idx = App.store.get('sq_' + id, 0) % TOYS.length, presses = 0;
        const ask = document.createElement('button');
        ask.className = 'sqc-ask';
        ask.innerHTML = '<span class="spk">🔊</span><span class="t"></span>';
        const table = document.createElement('div'), stage = document.createElement('div'), shelf = document.createElement('div');
        table.className = 'sqc-table'; stage.className = 'sqc-stage'; shelf.className = 'sqc-shelf';
        g.root.append(table, stage, shelf, ask);
        const eng = create(g, stage, {
          onPress() {
            presses++;
            poke();
            if (presses % 15 === 0) {
              const r = stage.getBoundingClientRect();
              App.addStar(r.left + r.width / 2, r.top + r.height / 2);
            } else if (presses % 9 === 0 && Math.random() < 0.6) {
              g.say(App.pick(TOYS[idx].f ? SOFT_F : SOFT_M));
            }
          },
        });
        const picks = TOYS.map((T, i) => {
          const b = document.createElement('button');
          b.className = 'sqc-pick';
          b.setAttribute('aria-label', T.n);
          b.append(thumb(T, 128));
          b.addEventListener('click', () => { if (g.alive && i !== idx) { Sound.tap(); show(i); } });
          shelf.append(b);
          return b;
        });
        function layout() {
          const W = g.root.clientWidth, H = g.root.clientHeight;
          const side = Math.max(16, Math.min(W, H) * 0.03);
          const avail = W - side * 2, n = TOYS.length, gap = Math.max(6, Math.min(W, H) * 0.016);
          // one row if the width allows big enough buttons, otherwise two rows (narrow phones)
          const byH = Math.max(44, Math.min(104, Math.min(W, H) * 0.13)), byW = (avail - gap * (n - 1)) / n;
          let rows = 1, th = Math.min(byH, byW);
          if (byW < 58) { rows = 2; const per = Math.ceil(n / 2); th = Math.min(96, byH * 1.1, (avail - gap * (per - 1)) / per); }
          g.root.style.setProperty('--th', th + 'px');
          g.root.style.setProperty('--gap', gap + 'px');
          g.root.style.setProperty('--shelf', rows * th + (rows - 1) * gap + 'px');
          eng.layout();
        }
        function show(i) {
          idx = i;
          App.store.set('sq_' + id, idx);
          const T = TOYS[idx];
          picks.forEach((b, k) => b.classList.toggle('on', k === idx));
          ask.querySelector('.t').textContent = T.n;
          eng.setItem(T);
          g.say(`${T.n}!`);
        }
        const poke = g.idle(12000, () => { eng.wiggle(); g.say('اضغطني!'); });
        ask.addEventListener('click', () => { Sound.tap(); g.say(`${TOYS[idx].n}!`); eng.wiggle(); });
        layout();
        g.onResize(layout);
        show(idx);
        g.squish = eng;
      },
    });
  }

  App.Squish = { create, thumb, collection, P, MATS };
})();
