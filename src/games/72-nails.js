/* 72 — صالون الأظافر: wash a hand, paint its five nails by rubbing, add stickers, rings and henna, then a photo. */
(() => {
  const { rand, pick, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, rgb, css, light, dark, star, heart, flower, bow, gem, twinkle } = Doll.util;
  const G = App.Girls;

  const COLORS = [
    { k: 'pink', n: 'وردي!', c: '#ff5fa8' }, { k: 'red', n: 'أحمر!', c: '#ec2f48' }, { k: 'purple', n: 'بنفسجي!', c: '#9a5cf0' }, { k: 'blue', n: 'أزرق!', c: '#3f97f7' }, { k: 'mint', n: 'أخضر!', c: '#35c98a' },
    { k: 'yellow', n: 'أصفر!', c: '#ffcf2e' }, { k: 'orange', n: 'برتقالي!', c: '#ff8a32' }, { k: 'glitter', n: 'لامع!', c: '#f7b92e' }, { k: 'rainbow', n: 'ألوان قوس قزح!', c: 'rainbow' },
  ];
  const STICKERS = [{ k: 'heart', n: 'قلب!' }, { k: 'star', n: 'نجمة!' }, { k: 'flower', n: 'زهرة!' }, { k: 'butterfly', n: 'فراشة!' }, { k: 'berry', n: 'فراولة!' }, { k: 'bow', n: 'ربطة!' }, { k: 'gem', n: 'جوهرة!' }, { k: 'moon', n: 'قمر!' }];
  const RINGS = [{ k: 'heart', n: 'خاتم القلب!' }, { k: 'gem', n: 'خاتم الجوهرة!' }, { k: 'flower', n: 'خاتم الزهرة!' }, { k: 'star', n: 'خاتم النجمة!' }, { k: 'butterfly', n: 'خاتم الفراشة!' }];
  const HENNA = [{ k: 'flower', n: 'حنّاء الزهور!' }, { k: 'moon', n: 'حنّاء القمر!' }, { k: 'heart', n: 'حنّاء القلوب!' }, { k: 'leaf', n: 'حنّاء الأوراق!' }];
  const TOOLS = [{ k: 'sponge', n: 'الإسفنجة!' }, { k: 'polish', n: 'اختاري لوناً!' }, { k: 'sticker', n: 'ضعي الملصق على الظفر!' }, { k: 'ring', n: 'ضعي الخاتم في إصبعها!' }, { k: 'henna', n: 'ارسمي الحنّاء على يدها!' }];
  const STEPS = [
    { k: 'wash', tool: 'sponge', ask: 'يدها متّسخة! نظّفيها بالإسفنجة!' },
    { k: 'paint', tool: 'polish', ask: 'يدها نظيفة! هيا لوّني أظافرها!' },
    { k: 'stick', tool: 'sticker', ask: 'والآن زيّني الأظافر بالملصقات!' },
    { k: 'ring', tool: 'ring', ask: 'اختاري لها خاتماً جميلاً!' },
    { k: 'henna', tool: 'henna', ask: 'هيا نرسم الحنّاء على يدها!' },
  ];
  const HELLO = { layla: 'أهلاً يا ليلى!', nour: 'أهلاً يا نور!', salma: 'أهلاً يا سلمى!', joud: 'أهلاً يا جود!', maryam: 'أهلاً يا مريم!' };
  const WOW = ['أظافر رائعة!', 'يا لها من يد جميلة!', 'ما أجمل هذه الألوان!'];

  // the hand, in its own units: fingers point up; b = knuckle, t = middle of the fingertip, w = thickness
  const F = [
    { b: [-70, 168], m: [-136, 106], t: [-168, 30], w: 70, ring: 0.42 },
    { b: [-62, 66], t: [-82, -110], w: 66, ring: 0.36 },
    { b: [-6, 46], t: [-10, -156], w: 68, ring: 0.36 },
    { b: [50, 58], t: [64, -118], w: 65, ring: 0.36 },
    { b: [98, 100], t: [130, -38], w: 58, ring: 0.38 },
  ].map((f) => {
    const a = f.m || f.b, dx = f.t[0] - a[0], dy = f.t[1] - a[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
    return { ...f, a: Math.atan2(uy, ux) + Math.PI / 2, n: [f.t[0] + ux * 7, f.t[1] + uy * 7], hw: f.w * 0.36, hh: f.w * 0.52 };
  });
  const nailPath = (c, w, h) => { c.beginPath(); c.moveTo(-w, h * 0.3); c.bezierCurveTo(-w, h * 1.12, w, h * 1.12, w, h * 0.3); c.lineTo(w * 0.97, -h * 0.4); c.bezierCurveTo(w * 0.9, -h * 1.14, -w * 0.9, -h * 1.14, -w * 0.97, -h * 0.4); c.closePath(); };
  const K = 3, BRUSH = 13; // pixels per unit of a nail's own canvas, half-width of the brush
  const GX = 8, GY = 12;

  // small pictures for nails, rings and buttons: radius r around (0,0)
  const PIC = {
    heart(c, r) { heart(c, 0, r * 0.05, r); c.fillStyle = '#ff3f7f'; c.fill(); c.lineWidth = r * 0.16; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.38, -r * 0.3, r * 0.2, r * 0.13, -0.6, 0, TAU); c.fill(); },
    star(c, r) { star(c, 0, r * 0.06, r * 1.1, 0.52); c.lineJoin = 'round'; c.lineWidth = r * 0.26; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffc52e'; c.fill(); },
    flower(c, r) { flower(c, 0, 0, r * 1.08, '#ff86c4', '#ffe27a', 5, 0.3); },
    butterfly(c, r) { for (const s of [-1, 1]) { c.fillStyle = '#7a5cf0'; c.beginPath(); c.ellipse(s * r * 0.52, -r * 0.36, r * 0.52, r * 0.46, s * 0.5, 0, TAU); c.fill(); c.fillStyle = '#4fb0ff'; c.beginPath(); c.ellipse(s * r * 0.42, r * 0.44, r * 0.38, r * 0.36, -s * 0.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * r * 0.58, -r * 0.36, r * 0.16, 0, TAU); c.fill(); } c.strokeStyle = '#3a2a6a'; c.lineCap = 'round'; c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(0, -r * 0.5); c.lineTo(0, r * 0.62); c.stroke(); c.lineWidth = r * 0.08; c.beginPath(); c.moveTo(0, -r * 0.5); c.lineTo(-r * 0.26, -r * 0.95); c.moveTo(0, -r * 0.5); c.lineTo(r * 0.26, -r * 0.95); c.stroke(); },
    berry(c, r) { c.fillStyle = '#f2314f'; c.beginPath(); c.moveTo(0, r); c.bezierCurveTo(-r * 1.15, r * 0.2, -r * 0.95, -r * 0.7, 0, -r * 0.45); c.bezierCurveTo(r * 0.95, -r * 0.7, r * 1.15, r * 0.2, 0, r); c.fill(); c.lineWidth = r * 0.12; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffe38a'; for (const [x, y] of [[-0.4, -0.05], [0.05, -0.12], [0.45, -0.02], [-0.2, 0.32], [0.24, 0.32], [0, 0.66]]) { c.beginPath(); c.ellipse(x * r, y * r, r * 0.07, r * 0.11, 0, 0, TAU); c.fill(); } c.fillStyle = '#4fbf55'; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(0, -r * 0.42); c.quadraticCurveTo(i * r * 0.3 - r * 0.1, -r * 0.7, i * r * 0.36, -r * (0.86 - Math.abs(i) * 0.2)); c.quadraticCurveTo(i * r * 0.3 + r * 0.14, -r * 0.5, 0, -r * 0.42); } c.fill(); },
    bow(c, r) { bow(c, 0, 0, r * 0.98, '#ff5fa2'); },
    gem(c, r) { c.beginPath(); c.moveTo(-r * 0.6, -r * 0.62); c.lineTo(r * 0.6, -r * 0.62); c.lineTo(r, -r * 0.12); c.lineTo(0, r * 0.95); c.lineTo(-r, -r * 0.12); c.closePath(); c.fillStyle = G.lg(c, -r, -r, r, r, '#d8f7ff', '#6fd3ff', '#3f9cf0'); c.fill(); c.lineJoin = 'round'; c.lineWidth = r * 0.12; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = r * 0.07; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(-r, -r * 0.12); c.lineTo(r, -r * 0.12); c.moveTo(-r * 0.35, -r * 0.12); c.lineTo(0, r * 0.95); c.lineTo(r * 0.35, -r * 0.12); c.lineTo(0, -r * 0.62); c.lineTo(-r * 0.35, -r * 0.12); c.stroke(); },
    moon(c, r) { G.crescent(c, -r * 0.06, 0, r * 0.98); c.lineJoin = 'round'; c.lineWidth = r * 0.2; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffd23f'; c.fill(); star(c, r * 0.44, 0, r * 0.4, 0.5); c.lineWidth = r * 0.14; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffd23f'; c.fill(); },
  };
  function ringPic(c, k, r) { // a band seen from the front with its stone
    c.lineCap = 'butt';
    for (const [w, col] of [[r * 0.5, '#b8781c'], [r * 0.36, '#ffcf4a'], [r * 0.12, '#fff3b8']]) { c.beginPath(); c.moveTo(-r * 1.2, -r * 0.1); c.quadraticCurveTo(0, r * 0.4, r * 1.2, -r * 0.1); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
    c.save(); c.translate(0, r * 0.05); PIC[k](c, r * 0.74); c.restore();
  }

  // henna drawings: lines and dots over the back of the hand (0,0 = its middle, about ±70 wide)
  function hennaArt(c, k, col = '#9a3d17') {
    c.strokeStyle = c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
    const dot = (x, y, r = 3.4) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    const petals = (x, y, n, r0, r1, w) => { for (let i = 0; i < n; i++) { const a = (i * TAU) / n; c.beginPath(); c.moveTo(x + Math.cos(a - w) * r0, y + Math.sin(a - w) * r0); c.quadraticCurveTo(x + Math.cos(a - w * 0.9) * r1, y + Math.sin(a - w * 0.9) * r1, x + Math.cos(a) * r1 * 1.12, y + Math.sin(a) * r1 * 1.12); c.quadraticCurveTo(x + Math.cos(a + w * 0.9) * r1, y + Math.sin(a + w * 0.9) * r1, x + Math.cos(a + w) * r0, y + Math.sin(a + w) * r0); c.stroke(); } };
    const leaf = (x, y, a, l) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.5, -l * 0.42, l, 0); c.quadraticCurveTo(l * 0.5, l * 0.42, 0, 0); c.moveTo(l * 0.12, 0); c.lineTo(l * 0.8, 0); c.stroke(); c.restore(); };
    c.lineWidth = 4;
    if (k === 'flower') {
      dot(0, 0, 8); c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke(); petals(0, 0, 8, 16, 34, 0.34); petals(0, 0, 8, 40, 56, 0.3); for (let i = 0; i < 16; i++) { const a = (i * TAU) / 16; dot(Math.cos(a) * 68, Math.sin(a) * 68, i % 2 ? 2.6 : 4); }
    } else if (k === 'moon') {
      G.crescent(c, 0, 0, 42); c.stroke(); for (let i = -3; i <= 3; i++) dot(-31 * Math.cos(i * 0.42), 31 * Math.sin(i * 0.42), 2.8);
      star(c, 20, 0, 15, 0.48); c.fill(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; if (i % 3) dot(Math.cos(a) * 58, Math.sin(a) * 58, 3.4); else { star(c, Math.cos(a) * 60, Math.sin(a) * 60, 10, 0.46); c.fill(); } } c.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i * TAU) / 60, r = 72 + Math.cos(a * 12) * 4; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.stroke();
    } else if (k === 'heart') {
      for (const r of [16, 32, 50]) { heart(c, 0, 3, r); c.stroke(); } heart(c, 0, 2, 8); c.fill(); for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14; dot(Math.cos(a) * 70, Math.sin(a) * 66, i % 2 ? 2.6 : 4.2); } for (const s of [-1, 1]) { heart(c, s * 56, -48, 9); c.fill(); }
    } else {
      c.beginPath(); c.moveTo(-30, 76); c.bezierCurveTo(40, 40, -46, -6, 14, -74); c.stroke(); for (const [x, y, a, l] of [[-10, 62, 0.4, 34], [8, 46, -2.6, 36], [2, 24, 0.1, 40], [-10, 6, 3.3, 38], [-10, -18, -0.5, 40], [-2, -44, 3.6, 34], [12, -70, -1.3, 26]]) leaf(x, y, a, l); for (const [x, y] of [[44, 58], [-46, 34], [48, -4], [-44, -34], [40, -56], [-30, 60]]) { dot(x, y, 4); dot(x + 9, y + 5, 2.4); dot(x - 7, y + 7, 2.4); }
    }
  }
  const HC = [-2, 136]; // where the drawing sits on the hand

  App.register({
    id: 'nails',
    name: 'صالون الأظافر',
    emoji: '💅',
    colors: ['#ffc9d9', '#ff7fa6', '#c93f74'],
    bg: '#ffe6ef',
    cat: 'girls',
    rank: 3,
    start(g) {
      const puffs = new G.Puffs(300);
      let doll = null, C = null, who = -1, M = 1, N = [], mud = [], foam = [], tool = null, color = COLORS[0], stick = STICKERS[0], ring = RINGS[0], henna = HENNA[0], rings = [], done = {}, busy = true, rise = 0, leaving = false, wig = [0, 0, 0, 0, 0], wigV = [0, 0, 0, 0, 0], tSound = 0, skin = null, rinse = 0, count = 0;
      const art = document.createElement('canvas'), mask = document.createElement('canvas'), mix = document.createElement('canvas');
      let hen = { k: null, cells: null, full: false, any: false };
      for (const cv of [art, mask, mix]) { cv.width = cv.height = 180 * 2.4; }

      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const T = G.tray(g, TOOLS.map((t) => ({ ...t, draw: (c) => toolPic(c, t.k) })), choose);
      const Sh = G.shelf(g);
      const cam = G.button(g, { k: 'camera', n: 'صورة', draw: (c) => G.TOOL.camera(c) }, snap, 'gl-cam');
      g.root.append(cam);

      // ---------- pictures of the tools ----------
      function toolPic(c, k) {
        if (k === 'sponge') sponge(c, 1); else if (k === 'polish') bottle(c, color.c); else if (k === 'sticker') { c.save(); c.translate(-12, -6); c.rotate(-0.2); PIC.heart(c, 24); c.restore(); c.save(); c.translate(17, 15); c.rotate(0.2); PIC.star(c, 22); c.restore(); } else if (k === 'ring') { c.save(); c.lineWidth = 15; c.strokeStyle = '#b8781c'; c.beginPath(); c.arc(0, 14, 24, 0, TAU); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#ffcf4a'; c.stroke(); c.lineWidth = 3; c.strokeStyle = '#fff3b8'; c.beginPath(); c.arc(0, 14, 25, 2.6, 4.2); c.stroke(); c.translate(0, -20); PIC.gem(c, 24); c.restore(); } else cone(c);
      }
      function sponge(c) { G.body(c, () => G.rr(c, -40, -25, 80, 50, 14), G.lg(c, 0, -25, 0, 25, '#ffe88a', '#ffc94a')); c.fillStyle = 'rgba(200,130,20,.45)'; for (const [x, y, r] of [[-24, -10, 5], [-6, 6, 6], [14, -8, 4], [26, 8, 6], [-26, 12, 4], [6, -16, 3]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.fill(); } for (const [x, y, r] of [[-30, -26, 11], [-12, -32, 14], [10, -30, 11], [28, -26, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(120,190,240,.8)'; c.stroke(); } }
      const paintOf = (c, col, x0, y0, x1, y1) => (col === 'rainbow' ? G.lg(c, x0, y0, x1, y1, ...G.RAINBOW) : G.lg(c, x0, y0, x1, y1, css(dark(col, 0.06)), css(light(col, 0.3)), css(col)));
      function bottle(c, col) {
        G.body(c, () => G.rr(c, -11, -46, 22, 40, 7), G.lg(c, -11, 0, 11, 0, '#4a3a63', '#8a76ad', '#3a2c50'));
        G.body(c, () => { c.beginPath(); c.moveTo(-12, -8); c.lineTo(12, -8); c.quadraticCurveTo(32, 0, 31, 22); c.quadraticCurveTo(31, 46, 0, 46); c.quadraticCurveTo(-31, 46, -31, 22); c.quadraticCurveTo(-32, 0, -12, -8); c.closePath(); }, paintOf(c, col, -31, 0, 31, 0));
        c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-18, 18, 5, 14, 0.15, 0, TAU); c.fill(); if (col === COLORS[7].c) for (const [x, y, r] of [[6, 14, 9], [-6, 32, 7], [16, 30, 7], [2, 2, 6]]) twinkle(c, x, y, r, 1, '#fff');
      }
      function brushTool(c, col) { // the tip is at (0,0)
        c.save(); c.rotate(0.5); G.body(c, () => G.rr(c, -3.4, -46, 6.8, 30, 3), '#d9deee', 3); G.body(c, () => G.rr(c, -12, -100, 24, 58, 9), G.lg(c, -12, 0, 12, 0, '#4a3a63', '#8a76ad', '#3a2c50'));
        c.beginPath(); c.moveTo(-7, -20); c.lineTo(7, -20); c.quadraticCurveTo(12, -4, 0, 5); c.quadraticCurveTo(-12, -4, -7, -20); c.closePath(); c.fillStyle = paintOf(c, col, -8, 0, 8, 0); c.fill(); c.lineWidth = 2.6; c.strokeStyle = G.LN; c.stroke(); c.restore();
      }
      function cone(c) { c.save(); c.rotate(0.62); G.body(c, () => { c.beginPath(); c.moveTo(0, 46); c.lineTo(-20, -26); c.quadraticCurveTo(0, -38, 20, -26); c.closePath(); }, G.lg(c, -20, 0, 20, 0, '#c98a4a', '#f0c088', '#b06f35')); G.body(c, () => G.rr(c, -22, -40, 44, 16, 7), '#ff8fbd', 3.4); c.strokeStyle = 'rgba(120,60,20,.5)'; c.lineWidth = 2.4; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-15 + i * 3.6, -8 + i * 16); c.quadraticCurveTo(0, -2 + i * 16, 15 - i * 3.6, -8 + i * 16); c.stroke(); } c.restore(); }

      // ---------- layout ----------
      function layout(S) {
        T.layout(S, S.land ? 108 : 96, S.land);
        const r = Sh.room(S, T.top, 9), cs = clamp(S.min * 0.14, 56, 108);
        const x0 = S.land ? T.w + 8 : 8, x1 = S.land ? S.W - Sh.size * 2 - 46 - S.ins.right : S.W - 8, y0 = S.top + 8, y1 = S.land ? S.H : T.top - r.h - 4;
        S.s = Math.min((x1 - x0) / 388, (y1 - y0) / (S.land ? 418 : 460));
        S.cx = (x0 + x1) / 2; S.x0 = x0; S.x1 = x1;
        S.oy = y0 + 206 * S.s + Math.max(0, (y1 - y0 - 460 * S.s) * 0.3); S.floor = S.land ? S.H : y1 + r.h;
        cam.style.cssText = S.land ? `--gs:${cs}px;left:${T.w + 10}px;bottom:${S.bot + 4}px` : `--gs:${cs}px;${M > 0 ? 'right' : 'left'}:12px;top:${S.top + 4}px`;
        cam.redraw(cs);
        placeDoll();
        Sh.relayout();
      }
      function placeDoll() { if (!doll) return; doll.s = clamp(S.s * 0.43, 0.3, 0.78); doll.x = handX(-164); doll.y = S.oy - 116 * S.s; doll.lastX = null; doll.hair.ready = false; }
      const handX = (u) => S.cx + M * (u + 22) * S.s, handY = (v) => S.oy + v * S.s + (1 - rise) * S.H * 0.9;
      const toHand = (p) => [((p.x - S.cx) / S.s) * M - 22, (p.y - handY(0)) / S.s];

      function back(c, S) {
        const u = S.min; G.SCENE.wall(c, S, '#fff0f6', '#ffd9e8', 'rgba(255,190,215,.25)');
        // a soft towel under the hand
        const w = 300 * S.s, x = handX(-10) - w / 2; c.fillStyle = 'rgba(170,60,110,.14)'; G.rr(c, x + 6, S.oy - 150 * S.s + 10, w, S.H, 34 * S.s); c.fill();
        c.fillStyle = G.lg(c, x, 0, x + w, 0, '#ffffff', '#fff3f8', '#ffffff'); G.rr(c, x, S.oy - 150 * S.s, w, S.H, 34 * S.s); c.fill(); c.lineWidth = 5 * S.s; c.strokeStyle = '#ffb3cf'; G.rr(c, x + 14 * S.s, S.oy - 136 * S.s, w - 28 * S.s, S.H, 24 * S.s); c.setLineDash([12 * S.s, 9 * S.s]); c.stroke(); c.setLineDash([]);
        for (let i = 0; i < 16; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 37.3) * 9631.7, px = (a - Math.floor(a)) * S.W, py = S.top + (b - Math.floor(b)) * (S.H - S.top); if (Math.abs(px - handX(-10)) < w * 0.56) continue; c.fillStyle = 'rgba(255,150,190,.35)'; heart(c, px, py, u * 0.014); c.fill(); }
      }

      // ---------- a new hand ----------
      function customer() {
        who = (who + 1 + (who < 0 ? Math.floor(rand(0, G.CAST.length)) : 0)) % G.CAST.length;
        C = G.CAST[who]; M = who % 2 ? -1 : 1; skin = Doll.SKINS[C.skin].map(rgb);
        doll = G.make(C, { hair: { length: 0.9, style: pick(['pigs', 'down', 'buns']) } }); doll.wear.dress = pick(Doll.WARDROBE.dress); doll.wear.head = pick([null, Doll.WARDROBE.head[1], Doll.WARDROBE.head[2]]);
        N = F.map((f) => { const cv = document.createElement('canvas'); cv.width = Math.ceil((f.hw * 2 + 8) * K); cv.height = Math.ceil((f.hh * 2 + 8) * K); return { cv, c: cv.getContext('2d'), cells: new Uint8Array(GX * GY), any: false, done: false, pop: 0, shine: 0, st: null, stT: 0, gl: false }; });
        mud = [[-30, 118, 20], [46, 150, 17], [4, 186, 15], [-88, -40, 12], [64, -20, 12], [-8, -70, 13], [-138, 96, 14], [112, 50, 11], [84, 180, 12]].map(([x, y, r], i) => ({ x, y, r, hp: 1, ph: i }));
        foam = []; rings = [null, null, null, null, null]; done = {}; tool = null; busy = true; rise = 0; leaving = false; rinse = 0; count = 0; hen = { k: null, cells: new Uint8Array(64), full: false, any: false };
        T.reset(); Sh.hide(); cam.classList.remove('hint'); g.progress(0, STEPS.length);
        S.size(); Sound.whoosh();
        g.say(HELLO[C.k] + ' ' + STEPS[0].ask);
        g.timeout(() => { busy = false; T.hint('sponge'); poke(); }, 900);
      }
      const next = () => STEPS.find((s) => !done[s.k]);
      function finish(k, text) {
        if (done[k]) return;
        done[k] = true; T.done(STEPS.find((s) => s.k === k).tool);
        g.progress(STEPS.filter((s) => done[s.k]).length, STEPS.length);
        Sound.good(); doll.mood('laugh', 2); doll.jump(260);
        FX.burst(handX(-10), handY(60), { count: 24, speed: 460, colors: ['#ff8fc8', '#ffe27a', '#fff', '#c7a4ff'] });
        const s = next();
        g.timeout(() => {
          if (busy) return;
          if (s) { g.say((text || G.cheer()) + ' ' + s.ask); T.hint(s.tool); } else { g.say((text ? text + ' ' : '') + 'جميلة جداً! اضغطي على الكاميرا!'); cam.classList.add('hint'); }
        }, 500);
        poke();
      }
      const poke = g.idle(10000, () => {
        if (busy || S.ptr.size) return;
        const s = next();
        if (s) { g.say(s.ask); if (tool !== s.tool) T.hint(s.tool); } else { g.say('اضغطي على الكاميرا!'); cam.classList.add('hint'); }
      });

      function choose(it) {
        if (busy) return;
        poke(); Sound.tap(); T.hint(null); tool = it.k; T.select(it.k); g.say(it.n);
        if (it.k === 'polish') Sh.show(COLORS.map((q) => ({ ...q, draw: (c) => bottle(c, q.c) })), (q) => { color = q; Sound.pop(); g.say(q.n); T.redraw('polish'); poke(); }, { on: color.k, cols: S.land ? 2 : 1 });
        else if (it.k === 'sticker') Sh.show(STICKERS.map((q) => ({ ...q, draw: (c) => PIC[q.k](c, 34) })), (q) => { stick = q; Sound.pop(); g.say(q.n); poke(); }, { on: stick.k, cols: S.land ? 2 : 1 });
        else if (it.k === 'ring') Sh.show(RINGS.map((q) => ({ ...q, draw: (c) => ringPic(c, q.k, 33) })), (q) => { ring = q; Sound.pop(); g.say(q.n); poke(); }, { on: ring.k });
        else if (it.k === 'henna') { Sh.show(HENNA.map((q) => ({ ...q, draw: (c) => { c.save(); c.scale(0.6, 0.6); hennaArt(c, q.k); c.restore(); } })), (q) => { henna = q; Sound.pop(); g.say(q.n); newHenna(); poke(); }, { on: henna.k }); if (hen.k !== henna.k) newHenna(); } else Sh.hide();
      }
      function newHenna() {
        hen = { k: henna.k, cells: new Uint8Array(64), full: false, any: false };
        const c = art.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, art.width, art.height); c.setTransform(2.4, 0, 0, 2.4, art.width / 2, art.height / 2); hennaArt(c, henna.k, C.skin === 'deep' ? '#64200a' : '#9a3d17');
        for (const cv of [mask, mix]) cv.getContext('2d').clearRect(0, 0, cv.width, cv.height);
      }

      // ---------- fingers ----------
      const nailAt = (x, y, r) => { let b = -1, bd = r; F.forEach((f, i) => { const d = Math.hypot(x - f.n[0], y - f.n[1]); if (d < bd) { bd = d; b = i; } }); return b; };
      const fingerAt = (x, y) => { let b = -1, bd = 52; F.forEach((f, i) => { const a = f.m || f.b, dx = f.t[0] - a[0], dy = f.t[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1), d = Math.hypot(x - a[0] - dx * k, y - a[1] - dy * k); if (d < bd) { bd = d; b = i; } }); return b; };
      function down(p) {
        if (busy) return;
        poke(); const [x, y] = toHand(p); p.hx = x; p.hy = y; doll.look(p.x, p.y);
        if (!tool) { // tickle
          const i = fingerAt(x, y); wigV.forEach((v, j) => { wigV[j] += (i < 0 || i === j ? 1 : 0.3) * rand(3, 5) * (j % 2 ? 1 : -1); });
          Sound.pop(); doll.mood('laugh', 1.2); const s = next(); if (s) { T.hint(s.tool); g.say(s.ask); } return;
        }
        if (tool === 'sticker') {
          const i = nailAt(x, y, 64); if (i < 0) { T.hint(null); return; }
          const n = N[i]; n.st = stick.k; n.stT = 0; n.pop = 1; Sound.pop(); G.chime(76 + i * 2, 0.2); sparks(p.x, p.y, 10); doll.mood('happy', 1.2);
          if (N.every((q) => q.st)) finish('stick');
        } else if (tool === 'ring') {
          let i = fingerAt(x, y); if (i < 0) i = nailAt(x, y, 90); if (i < 0) return;
          rings[i] = rings[i] && rings[i].k === ring.k ? null : { k: ring.k, t: 0 };
          if (rings[i]) { Sound.ding(); sparks(p.x, p.y, 12); doll.mood('love', 1.6); g.timeout(() => finish('ring'), 700); } else Sound.drop();
        }
      }
      function move(p) { if (!busy && doll) doll.look(p.x, p.y); }
      function up() { if (doll && !S.ptr.size) doll.look(null); poke(); }
      const sparks = (x, y, n) => { for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-200, 200), vy: rand(-260, -20), g: 380, r: rand(6, 13) * Math.max(0.8, S.s), col: pick(['#ffe27a', '#fff', '#ff9ccb', '#b48cff']), al: 1, life: rand(0.6, 1.1), vr: rand(-5, 5) }); };
      const buzz = (every, fn) => { if (S.t - tSound > every) { tSound = S.t; fn(); } };

      function work(p, dt) {
        const [x, y] = toHand(p), px = p.hx, py = p.hy, mv = Math.hypot(x - px, y - py); p.hx = x; p.hy = y;
        if (tool === 'sponge') {
          if (mv > 1) {
            buzz(0.12, () => { Sound.noise({ dur: 0.12, vol: 0.12, freq: rand(900, 1700), q: 1.2 }); if (Math.random() < 0.4) Sound.tone({ freq: rand(700, 1300), slide: rand(300, 600), dur: 0.07, vol: 0.06 }); });
            if (foam.length < 110 && onHand(x, y)) foam.push({ x: x + rand(-22, 22), y: y + rand(-18, 18), r: rand(9, 19), t: 0 });
            if (Math.random() < 0.25) puffs.add({ kind: 'bubble', x: p.x + rand(-40, 40), y: p.y + rand(-30, 30), vx: rand(-20, 20), vy: rand(-90, -40), r: rand(5, 13) * S.s, life: rand(1, 2) });
          }
          for (const m of mud) if (m.hp > 0 && Math.hypot(m.x - x, m.y - y) < m.r + 34) { m.hp -= dt * (mv > 1 ? 3 : 0.8); if (m.hp <= 0) { Sound.pop(); sparks(p.x, p.y, 4); } }
          if (!done.wash && mud.every((m) => m.hp <= 0) && !rinse) { rinse = 0.001; Sound.noise({ dur: 1.4, vol: 0.13, freq: 2600, q: 0.5, type: 'highpass' }); }
        } else if (tool === 'polish') {
          const i = nailAt(x, y, 58); if (i < 0) return;
          const f = F[i], n = N[i], co = Math.cos(-f.a), si = Math.sin(-f.a), loc = (X, Y) => { const dx = X - f.n[0], dy = Y - f.n[1]; return [dx * co - dy * si, dx * si + dy * co]; };
          const a = loc(x, y), b = p.nail === i ? loc(px, py) : a; p.nail = i;
          paint(n, f, a, b);
          if (mv > 0.6) buzz(0.13, () => Sound.noise({ dur: 0.13, vol: 0.075, freq: rand(1500, 2300), q: 1.4 }));
          if (!n.done) { let k = 0, all = 0; n.cells.forEach((v) => { if (v < 2) { all++; k += v; } }); if (all && k / all > 0.78) coat(n, f, i); }
        } else if (tool === 'henna') {
          const lx = x - HC[0], ly = y - HC[1]; if (Math.hypot(lx, ly) > 120) return;
          const c = mask.getContext('2d'); c.setTransform(2.4, 0, 0, 2.4, mask.width / 2, mask.height / 2); c.lineCap = 'round'; c.lineWidth = 44; c.strokeStyle = '#000'; c.beginPath(); c.moveTo(px - HC[0], py - HC[1]); c.lineTo(lx + 0.01, ly); c.stroke();
          remix(); hen.any = true;
          for (let i = 0; i < 64; i++) { const cx = ((i % 8) + 0.5) * 20 - 80, cy = (Math.floor(i / 8) + 0.5) * 20 - 80; if (Math.hypot(cx - lx, cy - ly) < 25) hen.cells[i] = 1; }
          if (mv > 0.6) { buzz(0.16, () => Sound.tone({ freq: rand(520, 760), slide: rand(800, 1000), type: 'triangle', dur: 0.12, vol: 0.05 })); if (Math.random() < 0.3) puffs.add({ kind: 'twinkle', x: p.x + rand(-20, 20), y: p.y + rand(-20, 20), r: rand(6, 12), col: '#ffd98a', al: 1, life: 0.5 }); }
          let k = 0, all = 0; for (let i = 0; i < 64; i++) { if (Math.hypot(((i % 8) + 0.5) * 20 - 80, (Math.floor(i / 8) + 0.5) * 20 - 80) < 76) { all++; k += hen.cells[i]; } }
          if (!hen.full && k / all > 0.74) { hen.full = true; const q = mask.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.fillRect(0, 0, mask.width, mask.height); remix(); Sound.sparkle(); sparks(handX(HC[0]), handY(HC[1]), 26); doll.mood('love', 2); g.timeout(() => finish('henna'), 600); }
        }
      }
      const onHand = (x, y) => fingerAt(x, y) >= 0 || (Math.abs(x) < 110 && y > 40);
      function remix() { const c = mix.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, mix.width, mix.height); c.drawImage(art, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(mask, 0, 0); }
      const inside = (f, x, y) => Math.pow(Math.abs(x) / f.hw, 3) + Math.pow(Math.abs(y) / f.hh, 3) < 1;
      function paint(n, f, a, b) {
        const c = n.c; c.setTransform(K, 0, 0, K, n.cv.width / 2, n.cv.height / 2); c.lineCap = 'round'; c.lineWidth = BRUSH * 2; c.globalCompositeOperation = 'source-over';
        c.strokeStyle = color.c === 'rainbow' ? G.lg(c, 0, -f.hh, 0, f.hh, ...G.RAINBOW) : css(color.c);
        c.beginPath(); c.moveTo(b[0], b[1]); c.lineTo(a[0] + 0.01, a[1]); c.stroke();
        n.gl = color.k === 'glitter'; n.any = true; n.col = color.c;
        if (n.gl) { c.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 9; i++) { c.fillStyle = pick(['#fff', '#fff3a8', '#ffdf6b', '#ff9ad0']); c.beginPath(); c.arc(a[0] + rand(-BRUSH, BRUSH), a[1] + rand(-BRUSH, BRUSH), rand(0.6, 1.9), 0, TAU); c.fill(); } }
        for (let j = 0; j < GX * GY; j++) { if (n.cells[j]) continue; const x = (((j % GX) + 0.5) / GX) * 2 * f.hw - f.hw, y = ((Math.floor(j / GX) + 0.5) / GY) * 2 * f.hh - f.hh; if (!inside(f, x, y)) { n.cells[j] = 2; continue; } const dx = a[0] - b[0], dy = a[1] - b[1], l = dx * dx + dy * dy, k = l ? clamp(((x - b[0]) * dx + (y - b[1]) * dy) / l, 0, 1) : 0; if (Math.hypot(x - b[0] - dx * k, y - b[1] - dy * k) < BRUSH + 1) n.cells[j] = 1; }
      }
      function coat(n, f, i) { // covered enough: the last gaps close by themselves
        n.done = true; n.pop = 1; n.shine = 1; count++;
        const c = n.c; c.setTransform(K, 0, 0, K, n.cv.width / 2, n.cv.height / 2); c.globalCompositeOperation = 'destination-over'; c.fillStyle = color.c === 'rainbow' ? G.lg(c, 0, -f.hh, 0, f.hh, ...G.RAINBOW) : css(color.c); c.fillRect(-40, -50, 80, 100);
        if (n.gl) { c.globalCompositeOperation = 'source-atop'; for (let j = 0; j < 60; j++) { c.fillStyle = pick(['#fff', '#fff3a8', '#ffdf6b', '#ff9ad0']); c.beginPath(); c.arc(rand(-f.hw, f.hw), rand(-f.hh, f.hh), rand(0.6, 1.9), 0, TAU); c.fill(); } }
        G.chime([72, 74, 76, 77, 79][count - 1] || 84, 0.3); sparks(handX(f.n[0]), handY(f.n[1]), 14); doll.mood('happy', 1.2);
        if (count < 5) g.say(App.NUMS[count] + '!'); else g.timeout(() => finish('paint', 'خمسة! كل الأظافر ملوّنة!'), 350);
      }

      // ---------- the photo ----------
      function snap() {
        if (busy) return;
        if (!done.paint && !N.some((n) => n.any || n.st)) { const s = next(); g.say(s.ask); T.hint(s.tool); Sound.tap(); return; }
        busy = true; tool = null; T.reset(); Sh.hide(); cam.classList.remove('hint'); foam = []; mud = []; doll.look(null); doll.mood('love', 0);
        Sound.sparkle(); sparks(handX(-10), handY(-60), 30);
        g.timeout(() => {
          const w = Math.min(S.W, 400 * S.s), y = Math.max(0, S.oy - 206 * S.s);
          G.photo(g, S, { rect: { x: clamp(handX(-22) - w / 2, 0, S.W - w), y, w, h: Math.min((S.land ? S.H : S.floor) - y, 470 * S.s) }, text: pick(WOW), then: () => { g.say('شكراً لكِ!'); leaving = true; Sound.whoosh(); g.timeout(customer, 1100); } });
        }, 600);
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!doll) return;
        rise = leaving ? Math.max(0, rise - dt * 1.6) : Math.min(1, rise + dt * 1.5);
        const p = [...S.ptr.values()][0]; if (p && tool && !busy) work(p, dt);
        for (let i = 0; i < 5; i++) { wigV[i] += (-wig[i] * 190 - wigV[i] * 9) * dt; wig[i] += wigV[i] * dt; const n = N[i]; n.pop = Math.max(0, n.pop - dt * 2.6); n.shine = Math.max(0, n.shine - dt * 1.3); n.stT += dt; if (rings[i]) rings[i].t += dt; }
        for (const f of foam) f.t += dt;
        if (rinse) { rinse += dt; for (let i = 0; i < 7; i++) puffs.add({ kind: 'drop', x: handX(rand(-190, 150)), y: handY(-210) + rand(-30, 10), vx: rand(-20, 20), vy: rand(560, 760) * Math.max(0.6, S.s), g: 500, r: rand(2.4, 4.6) * S.s, col: pick(['#8fd4ff', '#bfe8ff', '#6cc0ff']), al: 0.9, life: 0.55 }); foam = foam.filter((f) => { f.y += dt * 260 * clamp(rinse * 2, 0, 1); return Math.random() > dt * 2.6 * rinse * 1.6; }); if (rinse > 1.5) { rinse = 0; foam = []; mud = []; finish('wash'); } }
        doll.update(dt); puffs.step(dt);
        if (!busy && !S.ptr.size && Math.random() < dt * 0.15) doll.look(handX(rand(-120, 120)), handY(0));
      }
      const E = (t) => { t = clamp(t * 3.2, 0, 1); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); }; // pops in
      function drawHand(c) {
        const [sk, sk2, ln] = skin, L = css(ln);
        const palm = () => { c.beginPath(); c.moveTo(-92, 74); c.bezierCurveTo(-104, 150, -92, 214, -72, 262); c.lineTo(-66, 520); c.lineTo(70, 520); c.lineTo(76, 262); c.bezierCurveTo(108, 218, 130, 160, 126, 104); c.bezierCurveTo(80, 40, -40, 26, -92, 74); c.closePath(); };
        const finger = (f, w, off = 0) => { c.beginPath(); c.moveTo(f.b[0] + off, f.b[1]); if (f.m) c.quadraticCurveTo(f.m[0] + off, f.m[1], f.t[0] + off, f.t[1]); else c.lineTo(f.t[0] + off, f.t[1]); c.lineWidth = w; c.stroke(); };
        const each = (fn) => F.forEach((f, i) => { c.save(); c.translate(f.b[0], f.b[1]); c.rotate(wig[i] * 0.05); c.translate(-f.b[0], -f.b[1]); fn(f, i); c.restore(); });
        c.lineCap = 'round'; c.lineJoin = 'round';
        // soft shadow, outline, then skin in two tones
        c.save(); c.translate(10, 14); c.fillStyle = c.strokeStyle = 'rgba(170,60,110,.16)'; palm(); c.fill(); each((f) => finger(f, f.w)); c.restore();
        c.strokeStyle = L; palm(); c.lineWidth = 11; c.stroke(); each((f) => finger(f, f.w + 11));
        c.fillStyle = css(sk2); palm(); c.fill(); c.strokeStyle = css(sk2); each((f) => finger(f, f.w));
        c.save(); palm(); c.clip(); c.fillStyle = css(sk); c.translate(-9, -2); palm(); c.fill(); c.restore();
        c.strokeStyle = css(sk); each((f) => { finger(f, f.w - 13, -3.5); }); c.fillStyle = css(sk); c.beginPath(); c.ellipse(4, 118, 92, 70, 0, 0, TAU); c.fill();
        // folds on the fingers and dimples over the knuckles
        c.strokeStyle = css(ln, 0.45); c.lineWidth = 3; each((f, i) => { const a = f.m || f.b; for (const k of i ? [0.5, 0.56] : [0.34]) { const x = lerp(a[0], f.t[0], k), y = lerp(a[1], f.t[1], k), w = f.w * 0.2, co = Math.cos(f.a), si = Math.sin(f.a); c.beginPath(); c.moveTo(x - co * w, y - si * w); c.quadraticCurveTo(x + si * 5, y - co * 5, x + co * w, y + si * w); c.stroke(); } });
        c.strokeStyle = css(ln, 0.3); for (const i of [1, 2, 3, 4]) { const f = F[i]; c.beginPath(); c.arc(lerp(f.b[0], f.t[0], -0.02), lerp(f.b[1], f.t[1], -0.02) + 10, 9, 0.4, 2.7); c.stroke(); }
        // sleeve
        c.fillStyle = G.lg(c, -80, 0, 90, 0, '#ff9ccb', '#ffd0e6', '#ff86bf'); c.beginPath(); c.moveTo(-86, 306); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-86 + (i + 0.5) * 30, 282, -86 + (i + 1) * 30, 306); c.lineTo(104, 540); c.lineTo(-96, 540); c.closePath(); c.fill(); c.lineWidth = 5; c.strokeStyle = '#c24a86'; c.stroke();
        if (hen.any) { c.save(); c.translate(HC[0], HC[1]); c.globalAlpha = 0.88; c.drawImage(mix, -90, -90, 180, 180); c.restore(); }
        for (const m of mud) if (m.hp > 0) { c.globalAlpha = 0.82 * clamp(m.hp + 0.15, 0, 1); c.fillStyle = { deep: '#5f3d28', tan: '#8a5c3a' }[C.skin] || '#a97a55'; for (const [a, b, w, h] of [[0, 0, 1, 0.8], [0.9, 0.5, 0.42, 0.36], [-0.8, -0.6, 0.3, 0.28]]) { c.beginPath(); c.ellipse(m.x + a * m.r, m.y + b * m.r, w * m.r, h * m.r, a ? 0 : m.ph, 0, TAU); c.fill(); } c.globalAlpha = 1; }
        each((f, i) => nail(c, f, N[i], i));
        each((f, i) => { const r = rings[i]; if (!r) return; const a = f.m || f.b, x = lerp(a[0], f.t[0], f.ring), y = lerp(a[1], f.t[1], f.ring); c.save(); c.translate(x, y); c.rotate(f.a); const k = E(r.t); c.scale(k, k); ringPic(c, r.k, f.w * 0.4); c.restore(); });
      }
      function nail(c, f, n, i) {
        const { hw, hh } = f; c.save(); c.translate(f.n[0], f.n[1]); c.rotate(f.a); const b = 1 + Math.sin(n.pop * Math.PI) * 0.16; c.scale(b, b);
        nailPath(c, hw, hh); c.fillStyle = G.lg(c, 0, hh, 0, -hh, '#ffb9b4', '#ffd6cf', '#fff1ec'); c.fill();
        c.save(); nailPath(c, hw, hh); c.clip(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(0, -hh * 1.12, hw * 1.3, hh * 0.42, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, hh * 1.0, hw * 0.7, hh * 0.3, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,.4)'; c.fill();
        if (n.any) c.drawImage(n.cv, -n.cv.width / K / 2, -n.cv.height / K / 2, n.cv.width / K, n.cv.height / K);
        c.fillStyle = G.lg(c, -hw, 0, hw, 0, 'rgba(255,255,255,.28)', 'rgba(255,255,255,0)', 'rgba(60,0,40,.2)'); c.fillRect(-hw, -hh, hw * 2, hh * 2);
        c.fillStyle = `rgba(255,255,255,${n.any ? 0.62 : 0.4})`; c.beginPath(); c.ellipse(-hw * 0.45, -hh * 0.2, hw * 0.16, hh * 0.42, 0.1, 0, TAU); c.fill();
        if (n.shine > 0) { const x = lerp(hw * 2.4, -hw * 2.4, n.shine); c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.moveTo(x - 8, -hh); c.lineTo(x + 8, -hh); c.lineTo(x - 4, hh); c.lineTo(x - 20, hh); c.fill(); }
        c.restore();
        nailPath(c, hw, hh); c.lineWidth = 3; c.strokeStyle = n.any && n.col !== 'rainbow' ? css(dark(n.col, 0.4)) : css(skin[2]); c.stroke();
        if (n.gl) for (let j = 0; j < 3; j++) twinkle(c, Math.sin(j * 9 + i) * hw * 0.6, Math.cos(j * 5 + i) * hh * 0.6, 7, 0.5 + 0.5 * Math.sin(S.t * 4 + j * 2 + i), '#fff');
        if (n.st) { const k = E(n.stT); c.save(); c.scale(k, k); PIC[n.st](c, hw * 0.74); c.restore(); }
        c.restore();
      }
      function draw(c) {
        if (!doll) return;
        const s = S.s;
        // the customer watches from a round mirror
        if (rise > 0.02) {
          const r = 118 * doll.s, y = doll.y + 6 * doll.s; c.save(); c.globalAlpha = clamp(rise * 1.6 - 0.4, 0, 1);
          c.beginPath(); c.arc(doll.x, y, r + 9 * doll.s, 0, TAU); c.fillStyle = G.lg(c, doll.x - r, y - r, doll.x + r, y + r, '#ffe9a8', '#ffc23f', '#e8962e'); c.fill(); c.beginPath(); c.arc(doll.x, y, r, 0, TAU); c.fillStyle = '#d8f1ff'; c.fill(); c.clip(); doll.draw(c, { legs: false, shadow: false }); c.restore();
        }
        c.save(); c.translate(S.cx + M * 22 * s, handY(0)); c.scale(M * s, s); drawHand(c);
        for (const f of foam) { const r = f.r * Math.min(1, f.t * 6); c.fillStyle = 'rgba(150,205,245,.55)'; c.beginPath(); c.arc(f.x + 1.4, f.y + 2, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(200,232,255,.9)'; c.beginPath(); c.arc(f.x + r * 0.25, f.y + r * 0.3, r * 0.45, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x + r * 0.1, f.y + r * 0.12, r * 0.45, 0, TAU); c.fill(); }
        c.restore();
        puffs.draw(c);
        if (!busy && rise >= 1) hint(c);
        const p = [...S.ptr.values()][0];
        if (p && tool && !busy) { c.save(); c.translate(p.x, p.y); const k = clamp(s * 0.9, 0.7, 1.5); c.scale(k, k); if (tool === 'sponge') sponge(c); else if (tool === 'polish') brushTool(c, color.c); else if (tool === 'henna') { c.translate(29, -38); cone(c); } c.restore(); }
      }
      let still = 0;
      function hint(c) { // a pointing hand shows the next thing to do after a short pause
        still = S.ptr.size ? 0 : still + 1 / 60; if (still < 3 || !tool) return;
        const sz = clamp(S.min * 0.13, 46, 90);
        if (tool === 'polish' && !done.paint) { const i = N.findIndex((n) => !n.done); if (i >= 0) { const f = F[i]; G.hand(c, S.t, sz, handX(f.n[0]), handY(f.n[1] - 16), handX(f.n[0]), handY(f.n[1] + 20)); } } else if (tool === 'sponge' && !done.wash) { const m = mud.find((q) => q.hp > 0); if (m) G.hand(c, S.t, sz, handX(m.x - 26), handY(m.y), handX(m.x + 26), handY(m.y)); } else if (tool === 'sticker' && !done.stick) { const i = N.findIndex((n) => !n.st); if (i >= 0) G.hand(c, S.t, sz, handX(F[i].n[0]), handY(F[i].n[1])); } else if (tool === 'ring' && !done.ring) G.hand(c, S.t, sz, handX(56), handY(0)); else if (tool === 'henna' && !done.henna) G.hand(c, S.t, sz, handX(HC[0] - 46), handY(HC[1] - 26), handX(HC[0] + 46), handY(HC[1] + 26));
      }

      if (App.debug) App.debug.nails = { S, T, Sh, F, HC, handX, handY, get N() { return N; }, get mud() { return mud; }, get done() { return done; }, get busy() { return busy; }, get hen() { return hen; }, get M() { return M; } };
      S.size();
      customer();
      S.run();
    },
  });
})();
