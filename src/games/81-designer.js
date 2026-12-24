/* 81 — مصممة الأزياء: pick a shape and a cloth, cut along the dotted line, sew with a singing machine, stick decorations on the dress itself — then a real fashion show with flashing cameras. */
(() => {
  const { el, rand, pick, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, mix, star, heart, flower, bow, gem, twinkle } = Doll.util;
  const G = App.Girls, { rr, lg, body, LN } = G, P = G.PAINT, PATS = Doll.PATS;

  // ---------- cloth: the pattern on the dress (pat) and the same motif on the flat cloth (flat) ----------
  const berry = (c, r) => { c.fillStyle = '#ff5f7e'; c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 1.3, -r * 0.1, -r * 0.9, -r * 0.8, 0, -r * 0.6); c.bezierCurveTo(r * 0.9, -r * 0.8, r * 1.3, -r * 0.1, 0, r); c.fill(); c.fillStyle = '#5fbf4a'; star(c, 0, -r * 0.62, r * 0.6, 0.4, 5, 0.3); c.fill(); c.fillStyle = '#ffe9a0'; for (const [x, y] of [[-0.35, -0.1], [0.35, -0.1], [0, 0.25], [0, -0.2]]) { c.beginPath(); c.arc(x * r, y * r, r * 0.09, 0, TAU); c.fill(); } };
  const flake = (c, r, col) => { c.strokeStyle = col; c.lineWidth = r * 0.2; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < 3; a++) { const q = (a * Math.PI) / 3 + 0.5; c.moveTo(-Math.cos(q) * r, -Math.sin(q) * r); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.stroke(); };
  const around = (n, rows, fn) => (c, at, d) => { for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) { const p = at(((i + (r % 2) * 0.5) * TAU) / n, lerp(0.16, 0.92, r / (rows - 1))); if (p[2] < 0.12) continue; c.save(); c.translate(p[0], p[1]); c.scale(Math.max(0.2, p[2]), 1); fn(c, lerp(0.65, 1, r / (rows - 1)), i + r); c.restore(); } };
  const CLOTH = [
    { k: 'hearts', n: 'قماش القلوب!', a: '#ffd0e5', b: '#ff8fc0', pat: PATS.hearts('#ffffff'), dot(c, i) { c.fillStyle = '#fff'; heart(c, 0, 0, 11); c.fill(); } },
    { k: 'stars', n: 'قماش النجوم!', a: '#6f6ae0', b: '#39309a', pat: PATS.stars('#ffe27a', '#ffffff'), dot(c, i) { c.fillStyle = i % 3 ? '#ffe27a' : '#fff'; star(c, 0, 0, i % 2 ? 10 : 14, 0.46, 5, i); c.fill(); } },
    { k: 'flowers', n: 'قماش الزهور!', a: '#fff3b4', b: '#ffd95f', pat: PATS.flowers(['#ff8fbd', '#ffffff', '#ff9d5c']), dot(c, i) { flower(c, 0, 0, 14, ['#ff8fbd', '#ffffff', '#ff9d5c'][i % 3], '#ffb52e', 5, i); } },
    { k: 'berry', n: 'قماش الفراولة!', a: '#ffffff', b: '#ffe3ea', pat: around(9, 4, (c, k) => berry(c, 12 * k)), dot(c) { berry(c, 14); } },
    { k: 'dots', n: 'قماش منقّط!', a: '#a6f0d6', b: '#4fc9a4', pat: PATS.dots('#ffffff'), dot(c) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); } },
    { k: 'shine', n: 'قماش لامع!', a: '#dcc4ff', b: '#a274f0', pat: PATS.glitter(), dot(c, i) { twinkle(c, 0, 0, i % 2 ? 17 : 12, 0.95, '#fff'); } },
    { k: 'rain', n: 'قماش قوس قزح!', a: '#ffffff', b: '#fff0f7', pat: PATS.waves(['#ff7a8a', '#ffb35c', '#ffe46b', '#8fe08a', '#7cc8ff', '#b79cff']), stripes: ['#ff7a8a', '#ffb35c', '#ffe46b', '#8fe08a', '#7cc8ff', '#b79cff'] },
    { k: 'snow', n: 'قماش الثلج!', a: '#e4f6ff', b: '#8fcdfa', pat: PATS.snow('#ffffff'), dot(c, i) { flake(c, i % 2 ? 11 : 15, '#fff'); } },
  ];
  function flat(c, F, x, y, w, h, k = 1) { // cloth lying flat; k = size of the motif
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, F.a, css(mix(F.a, F.b, 0.75))); c.fillRect(x, y, w, h);
    if (F.stripes) { const z = 26 * k; for (let i = 0; i * z * 2 < h + z * 4; i++) { c.strokeStyle = F.stripes[i % 6]; c.lineWidth = z; c.beginPath(); for (let u = 0; u <= 40; u++) c.lineTo(x + (w * u) / 40, y + i * z * 1.7 + Math.sin(u * 0.9) * z * 0.22); c.stroke(); } } else { const z = 54 * k; for (let j = 0; j * z * 0.8 < h + z; j++) for (let i = 0; i * z < w + z; i++) { c.save(); c.translate(x + (i + (j % 2 ? 0.5 : 0)) * z, y + (j + 0.4) * z * 0.8); c.scale(k, k); F.dot(c, i * 2 + j * 5); c.restore(); } } c.restore();
  }

  // ---------- shapes. out = right half of the outline, from the neck down to the hem (units of the doll) ----------
  const TOP = [[0, 141], [17, 132], [27, 118], [40, 119], [66, 127], [84, 152], [74, 172], [56, 176], [45, 166], [40, 182], [33, 205]], BELL = [[0, 146], [17, 130], [27, 118], [40, 119], [70, 138], [98, 186], [118, 214], [106, 232], [84, 232], [66, 200], [48, 164], [42, 184], [34, 205]];
  const SHAPES = [
    { k: 'ball', n: 'فستان الأميرة!', type: 'ball', sleeve: 'puff', neck: 'sweet', out: [...TOP, [62, 212], [104, 236], [130, 278], [140, 330], [136, 384], [112, 392], [60, 399], [0, 402]] },
    { k: 'aline', n: 'فستان الربيع!', type: 'aline', sleeve: 'cap', neck: 'round', lace: 13, out: [...TOP, [50, 232], [72, 280], [92, 328], [108, 370], [84, 378], [44, 384], [0, 387]] },
    { k: 'sea', n: 'فستان حورية البحر!', type: 'mermaid', sleeve: 'ruffle', neck: 'sweet', out: [...TOP, [46, 232], [51, 272], [42, 316], [42, 338], [70, 366], [104, 396], [76, 404], [40, 409], [0, 411]] },
    { k: 'petal', n: 'فستان الجنّية!', type: 'petal', sleeve: 'petal', neck: 'round', out: [...TOP, [64, 214], [94, 244], [104, 290], [96, 338], [76, 322], [58, 306], [40, 338], [28, 354], [14, 330], [0, 312]] },
    { k: 'kaftan', n: 'فستان بأكمام واسعة!', type: 'kaftan', sleeve: 'bell', neck: 'v', out: [...BELL, [46, 250], [60, 306], [74, 356], [88, 398], [66, 406], [34, 410], [0, 411]] },
  ];
  for (const s of SHAPES) { // the whole outline as points, clockwise from the middle of the hem: up the left side, over the top, down the right side
    const R = s.out, all = [...R.slice().reverse().map(([x, y]) => [-x, y]), ...R.slice(1, -1)], n = all.length, pts = [];
    for (let i = 0; i < n; i++) { const a = all[(i - 1 + n) % n], b = all[i], c = all[(i + 1) % n], d = all[(i + 2) % n]; for (let q = 0; q < 8; q++) { const t = q / 8, t2 = t * t, t3 = t2 * t, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3); pts.push([f(0), f(1)]); } }
    const line = [pts[0]]; let acc = 0; for (let i = 1; i <= pts.length; i++) { let a = line[line.length - 1]; const b = pts[i % pts.length]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]); while (d >= 6) { a = [lerp(a[0], b[0], 6 / d), lerp(a[1], b[1], 6 / d)]; line.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); } }
    s.line = line; s.y0 = Math.min(...line.map((p) => p[1])); s.y1 = Math.max(...line.map((p) => p[1])); s.w = Math.max(...line.map((p) => p[0]));
  }
  const trace = (c, s) => { c.beginPath(); s.line.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };

  const THREAD = [['pink', '#ff5fa2', 'وردي!'], ['white', '#ffffff', 'أبيض!'], ['gold', '#ffc93f', 'ذهبي!'], ['violet', '#9a6cf0', 'بنفسجي!'], ['blue', '#4fa8f5', 'أزرق!'], ['red', '#f0405a', 'أحمر!'], ['green', '#4fc46a', 'أخضر!'], ['rainbow', 'rainbow', 'قوس قزح!']];
  function spool(c, col) { const cs = col === 'rainbow' ? G.RAINBOW : [css(dark(col, 0.12)), css(light(col, 0.4)), col, css(light(col, 0.25)), css(dark(col, 0.08))]; body(c, () => rr(c, -28, 30, 56, 15, 6), '#f0c088'); body(c, () => rr(c, -28, -45, 56, 15, 6), '#f0c088'); body(c, () => rr(c, -20, -31, 40, 62, 5), css(col === 'rainbow' ? '#fff' : col)); for (let i = 0; i < 7; i++) { c.strokeStyle = cs[i % cs.length]; c.lineWidth = 6.4; c.lineCap = 'butt'; c.beginPath(); c.moveTo(-18, -25 + i * 8.4); c.lineTo(18, -28 + i * 8.4 + 5); c.stroke(); } c.strokeStyle = LN; c.lineWidth = 4; rr(c, -20, -31, 40, 62, 5); c.stroke(); }

  // ---------- things to stick on the dress, about 44 units wide ----------
  const fly = (c, a, b) => { for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.lineWidth = 2.6; c.strokeStyle = '#7a4fd0'; c.lineJoin = 'round'; c.fillStyle = a; c.beginPath(); c.moveTo(1, 0); c.bezierCurveTo(6, -24, 28, -22, 24, -5); c.bezierCurveTo(22, 3, 10, 3, 1, 1); c.fill(); c.stroke(); c.fillStyle = b; c.beginPath(); c.moveTo(1, 2); c.bezierCurveTo(14, 2, 23, 9, 15, 17); c.bezierCurveTo(9, 20, 3, 11, 1, 4); c.fill(); c.stroke(); c.restore(); } c.fillStyle = '#7a4fd0'; c.beginPath(); c.ellipse(0, 2, 2.6, 10, 0, 0, TAU); c.fill(); };
  const edge = (c, path, fill, line, w = 5) => { path(); c.lineJoin = 'round'; c.lineWidth = w; c.strokeStyle = line; c.stroke(); c.fillStyle = fill; c.fill(); };
  const STICK = {
    flower: { n: 'زهرة!', draw(c, i = 0) { const k = [['#ff6fb0', '#ffe27a'], ['#ffffff', '#ffb52e'], ['#b48cff', '#ffe27a'], ['#ff9d3c', '#fff2b0']][i % 4]; flower(c, 0, 1.5, 22, 'rgba(110,40,110,.3)', 'rgba(0,0,0,0)', 5, 0.2); flower(c, 0, 0, 20, k[0], k[1], 5, 0.2); } },
    heart: { n: 'قلب!', draw(c, i = 0) { const k = ['#ff3f7f', '#ffffff', '#ffb52e', '#9a6cf0'][i % 4]; edge(c, () => heart(c, 0, 0, 16), k, css(dark(k, 0.4))); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-7, -6, 4, 2.6, -0.6, 0, TAU); c.fill(); } },
    star: { n: 'نجمة!', draw(c, i = 0) { const k = ['#ffcf3f', '#ffffff', '#8fd0ff', '#ff9ccb'][i % 4]; edge(c, () => star(c, 0, 0, 19, 0.5, 5, 0.1), k, css(dark(k, 0.45))); } },
    fly: { n: 'فراشة!', draw(c, i = 0) { const k = [['#ff9ccb', '#ffd257'], ['#8fd0ff', '#c9a4ff'], ['#ffd257', '#ff9d5c'], ['#c9a4ff', '#8fe0d0']][i % 4]; fly(c, k[0], k[1]); } },
    gem: { n: 'جوهرة!', draw(c, i = 0) { const k = ['#4db8ff', '#ff4f8b', '#3fcf8a', '#b07bff'][i % 4]; edge(c, () => { c.beginPath(); c.moveTo(-10, -13); c.lineTo(10, -13); c.lineTo(18, -2); c.lineTo(0, 17); c.lineTo(-18, -2); c.closePath(); }, lg(c, -14, -12, 12, 14, '#fff', css(light(k, 0.3)), k), css(dark(k, 0.45)), 4.4); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-18, -2); c.lineTo(18, -2); c.moveTo(-10, -13); c.lineTo(-6, -2); c.lineTo(0, 17); c.lineTo(6, -2); c.lineTo(10, -13); c.stroke(); } },
    bow: { n: 'ربطة!', draw(c, i = 0) { bow(c, 0, -3, 20, ['#ff4f9e', '#ffffff', '#ffc42e', '#5fa8ff'][i % 4], 0); } },
  };
  const SLEEVES = [['puff', 'أكمام منفوخة!'], ['bell', 'أكمام واسعة!'], ['petal', 'أكمام كالزهرة!'], ['long', 'أكمام طويلة!'], ['ruffle', 'أكمام صغيرة!']];
  const HEADS = ['crown', 'wreath', 'bow', 'tiara', 'hat', 'cat'];

  // the friendly sewing machine, in units: the needle comes down at x = −150 · the plate is at y = 60
  function machine(c, o, front) {
    const up = 30 * Math.abs(Math.sin(o.ph)), pk = '#ff8fc4', col = o.col === 'rainbow' ? G.RAINBOW[Math.floor(o.ph * 0.35) % 6] : o.col; c.save(); c.translate(o.jx, o.jy);
    if (front) { // the needle and the foot come down on the cloth
      if (o.col) { c.strokeStyle = css(col); c.lineWidth = 3.6; c.beginPath(); c.moveTo(-150, -20); c.lineTo(-150, 60 - up); c.stroke(); }
      c.save(); c.translate(-150, 22 - up); body(c, () => rr(c, -7, -60, 14, 62, 4), '#c3cee8', 4); c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(1.5, 58); c.lineTo(-1.5, 58); c.closePath(); c.fillStyle = '#eef3ff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#6b7aa8'; c.stroke(); c.restore();
      body(c, () => { c.beginPath(); c.moveTo(-180, 52); c.lineTo(-161, 52); c.lineTo(-161, 68); c.lineTo(-196, 68); c.quadraticCurveTo(-193, 54, -180, 52); c.closePath(); c.moveTo(-139, 52); c.lineTo(-120, 52); c.quadraticCurveTo(-107, 54, -104, 68); c.lineTo(-139, 68); c.closePath(); }, '#dfe7f7', 4); c.fillStyle = pk; rr(c, -192, -42, 80, 25, 9); c.fill(); c.restore(); return;
    }
    body(c, () => rr(c, -262, 58, 548, 84, 26), lg(c, 0, 58, 0, 142, '#ffe3f1', '#f29ac6'), 6); c.fillStyle = 'rgba(255,255,255,.6)'; rr(c, -240, 126, 500, 7, 3); c.fill();
    // wheel, spool
    c.save(); c.translate(262, -96); body(c, () => rr(c, -30, -14, 36, 28, 6), '#c9b2f0', 5); c.scale(0.55, 1); body(c, () => { c.beginPath(); c.arc(24, 0, 54, 0, TAU); }, '#a883ff', 7); c.save(); c.translate(24, 0); c.rotate(o.ph * 0.5); c.strokeStyle = '#e6d9ff'; c.lineWidth = 9; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -40); c.stroke(); } c.restore(); c.restore();
    c.save(); c.translate(120, -222); c.scale(0.82, 0.82); if (o.col) spool(c, o.col); else { c.globalAlpha = 0.45; spool(c, '#d9cfe6'); c.globalAlpha = 1; } c.restore(); c.strokeStyle = LN; c.lineWidth = 5; c.beginPath(); c.moveTo(120, -186); c.lineTo(120, -176); c.stroke();
    // the thread runs over the arm
    if (o.col) { c.strokeStyle = css(col); c.lineWidth = 3.6; c.beginPath(); c.moveTo(104, -222); c.quadraticCurveTo(0, -250 + Math.sin(o.ph * 2) * 6, -128, -186); c.stroke(); }
    // one body: column, arm and head
    body(c, () => { c.beginPath(); c.moveTo(142, 66); c.lineTo(142, -40); c.quadraticCurveTo(142, -62, 118, -62); c.lineTo(-104, -62); c.lineTo(-108, -34); c.quadraticCurveTo(-110, -18, -126, -18); c.lineTo(-176, -18); c.quadraticCurveTo(-194, -18, -196, -38); c.lineTo(-204, -146); c.quadraticCurveTo(-204, -188, -160, -188); c.lineTo(200, -188); c.quadraticCurveTo(250, -188, 250, -140); c.lineTo(250, 66); c.closePath(); }, lg(c, 0, -188, 0, 66, '#ffc6e2', pk, '#ff74b4'), 7); c.fillStyle = 'rgba(255,255,255,.55)'; rr(c, -170, -176, 330, 13, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.8)'; heart(c, 196, 8, 24); c.fill(); flower(c, 196, -54, 17, '#ffe27a', '#ff9d3c', 5, o.ph * 0.2);
    // face
    for (const s of [-1, 1]) { const x = 8 + s * 48, y = -128; c.beginPath(); c.ellipse(x, y, 25, 29, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 5; c.strokeStyle = LN; c.stroke(); if (o.joy > 0) { c.fillStyle = pk; c.beginPath(); c.ellipse(x, y, 26, 30, 0, 0, TAU); c.fill(); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 20, y + 6); c.quadraticCurveTo(x, y - 24, x + 20, y + 6); c.stroke(); } else { c.fillStyle = '#4a2c4e'; c.beginPath(); c.ellipse(x - 9 * o.v - 3, y + 7, 14, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 9 * o.v - 8, y + 1, 5.6, 0, TAU); c.fill(); } c.fillStyle = 'rgba(255,60,120,.35)'; c.beginPath(); c.ellipse(8 + s * 88, -98, 17, 10, 0, 0, TAU); c.fill(); }
    c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = LN; const m = Math.max(o.v, o.joy > 0 ? 1 : 0); c.beginPath(); if (m > 0.1) { c.moveTo(-14, -94); c.quadraticCurveTo(8, -88, 30, -94); c.quadraticCurveTo(26, -94 + 26 * m, 8, -94 + 26 * m); c.quadraticCurveTo(-10, -94 + 26 * m, -14, -94); c.closePath(); c.fillStyle = '#b0244e'; c.fill(); } else { c.moveTo(-12, -94); c.quadraticCurveTo(8, -78, 28, -94); } c.stroke(); c.restore();
  }

  App.register({
    id: 'designer',
    name: 'مصممة الأزياء',
    emoji: '🪡',
    colors: ['#ffd2f0', '#f58bd6', '#b7479f'],
    bg: '#fff0f8',
    cat: 'girls',
    rank: 12,
    start(g) {
      const puffs = new G.Puffs(320), LONG = 2300; // units of cloth to sew
      let scene = 'room', phase = 'wait', busy = true, D = null, nGirl = Math.floor(rand(0, G.CAST.length)), Q = null, still = 0, tSnd = 0, cut = 0, goal = 0, snip = 0, off = 0, sewn = 0, sv = 0, sph = 0, push = 0, tool = 'flower', at = null, held = null, walk = 0, flash = [], shots = 0, stop = null, old = [], judges = 0, crowd = 0, poofT = 0, night = 0, seen = 0;
      let outer = null, inner = null, wall = App.store.get('designs', []);
      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const Sh = G.shelf(g), T = G.tray(g, [...Object.keys(STICK).map((k) => ({ k, n: STICK[k].n, draw: (c) => { c.scale(2, 2); STICK[k].draw(c, 0); } })), { k: 'sleeve', n: 'أكمام!', draw: (c) => sleeveIcon(c) }, { k: 'head', n: 'تاج!', draw: (c) => G.ICON.head(c, Doll.item('head', 'crown')) }], choose);
      const nextB = G.button(g, { k: 'show', draw: G.TOOL.show }, () => toShow(), 'gl-cam hint'); g.root.append(nextB); nextB.hidden = true; T.box.hidden = true;
      function sleeveIcon(c) { c.save(); c.scale(1.25, 1.25); c.rotate(-0.35); body(c, () => { c.beginPath(); c.moveTo(-30, -16); c.bezierCurveTo(-26, -42, 22, -42, 30, -20); c.lineTo(32, 16); c.bezierCurveTo(22, 40, -26, 38, -30, 14); c.closePath(); }, lg(c, 0, -36, 0, 36, '#ffd0ea', '#ff7fc0'), 3.6); body(c, () => { c.beginPath(); c.ellipse(32, -2, 7, 19, 0, 0, TAU); }, '#fff', 3.4); c.strokeStyle = 'rgba(150,50,110,.5)'; c.lineWidth = 2.6; c.beginPath(); for (const y of [-10, 0, 10]) { c.moveTo(24, y); c.quadraticCurveTo(8, y * 1.5, -6, y * 1.5); } c.stroke(); c.restore(); }

      // ---------- the dress ----------
      const thread = (Z) => (Z.thread === 'rainbow' ? '#ff8fc4' : Z.thread || '#ffffff');
      function dressOf(Z, live) { // a design → something the doll can wear
        const F = CLOTH.find((q) => q.k === Z.cloth), s = SHAPES.find((q) => q.k === Z.shape), t = thread(Z);
        return {
          type: s.type, a: F.a, b: F.b, top: mix(F.a, F.b, 0.5), topLine: dark(F.b, 0.1), sleeve: Z.sleeve || s.sleeve, sleeveC: F.a === '#ffffff' ? '#ffd9ea' : F.a, neck: s.neck, trim: t, lace: s.lace, belt: t, beltBow: s.type === 'kaftan' ? null : t,
          pat(c, at2, d) { if (live) at = at2; F.pat(c, at2, d); if (Z.thread === 'rainbow') G.RAINBOW.forEach((k, i) => { c.beginPath(); let on = false; for (let j = 0; j <= 36; j++) { const p = at2(lerp(-1.5, 1.5, j / 36) - d.turn, 0.99 - i * 0.022); on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; } c.lineWidth = 5; c.strokeStyle = k; c.stroke(); }); for (const q of Z.st) { if (q.x != null) continue; const p = at2(q.th, q.v); if (p[2] < 0.1) continue; const z = 0.92 * (1 + 0.7 * (q.pop || 0)); c.save(); c.translate(p[0], p[1]); c.scale(Math.max(0.2, p[2]) * z, z); c.rotate(q.r); STICK[q.k].draw(c, q.i); c.restore(); } },
          chest(c) { for (const q of Z.st) { if (q.x == null) continue; const z = 0.72 * (1 + 0.7 * (q.pop || 0)); c.save(); c.translate(q.x, q.y); c.scale(z, z); c.rotate(q.r); STICK[q.k].draw(c, q.i); c.restore(); } },
        };
      }
      function dressUp(d, Z, live) { d.wear.dress = dressOf(Z, live); d.wear.head = Z.head ? Doll.item('head', Z.head) : null; d.wear.shoes = { type: 'flat', a: thread(Z) === '#ffffff' ? '#ff9ccb' : thread(Z), b: '#ffffff' }; }

      // ---------- layout ----------
      function layout(S) {
        const { W, H, top, bot, land } = S, m = S.min; Sh.room(S, scene === 'room' && phase === 'deco' ? H - bot : H - bot - 4, 8);
        if (scene === 'room') {
          if (!T.box.hidden) T.layout(S, 92, land); const x0 = land && !T.box.hidden ? T.w : 0, by = T.box.hidden || land ? H - bot - (land ? m * 0.02 : Sh.room(S, H - bot, 8).h + m * 0.02) : T.top - m * 0.015; S.fy = by; S.ds = Math.min((by - top) / 575, (W * 0.8) / 330); S.dx = x0 ? (x0 + W - S.ins.right) / 2 : W * (land && phase !== 'deco' ? 0.4 : 0.5); S.dy = by - 424 * S.ds;
          const b = clamp(m * 0.15, 58, 112); nextB.style.cssText = `--gs:${b}px;left:${land ? Math.max(14 + S.ins.left, x0 + 10, S.dx - 210 * S.ds - b) : 12}px;top:${by - b * 1.25}px`; if (!nextB.hidden) nextB.redraw(b); S.nb = b; if (D) { D.s = S.ds; D.x = S.dx; D.y = S.dy; D.lastX = null; D.hair.ready = false; }
        } else if (scene === 'cut') {
          const s = SHAPES.find((q) => q.k === Q.shape), hh = s.y1 - s.y0, k = Math.min((H - top - bot) * 0.86 / hh, (W * 0.8) / (s.w * 2)); S.ck = k; S.cx = W / 2; S.cy = top + (H - top - bot) * 0.5 - ((s.y0 + s.y1) / 2) * k; const cw = Math.min(W * 0.96, s.w * 2 * k + m * 0.5), ch = Math.min(H - top * 0.72 - bot * 0.5, hh * k + m * 0.2); S.cl = [W / 2 - cw / 2, top + (H - top - bot) / 2 - ch / 2, cw, ch]; pieces(s);
        } else if (scene === 'sew') { S.sk = Math.min((W * 0.96) / 620, (H - top - bot) / (land ? 470 : 640)); S.sx = W / 2 - 10 * S.sk; S.sy = top + (H - top - bot) * (land ? 0.56 : 0.5) + 10 * S.sk; S.px = land ? W - S.ins.right - 112 * S.sk : W / 2; S.py = land ? H - bot - 62 * S.sk : Math.min(H - bot - 80 * S.sk, S.sy + 300 * S.sk); if (land) S.sx = Math.min(S.sx, W - S.ins.right - Sh.size * 2.6 - m * 0.03 - 306 * S.sk); } else if (scene === 'show') { S.bk = top + (H - top) * 0.3; S.fk = H - bot - m * (land ? 0.06 : 0.14); S.sf = Math.min((S.fk - top - m * 0.02) / 575, (W * 0.62) / 330); S.sb = S.sf * 0.42; }
        Sh.relayout();
      }
      function pieces(s) { // two pictures: the dress cut out of the cloth, and the cloth that is left
        const k = S.ck, F = CLOTH.find((q) => q.k === Q.cloth), [x, y, w, h] = S.cl, mk = () => { const cv = el('canvas'); cv.width = Math.round(w * S.dpr); cv.height = Math.round(h * S.dpr); const c = cv.getContext('2d'); c.scale(S.dpr, S.dpr); c.translate(-x, -y); return [cv, c]; };
        const shape = (c) => { c.beginPath(); s.line.forEach((p, i) => { const X = S.cx + p[0] * k, Y = S.cy + p[1] * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); }, cloth = (c) => { c.save(); rr(c, x + 3, y + 3, w - 6, h - 6, S.min * 0.02); c.clip(); flat(c, F, x, y, w, h, Math.max(0.62, k * 0.78)); c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 5; c.setLineDash([12, 9]); rr(c, x + 14, y + 14, w - 28, h - 28, S.min * 0.015); c.stroke(); c.restore(); };
        const [a, ca] = mk(), [b, cb] = mk(); cloth(ca); ca.globalCompositeOperation = 'destination-out'; shape(ca); ca.fill(); outer = a; cb.save(); shape(cb); cb.clip(); flat(cb, F, x, y, w, h, Math.max(0.62, k * 0.78)); cb.fillStyle = lg(cb, S.cx - s.w * k, 0, S.cx + s.w * k, 0, 'rgba(120,40,110,.16)', 'rgba(255,255,255,.16)', 'rgba(120,40,110,.16)'); cb.fillRect(x, y, w, h); cb.restore(); inner = b;
      }

      // ---------- still pictures ----------
      function back(c, S) {
        const { W, H } = S, m = S.min; if (scene === 'room') return room(c, S); if (scene === 'show') return hall(c, S);
        // the cutting and sewing table
        c.fillStyle = lg(c, 0, 0, W, H, '#ffe9d2', '#f8cfa6'); c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(190,120,70,.16)'; c.lineWidth = 3; for (let i = 0; i < 9; i++) { const y = H * ((i + 0.5) / 9); c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(W * 0.3, y - 12, W * 0.6, y + 12, W, y - 4); c.stroke(); }
        if (scene === 'cut') { const [x, y, w, h] = S.cl; c.fillStyle = 'rgba(130,70,50,.2)'; rr(c, x - 2, y + 8, w + 8, h + 2, m * 0.02); c.fill(); c.fillStyle = '#7fd0b4'; rr(c, x - m * 0.012, y - m * 0.012, w + m * 0.024, h + m * 0.024, m * 0.025); c.fill(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 1.5; const z = m * 0.05; c.beginPath(); for (let i = 1; i * z < w; i++) { c.moveTo(x + i * z, y); c.lineTo(x + i * z, y + h); } for (let i = 1; i * z < h; i++) { c.moveTo(x, y + i * z); c.lineTo(x + w, y + i * z); } c.stroke(); extras(c, S); } else { c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(S.sx, S.sy + 90 * S.sk, 420 * S.sk, 120 * S.sk, 0, 0, TAU); c.fill(); extras(c, S); }
      }
      function extras(c, S) { // buttons, pins and a tape measure around the work
        const { W, H } = S, m = S.min; const put = (x, y, i) => { const r = m * 0.026, col = ['#ff7fb5', '#ffd257', '#8fd0ff', '#a883ff', '#7fd672'][i % 5]; body(c, () => { c.beginPath(); c.arc(x, y, r, 0, TAU); }, col, 3); c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * 0.72, 0, TAU); c.stroke(); c.fillStyle = LN; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { c.beginPath(); c.arc(x + a * r * 0.26, y + b * r * 0.26, r * 0.11, 0, TAU); c.fill(); } };
        for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : 0, x = s ? W - S.ins.right - m * (0.04 + 0.07 * P.rnd(i)) : S.ins.left + m * (0.04 + 0.07 * P.rnd(i)); put(x, S.top + (H - S.top) * (0.12 + 0.8 * (Math.floor(i / 2) / 6)), i); }
      }
      function frame(c, x, y, w, Z) { // a design on the wall
        const h = w * 1.18; c.fillStyle = 'rgba(120,50,100,.16)'; rr(c, x - w / 2 + 3, y + 5, w, h, w * 0.08); c.fill(); c.fillStyle = '#ffd257'; rr(c, x - w / 2, y, w, h, w * 0.08); c.fill(); c.fillStyle = '#fffaf2'; rr(c, x - w * 0.42, y + w * 0.08, w * 0.84, h - w * 0.16, w * 0.05); c.fill(); c.save(); c.translate(x, y + h / 2); const k = (w * 0.8) / 110; c.scale(k, k); if (Z) G.ICON.dress(c, dressOf(Z)); else { c.globalAlpha = 0.35; c.scale(0.33, 0.33); c.translate(0, -262); trace(c, SHAPES[0]); c.setLineDash([16, 12]); c.lineWidth = 7; c.strokeStyle = '#c78ab8'; c.stroke(); } c.restore();
      }
      function form(c, x, y, h) { // a dress form with a tape measure
        const k = h / 300; if (x < S.dx + 240 * S.ds) return; c.save(); c.translate(x, y); c.scale(k, k); body(c, () => { c.beginPath(); c.ellipse(0, -8, 62, 13, 0, 0, TAU); }, '#c98552', 4); c.lineWidth = 14; c.strokeStyle = LN; c.beginPath(); c.moveTo(0, -14); c.lineTo(0, -120); c.stroke(); c.lineWidth = 7; c.strokeStyle = '#e8b080'; c.stroke();
        const p = () => { c.beginPath(); c.moveTo(-14, -292); c.lineTo(14, -292); c.quadraticCurveTo(16, -272, 48, -264); c.quadraticCurveTo(64, -228, 46, -200); c.quadraticCurveTo(34, -176, 46, -150); c.quadraticCurveTo(60, -126, 56, -108); c.quadraticCurveTo(0, -92, -56, -108); c.quadraticCurveTo(-60, -126, -46, -150); c.quadraticCurveTo(-34, -176, -46, -200); c.quadraticCurveTo(-64, -228, -48, -264); c.quadraticCurveTo(-16, -272, -14, -292); c.closePath(); }; body(c, p, lg(c, -56, 0, 56, 0, '#ffc6de', '#fff0f7', '#ffb3d2'), 5); body(c, () => { c.beginPath(); c.arc(0, -298, 11, 0, TAU); }, '#c98552', 4); c.strokeStyle = 'rgba(200,80,140,.5)'; c.lineWidth = 2.6; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(0, -284); c.lineTo(0, -102); c.moveTo(-42, -176); c.quadraticCurveTo(0, -166, 42, -176); c.stroke(); c.setLineDash([]); c.lineWidth = 13; c.strokeStyle = '#d99a1c'; c.lineCap = 'round'; const t = () => { c.beginPath(); c.moveTo(-34, -168); c.quadraticCurveTo(-40, -276, 0, -280); c.quadraticCurveTo(40, -276, 30, -140); }; t(); c.stroke(); c.lineWidth = 9; c.strokeStyle = '#ffe27a'; t(); c.stroke(); c.restore();
      }
      function room(c, S) {
        const { W, H } = S, m = S.min, y = S.fy - 26 * S.ds; G.SCENE.wall(c, S, '#ffeef8', '#ffd8ec', 'rgba(255,255,255,.45)'); G.SCENE.floor(c, S, y, '#f7c9a0', '#e2a176');
        const e0 = S.land && !T.box.hidden ? T.w : S.ins.left * 0.7, side = S.dx - 196 * S.ds - e0, w = Math.min(m * 0.2, S.land ? side * 0.43 : W * 0.2); [0.27, 0.74].forEach((a, i) => frame(c, S.land ? e0 + side * a : W * (i ? 0.88 : 0.12), S.top + (y - S.top) * (S.land ? 0.09 : 0), w, wall[wall.length - 1 - i])); if (S.land) form(c, (S.dx + 200 * S.ds + W - S.ins.right - (T.box.hidden ? m * 0.24 : m * 0.04)) / 2, y + m * 0.03, (y - S.top) * 0.66);
        // rolls of cloth on a shelf
        if (S.land) { const x0 = e0 + side * 0.06, x1 = x0 + side * 0.88, sy = y - m * 0.06, n = Math.max(3, Math.floor((x1 - x0) / (m * 0.075))), q = (x1 - x0) / n; c.fillStyle = '#d99868'; rr(c, x0 - 6, sy, x1 - x0 + 12, m * 0.028, 5); c.fill(); for (let i = 0; i < n; i++) { const F = CLOTH[i % 8], h = m * (0.24 + 0.05 * P.rnd(i + 4)), rw = q * 0.8, x = x0 + (i + 0.5) * q; c.save(); rr(c, x - rw / 2, sy - h, rw, h, rw * 0.24); c.clip(); flat(c, F, x - rw / 2, sy - h, rw, h, m / 1500 + 0.12); c.fillStyle = lg(c, x - rw / 2, 0, x + rw / 2, 0, 'rgba(90,20,90,.25)', 'rgba(255,255,255,.3)', 'rgba(90,20,90,.25)'); c.fillRect(x - rw / 2, sy - h, rw, h); c.restore(); c.lineWidth = 3; c.strokeStyle = 'rgba(91,42,94,.5)'; rr(c, x - rw / 2, sy - h, rw, h, rw * 0.24); c.stroke(); } }
        // a mirror with lamps behind her and a round carpet
        const mw = 176 * S.ds, my = S.dy - 128 * S.ds, mh = y - my - 10 * S.ds; c.fillStyle = '#ff9ccb'; rr(c, S.dx - mw - 16 * S.ds, my - 14 * S.ds, (mw + 16 * S.ds) * 2, mh + 24 * S.ds, 60 * S.ds); c.fill(); c.fillStyle = lg(c, S.dx - mw, my, S.dx + mw, my + mh, '#eaf6ff', '#cfe4ff', '#f3ecff'); rr(c, S.dx - mw, my, mw * 2, mh, 48 * S.ds); c.fill(); c.save(); rr(c, S.dx - mw, my, mw * 2, mh, 48 * S.ds); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; for (const [a, b] of [[-0.9, 0.2], [-0.6, 0.08]]) { c.beginPath(); c.moveTo(S.dx + mw * a, my + mh); c.lineTo(S.dx + mw * (a + b), my + mh); c.lineTo(S.dx + mw * (a + b + 0.7), my); c.lineTo(S.dx + mw * (a + 0.7), my); c.fill(); } c.restore();
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = S.dx + s * (mw + 8 * S.ds), yy = my + mh * (0.1 + i * 0.16), q = c.createRadialGradient(x, yy, 1, x, yy, 26 * S.ds); q.addColorStop(0, 'rgba(255,250,200,1)'); q.addColorStop(0.35, 'rgba(255,238,160,.85)'); q.addColorStop(1, 'rgba(255,238,160,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, yy, 26 * S.ds, 0, TAU); c.fill(); }
        c.fillStyle = '#ff9ccb'; c.beginPath(); c.ellipse(S.dx, S.fy, 210 * S.ds, 34 * S.ds, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd6ea'; c.beginPath(); c.ellipse(S.dx, S.fy, 178 * S.ds, 26 * S.ds, 0, 0, TAU); c.fill();
      }
      function hall(c, S) { // the runway
        const { W, H } = S, m = S.min, b = S.bk + (S.fk - S.bk) * 0.1, X = W / 2; c.fillStyle = lg(c, 0, 0, 0, H, '#2a1658', '#4b2490', '#6a2f9e'); c.fillRect(0, 0, W, H);
        const y0 = S.bk + 30 * S.sb, bw = Math.min(W * 0.3, 260 * S.sf), bh = y0 - S.top * 0.55; c.save(); c.shadowColor = '#ff9ce0'; c.shadowBlur = 40; c.fillStyle = lg(c, 0, 0, 0, y0, '#ffb3e6', '#ff7fc4', '#b87bff'); rr(c, X - bw, y0 - bh, bw * 2, bh, m * 0.05); c.fill(); c.restore(); c.save(); rr(c, X - bw, y0 - bh, bw * 2, bh, m * 0.05); c.clip(); for (let i = 0; i < 26; i++) { const x = X + (P.rnd(i) * 2 - 1) * bw, y = y0 - bh * P.rnd(i + 40), r = m * (0.01 + 0.02 * P.rnd(i + 80)); c.fillStyle = 'rgba(255,255,255,.55)'; i % 2 ? heart(c, x, y, r) : star(c, x, y, r, 0.5, 5, i); c.fill(); } c.restore();
        // the audience on both sides
        const xw = (y) => lerp(74 * S.sb, Math.min(W * 0.36, 250 * S.sf), clamp((y - y0) / (H - y0), 0, 1)); S.xw = xw; S.y0 = y0;
        c.fillStyle = 'rgba(25,8,60,.45)'; c.fillRect(0, y0, W, H - y0); c.beginPath(); c.moveTo(X - xw(y0), y0); c.lineTo(X + xw(y0), y0); c.lineTo(X + xw(H), H); c.lineTo(X - xw(H), H); c.closePath(); c.fillStyle = lg(c, 0, y0, 0, H, '#ff9fd2', '#ffd3ec', '#fff0fa'); c.fill(); c.save(); c.clip(); for (let i = 0; i < 9; i++) { const q = i / 9, y = y0 + (H - y0) * q * q; c.fillStyle = i % 2 ? 'rgba(255,255,255,.3)' : 'rgba(255,120,190,.16)'; c.fillRect(0, y, W, (H - y0) * (((i + 1) / 9) ** 2 - q * q)); } c.restore();
        S.seats = []; for (let r = 0; r < 4; r++) { const v = 0.1 + r * 0.26, y = lerp(y0, H, v), z = lerp(m * 0.07, m * 0.15, v); for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = X + s * (xw(y) + z * (0.78 + i * 1.02)); if (x < -z * 0.4 || x > W + z * 0.4) break; S.seats.push([x, y, z, (r * 5 + i * 3 + (s > 0 ? 2 : 0)) % 9, r]); } }
      }

      // ---------- a dress is made ----------
      const HOW = { shape: 'اختاري شكل الفستان!', cloth: 'والآن اختاري القماش!', cut: 'قصّي على الخط المنقّط!', thread: 'اختاري لون الخيط!', sew: 'اضغطي على الدوّاسة لتخيطي!', deco: 'اضغطي على الفستان لتضعي الزينة!', show: 'اضغطي لتلتقطي الصور!' };
      const poke = g.idle(8500, () => { if (!busy && !S.ptr.size && HOW[phase]) g.say(HOW[phase]); });
      const ask = (p) => { phase = p; busy = false; still = 0; g.say(HOW[p]); poke(); };
      function begin() {
        if (stop) stop(); stop = null; const C = G.CAST[nGirl++ % G.CAST.length]; D = G.make(C, { hair: { style: pick(['down', 'pony', 'braids']) } }); D.wear.dress = Doll.TEE; Q = { shape: null, cloth: null, thread: null, sleeve: null, head: null, st: [], girl: (nGirl - 1) % G.CAST.length }; scene = 'room'; phase = 'wait'; busy = true; cut = goal = off = 0; sewn = sv = push = 0; tool = 'flower'; at = null; held = null; walk = 0; flash = []; shots = 0; judges = 0; crowd = 0; night = 0; old = []; puffs.a.length = 0; T.box.hidden = true; T.reset(); nextB.hidden = true; g.root.classList.remove('gl-off'); g.progress(0, 0); S.size(); D.setPose('wave', 1.8); D.mood('happy', 2.4); g.say('أهلاً! اصنعي لي فستاناً جميلاً!');
        g.timeout(() => { ask('shape'); Sh.show(SHAPES.map((s) => ({ k: s.k, n: s.n, draw: (c) => sketch(c, s) })), (it) => { if (phase !== 'shape' || busy) return; busy = true; Q.shape = it.k; Sound.pop(); g.say(it.n); D.mood('love', 1.4); g.timeout(cloths, 1300); }, { cols: 1 }); }, 2300);
      }
      function sketch(c, s) { c.save(); const k = 96 / Math.max(s.y1 - s.y0, s.w * 2); c.scale(k, k); c.translate(0, -(s.y0 + s.y1) / 2); trace(c, s); c.lineJoin = 'round'; c.fillStyle = lg(c, 0, s.y0, 0, s.y1, '#fff', '#ffd3ea'); c.fill(); c.lineWidth = 4.4 / k; c.strokeStyle = '#ff5fa2'; c.stroke(); c.lineWidth = 3 / k; c.beginPath(); c.moveTo(-32, 206); c.quadraticCurveTo(0, 214, 32, 206); c.stroke(); c.restore(); }
      function cloths() { ask('cloth'); D.setPose('hands', 1); Sh.show(CLOTH.map((F) => ({ k: F.k, n: F.n, draw: (c) => { c.save(); rr(c, -43, -43, 86, 86, 20); c.clip(); flat(c, F, -46, -46, 92, 92, 0.62); c.restore(); rr(c, -43, -43, 86, 86, 20); c.lineWidth = 4; c.strokeStyle = 'rgba(91,42,94,.6)'; c.stroke(); } })), (it) => { if (phase !== 'cloth' || busy) return; busy = true; Q.cloth = it.k; Sound.pop(); Sound.sparkle(); g.say(it.n); D.react('happy'); g.timeout(toCut, 1500); }, { cols: 1 }); }
      function toCut() { Sh.hide(); G.slide(g, S, () => { scene = 'cut'; phase = 'wait'; cut = goal = 0; off = 0; g.progress(0, 8); S.size(); }, () => ask('cut')); }
      const lineN = () => SHAPES.find((q) => q.k === Q.shape).line.length, linePt = (i) => { const L = SHAPES.find((q) => q.k === Q.shape).line, n = L.length, a = L[((Math.floor(i) % n) + n) % n], b = L[((Math.floor(i) + 1) % n + n) % n], f = i - Math.floor(i); return [S.cx + lerp(a[0], b[0], f) * S.ck, S.cy + lerp(a[1], b[1], f) * S.ck]; };
      function done() { // the dress comes out of the cloth
        phase = 'wait'; busy = true; Sound.good(); off = 0.001; G.sparks(puffs, S.cx, S.cy + 260 * S.ck, 30, S.ck, 420); g.say(G.cheer()); g.timeout(toSew, 2000);
      }
      function toSew() { G.slide(g, S, () => { scene = 'sew'; phase = 'wait'; sewn = 0; sv = 0; Q.thread = null; g.progress(0, 8); S.size(); }, () => { ask('thread'); Sh.show(THREAD.map(([k, v, n]) => ({ k, v, n, draw: (c) => spool(c, v) })), (it) => { if (phase !== 'thread' || busy) return; Q.thread = it.v; Sound.pop(); g.say(it.n); busy = true; g.timeout(() => { Sh.hide(); ask('sew'); }, 1000); }); }); }
      function stitched() { phase = 'wait'; busy = true; sv = 0; push = 0; Sound.win(); G.sparks(puffs, S.sx - 150 * S.sk, S.sy, 26, S.sk, 380); g.say('أحسنتِ!'); g.timeout(toRoom, 1700); }
      function toRoom() {
        G.slide(g, S, () => { scene = 'room'; phase = 'deco'; T.box.hidden = false; T.select(tool); g.progress(0, 0); S.size(); D.setPose('open'); D.mood('happy'); }, () => { // the dress appears in a cloud
          poofT = 0.01; D.twirl(2, 1); Sound.sparkle(); for (let i = 0; i < 40; i++) { const a = rand(0, TAU), r = rand(20, 130) * S.ds; puffs.add({ x: S.dx + Math.cos(a) * r, y: S.dy + (250 + Math.sin(a) * 140) * S.ds, vx: Math.cos(a) * 60, vy: Math.sin(a) * 60 - 20, r: rand(24, 46) * S.ds, r1: 74 * S.ds, col: pick(['#fff', '#ffe3f3', '#efe3ff']), al: 0.9, life: rand(0.7, 1.2) }); }
          g.timeout(() => { dressUp(D, Q, true); G.sparks(puffs, S.dx, S.dy + 240 * S.ds, 30, S.ds, 460); D.mood('love', 2); G.phrase(G.TUNES.waltz[0], 0.2, 0.16); g.say('ما أجمل هذا!'); }, 330); g.timeout(() => { D.setPose('rest'); ask('deco'); }, 2300); g.timeout(() => { if (phase === 'deco') { nextB.hidden = false; nextB.redraw(S.nb); } }, 7000);
        });
      }

      // ---------- decorating ----------
      function choose(it) {
        if (phase !== 'deco' || busy) return; still = 0; poke();
        if (it.k === 'sleeve') { const i = SLEEVES.findIndex((q) => q[0] === (Q.sleeve || SHAPES.find((s) => s.k === Q.shape).sleeve)), n = SLEEVES[(i + 1) % SLEEVES.length]; Q.sleeve = n[0]; dressUp(D, Q, true); Sound.pop(); g.say(n[1]); D.setPose('open', 1.2); return; }
        if (it.k === 'head') { Q.head = HEADS[(HEADS.indexOf(Q.head) + 1) % HEADS.length]; dressUp(D, Q, true); Sound.sparkle(); g.say(Doll.item('head', Q.head).n); D.mood('love', 1.2); return; }
        const again = tool === it.k; tool = it.k; T.select(tool); g.say(it.n); Sound.pick(); if (again || !Q.st.length) { const n = Q.st.length; add([-0.55, 0.5, 0.02, -0.25, 0.85, -0.9, 0.28][n % 7], [0.8, 0.62, 0.42, 0.9, 0.86, 0.6, 0.9][n % 7]); } }
      const count = {};
      function add(th, v) { const i = (count[tool] = (count[tool] || 0) + 1); Q.st.push({ k: tool, th, v, r: rand(-0.3, 0.3), i: i - 1, pop: 1 }); if (Q.st.length > 46) Q.st.shift(); shine(); }
      function shine() { Sound.tone({ freq: 520, slide: 320, dur: 0.12, vol: 0.22 }); G.chime(pick([76, 79, 81, 84, 86]), 0.14, 0.05); if (Q.st.length % 5 === 0) { D.mood('laugh', 1.2); if (Q.st.length % 10 === 0) { D.twirl(1, 1); g.say(G.cheer()); } } if (Q.st.length >= 3 && nextB.hidden && phase === 'deco') { nextB.hidden = false; nextB.redraw(S.nb); } }
      function pinAt(px, py) { // from a place on the screen to a place on the cloth
        const [x, y] = D.toLocal(px, py); if (y > 128 && y < 200 && Math.abs(x) < 42) return { x: clamp(x, -34, 34), y: clamp(y, 146, 192) }; if (!at || y < 190) return null; let best = null, d = 1e9;
        for (let i = 0; i <= 26; i++) for (let j = 0; j <= 24; j++) { const a = -1.3 + (i / 26) * 2.6, v = 0.05 + (j / 24) * 0.9, p = at(a - D.turn, v), e = Math.hypot(p[0] - x, p[1] - y); if (e < d) { d = e; best = [a - D.turn, v]; } }
        return d < 34 ? { th: best[0], v: best[1] } : null;
      }
      function stickAt(p) { const q = pinAt(p.x, p.y); if (!q) return false; const i = (count[tool] = (count[tool] || 0) + 1); Q.st.push({ k: tool, r: rand(-0.3, 0.3), i: i - 1, pop: 1, ...q }); if (Q.st.length > 46) Q.st.shift(); shine(); held = { x: p.x, y: p.y }; return true; }

      // ---------- the show ----------
      function toShow() {
        if (phase !== 'deco' || busy) return; busy = true; phase = 'wait'; nextB.hidden = true; T.box.hidden = true; Sound.good(); g.say('هيا إلى العرض!'); D.react('happy'); if (!Q.head) { Q.head = 'crown'; dressUp(D, Q, true); }
        const Z = JSON.parse(JSON.stringify(Q)); Z.st.forEach((q) => { q.pop = 0; }); const before = wall.slice(-2); wall = [...wall, Z].slice(-6); App.store.set('designs', wall);
        g.timeout(() => G.curtain(g, () => {
          scene = 'show'; walk = 0; g.progress(0, 5); S.size(); D.s = 1; D.x = 0; D.y = 0; D.lastX = null; D.hair.ready = false; D.setPose('rest'); D.mood('smile'); D.look(null);
          old = before.map((q, i) => { const d = G.make(G.CAST[q.girl] || G.CAST[i], { hair: { style: 'down' } }); d.s = 1; d.x = 0; d.y = 0; dressUp(d, q); return { d, k: 0, s: i ? 1 : -1 }; });
        }, () => { phase = 'walk'; night = 1; stop = G.music(g, 'waltz', 0.2, 0.13); G.applause(1.8, 0.1); g.say('أهلاً بكم في عرض الأزياء!'); }), 1300);
      }
      const POSES = ['show', 'open', 'curtsy', 'wave', 'cheer'];
      function photoAt(p) {
        flash.push({ x: p.x, y: p.y, t: 0, z: 1 }); G.shutter(); for (let i = 0; i < 5; i++) { const s = pick(S.seats); flash.push({ x: s[0], y: s[1] - s[2] * 0.3, t: -rand(0, 0.35), z: rand(0.5, 1) }); } if (phase !== 'show') return; still = 0; shots++; crowd = 1; const n = shots - 1; g.progress(Math.min(5, shots), 5); if (n % 5 === 2) D.twirl(2, 1); D.setPose(POSES[n % 5], 0, 9); D.mood(pick(['laugh', 'love', 'happy']), 1.6); if (n % 5 === 4) D.jump(420); G.sparks(puffs, S.W / 2, S.fk - 240 * S.sf, 10, S.sf, 380);
        if (shots === 5) { phase = 'wait'; busy = true; g.timeout(finale, 1100); } else if (shots === 2) g.say('رائعة!');
      }
      function finale() {
        judges = 0.01; Sound.win(); G.applause(3.4, 0.15); FX.confetti(120); FX.fireworks(3); g.say('عَشَرة على عَشَرة!'); D.setPose('cheer', 2); D.mood('love', 5); crowd = 1.6; g.timeout(() => { D.setPose('open'); old.forEach((q) => { q.on = true; q.d.setPose('wave'); q.d.mood('happy'); }); }, 1500);
        g.timeout(() => { judges = -0.01; if (stop) stop(); stop = null; }, 3200); g.timeout(() => { const h = Math.min(S.H * 0.94, S.fk + S.min * 0.05), w = Math.min(S.W, h * (S.land ? 1.2 : 0.95)); G.photo(g, S, { rect: { x: (S.W - w) / 2, y: Math.max(0, S.fk + S.min * 0.05 - h), w, h }, text: 'أمهر مصممة أزياء!', then: () => G.curtain(g, begin) }); }, 4300);
      }

      // ---------- fingers ----------
      function down(p) {
        poke(); still = 0; if (scene === 'show') { if (phase === 'walk' || phase === 'show') photoAt(p); return; } if (busy) return;
        if (phase === 'cut') { p.i0 = goal; follow(p, true); } else if (phase === 'sew') { push = 1; p.sew = true; } else if (phase === 'deco') { if (!stickAt(p)) { if (Math.hypot(p.x - D.x, p.y - D.y) < 120 * S.ds) { D.mood('laugh', 1.2); D.twirl(1, pick([-1, 1])); Sound.pop(); } } } else if ((phase === 'shape' || phase === 'cloth') && Math.abs(p.x - D.x) < 120 * S.ds) { D.mood('laugh', 1); D.jump(300); Sound.pop(); }
      }
      function follow(p, first) { // the scissors run along the line after the finger
        const n = lineN(); let best = -1, d = Math.max(S.min * 0.17, 60); for (let i = Math.floor(goal); i <= Math.min(n, goal + 30); i++) { const q = linePt(i), e = Math.hypot(q[0] - p.x, q[1] - p.y) - (i - goal) * 0.25 * S.ck; if (e < d) { d = e; best = i; } } if (best > goal) { goal = best > n - 9 ? n : best; p.got = true; } else if (first) p.miss = true;
      }
      function move(p) { if (busy) return; if (phase === 'cut') follow(p); else if (phase === 'deco' && held && Math.hypot(p.x - held.x, p.y - held.y) > 46 * S.ds) stickAt(p); }
      function up(p) { poke(); held = null; if (p.sew) { push = 0; if (p.t < 0.3) sv = Math.max(sv, 0.9); } if (phase === 'cut' && !busy && p.t < 0.35 && goal < p.i0 + 6) goal = Math.min(lineN(), p.i0 + 14); } // a tap cuts a piece by itself

      // ---------- every frame ----------
      function tick(dt) {
        still += dt; puffs.step(dt); const p = S.ptr.values().next().value; for (const q of Q ? Q.st : []) q.pop = Math.max(0, (q.pop || 0) - dt * 5); flash.forEach((f) => { f.t += dt; }); flash = flash.filter((f) => f.t < 0.35); crowd = Math.max(0.15, crowd - dt * 0.35); if (judges > 0) judges = Math.min(1, judges + dt * 2.4); else if (judges < 0) judges = Math.max(-1, judges - dt * 3);
        if (scene === 'room') { if (p) D.look(p.x, p.y); else D.look(null); D.update(dt); } else if (scene === 'cut') {
          const n = lineN(); if (goal > cut) { const was = Math.floor((cut / n) * 8), w0 = cut; cut = Math.min(goal, cut + dt * 105); snip += (cut - w0) * 0.55; if (S.t - tSnd > 0.17) { tSnd = S.t; Sound.noise({ dur: 0.05, vol: 0.3, freq: 3600, q: 1.6 }); Sound.noise({ dur: 0.04, vol: 0.18, freq: 2300, q: 1.4, delay: 0.05 }); } const now = Math.floor((cut / n) * 8); if (now > was && now <= 8) { G.chime([72, 74, 76, 77, 79, 81, 83, 84][was], 0.2); g.progress(now, 8); const q = linePt(cut); G.sparks(puffs, q[0], q[1], 7, 0.8, 200); } if (cut >= n - 0.5 && phase === 'cut') { g.progress(8, 8); done(); } } if (off > 0) off = Math.min(1, off + dt / 0.9);
        } else if (scene === 'sew') {
          if (phase === 'sew') { sv = clamp(sv + (push ? dt * 1.6 : -dt * 1.1), 0, 1); const was = Math.floor((sewn / LONG) * 8), w0 = sewn; sewn = Math.min(LONG, sewn + sv * 560 * dt); sph += (sewn - w0) * 0.085; if (sv > 0.06) { still = 0; if (S.t - tSnd > lerp(0.13, 0.055, sv)) { tSnd = S.t; Sound.noise({ dur: 0.03, vol: 0.13, freq: 420 + sv * 260, q: 3 }); Sound.tone({ freq: 130 + sv * 70, type: 'square', dur: 0.03, vol: 0.035 }); } } const now = Math.floor((sewn / LONG) * 8); if (now > was) { g.progress(now, 8); G.chime([67, 71, 72, 74, 76, 79, 81, 84][was], 0.22); G.sparks(puffs, S.sx - 150 * S.sk, S.sy + 30 * S.sk, 8, S.sk * 0.8, 240); if (now === 4) g.say('أحسنتِ! استمرّي!'); } if (sewn >= LONG) stitched(); }
        } else if (scene === 'show') {
          if (phase === 'walk') { walk = Math.min(1, walk + dt / 5.2); const a = Math.sin(S.t * 7.4) * 0.17; D.goal = { aL: 0.3 + a * 0.8, bL: 0.25, aR: 0.3 - a * 0.8, bR: 0.25, hL: 0.04 + a, kL: -Math.max(0, a) * 1.2, hR: 0.04 - a, kR: Math.min(0, a) * 1.2 }; D.poseSpeed = 14; D.poseName = 'walk'; D.poseT = 0; if (walk >= 1) { D.setPose('show', 0, 8); ask('show'); G.applause(1.6, 0.1); } }
          D.x = phase === 'walk' ? Math.sin(S.t * 7.4) * 7 : lerp(D.x, 0, 0.1); D.look(null); D.update(dt); old.forEach((q) => { if (q.on) q.k = Math.min(1, q.k + dt / 1.1); q.d.update(dt); }); if (Math.random() < dt * (phase === 'walk' ? 5 : 2)) { const s = pick(S.seats); flash.push({ x: s[0], y: s[1] - s[2] * 0.3, t: 0, z: rand(0.4, 0.9) }); }
        }
      }

      // ---------- drawing ----------
      function draw(c) {
        if (!Q) return; const { W, H } = S, m = S.min; if (scene === 'room') D.draw(c); else if (scene === 'cut') drawCut(c); else if (scene === 'sew') drawSew(c); else drawShow(c); puffs.draw(c); if (busy || S.ptr.size || still < 2.6) return;
        const z = clamp(m * 0.13, 46, 92); if (phase === 'cut') { const a = linePt(cut), b = linePt(Math.min(lineN(), cut + 16)); G.hand(c, S.t, z, a[0], a[1], b[0], b[1]); } else if (phase === 'sew') G.hand(c, S.t, z, S.px, S.py); else if (phase === 'deco' && Q.st.length < 3) G.hand(c, S.t, z, S.dx - 40 * S.ds, S.dy + 310 * S.ds); else if (phase === 'show') G.hand(c, S.t, z, W / 2, S.fk - 150 * S.sf);
      }
      function drawCut(c) {
        const s = SHAPES.find((q) => q.k === Q.shape), k = S.ck, [x, y, w, h] = S.cl, e = ease(clamp(off, 0, 1)), n = lineN(), path = (a, b) => { c.beginPath(); for (let i = Math.floor(a); i <= b; i++) { const q = linePt(i); i === Math.floor(a) ? c.moveTo(q[0], q[1]) : c.lineTo(q[0], q[1]); } };
        if (e < 1) { c.save(); c.globalAlpha = 1 - e; c.translate(0, e * S.H * 0.3); c.drawImage(outer, x, y, w, h); c.restore(); }
        c.save(); const z = 1 + 0.07 * Math.sin(e * Math.PI) + 0.02 * e; c.translate(S.cx, S.cy + ((s.y0 + s.y1) / 2) * k); c.scale(z, z); c.rotate(Math.sin(e * 9) * 0.03 * (1 - e)); c.translate(-S.cx, -S.cy - ((s.y0 + s.y1) / 2) * k); if (e > 0) { c.save(); c.shadowColor = 'rgba(90,30,90,.4)'; c.shadowBlur = 22 * e; c.shadowOffsetY = 10 * e; c.drawImage(inner, x, y, w, h); c.restore(); path(0, n); c.closePath(); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = css(dark(CLOTH.find((q) => q.k === Q.cloth).b, 0.42)); c.stroke(); } else c.drawImage(inner, x, y, w, h); c.restore(); if (off > 0) return;
        c.lineJoin = c.lineCap = 'round'; path(cut, n); c.lineWidth = Math.max(9, 13 * k); c.strokeStyle = 'rgba(255,255,255,.92)'; c.stroke(); c.setLineDash([Math.max(8, 12 * k), Math.max(10, 15 * k)]); c.lineDashOffset = -S.t * 22; c.lineWidth = Math.max(5, 6.5 * k); c.strokeStyle = '#e8308a'; c.stroke(); c.setLineDash([]); if (cut > 0.5) { path(0, cut); c.lineWidth = Math.max(5, 7 * k); c.strokeStyle = 'rgba(80,30,80,.75)'; c.stroke(); }
        for (let i = 1; i <= 8; i++) { const at2 = (i / 8) * n; if (at2 <= cut + 1) continue; const q = linePt(at2); star(c, q[0], q[1], Math.max(12, 15 * k), 0.52, 5, Math.sin(S.t * 2 + i) * 0.2); c.lineWidth = 5; c.strokeStyle = '#c9741a'; c.stroke(); c.fillStyle = '#ffd94a'; c.fill(); }
        const a = linePt(cut), b = linePt(cut + 3), r = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI, z2 = Math.max(0.95, k * 1.02) * (1 + (still > 2.6 ? 0.06 * Math.sin(S.t * 6) : 0)); c.save(); c.translate(a[0], a[1]); c.rotate(r); if (Math.cos(r) < 0) c.scale(1, -1); c.scale(z2, z2); c.translate(30, 0); G.TOOL.scissors(c, { open: 0.1 + 0.34 * Math.abs(Math.cos(snip * 1.6)) }); c.restore();
      }
      const wave = (u) => Math.sin(u * 0.013) * 17;
      function drawSew(c) {
        const k = S.sk, F = CLOTH.find((q) => q.k === Q.cloth); c.save(); c.translate(S.sx, S.sy); c.scale(k, k); const x0 = -S.sx / k - 20, x1 = (S.W - S.sx) / k + 20, nx = -150, o = { v: phase === 'sew' ? sv : 0, ph: sph, col: Q.thread, joy: phase === 'wait' && sewn >= LONG ? 1 : 0 };
        // the machine, the cloth on its plate, then the needle
        o.jx = rand(-1, 1) * o.v * 1.6; o.jy = rand(-1, 1) * o.v; machine(c, o); const dy = -wave(sewn), L = (x) => 78 + dy + wave(sewn + x - nx) + 0, up = (x) => 16 + 5 * Math.sin((x + sewn) * 0.016) + dy * 0.3, lo = (x) => 112 + dy * 0.6 + wave(sewn + x - nx) * 0.6; const cl0 = Math.max(x0, nx - sewn - 60), cl1 = Math.min(x1, nx + (LONG - sewn) + 60);
        // lace behind the lower edge, only where it is sewn
        if (Q.thread) { const tc = (i) => (Q.thread === 'rainbow' ? G.RAINBOW[((i % 6) + 6) % 6] : Q.thread), step = 26; for (let i = Math.ceil((sewn + cl0 - nx) / step); i * step - sewn + nx < nx; i++) { const x = i * step - sewn + nx; c.beginPath(); c.arc(x, lo(x) + 2, 17, 0, TAU); c.fillStyle = css(light(tc(i), 0.35)); c.fill(); c.lineWidth = 3.4; c.strokeStyle = css(dark(tc(i), 0.35)); c.stroke(); c.fillStyle = css(dark(tc(i), 0.1), 0.55); c.beginPath(); c.arc(x, lo(x) + 9, 4, 0, TAU); c.fill(); } }
        const path = () => { c.beginPath(); for (let x = cl0; x <= cl1; x += 14) c.lineTo(x, up(x)); c.lineTo(cl1, up(cl1)); for (let x = cl1; x >= cl0; x -= 14) c.lineTo(x, lo(x)); c.closePath(); };
        c.save(); c.shadowColor = 'rgba(90,30,90,.35)'; c.shadowBlur = 12; c.shadowOffsetY = 7; path(); c.fillStyle = F.a; c.fill(); c.restore(); c.save(); path(); c.clip(); const per = F.stripes ? 520 : 54 * 1.15 * 2, sh = ((sewn % per) + per) % per; flat(c, F, x0 - sh, -40, x1 - x0 + per * 2, 220, 1.15); c.fillStyle = lg(c, 0, 0, 0, 124, 'rgba(255,255,255,.25)', 'rgba(110,40,110,.14)'); c.fillRect(x0, -40, x1 - x0, 220); c.restore(); path(); c.lineWidth = 5; c.lineJoin = 'round'; c.strokeStyle = css(dark(F.b, 0.42)); c.stroke();
        // the line: dotted ahead of the needle, stitches behind it
        c.lineCap = 'round'; c.setLineDash([15, 13]); c.beginPath(); for (let x = nx; x <= cl1 - 30; x += 10) c.lineTo(x, L(x)); c.lineDashOffset = (sewn % 28); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.95)'; c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#e8308a'; c.stroke(); c.setLineDash([]); if (Q.thread) for (let i = Math.ceil((sewn + cl0 + 60 - nx) / 24); i * 24 - sewn < 0 && i * 24 <= LONG; i++) { if (i < 0) continue; const x = i * 24 - sewn + nx, y = L(x); c.strokeStyle = 'rgba(90,30,90,.4)'; c.lineWidth = 10; c.beginPath(); c.moveTo(x - 7, y + 1); c.lineTo(x + 7, L(x + 14) + 1); c.stroke(); c.strokeStyle = Q.thread === 'rainbow' ? G.RAINBOW[((i % 6) + 6) % 6] : Q.thread; c.lineWidth = 6.6; c.beginPath(); c.moveTo(x - 7, y); c.lineTo(x + 7, L(x + 14)); c.stroke(); }
        for (let i = 1; i <= 8; i++) { const x = (i / 8) * LONG - sewn + nx; if (x < nx + 6 || x > x1) continue; heart(c, x, L(x), 15 + Math.sin(S.t * 5 + i) * 1.5); c.lineWidth = 6; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ff3f7f'; c.fill(); }
        machine(c, o, true); c.restore();
        // the pedal
        if (phase === 'sew' || phase === 'wait') { const pr = push ? 1 : 0, r = k * (1 + (still > 2.6 && !pr ? 0.05 * Math.sin(S.t * 6) : 0)); c.save(); c.translate(S.px, S.py); c.scale(r, r); body(c, () => { c.beginPath(); c.ellipse(0, 26, 98, 34, 0, 0, TAU); }, '#8a5fd0', 6); body(c, () => { c.beginPath(); c.ellipse(0, 4 + pr * 14, 90, 34, 0, 0, TAU); }, lg(c, 0, -30, 0, 40, '#ffe27a', '#ffb52e'), 6); c.fillStyle = 'rgba(255,255,255,.75)'; for (const x of [-42, 0, 42]) { heart(c, x, 6 + pr * 14, 13); c.fill(); } c.restore(); }
      }
      function drawShow(c) {
        const { W, H } = S, m = S.min, X = W / 2, t = S.t; for (let i = 0; i < 4; i++) { const x0 = W * (0.1 + i * 0.267), a = Math.sin(t * 0.9 + i * 1.9) * W * 0.16; c.save(); c.globalCompositeOperation = 'lighter'; const q = c.createLinearGradient(x0, 0, x0 + a, H); q.addColorStop(0, ['rgba(255,150,220,.32)', 'rgba(150,190,255,.32)', 'rgba(255,230,150,.3)', 'rgba(200,150,255,.32)'][i]); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x0 - m * 0.012, 0); c.lineTo(x0 + m * 0.012, 0); c.lineTo(X + a + m * 0.2, H * 0.95); c.lineTo(X + a - m * 0.2, H * 0.95); c.closePath(); c.fill(); c.restore(); }
        // lamps along the runway run after each other
        for (let i = 0; i < 9; i++) { const q = i / 8, y = lerp(S.y0, H, q * q), x = S.xw(y), on = (Math.floor(t * 7) - i) % 4 === 0, r = lerp(3, m * 0.014, q); for (const s of [-1, 1]) { c.fillStyle = on ? '#fff' : '#ffd257'; c.beginPath(); c.arc(X + s * x, y, r * (on ? 1.4 : 1), 0, TAU); c.fill(); } }
        const k = ease(walk), s = lerp(S.sb, S.sf, Math.pow(walk, 1.25)), y = lerp(S.bk, S.fk, Math.pow(walk, 1.25)); const rows = [[], [], [], []]; S.seats.forEach((q) => rows[q[4]].push(q)); const seat = (q, i) => { const j = Math.abs(Math.sin(t * 6 + i * 1.7 + q[0])) * q[2] * 0.2 * Math.min(1, crowd); c.drawImage(FX.emojiImg(['🐻', '🐰', '🐱', '🐼', '🦊', '🐶', '🐨', '🐯', '🐸'][q[3]]), q[0] - q[2] / 2, q[1] - q[2] / 2 - j, q[2], q[2]); }; rows.slice(0, 3).forEach((q) => q.forEach(seat));
        for (const q of old) if (q.on) { const e = ease(q.k), z = S.sf * 0.8, ox = Math.min(W * 0.33, 205 * S.sf); c.save(); c.translate(X + q.s * lerp(W * 0.7, ox, e), S.fk - 34 * S.sf - 410 * z); c.scale(z, z); q.d.draw(c); c.restore(); }
        c.save(); c.translate(X, y - 410 * s); c.scale(s, s); D.draw(c); c.restore(); rows[3].forEach(seat);
        if (judges) { const e = ease(clamp(judges > 0 ? judges : 1 + judges, 0, 1)), z = m * (S.land ? 0.22 : 0.25), at3 = S.land ? [-0.41, -0.26, 0.24, 0.39] : [-0.37, 0.24]; for (let i = 0; i < at3.length; i++) { const x = X + W * at3[i], yy = H + z * 1.4 - e * z * 1.95, a = Math.sin(t * 5 + i) * 0.05; c.save(); c.translate(x, yy); c.rotate(a); c.save(); c.translate(0, -z * 0.12); c.scale(z / 210, z / 210); G.toy(c, { o: G.GUESTS[[1, 2, 0, 3][i]], i, tilt: 0, lx: 0, ly: 0, mouth: 0.9, happy: 1 }, t); c.restore(); c.fillStyle = '#e0a060'; c.fillRect(z * 0.52, -z * 0.5, z * 0.05, z); body(c, () => rr(c, z * 0.24, -z * 0.95, z * 0.62, z * 0.52, z * 0.1), '#fff', 4); c.fillStyle = '#ff3f7f'; c.font = `800 ${z * 0.36}px Baloo2, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(App.lang === 'en' ? '10' : '١٠', z * 0.55, -z * 0.67); c.restore(); } }
        for (const f of flash) { if (f.t < 0) continue; const a = 1 - f.t / 0.35, r = m * 0.13 * f.z * (0.6 + 0.4 * a), q = c.createRadialGradient(f.x, f.y, 0, f.x, f.y, r); q.addColorStop(0, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.fill(); twinkle(c, f.x, f.y, r * 1.2, a, '#fff'); }
      }

      if (App.debug) App.debug.designer = { S, Sh, T, get D() { return D; }, get Q() { return Q; }, get phase() { return phase; }, get scene() { return scene; }, get busy() { return busy; }, get cut() { return cut; }, get n() { return lineN(); }, get sewn() { return sewn / LONG; }, get walk() { return walk; }, get shots() { return shots; }, linePt, at: () => at, jump(to, o) { Object.assign(Q, { shape: 'ball', cloth: 'hearts', thread: '#ffffff' }, o || {}); Sh.hide(); busy = true; if (to === 'cut') toCut(); if (to === 'sew') toSew(); if (to === 'room') toRoom(); if (to === 'show') { phase = 'deco'; busy = false; dressUp(D, Q, true); toShow(); } } };
      begin();
      S.run();
    },
  });
})();
