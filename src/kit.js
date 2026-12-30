/* عالم الصغار — shared pieces of the cleaning games, the cake games and the newer learning games (App.Kit):
   things that lie on other things and can be rubbed off (mud, dust, cream), foam, water, sounds that go on,
   faces for things, vehicles, friends, tools, and a round cake that turns, takes cream and can be cut. */
(function () {
  const { el, rand, pick, Sound, Doll, Girls: G } = App;
  const { TAU, clamp, lerp, css, light, dark, mix, star, heart, flower } = Doll.util;
  const { lg, rr, body, LN, PAINT: P, SWEET, GUESTS } = G;

  App.style(`
.kb .gl-tray,.kb .gl-shelf{background:rgba(255,255,255,.8)}
.kb .gl-b{background:linear-gradient(180deg,#fff,#e9f6ff);box-shadow:0 .6vmin 0 rgba(30,80,140,.24)}
.kb .gl-b.on{background:linear-gradient(180deg,#fff,#d6f0ff);box-shadow:0 0 0 .55vmin #35aeea,0 .8vmin 0 .4vmin rgba(30,80,140,.24)}
.kw .gl-tray,.kw .gl-shelf{background:rgba(255,252,246,.84)}
.kw .gl-b{background:linear-gradient(180deg,#fff,#fff3e2);box-shadow:0 .6vmin 0 rgba(150,80,40,.24)}
.kw .gl-b.on{background:linear-gradient(180deg,#fff,#ffe9c9);box-shadow:0 0 0 .55vmin #ff9d3c,0 .8vmin 0 .4vmin rgba(150,80,40,.24)}
.gl-b.off{filter:saturate(.3);opacity:.45}
.gl-tray.look .gl-b{pointer-events:none}
`);

  const canvas = (w, h) => { const cv = el('canvas'); cv.width = Math.max(1, Math.round(w)); cv.height = Math.max(1, Math.round(h)); return cv; };
  const oval = (c, x, y, a, b, rot = 0) => { c.beginPath(); c.ellipse(x, y, a, b, rot, 0, TAU); };
  const dot = (c, x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); };
  const ink = (c, w = 5, col = LN) => { c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const near = (v, to, k) => v + (to - v) * Math.min(1, k); // one step towards something

  // ---------- a layer that can be rubbed off or put on ----------
  const SOFT = (() => { const cv = canvas(128, 128), c = cv.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, '#000'); q.addColorStop(0.62, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); return cv; })();
  class Layer { // x, y, w, h in the units of the thing it lies on; res = pixels for one unit; cell = size of the squares in which it is measured
    constructor(x, y, w, h, res = 2, cell = 14) {
      Object.assign(this, { x, y, w, h, res }); this.cv = canvas(w * res, h * res); this.c = this.cv.getContext('2d');
      this.gw = Math.max(4, Math.round(w / cell)); this.gh = Math.max(4, Math.round(h / cell)); this.a = new Float32Array(this.gw * this.gh); this.sum = 0; this.full = 0;
      this.unit();
    }
    unit() { this.c.setTransform(this.res, 0, 0, this.res, -this.x * this.res, -this.y * this.res); this.c.globalCompositeOperation = 'source-over'; this.c.globalAlpha = 1; }
    clear() { this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.clearRect(0, 0, this.cv.width, this.cv.height); this.unit(); this.a.fill(0); this.sum = 0; }
    paint(fn) { this.c.save(); fn(this.c); this.c.restore(); this.count(); this.full = this.sum; return this; }
    count() { const s = canvas(this.gw, this.gh), c = s.getContext('2d', { willReadFrequently: true }); c.imageSmoothingQuality = 'high'; c.drawImage(this.cv, 0, 0, this.gw, this.gh); const d = c.getImageData(0, 0, this.gw, this.gh).data; this.sum = 0; for (let i = 0; i < this.a.length; i++) { this.a[i] = d[i * 4 + 3] / 255; this.sum += this.a[i]; } }
    each(x, y, r, fn) { // the squares under a round brush; f = 1 in the middle … 0 at the edge
      const sx = this.w / this.gw, sy = this.h / this.gh, i0 = Math.max(0, Math.floor((x - r - this.x) / sx)), i1 = Math.min(this.gw - 1, Math.floor((x + r - this.x) / sx)), j0 = Math.max(0, Math.floor((y - r - this.y) / sy)), j1 = Math.min(this.gh - 1, Math.floor((y + r - this.y) / sy));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot(this.x + (i + 0.5) * sx - x, this.y + (j + 0.5) * sy - y) / r; if (d < 1) fn(j * this.gw + i, clamp((1 - d) * 2.4, 0, 1)); }
    }
    rub(x, y, r, k = 1) { // takes something away → how much it was (in squares)
      let got = 0; this.each(x, y, r, (i, f) => { const q = this.a[i] * f * k; this.a[i] -= q; got += q; }); this.sum = Math.max(0, this.sum - got);
      const c = this.c; c.globalCompositeOperation = 'destination-out'; c.globalAlpha = Math.min(1, k); c.drawImage(SOFT, x - r, y - r, r * 2, r * 2); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; return got;
    }
    put(img, x, y, r, rot = 0, r2 = r) { // puts a picture on it → how much was empty there
      let got = 0; this.each(x, y, r2 * 0.92, (i, f) => { const q = (1 - this.a[i]) * f; this.a[i] += q; got += q; }); this.sum += got;
      const c = this.c; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(img, -r, -r, r * 2, r * 2); c.restore(); return got;
    }
    along(x0, y0, x1, y1, step, fn) { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / step)); let got = 0; for (let i = 1; i <= n; i++) got += fn(lerp(x0, x1, i / n), lerp(y0, y1, i / n)) || 0; return got; }
    at(x, y) { const i = Math.floor(((x - this.x) / this.w) * this.gw), j = Math.floor(((y - this.y) / this.h) * this.gh); return i < 0 || j < 0 || i >= this.gw || j >= this.gh ? 0 : this.a[j * this.gw + i]; }
    get left() { return this.full ? this.sum / this.full : 0; }
    most() { // the middle of the place where the most is left → [x, y]
      let best = -1, bi = 0, bj = 0; for (let j = 0; j < this.gh; j++) for (let i = 0; i < this.gw; i++) { let s = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) { const q = i + u, w = j + v; if (q >= 0 && w >= 0 && q < this.gw && w < this.gh) s += this.a[w * this.gw + q]; } if (s > best) { best = s; bi = i; bj = j; } } return [this.x + ((bi + 0.5) / this.gw) * this.w, this.y + ((bj + 0.5) / this.gh) * this.h];
    }
    within(M) { this.c.save(); this.c.globalCompositeOperation = 'destination-in'; this.c.drawImage(M.cv, M.x, M.y, M.w, M.h); this.c.restore(); this.count(); this.full = this.sum; return this; } // only inside another shape
    fade(k) { const c = this.c; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = k; c.fillRect(0, 0, this.cv.width, this.cv.height); c.restore(); }
    draw(c, al = 1) { if (al < 1) { c.save(); c.globalAlpha *= al; } c.drawImage(this.cv, this.x, this.y, this.w, this.h); if (al < 1) c.restore(); }
  }

  // mud, sauce, dust: blots around a point; the same numbers every time for the same seed
  function blot(c, x, y, r, col, seed = 1) {
    const n = 14, pts = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, q = r * (0.92 + 0.13 * Math.sin(a * 2 + seed * 1.7) + 0.1 * Math.sin(a * 3 + seed * 2.3) + 0.09 * Math.sin(a * 5 + seed)); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9]); }
    Doll.util.blob(c, pts); c.fillStyle = col; c.fill(); for (let i = 0; i < 6; i++) { const a = P.rnd(seed * 17 + i) * TAU, d = r * (1.15 + 0.45 * P.rnd(seed * 13 + i)); dot(c, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.9, r * (0.07 + 0.1 * P.rnd(seed + i * 7))); c.fill(); }
    c.save(); c.globalAlpha *= 0.3; c.fillStyle = '#fff'; oval(c, x - r * 0.3, y - r * 0.36, r * 0.26, r * 0.13, -0.5); c.fill(); c.restore();
  }

  // ---------- foam: puffs of little bubbles ----------
  const FOAM = new Map();
  function foam(col = '#ffffff') {
    if (!FOAM.has(col)) FOAM.set(col, [0, 1, 2, 3].map((k) => { const cv = canvas(120, 120), c = cv.getContext('2d'); const l = []; for (let i = 0; i < 15; i++) { const a = P.rnd(i + k * 40) * TAU, d = 36 * Math.sqrt(P.rnd(i + 80 + k * 40)); l.push([60 + Math.cos(a) * d, 60 + Math.sin(a) * d, 9 + 13 * P.rnd(i + 160 + k * 40)]); }
      for (const [x, y, r] of l) { dot(c, x, y, r + 1.6); c.fillStyle = css(dark(mix(col, '#8fc4ee', 0.45), 0.02), 0.85); c.fill(); } for (const [x, y, r] of l) { const q = c.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r); q.addColorStop(0, '#fff'); q.addColorStop(0.55, css(light(col, 0.5))); q.addColorStop(1, css(mix(col, '#bfe2fb', 0.35))); dot(c, x, y, r); c.fillStyle = q; c.fill(); dot(c, x - r * 0.35, y - r * 0.4, r * 0.2); c.fillStyle = '#fff'; c.fill(); } return cv; }));
    return pick(FOAM.get(col));
  }
  foam.at = (col, i) => { foam(col); return FOAM.get(col)[i % 4]; }; // always the same one

  // ---------- water: a jet from one point to another ----------
  function jet(c, t, x0, y0, x1, y1, w, o = {}) {
    const d = Math.hypot(x1 - x0, y1 - y0), mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - d * (o.arc == null ? 0.1 : o.arc), path = () => { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); };
    c.save(); c.lineCap = 'round'; path(); c.lineWidth = w * 1.5; c.strokeStyle = o.a || 'rgba(120,200,255,.35)'; c.stroke(); path(); c.lineWidth = w; c.strokeStyle = o.b || 'rgba(140,212,255,.85)'; c.stroke();
    c.setLineDash([w * 2.2, w * 1.5]); c.lineDashOffset = -t * w * 34; path(); c.lineWidth = w * 0.42; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.setLineDash([]);
    for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.12 + 0.19 * i) + Math.sin(t * 31 + i * 2) * 0.16, q = w * (1.2 + 0.5 * Math.sin(t * 27 + i * 1.7)); c.beginPath(); c.moveTo(x1 + Math.cos(a) * w * 0.7, y1 + Math.sin(a) * w * 0.7); c.lineTo(x1 + Math.cos(a) * (w * 0.7 + q), y1 + Math.sin(a) * (w * 0.7 + q)); c.lineWidth = w * 0.3; c.strokeStyle = o.b || 'rgba(160,220,255,.9)'; c.stroke(); }
    c.restore();
  }
  // drops that bounce off a point
  const spray = (puffs, x, y, n, k, col = '#a9ddff', sp = 200) => { for (let i = 0; i < n; i++) { const a = rand(-Math.PI, 0); puffs.add({ kind: 'drop', x, y, vx: Math.cos(a) * rand(0.3, 1) * sp * k, vy: Math.sin(a) * rand(0.4, 1.2) * sp * k, g: 900 * k, r: rand(2.6, 5.4) * k, col, al: 0.95, life: rand(0.35, 0.7) }); } };

  // ---------- sounds that go on while something happens ----------
  // const H = hum(g, {kind, freq, q, vol}); H.set(0…1, freq) in every frame — it falls silent by itself when nobody calls it any more
  let hiss = null, hissCtx = null;
  function hum(g, o = {}) {
    let N = null;
    const stop = () => { if (N) { try { N.s.stop(); } catch (e) {} N = null; } };
    g.extra.push({ remove: stop });
    return {
      set(v, f) {
        if (v < 0.01 && !N) return;
        const c = Sound.ensure(); if (!c || Sound.muted) { stop(); return; }
        if (N && N.c !== c) N = null;
        if (!N) {
          const out = c.createGain(), fl = c.createBiquadFilter(); let s; out.gain.value = 0;
          if (o.kind === 'motor') { s = c.createOscillator(); s.type = 'sawtooth'; s.frequency.value = o.freq || 90; fl.type = 'lowpass'; fl.frequency.value = o.cut || 420; } else {
            if (hissCtx !== c) { hissCtx = c; hiss = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
            s = c.createBufferSource(); s.buffer = hiss; s.loop = true; fl.type = o.filter || 'bandpass'; fl.frequency.value = o.freq || 1200; fl.Q.value = o.q || 0.7;
          }
          s.connect(fl); fl.connect(out); out.connect(Sound.out()); s.start(); N = { c, s, fl, out };
        }
        const t = c.currentTime, q = N.out.gain; q.cancelScheduledValues(t); q.setTargetAtTime(v * (o.vol || 0.12), t, 0.05); q.setTargetAtTime(0, t + 0.22, 0.07); Sound.heard(0.3);
        if (f) (o.kind === 'motor' ? N.s.frequency : N.fl.frequency).setTargetAtTime(f, t, 0.06);
      },
      stop,
    };
  }

  // ---------- a face for anything ----------
  // o: m 'smile' | 'laugh' | 'sad' | 'wow' | 'yum' | 'sleep' · lx, ly −1…1 where it looks · b 0…1 how far the eyes are open · white: eyes with white in them · gap, line, cheeks
  function face(c, x, y, s, o = {}) {
    const m = o.m || 'smile', L = o.line || LN, gap = o.gap || (o.white ? 21 : 22), b = m === 'sleep' || m === 'laugh' ? 0 : o.b == null ? 1 : o.b, lx = o.lx || 0, ly = o.ly || 0;
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = c.lineJoin = 'round';
    if (o.cheeks !== false) { c.fillStyle = 'rgba(255,80,125,.36)'; for (const k of [-1, 1]) { oval(c, k * (gap + 15), 16, 10, 6.2); c.fill(); } }
    for (const k of [-1, 1]) {
      c.save(); c.translate(k * gap, 0);
      if (o.white) { oval(c, 0, 0, 16.5, 19.5); c.fillStyle = b < 0.15 ? (o.lid || '#ffe3ee') : '#fff'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = L; c.stroke(); }
      if (b < 0.15) { c.lineWidth = 4.4; c.strokeStyle = L; c.beginPath(); if (m === 'laugh') c.arc(0, 5, 9, Math.PI * 1.1, Math.PI * 1.9); else c.arc(0, -3, 9, 0.3, Math.PI - 0.3); c.stroke(); } else {
        const px = o.white ? lx * 6 : lx * 2.4, py = o.white ? ly * 6 : ly * 2.4; c.translate(px, py); c.scale(1, b); oval(c, 0, 0, o.white ? 9.6 : 9.4, o.white ? 11.6 : 12.4); c.fillStyle = L; c.fill(); c.fillStyle = '#fff'; dot(c, -2.8, -4.4, 3.9); c.fill(); dot(c, 3.2, 4.2, 1.9); c.fill();
      }
      c.restore();
    }
    if (m === 'sad') { c.lineWidth = 4; c.strokeStyle = L; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * (gap + 13), -19); c.quadraticCurveTo(k * gap, -28, k * (gap - 11), -29); c.stroke(); } }
    c.strokeStyle = L; c.lineWidth = 4; if (o.mouth === false) { c.restore(); return; } // only the eyes
    if (m === 'laugh' || m === 'yum' || m === 'wow') { const w = m === 'wow' ? 7.5 : 14, h = m === 'wow' ? 9.5 : 14, p = () => { c.beginPath(); if (m === 'wow') c.ellipse(0, 21, w, h, 0, 0, TAU); else { c.moveTo(-w, 13); c.quadraticCurveTo(0, 17, w, 13); c.bezierCurveTo(w, 13 + h * 1.3, -w, 13 + h * 1.3, -w, 13); c.closePath(); } }; p(); c.fillStyle = '#a32650'; c.fill(); c.save(); c.clip(); oval(c, 0, 28, w * 0.75, 6); c.fillStyle = '#ff86a4'; c.fill(); c.restore(); p(); c.stroke(); } else { c.beginPath(); if (m === 'sad') c.arc(0, 29, 11, Math.PI * 1.18, Math.PI * 1.82); else c.arc(0, 10, 10.5, 0.35, Math.PI - 0.35); c.stroke(); }
    c.restore();
  }
  const blinks = (t, i = 0) => (Math.sin(t * 0.9 + i * 2.4) > 0.9965 ? 0 : 1);

  // ---------- vehicles: they drive to the left; length about 400, the wheels stand on y = 0, the middle is x = 0 ----------
  // V: { k, spin (angle of the wheels), m (mood), lx, ly, b, lamp } → draws; VEH[k].box = the box around it, VEH[k].at = where its face is
  function wheel(c, x, r, a, hub = '#fff') { dot(c, x, -r, r); c.fillStyle = '#4a3a63'; c.fill(); ink(c, 6); dot(c, x, -r, r * 0.56); c.fillStyle = hub; c.fill(); ink(c, 4.4); c.save(); c.translate(x, -r); c.rotate(a); c.strokeStyle = LN; c.lineWidth = 3.4; for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, -r * 0.18); c.lineTo(0, -r * 0.42); c.stroke(); } dot(c, 0, 0, r * 0.15); c.fillStyle = LN; c.fill(); c.restore(); }
  const glass = (c, path) => { path(); c.fillStyle = lg(c, 0, -210, 0, -110, '#eafaff', '#a9dcfb'); c.fill(); c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,255,255,.6)'; for (const x of [-150, -40, 60, 150]) { c.beginPath(); c.moveTo(x, -220); c.lineTo(x + 24, -220); c.lineTo(x - 18, -90); c.lineTo(x - 42, -90); c.fill(); } c.restore(); path(); ink(c, 5.4); };
  const shell = (c, path, col) => { path(); c.fillStyle = lg(c, 0, -200, 0, -20, css(light(col, 0.34)), col, css(dark(col, 0.12))); c.fill(); ink(c, 7); };
  const lampAt = (c, x, y, col, on) => { if (on) { const q = c.createRadialGradient(x, y - 8, 2, x, y - 8, 56); q.addColorStop(0, css(col, 0.6)); q.addColorStop(1, css(col, 0)); c.fillStyle = q; dot(c, x, y - 8, 56); c.fill(); } rr(c, x - 17, y - 9, 34, 22, 9); c.fillStyle = on ? css(light(col, 0.5)) : col; c.fill(); ink(c, 5); };
  const headlight = (c, x, y) => { oval(c, x, y, 11, 14); c.fillStyle = '#fff2a8'; c.fill(); ink(c, 4.6); };
  const VEH = {
    car: { n: 'السيارة', the: 'سيارة', sfx: 'car_horn', box: [-208, -196, 416, 200], at: [2, -70], hub: '#ffe27a', draw(c) {
      shell(c, () => { c.beginPath(); c.moveTo(-196, -34); c.bezierCurveTo(-206, -84, -186, -100, -132, -108); c.bezierCurveTo(-104, -160, -84, -186, -20, -186); c.lineTo(44, -186); c.bezierCurveTo(98, -186, 122, -150, 142, -108); c.bezierCurveTo(190, -104, 204, -84, 198, -34); c.quadraticCurveTo(196, -24, 184, -24); c.lineTo(-182, -24); c.quadraticCurveTo(-195, -24, -196, -34); c.closePath(); }, '#ff5f6d');
      glass(c, () => { c.beginPath(); c.moveTo(-108, -110); c.bezierCurveTo(-88, -152, -68, -168, -22, -168); c.lineTo(-12, -168); c.lineTo(-12, -110); c.closePath(); }); glass(c, () => { c.beginPath(); c.moveTo(6, -168); c.lineTo(42, -168); c.bezierCurveTo(82, -168, 100, -142, 116, -110); c.lineTo(6, -110); c.closePath(); });
      headlight(c, -190, -66); rr(c, 186, -78, 13, 24, 6); c.fillStyle = '#ffb02e'; c.fill(); ink(c, 4.4);
    }, wheels: [[-112, 38], [118, 38]] },
    bus: { n: 'الحافلة', the: 'حافلة', sfx: 'bus_horn', box: [-222, -244, 444, 248], at: [-32, -72], hub: '#fff', draw(c) {
      shell(c, () => rr(c, -212, -236, 424, 212, 36), '#ffc42e'); c.fillStyle = '#fff'; c.fillRect(-209, -118, 418, 11);
      for (let i = 0; i < 4; i++) glass(c, () => rr(c, -196 + i * 98, -212, 82, 78, 14)); headlight(c, -204, -58); rr(c, 116, -122, 62, 94, 8); c.fillStyle = '#ffdf82'; c.fill(); ink(c, 4.6);
      P && ['bear', 'bunny', 'cat'].forEach((k, i) => { c.save(); rr(c, -98 + i * 98 + 3, -209, 76, 72, 12); c.clip(); c.translate(-98 + i * 98 + 41, -152); c.scale(0.3, 0.3); G.toyHead(c, { o: GUESTS.find((x) => x.k === k), i, tilt: 0, lx: -0.6, ly: 0, mouth: 0.2, happy: 0, sad: 0, top: '' }, 1); c.restore(); });
    }, wheels: [[-130, 40], [66, 40]] },
    fire: { n: 'سيارة الإطفاء', the: 'سيارة إطفاء', sfx: 'firetruck', box: [-226, -262, 452, 266], at: [-36, -66], hub: '#ffe27a', draw(c, V) {
      c.save(); c.translate(-90, -196); c.rotate(0.05); for (const y of [0, 24]) { rr(c, 0, y - 6, 296, 11, 5); c.fillStyle = '#e8edf8'; c.fill(); ink(c, 4.6); } for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(22 + i * 36, 4); c.lineTo(22 + i * 36, 18); c.lineWidth = 9; c.strokeStyle = LN; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#e8edf8'; c.stroke(); } c.restore();
      shell(c, () => { c.beginPath(); c.moveTo(-216, -40); c.lineTo(-216, -118); c.quadraticCurveTo(-210, -204, -176, -208); c.lineTo(-86, -208); c.quadraticCurveTo(-72, -208, -72, -192); c.lineTo(-72, -164); c.lineTo(202, -164); c.quadraticCurveTo(214, -164, 214, -150); c.lineTo(214, -40); c.quadraticCurveTo(214, -26, 200, -26); c.lineTo(-202, -26); c.quadraticCurveTo(-216, -26, -216, -40); c.closePath(); }, '#f0453f');
      glass(c, () => { c.beginPath(); c.moveTo(-200, -122); c.quadraticCurveTo(-194, -190, -168, -192); c.lineTo(-96, -192); c.lineTo(-96, -122); c.closePath(); }); c.fillStyle = '#fff'; c.fillRect(-69, -112, 280, 10); rr(c, -46, -152, 84, 32, 8); c.fillStyle = '#e8edf8'; c.fill(); ink(c, 4.6); for (let i = 0; i < 2; i++) { c.beginPath(); c.moveTo(-34, -141 + i * 11); c.lineTo(26, -141 + i * 11); c.lineWidth = 3; c.stroke(); }
      dot(c, 128, -120, 30); c.fillStyle = '#ffd23f'; c.fill(); ink(c, 5); dot(c, 128, -120, 13); c.fillStyle = '#e8963a'; c.fill(); ink(c, 4); headlight(c, -208, -62); lampAt(c, -132, -222, '#4aa8ff', V.lamp);
    }, wheels: [[-136, 40], [64, 40], [156, 40]] },
    police: { n: 'سيارة الشرطة', the: 'سيارة شرطة', sfx: 'police', box: [-208, -226, 416, 230], at: [2, -70], hub: '#e8edf8', draw(c, V) {
      const p = () => { c.beginPath(); c.moveTo(-196, -34); c.bezierCurveTo(-206, -84, -186, -100, -132, -108); c.bezierCurveTo(-104, -160, -84, -186, -20, -186); c.lineTo(44, -186); c.bezierCurveTo(98, -186, 122, -150, 142, -108); c.bezierCurveTo(190, -104, 204, -84, 198, -34); c.quadraticCurveTo(196, -24, 184, -24); c.lineTo(-182, -24); c.quadraticCurveTo(-195, -24, -196, -34); c.closePath(); };
      shell(c, p, '#ffffff'); c.save(); p(); c.clip(); c.fillStyle = '#3f7fd6'; c.fillRect(-210, -106, 100, 90); c.fillRect(112, -106, 100, 90); c.restore(); p(); ink(c, 7);
      glass(c, () => { c.beginPath(); c.moveTo(-108, -110); c.bezierCurveTo(-88, -152, -68, -168, -22, -168); c.lineTo(-12, -168); c.lineTo(-12, -110); c.closePath(); }); glass(c, () => { c.beginPath(); c.moveTo(6, -168); c.lineTo(42, -168); c.bezierCurveTo(82, -168, 100, -142, 116, -110); c.lineTo(6, -110); c.closePath(); }); star(c, 164, -84, 15, 0.5); c.fillStyle = '#ffd23f'; c.fill(); ink(c, 3.6);
      headlight(c, -190, -66); const f = V.lamp && Math.sin((V.t || 0) * 16) > 0; lampAt(c, -6, -200, '#ff4d5e', V.lamp && f); lampAt(c, 30, -200, '#4a8dff', V.lamp && !f);
    }, wheels: [[-112, 38], [118, 38]] },
    ambulance: { n: 'سيارة الإسعاف', the: 'سيارة إسعاف', sfx: 'ambulance', box: [-222, -258, 444, 262], at: [-2, -68], hub: '#ffd9e6', draw(c, V) {
      shell(c, () => { c.beginPath(); c.moveTo(-212, -40); c.lineTo(-212, -92); c.quadraticCurveTo(-206, -116, -168, -122); c.lineTo(-140, -186); c.quadraticCurveTo(-134, -200, -116, -200); c.lineTo(-72, -200); c.lineTo(-72, -226); c.lineTo(196, -226); c.quadraticCurveTo(212, -226, 212, -210); c.lineTo(212, -40); c.quadraticCurveTo(212, -26, 198, -26); c.lineTo(-198, -26); c.quadraticCurveTo(-212, -26, -212, -40); c.closePath(); }, '#ffffff');
      c.fillStyle = '#ff6b86'; c.fillRect(-166, -114, 375, 11); glass(c, () => { c.beginPath(); c.moveTo(-154, -122); c.lineTo(-128, -180); c.lineTo(-86, -180); c.lineTo(-86, -122); c.closePath(); }); rr(c, 24, -208, 128, 86, 14); c.fillStyle = '#fff'; c.fill(); ink(c, 4.6); heart(c, 88, -162, 28); c.fillStyle = '#ff4d6d'; c.fill(); ink(c, 5); c.fillStyle = '#fff'; c.fillRect(84, -176, 9, 26); c.fillRect(75.5, -167.5, 26, 9); headlight(c, -204, -62); lampAt(c, -30, -240, '#ff4d5e', V.lamp && Math.sin((V.t || 0) * 14) > 0);
    }, wheels: [[-134, 40], [130, 40]] },
    tractor: { n: 'الجرّار', the: 'جرّار', sfx: 'tractor', box: [-206, -254, 412, 258], at: [-92, -114], hub: '#ffd23f', draw(c) {
      rr(c, -150, -206, 18, 62, 6); c.fillStyle = '#7a6b93'; c.fill(); ink(c, 5.4); shell(c, () => { c.beginPath(); c.moveTo(-196, -60); c.lineTo(-196, -128); c.quadraticCurveTo(-194, -150, -168, -150); c.lineTo(-10, -150); c.lineTo(-10, -48); c.lineTo(-184, -48); c.quadraticCurveTo(-196, -48, -196, -60); c.closePath(); }, '#4fbf5f');
      shell(c, () => { c.beginPath(); c.moveTo(-14, -48); c.lineTo(-14, -228); c.quadraticCurveTo(-14, -240, 0, -240); c.lineTo(124, -240); c.quadraticCurveTo(140, -240, 144, -226); c.lineTo(170, -128); c.lineTo(170, -48); c.closePath(); }, '#4fbf5f'); glass(c, () => { c.beginPath(); c.moveTo(6, -218); c.lineTo(116, -218); c.lineTo(138, -140); c.lineTo(6, -140); c.closePath(); }); c.strokeStyle = css(dark('#4fbf5f', 0.35)); c.lineWidth = 5; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-182, -72 + i * 9); c.lineTo(-150, -72 + i * 9); c.stroke(); }
    }, wheels: [[-128, 38], [98, 66]] },
  };
  VEH.order = ['car', 'bus', 'fire', 'police', 'ambulance', 'tractor'];
  function vehicle(c, k, V = {}) {
    const D = VEH[k]; c.save(); if (V.shadow !== false) { c.fillStyle = 'rgba(60,30,80,.18)'; oval(c, 0, 2, D.box[2] * 0.52, 12); c.fill(); }
    c.save(); c.translate(0, V.bounce || 0); D.draw(c, V); if (V.over) V.over(c); c.restore(); for (const [x, r] of D.wheels) wheel(c, x, r, -(V.spin || 0) * (38 / r), D.hub); c.translate(0, V.bounce || 0); if (V.front) V.front(c); if (V.face !== false) face(c, D.at[0], D.at[1], 0.98, { m: V.m, lx: V.lx, ly: V.ly, b: V.b, white: true, lid: '#ffe9c9' }); c.restore();
  }
  // the shape of a vehicle as a picture without its wheels: mud and foam stay on it
  function mask(k) { const [x, y, w, h] = VEH[k].box, L = new Layer(x, y, w, h, 1, 12); L.paint((c) => { VEH[k].draw(c, {}); for (const [wx, r] of VEH[k].wheels) { dot(c, wx, -r, r); c.fill(); } }); return L; }

  // ---------- friends: the soft toys of the girls' section, for everybody ----------
  const THE = { bear: 'الدب', bunny: 'الأرنب', cat: 'القطة', panda: 'الباندا', fox: 'الثعلب', koala: 'الكوالا' };
  const friend = (k, i = 0, o = {}) => ({ k, o: GUESTS.find((x) => x.k === k), i, tilt: 0, lx: 0, ly: 0, mouth: 0, happy: 0, sad: 0, aL: 0.45, aR: 0.45, wL: 0.45, wR: 0.45, hop: 0, hv: 0, top: '', joy: 0, ...o });
  // every frame: arms move to where they shall be (wL, wR), joy = seconds of dancing
  function live(q, dt, t = 0) {
    q.joy = Math.max(0, q.joy - dt); const up = q.joy > 0 ? 2.3 + Math.sin(t * 15 + q.i) * 0.35 : 0; q.aL = near(q.aL, up || q.wL, dt * 9); q.aR = near(q.aR, up || q.wR, dt * 9);
    q.happy = q.joy; if (q.joy > 0) q.mouth = near(q.mouth, 0.8, dt * 9); else if (!q.chew) q.mouth = near(q.mouth, 0, dt * 7);
    if (q.hop > 0 || q.hv > 0) { q.hv -= 1500 * dt; q.hop += q.hv * dt; if (q.hop <= 0) { q.hop = 0; q.hv = q.joy > 0 ? 300 : 0; } }
  }
  const cheerUp = (q, sec = 1.6) => { q.joy = sec; q.sad = 0; if (q.hop <= 0) q.hv = 300; };
  const stand = (c, q, x, y, s, t) => { c.save(); c.translate(x, y - (338 + q.hop) * s); c.scale(s, s); G.plush(c, q, t); c.restore(); }; // the feet are at x, y
  const sitAt = (c, q, x, y, s, t) => { c.save(); c.translate(x, y - q.hop * 0.3 * s); c.scale(s, s); G.toy(c, q, t); c.restore(); }; // behind a table: the head's centre is at x, y

  // the child's own doll as a cook: hat and apron
  const HAT = { type: 'chef', draw(c, d) { c.save(); c.translate(Math.sin(d.yaw) * 20, -78); c.rotate(d.yaw * 0.07 - 0.05); body(c, () => { c.beginPath(); c.moveTo(-60, -10); c.bezierCurveTo(-116, -28, -104, -96, -54, -86); c.bezierCurveTo(-40, -128, 38, -128, 52, -86); c.bezierCurveTo(104, -98, 116, -28, 60, -10); c.closePath(); }, lg(c, 0, -120, 0, 0, '#ffffff', '#ffffff', '#dfe3f5'), 4.6); body(c, () => rr(c, -66, -26, 132, 32, 12), '#ffd36b', 4.6); heart(c, 0, -10, 8); c.fillStyle = '#fff'; c.fill(); c.restore(); } };
  const cook = () => { const d = App.Who.doll(); d.wear = { ...d.wear, head: HAT }; return d; };

  // ---------- tools, about 100 × 100 around 0,0 ----------
  const TOOL = {
    sponge(c, o = {}) { body(c, () => rr(c, -44, -26, 88, 54, 15), lg(c, 0, -26, 0, 28, '#fff08a', '#ffd23f', '#f0ac1e'), 5); c.save(); rr(c, -44, -26, 88, 54, 15); c.clip(); c.fillStyle = '#5fcf8a'; c.fillRect(-46, 12, 92, 20); c.restore(); c.fillStyle = 'rgba(190,120,10,.35)'; for (const [x, y, r] of [[-28, -10, 6], [-10, 2, 4.4], [8, -12, 6.6], [26, -2, 5], [-22, 5, 3], [32, -16, 3.4]]) { oval(c, x, y, r, r * 0.75); c.fill(); } if (o.wet) for (const [x, y, r] of [[-36, 28, 12], [-14, 33, 14], [10, 31, 13], [32, 28, 11]]) { dot(c, x, y, r); c.fillStyle = '#fff'; c.fill(); ink(c, 2.4, '#a9d6f5'); } },
    hose(c) { // the mouth of the hose is at −46,−30
      c.lineCap = 'round'; for (const [w, k] of [[24, LN], [15, '#3fae6a']]) { c.beginPath(); c.moveTo(14, 4); c.bezierCurveTo(44, 12, 40, 44, 14, 50); c.lineWidth = w; c.strokeStyle = k; c.stroke(); } c.save(); c.rotate(0.58); body(c, () => { c.beginPath(); c.moveTo(-52, -9); c.lineTo(-20, -15); c.lineTo(20, -15); c.lineTo(20, 15); c.lineTo(-20, 15); c.lineTo(-52, 9); c.closePath(); }, lg(c, 0, -15, 0, 15, '#ffb36b', '#ff7a3d'), 5); body(c, () => rr(c, -6, 8, 16, 26, 6), '#ffd23f', 4.4); c.restore(); },
    towel(c) { body(c, () => { c.beginPath(); c.moveTo(-42, -34); c.quadraticCurveTo(0, -44, 42, -34); c.quadraticCurveTo(48, 6, 38, 40); c.quadraticCurveTo(20, 32, 4, 40); c.quadraticCurveTo(-16, 46, -38, 38); c.quadraticCurveTo(-48, 0, -42, -34); c.closePath(); }, lg(c, -40, -34, 40, 40, '#8fd6ff', '#5bb6f5'), 5); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 7; c.beginPath(); c.moveTo(-42, 18); c.quadraticCurveTo(0, 28, 42, 18); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(-43, 6); c.quadraticCurveTo(0, 15, 43, 6); c.stroke(); },
    soap(c, col = '#6cc7f5') { body(c, () => rr(c, -11, -50, 22, 15, 4), '#fff', 4.4); body(c, () => { c.beginPath(); c.moveTo(-28, -16); c.quadraticCurveTo(-26, -36, 0, -36); c.quadraticCurveTo(26, -36, 28, -16); c.lineTo(28, 36); c.quadraticCurveTo(28, 48, 16, 48); c.lineTo(-16, 48); c.quadraticCurveTo(-28, 48, -28, 36); c.closePath(); }, lg(c, -28, 0, 28, 0, css(light(col, 0.35)), css(light(col, 0.6)), col), 5); body(c, () => rr(c, -19, -10, 38, 38, 9), '#fff', 3.4); for (const [x, y, r] of [[-6, 4, 7], [7, 10, 5], [-2, 17, 4]]) { dot(c, x, y, r); c.fillStyle = '#c9ecff'; c.fill(); ink(c, 2.2, '#5bb4e8'); } },
    broom(c) { c.save(); c.rotate(0.5); for (const [w, k] of [[15, LN], [8, '#d99a5c']]) { c.beginPath(); c.moveTo(0, -52); c.lineTo(0, 10); c.lineWidth = w; c.lineCap = 'round'; c.strokeStyle = k; c.stroke(); } body(c, () => { c.beginPath(); c.moveTo(-14, 6); c.lineTo(14, 6); c.lineTo(28, 46); c.quadraticCurveTo(0, 54, -28, 46); c.closePath(); }, lg(c, 0, 6, 0, 50, '#ffd98a', '#f0ac4e'), 5); c.strokeStyle = 'rgba(150,80,20,.5)'; c.lineWidth = 3; for (const x of [-12, -4, 4, 12]) { c.beginPath(); c.moveTo(x * 0.7, 18); c.lineTo(x * 1.6, 44); c.stroke(); } body(c, () => rr(c, -17, 0, 34, 12, 5), '#ff7a8a', 4); c.restore(); },
    dust(c) { // a paint brush for dusting sand away; its tip is at −36,34
      c.save(); c.rotate(0.8); body(c, () => rr(c, -10, -56, 20, 58, 9), lg(c, -10, 0, 10, 0, '#ffb36b', '#e8803a'), 4.6); body(c, () => rr(c, -15, -4, 30, 16, 4), '#cfd8ea', 4.4); body(c, () => { c.beginPath(); c.moveTo(-15, 12); c.lineTo(15, 12); c.quadraticCurveTo(22, 34, 6, 50); c.quadraticCurveTo(0, 42, -8, 50); c.quadraticCurveTo(-22, 34, -15, 12); c.closePath(); }, lg(c, 0, 12, 0, 50, '#fff0cc', '#e8c07a'), 4.4); c.restore(); },
    spatula(c) { c.save(); c.rotate(-0.55); body(c, () => rr(c, 14, -9, 44, 18, 9), lg(c, 0, -9, 0, 9, '#ff9a6b', '#e8623a'), 4.6); body(c, () => rr(c, -58, -11, 74, 22, 11), lg(c, 0, -11, 0, 11, '#ffffff', '#c6d2e8'), 4.6); c.restore(); },
    knife(c) { c.save(); c.rotate(0.5); body(c, () => rr(c, -9, -56, 18, 44, 8), lg(c, -9, 0, 9, 0, '#ffb36b', '#e8803a'), 4.6); body(c, () => { c.beginPath(); c.moveTo(-10, -14); c.lineTo(11, -14); c.lineTo(11, 40); c.quadraticCurveTo(6, 54, -10, 56); c.closePath(); }, lg(c, -10, 0, 11, 0, '#ffffff', '#b9c7e0'), 4.6); c.restore(); },
  };

  // ---------- clothes, about 120 × 120 around 0,0; they hang from their top edge at y = −56 ----------
  const PATS = {
    plain() {}, stripes(c, b) { c.fillStyle = b; for (let y = -60; y < 70; y += 24) c.fillRect(-80, y, 160, 11); }, dots(c, b) { c.fillStyle = b; for (let j = 0; j < 7; j++) for (let i = -4; i < 5; i++) { dot(c, i * 24 + (j % 2 ? 12 : 0), -60 + j * 21, 5.6); c.fill(); } },
    stars(c, b) { c.fillStyle = b; for (let j = 0; j < 5; j++) for (let i = -3; i < 4; i++) { star(c, i * 32 + (j % 2 ? 16 : 0), -54 + j * 28, 9, 0.5); c.fill(); } }, hearts(c, b) { c.fillStyle = b; for (let j = 0; j < 5; j++) for (let i = -3; i < 4; i++) { heart(c, i * 30 + (j % 2 ? 15 : 0), -54 + j * 27, 7.4); c.fill(); } },
    zig(c, b) { c.strokeStyle = b; c.lineWidth = 7; c.lineJoin = 'miter'; for (let y = -58; y < 80; y += 27) { c.beginPath(); for (let i = 0; i < 12; i++) c.lineTo(-84 + i * 15, y + (i % 2 ? 11 : 0)); c.stroke(); } },
  };
  const CUT = {
    shirt(c) { c.beginPath(); c.moveTo(-24, -56); c.quadraticCurveTo(0, -38, 24, -56); c.lineTo(62, -36); c.lineTo(48, -2); c.lineTo(34, -8); c.lineTo(36, 52); c.quadraticCurveTo(0, 60, -36, 52); c.lineTo(-34, -8); c.lineTo(-48, -2); c.lineTo(-62, -36); c.closePath(); },
    shorts(c) { c.beginPath(); c.moveTo(-40, -56); c.lineTo(40, -56); c.lineTo(52, 34); c.lineTo(8, 40); c.lineTo(0, -10); c.lineTo(-8, 40); c.lineTo(-52, 34); c.closePath(); },
    dress(c) { c.beginPath(); c.moveTo(-26, -56); c.quadraticCurveTo(0, -36, 26, -56); c.lineTo(34, -34); c.lineTo(22, -8); c.quadraticCurveTo(40, 20, 56, 50); c.quadraticCurveTo(0, 68, -56, 50); c.quadraticCurveTo(-40, 20, -22, -8); c.lineTo(-34, -34); c.closePath(); },
    sock(c) { c.beginPath(); c.moveTo(-20, -56); c.lineTo(18, -56); c.lineTo(18, 6); c.bezierCurveTo(18, 24, 14, 34, -4, 44); c.bezierCurveTo(-24, 56, -46, 52, -48, 32); c.bezierCurveTo(-50, 16, -34, 12, -26, 6); c.quadraticCurveTo(-20, 0, -20, -10); c.closePath(); },
    cap(c) { c.beginPath(); c.moveTo(-46, 14); c.bezierCurveTo(-48, -58, 40, -62, 42, 10); c.bezierCurveTo(62, 10, 74, 20, 70, 28); c.quadraticCurveTo(20, 18, -46, 24); c.closePath(); },
  };
  // o: { k, col, pat, pc (its colour), dirt 0…1 }
  function wear(c, o, lw = 5) {
    const p = () => CUT[o.k](c); p(); c.lineJoin = 'round'; c.fillStyle = lg(c, 0, -56, 0, 56, css(light(o.col, 0.16)), o.col, css(dark(o.col, 0.06))); c.fill(); c.save(); p(); c.clip(); PATS[o.pat || 'plain'](c, o.pc || '#fff');
    if (o.k === 'sock') { c.fillStyle = o.pc || '#fff'; c.fillRect(-24, -58, 46, 13); oval(c, -46, 34, 17, 20, 0.3); c.fill(); }
    if (o.dirt > 0.01) { c.globalAlpha = o.dirt; const m = o.k === 'sock' ? 0.55 : 1; blot(c, 14 * m, 16 * m, 17 * m, '#8a5f38', 3); blot(c, -16 * m, -16 * m, 13 * m, '#7a5230', 8); blot(c, -12, 36 * m, 11 * m, '#96683e', 5); }
    c.restore(); p(); c.lineWidth = lw; c.strokeStyle = LN; c.stroke();
    if (o.k === 'shorts') { c.lineWidth = 3; c.beginPath(); c.moveTo(-41, -44); c.lineTo(41, -44); c.stroke(); } if (o.k === 'sock') { c.lineWidth = 2.6; c.beginPath(); c.moveTo(-20, -44); c.lineTo(18, -44); c.stroke(); }
  }

  // ---------- a round cake ----------
  // Units: radius R, height H; the middle of its foot is 0,0, y grows downwards; k = how much of the top we see.
  // An angle of 0 points towards us and grows to the right; rot turns the whole cake.
  const SU = 1500, SV = 260, TT = 600, IU = 240, IV = 260;
  const crumbs = (c, x, y, w, h, col, n, seed) => { for (let i = 0; i < n; i++) { c.fillStyle = css(P.rnd(i + seed) > 0.45 ? dark(col, 0.16) : light(col, 0.45), 0.55); oval(c, x + w * P.rnd(i * 3 + seed), y + h * P.rnd(i * 5 + seed + 9), 2 + 4 * P.rnd(i + seed + 3), 1.6 + 2.6 * P.rnd(i + seed + 6)); c.fill(); } };
  class Cake {
    constructor(o = {}) {
      Object.assign(this, { R: 150, H: 128, k: 0.33, rot: 0, layers: ['#ffd98a', '#ffb3cf', '#a9dcff'], fill: '#fffaf0', cream: '', items: [], drips: [], glaze: '', ...o });
      this.side = canvas(SU, SV); this.top = canvas(TT, TT); this.ins = canvas(IU, IV); this.gs = new Float32Array(60 * 6); this.gt = new Float32Array(14 * 14); const col = this.cream; this.naked(); if (col) this.frost(col);
    }
    // the bare sponge with cream between the layers
    bands(c, W, V, seed, sp) {
      const n = this.layers.length, h = V / n; this.layers.forEach((col, i) => { const y = V - (i + 1) * h; c.fillStyle = lg(c, 0, y, 0, y + h, css(light(col, 0.18)), col, css(dark(col, 0.1))); c.fillRect(0, y, W, h + 1); crumbs(c, 0, y + 5, W, h - 10, col, Math.round(W / 9), seed + i * 50); });
      for (let i = 1; i < n; i++) { const y = V - i * h; c.fillStyle = css(dark(this.fill, 0.12)); c.beginPath(); c.moveTo(0, y); const q = sp || 50; for (let x = 0; x <= W; x += q) c.quadraticCurveTo(x + q / 2, y + 17, x + q, y + 9); c.lineTo(W, y - 8); c.lineTo(0, y - 8); c.fill(); c.fillStyle = this.fill; c.fillRect(0, y - 9, W, 17); }
    }
    naked() {
      this.cream = ''; this.gs.fill(0); this.gt.fill(0); this.bands(this.side.getContext('2d'), SU, SV, 3); const c = this.top.getContext('2d'), col = this.layers[this.layers.length - 1]; c.clearRect(0, 0, TT, TT); c.fillStyle = css(light(col, 0.12)); c.fillRect(0, 0, TT, TT); crumbs(c, 0, 0, TT, TT, col, 260, 77); this.inside();
    }
    inside() { // what a cut shows: x from the middle to the rim
      const c = this.ins.getContext('2d'), n = this.layers.length; this.bands(c, IU, IV, 11, 60); c.fillStyle = 'rgba(60,20,60,.05)'; c.fillRect(0, 0, 26, IV); if (this.cream) { const q = this.cream === 'rainbow' ? '#fff3fa' : this.cream; c.fillStyle = q; c.fillRect(IU - 15, 0, 15, IV); c.fillRect(0, 0, IU, 17); c.fillStyle = css(dark(q, 0.1), 0.7); c.fillRect(IU - 17, 14, 2.4, IV); } if (this.glaze) { c.fillStyle = this.glaze; c.fillRect(0, 0, IU, 9); } return n;
    }
    // cream everywhere at once
    frost(col) {
      this.cream = col; Cake.coatSide(this.side.getContext('2d'), col); Cake.coatTop(this.top.getContext('2d'), col); this.gs.fill(1); this.gt.fill(1); this.inside(); return this;
    }
    static coatSide(c, col) {
      c.fillStyle = lg(c, 0, 0, 0, SV, css(light(col, 0.3)), col, css(dark(col, 0.07))); c.fillRect(0, 0, SU, SV);
      for (let i = 0; i < 15; i++) { const y = SV * ((i + 0.5) / 15); c.fillStyle = css(light(col, 0.55), 0.5); c.fillRect(0, y, SU, 3); c.fillStyle = css(dark(col, 0.16), 0.28); c.fillRect(0, y + 5, SU, 3); }
    }
    static coatTop(t, col) {
      t.fillStyle = css(light(col, 0.16)); t.fillRect(0, 0, TT, TT); for (let i = 0; i < 11; i++) { const r = TT * 0.5 * ((i + 0.6) / 11); dot(t, TT / 2, TT / 2, r); t.lineWidth = 4; t.strokeStyle = css(light(col, 0.6), 0.55); t.stroke(); dot(t, TT / 2, TT / 2, r + 5); t.lineWidth = 3; t.strokeStyle = css(dark(col, 0.16), 0.22); t.stroke(); }
    }
    // which place of the cake lies under a point? → {top, x, y} or {side, a, v}, or null
    spot(x, y) {
      const { R, H, k, rot } = this, z = (y + H) / k; if (Math.hypot(x, z) <= R) { const a = -rot; return { top: true, x: (x * Math.cos(a) + z * Math.sin(a)) / R, y: (z * Math.cos(a) - x * Math.sin(a)) / R, r: Math.hypot(x, z) / R, a: Math.atan2(x, z) - rot }; }
      if (Math.abs(x) > R) return null; const p = Math.asin(x / R), y0 = -H + R * k * Math.cos(p), v = (y - y0) / H; return v < -0.1 || v > 1.12 ? null : { side: true, a: p - rot, v: clamp(v, 0, 1), p };
    }
    // the spatula at a point: a broad stroke of cream; → how much of the sponge it covered
    smear(x, y, col, w = 44) {
      const q = this.spot(x, y); if (!q) return 0; let got = 0; this.cream = this.cream || col;
      const strip = Cake.strip(col); if (q.top || q.side) return this.stroke_(q, w, strip);
      return got;
    }
    // one broad stroke of cream in a colour
    static strip(col) { return (c, cx, cy, a, b, rot) => { c.save(); c.translate(cx, cy); if (rot) c.rotate(rot); c.fillStyle = css(col, 0.9); oval(c, 0, 0, a, b); c.fill(); c.fillStyle = css(light(col, 0.12), 0.95); oval(c, 0, -b * 0.08, a * 0.9, b * 0.82); c.fill(); for (const [d, hue] of [[-0.62, light(col, 0.65)], [-0.2, light(col, 0.5)], [0.3, light(col, 0.4)], [-0.44, dark(col, 0.13)], [0.06, dark(col, 0.12)], [0.62, dark(col, 0.16)]]) { c.fillStyle = css(hue, 0.42); c.fillRect(-a * Math.sqrt(1 - d * d) * 0.86, b * d, a * Math.sqrt(1 - d * d) * 1.72, 3); } c.restore(); }; }
    stroke_(q, w, strip) {
      let got = 0; if (q.top) {
        const c = this.top.getContext('2d'), r = (w * 0.62 / this.R) * TT * 0.5, X = (q.x * 0.5 + 0.5) * TT, Y = (q.y * 0.5 + 0.5) * TT; strip(c, X, Y, r * 1.25, r, Math.atan2(q.x, q.y) * -1); this.seen_(1, X, Y, r * 1.25, r, Math.atan2(q.x, q.y) * -1);
        const s = 14, m = (w * 0.62) / this.R; for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const gx = ((i + 0.5) / s) * 2 - 1, gy = ((j + 0.5) / s) * 2 - 1; if (Math.hypot(gx, gy) < 1.02 && Math.hypot(gx - q.x, gy - q.y) < m * 1.05 && !this.gt[j * s + i]) { this.gt[j * s + i] = 1; got++; } }
        if (q.r > 0.8) got += this.side_(q.a, 0.02, w, strip);
      } else { got += this.side_(q.a, q.v, w, strip); if (q.v < 0.2) { const X = (Math.sin(q.a) * 0.47 + 0.5) * TT, Y = (Math.cos(q.a) * 0.47 + 0.5) * TT; strip(this.top.getContext('2d'), X, Y, TT * 0.09, TT * 0.045, -q.a); this.seen_(1, X, Y, TT * 0.09, TT * 0.045, -q.a); } }
      return got;
    }
    side_(a, v, w, strip) {
      const c = this.side.getContext('2d'), u = (((a / TAU) % 1) + 1) % 1, A = ((w * 0.72) / (TAU * this.R)) * SU, B = ((w * 0.56) / this.H) * SV; for (const d of [-1, 0, 1]) { const X = (u + d) * SU; if (X > -A && X < SU + A) { strip(c, X, v * SV, A, B, 0); this.seen_(0, X, v * SV, A, B, 0); } }
      let got = 0; const gw = 60, gh = 6, da = (w * 0.8) / this.R; for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { let d = Math.abs((i + 0.5) / gw - u) * TAU; if (d > Math.PI) d = TAU - d; if (d < da && Math.abs((j + 0.5) / gh - v) < (w * 0.62) / this.H && !this.gs[j * gw + i]) { this.gs[j * gw + i] = 1; got++; } } return got;
    }
    // gives the memory of its pictures back; the cake cannot be drawn after that
    free() { for (const n of ['side', 'top', 'ins', 'ms', 'mt']) if (this[n]) this[n].width = this[n].height = 0; }
    // cream on every place that has none yet
    fillUp(col) {
      this.cream = this.cream || col; const rest = (to, seen, paint) => { const o = canvas(to.width, to.height), c = o.getContext('2d'); paint(c); if (seen) { c.globalCompositeOperation = 'destination-out'; c.drawImage(seen, 0, 0, o.width, o.height); } to.getContext('2d').drawImage(o, 0, 0); };
      rest(this.side, this.ms, (c) => Cake.coatSide(c, col)); rest(this.top, this.mt, (c) => Cake.coatTop(c, col)); this.ms = this.mt = null; this.gs.fill(1); this.gt.fill(1); this.inside(); return this;
    }
    // the same strokes in small, to know exactly where the sponge still shows
    seen_(top, X, Y, a, b, rot) { const n = top ? 'mt' : 'ms', m = this[n] = this[n] || canvas(top ? TT / 4 : SU / 4, top ? TT / 4 : SV / 4), c = m.getContext('2d'); c.save(); c.scale(0.25, 0.25); c.translate(X, Y); if (rot) c.rotate(rot); oval(c, 0, 0, a * 0.93, b * 0.9); c.fillStyle = '#000'; c.fill(); c.restore(); }
    get done() { let n = 0, all = 0; for (const v of this.gs) { n += v; all++; } for (let j = 0; j < 14; j++) for (let i = 0; i < 14; i++) if (Math.hypot(((i + 0.5) / 14) * 2 - 1, ((j + 0.5) / 14) * 2 - 1) < 0.97) { n += this.gt[j * 14 + i]; all++; } return n / all; }
    // glaze: a pool on the top, and drops that run down the side
    pour(col, r) { const c = this.top.getContext('2d'); this.glaze = col; c.save(); c.translate(TT / 2, TT / 2); c.beginPath(); for (let i = 0; i <= 40; i++) { const a = (i / 40) * TAU, q = r >= 1 ? TT * 0.51 : TT * 0.5 * r * (1 + 0.05 * Math.sin(a * 5 + r * 3) + 0.03 * Math.sin(a * 9)); c.lineTo(Math.sin(a) * q, Math.cos(a) * q); } c.closePath(); c.fillStyle = col; c.fill(); c.clip(); c.fillStyle = css(light(col, 0.5), 0.5); oval(c, -TT * 0.12, -TT * 0.16, TT * 0.16 * r, TT * 0.05 * r, -0.5); c.fill(); c.restore(); if (r >= 1) this.inside(); }
    drip(a, len = rand(0.3, 0.7), w = rand(15, 24)) { this.drips.push({ a, v: 0, len, w }); }
    flow(dt) { // lets the drops run; → true while something moves
      let on = false; const c = this.side.getContext('2d'), col = this.glaze; for (const d of this.drips) { if (d.v >= d.len) continue; on = true; const v0 = d.v; d.v = Math.min(d.len, d.v + dt * (0.5 * (1 - d.v / (d.len * 1.15)) + 0.05)); const u = (((d.a / TAU) % 1) + 1) % 1, w = (d.w / (TAU * this.R)) * SU; for (const q of [-1, 0, 1]) { const x = (u + q) * SU; if (x < -w * 2 || x > SU + w * 2) continue; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - w * 1.5, -4); c.quadraticCurveTo(x - w * 0.5, 2, x - w * 0.5, 22); c.lineTo(x + w * 0.5, 22); c.quadraticCurveTo(x + w * 0.5, 2, x + w * 1.5, -4); c.fillStyle = col; c.fill(); c.beginPath(); c.moveTo(x, Math.max(0, v0 * SV - 6)); c.lineTo(x, d.v * SV); c.lineWidth = w * (1 + 0.16 * (d.v / d.len)); c.strokeStyle = col; c.stroke(); if (d.v >= d.len) { c.beginPath(); c.moveTo(x - w * 0.2, 16); c.lineTo(x - w * 0.2, d.v * SV - 4); c.lineWidth = w * 0.2; c.strokeStyle = 'rgba(255,255,255,.55)'; c.stroke(); } } } return on;
    }
    // toppings: { on: 'top', r } or { on: 'side', v } or { on: 'foot' }, a = angle, s = size, draw(c, t), pop
    add(o) { this.items.push({ on: 'top', a: 0, r: 0, v: 0.5, s: 1, pop: 1, ...o }); return this.items[this.items.length - 1]; }
    ring(n, o, off = 0) { for (let i = 0; i < n; i++) this.add({ ...o, a: off + (i / n) * TAU }); return this; }
    place(q) { const { R, H, k } = this, p = q.a + this.rot, s = Math.sin(p), z = Math.cos(p); return q.on === 'top' ? [q.r * R * s, -H + q.r * R * k * z, q.r * z] : q.on === 'foot' ? [R * 1.02 * s, R * 1.02 * k * z, z] : [R * s, -H + q.v * H + R * k * z, z]; }
    draw(c, t = 0, o = {}) { this.part(c, t, 0, TAU, o); }
    // the piece between two angles (of the cake); everything = the whole cake
    part(c, t, a0, a1, o = {}) {
      const { R, H, k, rot } = this, whole = a1 - a0 > TAU - 0.001, ry = R * k, p0 = a0 + rot, p1 = a1 + rot, line = o.line || css(dark(this.cream && this.cream !== 'rainbow' ? this.cream : this.layers[0], 0.5));
      const inP = (a) => { if (whole) return true; const d = (((a - a0) % TAU) + TAU) % TAU; return d <= a1 - a0; };
      // the two cut faces
      if (!whole) for (const [p, vis] of [[p0, Math.sin(p0) > 0], [p1, Math.sin(p1) < 0]]) if (vis) { const x = R * Math.sin(p), y = ry * Math.cos(p); c.save(); c.transform(x / IU, y / IU, 0, H / IV, 0, -H); c.drawImage(this.ins, 0, 0); c.restore(); c.beginPath(); c.moveTo(0, -H); c.lineTo(x, y - H); c.lineTo(x, y); c.lineTo(0, 0); c.closePath(); c.fillStyle = `rgba(70,20,60,${p === p0 ? 0.05 : 0.12})`; c.fill(); ink(c, 3.6, line); }
      // the side: narrow strips of the picture around it
      const segs = []; for (const s of [-TAU, 0, TAU]) { const b0 = Math.max(-Math.PI / 2, (whole ? -Math.PI / 2 : ((((p0 + Math.PI) % TAU) + TAU) % TAU) - Math.PI + s)), b1 = Math.min(Math.PI / 2, whole ? Math.PI / 2 : ((((p0 + Math.PI) % TAU) + TAU) % TAU) - Math.PI + s + (a1 - a0)); if (b1 > b0 + 0.001) segs.push([b0, b1]); if (whole) break; }
      for (const [b0, b1] of segs) {
        const path = () => { c.beginPath(); for (let i = 0; i <= 24; i++) { const p = lerp(b0, b1, i / 24); c.lineTo(R * Math.sin(p), ry * Math.cos(p)); } for (let i = 24; i >= 0; i--) { const p = lerp(b0, b1, i / 24); c.lineTo(R * Math.sin(p), -H + ry * Math.cos(p)); } c.closePath(); };
        c.save(); path(); c.clip(); const n = Math.max(2, Math.ceil((b1 - b0) / (o.step || 0.13)));
        for (let i = 0; i < n; i++) { const q0 = lerp(b0, b1, i / n), q1 = lerp(b0, b1, (i + 1) / n), x0 = R * Math.sin(q0), x1 = R * Math.sin(q1), y0 = ry * Math.cos(q0), y1 = ry * Math.cos(q1), u = ((((q0 - rot) / TAU) % 1) + 1) % 1, sw = ((q1 - q0) / TAU) * SU; let sx = u * SU, w = sw, dx = 0; while (w > 0.5) { const e = Math.min(w, SU - sx); if (e < 0.5) { sx = 0; continue; } c.save(); c.transform((x1 - x0) / sw, (y1 - y0) / sw, 0, H / SV, x0, -H + y0); c.drawImage(this.side, sx, 0, Math.min(e + 2, SU - sx), SV, dx, 0, Math.min(e + 2, SU - sx), SV); c.restore(); w -= e; dx += e; sx = 0; } }
        c.fillStyle = lg(c, -R, 0, R, 0, 'rgba(80,20,70,.3)', 'rgba(80,20,70,.05)', 'rgba(255,255,255,.22)', 'rgba(255,255,255,0)', 'rgba(80,20,70,.08)', 'rgba(80,20,70,.34)'); c.fillRect(-R, -H - ry, R * 2, H + ry * 2); c.restore(); path(); ink(c, 3.6, line);
      }
      for (const q of this.items) if (q.on === 'side' && inP(q.a)) { const [x, y, z] = this.place(q); if (z > 0.08) { c.save(); c.translate(x, y); c.scale(q.s * q.pop * Math.max(0.25, z), q.s * q.pop); q.draw(c, t); c.restore(); } }
      // the top
      const sec = () => { c.beginPath(); if (whole) c.ellipse(0, 0, R, R, 0, 0, TAU); else { c.moveTo(0, 0); for (let i = 0; i <= 30; i++) { const p = lerp(p0, p1, i / 30); c.lineTo(R * Math.sin(p), R * Math.cos(p)); } c.closePath(); } };
      c.save(); c.translate(0, -H); c.scale(1, k); c.save(); sec(); c.clip(); c.save(); c.rotate(-rot); c.drawImage(this.top, -R, -R, R * 2, R * 2); c.restore(); c.fillStyle = lg(c, -R, -R, R, R, 'rgba(255,255,255,.26)', 'rgba(255,255,255,0)', 'rgba(80,20,70,.12)'); c.fillRect(-R, -R, R * 2, R * 2); c.restore(); sec(); c.restore(); ink(c, 3.6, line);
      const l = this.items.filter((q) => q.on !== 'side' && inP(q.a)).map((q) => [q, this.place(q)]).sort((A, B) => A[1][2] - B[1][2]);
      for (const [q, [x, y, z]] of l) if (q.on === 'top' || z > -0.12) { c.save(); c.translate(x, y); c.scale(q.s * q.pop, q.s * q.pop); q.draw(c, t); c.restore(); }
      if (o.over) o.over(c);
    }
  }
  // a stand for the cake: its plate is at y = 0
  function cakeStand(c, R, k, h, col = '#ffffff', o = {}) {
    const ry = R * k; if (h > 0) { body(c, () => { c.beginPath(); c.moveTo(-R * 0.16, 0); c.bezierCurveTo(-R * 0.1, h * 0.6, -R * 0.2, h * 0.8, -R * 0.52, h); c.quadraticCurveTo(0, h + ry * 0.62, R * 0.52, h); c.bezierCurveTo(R * 0.2, h * 0.8, R * 0.1, h * 0.6, R * 0.16, 0); c.closePath(); }, lg(c, -R * 0.4, 0, R * 0.4, 0, css(dark(col, 0.16)), col, css(dark(col, 0.2))), 5); }
    const d = h > 0 ? 15 : 9; oval(c, 0, d, R, ry); c.fillStyle = css(dark(col, 0.2)); c.fill(); ink(c, 5); oval(c, 0, 0, R, ry); c.fillStyle = lg(c, -R, 0, R, 0, css(dark(col, 0.05)), '#ffffff', css(dark(col, 0.1))); c.fill(); ink(c, 5); oval(c, 0, 0, R * 0.9, ry * 0.88); c.lineWidth = 3; c.strokeStyle = css(o.rim || '#ffb7d6'); c.stroke();
  }

  // ---------- things to put on a cake; the foot is at 0,0, about 60 units wide ----------
  function dollop(c, col = '#ffffff', s = 1) { // a little mountain of cream
    c.save(); c.scale(s, s); const L = css(dark(col, 0.34)), p = () => { c.beginPath(); c.moveTo(-26, -5); c.bezierCurveTo(-32, -26, -10, -26, 5, -52); c.bezierCurveTo(8, -30, 33, -24, 26, -5); c.quadraticCurveTo(20, 8, 0, 8); c.quadraticCurveTo(-20, 8, -26, -5); c.closePath(); }; p(); c.fillStyle = lg(c, -26, 0, 26, 0, css(light(col, 0.65)), col, css(dark(col, 0.13))); c.fill(); c.save(); c.clip(); for (const [x, u, w] of [[-18, -8, 7], [-3, 0, 7], [13, 7, 7]]) { c.beginPath(); c.moveTo(5, -52); c.bezierCurveTo(u, -30, x - 6, -20, x, 10); c.lineWidth = w; c.strokeStyle = css(light(col, 0.75), 0.75); c.stroke(); c.beginPath(); c.moveTo(6, -50); c.bezierCurveTo(u + 6, -30, x + 1, -20, x + 7, 10); c.lineWidth = 2; c.strokeStyle = css(dark(col, 0.24), 0.65); c.stroke(); } c.restore(); p(); ink(c, 2.8, L); c.restore();
  }
  const small = (f, s, y) => (c, t) => { c.save(); c.translate(0, y || 0); c.scale(s, s); f(c, t); c.restore(); };
  const slice = (skin, pith, meat, seeds) => (c) => { c.save(); c.translate(0, -24); c.rotate(0.16); dot(c, 0, 0, 27); c.fillStyle = skin; c.fill(); ink(c, 3.4); dot(c, 0, 0, 22.5); c.fillStyle = pith; c.fill(); if (seeds) { dot(c, 0, 0, 20); c.fillStyle = meat; c.fill(); oval(c, 0, 0, 7, 8); c.fillStyle = '#f7fbd8'; c.fill(); c.fillStyle = '#3a2638'; for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; oval(c, Math.cos(a) * 12, Math.sin(a) * 12, 2.4, 1.5, a); c.fill(); } } else { c.fillStyle = meat; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.beginPath(); c.moveTo(Math.cos(a + 0.39) * 3, Math.sin(a + 0.39) * 3); c.arc(0, 0, 19.5, a + 0.07, a + 0.71); c.closePath(); c.fill(); } } c.restore(); };
  const ball = (col) => (c) => { const q = c.createRadialGradient(-7, -26, 2, 0, -18, 21); q.addColorStop(0, css(light(col, 0.75))); q.addColorStop(0.4, col); q.addColorStop(1, css(dark(col, 0.3))); dot(c, 0, -18, 19); c.fillStyle = q; c.fill(); ink(c, 3.2, css(dark(col, 0.5))); };
  const TOPS = {
    berry: { n: 'فراولة', many: 'فراولات', c: '#f0304f', draw: small(SWEET.berry, 0.92, -14) }, cherry: { n: 'كرزة', many: 'كرزات', c: '#d81f3f', draw: small(SWEET.cherry, 0.84, -2) },
    kiwi: { n: 'كيوي', c: '#8fce4a', draw: slice('#9a6b3a', '#c6e88a', '#8fce4a', true) }, orange: { n: 'برتقال', c: '#ff9a2e', draw: slice('#ff9a2e', '#fff1d0', '#ffb54a') },
    blue: { n: 'توت', c: '#5b6fd6', draw(c) { for (const [x, y] of [[-13, -13], [13, -13], [0, -30]]) { const q = c.createRadialGradient(x - 4, y - 5, 1, x, y, 15); q.addColorStop(0, '#b9c6ff'); q.addColorStop(0.45, '#5f74e0'); q.addColorStop(1, '#33409a'); dot(c, x, y, 14); c.fillStyle = q; c.fill(); ink(c, 3, '#2a2f78'); star(c, x + 2, y - 3, 5, 0.5); c.fillStyle = '#2a2f78'; c.fill(); } } },
    choc: { n: 'شوكولاتة', c: '#7a4528', draw: ball('#8a5030') }, star: { n: 'نجمة', many: 'نجمات', c: '#ffd23f', draw: small(SWEET.star, 0.74, -26) }, heart: { n: 'قلب', many: 'قلوب', c: '#ff6fb0', draw: small(SWEET.heart, 0.74, -26) },
    dollop: { n: 'كريمة', c: '#fff6fb', draw: (c) => dollop(c, '#fff6fb') }, flower: { n: 'زهرة', many: 'زهور', c: '#ff8fbd', draw(c) { c.save(); c.translate(0, -20); flower(c, 0, 0, 30, dark('#ff8fbd', 0.4), '#ffe27a', 5, 0.2); flower(c, 0, 0, 27, '#ff9cc8', '#ffe27a', 5, 0.2); c.restore(); } },
    candy: { n: 'حلوى', c: '#6fd0ff', draw(c) { c.save(); c.translate(0, -20); for (const s of [-1, 1]) body(c, () => { c.beginPath(); c.moveTo(s * 15, 0); c.lineTo(s * 34, -13); c.quadraticCurveTo(s * 28, 0, s * 34, 13); c.closePath(); }, '#ff9ccb', 3.4); dot(c, 0, 0, 18); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff5f8a'; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -4, 18, -24); c.lineTo(32, -10); c.quadraticCurveTo(14, 4, 0, 0); c.fill(); } c.restore(); dot(c, 0, 0, 18); ink(c, 3.4); c.restore(); } },
  };
  // a candle; foot at 0,0; lit 0…1
  function candle(c, col, t, lit = 1, i = 0) {
    body(c, () => rr(c, -7, -66, 14, 70, 5), '#fff', 3.6); c.save(); rr(c, -7, -66, 14, 70, 5); c.clip(); c.strokeStyle = col; c.lineWidth = 6; for (let j = 0; j < 7; j++) { c.beginPath(); c.moveTo(-10, -60 + j * 14); c.lineTo(10, -69 + j * 14); c.stroke(); } c.restore(); c.strokeStyle = LN; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -66); c.lineTo(1, -75); c.stroke();
    if (lit > 0.02) { const f = (Math.sin(t * 13 + i) * 1.6 + Math.sin(t * 23 + i * 2) * 1.1) * lit; const q = c.createRadialGradient(0, -88, 2, 0, -88, 52); q.addColorStop(0, `rgba(255,225,120,${0.7 * lit})`); q.addColorStop(1, 'rgba(255,200,90,0)'); c.fillStyle = q; dot(c, 0, -88, 52); c.fill(); for (const [s, k] of [[1, '#ff9a2e'], [0.68, '#ffd94a'], [0.36, '#fffbe0']]) { const z = s * lit; c.fillStyle = k; c.beginPath(); c.moveTo(f, -75 - 34 * z); c.bezierCurveTo(12 * z + f * 0.4, -75 - 16 * z, 11 * z, -73, 0, -73); c.bezierCurveTo(-11 * z, -73, -12 * z + f * 0.4, -75 - 16 * z, f, -75 - 34 * z); c.fill(); } }
  }

  // an emoji in any size, sharp (App.FX.emojiImg is only 96 dots wide); x, y = its middle
  const EMO = new Map();
  // a crumpled ball of paper, about 56 across around 0,0
  function paper(c, a = '#ffffff', b = '#c3cde0') { const p = [[-26, -8], [-19, -20], [-6, -25], [5, -23], [18, -19], [26, -5], [24, 9], [15, 20], [3, 25], [-10, 23], [-22, 15], [-27, 3]], way = () => { c.beginPath(); p.forEach(([x, y], i) => { const [u, v] = p[(i + 1) % p.length]; if (!i) c.moveTo((x + p[11][0]) / 2, (y + p[11][1]) / 2); c.quadraticCurveTo(x, y, (x + u) / 2, (y + v) / 2); }); c.closePath(); }; body(c, way, lg(c, -22, -24, 20, 24, a, a, b), 4); c.save(); way(); c.clip(); for (const [q, al] of [[[[-26, -8], [-4, -8], [-10, 23], [-28, 8]], 0.3], [[[18, -19], [6, 2], [26, 9], [30, -8]], 0.42], [[[6, 2], [3, 25], [24, 12]], 0.62]]) { c.beginPath(); for (const [x, y] of q) c.lineTo(x, y); c.closePath(); c.globalAlpha = al; c.fillStyle = b; c.fill(); } c.restore(); c.beginPath(); c.moveTo(-23, -9); c.lineTo(-4, -8); c.lineTo(5, -21); c.moveTo(-4, -8); c.lineTo(6, 2); c.lineTo(22, 7); c.moveTo(6, 2); c.lineTo(-1, 21); c.moveTo(-4, -8); c.lineTo(-13, 9); c.lineTo(-22, 8); ink(c, 2.4, css(dark(b, 0.22))); }
  function emoji(c, e, x, y, s, rot = 0) { let k = EMO.get(e); if (!k) { k = canvas(320, 320); const q = k.getContext('2d'); q.font = '250px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(e, 160, 178); if (EMO.size > 40) EMO.delete(EMO.keys().next().value); EMO.set(e, k); } const z = s * 1.28; if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(k, -z / 2, -z / 2, z, z); c.restore(); } else c.drawImage(k, x - z / 2, y - z / 2, z, z); }

  // a gold coin with a star; spin = how far it has turned · a glass jar whose foot is at 0,0, with n coins in it
  function coin(c, r, spin = 0) { const k = Math.max(0.12, Math.abs(Math.cos(spin))); c.save(); c.scale(k, 1); body(c, () => dot(c, 0, 0, r), lg(c, -r, -r, r, r, '#fff0a0', '#ffc72e', '#f0a012'), r * 0.14); dot(c, 0, 0, r * 0.72); c.lineWidth = r * 0.1; c.strokeStyle = 'rgba(190,110,10,.55)'; c.stroke(); star(c, 0, 0, r * 0.5, 0.48); c.fillStyle = '#fff6c8'; c.fill(); c.restore(); }
  function jar(c, n, t = 0, o = {}) { const w = 58, h = 128, p = () => { c.beginPath(); c.moveTo(-w * 0.78, -h); c.lineTo(-w * 0.78, -h + 10); c.quadraticCurveTo(-w, -h + 22, -w, -h + 40); c.lineTo(-w, -14); c.quadraticCurveTo(-w, 0, -w + 14, 0); c.lineTo(w - 14, 0); c.quadraticCurveTo(w, 0, w, -14); c.lineTo(w, -h + 40); c.quadraticCurveTo(w, -h + 22, w * 0.78, -h + 10); c.lineTo(w * 0.78, -h); c.closePath(); };
    oval(c, 0, 2, w * 1.15, 12); c.fillStyle = 'rgba(80,40,60,.16)'; c.fill(); p(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.save(); p(); c.clip(); for (let i = 0; i < n; i++) { c.save(); c.translate(((i % 3) - 1) * 32 + (Math.floor(i / 3) % 2 ? 11 : -5), -20 - Math.floor(i / 3) * 21); c.rotate((i * 1.7) % 1 - 0.5); c.scale(1, 0.78); coin(c, 20); c.restore(); } c.restore(); p(); c.lineJoin = 'round'; ink(c, 5.5); c.beginPath(); c.moveTo(-w * 0.66, -h + 46); c.lineTo(-w * 0.66, -30); c.lineWidth = 8; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); body(c, () => rr(c, -w * 0.88, -h - 12, w * 1.76, 18, 8), o.col || '#ff8fae', 5); heart(c, 0, -52, 17); c.fillStyle = o.col || '#ff8fae'; c.fill(); ink(c, 3.6); }

  // ---------- rooms ----------
  // tiles on a wall (for bathrooms, kitchens, the car wash)
  function tiles(c, x, y, w, h, z, a, b, grout = 'rgba(255,255,255,.75)') { c.fillStyle = lg(c, 0, y, 0, y + h, a, b); c.fillRect(x, y, w, h); c.strokeStyle = grout; c.lineWidth = Math.max(2, z * 0.05); c.beginPath(); for (let i = Math.floor(x / z) * z; i < x + w; i += z) { c.moveTo(i, y); c.lineTo(i, y + h); } for (let j = y; j < y + h; j += z) { c.moveTo(x, j); c.lineTo(x + w, j); } c.stroke(); }
  // a table or floor from y down, with a light edge
  function table(c, S, y, a, b) { c.fillStyle = 'rgba(80,40,90,.14)'; c.fillRect(0, y - S.min * 0.012, S.W, S.min * 0.02); c.fillStyle = lg(c, 0, y, 0, S.H, a, b); c.fillRect(0, y, S.W, S.H - y + 2); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, y, S.W, Math.max(4, S.min * 0.011)); }
  // «ting»: a small star of light
  const gleam = (puffs, x, y, r) => puffs.add({ kind: 'twinkle', x, y, r, r1: r * 0.4, col: '#ffffff', al: 1, life: 0.55 });

  // words and numbers on a canvas: thick, with an outline
  function text(c, s, x, y, size, col = '#fff', line = LN, w = 0.16) { c.save(); c.font = `800 ${size}px "Baloo Bhaijaan 2", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (line) { c.lineWidth = size * w; c.strokeStyle = line; c.strokeText(s, x, y + size * 0.06); } c.fillStyle = col; c.fillText(s, x, y + size * 0.06); c.restore(); }

  App.Kit = { emoji, paper, coin, jar, text, canvas, oval, dot, ink, near, Layer, blot, foam, jet, spray, hum, face, blinks, VEH, vehicle, mask, wheel, THE, friend, live, cheerUp, stand, sitAt, HAT, cook, TOOL, wear, CUT, Cake, cakeStand, dollop, TOPS, candle, tiles, table, gleam };
})();
