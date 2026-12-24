/* 79 — محل الآيس كريم: friends come to the window; she curls balls out of the tubs, stacks them in the right order, pours sauce, shakes sprinkles and serves. */
(() => {
  const { el, rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, star, heart, twinkle } = Doll.util;
  const G = App.Girls, { rr, lg, body, LN, GUESTS, toy, paw, SWEET } = G, P = G.PAINT;

  // a, b = light and full colour · d = outline · bit = pieces in the ice cream
  const FL = [
    { k: 'straw', n: 'فراولة!', ask: 'أريد الفراولة!', then: 'ثم الفراولة!', a: '#ffcadd', b: '#ff8db7', d: '#c9437a', bit: ['#e8285f', '#fff0f5'], e: '🍓' },
    { k: 'choco', n: 'شوكولاتة!', ask: 'أريد الشوكولاتة!', then: 'ثم الشوكولاتة!', a: '#bf8a68', b: '#8a5434', d: '#4a2814', bit: ['#3d2010', '#dcb08e'], e: '🍫' },
    { k: 'van', n: 'فانيليا!', ask: 'أريد الفانيليا!', then: 'ثم الفانيليا!', a: '#fffef8', b: '#ffefca', d: '#c99f5c', bit: ['#9a7a46', '#ffffff'] },
    { k: 'lemon', n: 'ليمون!', ask: 'أريد الليمون!', then: 'ثم الليمون!', a: '#fff9b5', b: '#ffe14d', d: '#c4930c', bit: ['#ffffff', '#ffb200'], e: '🍋' },
    { k: 'pist', n: 'فستق!', ask: 'أريد الفستق!', then: 'ثم الفستق!', a: '#dcf5ba', b: '#a6da78', d: '#548a34', bit: ['#6f9440', '#f6ffe4'] },
    { k: 'berry', n: 'توت!', ask: 'أريد التوت!', then: 'ثم التوت!', a: '#d2caff', b: '#998bf2', d: '#4d3dab', bit: ['#3e2f98', '#ffd6f2'], e: '🫐' },
  ];
  const COUNT = ['', 'كرة واحدة!', 'كرتان!', 'ثلاث كرات!', 'أربع كرات!'];
  const HOLD = 205; // the cone is 205 units long; a ball has the radius 100

  function fruit(c, f, z = 84) { // the picture on a tub
    if (f.e) { c.drawImage(FX.emojiImg(f.e), -z / 2, -z / 2, z, z); return; }
    c.save(); c.scale(z / 100, z / 100); c.lineJoin = c.lineCap = 'round';
    if (f.k === 'van') { // a vanilla flower with two pods
      for (const s of [-1, 1]) { c.strokeStyle = '#3a2412'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 4); c.quadraticCurveTo(s * 10, 34, s * 34, 46); c.stroke(); c.strokeStyle = '#7a5230'; c.lineWidth = 5; c.stroke(); }
      for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -8); c.rotate((i * TAU) / 6); c.beginPath(); c.ellipse(0, -24, 12, 21, 0, 0, TAU); c.fillStyle = i % 2 ? '#fffdf0' : '#fff3c4'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#d9a94c'; c.stroke(); c.restore(); }
      c.beginPath(); c.arc(0, -8, 10, 0, TAU); c.fillStyle = '#ffc93c'; c.fill(); c.stroke();
    } else for (const [x, y, r, k] of [[-16, 10, -0.5, 1], [18, -6, 0.5, 0.92]]) { // two pistachio nuts, open
      c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.beginPath(); c.ellipse(0, 0, 24, 33, 0, 0, TAU); c.fillStyle = lg(c, -24, 0, 24, 0, '#f5e2bd', '#d9b981'); c.fill(); c.lineWidth = 4; c.strokeStyle = '#8f6c3a'; c.stroke();
      c.beginPath(); c.ellipse(0, -3, 11, 25, 0, 0, TAU); c.fillStyle = lg(c, 0, -28, 0, 22, '#b9e07c', '#6fae3e'); c.fill(); c.lineWidth = 3; c.strokeStyle = '#4f7f2c'; c.stroke(); c.strokeStyle = 'rgba(120,60,110,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(-1, -20); c.quadraticCurveTo(4, -4, 0, 13); c.stroke(); c.restore();
    }
    c.restore();
  }

  // ---------- a ball of ice cream, painted once per flavour: ridges from the scoop, bits, a ragged foot ----------
  const FOOT = [[117, 44, 108, 64], [100, 86, 78, 76], [58, 96, 38, 82], [18, 100, -2, 86], [-26, 101, -46, 84], [-68, 94, -84, 73], [-108, 84, -111, 58], [-119, 36, -97, 20]];
  const ART = {};
  function ball(f) {
    if (ART[f.k]) return ART[f.k];
    const cv = el('canvas'); cv.width = 540; cv.height = 456; const c = cv.getContext('2d'), R = (i) => P.rnd(i + f.k.length * 31 + f.k.charCodeAt(0)); c.scale(2, 2); c.translate(135, 116);
    const path = () => { c.beginPath(); c.moveTo(-97, 20); c.bezierCurveTo(-101, -50, -58, -101, 0, -101); c.bezierCurveTo(58, -101, 101, -50, 97, 20); FOOT.forEach(([a, b, x, y]) => c.quadraticCurveTo(a, b, x, y)); c.closePath(); };
    path(); c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = f.d; c.stroke();
    const q = c.createRadialGradient(-34, -48, 8, 0, 0, 132); q.addColorStop(0, css(light(f.a, 0.5))); q.addColorStop(0.35, f.a); q.addColorStop(0.8, f.b); q.addColorStop(1, css(dark(f.b, 0.2))); c.fillStyle = q; c.fill();
    c.save(); path(); c.clip();
    for (let i = 0; i < 11; i++) { // the furrows the scoop leaves
      const k = 0.2 + i * 0.083, al = 0.1 + 0.12 * R(i); c.lineWidth = 3 + 7 * R(i + 20); c.lineCap = 'round'; c.strokeStyle = i % 2 ? `rgba(255,255,255,${al + 0.12})` : css(f.d, al); c.setLineDash([24 + 60 * R(i + 3), 8 + 26 * R(i + 7)]); c.beginPath(); c.ellipse(4, 34, 104 * k, 132 * k, -0.12, Math.PI * 1.04, Math.PI * 1.96); c.stroke();
    }
    c.setLineDash([]);
    for (let i = 0; i < 90; i++) { const x = lerp(-110, 110, R(i + 40)), y = lerp(-98, 90, R(i + 140)); c.fillStyle = i % 2 ? `rgba(255,255,255,${0.12 + 0.16 * R(i)})` : css(f.d, 0.07 + 0.07 * R(i)); c.beginPath(); c.ellipse(x, y, 2 + 5 * R(i + 9), 1.5 + 3 * R(i + 11), R(i) * 3, 0, TAU); c.fill(); }
    const n = { straw: 26, choco: 30, van: 34, lemon: 18, pist: 24, berry: 18 }[f.k];
    for (let i = 0; i < n; i++) {
      const x = lerp(-96, 96, R(i + 240)), y = lerp(-84, 82, R(i + 340)), k = R(i + 440); c.save(); c.translate(x, y); c.rotate(k * 6); c.fillStyle = f.bit[k > 0.72 ? 1 : 0]; c.globalAlpha = f.k === 'van' ? 0.6 : 0.88;
      if (f.k === 'choco') c.fillRect(-6, -3.4, 12, 6.8); else if (f.k === 'pist') { c.beginPath(); c.moveTo(-5, 3); c.lineTo(0, -6); c.lineTo(6, 2); c.closePath(); c.fill(); } else if (f.k === 'berry') { c.beginPath(); c.arc(0, 0, 4 + k * 5, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(-2, -2, 1.8, 0, TAU); c.fill(); } else { c.beginPath(); c.ellipse(0, 0, f.k === 'van' ? 1.8 : 4.6, f.k === 'van' ? 1.8 : 2.4, 0, 0, TAU); c.fill(); } c.restore();
    }
    c.lineWidth = 8; c.strokeStyle = css(f.d, 0.28); c.lineCap = 'round'; c.beginPath(); c.moveTo(-100, 30); for (const [a, b, x, y] of [[-86, 54, -64, 46], [-44, 66, -24, 54], [0, 70, 20, 54], [44, 66, 62, 46], [88, 52, 100, 28]]) c.quadraticCurveTo(a, b, x, y); c.stroke();
    const s = c.createLinearGradient(0, 30, 0, 100); s.addColorStop(0, css(f.d, 0)); s.addColorStop(1, css(f.d, 0.3)); c.fillStyle = s; c.fillRect(-130, 30, 260, 80);
    c.restore();
    c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-42, -58, 25, 12, -0.7, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-70, -22, 6, 11, 0.35, 0, TAU); c.fill();
    return (ART[f.k] = cv);
  }
  const drawBall = (c, f) => c.drawImage(ball(f), -135, -116, 270, 228);

  function cone(c) { // the rim is at y = 0
    body(c, () => { c.beginPath(); c.ellipse(0, -20, 88, 15, 0, 0, TAU); }, lg(c, 0, -34, 0, -6, '#a8642c', '#d08e4c'), 5);
    const p = () => { c.beginPath(); c.moveTo(-82, -8); c.quadraticCurveTo(0, 22, 82, -8); c.lineTo(11, HOLD - 6); c.quadraticCurveTo(0, HOLD + 6, -11, HOLD - 6); c.closePath(); };
    body(c, p, lg(c, -80, 0, 80, 0, '#eeb064', '#ffdc9c', '#e09a4c'), 6);
    c.save(); p(); c.clip(); for (const [o, col, w] of [[2.6, 'rgba(255,244,214,.75)', 4], [0, '#bd7734', 4.4]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = -7; i <= 9; i++) { c.moveTo(-100 + i * 30 + o, -20 + o); c.lineTo(-10 + i * 30 + o, HOLD + o); c.moveTo(100 - i * 30 + o, -20 + o); c.lineTo(10 - i * 30 + o, HOLD + o); } c.stroke(); } c.restore();
    // a paper sleeve with a heart
    const s = () => { c.beginPath(); c.moveTo(-52, 74); for (let i = 0; i < 6; i++) c.quadraticCurveTo(-52 + i * 17.4 + 8.7, 60, -52 + (i + 1) * 17.4, 74); c.lineTo(13, HOLD + 1); c.quadraticCurveTo(0, HOLD + 12, -13, HOLD + 1); c.closePath(); };
    body(c, s, '#fff', 5); c.save(); s(); c.clip(); c.fillStyle = '#ff9ccb'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 22 - 5, 50); c.lineTo(i * 22 + 6, 50); c.lineTo(i * 5 + 1.6, HOLD + 14); c.lineTo(i * 5 - 1.6, HOLD + 14); c.fill(); } c.restore(); heart(c, 0, 106, 20); c.fillStyle = '#ff4f93'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
    body(c, () => { c.beginPath(); c.moveTo(-90, -20); c.quadraticCurveTo(0, 12, 90, -20); c.lineTo(85, 6); c.quadraticCurveTo(0, 36, -85, 6); c.closePath(); }, lg(c, -90, 0, 90, 0, '#e9a656', '#ffd994', '#dc9244'), 5.4);
  }
  function stand(c, front) { // a golden ring on two legs
    if (!front) { c.fillStyle = 'rgba(120,50,100,.16)'; c.beginPath(); c.ellipse(0, 249, 118, 17, 0, 0, TAU); c.fill(); body(c, () => { c.beginPath(); c.ellipse(0, 238, 100, 16, 0, 0, TAU); }, lg(c, -100, 0, 100, 0, '#ffb3d6', '#fff0f8', '#ff8fc4'), 5); }
    c.lineCap = 'round'; const leg = (w, k) => { c.lineWidth = w; c.strokeStyle = k; for (const s of front ? [] : [-1, 1]) { c.beginPath(); c.moveTo(s * 58, 98); c.bezierCurveTo(s * 66, 160, s * 40, 200, s * 74, 236); c.stroke(); } c.beginPath(); c.ellipse(0, 98, 58, 13, 0, front ? 0 : Math.PI, front ? Math.PI : TAU); c.stroke(); }; leg(17, LN); leg(9, '#ffc94f'); leg(3, '#fff0b8');
  }

  // ---------- toppings ----------
  const BEHIND = { wafer: 1, brella: 1 }; // stuck into the ball from behind
  const bottle = (cols) => (c) => { // a squeeze bottle; the nozzle is at (0, −52)
    body(c, () => { c.beginPath(); c.moveTo(-4, -52); c.lineTo(4, -52); c.lineTo(13, -20); c.lineTo(-13, -20); c.closePath(); }, '#fff', 4); body(c, () => rr(c, -20, -23, 40, 10, 4), css(light(cols[0], 0.35)), 4);
    body(c, () => rr(c, -25, -14, 50, 62, 13), lg(c, -25, 0, 25, 0, css(light(cols[0], 0.12)), css(light(cols[0], 0.42)), cols[0]), 4.4); body(c, () => rr(c, -17, 0, 34, 32, 9), '#fff', 3);
  };
  const TOP = {
    choc: { n: 'صلصة الشوكولاتة!', sauce: ['#74401f', '#3d1d0b'], draw(c) { bottle(this.sauce)(c); c.save(); c.translate(0, 16); c.scale(0.3, 0.3); fruit(c, FL[1], 92); c.restore(); } },
    pink: { n: 'صلصة الفراولة!', sauce: ['#ff3f78', '#ad0f3e'], draw(c) { bottle(this.sauce)(c); c.save(); c.translate(0, 16); c.scale(0.3, 0.3); fruit(c, FL[0], 92); c.restore(); } },
    spr: { n: 'حبيبات ملوّنة!', draw(c) { body(c, () => rr(c, -27, -28, 54, 76, 14), 'rgba(240,248,255,.95)', 4.4); c.save(); rr(c, -24, -8, 48, 53, 11); c.clip(); for (let i = 0; i < 46; i++) { c.save(); c.translate(lerp(-24, 24, P.rnd(i)), lerp(-8, 46, P.rnd(i + 60))); c.rotate(P.rnd(i + 90) * 3); c.fillStyle = G.RAINBOW[i % 6]; rr(c, -6, -2.2, 12, 4.4, 2.2); c.fill(); c.restore(); } c.restore(); body(c, () => { c.beginPath(); c.moveTo(-30, -26); c.quadraticCurveTo(-26, -52, 0, -52); c.quadraticCurveTo(26, -52, 30, -26); c.closePath(); }, lg(c, -30, 0, 30, 0, '#ff8cc4', '#ffd0e7', '#ff7ab9'), 4.4); c.fillStyle = LN; for (const [x, y] of [[-10, -42], [0, -45], [10, -42], [-5, -36], [6, -36]]) { c.beginPath(); c.arc(x, y, 2.3, 0, TAU); c.fill(); } } },
    cherry: { n: 'كرزة!', item: 1 }, berry: { n: 'حبة فراولة!', item: 1 }, wafer: { n: 'بسكويت!', item: 1 }, heart: { n: 'قلب!', item: 1 }, star: { n: 'نجمة!', item: 1 }, brella: { n: 'مظلّة صغيرة!', item: 1 },
  };
  const iconItem = (c, k) => { c.save(); const z = { cherry: [0.95, 42], berry: [1.15, 18], wafer: [0.54, 27], heart: [1, 4], star: [1.05, 2], brella: [0.6, 30] }[k]; c.translate(0, z[1]); if (k === 'wafer') c.rotate(0.35); c.scale(z[0], z[0]); SWEET[k](c); c.restore(); };

  // ---------- an ice cream: sc = balls from the bottom up, sauce on the top one, things stuck on ----------
  const NC = 23; // the sauce is kept as 23 columns that run down the ball
  const fresh = () => ({ sc: [], sw: 0, sv: 0, L: new Float32Array(NC), sauce: null, spr: [], items: [], bite: 1 });
  function seats(I) { // centre of every ball, in units from the rim
    let y = -34, x = 0; return I.sc.map((q, i) => { const s = 1 - q.sq * 0.32; if (i) y -= 109 * s; x = q.off + I.sw * Math.pow(i + 1, 1.35) * 9; return { x, y, a: q.r + I.sw * 0.05 * (i + 1), sx: 1 + q.sq * 0.24, sy: s }; });
  }
  function drawIce(c, I, o = {}) {
    if (!o.bare) cone(c); const at = seats(I), n = I.sc.length;
    I.sc.forEach((q, i) => {
      const p = at[i], top = i === n - 1, k = top ? I.bite : 1; c.save(); c.translate(p.x, p.y + 70 * (1 - k)); c.rotate(p.a); c.scale(p.sx * k, p.sy * k);
      if (!o.plain) for (const t of I.items) if (t.i === i && BEHIND[t.k]) { c.save(); c.translate(t.u * 100, t.v * 100); c.rotate(t.r); SWEET[t.k](c); c.restore(); }
      if (i) { c.fillStyle = 'rgba(90,30,70,.2)'; c.beginPath(); c.ellipse(0, 72, 92, 20, 0, 0, TAU); c.fill(); }
      drawBall(c, FL[q.f]); if (o.plain) { c.restore(); return; }
      if (top && I.sauce) sauce(c, I);
      for (const t of I.spr) if (t.i === i) { c.save(); c.translate(t.u * 100, t.v * 100); c.rotate(t.r); c.fillStyle = 'rgba(70,20,60,.28)'; rr(c, -8, -1.4, 17, 6.4, 3.2); c.fill(); c.fillStyle = t.c; rr(c, -8.5, -3.2, 17, 6.4, 3.2); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; rr(c, -6, -2.4, 9, 2, 1); c.fill(); c.restore(); }
      for (const t of I.items) if (t.i === i && !BEHIND[t.k]) { c.save(); c.translate(t.u * 100, t.v * 100); c.rotate(t.r); const z = 1 + 0.4 * Math.max(0, t.pop); c.scale(z, z); SWEET[t.k](c); c.restore(); }
      c.restore();
    });
  }
  const colU = (j) => lerp(-0.93, 0.93, j / (NC - 1)), colY = (u) => -Math.sqrt(Math.max(0, 1 - u * u * 0.98)) * 99;
  function sauce(c, I) { // round-ended drops side by side melt into one glossy cap
    c.lineCap = c.lineJoin = 'round'; const w = 13; for (const [e, col] of [[8, I.sauce[1]], [0, I.sauce[0]]]) { c.strokeStyle = col; for (let j = 0; j < NC; j++) { const l = I.L[j]; if (l < 2) continue; const u = colU(j), y = colY(u); c.lineWidth = w + e; c.beginPath(); c.moveTo(u * 100, y + 2); c.lineTo(u * 100, y + l); c.stroke(); if (j && I.L[j - 1] >= 2) { const v = colU(j - 1), m = Math.min(l, I.L[j - 1]) * 0.8; c.beginPath(); c.moveTo(v * 100, colY(v) + m * 0.5); c.lineTo(u * 100, y + m * 0.5); c.stroke(); } } }
    c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 4.4; for (let j = 2; j < NC; j += 4) { const l = I.L[j]; if (l < 26) continue; const u = colU(j), y = colY(u); c.beginPath(); c.moveTo(u * 100 - 3, y + l * 0.45); c.lineTo(u * 100 - 3, y + l * 0.86); c.stroke(); }
    if (I.L[8] > 12) { c.lineWidth = 6; c.beginPath(); c.arc(0, 0, 84, -2.3, -1.85); c.stroke(); }
  }

  // ---------- a tub of ice cream seen from the front, painted once per size ----------
  function tub(f, w, h, dpr) {
    const cv = el('canvas'); cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr); const c = cv.getContext('2d'), R = (i) => P.rnd(i * 3 + f.k.charCodeAt(1)); c.scale(dpr, dpr); const r = Math.min(w, h) * 0.17, e = Math.min(w, h) * 0.05;
    rr(c, 2, 2, w - 4, h - 5, r); c.fillStyle = lg(c, 0, 0, 0, h, '#ffffff', '#c3cee8'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#8f9cc4'; c.stroke(); rr(c, e, e, w - e * 2, h - e * 2 - 2, r * 0.8); c.save(); c.clip(); c.fillStyle = lg(c, 0, 0, 0, h, css(dark(f.b, 0.22)), f.b); c.fillRect(0, 0, w, h);
    const rows = clamp(Math.round(h / (w * 0.21)), 3, 7); for (let j = 0; j < rows; j++) { // rows of waves
      const y = h * (0.05 + (j * 0.86) / (rows - 1)), n = 4, st = w / n, hh = (h * 3.4) / rows, o = (j % 2) * st * 0.5; c.beginPath(); c.moveTo(-st, h); c.lineTo(-st, y + hh * 0.1); for (let i = -1; i <= n; i++) { const x = i * st + o - st * 0.5, k = hh * (0.14 + 0.07 * R(i + j * 7 + 3)); c.bezierCurveTo(x + st * 0.12, y - k, x + st * 0.62, y - k * 1.15, x + st, y + hh * 0.05 * R(i + j)); } c.lineTo(w + st, h); c.closePath(); c.fillStyle = lg(c, 0, y - hh * 0.18, 0, y + hh * 0.28, css(light(f.a, 0.45)), f.a, f.b); c.fill(); c.lineWidth = Math.max(1.5, e * 0.4); c.strokeStyle = css(f.d, 0.34); c.stroke();
    }
    for (let i = 0; i < 26; i++) { c.fillStyle = f.bit[i % 4 === 3 ? 1 : 0]; c.globalAlpha = 0.75; c.beginPath(); c.ellipse(w * R(i + 50), h * R(i + 90), e * 0.42, e * 0.26, R(i) * 3, 0, TAU); c.fill(); } c.globalAlpha = 1; c.restore();
    const z = Math.min(h * 0.5, w * 0.4); rr(c, w / 2 - z * 0.6, h - z * 0.98, z * 1.2, z * 0.92, z * 0.26); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#ff9ccb'; c.stroke(); c.save(); c.translate(w / 2, h - z * 0.52); fruit(c, f, z * 0.78); c.restore();
    return cv;
  }

  App.register({
    id: 'icecream',
    name: 'محل الآيس كريم',
    emoji: '🍦',
    colors: ['#ffe3c2', '#ffb27d', '#dd7440'],
    bg: '#fff0f6',
    cat: 'girls',
    rank: 10,
    start(g) {
      const puffs = new G.Puffs(300);
      let day = 0, Q = [], n = 0, cust = null, I = fresh(), phase = 'wait', still = 0, held = null, sc = null, queued = -1, tops = [], bub = 0, tPh = 0, tSnd = 0, give = 0, bites = 0, tBite = 0, group = false, rain = [], tubs = [], cells = [], lastFl = [], decorated = 0;
      const S = G.stage(g, { back, layout, tick, draw, down, up });
      const serveB = G.button(g, { k: 'serve', draw: G.TOOL.next }, () => serve(), 'gl-cam hint'); g.root.append(serveB); serveB.hidden = true;
      const N = () => (cust && cust.want ? cust.want.length : 4), need = () => (cust && cust.want ? cust.want[I.sc.length] : null);

      // ---------- layout ----------
      function layout(S) {
        const { W, H, top, bot } = S, m = S.min, L = S.ins.left, X = W - S.ins.right; let gr;
        if (S.land) { S.wx = lerp(L, X, 0.64); S.gy = top + (H - top) * 0.56; gr = [L + m * 0.02, S.gy + m * 0.045, S.wx - L - m * 0.045, H - bot - S.gy - m * 0.04]; S.cx = lerp(S.wx, X, 0.53); S.base = H - bot - m * 0.012; S.colW = X - S.wx; } else { S.wx = W; S.gy = top + (H - top) * 0.595; gr = [m * 0.025, S.gy + m * 0.065, W - m * 0.05, H - bot - S.gy - m * 0.06]; S.cx = W * 0.72; S.base = S.gy + m * 0.03; S.colW = W * 0.52; }
        const k = Math.max(2, N()); S.R = Math.min((S.base - top - 4) / (2.4 + 0.34 + 1.09 * (k - 1) + 1.42), S.colW / 2.75); S.rim = S.base - 2.4 * S.R;
        S.s = S.land ? Math.min((S.gy - top) / 330, ((S.wx - L) * 0.46) / 262) : Math.min(((S.gy - top) * 0.6) / 300, (W * 0.47) / 236); S.tx = S.land ? L + Math.max(146 * S.s, (S.wx - L) * 0.25) : Math.max(120 * S.s, W * 0.25); S.ty = S.gy - 166 * S.s;
        if (S.land) { S.bz = Math.min(S.wx - S.tx - 134 * S.s - m * 0.03, (S.gy - top) * 0.92); S.bx = S.tx + 128 * S.s + S.bz / 2; S.by = top + (S.gy - top) * 0.47; } else { S.bz = Math.min(W * 0.46, S.ty - 176 * S.s - top + 20 * S.s); S.bx = Math.max(S.bz / 2 + 8, S.tx - 10); S.by = top + S.bz / 2 + 4; }
        const [x, y, w, h] = gr, gap = m * 0.018, cw = (w - gap * 2) / 3, ch = (h - gap) / 2; S.gr = gr; cells = [0, 1, 2, 3, 4, 5].map((i) => ({ x: x + (i % 3) * (cw + gap) + cw / 2, y: y + (i > 2 ? ch + gap : 0) + ch / 2, w: cw, h: ch }));
        tubs = FL.map((f) => tub(f, cw, ch, S.dpr)); tops.forEach((t, i) => { t.hx = cells[i].x; t.hy = cells[i].y; t.z = Math.min(cw, ch) * 0.98; if (t !== held) { t.x = t.hx; t.y = t.hy; } });
        const b = clamp(m * 0.13, 52, 104); S.sb = b; serveB.style.cssText = `--gs:${b}px;left:${S.land ? Math.max(S.wx + 14, S.cx - 1.05 * S.R - b - 10) : S.cx - Math.max(1.12 * S.R + b, 0.3 * W)}px;top:${S.base - b - m * (S.land ? 0.03 : 0.012)}px`; if (!serveB.hidden) serveB.redraw(b);
        if (cust && phase !== 'enter') cust.x = S.tx;
      }
      function park(c, W, y0, y1, m) { // the garden outside
        P.sky(c, W, y1, '#7fd0ff', '#cdefff', '#fff4fa'); c.save(); const q = c.createRadialGradient(W * 0.84, y0 + m * 0.12, 0, W * 0.84, y0 + m * 0.12, m * 0.26); q.addColorStop(0, 'rgba(255,248,190,1)'); q.addColorStop(0.3, 'rgba(255,240,150,.8)'); q.addColorStop(1, 'rgba(255,240,150,0)'); c.fillStyle = q; c.fillRect(0, 0, W, y1); c.restore();
        P.cloud(c, W * 0.14, y0 + m * 0.1, m * 0.05, '#fff'); P.cloud(c, W * 0.6, y0 + m * 0.07, m * 0.042, '#fff'); P.cloud(c, W * 0.9, y0 + m * 0.22, m * 0.036, '#fff');
        for (const [x, r, k] of [[0.05, 0.2, '#8fd88a'], [0.3, 0.14, '#a5e39b'], [0.55, 0.19, '#8fd88a'], [0.78, 0.14, '#a5e39b'], [0.98, 0.2, '#8fd88a']]) { c.fillStyle = '#b98a5c'; c.fillRect(W * x - m * 0.014, y1 - m * 0.2, m * 0.028, m * 0.2); c.fillStyle = k; c.beginPath(); c.arc(W * x, y1 - m * 0.24, m * r * 0.72, 0, TAU); c.arc(W * x - m * r * 0.5, y1 - m * 0.17, m * r * 0.48, 0, TAU); c.arc(W * x + m * r * 0.5, y1 - m * 0.17, m * r * 0.48, 0, TAU); c.fill(); }
        c.fillStyle = lg(c, 0, y1 - m * 0.12, 0, y1, '#b8ecaa', '#84d27c'); c.fillRect(0, y1 - m * 0.11, W, m * 0.14); for (let i = 0; i < 22; i++) Doll.util.flower(c, W * P.rnd(i), lerp(y1 - m * 0.1, y1, P.rnd(i + 30)), m * (0.011 + 0.008 * P.rnd(i + 60)), ['#ff8fc4', '#fff', '#ffd257', '#b79cff'][i % 4], i % 4 === 2 ? '#ff9d3c' : '#ffe27a', 5, i);
      }
      function counter(c, x0, x1, y, S) {
        const m = S.min, h = m * 0.03; c.fillStyle = lg(c, 0, y, 0, S.H, '#ffc4de', '#ff9dc9'); c.fillRect(x0, y, x1 - x0, S.H - y); c.fillStyle = 'rgba(255,255,255,.2)'; const w = m * 0.09; for (let x = x0 - w; x < x1; x += w * 2) { c.fillRect(Math.max(x0, x), y, Math.min(w, x1 - x), S.H); }
        c.fillStyle = 'rgba(150,40,110,.2)'; c.fillRect(x0, y + h * 0.5, x1 - x0, h * 0.8); c.fillStyle = lg(c, 0, y - h * 0.6, 0, y + h * 0.6, '#fff', '#ffe3f0'); rr(c, x0 - 8, y - h * 0.6, x1 - x0 + 16, h * 1.2, h * 0.4); c.fill(); c.lineWidth = 3; c.strokeStyle = '#e874ab'; c.stroke();
      }
      function back(c, S) {
        const { W, H, gy, wx } = S, m = S.min; if (group) { park(c, W, S.top, S.g2, m); counter(c, 0, W, S.g2, S); awning(c, S, W); return; }
        park(c, S.land ? wx : W, S.top, gy + 6, m); counter(c, 0, S.land ? wx : W, gy, S); const [x, y, w, h] = S.gr, e = m * 0.012; rr(c, x - e, y - e, w + e * 2, h + e * 2, m * 0.035); c.fillStyle = lg(c, 0, y, 0, y + h, '#dfe7f8', '#f8faff'); c.fill(); c.lineWidth = 3; c.strokeStyle = '#b3bfdf'; c.stroke();
        if (S.land) { // the kitchen wall behind the cone
          c.fillStyle = lg(c, 0, 0, 0, H, '#e2fbf4', '#c4f0e6'); c.fillRect(wx, 0, W - wx, H); const z = m * 0.1; c.fillStyle = 'rgba(255,255,255,.75)'; for (let j = 0; j * z < H; j++) for (let i = 0; i * z < W - wx + z; i++) { heart(c, wx + (i + (j % 2 ? 0.75 : 0.25)) * z, (j + 0.5) * z, z * 0.12); c.fill(); }
          const q = c.createRadialGradient(S.cx, S.rim - S.R, 0, S.cx, S.rim - S.R, S.R * 4.2); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(wx, 0, W - wx, H); counter(c, wx, W, S.base - 0.02 * S.R, S);
          const pw = m * 0.036; c.fillStyle = '#fff'; c.fillRect(wx - pw / 2, 0, pw, H); c.save(); c.beginPath(); c.rect(wx - pw / 2, 0, pw, H); c.clip(); c.fillStyle = '#ff8fc0'; for (let yy = -pw; yy < H + pw; yy += pw * 2) { c.beginPath(); c.moveTo(wx - pw, yy + pw); c.lineTo(wx + pw, yy - pw * 0.4); c.lineTo(wx + pw, yy + pw * 0.6); c.lineTo(wx - pw, yy + pw * 2); c.fill(); } c.restore(); c.lineWidth = 3; c.strokeStyle = '#e874ab'; c.strokeRect(wx - pw / 2, -5, pw, H + 10);
        }
        awning(c, S, W);
      }
      function awning(c, S, W) { const m = S.min, k = Math.max(7, Math.round(W / (m * 0.13))), w = W / k, y = S.top * 0.62; c.fillStyle = 'rgba(110,30,90,.14)'; c.fillRect(0, y, W, w * 0.5); for (let i = 0; i < k; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff86ba'; c.beginPath(); c.moveTo(i * w, -4); c.lineTo((i + 1) * w, -4); c.lineTo((i + 1) * w, y); c.arc((i + 0.5) * w, y, w / 2, 0, Math.PI); c.closePath(); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#e874ab'; c.stroke(); } c.fillStyle = lg(c, 0, 0, 0, y, 'rgba(255,255,255,.35)', 'rgba(255,255,255,0)'); c.fillRect(0, 0, W, y); }

      // ---------- the day ----------
      function begin() {
        const lens = day ? [2, 3, 4] : [1, 2, 3]; let bag = []; const take = () => { if (!bag.length) bag = shuffle([0, 1, 2, 3, 4, 5]); return bag.pop(); };
        Q = shuffle([...GUESTS]).slice(0, 4).map((o, i) => ({ o, i, x: -400, y: 0, tilt: 0, lx: 0, ly: 0, mouth: 0, mouthTo: 0, happy: 0, hop: 0, hopV: 0, no: 0, want: i < 3 ? Array.from({ length: lens[i] }, take) : null, ice: null })); day++; n = 0; group = false; cust = null; phase = 'wait'; g.root.classList.remove('gl-off'); g.progress(0, 4);
        G.phrase(G.TUNES.sugar[0], 0.22, 0.12); g.say('أهلاً بكِ في محل الآيس كريم!'); come();
      }
      function come() { cust = Q[n]; I = fresh(); phase = 'enter'; held = sc = null; queued = -1; tops = []; tPh = 0; bub = 0; decorated = 0; give = 0; serveB.hidden = true; S.size(); cust.x = -130 * S.s; g.timeout(ask, n ? 1500 : 2700); }
      function ask() { cust.x = S.tx; phase = 'scoop'; still = 0; cust.hopV = 340; Sound.pop(); g.say(line(true)); poke(); }
      function line(all) { if (!cust.want) return 'فاجئيني! اختاري ما تحبين!'; return all ? cust.want.map((f, i) => (i ? FL[f].then : FL[f].ask)).join(' ') : FL[need()] ? FL[need()].ask : ''; }
      const poke = g.idle(9000, () => {
        if (S.ptr.size || sc) return; if (phase === 'scoop') { g.say(line()); g.timeout(() => { if (phase === 'scoop' && !sc && still > 8) g.say('اضغطي على العلبة لتأخذي كرة!'); }, 2600); } else if (phase === 'top') g.say(decorated ? 'اضغطي على السهم لتقدّميها!' : 'زيّنيها كما تحبين!');
      });
      function wrong(i) { if (cust.no > 0) return; cust.no = 0.8; cells[i].wb = 1; Sound.oops(); still = 0; g.say('لا! ' + line()); }
      function scoop(i, p) {
        const w = need(); if (w != null && w !== i) { wrong(i); return; } if (w == null && I.sc.length >= N()) return;
        const q = cells[i]; sc = { i, f: FL[i], id: p ? p.id : null, k: 0, x: p ? p.x : q.x, y: p ? p.y : q.y, m: 'in', t: 0, trail: [], w: 0 }; still = 0; g.say(FL[i].n); Sound.noise({ dur: 0.12, vol: 0.2, freq: 700, q: 1.2 });
      }
      const seat = () => { const at = seats(I), l = at[at.length - 1], i = I.sc.length; return { x: S.cx + (l ? l.x : 0) * S.R / 100, y: S.rim + (i ? l.y - 109 : -34) * S.R / 100 }; }; // where the next ball belongs
      function land() {
        const q = { f: sc.i, off: rand(-7, 7), sq: 0, v: 7, r: rand(-0.09, 0.09) }; I.sc.forEach((a) => { a.v += 3; }); I.sc.push(q); I.sv += rand(1.2, 2.2) * pick([-1, 1]); const k = I.sc.length, T = seats(I)[k - 1], x = S.cx + (T.x * S.R) / 100, y = S.rim + (T.y * S.R) / 100;
        Sound.tone({ freq: 340, slide: 120, dur: 0.2, vol: 0.4 }); Sound.noise({ dur: 0.14, vol: 0.25, freq: 500, q: 0.8 }); G.chime([72, 76, 79, 84][k - 1], 0.18, 0.1); g.say(COUNT[k]); for (let i = 0; i < 9; i++) puffs.add({ x: x + rand(-1, 1) * S.R, y: y + S.R * 0.7, vx: rand(-150, 150), vy: rand(-170, -20), g: 620, r: rand(2.5, 6) * S.R / 70, col: pick([sc.f.a, sc.f.b]), al: 1, life: 0.6 });
        sc = null; still = 0; cust.happy = 0.6; if (k >= N()) { phase = 'wait'; queued = -1; g.timeout(decorate, 1250); } else if (queued >= 0) { const c = queued; queued = -1; scoop(c); } if (!cust.want && k >= 1 && k < 4) { serveB.hidden = false; serveB.redraw(S.sb); } poke();
      }
      function decorate() {
        if (phase === 'top' || !I.sc.length) return; phase = 'top'; tPh = 0; still = 0; decorated = 0; queued = -1; serveB.hidden = true; const s = shuffle(['choc', 'pink']); tops = [s[0], 'spr', ...shuffle(['cherry', 'berry', 'wafer', 'heart', 'star', 'brella']).slice(0, 4)].map((k) => ({ k, ...TOP[k], x: 0, y: 0, rot: 0, w: 0 }));
        S.size(); Sound.sparkle(); g.say('والآن زيّنيها كما تحبين!'); poke();
      }
      function deco() { still = 0; if (decorated++) return; g.timeout(() => { if (phase === 'top') { serveB.hidden = false; serveB.redraw(S.sb); } }, 900); }
      function serve() {
        if (phase === 'scoop' && !cust.want && I.sc.length && !sc) { phase = 'wait'; decorate(); return; } if (phase !== 'top' || held) return;
        phase = 'give'; give = 0; serveB.hidden = true; cust.ice = { ...I, sc: I.sc.map((q) => ({ ...q, sq: 0, v: 0 })), items: [...I.items], spr: [...I.spr], L: I.L.slice(), sw: 0, sv: 0 }; cust.hopV = 420; cust.happy = 0.8; Sound.whoosh(); g.say('تفضّل!'); rain = []; tops = [];
      }
      function finish() {
        phase = 'thanks'; cust.happy = 2; cust.hopV = 460; cust.mouthTo = 0; Sound.good(); g.say('شكراً لكِ! لذيذ جداً!'); for (let i = 0; i < 9; i++) puffs.add({ kind: 'heart', x: S.tx + rand(-90, 90) * S.s, y: S.ty - rand(20, 100) * S.s, vx: rand(-40, 40), vy: rand(-170, -80), r: rand(10, 19) * S.s, col: pick(['#ff5f9e', '#ff9ccb', '#ffb347']), al: 1, life: 1.4 }); n++; g.progress(n, 4); FX.sparkle(S.tx, S.ty - 60 * S.s);
        g.timeout(() => { phase = 'leave'; if (n >= 4) g.timeout(finale, 900); else g.timeout(come, 1000); }, 2300);
      }
      function finale() {
        phase = 'group'; G.curtain(g, () => { group = true; g.root.classList.add('gl-off'); Q.forEach((q) => { q.happy = 99; }); S.g2 = S.H * (S.land ? 0.8 : 0.84); S.size(); }, () => { g.say('كل الأصدقاء سعداء!'); G.applause(2, 0.1); FX.confetti(70); Q.forEach((q, i) => { g.timeout(() => { q.hopV = 420; }, i * 170); g.timeout(() => { q.hopV = 420; }, 900 + i * 170); }); g.timeout(() => { const w = Math.min(S.W, (S.H - S.top * 0.6) * 1.7), y = S.top * 0.6; G.photo(g, S, { rect: { x: (S.W - w) / 2, y, w, h: Math.min(S.H - y, S.g2 - y + S.min * 0.09) }, text: 'أحلى محل آيس كريم!', then: () => G.curtain(g, begin) }); }, 2300); });
      }

      // ---------- fingers ----------
      const cellAt = (p) => cells.findIndex((q) => Math.abs(p.x - q.x) < q.w * 0.52 && Math.abs(p.y - q.y) < q.h * 0.53);
      function topBall() { const at = seats(I), T = at[at.length - 1]; return { x: S.cx + (T.x * S.R) / 100, y: S.rim + (T.y * S.R) / 100 }; }
      function down(p) {
        if (!cust) return; poke(); const i = cellAt(p);
        if (phase === 'scoop' && i >= 0) { if (sc) { if (sc.m !== 'in' || sc.id == null) queued = i; } else scoop(i, p); return; }
        if (phase === 'top' && i >= 0 && !held) { const t = tops[i]; held = t; t.id = p.id; t.auto = 0; t.w = 0.5; t.used = 0; still = 0; Sound.pick(); g.say(t.n); return; }
        if (phase !== 'group' && Math.hypot(p.x - cust.x, p.y - S.ty) < 125 * S.s) { cust.happy = 0.9; cust.hopV = 340; Sound.pop(); if (phase === 'scoop') g.say(line(true)); return; }
        if (I.sc.length && Math.abs(p.x - S.cx) < S.R * 1.3 && p.y > S.rim - S.R * 5 && p.y < S.base) { I.sv += (p.x < S.cx ? 1 : -1) * 3.4; I.sc.forEach((q) => { q.v += 2.4; }); Sound.tone({ freq: 260, slide: 420, dur: 0.14, vol: 0.16 }); }
      }
      function up(p) {
        poke(); if (sc && sc.id === p.id) { sc.id = null; if (sc.m === 'carry') { sc.m = 'go'; sc.t = 0; sc.x0 = sc.x; sc.y0 = sc.y; } return; }
        const t = held; if (!t || t.id !== p.id) return; t.id = null; const tap = p.t < 0.5 && Math.hypot(p.x - p.x0, p.y - p.y0) < 18;
        if (t.item) { const T = topBall(); if (tap) { t.auto = 1; t.t = 0; t.x0 = t.x; t.y0 = t.y; const k = I.items.length, [u, v] = BEHIND[t.k] ? [[0.42, -0.62], [-0.42, -0.62], [0.1, -0.8]][k % 3] : [[0, -0.98], [-0.52, -0.74], [0.55, -0.72], [-0.1, -0.5], [0.34, -0.3], [-0.48, -0.2]][k % 6]; t.to = { i: I.sc.length - 1, u, v }; } else { const q = spotOn(p.x, p.y - t.z * 0.2, 1.25); held = null; if (q) stick(t, q); else if (Math.hypot(p.x - T.x, p.y - T.y) < S.R * 2.2) stick(t, { i: I.sc.length - 1, u: clamp((p.x - T.x) / S.R, -0.6, 0.6), v: -0.8 }); else Sound.drop(); } return; }
        if (tap || !t.used) t.auto = 1.7; else held = null;
      }
      function spotOn(x, y, k) { // the ball under a point: { i, u, v }
        const at = seats(I); let best = null, d0 = k; at.forEach((a, i) => { const u = (x - S.cx) / S.R - a.x / 100, v = (y - S.rim) / S.R - a.y / 100, d = Math.hypot(u, v); if (d < d0) { d0 = d; best = { i, u, v }; } }); if (best) { const l = Math.hypot(best.u, best.v), m = 0.98; if (l > m) { best.u *= m / l; best.v *= m / l; } } return best;
      }
      function stick(t, q) {
        if (BEHIND[t.k] && q.v > -0.3) q.v = -0.55; I.items.push({ k: t.k, ...q, r: BEHIND[t.k] ? q.u * 0.75 : rand(-0.2, 0.2) + q.u * 0.4, pop: 1 }); if (I.items.length > 12) I.items.shift(); const at = seats(I)[q.i]; FX.sparkle(S.cx + ((at.x + q.u * 100) * S.R) / 100, S.rim + ((at.y + q.v * 100) * S.R) / 100); Sound.tone({ freq: 520, slide: 280, dur: 0.12, vol: 0.24 }); G.chime(pick([79, 81, 84, 86]), 0.16, 0.05); I.sc[q.i].v += 2.6; deco();
      }

      // ---------- every frame ----------
      function tick(dt) {
        still += dt; tPh += dt; puffs.step(dt); const s = S.s, k7 = 1 - Math.exp(-dt * 7);
        for (const q of group ? Q : cust ? [cust] : []) {
          if (q.hop > 0 || q.hopV > 0) { q.hopV -= 1900 * dt; q.hop = Math.max(0, q.hop + q.hopV * dt); if (!q.hop) q.hopV = 0; } q.happy = Math.max(0, q.happy - dt); q.no = Math.max(0, q.no - dt); q.tilt = q.no > 0 ? Math.sin(q.no * 24) * 0.12 : lerp(q.tilt, 0, dt * 6);
          q.mouth = lerp(q.mouth, q.happy > 0 && q.mouthTo < 0.3 ? 0.8 : q.mouthTo, 1 - Math.exp(-dt * 18)); const p = S.ptr.values().next().value, L = held || sc || p; q.lx = lerp(q.lx, q.no > 0 ? Math.sin(q.no * 24) : L ? clamp((L.x - q.x) / 300, -1, 1) : 0.25, k7); q.ly = lerp(q.ly, L ? clamp((L.y - S.ty) / 300, -1, 1) : 0, k7);
        }
        if (cust && (phase === 'enter' || phase === 'leave')) { const to = phase === 'enter' ? S.tx : (S.land ? S.wx : S.W) + 160 * s, d = to - cust.x, v = (phase === 'enter' ? 430 : 520) * s * dt * 1.35; if (Math.abs(d) > v) { cust.x += Math.sign(d) * v; if (cust.hop <= 0) { cust.hopV = 250; if (cust.x > 0 && cust.x < S.wx) Sound.tone({ freq: 190, slide: 130, dur: 0.07, vol: 0.09 }); } } else cust.x = to; }
        bub = lerp(bub, phase === 'scoop' || (phase === 'wait' && I.sc.length) ? 1 : 0, 1 - Math.exp(-dt * 10)); cells.forEach((q) => { q.wb = Math.max(0, (q.wb || 0) - dt * 2); });
        // the tower is soft: it sways and every ball bounces
        I.sv += (-I.sw * 95 - I.sv * 5.2) * dt; I.sw = clamp(I.sw + I.sv * dt, -0.5, 0.5); for (const q of I.sc) { q.v += (-q.sq * 330 - q.v * 12) * dt; q.sq = clamp(q.sq + q.v * dt, -0.6, 0.9); } for (const t of I.items) t.pop = Math.max(0, t.pop - dt * 5);
        if (sc) stepScoop(dt); if (phase === 'top') tops.forEach((t) => stepTop(t, dt)); stepRain(dt);
        if (phase === 'give') { give = Math.min(1, give + dt / 0.85); I.sv += Math.sin(S.t * 15) * dt * 16; if (give >= 1) { phase = 'eat'; bites = 0; tBite = 0.35; I.bite = 1; Sound.drop(); } }
        if (phase === 'eat') { tBite -= dt; cust.mouthTo = tBite < 0.2 ? 0.95 : 0.15; if (tBite <= 0) bite(); }
      }
      function bite() {
        const x = S.tx + 16 * S.s, y = S.ty + 56 * S.s; tBite = 0.44; if (I.sc.length) { const f = FL[I.sc[I.sc.length - 1].f]; Sound.noise({ dur: 0.24, vol: 0.2, freq: 480, sweep: 1500, q: 2.6 }); Sound.tone({ freq: 300, slide: 560, dur: 0.16, vol: 0.1 }); for (let i = 0; i < 6; i++) puffs.add({ x, y, vx: rand(-110, 110), vy: rand(-130, 0), g: 700, r: rand(2.5, 5) * S.s, col: pick([f.a, f.b]), al: 1, life: 0.6 }); if (I.bite > 0.7) I.bite = 0.62; else { I.sc.pop(); I.bite = 1; I.sauce = null; const t = I.sc.length; I.items = I.items.filter((q) => q.i < t); I.spr = I.spr.filter((q) => q.i < t); } if (!I.sc.length) { tBite = 0.5; bites = 0; } return; }
        Sound.noise({ dur: 0.1, vol: 0.4, freq: 1500, q: 0.8 }); Sound.noise({ dur: 0.08, vol: 0.3, freq: 2300, q: 0.8, delay: 0.09 }); for (let i = 0; i < 8; i++) puffs.add({ x, y, vx: rand(-130, 130), vy: rand(-160, 0), g: 800, r: rand(2.5, 5) * S.s, col: pick(['#ffd994', '#e09a4c']), al: 1, life: 0.6 }); if (++bites >= 3) { phase = 'full'; cust.mouthTo = 0; g.timeout(finish, 350); }
      }
      function stepScoop(dt) {
        const q = cells[sc.i], p = sc.id != null ? S.ptr.get(sc.id) : null, R = S.R; sc.t += dt; const ox = sc.x, oy = sc.y;
        if (sc.m === 'in') {
          let mv; if (p) { const e = 1 - Math.exp(-dt * 26); sc.x = lerp(sc.x, p.x, e); sc.y = lerp(sc.y, p.y, e); mv = Math.hypot(sc.x - ox, sc.y - oy); sc.k += mv / (q.w * 1.5) + dt * 0.62; } else { const a = sc.t * 9; sc.x = lerp(sc.x, q.x + Math.sin(a) * q.w * 0.26, dt * 14); sc.y = lerp(sc.y, q.y + Math.cos(a) * q.h * 0.17, dt * 14); mv = 5; sc.k += dt / 0.62; }
          if (mv > 1.2) { sc.trail.push([sc.x, sc.y]); if (sc.trail.length > 26) sc.trail.shift(); if (S.t - tSnd > 0.09) { tSnd = S.t; Sound.noise({ dur: 0.11, vol: 0.13, freq: lerp(420, 1000, clamp(sc.k, 0, 1)), q: 1.4 }); } }
          if (sc.k >= 1 && !sc.full) { sc.full = true; Sound.tone({ freq: 700, slide: 1100, dur: 0.1, vol: 0.16 }); } sc.k = Math.min(1, sc.k); const out = p && (Math.abs(p.x - q.x) > q.w * 0.56 || Math.abs(p.y - q.y) > q.h * 0.62); if (p ? out && sc.k > 0.4 : sc.k >= 1) { sc.k = 1; if (p) sc.m = 'carry'; else { sc.m = 'go'; sc.t = 0; sc.x0 = sc.x; sc.y0 = sc.y; } }
        } else if (sc.m === 'carry' && p) { const e = 1 - Math.exp(-dt * 22); sc.x = lerp(sc.x, p.x, e); sc.y = lerp(sc.y, p.y - R * 0.5, e); const T = seat(); if (Math.hypot(sc.x - T.x, sc.y - T.y) < R * 0.75) { sc.m = 'go'; sc.t = 0.2; sc.x0 = sc.x; sc.y0 = sc.y; } } else if (sc.m === 'carry') { sc.m = 'go'; sc.t = 0; sc.x0 = sc.x; sc.y0 = sc.y; } else {
          const T = seat(), a = clamp(sc.t / 0.36, 0, 1), b = clamp((sc.t - 0.36) / 0.15, 0, 1), hy = T.y - R * 1.05; if (b <= 0) { sc.x = lerp(sc.x0, T.x, ease(a)); sc.y = lerp(sc.y0, hy, ease(a)) - Math.sin(a * Math.PI) * R * 0.5; sc.w = ease(a) * 0.7; } else { sc.drop = true; sc.by = lerp(hy, T.y, b * b); sc.bx = T.x; if (b >= 1) { land(); return; } }
        }
      }
      function pour(t, x, y, dt) { // sauce or sprinkles leave the nozzle at x,y
        const T = topBall(), R = S.R; t.used = 1; deco(); if (t.sauce) {
          if (S.t - tSnd > 0.1) { tSnd = S.t; Sound.noise({ dur: 0.14, vol: 0.09, freq: 520 + Math.random() * 200, q: 3 }); } if (I.sauce !== t.sauce) { I.sauce = t.sauce; } const u = clamp((x - T.x) / R, -0.95, 0.95); t.hit = Math.abs(x - T.x) < R ? T.y + (colY(u) * R) / 100 : null; for (let j = 0; j < NC; j++) { const d = (colU(j) - u) / 0.17, w = Math.exp(-d * d); if (w > 0.04) I.L[j] = Math.min(I.L[j] + w * dt * 150 * (0.35 + 0.9 * P.rnd(j * 5 + 2)), 34 + 92 * P.rnd(j * 7 + 4) * (j % 3 === 1 ? 1.25 : 0.62)); }
        } else { t.shake = (t.shake || 0) + dt; if (S.t - tSnd > 0.085) { tSnd = S.t; Sound.noise({ dur: 0.05, vol: 0.13, freq: 4200, q: 1.6 }); } const n = dt * 42; for (let i = 0; i < n || Math.random() < n - i; i++) { if (i >= 3) break; rain.push({ x: x + rand(-0.3, 0.3) * R, y, vx: rand(-70, 70) * R / 70, vy: rand(20, 90), r: rand(0, 3), vr: rand(-9, 9), c: pick(G.RAINBOW), t: 0 }); } }
      }
      function stepTop(t, dt) {
        t.w = Math.max(0, t.w - dt * 2); let tx = t.hx, ty = t.hy, rot = 0; t.hit = null; const T = topBall(), R = S.R, k = t.z / 110;
        if (t === held) {
          const p = t.id != null ? S.ptr.get(t.id) : null; if (t.item) { if (p) { tx = p.x; ty = p.y - t.z * 0.2; } else if (t.auto) { t.t += dt / 0.42; const e = ease(clamp(t.t, 0, 1)), a = seats(I)[t.to.i], X = S.cx + ((a.x + t.to.u * 100) * R) / 100, Y = S.rim + ((a.y + t.to.v * 100) * R) / 100; t.x = lerp(t.x0, X, e); t.y = lerp(t.y0, Y, e) - Math.sin(e * Math.PI) * R; if (t.t >= 1) { held = null; stick(t, t.to); t.x = t.hx; t.y = t.hy; t.w = 0.6; } return; } else held = null; } else {
            let on = false, x = 0; if (p) { x = p.x; on = Math.abs(p.x - T.x) < R * 1.35 && p.y < T.y + R * 1.6; if (!on) { tx = p.x; ty = p.y - t.z * 0.15; } } else if (t.auto > 0) { t.auto -= dt; x = T.x + Math.sin((1.7 - t.auto) * 5.2) * R * 0.72; on = true; if (t.auto <= 0) held = null; } else held = null;
            if (on && held) { rot = Math.PI + clamp((x - T.x) / R, -1, 1) * 0.25; const ny = Math.min(p ? p.y - R * 0.2 : 1e9, T.y - R * 1.28), a = t.rot, sh = t.sauce ? 0 : Math.sin(S.t * 34) * R * 0.09; tx = x - Math.sin(rot) * 52 * k; ty = ny - 52 * k + sh; if (Math.abs(a - rot) < 0.4 && Math.hypot(t.x - tx, t.y - ty) < R * 0.6) pour(t, t.x + Math.sin(a) * 52 * k, t.y - Math.cos(a) * 52 * k, dt); }
          }
        }
        const e = 1 - Math.exp(-dt * (t === held ? 20 : 10)); t.x = lerp(t.x, tx, e); t.y = lerp(t.y, ty, e); t.rot = lerp(t.rot, rot, 1 - Math.exp(-dt * 12));
      }
      function stepRain(dt) {
        const R = S.R; for (let i = rain.length - 1; i >= 0; i--) { const q = rain[i]; q.t += dt; q.vy += 900 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.t > 2 || q.y > S.H) { rain.splice(i, 1); continue; } if (!q.miss && q.t > 0.05) { const h = spotOn(q.x, q.y, 0.93 - 0.25 * (q.d || (q.d = Math.random()))); if (h) { rain.splice(i, 1); if (I.spr.length < 150) I.spr.push({ ...h, r: q.r, c: q.c }); if (Math.random() < 0.4) Sound.tone({ freq: rand(2600, 4200), dur: 0.03, vol: 0.035 }); } } }
      }

      // ---------- drawing ----------
      function scooper(c, x, y, R, k, f, rot, ballToo) { // a ball sits in the bowl; the handle goes down to the right
        c.save(); c.translate(x, y); c.rotate(rot); c.scale(R / 100, R / 100); c.lineCap = 'round'; c.lineWidth = 34; c.strokeStyle = LN; c.beginPath(); c.moveTo(72, 62); c.lineTo(188, 160); c.stroke(); c.lineWidth = 24; c.strokeStyle = lg(c, 90, 60, 180, 160, '#dfe6f5', '#ff7fb5', '#ff5fa2'); c.stroke(); c.lineWidth = 5; c.strokeStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.moveTo(104, 78); c.lineTo(178, 142); c.stroke();
        if (ballToo && k > 0.04) { const z = 0.3 + 0.66 * k; c.save(); c.translate(0, 62 - 62 * z); c.scale(z, z); drawBall(c, f); c.restore(); }
        body(c, () => { c.beginPath(); c.moveTo(-100, 22); c.quadraticCurveTo(0, 52, 100, 22); c.bezierCurveTo(96, 92, 46, 112, 0, 112); c.bezierCurveTo(-46, 112, -96, 92, -100, 22); c.closePath(); }, lg(c, -100, 0, 100, 0, '#aebcdb', '#ffffff', '#9fafd4', '#dfe7f7'), 6); c.restore();
      }
      function shell(c, x, y, z, f) { c.save(); c.translate(x, y); c.scale(z, z); f(); c.restore(); }
      function draw(c) {
        if (group) { drawGroup(c); return; } if (!cust) return; const s = S.s, R = S.R;
        // the guest at the window
        c.save(); c.beginPath(); c.rect(0, 0, S.land ? S.wx - S.min * 0.018 : S.W, S.gy - S.min * 0.012); c.clip(); if (S.land || phase !== 'leave' || cust.x < S.W + 140 * s) { c.translate(cust.x, S.ty - cust.hop * s); c.scale(s, s); toy(c, cust, S.t); } c.restore();
        // tubs or toppings
        cells.forEach((q, i) => {
          const a = clamp(tPh * 3.4 - i * 0.22, 0, 1), k = q.wb || 0, z = (phase === 'top' ? ease(a) : phase === 'give' ? 0.2 + 0.8 * ease(give) : 1) * (1 + 0.04 * Math.sin(k * 26) * k), w = k * Math.sin(k * 26) * 0.05; c.save(); c.translate(q.x, q.y); c.rotate(w); c.scale(z, z);
          if (tops.length) { rr(c, -q.w / 2 + 2, -q.h / 2 + 2, q.w - 4, q.h - 4, Math.min(q.w, q.h) * 0.17); c.fillStyle = lg(c, 0, -q.h / 2, 0, q.h / 2, '#fff', '#ffeaf4'); c.fill(); c.lineWidth = 2.5; c.strokeStyle = '#ffb3d6'; c.stroke(); } else { const want = need() === i && phase === 'scoop' && still > 5; if (want) { rr(c, -q.w / 2 - 3, -q.h / 2 - 3, q.w + 6, q.h + 6, Math.min(q.w, q.h) * 0.18); c.lineWidth = 7 + 3 * Math.sin(S.t * 6); c.strokeStyle = '#ffc42e'; c.stroke(); } c.drawImage(tubs[i], -q.w / 2, -q.h / 2, q.w, q.h); }
          c.restore();
        });
        if (sc && sc.m === 'in' && sc.trail.length > 2) { const q = cells[sc.i]; c.save(); rr(c, q.x - q.w * 0.45, q.y - q.h * 0.42, q.w * 0.9, q.h * 0.84, 12); c.clip(); c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[0.62, css(sc.f.d, 0.3)], [0.46, css(dark(sc.f.b, 0.1), 0.75)], [0.12, css(light(sc.f.a, 0.5), 0.5)]]) { c.lineWidth = Math.min(q.h, q.w) * w; c.strokeStyle = col; c.beginPath(); sc.trail.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); } c.restore(); }
        // the ice cream on its stand, on its way, or at the guest's mouth
        shell(c, S.cx, S.rim, R / 100, () => stand(c, false)); const atWin = phase === 'eat' || phase === 'full' || phase === 'give';
        if (!atWin && phase !== 'thanks' && phase !== 'leave') { shell(c, S.cx, S.rim, R / 100, () => drawIce(c, I)); shell(c, S.cx, S.rim, R / 100, () => stand(c, true)); } else shell(c, S.cx, S.rim, R / 100, () => stand(c, true));
        if (phase === 'thanks') pawPair(c, null); if (phase === 'scoop' || phase === 'wait' || phase === 'top') pawPair(c, null);
        if (atWin) {
          const r1 = 43 * s, a1 = -0.3, at = seats(I), l = at[at.length - 1], ty = l ? l.y : 30 + bites * 46, tx = l ? l.x : 0, X = S.tx + 16 * s - (Math.cos(a1) * tx - Math.sin(a1) * ty) * r1 / 100, Y = S.ty + 60 * s - (Math.sin(a1) * tx + Math.cos(a1) * ty) * r1 / 100, e = ease(give); S.hx = S.hx == null || phase === 'give' ? X : lerp(S.hx, X, 0.22); S.hy = S.hy == null || phase === 'give' ? Y : lerp(S.hy, Y, 0.22);
          const x = lerp(S.cx, S.hx, e), y = lerp(S.rim, S.hy, e) - Math.sin(e * Math.PI) * S.min * 0.1, r = lerp(R, r1, e), a = a1 * e; c.save(); c.translate(x, y); c.rotate(a); c.scale(r / 100, r / 100); if (bites) { c.beginPath(); c.moveTo(-140, bites * 46); for (let i = 0; i < 7; i++) c.quadraticCurveTo(-120 + i * 40, bites * 46 + 26, -100 + i * 40, bites * 46); c.lineTo(140, 400); c.lineTo(-140, 400); c.closePath(); c.clip(); } drawIce(c, I); c.restore(); if (e > 0.8) { const gx = x - Math.sin(a) * 1.15 * r, gy = y + Math.cos(a) * 1.15 * r; pawPair(c, [gx, gy]); if (phase === 'eat' && tBite < 0.2 && I.sc.length) { c.fillStyle = '#ff7f9d'; c.strokeStyle = '#a02848'; c.lineWidth = 3 * s; c.beginPath(); c.ellipse(S.tx + 12 * s, S.ty + 62 * s, 10 * s, 14 * s, -0.4, 0, TAU); c.fill(); c.stroke(); } }
        }
        // the scoop and falling things
        if (sc) { if (sc.drop) shell(c, sc.bx, sc.by, R / 100, () => drawBall(c, sc.f)); const w = sc.m === 'in' ? 0 : sc.w; scooper(c, sc.x, sc.drop ? sc.y - R * 0.2 : sc.y, R * (sc.m === 'in' ? Math.min(1, cells[sc.i].h / R / 1.75) : 1), sc.k, sc.f, sc.drop ? -0.9 : -w * 0.5, !sc.drop); }
        for (const q of rain) { c.save(); c.translate(q.x, q.y); c.rotate(q.r); c.scale(R / 100, R / 100); c.fillStyle = q.c; rr(c, -8.5, -3.2, 17, 6.4, 3.2); c.fill(); c.restore(); }
        const icon = (t) => { const a = t === held ? 1 : ease(clamp(tPh * 3.4 - tops.indexOf(t) * 0.22 - 0.15, 0, 1)), z = (t.z / 110) * a * (t.item && t === held ? 1.05 : 1); c.save(); c.translate(t.x, t.y); c.rotate(t.rot + Math.sin(t.w * 26) * 0.16 * t.w); c.scale(z, z); if (t.item) iconItem(c, t.k); else t.draw(c); c.restore(); };
        if (phase === 'top') { tops.forEach((t) => { if (t !== held || t.item) icon(t.item && t === held ? { ...t, x: t.hx, y: t.hy, w: 0 } : t); }); if (held) { const t = held; if (t.sauce && t.hit != null) { const k = t.z / 110, nx = t.x + Math.sin(t.rot) * 52 * k, ny = t.y - Math.cos(t.rot) * 52 * k; c.lineCap = 'round'; for (const [w, col] of [[0.17, t.sauce[1]], [0.11, t.sauce[0]]]) { c.lineWidth = w * R; c.strokeStyle = col; c.beginPath(); c.moveTo(nx, ny); c.quadraticCurveTo(nx + Math.sin(S.t * 21) * 2, (ny + t.hit) / 2, nx, t.hit + R * 0.08); c.stroke(); } } icon(t); } }
        puffs.draw(c); bubble(c); hints(c);
      }
      function pawPair(c, at) { const s = S.s; c.save(); c.translate(cust.x, S.ty - cust.hop * s * 0.3); c.scale(s, s); if (at) { const x = (at[0] - cust.x) / s, y = (at[1] - S.ty) / s; paw(c, x - 21, y + 3, cust); paw(c, x + 23, y - 4, cust); } else { paw(c, -72, 170, cust); paw(c, 72, 170, cust); } c.restore(); }
      function bubble(c) {
        if (bub < 0.02) return; const s = S.s, z = S.bz * (1 + 0.05 * Math.sin(S.t * 26) * clamp(cust.no, 0, 1)); c.save();
        if (G.bubble(c, S.bx, S.by, z, z, S.land ? S.tx + 98 * s : S.tx - 6 * s, S.land ? S.ty - 4 * s : S.ty - (cust.o.top === 'hat' ? 150 : 128) * s, { k: bub })) {
          const w = cust.want, k = w ? w.length : 1, hU = HOLD + 34 + 109 * (k - 1) + 104, q = Math.min((z * 0.88) / hU, (z * 0.72) / 230), y0 = S.by - z * 0.44 + (134 + 109 * (k - 1)) * q + (z * 0.88 - hU * q) / 2; c.translate(S.bx - (w ? z * 0.06 : 0), y0); c.scale(q, q); cone(c);
          if (w) w.forEach((f, i) => { const here = i === I.sc.length && phase === 'scoop', v = here ? 1 + 0.05 * Math.sin(S.t * 6) : 1; c.save(); c.translate(0, -34 - 109 * i); c.scale(v, v); drawBall(c, FL[f]); c.restore(); if (i < I.sc.length) { c.save(); c.translate(122, -40 - 109 * i); c.beginPath(); c.arc(0, 0, 36, 0, TAU); c.fillStyle = '#4ccb7a'; c.fill(); c.lineWidth = 8; c.strokeStyle = '#fff'; c.stroke(); c.lineCap = c.lineJoin = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(-15, 1); c.lineTo(-4, 13); c.lineTo(17, -12); c.stroke(); c.restore(); } });
          else { c.save(); c.translate(0, -34); c.beginPath(); c.arc(0, 0, 100, 0, TAU); c.fillStyle = lg(c, -90, -90, 90, 90, ...G.RAINBOW); c.fill(); c.lineWidth = 9; c.strokeStyle = LN; c.stroke(); c.fillStyle = '#fff'; star(c, 0, 2, 52, 0.5, 5, Math.sin(S.t * 2) * 0.2); c.fill(); c.restore(); for (let i = 0; i < 5; i++) twinkle(c, [-120, 118, -96, 104, 0][i], [-90, -110, 20, 0, -160][i], 26, 0.5 + 0.5 * Math.sin(S.t * 4 + i * 1.7), '#ffc42e'); }
        }
        c.restore();
      }
      function hints(c) {
        if (S.ptr.size || still < 3.4) return; const z = clamp(S.min * 0.13, 46, 92); if (phase === 'scoop' && !sc) { if (!cust.want && I.sc.length) return; const q = cells[cust.want ? need() : (Math.floor(S.t / 1.9) * 2) % 6]; const T = seat(); G.hand(c, S.t, z, q.x, q.y, T.x, T.y); } else if (phase === 'top' && !decorated && !held) { const t = tops[Math.floor(S.t / 1.9) % 3], T = topBall(); G.hand(c, S.t, z, t.hx, t.hy, T.x, T.y - S.R * 0.6); }
      }
      function drawGroup(c) { // everybody with the ice cream she made
        const land = S.land, k = land ? 4 : 2, w = S.W / k, y1 = S.g2, room = y1 - S.top, s = land ? Math.min(w / 232, room / 390) : Math.min(w / 240, room / 640);
        const edge = y1 - S.min * 0.014, clip = (h) => { c.beginPath(); c.rect(0, 0, S.W, h); c.clip(); };
        const one = (q, x, y, cut) => {
          q.x = x; c.save(); clip(cut); c.translate(x, y - q.hop * s); c.scale(s, s); toy(c, q, S.t); c.restore(); c.save(); c.translate(x, y - q.hop * s); c.scale(s, s);
          const I2 = q.ice, m = I2 ? I2.sc.length : 0, r = Math.min(0.42, 1.95 / (m * 1.09 + 1.6)); if (I2) { c.translate(66, 178 - 110 * r); c.rotate(0.16 + Math.sin(S.t * 2.2 + q.i) * 0.04); c.save(); c.scale(r, r); drawIce(c, I2); c.restore(); c.rotate(-0.16); paw(c, 2, 112 * r, q); c.translate(-66, 110 * r - 178); } paw(c, -76, 170, q); c.restore();
        };
        if (!land) [2, 3].forEach((i) => one(Q[i], w * (i - 1.5), y1 - 496 * s, edge)); (land ? [0, 1, 2, 3] : [0, 1]).forEach((i) => one(Q[i], w * (i + 0.5), y1 - 166 * s, edge)); puffs.draw(c);
      }

      if (App.debug) App.debug.icecream = { S, get Q() { return Q; }, get I() { return I; }, get phase() { return phase; }, get cust() { return cust; }, get need() { return need(); }, get cells() { return cells; }, get tops() { return tops; }, get sc() { return sc; }, get n() { return n; }, topBall, get T() { return seat(); }, skip(k) { n = k; Q.forEach((q, i) => { if (i < k) q.ice = q.ice || { ...fresh(), sc: (q.want || [0, 3, 5]).map((f) => ({ f, off: 0, sq: 0, v: 0, r: 0 })) }; }); if (k >= 4) finale(); else come(); } };
      begin();
      S.run();
    },
  });
})();
