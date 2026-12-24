/* عالم الصغار — the doll's wardrobe: dresses, sleeves, shoes, crowns, wings, necklaces and things to hold.
   Skirts are drawn as rings around the body, so folds and patterns travel around when the doll twirls. */
(function () {
  const Doll = App.Doll;
  const { TAU, clamp, lerp, rgb, css, mix, dark, light, blob, star, heart, flower, bow, gem, twinkle, headW } = Doll.util;

  // ---------- skirts ----------
  // o: y0,w0 waist · y1,w1 hem · bulge 0..1 · depth (hem curve) · lobes, amp (ruffle) · a,b colours · trim · folds · pat
  function skirt(c, d, o) {
    const fl = d.flare, turn = d.turn, dx = d.sway * (o.swing == null ? 1 : o.swing) + Math.sin(d.t * 1.7) * 0.8;
    const y0 = o.y0, w0 = o.w0, y1 = o.y1 - fl * (o.lift == null ? 26 : o.lift) - Math.abs(dx) * 0.05, w1 = o.w1 * (1 + fl * 0.24) , H = y1 - y0, dep = (o.depth == null ? 12 : o.depth) * (1 + fl * 0.6);
    const bul = o.bulge == null ? 0.5 : o.bulge, lobes = o.lobes || 0, amp = o.amp || 0;
    const edge = (s) => o.hip ? [[s * w0, y0], [s * o.hip * 1.12, y0 + H * 0.2], [s * o.hip + dx * 0.4, y0 + H * 0.6], [s * w1 + dx, y1]] : [[s * w0, y0], [s * lerp(lerp(w0, w1, 0.35), w1 * 1.02, bul) + dx * 0.12, y0 + H * lerp(0.4, 0.16, bul)], [s * w1 * lerp(0.94, 1.03, bul) + dx * 0.6, y0 + H * lerp(0.72, 0.5, bul)], [s * w1 + dx, y1]];
    const L = edge(-1), R = edge(1);
    const hem = [];
    const N = 48;
    for (let i = 0; i <= N; i++) {
      const th = lerp(-Math.PI / 2, Math.PI / 2, i / N);
      const wave = lobes ? Math.abs(Math.cos((th + turn) * lobes * 0.5)) * amp - amp * 0.5 : 0;
      const pet = o.petal ? Math.pow(Math.abs(Math.cos((th + turn) * o.petal * 0.5)), 0.7) * o.petalH - o.petalH * 0.4 : 0;
      hem.push([w1 * Math.sin(th) * (1 + wave * 0.002) + dx, y1 + dep * Math.cos(th) + wave + pet, th]);
    }
    const path = () => {
      c.beginPath(); c.moveTo(L[0][0], L[0][1]); c.bezierCurveTo(L[1][0], L[1][1], L[2][0], L[2][1], L[3][0], L[3][1]);
      hem.forEach((p) => c.lineTo(p[0], p[1]));
      c.lineTo(R[3][0], R[3][1]); c.bezierCurveTo(R[2][0], R[2][1], R[1][0], R[1][1], R[0][0], R[0][1]);
      c.quadraticCurveTo(0, y0 + 5, L[0][0], L[0][1]); c.closePath();
    };
    // where a point of the skirt is: th = angle around the body, v = 0 waist … 1 hem
    const at = (th, v) => {
      const a = th + turn, s = Math.sin(a), z = Math.cos(a), u = 1 - v;
      const bz = (i) => u * u * u * R[0][i] + 3 * u * u * v * R[1][i] + 3 * u * v * v * R[2][i] + v * v * v * R[3][i];
      const cx = dx * (v * v), w = bz(0) - cx;
      return [cx + w * s, bz(1) + dep * v * z, z, w];
    };
    c.lineJoin = 'round';
    path();
    c.lineWidth = 5; c.strokeStyle = css(o.line || dark(o.b, 0.42)); c.stroke();
    const g = c.createLinearGradient(0, y0, 0, y1 + dep);
    g.addColorStop(0, css(o.a)); g.addColorStop(1, css(o.b));
    c.fillStyle = g; c.fill();
    c.save(); path(); c.clip();
    // round shading
    const sh = c.createLinearGradient(-w1 + dx, 0, w1 + dx, 0), D0 = dark(o.b, 0.5);
    sh.addColorStop(0, css(D0, 0.42)); sh.addColorStop(0.22, css(D0, 0.08)); sh.addColorStop(0.4, 'rgba(255,255,255,.2)'); sh.addColorStop(0.62, css(D0, 0)); sh.addColorStop(1, css(D0, 0.46));
    c.fillStyle = sh; c.fillRect(-w1 * 1.4 + dx, y0 - 10, w1 * 2.8, H + 80);
    // folds
    const F = o.folds == null ? 14 : o.folds;
    for (let i = 0; i < F; i++) {
      const th = (i * TAU) / F, a = at(th, 0.05), b = at(th, 0.55), e = at(th, 1.02), wd = (w1 / F) * 1.1;
      if (e[2] < 0.05) continue;
      c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo(b[0] - wd * 0.2, b[1], e[0] - wd * 0.55, e[1] + 14); c.lineTo(e[0] + wd * 0.45, e[1] + 14); c.quadraticCurveTo(b[0] + wd * 0.18, b[1], a[0], a[1]);
      const q = c.createLinearGradient(0, a[1], 0, e[1]); q.addColorStop(0, css(D0, 0)); q.addColorStop(1, css(D0, 0.2 * (0.4 + e[2] * 0.6)));
      c.fillStyle = q; c.fill();
    }
    if (o.pat) o.pat(c, at, d);
    c.restore();
    if (o.trim) {
      const t = rgb(o.trim);
      if (o.lace) {
        c.fillStyle = css(t); c.strokeStyle = css(dark(t, 0.3), 0.7); c.lineWidth = 1.8;
        const K = o.lace;
        for (let i = 0; i < K * 2; i++) { const th = (i * Math.PI) / K, a = at(th, 1), z = a[2]; if (z < -0.05) continue; const h = hem[clamp(Math.round(((Math.asin(clamp((a[0] - dx) / w1, -1, 1)) + Math.PI / 2) / Math.PI) * N), 0, N)]; c.beginPath(); c.ellipse(h[0], h[1], (w1 / K) * 1.75 * Math.max(0.25, z), 7.5, 0, 0, TAU); c.fill(); c.stroke(); }
      } else {
        c.beginPath(); hem.forEach((p, i) => (i ? c.lineTo(p[0], p[1] - 5) : c.moveTo(p[0], p[1] - 5)));
        c.lineCap = 'round'; c.lineWidth = o.trimW || 7; c.strokeStyle = css(t); c.stroke();
      }
    }
    return { at, hem, dx, w1, y1 };
  }

  // scattered things on a skirt, fixed to the cloth (so they travel around in a twirl)
  const seeds = Array.from({ length: 60 }, (_, i) => { const r = (k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }; return [r(1), r(2), r(3), r(4)]; });
  const scatter = (n, rows, fn, v0 = 0.24, v1 = 0.94) => (c, at, d) => {
    for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
      const s = seeds[(r * n + i) % 60], th = ((i + (r % 2) * 0.5) * TAU) / n, v = lerp(v0, v1, rows > 1 ? r / (rows - 1) : 0.5) + (s[1] - 0.5) * 0.03;
      const p = at(th, v); if (p[2] < 0.12) continue;
      c.save(); c.translate(p[0], p[1]); c.scale(Math.max(0.2, p[2]), 1); fn(c, s, lerp(0.6, 1, v), d, i, r); c.restore();
    }
  };
  const PATS = {
    dots: (col) => scatter(12, 5, (c, s, k) => { c.fillStyle = css(col); c.beginPath(); c.arc(0, 0, 6.6 * k, 0, TAU); c.fill(); }),
    stars: (col, col2) => scatter(11, 5, (c, s, k, d) => { c.fillStyle = css(s[0] > 0.5 ? col : col2 || col); star(c, 0, 0, (5 + s[2] * 5) * k, 0.45, 5, s[3] * 2); c.fill(); if (s[1] > 0.6) twinkle(c, 0, 0, 13 * k, 0.5 + 0.5 * Math.sin(d.t * 3 + s[0] * 9)); }),
    hearts: (col) => scatter(11, 4, (c, s, k) => { c.fillStyle = css(col); heart(c, 0, 0, 7.5 * k); c.fill(); }),
    flowers: (cols) => scatter(9, 4, (c, s, k, d, i, r) => flower(c, 0, 0, 12 * k, cols[(i + r) % cols.length], '#ffe27a', 5, s[0] * 3)),
    snow: (col) => scatter(10, 5, (c, s, k, d) => { const r = (6 + s[2] * 6) * k; c.strokeStyle = css(col); c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 3; a++) { const q = (a * Math.PI) / 3 + s[0]; c.moveTo(-Math.cos(q) * r, -Math.sin(q) * r); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.stroke(); if (s[1] > 0.55) twinkle(c, 0, 0, 12 * k, 0.5 + 0.5 * Math.sin(d.t * 3 + s[0] * 9)); }),
    scales: (col) => (c, at) => { c.lineWidth = 2; for (let r = 0; r < 12; r++) for (let i = 0; i < 26; i++) { const p = at(((i + (r % 2) * 0.5) * TAU) / 26, 0.05 + r * 0.075); if (p[2] < 0.05) continue; c.strokeStyle = css(col, 0.55); c.beginPath(); c.arc(p[0], p[1], Math.max(2, (p[3] / 13) * 1.55 * p[2] * 1.02), 0.1, Math.PI - 0.1); c.stroke(); } },
    glitter: () => scatter(13, 7, (c, s, k, d) => twinkle(c, 0, 0, (5 + s[2] * 8) * k, 0.35 + 0.65 * Math.abs(Math.sin(d.t * 2 + s[0] * 9 + s[1] * 5))), 0.12, 0.97),
    gold: (col) => (c, at, d) => { // embroidery down the middle and two bands
      c.fillStyle = css(col); c.strokeStyle = css(col); c.lineWidth = 2.6;
      for (const v of [0.78, 0.88]) for (let i = 0; i < 34; i++) { const p = at((i * TAU) / 34, v); if (p[2] < 0.05) continue; c.beginPath(); c.ellipse(p[0], p[1], 5.4 * p[2], v > 0.8 ? 2.6 : 5.4, 0, 0, TAU); c.fill(); }
      for (let i = 0; i < 9; i++) for (const t of [-0.11, 0.11]) { const p = at(t, 0.03 + i * 0.085); if (p[2] < 0.1) continue; c.beginPath(); c.arc(p[0], p[1], 3.4, 0, TAU); c.fill(); }
      const line = (t) => { c.beginPath(); let on = false; for (let i = 0; i <= 14; i++) { const p = at(t, i * 0.055); if (p[2] < 0.05) { on = false; continue; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } c.stroke(); };
      line(-0.19); line(0.19); line(0);
      for (let i = 0; i < 8; i++) { const p = at((i * TAU) / 8 + 0.4, 0.6); if (p[2] < 0.15) continue; c.save(); c.translate(p[0], p[1]); c.scale(p[2], 1); star(c, 0, 0, 9, 0.5, 8); c.fill(); c.restore(); }
    },
    waves: (cols) => (c, at) => { cols.forEach((col, k) => { const v = lerp(0.3, 0.98, k / (cols.length - 1)); c.beginPath(); let on = false; for (let i = 0; i <= 40; i++) { const th = lerp(-1.5, 1.5, i / 40), p = at(th - 0, v); const y = p[1] + Math.sin(th * 7) * 3; on ? c.lineTo(p[0], y) : c.moveTo(p[0], y); on = true; } c.lineWidth = 11; c.lineCap = 'butt'; c.strokeStyle = css(col); c.stroke(); }); },
  };
  const mixPats = (...p) => (c, at, d) => p.forEach((f) => f(c, at, d));

  // ---------- bodice ----------
  function bodice(c, d, D, back) {
    const k = lerp(0.8, 1, Math.abs(Math.cos(d.turn))), a = rgb(D.top || D.a), ln = css(dark(D.topLine || a, 0.42));
    const hip = D.type === 'tee', y1 = hip ? 246 : 208, w1 = (hip ? 42 : 32) * k;
    const path = () => {
      c.beginPath();
      if (back) { c.moveTo(-33 * k, 120); c.quadraticCurveTo(0, 130, 33 * k, 120); }
      else if (D.neck === 'high') { c.moveTo(-15, 106); c.quadraticCurveTo(0, 112, 15, 106); c.lineTo(36 * k, 120); }
      else if (D.neck === 'v') { c.moveTo(-26 * k, 118); c.lineTo(0, 146); c.lineTo(26 * k, 118); }
      else if (D.neck === 'sweet') { c.moveTo(-36 * k, 126); c.bezierCurveTo(-26 * k, 128, -8, 126, 0, 139); c.bezierCurveTo(8, 126, 26 * k, 128, 36 * k, 126); }
      else { c.moveTo(-29 * k, 118); c.quadraticCurveTo(0, 150, 29 * k, 118); }
      c.quadraticCurveTo(48 * k, 124, 48 * k, 150);
      c.quadraticCurveTo(44 * k, 180, w1, y1);
      c.quadraticCurveTo(0, y1 + 7, -w1, y1);
      c.quadraticCurveTo(-44 * k, 180, -48 * k, 150);
      c.quadraticCurveTo(-48 * k, 124, (back ? -33 : D.neck === 'high' ? -36 : D.neck === 'v' ? -26 : D.neck === 'sweet' ? -36 : -29) * k, back ? 120 : D.neck === 'high' ? 120 : D.neck === 'sweet' ? 126 : 118);
      c.closePath();
    };
    path(); c.lineJoin = 'round'; c.lineWidth = 4.6; c.strokeStyle = ln; c.stroke();
    const g = c.createLinearGradient(-48, 0, 48, 0); g.addColorStop(0, css(dark(a, 0.16))); g.addColorStop(0.35, css(light(a, 0.2))); g.addColorStop(0.65, css(a)); g.addColorStop(1, css(dark(a, 0.2)));
    c.fillStyle = g; c.fill();
    c.save(); path(); c.clip();
    const cz = Math.cos(d.turn);
    if (cz > 0.12 && D.chest) { c.translate(Math.sin(d.turn) * 40, 0); c.scale(cz, 1); D.chest(c, d); }
    c.restore();
  }
  // decorations on the chest
  const CHEST = {
    heart: (col) => (c) => { c.fillStyle = css(col); heart(c, 0, 178, 14); c.fill(); },
    buttons: (col) => (c) => { for (let i = 0; i < 3; i++) gem(c, 0, 158 + i * 16, 4.6, col); },
    lace: (col) => (c) => { c.fillStyle = css(col); for (let i = -5; i <= 5; i++) { c.beginPath(); c.arc(i * 8, 139 + 11 - Math.abs(i) * Math.abs(i) * 0.95, 7, 0, TAU); c.fill(); } },
    ribbon: (col) => (c) => { c.strokeStyle = css(col); c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 4; i++) { const y = 154 + i * 13; c.moveTo(-9, y); c.lineTo(9, y + 9); c.moveTo(9, y); c.lineTo(-9, y + 9); } c.stroke(); },
    sash: (cols) => (c) => { cols.forEach((col, i) => { c.strokeStyle = css(col); c.lineWidth = 7; c.beginPath(); c.moveTo(-60, 118 + i * 7); c.lineTo(60, 186 + i * 7); c.stroke(); }); },
    gold: (col) => (c) => { c.strokeStyle = css(col); c.fillStyle = css(col); c.lineWidth = 3; c.beginPath(); c.moveTo(-28, 116); c.lineTo(0, 149); c.lineTo(28, 116); c.stroke(); c.lineWidth = 2.4; c.beginPath(); c.moveTo(-10, 150); c.lineTo(-10, 212); c.moveTo(10, 150); c.lineTo(10, 212); c.stroke(); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(0, 158 + i * 11, 3.6, 0, TAU); c.fill(); } },
    sparkle: () => (c, d) => { for (let i = 0; i < 9; i++) { const s = seeds[i]; twinkle(c, lerp(-36, 36, s[0]), lerp(140, 202, s[1]), 5 + s[2] * 6, 0.4 + 0.6 * Math.abs(Math.sin(d.t * 2.2 + s[3] * 8))); } },
    apron: (col) => (c) => { c.fillStyle = css(col); c.beginPath(); c.moveTo(-20, 150); c.lineTo(20, 150); c.lineTo(24, 215); c.lineTo(-24, 215); c.fill(); },
    dots: (col) => (c) => { c.fillStyle = css(col); for (let y = 0; y < 5; y++) for (let x = -3; x <= 3; x++) { c.beginPath(); c.arc(x * 15 + (y % 2) * 7.5, 132 + y * 17, 4.2, 0, TAU); c.fill(); } },
    stripes: (col) => (c) => { c.fillStyle = css(col); for (let y = 0; y < 5; y++) c.fillRect(-60, 142 + y * 24, 120, 11); },
    star: (col) => (c) => { star(c, 0, 184, 19, 0.5, 5, 0); c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = css(col); c.stroke(); c.fillStyle = css(col); c.fill(); },
    rocket: (col) => (c) => { c.save(); c.translate(0, 186); c.rotate(0.35); c.fillStyle = '#ff9a3d'; c.beginPath(); c.moveTo(-6, 17); c.lineTo(0, 32); c.lineTo(6, 17); c.fill(); c.fillStyle = '#ff5f6d'; c.beginPath(); c.moveTo(-8, 4); c.lineTo(-17, 19); c.lineTo(17, 19); c.lineTo(8, 4); c.fill(); c.fillStyle = css(col); c.beginPath(); c.moveTo(0, -27); c.bezierCurveTo(13, -14, 12, 8, 8, 18); c.lineTo(-8, 18); c.bezierCurveTo(-12, 8, -13, -14, 0, -27); c.fill(); c.fillStyle = '#5fb7ff'; c.beginPath(); c.arc(0, -4, 5.4, 0, TAU); c.fill(); c.restore(); },
  };

  // ---------- the wardrobe ----------
  const DRESSES = [
    { k: 'princess', n: 'فستان الأميرة!', type: 'ball', a: '#ffb1d6', b: '#ff6fb0', top: '#ff7fbb', trim: '#fff2fa', sleeve: 'puff', neck: 'sweet', chest: 'lace', chestC: '#fff2fa', belt: '#ffe27a', drape: '#ffd3e8', pat: mixPats(PATS.glitter()), bows: '#ff4f9e' },
    { k: 'snow', n: 'فستان الثلج!', type: 'aline', a: '#d9f2ff', b: '#7cc4f7', top: '#a5dbff', trim: '#ffffff', sleeve: 'bell', sleeveC: '#d9f2ff', neck: 'high', chest: 'sparkle', belt: '#ffffff', pat: PATS.snow('#ffffff'), lace: 13 },
    { k: 'sun', n: 'فستان الزهور!', type: 'aline', a: '#fff0a6', b: '#ffd257', top: '#ffe07a', trim: '#ff9bc4', sleeve: 'cap', neck: 'round', belt: '#ff8fbd', pat: PATS.flowers(['#ff8fbd', '#ffffff', '#ff9d5c']), beltBow: '#ff6fa8' },
    { k: 'sea', n: 'فستان حورية البحر!', type: 'mermaid', a: '#8ff0dc', b: '#2fb5b5', top: '#b48cf2', trim: '#ffe27a', sleeve: 'ruffle', sleeveC: '#cdb0ff', neck: 'sweet', chest: 'sparkle', belt: '#ffe27a', pat: PATS.scales('#e6fff8') },
    { k: 'night', n: 'فستان النجوم!', type: 'ball', a: '#5b4bc4', b: '#2b2470', top: '#4a3bb0', trim: '#ffe27a', sleeve: 'long', sleeveC: '#6a5ad0', neck: 'round', chest: 'sparkle', belt: '#ffe27a', pat: PATS.stars('#ffe27a', '#fff6cf') },
    { k: 'fairy', n: 'فستان الجنّية!', type: 'petal', a: '#d6f59a', b: '#7ccb4c', top: '#9bdc62', trim: null, sleeve: 'petal', sleeveC: '#c6ee86', neck: 'round', belt: '#ff9bd0', beltBow: '#ff7fc0', pat: PATS.glitter() },
    { k: 'dots', n: 'فستان منقّط!', type: 'aline', a: '#ff6b74', b: '#e63b4c', top: '#f44a5a', trim: '#ffffff', sleeve: 'puff', sleeveC: '#ffffff', neck: 'round', belt: '#ffffff', chest: 'dots', chestC: '#ffffff', pat: PATS.dots('#ffffff'), beltBow: '#ffffff', lace: 12 },
    { k: 'kaftan', n: 'قفطان ذهبي!', type: 'kaftan', a: '#23a08b', b: '#0e6f63', top: '#1f9984', trim: '#ffd35c', sleeve: 'bell', sleeveC: '#23a08b', neck: 'v', chest: 'gold', chestC: '#ffd35c', belt: '#ffd35c', pat: PATS.gold('#ffd35c') },
    { k: 'rainbow', n: 'فستان قوس قزح!', type: 'tiers', a: '#ffffff', b: '#fff4fb', top: '#ffffff', topLine: '#d58ab8', tiers: ['#ff7a8a', '#ffb35c', '#ffe46b', '#8fe08a', '#7cc8ff', '#b79cff'], sleeve: 'puff', sleeveC: '#ffffff', neck: 'round', belt: '#b79cff', chest: 'heart', chestC: '#ff7a8a' },
    { k: 'ballet', n: 'فستان الباليه!', type: 'tutu', a: '#ffe3f0', b: '#ffb3d6', top: '#ff9fcb', trim: '#ffffff', sleeve: 'ruffle', sleeveC: '#ffd3e8', neck: 'sweet', belt: '#ffffff', chest: 'sparkle', tights: '#fff0f6', beltBow: '#ff7fb8' },
  ];
  const TEE = { k: 'tee', n: 'قميص', type: 'tee', a: '#cdbcff', b: '#b79cf5', top: '#cdbcff', sleeve: 'tee', neck: 'round', chest: 'heart', chestC: '#ff8fbd', tights: '#8d7ad8' };
  // a boy's clothes: a T-shirt and trousers
  const shirt = (top, pants, chest, chestC = '#ffffff', o = {}) => chestOf({ k: 'shirt', n: 'قميص', type: 'tee', a: top, b: top, top, sleeve: 'tee', neck: 'round', chest, chestC, pants, ...o });
  const chestOf = (D) => { if (!D.chest || typeof D.chest === 'function') return D; const f = CHEST[D.chest](D.chestC || '#fff'); return { ...D, chest: f }; };
  [TEE, ...DRESSES].forEach((D) => { if (D.chest) D.chest = chestOf(D).chest; });

  Doll.clothes = (c, D, d, back, full) => {
    if (!D.sleeve) D = TEE;
    if (D.type === 'salon') { // the hairdresser's cape: covers everything from the neck down
      skirt(c, d, { a: D.a, b: D.b, y0: 111, w0: 19, y1: 356, w1: 116, bulge: 0.86, depth: 16, lobes: 8, amp: 6, folds: 10, trim: '#ff8fc6', pat: PATS.hearts('#ff9ccd'), lift: 0 });
      c.beginPath(); c.ellipse(0, 112, 25, 8.5, 0, 0, TAU); c.fillStyle = '#ff8fc6'; c.fill(); c.lineWidth = 3; c.strokeStyle = css(dark('#ff8fc6', 0.4)); c.stroke();
      bow(c, 0, 121, 14, '#ff5fa2');
      return;
    }
    const k = lerp(0.82, 1, Math.abs(Math.cos(d.turn)));
    const base = { y0: 202, w0: 31 * k, a: D.a, b: D.b, trim: D.trim, pat: D.pat, lace: D.lace };
    if (D.type === 'ball') {
      skirt(c, d, { ...base, y1: 382, w1: 132, bulge: 0.92, depth: 16, lobes: 14, amp: 7, folds: 14 });
      if (D.drape) { // gathered overskirt with bows
        const S = skirt(c, d, { ...base, a: light(D.a, 0.35), b: D.drape, y1: 296, w1: 116, bulge: 0.9, depth: 14, lobes: 6, amp: 30, folds: 0, trim: null, pat: null, line: dark(D.b, 0.2) });
        if (D.bows) for (let i = 0; i < 6; i++) { const p = S.at(((i + 0.5) * TAU) / 6 - 0.52 + 0.52, 0.93); if (p[2] > 0.2) bow(c, p[0], p[1] - 6, 11 * (0.5 + p[2] * 0.5), D.bows); }
      }
    } else if (D.type === 'aline') skirt(c, d, { ...base, y1: 368, w1: 104, bulge: 0.35, depth: 14, lobes: 10, amp: 8, folds: 12 });
    else if (D.type === 'kaftan') skirt(c, d, { ...base, y1: 398, w1: 84, bulge: 0.3, depth: 11, folds: 6, trimW: 9, lift: 8 });
    else if (D.type === 'mermaid') {
      skirt(c, d, { ...base, a: light(D.a, 0.2), b: D.b, y0: 326, w0: 30, y1: 398, w1: 96, bulge: 0.12, depth: 15, lobes: 8, amp: 14, folds: 12, pat: PATS.glitter(), swing: 1.3 });
      skirt(c, d, { ...base, y1: 344, w1: 33, hip: 47, depth: 7, folds: 0, trim: null, swing: 0.4, lift: 0 });
    } else if (D.type === 'petal') {
      skirt(c, d, { ...base, a: light(D.b, 0.1), b: dark(D.b, 0.12), y1: 338, w1: 98, bulge: 0.7, depth: 12, petal: 9, petalH: 46, folds: 9, pat: null });
      skirt(c, d, { ...base, y1: 300, w1: 88, bulge: 0.75, depth: 12, petal: 7, petalH: 48, folds: 7 });
    } else if (D.type === 'tiers') {
      const n = D.tiers.length;
      for (let i = n - 1; i >= 0; i--) { const v = (i + 1) / n, col = D.tiers[i]; skirt(c, d, { ...base, a: light(col, 0.35), b: col, y1: 214 + v * 154, w1: lerp(46, 118, Math.pow(v, 0.8)), bulge: 0.75, depth: 12, lobes: 12, amp: 9, folds: 12, trim: null, pat: i % 2 ? null : PATS.glitter() }); }
    } else if (D.type === 'tutu') {
      for (let i = 3; i >= 0; i--) skirt(c, d, { ...base, a: light(D.a, 0.3 - i * 0.05), b: mix(D.b, '#ffffff', 0.5 - i * 0.16), y1: 262 - i * 9 + 18, w1: 112 - (3 - i) * 10, bulge: 0.96, depth: 13 + i * 2, lobes: 16, amp: 10, folds: 16, trim: null, lift: 12, pat: i === 0 ? PATS.glitter() : null, line: dark(D.b, 0.22) });
    }
    else if (D.type === 'skater') { // short and wide, two layers with a soft white hem
      skirt(c, d, { ...base, a: light(D.a, 0.4), b: mix(D.b, '#ffffff', 0.55), y1: 338, w1: 106, bulge: 0.8, depth: 14, lobes: 11, amp: 9, folds: 11, pat: null, trim: null });
      skirt(c, d, { ...base, y1: 318, w1: 104, bulge: 0.82, depth: 14, lobes: 9, amp: 8, folds: 10, trimW: 13 });
    }
    else if (D.type === 'sea') skirt(c, d, { ...base, y1: 238, w1: 57, bulge: 0.85, depth: 10, lobes: 9, amp: 9, folds: 9 }); // a mermaid's top ends in a frill
    bodice(c, d, D, back);
    if (D.belt) {
      const w = 33 * k; c.beginPath(); c.moveTo(-w, 199); c.quadraticCurveTo(0, 207, w, 199); c.lineTo(w, 208); c.quadraticCurveTo(0, 216, -w, 208); c.closePath();
      c.fillStyle = css(D.belt); c.fill(); c.lineWidth = 2; c.strokeStyle = css(dark(D.belt, 0.35)); c.stroke();
      if (!back && !D.beltBow && D.type !== 'kaftan') gem(c, 0, 207, 6.5, D.b);
    }
    if (D.type === 'petal' && !back) for (let i = -2; i <= 2; i++) flower(c, i * 14, 207 + (2 - Math.abs(i)) * 1.6, 9, i % 2 ? '#ffffff' : '#ff9bd0', '#ffe27a', 5, i);
    else if (D.beltBow) bow(c, back ? 0 : -14, back ? 210 : 207, back ? 34 : 15, D.beltBow);
    else if (back && D.bows) bow(c, 0, 212, 36, D.bows);
  };

  Doll.sleeve = (c, A, D, d) => {
    if (D.sleeve === 'none') return;
    if (!D.sleeve) D = TEE;
    const [s, e, h] = A.p, col = rgb(D.sleeveC || D.top || D.a), ln = css(dark(D.topLine || D.top || D.a, 0.42)), ax = e[0] - s[0], ay = e[1] - s[1], ang = Math.atan2(ay, ax);
    c.lineJoin = 'round'; c.lineCap = 'round';
    const tube = (a, b, w) => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = w + 4.6; c.strokeStyle = ln; c.stroke(); c.lineWidth = w; c.strokeStyle = css(col); c.stroke(); };
    if (D.sleeve === 'tee') { tube(s, [lerp(s[0], e[0], 0.55), lerp(s[1], e[1], 0.55)], 27); return; }
    if (D.sleeve === 'long' || D.sleeve === 'bell') {
      const w = D.sleeve === 'long' ? 25 : 24, H = [lerp(e[0], h[0], 0.8), lerp(e[1], h[1], 0.8)];
      const p = () => { c.beginPath(); c.moveTo(s[0], s[1]); c.lineTo(lerp(s[0], e[0], 0.72), lerp(s[1], e[1], 0.72)); c.quadraticCurveTo(e[0], e[1], lerp(e[0], H[0], 0.28), lerp(e[1], H[1], 0.28)); c.lineTo(H[0], H[1]); };
      p(); c.lineWidth = w + 4.6; c.strokeStyle = ln; c.stroke();
      if (D.sleeve === 'bell') {
        const a = Math.atan2(h[1] - e[1], h[0] - e[0]), nx = -Math.sin(a), ny = Math.cos(a), q = [lerp(e[0], h[0], 0.92), lerp(e[1], h[1], 0.92)], m = [lerp(e[0], h[0], 0.12), lerp(e[1], h[1], 0.12)];
        const droop = Math.abs(Math.cos(a)) * 14; // wide cuffs hang down when the arm is up or level
        c.beginPath(); c.moveTo(m[0] + nx * 13, m[1] + ny * 13); c.lineTo(q[0] + nx * 24, q[1] + ny * 24 + droop); c.quadraticCurveTo(q[0] + Math.cos(a) * 9, q[1] + Math.sin(a) * 9 + droop, q[0] - nx * 24, q[1] - ny * 24 + droop * 0.4); c.lineTo(m[0] - nx * 13, m[1] - ny * 13); c.closePath();
        c.lineWidth = 4.6; c.stroke(); c.fillStyle = css(col); c.fill();
        c.beginPath(); c.moveTo(q[0] + nx * 22, q[1] + ny * 22 + droop - 2); c.quadraticCurveTo(q[0] + Math.cos(a) * 6, q[1] + Math.sin(a) * 6 + droop - 2, q[0] - nx * 22, q[1] - ny * 22 + droop * 0.4 - 1); c.lineWidth = 5; c.strokeStyle = css(D.trim || '#fff'); c.stroke();
      }
      p(); c.lineWidth = w; c.strokeStyle = css(col); c.stroke();
      if (D.sleeve === 'long') { const a = Math.atan2(h[1] - e[1], h[0] - e[0]); c.save(); c.translate(H[0] + Math.cos(a) * 9, H[1] + Math.sin(a) * 9); c.rotate(a); c.fillStyle = css(D.trim || '#fff'); c.strokeStyle = ln; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 5, 14.5, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
      return;
    }
    c.save(); c.translate(s[0], s[1]); c.rotate(ang);
    if (D.sleeve === 'puff') {
      const g = c.createRadialGradient(4, -8, 3, 10, 0, 28); g.addColorStop(0, css(light(col, 0.45))); g.addColorStop(0.6, css(col)); g.addColorStop(1, css(dark(col, 0.18)));
      c.beginPath(); c.moveTo(-15, -9); c.bezierCurveTo(-13, -31, 22, -32, 30, -13); c.lineTo(31, 13); c.bezierCurveTo(22, 32, -13, 31, -15, 9); c.closePath();
      c.lineWidth = 4.6; c.strokeStyle = ln; c.stroke(); c.fillStyle = g; c.fill();
      c.strokeStyle = css(dark(col, 0.35), 0.4); c.lineWidth = 2; c.beginPath(); for (const y of [-9, 0, 9]) { c.moveTo(29, y); c.quadraticCurveTo(16, y * 1.4, 5, y * 1.5); } c.stroke();
      c.fillStyle = css(D.trim || '#fff'); c.strokeStyle = ln; c.lineWidth = 2.2; c.beginPath(); c.ellipse(31, 0, 5.2, 14.5, 0, 0, TAU); c.fill(); c.stroke();
    } else if (D.sleeve === 'cap') {
      c.beginPath(); c.moveTo(-14, -12); c.quadraticCurveTo(8, -26, 22, -17); c.quadraticCurveTo(17, 0, 22, 17); c.quadraticCurveTo(8, 24, -14, 12); c.closePath(); c.lineWidth = 4.6; c.strokeStyle = ln; c.stroke(); c.fillStyle = css(col); c.fill();
      c.strokeStyle = css(D.trim || '#fff'); c.lineWidth = 4; c.beginPath(); c.moveTo(21, -16); c.quadraticCurveTo(16, 0, 21, 16); c.stroke();
    } else if (D.sleeve === 'petal') {
      for (const r of [0.5, -0.5, 0]) { c.save(); c.rotate(r); c.beginPath(); c.moveTo(-12, 0); c.quadraticCurveTo(10, -22, 31, 0); c.quadraticCurveTo(10, 22, -12, 0); c.lineWidth = 4; c.strokeStyle = ln; c.stroke(); c.fillStyle = css(light(col, r === 0 ? 0.2 : 0)); c.fill(); c.strokeStyle = css(dark(col, 0.3), 0.5); c.lineWidth = 1.6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(24, 0); c.stroke(); c.restore(); }
    } else { // ruffle
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(9 - Math.abs(i) * 3, i * 11, 12, 0, TAU); c.lineWidth = 4; c.strokeStyle = ln; c.stroke(); }
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(9 - Math.abs(i) * 3, i * 11, 12, 0, TAU); c.fillStyle = css(light(col, 0.15 * (i + 1))); c.fill(); }
    }
    c.restore();
  };

  // ---------- shoes ----------
  const SHOES = [
    { k: 'pink', n: 'حذاء وردي!', type: 'flat', a: '#ff7fb5', b: '#ffffff' },
    { k: 'glass', n: 'حذاء من زجاج!', type: 'glass', a: '#bfeaff' },
    { k: 'boots', n: 'حذاء طويل!', type: 'boot', a: '#a675f0', b: '#ffe27a' },
    { k: 'gold', n: 'حذاء ذهبي!', type: 'flat', a: '#ffcf4a', b: '#fff6cf' },
    { k: 'bunny', n: 'خفّ الأرنب!', type: 'bunny', a: '#ffffff' },
    { k: 'ballet', n: 'حذاء الباليه!', type: 'ballet', a: '#ffb3d1' },
    { k: 'skate', n: 'حذاء التزلّج!', type: 'skate', a: '#6fd0ff', b: '#ff7fb5' },
  ];
  Doll.shoe = (c, x, y, s, shoe, d) => {
    c.save(); c.translate(x, y); c.scale(s, 1);
    const [sk, , ln] = d.skin; c.lineJoin = 'round'; c.lineWidth = 2.6;
    const foot = () => { c.beginPath(); c.moveTo(-11, -8); c.bezierCurveTo(-15, 8, -12, 14, 0, 14); c.lineTo(14, 14); c.bezierCurveTo(25, 14, 24, 0, 11, -6); c.closePath(); };
    if (!shoe) { foot(); c.fillStyle = css(sk); c.fill(); c.strokeStyle = css(ln); c.beginPath(); c.moveTo(-11, -4); c.bezierCurveTo(-15, 8, -12, 14, 0, 14); c.lineTo(14, 14); c.bezierCurveTo(25, 14, 24, 0, 11, -5); c.stroke(); c.restore(); return; }
    const a = shoe.a, L = css(dark(a, 0.45));
    if (shoe.type === 'flat') {
      foot(); c.fillStyle = css(sk); c.fill();
      c.beginPath(); c.moveTo(-12, -4); c.bezierCurveTo(-15, 8, -12, 14.5, 0, 14.5); c.lineTo(14, 14.5); c.bezierCurveTo(27, 14.5, 25, 1, 12, -2); c.quadraticCurveTo(2, 7, -12, -4); c.closePath(); c.fillStyle = css(a); c.fill(); c.strokeStyle = L; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(15, 5, 5, 2.6, 0.4, 0, TAU); c.fill();
      c.strokeStyle = css(a); c.lineWidth = 4; c.beginPath(); c.moveTo(-11, -9); c.quadraticCurveTo(0, -4, 11, -9); c.stroke();
      bow(c, 9, 1, 7.5, shoe.b || '#fff');
    } else if (shoe.type === 'sneaker') {
      c.beginPath(); c.moveTo(-13, -13); c.lineTo(10, -13); c.bezierCurveTo(14, -4, 28, -3, 27, 9); c.lineTo(-14, 9); c.bezierCurveTo(-17, 2, -15, -6, -13, -13); c.closePath(); c.fillStyle = css(a); c.fill(); c.strokeStyle = L; c.stroke();
      c.beginPath(); c.moveTo(-15, 8); c.lineTo(27, 8); c.quadraticCurveTo(29, 16, 22, 16); c.lineTo(-10, 16); c.quadraticCurveTo(-17, 16, -15, 8); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.8; c.lineCap = 'round'; c.beginPath(); c.moveTo(2, -9); c.lineTo(10, -5); c.moveTo(6, -4); c.lineTo(15, -1); c.stroke(); c.fillStyle = '#fff'; star(c, -5, -1, 5, 0.5); c.fill();
    } else if (shoe.type === 'glass') {
      foot(); c.fillStyle = css(sk, 0.75); c.fill();
      c.beginPath(); c.moveTo(-13, -5); c.bezierCurveTo(-17, 8, -13, 15, 0, 15); c.lineTo(15, 15); c.bezierCurveTo(28, 15, 26, 0, 12, -4); c.quadraticCurveTo(2, 5, -13, -5); c.closePath();
      const g = c.createLinearGradient(-14, -4, 20, 16); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.5, css(a, 0.75)); g.addColorStop(1, css(mix(a, '#b9a5ff', 0.5), 0.85)); c.fillStyle = g; c.fill(); c.strokeStyle = css(dark(a, 0.3)); c.stroke();
      if (shoe.orn === 'star') star(c, 10, 4, 7, 0.5); else heart(c, 10, 4, 5); c.fillStyle = shoe.ornC || '#ff9fd0'; if (shoe.orn === 'flower') flower(c, 10, 4, 7, shoe.ornC || '#ff9fd0', '#ffe27a', 5); else c.fill(); twinkle(c, 19, 2, 11, 0.6 + 0.4 * Math.sin(d.t * 4 + s), '#fff');
    } else if (shoe.type === 'boot') {
      c.beginPath(); c.moveTo(-15, -52); c.lineTo(15, -52); c.lineTo(14, -8); c.bezierCurveTo(28, -2, 28, 15, 14, 15); c.lineTo(-6, 15); c.bezierCurveTo(-17, 15, -15, 0, -14, -10); c.closePath();
      const g = c.createLinearGradient(-15, 0, 18, 0); g.addColorStop(0, css(dark(a, 0.15))); g.addColorStop(0.4, css(light(a, 0.25))); g.addColorStop(1, css(a)); c.fillStyle = g; c.fill(); c.strokeStyle = L; c.stroke();
      c.beginPath(); c.ellipse(0, -51, 17, 6, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = css(dark('#ffffff', 0.25)); c.stroke(); star(c, 3, -28, 8, 0.48); c.fillStyle = css(shoe.b); c.fill();
    } else if (shoe.type === 'bunny') {
      c.beginPath(); c.ellipse(4, 5, 23, 13, 0, 0, TAU); c.fillStyle = css(a); c.fill(); c.strokeStyle = css('#cfa3bd'); c.stroke();
      for (const k of [2, 12]) { c.beginPath(); c.ellipse(k, -11, 4.6, 12, (k - 7) * 0.05, 0, TAU); c.fillStyle = css(a); c.fill(); c.stroke(); c.beginPath(); c.ellipse(k, -10, 2.2, 7, (k - 7) * 0.05, 0, TAU); c.fillStyle = '#ffb6d4'; c.fill(); }
      c.fillStyle = '#4a2f4a'; c.beginPath(); c.arc(5, 3, 2.2, 0, TAU); c.arc(17, 3, 2.2, 0, TAU); c.fill(); c.fillStyle = '#ff7fb0'; c.beginPath(); c.ellipse(11, 7, 2.6, 1.9, 0, 0, TAU); c.fill();
    } else if (shoe.type === 'ballet') {
      c.beginPath(); c.moveTo(-10, -8); c.quadraticCurveTo(-12, 12, 0, 19); c.quadraticCurveTo(13, 12, 11, -8); c.quadraticCurveTo(0, 2, -10, -8); c.closePath(); c.fillStyle = css(a); c.fill(); c.strokeStyle = css(dark(a, 0.35)); c.stroke();
      c.strokeStyle = css(a); c.lineWidth = 3.6; c.beginPath(); c.moveTo(-11, -12); c.lineTo(11, -26); c.moveTo(11, -12); c.lineTo(-11, -26); c.moveTo(-11, -30); c.lineTo(11, -36); c.stroke();
    } else if (shoe.type === 'skate') {
      c.beginPath(); c.moveTo(-14, -26); c.lineTo(13, -26); c.lineTo(13, -9); c.bezierCurveTo(27, -5, 27, 9, 14, 9); c.lineTo(-8, 9); c.bezierCurveTo(-17, 9, -14, -8, -14, -26); c.closePath(); c.fillStyle = css(a); c.fill(); c.strokeStyle = L; c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); for (const k of [-20, -13, -6]) { c.moveTo(0, k); c.lineTo(12, k + 3); } c.stroke();
      for (const k of [-7, 4, 15]) { c.beginPath(); c.arc(k, 14, 5.6, 0, TAU); c.fillStyle = css(shoe.b); c.fill(); c.lineWidth = 2; c.strokeStyle = css(dark(shoe.b, 0.4)); c.stroke(); }
    } else if (shoe.type === 'ice') { // a high white boot on a steel blade
      c.beginPath(); c.moveTo(-13, 8); c.lineTo(-10, 16); c.lineTo(-18, 16); c.quadraticCurveTo(-21, 21, -14, 21); c.lineTo(20, 21); c.quadraticCurveTo(30, 20, 28, 12); c.quadraticCurveTo(24, 16, 16, 16); c.lineTo(17, 8); c.lineTo(9, 8); c.lineTo(10, 16); c.lineTo(-3, 16); c.lineTo(-4, 8); c.closePath(); const m = c.createLinearGradient(0, 8, 0, 21); m.addColorStop(0, '#8fa9cc'); m.addColorStop(0.5, '#ffffff'); m.addColorStop(1, '#a9c0dd'); c.fillStyle = m; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5a6f9c'; c.stroke(); c.lineWidth = 2.6;
      c.beginPath(); c.moveTo(-14, -36); c.lineTo(13, -36); c.lineTo(13, -10); c.bezierCurveTo(27, -6, 27, 9, 14, 9); c.lineTo(-8, 9); c.bezierCurveTo(-17, 9, -14, -8, -14, -36); c.closePath(); const g = c.createLinearGradient(-14, 0, 20, 0); g.addColorStop(0, css(dark(a, 0.1))); g.addColorStop(0.4, css(light(a, 0.5))); g.addColorStop(1, css(a)); c.fillStyle = g; c.fill(); c.strokeStyle = L; c.stroke();
      c.strokeStyle = css(shoe.b); c.lineWidth = 2.6; c.beginPath(); for (const k of [-27, -19, -11]) { c.moveTo(0, k); c.lineTo(12, k + 3); } c.stroke(); c.beginPath(); c.ellipse(0, -36, 17, 6.5, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = css(dark('#ffffff', 0.25)); c.stroke();
    }
    c.restore();
  };

  // ---------- on the head ----------
  const HEADS = [
    { k: 'crown', n: 'تاج ذهبي!', type: 'crown', a: '#ffcf3f' },
    { k: 'bow', n: 'ربطة شعر!', type: 'bow', a: '#ff5fa2' },
    { k: 'wreath', n: 'تاج الزهور!', type: 'wreath' },
    { k: 'cat', n: 'أذنا قطة!', type: 'cat', a: '#4a3350' },
    { k: 'tiara', n: 'تاج من ألماس!', type: 'tiara', a: '#dff3ff' },
    { k: 'uni', n: 'قرن اليونيكورن!', type: 'uni' },
    { k: 'hat', n: 'قبعة جميلة!', type: 'hat', a: '#ffe2a6', b: '#ff7fb5' },
    { k: 'veil', n: 'طرحة العروس!', type: 'veil', a: '#ffffff' },
  ];
  // a point on the ball of the head: azimuth, elevation (radians), radius → [x, y, depth]
  const ball = (d, az, elv, r = 107) => { const a = az + d.yaw, k = Math.cos(elv) * r; return [k * Math.sin(a), -Math.sin(elv) * r + d.pitch * 10 * Math.cos(a), Math.cos(a) * Math.cos(elv)]; };
  Doll.headwear = (c, h, d, back) => {
    if (h.draw) { if (!back) h.draw(c, d); return; } // a game's own hat
    const S = Math.sin(d.yaw), t = d.t;
    c.lineJoin = 'round'; c.lineCap = 'round';
    if (h.type === 'crown') {
      const g = c.createLinearGradient(-50, -150, 50, -84); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.45, css(h.a)); g.addColorStop(1, '#e79a12');
      const x = S * 22, w = 50; c.save(); c.translate(x, 0);
      c.beginPath(); c.moveTo(-w, -84); c.lineTo(-w - 7, -128); c.lineTo(-w * 0.52, -106); c.lineTo(-w * 0.36, -141); c.lineTo(0, -112); c.lineTo(w * 0.36, -141); c.lineTo(w * 0.52, -106); c.lineTo(w + 7, -128); c.lineTo(w, -84); c.quadraticCurveTo(0, -100, -w, -84); c.closePath();
      c.moveTo(0, 0);
      c.fillStyle = g; c.lineWidth = 4; c.strokeStyle = '#b06a08'; c.stroke(); c.fill();
      c.beginPath(); c.moveTo(-w + 1, -91); c.quadraticCurveTo(0, -107, w - 1, -91); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.5)'; c.stroke();
      if (!back) { gem(c, 0, -108, 8, '#ff4f8b'); gem(c, -27, -102, 5.6, '#4db8ff'); gem(c, 27, -102, 5.6, '#4db8ff'); }
      [[-w - 7, -130, 5.5], [-w * 0.36, -144, 6.5], [w * 0.36, -144, 6.5], [w + 7, -130, 5.5]].forEach(([a, b, r]) => gem(c, a, b, r, '#fff1a6'));
      twinkle(c, -w * 0.36, -146, 16, Math.max(0, Math.sin(t * 2.4)), '#fff'); twinkle(c, w * 0.7, -112, 12, Math.max(0, Math.sin(t * 2.4 + 2)), '#fff');
      c.restore();
    } else if (h.type === 'tiara') {
      const x = S * 26; c.save(); c.translate(x, 0);
      c.strokeStyle = '#9fb6d8'; c.lineWidth = 8; c.beginPath(); c.moveTo(-72, -66); c.quadraticCurveTo(0, -116, 72, -66); c.stroke(); c.strokeStyle = '#f4faff'; c.lineWidth = 4.4; c.stroke();
      const pk = [[-48, -84, 16], [-25, -96, 26], [0, -101, 42], [25, -96, 26], [48, -84, 16]];
      pk.forEach(([a, b, hh]) => { c.beginPath(); c.moveTo(a - 11, b); c.quadraticCurveTo(a - 4, b - hh * 0.5, a, b - hh); c.quadraticCurveTo(a + 4, b - hh * 0.5, a + 11, b); c.lineWidth = 5; c.strokeStyle = '#9fb6d8'; c.stroke(); c.lineWidth = 2.4; c.strokeStyle = '#fff'; c.stroke(); gem(c, a, b - hh, hh * 0.13 + 2.6, '#aee3ff'); gem(c, a, b - 5, 4.6, a ? '#b9a5ff' : '#ff8fc4'); });
      heart(c, 0, -120, 9); c.fillStyle = '#ff7fbb'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#d14a8a'; c.stroke();
      pk.forEach(([a, b, hh], i) => twinkle(c, a, b - hh, 14, Math.max(0, Math.sin(t * 2.6 + i * 1.4)), '#fff'));
      c.restore();
    } else if (h.type === 'bow') { const p = ball(d, 0.62, 0.86, 106); if (p[2] > -0.3) bow(c, p[0], p[1], 40, h.a, 0.35); } else if (h.type === 'wreath') {
      const cols = ['#ff8fbd', '#ffffff', '#ffd257', '#b79cff', '#ff9d7a'];
      const its = []; for (let i = 0; i < 26; i++) { const az = (i * TAU) / 26, p = ball(d, az, 0.62 + 0.14 * Math.cos(az), 107); its.push([p, i]); }
      its.sort((a, b) => a[0][2] - b[0][2]).forEach(([p, i]) => { if (p[2] < -0.12) return; c.save(); c.translate(p[0], p[1]); c.scale(Math.max(0.35, 0.45 + p[2] * 0.7), 1); c.fillStyle = '#79c255'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(k * 9, 6, 8, 4, k * 0.5, 0, TAU); c.fill(); } flower(c, 0, 0, i % 3 ? 12 : 16, cols[i % 5], i % 5 === 2 ? '#ff9d3c' : '#ffe27a', 5, i); c.restore(); });
    } else if (h.type === 'cat' || h.type === 'bunny') {
      for (const s of [-1, 1]) {
        const p = ball(d, s * 0.95, 0.92, 100), tw = Math.max(0, Math.sin(t * 1.3 + s) - 0.93) * 3;
        c.save(); c.translate(p[0], p[1]); c.rotate(s * (0.42 + tw)); c.lineWidth = 4;
        c.beginPath(); c.moveTo(-27, 8); c.quadraticCurveTo(-20, -30, 0, -50); c.quadraticCurveTo(20, -30, 27, 8); c.closePath(); c.fillStyle = css(h.a); c.fill(); c.strokeStyle = css(dark(h.a, 0.5)); c.stroke();
        c.beginPath(); c.moveTo(-14, 4); c.quadraticCurveTo(-9, -20, 0, -32); c.quadraticCurveTo(9, -20, 14, 4); c.closePath(); c.fillStyle = '#ffa9cf'; c.fill(); c.restore();
      }
      c.strokeStyle = css(h.a); c.lineWidth = 7; c.beginPath(); c.moveTo(-94 + S * 8, -40); c.quadraticCurveTo(S * 26, -148, 94 + S * 8, -40); c.stroke();
    } else if (h.type === 'uni') {
      const p = ball(d, 0, 1.0, 100); c.save(); c.translate(p[0], p[1]); c.rotate(S * 0.35);
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 40, 6, 11, 21, s * 0.5, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c99ac8'; c.stroke(); c.beginPath(); c.ellipse(s * 40, 9, 5, 12, s * 0.5, 0, TAU); c.fillStyle = '#ffb6d4'; c.fill(); }
      const g = c.createLinearGradient(-14, 0, 14, 0); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, '#ffd257'); g.addColorStop(1, '#f0a030');
      c.beginPath(); c.moveTo(-15, 4); c.lineTo(0, -72); c.lineTo(15, 4); c.quadraticCurveTo(0, 10, -15, 4); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#b8700f'; c.stroke();
      c.strokeStyle = 'rgba(184,112,15,.6)'; c.lineWidth = 2.6; c.beginPath(); for (let i = 0; i < 5; i++) { const y = -4 - i * 13, w = 14 - i * 2.5; c.moveTo(-w, y); c.quadraticCurveTo(0, y - 1, w, y - 9); } c.stroke();
      flower(c, -21, 7, 15, '#ff8fbd', '#ffe27a'); flower(c, 21, 7, 15, '#b79cff', '#ffe27a'); flower(c, 0, 11, 13, '#8fe0d0', '#fff');
      twinkle(c, 0, -74, 16, Math.max(0, Math.sin(t * 2.6)), '#fff'); c.restore();
    } else if (h.type === 'hat') {
      c.save(); c.translate(S * 10, 0); c.rotate(-0.05);
      c.beginPath(); c.ellipse(0, -62, 138, 30, 0, 0, TAU); c.fillStyle = css(h.a); c.fill(); c.lineWidth = 4; c.strokeStyle = css(dark(h.a, 0.4)); c.stroke();
      c.beginPath(); c.moveTo(-76, -68); c.bezierCurveTo(-74, -150, 74, -150, 76, -68); c.quadraticCurveTo(0, -50, -76, -68); c.closePath(); const g = c.createLinearGradient(-70, 0, 70, 0); g.addColorStop(0, css(light(h.a, 0.2))); g.addColorStop(1, css(dark(h.a, 0.12))); c.fillStyle = g; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(-76, -72); c.quadraticCurveTo(0, -52, 76, -72); c.lineTo(75, -90); c.quadraticCurveTo(0, -70, -75, -90); c.closePath(); c.fillStyle = css(h.b); c.fill(); c.lineWidth = 2.6; c.strokeStyle = css(dark(h.b, 0.4)); c.stroke();
      bow(c, 52, -76, 24, h.b, 0.1); flower(c, -40, -72, 14, '#ffffff', '#ffd257'); c.restore();
    } else if (h.type === 'veil') {
      for (let i = -4; i <= 4; i++) { const p = ball(d, i * 0.26, 0.86 + 0.06 * Math.cos(i), 108); if (p[2] < 0) continue; flower(c, p[0], p[1], i % 2 ? 12 : 15, i % 2 ? '#ffe3f0' : '#ffffff', '#ffd257', 5, i); }
      for (let i = -3; i <= 3; i++) { const p = ball(d, i * 0.3 + 0.13, 0.74, 108); gem(c, p[0], p[1], 3.4, '#ffffff'); }
    }
  };
  Doll.veil = (c, h, d) => {
    const w = 150 + d.flare * 40, dx = d.sway * 1.6;
    c.beginPath(); c.moveTo(-60, -90); c.bezierCurveTo(-150, 40, -w + dx * 0.4, 220, -w + dx, 392); c.quadraticCurveTo(dx, 424, w + dx, 392); c.bezierCurveTo(w + dx * 0.4, 220, 150, 40, 60, -90); c.closePath();
    const g = c.createLinearGradient(0, -90, 0, 400); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(1, 'rgba(255,255,255,.5)'); c.fillStyle = g; c.fill(); c.lineWidth = 3; c.strokeStyle = 'rgba(205,170,215,.8)'; c.stroke();
    c.fillStyle = '#fff'; for (let i = 0; i <= 16; i++) { const u = lerp(-1, 1, i / 16); c.beginPath(); c.arc(u * w + dx, 392 + 16 * (1 - u * u), 8, 0, TAU); c.fill(); }
  };

  // ---------- on the back ----------
  const WINGS = [
    { k: 'butterfly', n: 'أجنحة الفراشة!', type: 'butterfly', a: '#ff9b4a', b: '#ff5f9e', c: '#ffe27a' },
    { k: 'fairy', n: 'أجنحة الجنّية!', type: 'fairy', a: '#9fe6ff', b: '#cf9dff' },
    { k: 'angel', n: 'أجنحة بيضاء!', type: 'angel', a: '#ffffff' },
    { k: 'cape', n: 'عباءة الملكة!', type: 'cape', a: '#a03fd0', b: '#ffe27a' },
  ];
  Doll.wings = (c, W, d) => {
    const flap = 1 + Math.sin(d.t * (W.type === 'cape' ? 1.4 : 3.2)) * (W.type === 'cape' ? 0.015 : 0.07) + (d.hop > 0 ? 0.12 : 0), ct = Math.max(0.35, Math.abs(Math.cos(d.turn)));
    c.lineJoin = 'round';
    if (W.type === 'cape') {
      const dx = d.sway * 1.8, w = 118 + d.flare * 70;
      c.beginPath(); c.moveTo(-40, 116); c.bezierCurveTo(-90, 200, -w + dx * 0.5, 300, -w + dx, 398); c.quadraticCurveTo(dx, 424, w + dx, 398); c.bezierCurveTo(w + dx * 0.5, 300, 90, 200, 40, 116); c.closePath();
      const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, css(W.a)); g.addColorStop(0.5, css(dark(W.a, 0.35))); g.addColorStop(1, css(W.a)); c.fillStyle = g; c.fill(); c.lineWidth = 9; c.strokeStyle = css(W.b); c.stroke(); c.lineWidth = 2; c.strokeStyle = css(dark(W.a, 0.5)); c.stroke();
      return;
    }
    for (const s of [-1, 1]) {
      c.save(); c.translate(s * 10, 150); c.scale(s * flap * ct * 1.18, 1.18);
      if (W.type === 'butterfly') {
        const up = () => { c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(30, -110, 175, -140, 172, -48); c.bezierCurveTo(170, 14, 70, 34, 0, 16); c.closePath(); };
        const lo = () => { c.beginPath(); c.moveTo(0, 12); c.bezierCurveTo(70, 18, 142, 52, 122, 112); c.bezierCurveTo(104, 152, 40, 110, 0, 24); c.closePath(); };
        for (const [p, a, b] of [[lo, W.b, dark(W.b, 0.2)], [up, W.a, W.b]]) {
          const g = c.createRadialGradient(20, 10, 10, 60, 0, 150); g.addColorStop(0, css(W.c)); g.addColorStop(0.45, css(a)); g.addColorStop(1, css(b)); p(); c.fillStyle = g; c.fill(); c.lineWidth = 7; c.strokeStyle = '#4a2350'; c.stroke();
        }
        c.fillStyle = '#fff'; [[146, -72, 8], [156, -44, 6], [128, -92, 6], [104, 104, 6], [112, 84, 5]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
        c.fillStyle = css(W.c); c.beginPath(); c.ellipse(96, -46, 23, 17, -0.4, 0, TAU); c.fill(); c.fillStyle = css(W.b); c.beginPath(); c.ellipse(96, -46, 11, 8, -0.4, 0, TAU); c.fill();
      } else if (W.type === 'fairy') {
        for (const [rot, len, wd] of [[-0.75, 178, 46], [0.35, 138, 38]]) {
          c.save(); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.3, -wd * 1.5, len, -wd, len, 0); c.bezierCurveTo(len, wd * 0.9, len * 0.3, wd, 0, 0); c.closePath();
          const g = c.createLinearGradient(0, 0, len, 0); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, css(W.a, 0.72)); g.addColorStop(1, css(W.b, 0.85)); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.strokeStyle = 'rgba(150,130,220,.75)'; c.stroke();
          c.lineWidth = 1.8; c.beginPath(); c.moveTo(4, 0); c.quadraticCurveTo(len * 0.5, -wd * 0.2, len * 0.9, -4); c.moveTo(len * 0.3, -3); c.quadraticCurveTo(len * 0.5, -wd * 0.6, len * 0.72, -wd * 0.62); c.moveTo(len * 0.3, 1); c.quadraticCurveTo(len * 0.5, wd * 0.42, len * 0.72, wd * 0.46); c.stroke();
          twinkle(c, len * 0.72, -wd * 0.25, 13, 0.5 + 0.5 * Math.sin(d.t * 3 + rot * 5)); twinkle(c, len * 0.5, wd * 0.3, 9, 0.5 + 0.5 * Math.sin(d.t * 3 + rot * 9 + 2)); c.restore();
        }
      } else { // angel: three rows of feathers
        c.lineWidth = 3.6; c.strokeStyle = '#b29ad8';
        for (let r = 2; r >= 0; r--) for (let i = 6; i >= 0; i--) { const a = -1.05 + i * 0.23 + r * 0.05, L = (158 - i * 13) * (0.55 + r * 0.225); c.save(); c.translate(8, -4); c.rotate(a); c.beginPath(); c.moveTo(0, -8); c.quadraticCurveTo(L * 0.7, -17, L, 0); c.quadraticCurveTo(L * 0.7, 15, 0, 8); c.closePath(); c.fillStyle = r === 0 ? '#ffffff' : r === 1 ? '#fbf5ff' : '#f1e8ff'; c.fill(); c.stroke(); c.restore(); }
      }
      c.restore();
    }
  };

  // ---------- necklaces ----------
  const NECKS = [{ k: 'pearls', type: 'pearls', a: '#ffffff' }, { k: 'heart', type: 'heart', a: '#ffcf3f' }];
  Doll.necklace = (c, N, d) => {
    if (N.beads) { // a home-made one: list of {c, k}
      const n = N.beads.length;
      c.strokeStyle = '#c98a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-26, 116); c.quadraticCurveTo(0, 168, 26, 116); c.stroke();
      N.beads.forEach((b, i) => { const t = (i + 0.5) / n, u = 1 - t, x = u * u * -26 + t * t * 26, y = u * u * 116 + 2 * u * t * 168 + t * t * 116; Doll.bead(c, x, y, clamp(62 / n, 4, 8.5), b); });
      return;
    }
    const n = 13;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), u = 1 - t, x = u * u * -23 + t * t * 23, y = u * u * 114 + 2 * u * t * 156 + t * t * 114; gem(c, x, y, N.type === 'pearls' ? 4.6 : 2.6, N.a); }
    if (N.type === 'heart') { heart(c, 0, 142, 9); c.fillStyle = '#ff4f8b'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#b3255f'; c.stroke(); }
  };
  Doll.bead = (c, x, y, r, b) => {
    const col = rgb(b.c), L = css(dark(col, 0.42)); c.lineJoin = 'round'; c.lineWidth = Math.max(1, r * 0.13); c.strokeStyle = L;
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r * 1.15); g.addColorStop(0, css(light(col, 0.75))); g.addColorStop(0.35, css(light(col, 0.12))); g.addColorStop(1, css(dark(col, 0.2))); c.fillStyle = g;
    if (b.k === 'star') star(c, x, y + r * 0.05, r * 1.16, 0.55); else if (b.k === 'heart') heart(c, x, y + r * 0.08, r * 0.98); else if (b.k === 'flower') { c.beginPath(); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 - 1.57; c.moveTo(x + Math.cos(a) * r * 0.55 + r * 0.5, y + Math.sin(a) * r * 0.55); c.arc(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.5, 0, TAU); } } else { c.beginPath(); c.arc(x, y, r, 0, TAU); }
    c.fill(); if (b.k !== 'flower') c.stroke(); else { c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(x, y, r * 0.34, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(x - r * 0.34, y - r * 0.4, r * 0.2, r * 0.13, -0.6, 0, TAU); c.fill();
  };

  // ---------- in the hand ----------
  const HANDS = [
    { k: 'wand', n: 'عصا سحرية!', type: 'wand' }, { k: 'bag', n: 'حقيبة صغيرة!', type: 'bag', a: '#ff7fb5' }, { k: 'flowers', n: 'باقة ورد!', type: 'flowers' },
    { k: 'balloon', n: 'بالون!', type: 'balloon', a: '#ff5f7a' }, { k: 'lolly', n: 'مصّاصة!', type: 'lolly' }, { k: 'umbrella', n: 'مظلّة!', type: 'umbrella', a: '#ffa3cf' },
  ];
  Doll.handProp = (c, H, x, y, d) => {
    const t = d.t; c.save(); c.translate(x, y); c.lineJoin = 'round'; c.lineCap = 'round';
    const stick = (x1, y1, col, w = 5) => { c.beginPath(); c.moveTo(0, 14); c.lineTo(x1, y1); c.lineWidth = w + 3; c.strokeStyle = css(dark(col, 0.45)); c.stroke(); c.lineWidth = w; c.strokeStyle = css(col); c.stroke(); };
    if (H.type === 'wand') {
      stick(16, -62, '#ffd257', 5); star(c, 19, -78, 25, 0.5, 5, 0.15); c.lineWidth = 4; c.strokeStyle = '#c47a10'; c.stroke(); const g = c.createRadialGradient(14, -86, 2, 19, -78, 26); g.addColorStop(0, '#fff'); g.addColorStop(0.4, '#ffe97a'); g.addColorStop(1, '#ffb52e'); c.fillStyle = g; c.fill();
      for (let i = 0; i < 4; i++) twinkle(c, 19 + Math.cos(t * 1.6 + i * 1.6) * 38, -78 + Math.sin(t * 2.1 + i * 1.6) * 30, 9, 0.5 + 0.5 * Math.sin(t * 4 + i * 2), i % 2 ? '#fff' : '#ffb3dd');
    } else if (H.type === 'broom') {
      c.beginPath(); c.moveTo(-6, -96); c.lineTo(14, 176); c.lineWidth = 10; c.strokeStyle = '#7a4a26'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#c98f55'; c.stroke();
      c.save(); c.translate(14, 176); c.rotate(-0.07); c.beginPath(); c.moveTo(-14, -8); c.lineTo(14, -8); c.quadraticCurveTo(30, 26, 38, 62); c.quadraticCurveTo(0, 74, -38, 62); c.quadraticCurveTo(-30, 26, -14, -8); c.closePath(); c.fillStyle = '#f2c65a'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#a8741c'; c.stroke(); c.lineWidth = 2.4; c.beginPath(); for (const k of [-0.6, -0.2, 0.2, 0.6]) { c.moveTo(k * 16, 6); c.lineTo(k * 38, 62); } c.stroke(); c.fillStyle = '#e0506c'; c.fillRect(-18, -2, 36, 9); c.restore();
    } else if (H.type === 'bag') {
      const a = Math.sin(t * 2) * 0.06 - d.sway * 0.012; c.rotate(a); c.strokeStyle = css(dark(H.a, 0.35)); c.lineWidth = 5; c.beginPath(); c.moveTo(-13, 34); c.bezierCurveTo(-14, -8, 14, -8, 13, 34); c.stroke();
      c.beginPath(); c.moveTo(-26, 32); c.lineTo(26, 32); c.quadraticCurveTo(33, 72, 20, 74); c.lineTo(-20, 74); c.quadraticCurveTo(-33, 72, -26, 32); c.closePath(); c.fillStyle = css(H.a); c.fill(); c.lineWidth = 3.4; c.strokeStyle = css(dark(H.a, 0.45)); c.stroke(); c.beginPath(); c.moveTo(-26, 32); c.quadraticCurveTo(0, 62, 26, 32); c.closePath(); c.fillStyle = css(light(H.a, 0.35)); c.fill(); c.stroke(); heart(c, 0, 49, 7.5); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 2; c.stroke();
    } else if (H.type === 'flowers') {
      c.strokeStyle = '#58a83c'; c.lineWidth = 4; c.beginPath(); for (const k of [-1, 0, 1]) { c.moveTo(0, 26); c.lineTo(k * 20, -26); } c.stroke();
      c.beginPath(); c.moveTo(-4, 30); c.lineTo(-24, -10); c.lineTo(24, -10); c.lineTo(4, 30); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#e0a7c6'; c.stroke();
      [['#ff7fb5', -20, -24], ['#ffd257', 18, -26], ['#b79cff', 0, -40], ['#ffffff', -2, -18], ['#ff8f6b', -16, -44], ['#8fd8ff', 20, -46]].forEach(([k, a, b], i) => flower(c, a, b, 15, k, i === 1 ? '#ff9d3c' : '#ffe27a', 5, i + Math.sin(t * 1.5 + i) * 0.1)); bow(c, 0, 22, 11, '#ff5fa2');
    } else if (H.type === 'balloon') {
      const a = Math.sin(t * 1.3) * 10 - d.sway * 0.8; c.strokeStyle = 'rgba(120,80,130,.8)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(18, -60, 30 + a, -112); c.stroke();
      c.save(); c.translate(30 + a, -152); const g = c.createRadialGradient(-12, -16, 4, 0, 0, 46); g.addColorStop(0, '#fff'); g.addColorStop(0.25, css(light(H.a, 0.35))); g.addColorStop(1, css(H.a)); heart(c, 0, 4, 34); c.fillStyle = g; c.fill(); c.lineWidth = 3.4; c.strokeStyle = css(dark(H.a, 0.4)); c.stroke(); c.restore();
    } else if (H.type === 'lolly') {
      stick(10, -46, '#ffffff', 5); c.save(); c.translate(13, -72); c.rotate(t * 0.5); const cols = ['#ff7fb5', '#ffffff', '#7cd3ff', '#ffffff', '#ffe27a', '#ffffff']; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 29, (i * TAU) / 6, ((i + 1) * TAU) / 6); c.closePath(); c.fillStyle = cols[i]; c.fill(); } c.beginPath(); c.arc(0, 0, 29, 0, TAU); c.lineWidth = 3.6; c.strokeStyle = '#c24a86'; c.stroke(); c.restore();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(3, -84, 9, 5, -0.6, 0, TAU); c.fill();
    } else if (H.type === 'umbrella') {
      stick(8, -118, '#ffd257', 5); c.save(); c.translate(8, -116); const R = 92; c.beginPath(); c.moveTo(-R, 22); c.bezierCurveTo(-R, -62, R, -62, R, 22); for (let i = 5; i >= 0; i--) { const x = lerp(-R, R, i / 6); c.quadraticCurveTo(x + R / 6, 6, x, 22); } c.closePath(); c.fillStyle = css(H.a); c.fill(); c.lineWidth = 3.6; c.strokeStyle = css(dark(H.a, 0.42)); c.stroke();
      c.lineWidth = 2.2; c.beginPath(); for (const k of [-0.34, 0, 0.34]) { c.moveTo(0, -41); c.quadraticCurveTo(k * R * 1.3, -30, k * R * 2 * 0.98, 21); } c.stroke(); c.fillStyle = '#fff'; [[-54, -4], [-20, -20], [22, -18], [55, -2], [0, 4]].forEach(([a, b]) => { heart(c, a, b, 6); c.fill(); }); c.restore();
    }
    c.restore();
  };

  Doll.WARDROBE = { dress: DRESSES, shoes: SHOES, head: HEADS, wings: WINGS, hand: HANDS, neck: NECKS };
  Doll.TEE = TEE;
  Doll.shirt = shirt;
  Doll.skirt = skirt;
  Doll.PATS = PATS;
  Doll.item = (kind, k) => (Doll.WARDROBE[kind] || []).find((x) => x.k === k);
})();
