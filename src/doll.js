/* عالم الصغار — the doll engine: a hand-drawn girl with real moving hair, moods, poses and clothes.
   Units: the head is a ball of radius 100 centred at (0,0), y grows downwards, the feet are near y = 410.
   Hair is a 3D rope simulation (Verlet): locks lie on the head, drape over the shoulders, fly in a twirl,
   and can be brushed, cut, dyed, curled, tied, washed and dried. Everything is drawn on a 2D canvas. */
(function () {
  const { rand, pick } = App;
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => t * t * (3 - 2 * t);

  // ---------- colours ----------
  const hexCache = new Map();
  const rgb = (c) => {
    if (typeof c !== 'string') return c;
    let v = hexCache.get(c);
    if (!v) {
      const h = c.replace('#', ''), f = h.length === 3 ? h.replace(/./g, '$&$&') : h;
      v = [parseInt(f.slice(0, 2), 16), parseInt(f.slice(2, 4), 16), parseInt(f.slice(4, 6), 16)];
      hexCache.set(c, v);
    }
    return v;
  };
  const css = (c, a) => { c = rgb(c); return a == null ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
  const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };
  const INK = [58, 18, 66]; // shadows lean to plum, so nothing looks dirty
  const dark = (c, k) => mix(c, INK, k);
  const light = (c, k) => mix(c, [255, 255, 255], k);
  const vivid = (c, k) => { c = rgb(c); const m = (c[0] + c[1] + c[2]) / 3; return c.map((v) => clamp(v + (v - m) * k, 0, 255)); };

  // ---------- small drawing helpers ----------
  function blob(c, pts) { // smooth closed curve through points
    const n = pts.length;
    c.beginPath();
    c.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); }
    c.closePath();
  }
  function star(c, x, y, r, k = 0.45, n = 5, rot = 0) {
    c.beginPath();
    for (let i = 0; i < n * 2; i++) { const rr = i % 2 ? r * k : r, a = rot - Math.PI / 2 + (i * Math.PI) / n; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    c.closePath();
  }
  function heart(c, x, y, r) {
    c.beginPath();
    c.moveTo(x, y + r * 0.9);
    c.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.1, x, y - r * 0.35);
    c.bezierCurveTo(x + r * 0.8, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9);
    c.closePath();
  }
  function flower(c, x, y, r, col, mid, n = 5, rot = 0) {
    c.fillStyle = css(col);
    for (let i = 0; i < n; i++) { const a = rot + (i * TAU) / n; c.beginPath(); c.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.46, 0, TAU); c.fill(); }
    c.fillStyle = css(mid); c.beginPath(); c.arc(x, y, r * 0.36, 0, TAU); c.fill();
  }
  function bow(c, x, y, s, col, rot = 0) {
    const d = dark(col, 0.32), l = light(col, 0.3);
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.lineJoin = 'round'; c.lineWidth = 0.09; c.strokeStyle = css(d);
    for (const k of [-1, 1]) {
      c.fillStyle = css(dark(col, 0.12));
      c.beginPath(); c.moveTo(0, 0.05); c.quadraticCurveTo(k * 0.28, 0.5, k * 0.5, 1); c.lineTo(k * 0.66, 0.72); c.lineTo(k * 0.9, 0.8); c.quadraticCurveTo(k * 0.6, 0.3, 0, 0.05); c.fill(); c.stroke();
    }
    for (const k of [-1, 1]) {
      const g = c.createLinearGradient(0, -0.6, 0, 0.6);
      g.addColorStop(0, css(l)); g.addColorStop(0.55, css(col)); g.addColorStop(1, css(dark(col, 0.14)));
      c.fillStyle = g;
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(k * 0.35, -0.75, k * 1.15, -0.85, k * 1.1, -0.15); c.bezierCurveTo(k * 1.2, 0.55, k * 0.4, 0.55, 0, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(k * 0.22, -0.06); c.quadraticCurveTo(k * 0.55, -0.12, k * 0.78, -0.02); c.stroke();
    }
    c.fillStyle = css(col); c.beginPath(); c.ellipse(0, 0, 0.24, 0.27, 0, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.ellipse(-0.06, -0.09, 0.09, 0.06, -0.5, 0, TAU); c.fill();
    c.restore();
  }
  function gem(c, x, y, r, col) {
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff'); g.addColorStop(0.35, css(light(col, 0.25))); g.addColorStop(1, css(dark(col, 0.25)));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  }
  function twinkle(c, x, y, r, a, col = '#fff') {
    if (a <= 0.02) return;
    c.globalAlpha = a; c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
    c.globalAlpha = 1;
  }

  // ---------- hair ----------
  const HEAD_R = 105, SEG = 25, G = 2300, CHIN = 103;
  // half-width of the head at height y (soft chibi chin)
  const headW = (y) => {
    if (y < 18) { const t = (y - 18) / 117; return 99 * Math.sqrt(Math.max(0, 1 - t * t)); }
    const t = clamp((y - 18) / (CHIN - 18), 0, 1);
    return 99 * Math.pow(Math.max(0, 1 - Math.pow(t, 1.95)), 0.74);
  };
  const norm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  const slerp = (a, b, t) => {
    const d = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1), o = Math.acos(d);
    if (o < 1e-3) return a;
    const s = Math.sin(o), k = Math.sin((1 - t) * o) / s, m = Math.sin(t * o) / s;
    return [a[0] * k + b[0] * m, a[1] * k + b[1] * m, a[2] * k + b[2] * m];
  };
  const DEG = Math.PI / 180;

  class Lock {
    constructor(o) {
      Object.assign(this, { kind: 'top', s: 1, u: 0, w: 30, L: 380, min: 0.42, k: 0.02, z0: 0 }, o);
      this.n = this.kind === 'fringe' ? 6 : Math.max(4, Math.round(this.L / SEG) + 1);
      this.seg = this.kind === 'fringe' ? 20 : this.L / (this.n - 1);
      this.p = new Float32Array(this.n * 3);
      this.q = new Float32Array(this.n * 3);
      this.rest = new Float32Array(this.n * 3);
      this.from = null;
      this.pin = 2; this.len = 1; this.curl = 0; this.wet = 0; this.mess = 0; this.foam = 0; this.shine = 0;
      this.ph = rand(0, TAU); this.lum = rand(-0.05, 0.05);
      this.col = Array.from({ length: this.n }, () => [120, 80, 50]);
      this.front = false;
    }
    get m() { return clamp(Math.floor(this.len * (this.n - 1) + 1e-6) + 2, 2, this.n); } // simulated points
  }

  // where a lock lies on the head and how it falls, for a hair style. Returns the scalp path end (arc) and a fall function
  function restShape(k, style, out, n) {
    let root, end, fall;
    const s = k.s, u = k.u;
    if (k.kind === 'fringe') {
      root = norm3(k.a); end = norm3(k.b);
      const R = HEAD_R + 3 + (k.lift || 0);
      k.seg = (Math.acos(clamp(root[0] * end[0] + root[1] * end[1] + root[2] * end[2], -1, 1)) * R) / (n - 1);
      for (let i = 0; i < n; i++) {
        const t = i / (n - 1), v = slerp(root, end, t), rr = R + Math.max(0, t - 0.75) * 10;
        out[i * 3] = v[0] * rr; out[i * 3 + 1] = v[1] * rr; out[i * 3 + 2] = v[2] * rr;
      }
      return 1;
    }
    if (k.kind === 'top') {
      const a = lerp(40, 152, u) * DEG;
      root = [-s * 0.05, -Math.sin(a), Math.cos(a)];
    } else root = [Math.sin(k.b) * 0.22, -0.72, -0.62];
    root = norm3(root);
    const tied = style === 'pigs' || style === 'buns' || style === 'pony' || style === 'braids';
    let T = null;
    if (tied) {
      const side = k.kind === 'top' ? s : Math.sign(k.b) || 1;
      T = style === 'pigs' ? [side * 0.95, -0.36, -0.2] : style === 'braids' ? [side * 0.92, 0.36, 0.1] : style === 'buns' ? [side * 0.7, -0.72, -0.15] : [0.62, -0.72, -0.45];
      end = norm3(T);
      const spread = (k.kind === 'top' ? u - 0.5 : k.b * 0.35) * 0.16;
      end = norm3([end[0], end[1] + spread * 0.6, end[2] + spread]);
      const R = HEAD_R + 1, base = [end[0] * (R + 6), end[1] * (R + 6), end[2] * (R + 6)];
      const ox = Math.sin(k.ph * 3) * 9, oz = Math.cos(k.ph * 5) * 9;
      if (style === 'pigs') fall = (d) => { const v = Math.min(1, d / 60), q = Math.min(1, d / 260); return [base[0] + side * (34 * Math.sin(v * 1.5) + 10 * Math.sin(q * 3.1)) + ox * v * (1 + q), base[1] - 10 * Math.sin(v * 3.1) + d * (0.72 + 0.28 * v), base[2] + 26 * v + oz * v]; };
      else if (style === 'braids') fall = (d) => { const v = Math.min(1, d / 50); return [base[0] * (1 - 0.14 * v), base[1] + d, base[2] + 46 * v]; };
      else if (style === 'pony') fall = (d) => { const v = Math.min(1, d / 90), q = Math.min(1, d / 280); return [base[0] + 62 * Math.sin(v * 1.57) + 14 * Math.sin(q * 3.1) + ox * v * 1.3, base[1] - 34 * Math.sin(v * 3.1) + d * (0.4 + 0.6 * v), base[2] + 20 * v + oz * v]; };
      else fall = (d) => { const r = 20 * Math.max(0.2, 1 - d / 500), t = d / 14 + k.ph; return [base[0] + side * 12 + Math.cos(t) * r, base[1] - 14 + Math.sin(t) * r, base[2] + Math.cos(t * 0.7) * 10]; };
    } else if (k.kind === 'top') {
      const z = lerp(0.42, -0.62, u);
      end = norm3([s * 0.98, 0.1, z]);
      const ex = end[0] * HEAD_R, ey = end[1] * HEAD_R, ez = end[2] * HEAD_R;
      const zt = u < 0.45 ? lerp(56, 40, u / 0.45) : lerp(-40, -62, (u - 0.45) / 0.55); // in front of or behind the shoulder
      const xt = s * (u < 0.45 ? lerp(80, 90, u / 0.45) : lerp(100, 80, (u - 0.45) / 0.55));
      fall = (d) => { const v = Math.min(1, d / 210), q = d / 300; return [lerp(ex, xt, ease(Math.min(1, v * 1.3))) + s * 9 * Math.sin(Math.min(1, q) * 3.1), ey + d, lerp(ez, zt, ease(v))]; };
    } else {
      end = norm3([Math.sin(k.b), 0.16, -Math.cos(k.b)]);
      const ex = end[0] * HEAD_R, ey = end[1] * HEAD_R, ez = end[2] * HEAD_R;
      fall = (d) => { const v = Math.min(1, d / 260); return [ex * (1 - 0.14 * Math.sin(v * 2.4)), ey + d, lerp(ez, -58, ease(v))]; };
    }
    const R = HEAD_R + (k.lift || 0);
    const arc = Math.acos(clamp(root[0] * end[0] + root[1] * end[1] + root[2] * end[2], -1, 1)) * R;
    let pin = 1;
    for (let i = 0; i < n; i++) {
      const d = i * k.seg;
      let v;
      if (d <= arc) { const e = slerp(root, end, arc ? d / arc : 0); v = [e[0] * R, e[1] * R, e[2] * R]; pin = i + 1; } else v = fall(d - arc);
      out[i * 3] = v[0]; out[i * 3 + 1] = v[1]; out[i * 3 + 2] = v[2];
    }
    return pin;
  }

  const FRINGES = {
    // each: [root direction, tip direction, width, length]
    bangs: [-3, -2, -1, 0, 1, 2, 3].map((i) => ({ a: [i * 0.13, -0.93, 0.36], b: [i * 0.235, -0.2 + Math.abs(i) * 0.03, 0.92], w: 35, L: 78 })),
    side: [
      { a: [0.42, -0.84, 0.42], b: [0.72, -0.05, 0.62], w: 34, L: 92 }, { a: [0.4, -0.86, 0.4], b: [-0.86, -0.02, 0.5], w: 38, L: 170 },
      { a: [0.38, -0.86, 0.42], b: [-0.66, -0.16, 0.72], w: 38, L: 140 }, { a: [0.36, -0.85, 0.46], b: [-0.38, -0.2, 0.88], w: 36, L: 112 }, { a: [0.36, -0.84, 0.48], b: [0.02, -0.2, 0.95], w: 34, L: 88 },
    ],
    curtain: [
      { a: [0.03, -0.8, 0.6], b: [0.8, 0.12, 0.6], w: 36, L: 128, s: 1 }, { a: [-0.03, -0.8, 0.6], b: [-0.8, 0.12, 0.6], w: 36, L: 128, s: -1 },
      { a: [0.02, -0.78, 0.62], b: [0.56, -0.12, 0.82], w: 27, L: 92, s: 1 }, { a: [-0.02, -0.78, 0.62], b: [-0.56, -0.12, 0.82], w: 27, L: 92, s: -1 },
    ],
    none: [],
  };

  const VAR = [0.2, -0.8, 0.9, -0.3, 0.6, -1, 0.4, -0.5];

  class Hair {
    constructor(o = {}) {
      const { color = '#6b432c', length = 1, fringe = 'bangs', style = 'down', curl = 0, dense = 1 } = o;
      this.locks = []; this.style = style; this.fringe = fringe; this.t = 0; this.blend = 1;
      this.cap = rgb(color).slice(); this.base = rgb(color).slice(); this.wind = null; this.cuts = []; this.mess = 0;
      const top = Math.round(8 * dense), back = Math.round(17 * dense);
      for (const s of [-1, 1]) for (let j = top - 1; j >= 0; j--) this.locks.push(new Lock({ kind: 'top', s, u: j / (top - 1), w: 34 - 3 * (j / top), L: 392 - 24 * (j / top) + VAR[j % 8] * 16, min: 0.52, k: 0.016 }));
      for (let j = 0; j < back; j++) { const b = lerp(-82, 82, j / (back - 1)) * DEG; this.locks.push(new Lock({ kind: 'back', b, w: 38 + VAR[(j + 3) % 8] * 6, L: 372 + 14 * Math.cos(b * 2) + VAR[j % 8] * 26, min: 0.48, k: 0.02 })); }
      for (const f of FRINGES[fringe] || []) this.locks.push(new Lock({ kind: 'fringe', a: f.a, b: f.b, s: Math.sign(f.b[0]) || 1, w: f.w, L: f.L, min: 0.5, k: 0.22, lift: 2 }));
      for (const k of this.locks) {
        k.len = k.kind === 'fringe' ? 1 : length; k.curl = curl;
        k.col.forEach((c, i) => { const v = this.base; c[0] = v[0]; c[1] = v[1]; c[2] = v[2]; });
      }
      this.setStyle(style, true);
    }
    setStyle(style, now) {
      this.style = style;
      for (const k of this.locks) {
        if (!now) k.from = Float32Array.from(k.rest);
        k.pin2 = restShape(k, style, k.rest, k.n);
        if (style === 'buns' && k.kind !== 'fringe') k.pin2 = k.n; // rolled up tight: a bun does not come loose in a twirl
        k.pin = now ? k.pin2 : Math.min(k.pin2, k.pin);
      }
      this.blend = now ? 1 : 0;
      if (now) this.ready = false;
    }
    paint(color) { const v = rgb(color); this.base = v.slice(); this.cap = v.slice(); for (const k of this.locks) for (const c of k.col) { c[0] = v[0]; c[1] = v[1]; c[2] = v[2]; } }
    // the head: position (units), yaw, roll
    step(dt, head, o = {}) {
      this.t += dt;
      for (const k of this.locks) { const j = (k.m - 1) * 3; if (!Number.isFinite(k.p[j] + k.p[j + 1] + k.p[j + 2])) { this.ready = false; break; } } // laid anew
      if (this.blend < 1) { this.blend = Math.min(1, this.blend + dt * 2.2); if (this.blend === 1) for (const k of this.locks) { k.pin = k.pin2; k.from = null; } }
      const bl = ease(this.blend), cy = Math.cos(head.yaw), sy = Math.sin(head.yaw), cr = Math.cos(head.roll || 0), sr = Math.sin(head.roll || 0);
      const place = (x, y, z) => { // head space → world units
        const X = x * cy + z * sy, Z = -x * sy + z * cy, Y = y - 88;
        return [head.x + X * cr - Y * sr, head.y + 88 + X * sr + Y * cr, Z];
      };
      const N = 2, h = Math.min(dt, 1 / 30) / N, hh = h * h, body = o.body !== false;
      const tmp = this._tmp || (this._tmp = new Float32Array(64 * 3));
      for (const k of this.locks) {
        const { n, p, q, rest } = k, m = k.m, fr = k.from;
        for (let i = 0; i < n; i++) {
          const j = i * 3;
          const x = fr ? lerp(fr[j], rest[j], bl) : rest[j], y = fr ? lerp(fr[j + 1], rest[j + 1], bl) : rest[j + 1], z = fr ? lerp(fr[j + 2], rest[j + 2], bl) : rest[j + 2];
          const w = place(x, y, z);
          tmp[j] = w[0]; tmp[j + 1] = w[1]; tmp[j + 2] = w[2];
        }
        if (!this.ready) { p.set(tmp.subarray(0, n * 3)); q.set(p); }
        const damp = Math.pow(k.wet > 0.4 ? 0.93 : 0.955, h * 120), g = G * (1 + k.wet * 0.5), ks0 = k.k * (1 - k.wet * 0.5) * (h * 120);
        for (let sub = 0; sub < N; sub++) {
          for (let i = 0; i < n; i++) {
            const j = i * 3;
            if (i < k.pin) { q[j] = p[j]; q[j + 1] = p[j + 1]; q[j + 2] = p[j + 2]; p[j] = tmp[j]; p[j + 1] = tmp[j + 1]; p[j + 2] = tmp[j + 2]; continue; }
            if (i >= m) { // beyond the tip: follow the last point, ready for when the hair grows
              const a = (m - 1) * 3; p[j] = p[a]; p[j + 1] = p[a + 1] + (i - m + 1) * k.seg; p[j + 2] = p[a + 2]; q[j] = p[j]; q[j + 1] = p[j + 1]; q[j + 2] = p[j + 2]; continue;
            }
            let ax = 0, ay = g, az = 0;
            if (this.wind) { const w = this.wind(p[j], p[j + 1], p[j + 2], k, i); if (w) { ax += w[0]; ay += w[1]; az += w[2] || 0; } }
            const vx = (p[j] - q[j]) * damp, vy = (p[j + 1] - q[j + 1]) * damp, vz = (p[j + 2] - q[j + 2]) * damp;
            q[j] = p[j]; q[j + 1] = p[j + 1]; q[j + 2] = p[j + 2];
            const ks = Math.min(0.5, ks0 * (k.kind === 'fringe' ? 1 : 1 - 0.6 * (i / n)));
            p[j] += vx + ax * hh + (tmp[j] - p[j]) * ks;
            p[j + 1] += vy + ay * hh + (tmp[j + 1] - p[j + 1]) * ks;
            p[j + 2] += vz + az * hh + (tmp[j + 2] - p[j + 2]) * ks;
          }
          for (let it = 0; it < 4; it++) {
            for (let i = Math.max(1, k.pin); i < m; i++) {
              const j = i * 3, a = j - 3;
              let dx = p[j] - p[a], dy = p[j + 1] - p[a + 1], dz = p[j + 2] - p[a + 2];
              const d = Math.hypot(dx, dy, dz) || 1, e = (d - k.seg) / d;
              if (i - 1 < k.pin) { p[j] -= dx * e; p[j + 1] -= dy * e; p[j + 2] -= dz * e; } else {
                const f = 0.38; // the child point gives way more, so roots stay calm
                p[a] += dx * e * f; p[a + 1] += dy * e * f; p[a + 2] += dz * e * f;
                p[j] -= dx * e * (1 - f); p[j + 1] -= dy * e * (1 - f); p[j + 2] -= dz * e * (1 - f);
              }
            }
            for (let i = k.pin; i < m; i++) {
              const j = i * 3;
              // keep off the head…
              let dx = p[j] - head.x, dy = p[j + 1] - head.y, dz = p[j + 2];
              let d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < HEAD_R * HEAD_R && k.kind !== 'fringe') { const f = HEAD_R / Math.sqrt(d2 || 1); p[j] = head.x + dx * f; p[j + 1] = head.y + dy * f; p[j + 2] = dz * f; }
              // …and off the shoulders and body
              if (body) {
                const by = head.y + 178;
                dx = (p[j] - head.x) / 64; dy = (p[j + 1] - by) / 62; dz = p[j + 2] / 40;
                d2 = dx * dx + dy * dy + dz * dz;
                if (d2 < 1) { const f = 1 / Math.sqrt(d2 || 1); p[j] = head.x + dx * f * 64; p[j + 1] = by + dy * f * 62; p[j + 2] = dz * f * 40; }
              }
            }
          }
        }
      }
      this.ready = true;
      for (let i = this.cuts.length - 1; i >= 0; i--) { // snipped pieces fall and turn
        const f = this.cuts[i];
        f.t += dt; f.vy += 1500 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.va * dt;
        if (f.t > 1.6) this.cuts.splice(i, 1);
      }
    }
    // screen-space shape of a lock (centre line + widths), in world units
    shape(k) {
      const plait = this.style === 'braids' && this.blend > 0.75 && k.kind !== 'fringe';
      const last = plait ? Math.min(k.len * (k.n - 1), k.pin2 + 0.6) : k.len * (k.n - 1), m = Math.min(k.n - 1, Math.ceil(last)), p = k.p;
      const c = k.c || (k.c = []);
      c.length = 0;
      for (let i = 0; i <= m; i++) {
        const j = i * 3;
        if (i <= last || i === 0) c.push([p[j], p[j + 1]]);
        else { const f = last - (i - 1), a = j - 3; c.push([lerp(p[a], p[j], f), lerp(p[a + 1], p[j + 1], f)]); }
      }
      if (c.length < 2) c.push([c[0][0], c[0][1] + 4]);
      const pts = k.g || (k.g = []);
      pts.length = 0;
      const N = c.length, SUB = 3, tot = (N - 1) * SUB;
      const curl = k.curl, mess = k.mess, wet = k.wet;
      for (let i = 0; i < N - 1; i++) {
        const a = c[Math.max(0, i - 1)], b = c[i], d = c[i + 1], e = c[Math.min(N - 1, i + 2)];
        for (let q = 0; q < SUB || (i === N - 2 && q === SUB); q++) {
          const t = q / SUB, t2 = t * t, t3 = t2 * t;
          const x = 0.5 * (2 * b[0] + (d[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * d[0] - e[0]) * t2 + (3 * b[0] - a[0] - 3 * d[0] + e[0]) * t3);
          const y = 0.5 * (2 * b[1] + (d[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t2 + (3 * b[1] - a[1] - 3 * d[1] + e[1]) * t3);
          pts.push([x, y, (i * SUB + q) / tot, (i + t) * k.seg]);
        }
      }
      const w0 = k.w * (1 - 0.4 * wet), fringe = k.kind === 'fringe';
      for (let i = 0; i < pts.length; i++) {
        const P = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
        let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
        const t = P[2], free = clamp((P[3] - (fringe ? 20 : (k.pin - 1) * k.seg)) / 80, 0, 1);
        let off = fringe ? 0 : Math.sin(P[3] * 0.021 + k.ph) * 5.5 * free * (1 - wet), wf = 1;
        if (curl > 0.01) { const ph = (P[3] / 58) * TAU + k.ph; off += Math.sin(ph) * 13 * curl * free * (fringe ? 0.35 : 1); wf *= 1 - curl * free * 0.22 * (1 + Math.cos(ph)); }
        if (mess > 0.01) { const ph = P[3] * 0.13 + k.ph * 3; off += (Math.sin(ph) * 7 + Math.sin(ph * 2.3 + 1) * 5) * mess * free; wf *= 1 + mess * 0.12 * Math.sin(ph * 1.7); }
        const taper = fringe ? Math.pow(Math.sin(Math.PI * clamp(0.16 + t * 0.84, 0, 1)), 0.72) : (t < 0.12 ? 0.55 + (t / 0.12) * 0.45 : t > 0.6 ? 1 - Math.pow((t - 0.6) / 0.4, 2.3) * 0.86 : 1);
        P[4] = P[0] + nx * off; P[5] = P[1] + ny * off; P[6] = nx; P[7] = ny; P[8] = Math.max(1.2, w0 * 0.5 * taper * wf);
      }
      return pts;
    }
    trace(ctx, pts, grow = 0) {
      const n = pts.length;
      ctx.beginPath();
      let x0 = pts[0][4] + pts[0][6] * (pts[0][8] + grow), y0 = pts[0][5] + pts[0][7] * (pts[0][8] + grow);
      ctx.moveTo(x0, y0);
      for (let i = 1; i < n; i++) {
        const P = pts[i], w = P[8] + grow, x = P[4] + P[6] * w, y = P[5] + P[7] * w;
        ctx.quadraticCurveTo(x0, y0, (x0 + x) / 2, (y0 + y) / 2); x0 = x; y0 = y;
      }
      const T = pts[n - 1];
      ctx.quadraticCurveTo(x0, y0, T[4] + T[7] * T[8] * 0.8, T[5] - T[6] * T[8] * 0.8);
      x0 = T[4] - T[6] * (T[8] + grow); y0 = T[5] - T[7] * (T[8] + grow);
      for (let i = n - 1; i >= 0; i--) {
        const P = pts[i], w = P[8] + grow, x = P[4] - P[6] * w, y = P[5] - P[7] * w;
        ctx.quadraticCurveTo(x0, y0, (x0 + x) / 2, (y0 + y) / 2); x0 = x; y0 = y;
      }
      ctx.lineTo(x0, y0);
      ctx.closePath();
    }
    colorAt(k, t) { return k.col[clamp(Math.round(t * k.len * (k.n - 1)), 0, k.n - 1)]; }
    // sort locks into "behind the body" and "in front" from their depth
    layers() {
      const back = [], front = [];
      for (const k of this.locks) {
        const m = k.m;
        let z = 0, cnt = 0;
        const from = k.kind === 'fringe' ? 0 : Math.max(1, Math.floor(m * 0.35));
        for (let i = from; i < m; i++) { z += k.p[i * 3 + 2]; cnt++; }
        z /= cnt || 1;
        if (k.kind === 'fringe') z = k.p[(m - 1) * 3 + 2] + 30;
        if (k.front ? z < -8 : z > 8) k.front = !k.front;
        k.z = z;
        (k.front ? front : back).push(k);
      }
      const ord = (a, b) => a.z - b.z;
      back.sort(ord); front.sort((a, b) => (a.kind === 'fringe') - (b.kind === 'fringe') || ord(a, b));
      return { back, front };
    }
    draw(ctx, locks, o = {}) {
      if (!locks.length) return;
      const shade = o.shade || 0;
      for (const k of locks) this.shape(k);
      // one outline around the whole mass
      ctx.lineJoin = 'round'; ctx.lineWidth = 5;
      for (const k of locks) { ctx.strokeStyle = css(dark(this.colorAt(k, 0.5), 0.5)); this.trace(ctx, k.g); ctx.stroke(); }
      for (const k of locks) {
        const pts = k.g, a = pts[0], b = pts[pts.length - 1];
        let x1 = b[0], y1 = b[1];
        if (Math.hypot(x1 - a[0], y1 - a[1]) < 6) y1 += 6;
        const gr = ctx.createLinearGradient(a[0], a[1], x1, y1);
        const wet = k.wet, lum = k.lum - shade - wet * 0.2;
        const sh = (c, v) => { v += lum; return v >= 0 ? light(c, Math.min(0.6, v)) : dark(c, Math.min(0.75, -v)); };
        const fr = k.kind === 'fringe';
        gr.addColorStop(0, css(sh(this.colorAt(k, 0), fr ? -0.1 : -0.16)));
        gr.addColorStop(0.16, css(sh(this.colorAt(k, 0.16), fr ? 0.12 : 0.02)));
        gr.addColorStop(0.36, css(sh(this.colorAt(k, 0.36), fr ? 0.16 : 0.1 + k.shine * 0.08)));
        gr.addColorStop(0.62, css(sh(this.colorAt(k, 0.62), 0)));
        gr.addColorStop(0.82, css(sh(this.colorAt(k, 0.82), -0.05)));
        gr.addColorStop(1, css(sh(this.colorAt(k, 1), 0.03)));
        ctx.fillStyle = gr;
        this.trace(ctx, pts); ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = css(dark(this.colorAt(k, 0.5), 0.55), 0.38); ctx.stroke();
        // fine strands and a soft shine
        const line = (off, i0, i1, w, st) => {
          ctx.beginPath();
          for (let i = i0; i <= i1; i++) { const P = pts[i], f = P[8] * off; const x = P[4] + P[6] * f, y = P[5] + P[7] * f; i === i0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
          ctx.lineWidth = w; ctx.strokeStyle = st; ctx.stroke();
        };
        const N = pts.length - 1;
        ctx.lineCap = 'round';
        line(0.42, Math.floor(N * 0.06), Math.floor(N * 0.86), 1.3, css(dark(this.colorAt(k, 0.5), 0.5), 0.3));
        line(-0.35, Math.floor(N * 0.1), Math.floor(N * 0.8), 1.3, css(dark(this.colorAt(k, 0.5), 0.5), 0.24));
        const g0 = fr ? 0.2 : 0.1, g1 = fr ? 0.42 : 0.26;
        line(-0.1, Math.floor(N * g0), Math.max(1, Math.floor(N * g1)), k.w * 0.2, css([255, 255, 255], (0.2 + 0.2 * k.shine + 0.14 * wet) * (1 - shade)));
        if (!fr) line(-0.5, Math.floor(N * 0.5), Math.floor(N * 0.76), k.w * 0.08, css([255, 255, 255], (0.16 + 0.16 * k.shine) * (1 - shade)));
        if (k.mess > 0.15) { // stray hairs
          for (let e = 0; e < 3; e++) {
            const i0 = Math.floor(N * (0.3 + e * 0.2)), P = pts[i0], sd = e % 2 ? 1 : -1, L = 26 * k.mess;
            ctx.beginPath(); ctx.moveTo(P[4], P[5]); ctx.quadraticCurveTo(P[4] + P[6] * sd * (P[8] + L * 0.6), P[5] + P[7] * sd * L * 0.6 + 6, P[4] + P[6] * sd * (P[8] + L), P[5] + P[7] * sd * L - 10 + Math.sin(k.ph + e) * 14);
            ctx.lineWidth = 2; ctx.strokeStyle = css(this.colorAt(k, 0.5), 0.9); ctx.stroke();
          }
        }
      }
    }
    // one plait per side, following the middle lock of that side
    drawPlaits(ctx, tie) {
      if (this.style !== 'braids' || this.blend <= 0.75) return;
      for (const s of [-1, 1]) {
        const side = this.locks.filter((k) => k.kind === 'top' && k.s === s), K = side[Math.floor(side.length / 2)];
        if (!K) continue;
        const last = Math.floor(K.len * (K.n - 1)), p = K.p, pts = [];
        for (let i = Math.max(0, K.pin2 - 1); i <= last; i++) pts.push([p[i * 3], p[i * 3 + 1], i]);
        if (pts.length < 3) continue;
        const seg = [], step = 15;
        let acc = 0;
        for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; while (acc < L) { const t = acc / L; seg.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), Math.atan2(b[1] - a[1], b[0] - a[0]), a[2]]); acc += step; } acc -= L; }
        const n = seg.length, tail = 2;
        ctx.lineJoin = 'round';
        for (let i = 0; i < n - tail; i++) {
          const q = seg[i], w = 21 * (1 - 0.3 * (i / n)), d = i % 2 ? 1 : -1, src = side[(i * 3) % side.length], col = src.col[Math.min(src.n - 1, q[3])];
          ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(q[2] - Math.PI / 2);
          ctx.beginPath(); ctx.moveTo(-d * w * 0.55, -w * 0.75); ctx.bezierCurveTo(d * w * 0.5, -w * 0.95, d * w * 1.25, -w * 0.1, d * w * 0.72, w * 0.55); ctx.bezierCurveTo(d * w * 0.2, w * 1.05, -d * w * 0.5, w * 0.6, -d * w * 0.7, 0); ctx.closePath();
          const g = ctx.createLinearGradient(-d * w, -w, d * w, w * 0.6); g.addColorStop(0, css(dark(col, 0.18))); g.addColorStop(0.55, css(light(col, 0.14))); g.addColorStop(1, css(col));
          ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = css(dark(col, 0.5)); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-d * w * 0.3, -w * 0.45); ctx.quadraticCurveTo(d * w * 0.55, -w * 0.45, d * w * 0.55, w * 0.3); ctx.lineWidth = 1.6; ctx.strokeStyle = css(dark(col, 0.5), 0.4); ctx.stroke();
          ctx.restore();
        }
        const e = seg[Math.max(0, n - tail - 1)], ec = K.col[Math.min(K.n - 1, last)];
        ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(e[2] - Math.PI / 2);
        ctx.fillStyle = css(ec); ctx.strokeStyle = css(dark(ec, 0.5)); ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(-7, 4); ctx.quadraticCurveTo(-19, 26, -9, 42); ctx.lineTo(-4, 34); ctx.lineTo(1, 46); ctx.lineTo(6, 34); ctx.lineTo(12, 41); ctx.quadraticCurveTo(18, 24, 7, 4); ctx.closePath(); ctx.fill(); ctx.stroke();
        bow(ctx, 0, 6, 15, tie, 0);
        ctx.restore();
      }
    }
    drawCuts(ctx) {
      for (const f of this.cuts) {
        ctx.save(); ctx.globalAlpha = clamp((1.6 - f.t) / 0.5, 0, 1); ctx.translate(f.x, f.y); ctx.rotate(f.a);
        ctx.fillStyle = css(f.col); ctx.strokeStyle = css(dark(f.col, 0.45)); ctx.lineWidth = 2; ctx.lineJoin = 'round';
        const h = f.h / 2, w = f.w / 2;
        ctx.beginPath(); ctx.moveTo(-w, -h); ctx.quadraticCurveTo(-w - 4, 0, 0, h); ctx.quadraticCurveTo(w + 4, 0, w, -h); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    // ---------- salon tools (x, y in world units) ----------
    near(x, y, r, fn, all) {
      let hit = 0;
      for (const k of this.locks) {
        if (!all && !k.front && k.z < -30 && Math.abs(k.p[(k.m - 1) * 3] - x) > 400) continue;
        for (let i = 0; i < k.m; i++) {
          const j = i * 3, dx = k.p[j] - x, dy = k.p[j + 1] - y, d = Math.hypot(dx, dy);
          if (d < r) { fn(k, i, 1 - d / r, dx, dy); hit++; }
        }
      }
      return hit;
    }
    brush(x, y, vx, vy, r = 62) {
      const touched = new Set();
      this.near(x, y, r, (k, i, f) => {
        touched.add(k);
        if (i < k.pin) return;
        const j = i * 3;
        k.p[j] += clamp(vx, -40, 40) * f * 0.35; k.p[j + 1] += clamp(vy, -40, 40) * f * 0.3;
      });
      touched.forEach((k) => { k.mess = Math.max(0, k.mess - 0.05); k.shine = Math.min(1, k.shine + 0.04); });
      return touched.size;
    }
    dye(x, y, color, r = 56, amt = 0.3) {
      const v = rgb(color);
      let hit = this.near(x, y, r, (k, i, f) => { const c = k.col[i], a = Math.min(1, amt * (0.35 + f)); c[0] = lerp(c[0], v[0], a); c[1] = lerp(c[1], v[1], a); c[2] = lerp(c[2], v[2], a); });
      return hit;
    }
    curlAt(x, y, r = 60, amt = 0.08) { const s = new Set(); this.near(x, y, r, (k) => s.add(k)); s.forEach((k) => { k.curl = clamp(k.curl + amt, 0, 1); }); return s.size; }
    // snip every lock that crosses the blades (a short level line); returns how many were cut
    cut(x, y, half = 34) {
      let n = 0;
      for (const k of this.locks) {
        const last = k.len * (k.n - 1), lo = k.min * (k.n - 1);
        for (let i = 1; i < k.m; i++) {
          const a = (i - 1) * 3, b = i * 3, y0 = k.p[a + 1], y1 = k.p[b + 1];
          if ((y0 - y) * (y1 - y) > 0 && Math.abs((y0 + y1) / 2 - y) > 13) continue;
          const f = clamp((y - y0) / (y1 - y0 || 1), 0, 1), cx = lerp(k.p[a], k.p[b], f);
          if (Math.abs(cx - x) > half + k.w * 0.4) continue;
          const at = Math.max(lo, i - 1 + f);
          if (at >= last - 0.15) continue;
          const h = (last - at) * k.seg;
          this.cuts.push({ x: cx, y: y + h / 2 + 4, h: Math.min(120, h), w: k.w * 0.8, col: k.col[Math.min(k.n - 1, Math.ceil(at))].slice(), vx: rand(-60, 60), vy: rand(-40, 60), a: rand(-0.2, 0.2), va: rand(-3, 3), t: 0 });
          k.len = at / (k.n - 1);
          n++;
          break;
        }
      }
      if (this.cuts.length > 60) this.cuts.splice(0, this.cuts.length - 60);
      return n;
    }
    grow(x, y, r, dt) { const s = new Set(); this.near(x, y, r, (k) => s.add(k)); s.forEach((k) => { k.len = Math.min(1, k.len + dt * 0.32); }); return s.size; }
  }

  // ---------- the doll ----------
  const SKINS = { fair: ['#ffe3d0', '#ffc6a4', '#e39a76'], warm: ['#fbd3b0', '#f0b58a', '#c98556'], tan: ['#e7b48a', '#d4976a', '#a56a42'], deep: ['#b67a52', '#9b6240', '#6f412a'] };
  // arm angles: a = shoulder (0 = straight down, + = outwards/up), b = elbow bend (+ = outwards/up); legs likewise
  const POSES = {
    rest: { aL: 0.32, bL: 0.12, aR: 0.32, bR: 0.12, hL: 0.03, kL: 0, hR: 0.03, kR: 0 },
    wave: { aL: 0.3, bL: 0.1, aR: 2.15, bR: 0.55, hL: 0.03, kL: 0, hR: 0.05, kR: 0 },
    cheer: { aL: 2.55, bL: 0.35, aR: 2.55, bR: 0.35, hL: 0.12, kL: 0, hR: 0.12, kR: 0 },
    curtsy: { aL: 0.85, bL: -0.5, aR: 0.85, bR: -0.5, hL: 0.16, kL: -0.2, hR: 0.16, kR: -0.2 },
    hands: { aL: 0.5, bL: -1.9, aR: 0.5, bR: -1.9, hL: 0.03, kL: 0, hR: 0.03, kR: 0 },
    show: { aL: 0.35, bL: 0.15, aR: 1.15, bR: 0.75, hL: 0.03, kL: 0, hR: 0.06, kR: 0 },
    open: { aL: 1.25, bL: 0.2, aR: 1.25, bR: 0.2, hL: 0.06, kL: 0, hR: 0.06, kR: 0 },
    sweep: { aL: 0.75, bL: -1.1, aR: 0.5, bR: -0.5, hL: 0.05, kL: 0, hR: 0.05, kR: 0 },
  };
  const DEF_DRESS = { type: 'tee', a: '#d9c8ff', b: '#b79cf5', c: '#ffffff' };

  class Doll {
    constructor(o = {}) {
      this.skin = (SKINS[o.skin] || SKINS.fair).map(rgb);
      this.eye = rgb(o.eyes || '#6d4a34');
      this.name = o.name || '';
      this.hair = o.hair === null ? null : new Hair(o.hair || {});
      this.x = 0; this.y = 0; this.s = 1; // head centre in px, px per unit
      this.vx = 0; this.t = rand(0, 10);
      this.yaw = 0; this.turn = 0; this.roll = 0; this.pitch = 0; this.lookX = 0; this.lookY = 0; this.wantX = 0; this.wantY = 0;
      this.blink = 1; this.nextBlink = rand(1.5, 4); this.moodName = 'smile'; this.moodT = 0; this.baseMood = 'smile'; this.moodK = 1;
      this.pose = { ...POSES.rest }; this.goal = POSES.rest; this.poseT = 0; this.poseName = 'rest'; this.poseSpeed = 7;
      this.wear = { dress: DEF_DRESS, shoes: null, head: null, wings: null, hand: null, neck: null, ears: null, ...(o.wear || {}) };
      this.sway = 0; this.swayV = 0; this.flare = 0; this.spinV = 0; this.squash = 0; this.squashV = 0; this.bob = 0; this.hop = 0; this.hopV = 0; this.breath = 1;
      this.lastX = null; this.lastYaw = 0; this.blush = 1;
      this.earring = false; this.boy = !!o.boy;
    }
    // ---------- acting ----------
    mood(name, sec = 0) { this.moodName = name; this.moodT = sec; if (!sec) this.baseMood = name; }
    setPose(name, sec = 0, speed = 7) { this.goal = typeof name === 'string' ? POSES[name] || POSES.rest : name; this.poseName = typeof name === 'string' ? name : 'custom'; this.poseT = sec; this.poseSpeed = speed; }
    look(px, py) { // a point on the screen, or null
      if (px == null || !this.placed) { this.wantX = 0; this.wantY = 0; return; }
      const dx = (px - this.x) / (this.s * 260), dy = (py - this.y) / (this.s * 260);
      this.wantX = clamp(dx, -1, 1); this.wantY = clamp(dy, -1, 1);
    }
    twirl(turns = 1, dir = 1) { this.spinTo = Math.round((this.turn) / TAU) * TAU + dir * turns * TAU; this.spinV = dir * 3; }
    jump(v = 620) { if (this.hop <= 0) this.hopV = v; }
    react(kind = 'happy') {
      if (kind === 'happy') { this.mood('laugh', 1.6); this.setPose('cheer', 1.1); this.jump(480); }
      else if (kind === 'wow') { this.mood('wow', 1.4); this.setPose('hands', 1.2); }
    }
    get worldX() { return this.x / this.s; }
    get worldY() { return this.y / this.s - this.hop; }
    toUnits(px, py) { return [px / this.s, py / this.s]; }
    toLocal(px, py) { return [px / this.s - this.worldX, py / this.s - this.worldY]; }

    // before the screen has its size there is no place to stand; and one number that is none would spoil the hair for good
    get placed() { return this.s > 0 && Number.isFinite(this.x + this.y); }
    heal() { for (const k of ['wantX', 'wantY', 'lookX', 'lookY', 'roll', 'turn', 'spinV', 'sway', 'swayV', 'flare', 'squash', 'squashV', 'hop', 'hopV']) if (!Number.isFinite(this[k])) { this[k] = 0; this.lastX = null; if (this.hair) this.hair.ready = false; } }

    update(dt) {
      if (!this.placed) return;
      this.heal();
      this.t += dt;
      dt = Math.min(dt, 0.05);
      // blinking
      this.nextBlink -= dt;
      if (this.nextBlink < 0) { this.blink -= dt * 11; if (this.blink <= 0) { this.blink = 0; this.nextBlink = rand(1.8, 4.6); } } else if (this.blink < 1) this.blink = Math.min(1, this.blink + dt * 8);
      if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.moodName = this.baseMood;
      if (this.poseT > 0 && (this.poseT -= dt) <= 0) this.setPose('rest');
      const k = 1 - Math.exp(-dt * this.poseSpeed);
      for (const n in this.goal) this.pose[n] = lerp(this.pose[n] || 0, this.goal[n], k);
      const e = 1 - Math.exp(-dt * 6);
      this.lookX = lerp(this.lookX, this.wantX, e); this.lookY = lerp(this.lookY, this.wantY, e);
      // twirl
      if (this.spinTo != null) {
        const left = this.spinTo - this.turn, dir = Math.sign(left) || 1;
        const v = clamp(Math.abs(left) * 4.2, 1.2, 10.5);
        this.spinV = lerp(this.spinV, dir * v, 1 - Math.exp(-dt * 7));
        this.turn += this.spinV * dt;
        if (Math.abs(this.spinTo - this.turn) < 0.03 || Math.sign(this.spinTo - this.turn) !== dir) { this.turn = 0; this.spinTo = null; this.spinV = 0; }
      }
      this.yaw = this.turn + this.lookX * 0.42;
      const rollTo = this.lookX * 0.06 + (this.tilt || 0) + Math.sin(this.t * 0.9) * 0.012;
      this.roll = lerp(this.roll, rollTo, e);
      this.pitch = this.lookY * 0.6;
      // hopping
      if (this.hop > 0 || this.hopV > 0) { this.hopV -= 2300 * dt; this.hop += this.hopV * dt; if (this.hop <= 0) { this.squashV -= Math.min(6, Math.abs(this.hopV) / 130); this.hop = 0; this.hopV = 0; } }
      this.squashV += (-this.squash * 260 - this.squashV * 14) * dt; this.squash += this.squashV * dt;
      // the skirt swings with movement and opens in a twirl
      const wx = this.worldX, v = this.lastX == null ? 0 : (wx - this.lastX) / Math.max(dt, 0.001);
      this.lastX = wx;
      this.swayV += (-this.sway * 90 - this.swayV * 6 - clamp(v, -900, 900) * 3.4) * dt; this.sway += this.swayV * dt;
      this.flare = lerp(this.flare, clamp(Math.abs(this.spinV) / 9, 0, 1), 1 - Math.exp(-dt * 6));
      if (this.hair) this.hair.step(dt, { x: this.worldX, y: this.worldY + this.headDy(), yaw: this.yaw, roll: this.roll }, { body: true });
    }
    headDy() { return Math.sin(this.t * 1.7) * 1.1 * this.breath - this.squash * 9; }

    // ---------- drawing ----------
    draw(ctx, o = {}) {
      if (!this.placed) return;
      const c = ctx, full = o.legs !== false;
      const hx = this.worldX, hy = this.worldY;
      c.save();
      c.scale(this.s, this.s);
      const L = this.hair ? this.hair.layers() : { back: [], front: [] };
      const cy = Math.cos(this.yaw), back = Math.cos(this.turn) < 0; // seen from behind
      c.save(); c.translate(hx, hy);
      if (o.shadow !== false && full) { c.fillStyle = 'rgba(60,20,70,.16)'; c.beginPath(); c.ellipse(0, 418 + this.hop, 74 - this.hop * 0.1, 12 - this.hop * 0.01, 0, 0, TAU); c.fill(); }
      if (this.wear.wings && !back) this.drawWings(c);
      if (this.wear.head && this.wear.head.type === 'veil' && !back) this.drawVeil(c);
      c.restore();
      if (this.hair) this.hair.draw(c, L.back, { shade: 0.16 });
      c.save(); c.translate(hx, hy);
      // squash and stretch around the feet
      c.translate(0, 410); c.scale(1 - this.squash * 0.1, 1 + this.squash * 0.1); c.translate(0, -410);
      if (o.under) o.under(c, this);
      this.drawBody(c, full, back);
      c.save(); c.translate(0, this.headDy()); c.translate(0, 88); c.rotate(this.roll); c.translate(0, -88);
      this.drawHead(c, back);
      c.restore();
      c.restore();
      if (this.hair) { this.hair.draw(c, L.front); this.hair.drawPlaits(c, this.tieCol || '#ff5fa2'); }
      if (this.hair) this.hair.drawCuts(c);
      c.save(); c.translate(hx, hy + this.headDy()); c.translate(0, 88); c.rotate(this.roll); c.translate(0, -88);
      if (this.hair) this.drawTies(c);
      if (this.wear.head) this.drawHeadwear(c, this.wear.head, back);
      if (o.over) o.over(c, this);
      c.restore();
      if (this.wear.wings && back) { c.save(); c.translate(hx, hy); this.drawWings(c); c.restore(); }
      if (this.propFront && this.wear.hand && !back) { // a raised hand and what it holds come in front of the hair
        const [, e, h] = this.armPts(1), a = Math.atan2(h[1] - e[1], h[0] - e[0]), [sk, , ln] = this.skin;
        c.save(); c.translate(hx, hy); c.translate(0, 410); c.scale(1 - this.squash * 0.1, 1 + this.squash * 0.1); c.translate(0, -410);
        App.Doll.handProp(c, this.wear.hand, h[0] + Math.cos(a) * 9, h[1] + Math.sin(a) * 9, this);
        c.translate(h[0], h[1]); c.rotate(a); // the fist closes over it
        for (const [o, col] of [[2.3, css(ln)], [0, css(sk)]]) { c.fillStyle = col; c.beginPath(); c.ellipse(8, 0, 13.5 + o, 11 + o, 0, 0, TAU); c.fill(); }
        c.strokeStyle = css(ln, 0.6); c.lineWidth = 1.8; c.lineCap = 'round'; for (const k of [-4, 0.5, 5]) { c.beginPath(); c.moveTo(11, k); c.lineTo(19, k * 0.9); c.stroke(); }
        c.restore();
      }
      c.restore();
    }

    limb(c, pts, w, col, line) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      const path = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) { const [a, b, d] = pts; c.lineTo(lerp(a[0], b[0], 0.72), lerp(a[1], b[1], 0.72)); c.quadraticCurveTo(b[0], b[1], lerp(b[0], d[0], 0.28), lerp(b[1], d[1], 0.28)); c.lineTo(d[0], d[1]); } else c.lineTo(pts[1][0], pts[1][1]); };
      if (line) { path(); c.lineWidth = w + 4.5; c.strokeStyle = css(line); c.stroke(); }
      path(); c.lineWidth = w; c.strokeStyle = typeof col === 'string' && col[0] !== '#' ? col : css(col); c.stroke();
    }
    armPts(side) { // side −1 = left of the screen
      const P = this.pose, a = side < 0 ? P.aL : P.aR, b = side < 0 ? P.bL : P.bR, ct = Math.cos(this.turn);
      const wob = this.poseName === 'wave' && side > 0 ? Math.sin(this.t * 11) * 0.28 : 0;
      const sx = side * 38 * ct, sy = 136, A = a, Bn = a + b + wob;
      const ex = sx + Math.sin(A) * 46 * side * ct, ey = sy + Math.cos(A) * 46;
      return [[sx, sy], [ex, ey], [ex + Math.sin(Bn) * 42 * side * ct, ey + Math.cos(Bn) * 42]];
    }
    legPts(side) {
      const P = this.pose, h = side < 0 ? P.hL : P.hR, k = side < 0 ? P.kL : P.kR, ct = Math.cos(this.turn);
      const sx = side * 17 * (Math.abs(ct) * 0.7 + 0.3), sy = 236;
      const ex = sx + Math.sin(h) * 82 * side, ey = sy + Math.cos(h) * 82;
      return [[sx, sy], [ex, ey], [ex + Math.sin(h + k) * 80 * side, ey + Math.cos(h + k) * 80]];
    }
    drawBody(c, full, back) {
      const [sk, sk2, ln] = this.skin, W = this.wear, D = W.dress || DEF_DRESS;
      if (full) {
        for (const s of [-1, 1]) {
          const L = this.legPts(s), tights = D.tights ? rgb(D.tights) : null, shoe = W.bare === s ? null : W.shoes; // one shoe may be lost
          this.limb(c, L, 23, tights || sk, tights ? dark(tights, 0.35) : ln);
          if (D.pants) { const e = D.shorts ? 0.05 : 0.8, a = L[1], b = L[2], P = [L[0], a, [lerp(a[0], b[0], e), lerp(a[1], b[1], e)]]; c.lineCap = 'butt'; this.limb(c, P, 33, D.pants, dark(D.pants, 0.42)); }
          const an = (s < 0 ? this.pose.hL + this.pose.kL : this.pose.hR + this.pose.kR) * Math.cos(this.turn);
          if (shoe && shoe.type === 'ballet' && Math.abs(an) > 0.02) { c.save(); c.translate(L[2][0], L[2][1]); c.rotate(-s * an); this.drawShoe(c, 0, 0, s, shoe); c.restore(); } else this.drawShoe(c, L[2][0], L[2][1], s, shoe);
        }
      }
      // neck
      c.fillStyle = css(ln); c.fillRect(-15.5, 78, 31, 44);
      const ng = c.createLinearGradient(0, 84, 0, 122); ng.addColorStop(0, css(dark(sk2, 0.16))); ng.addColorStop(0.7, css(sk));
      c.fillStyle = ng; c.fillRect(-13.5, 78, 27, 48);
      // shoulders and chest
      c.beginPath(); c.moveTo(-13, 108); c.quadraticCurveTo(-18, 119, -40, 122); c.quadraticCurveTo(-52, 128, -49, 150); c.lineTo(49, 150); c.quadraticCurveTo(52, 128, 40, 122); c.quadraticCurveTo(18, 119, 13, 108); c.closePath();
      c.fillStyle = css(sk); c.fill(); c.lineWidth = 2.2; c.strokeStyle = css(ln);
      c.beginPath(); c.moveTo(-14, 106); c.quadraticCurveTo(-18, 119, -40, 122); c.moveTo(14, 106); c.quadraticCurveTo(18, 119, 40, 122); c.stroke();
      const arms = [-1, 1].map((s) => ({ s, p: this.armPts(s) }));
      const drawArm = (A) => {
        this.drawHand(c, A, back);
        this.drawSleeve(c, A, D);
      };
      const frontArms = this.poseName === 'hands' || this.armsFront;
      if (!frontArms) arms.forEach(drawArm);
      App.Doll.clothes(c, D, this, back, full);
      if (frontArms) arms.forEach(drawArm);
      if (W.neck && !back) App.Doll.necklace(c, W.neck, this);
    }
    drawHand(c, A, back) {
      const [sk, , ln] = this.skin, e = A.p[1], h = A.p[2], a = Math.atan2(h[1] - e[1], h[0] - e[0]), up = A.s;
      const hand = (o) => { // palm and a thumb that points to the body
        c.save(); c.translate(h[0], h[1]); c.rotate(a);
        c.beginPath(); c.ellipse(8, 0, 13.5 + o, 11 + o, 0, 0, TAU); c.fill();
        c.beginPath(); c.ellipse(5, up * 9.5, 9.5 + o, 4.4 + o, up * 0.75, 0, TAU); c.fill();
        c.restore();
      };
      const arm = (w) => { const [p, q, r] = A.p; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(lerp(p[0], q[0], 0.72), lerp(p[1], q[1], 0.72)); c.quadraticCurveTo(q[0], q[1], lerp(q[0], r[0], 0.28), lerp(q[1], r[1], 0.28)); c.lineTo(r[0], r[1]); c.lineWidth = w; c.stroke(); };
      c.strokeStyle = css(ln); c.fillStyle = css(ln); arm(24.5); hand(2.3);
      c.strokeStyle = css(sk); c.fillStyle = css(sk); arm(20); hand(0);
      c.strokeStyle = css(ln, 0.55); c.lineWidth = 1.8; c.save(); c.translate(h[0], h[1]); c.rotate(a); c.beginPath(); c.moveTo(1, up * 5.5); c.quadraticCurveTo(7, up * 5, 11, up * 7.6); c.stroke(); c.restore();
      if (A.s > 0 && this.wear.hand && !back && !this.propFront) App.Doll.handProp(c, this.wear.hand, h[0] + Math.cos(a) * 9, h[1] + Math.sin(a) * 9, this);
    }
    drawSleeve(c, A, D) { App.Doll.sleeve(c, A, D, this); }
    drawShoe(c, x, y, s, shoe) { App.Doll.shoe(c, x, y, s, shoe, this); }
    drawWings(c) { App.Doll.wings(c, this.wear.wings, this); }
    drawVeil(c) { App.Doll.veil(c, this.wear.head, this); }
    drawHeadwear(c, h, back) { App.Doll.headwear(c, h, this, back); }

    // a point on the face → where it is drawn after the head turns: [x, y, squeeze, visible]
    at(x, y, grow = 1) {
      const w = headW(y) || 1, th = Math.asin(clamp(x / w, -1, 1)), a = th + this.yaw, z = Math.cos(a);
      return [w * Math.sin(a) * grow, y + this.pitch * 17 * Math.max(0, z), clamp(z / Math.max(0.35, Math.cos(th)), 0, 1.08), z > 0.02];
    }
    drawHead(c, back) {
      const [sk, sk2, ln] = this.skin, H = this.hair, cap = H ? H.cap : null;
      const yaw = this.yaw, cy = Math.cos(yaw);
      // ears
      for (const s of [-1, 1]) {
        const a = s * 1.62 + yaw, z = Math.cos(a), x = 99 * Math.sin(a);
        if (z < -0.75) continue;
        c.fillStyle = css(sk); c.strokeStyle = css(ln); c.lineWidth = 2.4;
        c.beginPath(); c.ellipse(x, 22, 13, 18, 0, 0, TAU); c.fill(); c.stroke();
        c.strokeStyle = css(ln, 0.6); c.lineWidth = 2; c.beginPath(); c.arc(x + Math.sign(x) * 1, 23, 7, -1.2, 1.4); c.stroke();
      }
      // the hair-covered ball
      const outline = () => { c.beginPath(); for (let i = 0; i <= 40; i++) { const y = lerp(-99, CHIN, i / 40); c.lineTo(headW(y), y); } for (let i = 40; i >= 0; i--) { const y = lerp(-99, CHIN, i / 40); c.lineTo(-headW(y), y); } c.closePath(); };
      if (cap) {
        c.beginPath(); c.ellipse(0, -2, 103, 101, 0, Math.PI, 0); if (cy < 0.2) c.ellipse(0, -2, 103, 100, 0, 0, Math.PI); else c.bezierCurveTo(103, 40, 70, 62, 40, 70); c.lineTo(-40, 70); c.bezierCurveTo(-70, 62, -103, 40, -103, -2); c.closePath();
        c.fillStyle = css(dark(cap, 0.22)); c.fill(); c.lineWidth = 3; c.strokeStyle = css(dark(cap, 0.5)); c.stroke();
      }
      if (cy < -0.35) return;
      // the face: a patch of skin on the ball, turning with it
      const edge = [];
      const hair = !!cap, HL = hair ? [[-1.42, 6], [-1.28, -30], [-0.95, -56], [-0.5, -70], [0, -76], [0.5, -70], [0.95, -56], [1.28, -30], [1.42, 6]] : null;
      const put = (th, y) => { const w = headW(y), a = clamp(th + yaw, -Math.PI / 2, Math.PI / 2); edge.push([w * Math.sin(a), y + this.pitch * 10 * Math.cos(a)]); };
      if (hair) HL.forEach(([t, y]) => put(t, y));
      else for (let i = 0; i <= 12; i++) put(lerp(-1.57, 1.57, i / 12), -99 + 40 * Math.abs(lerp(-1, 1, i / 12)));
      for (let i = 1; i <= 22; i++) put(1.57, lerp(8, CHIN, i / 22));
      for (let i = 22; i >= 1; i--) put(-1.57, lerp(8, CHIN, i / 22));
      c.beginPath(); edge.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      const g = c.createRadialGradient(-22 + yaw * 30, -10, 20, 0, 8, 122);
      g.addColorStop(0, css(light(sk, 0.35))); g.addColorStop(0.55, css(sk)); g.addColorStop(1, css(sk2));
      c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = css(ln); c.stroke();
      c.fillStyle = g; c.fill();
      c.save(); c.clip();
      if (hair) { // soft shade under the fringe
        const s = c.createLinearGradient(0, -80, 0, 0); s.addColorStop(0, css(dark(sk2, 0.25), 0.55)); s.addColorStop(1, css(sk2, 0));
        c.fillStyle = s; c.fillRect(-110, -110, 220, 112);
      }
      this.drawFace(c);
      c.restore();
    }
    drawFace(c) {
      const M = this.moodName, [, sk2, ln] = this.skin, t = this.t;
      // cheeks
      for (const s of [-1, 1]) {
        const p = this.at(s * 60, 48); if (!p[3]) continue;
        const r = 24, k = (M === 'laugh' || M === 'love' ? 0.62 : 0.42) * this.blush * (this.boy ? 0.7 : 1);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(255,96,120,${k})`); g.addColorStop(0.55, `rgba(255,110,130,${k * 0.55})`); g.addColorStop(1, 'rgba(255,110,130,0)');
        c.save(); c.translate(p[0], p[1]); c.scale(p[2] * 1.05, 0.78); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
      }
      // eyes and brows
      const open = M === 'sleep' ? 0 : M === 'calm' ? Math.min(this.blink, 0.62) : M === 'wow' ? Math.min(1.12, this.blink * 1.12) : this.blink;
      for (const s of [-1, 1]) {
        const p = this.at(s * 40, 20); if (!p[3] || p[2] < 0.08) continue;
        c.save(); c.translate(p[0], p[1]); c.scale(p[2] * s, 1);
        this.drawEye(c, s, open, M);
        c.restore();
        const b = this.at(s * 40, M === 'wow' ? -22 : M === 'sad' ? -14 : -17); if (!b[3]) continue;
        c.save(); c.translate(b[0], b[1]); c.scale(b[2] * s, 1);
        const br = this.hair ? dark(this.hair.base, 0.25) : dark(sk2, 0.5);
        c.strokeStyle = css(br); c.lineCap = 'round'; c.lineWidth = this.boy ? 6.4 : 4.6;
        c.beginPath();
        if (M === 'sad') { c.moveTo(-14, -6); c.quadraticCurveTo(0, -2, 14, 6); } else { c.moveTo(-14, 1); c.quadraticCurveTo(1, -8.5, 16, 1.5); }
        c.stroke();
        c.restore();
      }
      // nose
      const n = this.at(0, 42);
      if (n[3]) { c.strokeStyle = css(dark(ln, 0.1), 0.75); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(n[0] - 3 + this.yaw * 3, n[1]); c.quadraticCurveTo(n[0] + this.yaw * 8, n[1] + 3.4, n[0] + 3 + this.yaw * 3, n[1]); c.stroke(); }
      const m = this.at(0, 61);
      if (m[3]) { c.save(); c.translate(m[0], m[1]); c.scale(Math.max(0.25, m[2]), 1); this.drawMouth(c, M, t); c.restore(); }
      if (this.paintFace) this.paintFace(c, this);
    }
    drawEye(c, s, open, M) { // drawn for the right-hand side of the screen; mirrored for the left
      const lash = css(dark(this.hair ? mix(this.hair.base, [40, 20, 30], 0.72) : [60, 35, 40], 0.3));
      c.lineCap = 'round'; c.lineJoin = 'round';
      const lashes = (pts, w = 3.4) => { if (this.boy) return; c.strokeStyle = lash; c.lineWidth = w; for (const [a, b, d, e, f, g] of pts) { c.beginPath(); c.moveTo(a, b); c.quadraticCurveTo(d, e, f, g); c.stroke(); } };
      if (M === 'laugh') {
        c.strokeStyle = lash; c.lineWidth = 6.2;
        c.beginPath(); c.moveTo(-18, 8); c.quadraticCurveTo(0, -20, 19, 8); c.stroke();
        lashes([[17, 4, 23, 3, 27, -1], [12, -3, 18, -6, 21, -10]]);
        return;
      }
      if (open < 0.14) {
        c.strokeStyle = lash; c.lineWidth = 5.4;
        c.beginPath(); c.moveTo(-19, 6); c.quadraticCurveTo(0, 20, 20, 6); c.stroke();
        lashes([[18, 8, 24, 10, 27, 9], [12, 12, 17, 17, 21, 18], [4, 14, 6, 19, 8, 21]]);
        return;
      }
      const w = 20.5, h = 27 * open;
      const shape = () => { c.beginPath(); c.moveTo(-w, 1); c.bezierCurveTo(-w, -h * 0.95, -w * 0.45, -h, 1, -h); c.bezierCurveTo(w * 0.62, -h, w + 1, -h * 0.7, w + 1, 0); c.bezierCurveTo(w, h * 0.7, w * 0.5, h * 0.94, 0, h * 0.94); c.bezierCurveTo(-w * 0.55, h * 0.94, -w, h * 0.62, -w, 1); c.closePath(); };
      c.save(); shape(); c.fillStyle = '#fff'; c.fill(); c.clip();
      const gx = this.lookX * 6.5 * s, gy = this.lookY * 6 + 1, rx = 17.4, ry = 22;
      const big = M === 'wow' || M === 'love' ? 1.08 : 1;
      c.save(); c.translate(gx, gy); c.scale(big, big);
      const ig = c.createLinearGradient(0, -ry, 0, ry); ig.addColorStop(0, css(dark(this.eye, 0.62))); ig.addColorStop(0.48, css(vivid(this.eye, 0.25))); ig.addColorStop(1, css(vivid(light(this.eye, 0.4), 1.1)));
      c.fillStyle = ig; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, TAU); c.fill();
      c.lineWidth = 2.6; c.strokeStyle = css(dark(this.eye, 0.68)); c.stroke();
      c.fillStyle = css(vivid(light(this.eye, 0.62), 1.3), 0.6); c.beginPath(); c.ellipse(0, ry * 0.56, rx * 0.66, ry * 0.3, 0, 0, TAU); c.fill();
      c.fillStyle = css(dark(this.eye, 0.85)); c.beginPath(); c.ellipse(0, -1, rx * 0.5, ry * 0.52, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff';
      if (M === 'love') { heart(c, -5 * s, -7, 7.5); c.fill(); } else if (M === 'wow') { star(c, -5 * s, -8, 8.5, 0.5); c.fill(); } else { c.beginPath(); c.ellipse(-5.5 * s, -8.5, 6.2, 7.4, 0, 0, TAU); c.fill(); }
      c.beginPath(); c.arc(6 * s, 8.5, 3.1, 0, TAU); c.fill();
      c.restore();
      const sh = c.createLinearGradient(0, -h, 0, -h * 0.35); sh.addColorStop(0, 'rgba(70,30,70,.42)'); sh.addColorStop(1, 'rgba(70,30,70,0)');
      c.fillStyle = sh; c.fillRect(-30, -40, 60, 44);
      c.restore();
      // upper lash line, thick and tapered, with a little wing
      c.fillStyle = lash;
      if (this.boy) { c.strokeStyle = lash; c.lineWidth = 4.4; c.beginPath(); c.moveTo(-w + 1, -h * 0.42); c.bezierCurveTo(-w * 0.7, -h * 0.95, -w * 0.4, -h - 1, 1, -h - 1); c.bezierCurveTo(w * 0.6, -h - 1, w, -h * 0.75, w + 2, -h * 0.3); c.stroke(); return; }
      c.beginPath(); c.moveTo(-w - 1.5, 0); c.bezierCurveTo(-w - 2, -h * 1.02, -w * 0.45, -h - 5.5, 1, -h - 5.5); c.bezierCurveTo(w * 0.7, -h - 5.5, w + 5, -h * 0.72, w + 9, -h * 0.32);
      c.quadraticCurveTo(w + 3, -h * 0.34, w + 1, -h * 0.1); c.bezierCurveTo(w - 1, -h * 0.72, w * 0.55, -h + 0.5, 1, -h + 0.5); c.bezierCurveTo(-w * 0.45, -h + 0.5, -w + 1, -h * 0.9, -w - 1.5, 0); c.fill();
      lashes([[w * 0.72, -h * 0.86, w + 3, -h - 1, w + 7, -h - 4], [w + 1, -h * 0.55, w + 8, -h * 0.72, w + 11, -h * 0.95]], 3.2);
      c.strokeStyle = css(dark(this.skin[2], 0.25), 0.55); c.lineWidth = 2; c.beginPath(); c.moveTo(-w * 0.5, h * 0.95); c.quadraticCurveTo(w * 0.3, h * 1.02, w * 0.8, h * 0.62); c.stroke();
    }
    drawMouth(c, M, t) {
      const lip = css(dark([226, 84, 104], 0.12));
      c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = lip; c.lineWidth = 3.6;
      const openMouth = (w, h) => {
        c.beginPath(); c.moveTo(-w, -3); c.quadraticCurveTo(0, 3, w, -3); c.bezierCurveTo(w * 0.95, h * 0.75, w * 0.5, h, 0, h); c.bezierCurveTo(-w * 0.5, h, -w * 0.95, h * 0.75, -w, -3); c.closePath();
        c.fillStyle = '#9b2f4b'; c.fill();
        c.save(); c.clip();
        c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(0, h * 1.02, w * 0.62, h * 0.5, 0, 0, TAU); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-w, -6); c.lineTo(w, -6); c.quadraticCurveTo(w * 0.7, h * 0.3, 0, h * 0.3); c.quadraticCurveTo(-w * 0.7, h * 0.3, -w, -6); c.fill();
        c.restore();
        c.stroke();
      };
      if (M === 'laugh' || M === 'love') openMouth(17, 19 + Math.sin(t * 14) * 1.5);
      else if (M === 'happy') openMouth(14, 13);
      else if (M === 'wow') { c.fillStyle = '#9b2f4b'; c.beginPath(); c.ellipse(0, 4, 8, 10.5, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = '#ff8fa3'; c.beginPath(); c.ellipse(0, 10, 5, 3.5, 0, 0, TAU); c.fill(); }
      else if (M === 'sad') { c.beginPath(); c.moveTo(-10, 5); c.quadraticCurveTo(0, -5, 10, 5); c.stroke(); }
      else if (M === 'sleep') { c.fillStyle = '#c4566f'; c.beginPath(); c.ellipse(0, 3, 4.5 + Math.sin(t * 1.7) * 1.2, 4 + Math.sin(t * 1.7) * 1.4, 0, 0, TAU); c.fill(); }
      else if (M === 'chew') { const k = Math.abs(Math.sin(t * 9)); c.beginPath(); c.moveTo(-8, 1 + k * 2); c.quadraticCurveTo(0, 6 - k * 4, 8, 1 + k * 2); c.stroke(); }
      else { c.beginPath(); c.moveTo(-13, -2.5); c.quadraticCurveTo(0, 10, 13, -2.5); c.stroke(); c.lineWidth = 2.6; c.beginPath(); c.moveTo(-15.5, -4.5); c.quadraticCurveTo(-13, -4, -12, -1); c.moveTo(15.5, -4.5); c.quadraticCurveTo(13, -4, 12, -1); c.stroke(); }
    }
    // elastic bands / bows at the tie points of a tied style
    drawTies(c) {
      const st = this.hair.style;
      if (this.hair.blend < 0.7 || st === 'down' || st === 'braids') return;
      const T = st === 'pigs' ? [[-1, -0.36, -0.2, 0.95], [1, -0.36, -0.2, 0.95]] : st === 'buns' ? [[-0.7, -0.72, -0.15, 1], [0.7, -0.72, -0.15, 1]] : [[0.62, -0.72, -0.45, 1]];
      const cy = Math.cos(this.yaw), sy = Math.sin(this.yaw);
      for (const t of T) {
        const v = norm3([t[0] * t[3], t[1], t[2]]), x = v[0] * 112, y = v[1] * 112, z = v[2] * 112;
        const X = x * cy + z * sy, Z = -x * sy + z * cy;
        if (Z < -90) continue;
        if (st === 'buns') {
          const col = this.hair.cap, bx = X + Math.sign(X) * 10, by = y - 12;
          const g = c.createRadialGradient(bx - 10, by - 12, 4, bx, by, 38); g.addColorStop(0, css(light(col, 0.3))); g.addColorStop(0.5, css(col)); g.addColorStop(1, css(dark(col, 0.25)));
          c.fillStyle = g; c.strokeStyle = css(dark(col, 0.5)); c.lineWidth = 3; c.beginPath(); c.arc(bx, by, 35, 0, TAU); c.fill(); c.stroke();
          c.lineWidth = 2; c.strokeStyle = css(dark(col, 0.45), 0.6); c.beginPath(); for (let i = 0; i < 40; i++) { const a = i * 0.32, r = 3 + i * 0.75; c.lineTo(bx + Math.cos(a) * r, by + Math.sin(a) * r); } c.stroke();
          bow(c, X, y + 14, 17, this.tieCol || '#ff5fa2', 0);
        } else bow(c, X + Math.sign(X) * 3, y, 19, this.tieCol || '#ff5fa2', Math.sign(X) * 0.35);
      }
    }
  }

  App.Doll = Object.assign(Doll, { Hair, POSES, SKINS, util: { TAU, clamp, lerp, ease, rgb, css, mix, dark, light, vivid, blob, star, heart, flower, bow, gem, twinkle, headW, norm3, slerp } });
})();
