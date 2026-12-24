/* 78 — سندريلا: the old story, told while the child cleans, waves the wand, dances, counts the twelve strokes and finds the matching shoe. */
(() => {
  const { rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, mix, star, heart, flower, twinkle, bow } = Doll.util;
  const G = App.Girls, { lg, rr } = G, P = G.PAINT;

  // ---------- clothes ----------
  // the old dress: a white apron in front, patches at the sides
  const apron = (c, at, d) => {
    const tn = Math.atan2(Math.sin(d.turn), Math.cos(d.turn)), q = (th, v) => at(clamp(th + tn, -1.5, 1.5) - d.turn, v);
    for (const [th, v, k, r] of [[-1.05, 0.62, '#d98fa0', 0.2], [1.1, 0.78, '#84ab9d', -0.25], [2.6, 0.6, '#d9b06a', 0.1]]) { const p = at(th, v); if (p[2] < 0.12) continue; c.save(); c.translate(p[0], p[1]); c.scale(Math.max(0.3, p[2]), 1); c.rotate(r); rr(c, -13, -14, 26, 28, 4); c.fillStyle = k; c.fill(); c.setLineDash([5, 4]); c.lineWidth = 2.4; c.strokeStyle = '#fff6e6'; c.stroke(); c.setLineDash([]); c.restore(); }
    if (Math.cos(tn) < -0.2) return;
    c.beginPath(); for (let i = 0; i <= 10; i++) { const p = q(lerp(-0.62, 0.62, i / 10), 0); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let i = 10; i >= 0; i--) { const p = q(lerp(-0.66, 0.66, i / 10), 0.72 - 0.14 * Math.pow(Math.abs(i / 5 - 1), 3)); c.lineTo(p[0], p[1]); } c.closePath(); c.fillStyle = '#f6ecdc'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#c4ad92'; c.stroke();
    const p = q(0.22, 0.42); if (p[2] > 0.2) { c.save(); c.translate(p[0], p[1]); c.scale(p[2], 1); rr(c, -12, -10, 24, 24, 4); c.fillStyle = '#e8d6bd'; c.fill(); c.lineWidth = 2; c.stroke(); c.restore(); }
  };
  const OLD = { type: 'aline', a: '#cdb8a8', b: '#9b8577', top: '#b19b8d', trim: null, sleeve: 'puff', sleeveC: '#c2ab9b', neck: 'round', chest: Doll.item('dress', 'princess').chest && ((c) => { c.fillStyle = '#f6ecdc'; c.beginPath(); c.moveTo(-19, 150); c.lineTo(19, 150); c.lineTo(23, 215); c.lineTo(-23, 215); c.closePath(); c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#c4ad92'; c.stroke(); }), belt: '#8a6f5f', pat: apron };
  const OLDSHOE = { type: 'flat', a: '#9a7a62', b: '#7d604c' };
  const princess = Doll.item('dress', 'princess'), glass = Doll.item('shoes', 'glass');
  const gown = (k, n, a, b, top, drape, bows, belt = '#ffe27a') => ({ k, n, dress: { ...princess, a, b, top, sleeveC: top, drape, bows, belt } });
  const GOWNS = [
    gown('pink', 'وردي!', '#ffc4e0', '#ff7db8', '#ff93c6', '#ffe6f2', '#ff4f9e'), gown('purple', 'بنفسجي!', '#dfcfff', '#9d79ef', '#ae8ef6', '#f1e9ff', '#7a4fd0'), gown('gold', 'ذهبي!', '#fff0b3', '#f4b93a', '#ffd25a', '#fffbe6', '#ff8f3c', '#ffffff'),
    gown('silver', 'فضي!', '#f3f5ff', '#b4bfe4', '#d3daf5', '#ffffff', '#8c9fe0'), gown('green', 'أخضر!', '#c9f7e0', '#4ccb98', '#72ddb1', '#effff7', '#1fa576'), gown('red', 'أحمر!', '#ff9dab', '#e53a5b', '#f2536e', '#ffd9df', '#ffc93f'),
  ];
  const SLIPPERS = [{ a: '#ffb3dd', orn: 'heart', ornC: '#ff5fa2' }, { a: '#cdb6ff', orn: 'star', ornC: '#ffd23f' }, { a: '#a5efd6', orn: 'flower', ornC: '#ff8fbf' }, { a: '#ffdf8a', orn: 'heart', ornC: '#f0405a' }, { a: '#b9e2ff', orn: 'flower', ornC: '#ffffff' }];
  // she looks a little different every time the story is told
  const LOOKS = [
    { skin: 'warm', eyes: '#4a7f4a', hair: { color: '#c98a4b', fringe: 'side' } }, { skin: 'fair', eyes: '#6b4226', hair: { color: '#5a3524', fringe: 'curtain' } }, { skin: 'tan', eyes: '#5b3a26', hair: { color: '#2f2230', fringe: 'bangs' } }, { skin: 'fair', eyes: '#3f7fbf', hair: { color: '#b5482f', fringe: 'side' } },
  ];

  // ---------- things of the story; units of the doll, 0,0 = the ground under the middle ----------
  function bunny(c, r, t, hp, lx, ly, id) { // a ball of dust with eyes
    const wob = 1 + 0.05 * Math.sin(t * 4 + id); c.save(); c.scale(wob, 2 - wob); c.fillStyle = '#7d736d'; c.beginPath(); for (let i = 0; i < 15; i++) { const a = (i * TAU) / 15 + Math.sin(t * 1.4 + i * 2 + id) * 0.05, q = r * (0.86 + 0.08 * Math.sin(t * 3 + i * 1.7)); c.moveTo(Math.cos(a) * q + r * 0.27, Math.sin(a) * q); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * 0.27, 0, TAU); } c.fill();
    c.fillStyle = lg(c, 0, -r, 0, r, '#c9bfb7', '#a1968e'); c.beginPath(); for (let i = 0; i < 15; i++) { const a = (i * TAU) / 15 + Math.sin(t * 1.4 + i * 2 + id) * 0.05, q = r * (0.8 + 0.08 * Math.sin(t * 3 + i * 1.7)); c.moveTo(Math.cos(a) * q + r * 0.24, Math.sin(a) * q); c.arc(Math.cos(a) * q, Math.sin(a) * q, r * 0.24, 0, TAU); } c.moveTo(r * 0.85, 0); c.arc(0, 0, r * 0.85, 0, TAU); c.fill();
    for (const k of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(k * r * 0.32, -r * 0.12, r * 0.23, r * 0.29, 0, 0, TAU); c.fill(); c.fillStyle = '#4a3f3a'; c.beginPath(); c.arc(k * r * 0.32 + lx * r * 0.09, -r * 0.1 + ly * r * 0.11, r * 0.13, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(k * r * 0.32 + lx * r * 0.09 - r * 0.04, -r * 0.15 + ly * r * 0.11, r * 0.045, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,130,150,.45)'; c.beginPath(); c.ellipse(k * r * 0.55, r * 0.22, r * 0.14, r * 0.09, 0, 0, TAU); c.fill(); }
    c.strokeStyle = '#4a3f3a'; c.lineCap = 'round'; c.lineWidth = r * 0.075; c.beginPath(); if (hp < 0.99) { c.fillStyle = '#7a3b48'; c.ellipse(0, r * 0.3, r * 0.15, r * 0.12, 0, 0, TAU); c.fill(); } else c.arc(0, r * 0.16, r * 0.16, 0.5, 2.64); c.stroke(); c.restore();
  }
  function duster(c, a) { // the working end is at 0,0
    c.save(); c.rotate(-0.5 + a); c.beginPath(); c.moveTo(0, 30); c.lineTo(0, 118); c.lineCap = 'round'; c.lineWidth = 15; c.strokeStyle = '#7a4a26'; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#d79a5c'; c.stroke();
    ['#ff6fae', '#ffb347', '#ffe45c', '#7ddc8a', '#6cc3ff', '#b48cff', '#ff8fc4'].forEach((k, i) => { const q = -1.35 + (i * 2.7) / 6; c.save(); c.translate(0, 30); c.rotate(q * 0.72 + a * 0.6); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-26, -14, -20, -62, 0, -72); c.bezierCurveTo(20, -62, 26, -14, 0, 6); c.fillStyle = k; c.fill(); c.lineWidth = 3; c.strokeStyle = css(dark(k, 0.35)); c.stroke(); c.restore(); }); c.fillStyle = '#d43f73'; rr(c, -12, 26, 24, 16, 5); c.fill(); c.restore();
  }
  function wandTool(c, t) { // the star is at 0,0
    c.save(); c.rotate(-0.55); c.beginPath(); c.moveTo(0, 20); c.lineTo(0, 128); c.lineCap = 'round'; c.lineWidth = 14; c.strokeStyle = '#a8741c'; c.stroke(); c.lineWidth = 8; c.strokeStyle = lg(c, 0, 20, 0, 128, '#fff3b0', '#ffc93f'); c.stroke(); bow(c, 0, 34, 12, '#ff7fbf'); c.restore();
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 74); g.addColorStop(0, 'rgba(255,248,190,.9)'); g.addColorStop(1, 'rgba(255,248,190,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 74, 0, TAU); c.fill(); star(c, 0, 0, 34, 0.52, 5, Math.sin(t * 3) * 0.14); c.lineJoin = 'round'; c.lineWidth = 8; c.strokeStyle = '#e8921c'; c.stroke(); c.fillStyle = lg(c, 0, -34, 0, 34, '#fffbd0', '#ffcf3a'); c.fill(); for (let i = 0; i < 4; i++) twinkle(c, Math.cos(t * 2 + i * 1.6) * 48, Math.sin(t * 2.4 + i * 1.6) * 40, 12, 0.5 + 0.5 * Math.sin(t * 5 + i * 2), i % 2 ? '#fff' : '#ffc4e6');
  }
  function pumpkin(c, t, m) {
    c.fillStyle = 'rgba(20,10,60,.25)'; c.beginPath(); c.ellipse(0, 0, 168, 20, 0, 0, TAU); c.fill(); c.lineWidth = 6; c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = '#4d8f34'; c.beginPath(); c.moveTo(-40, -196); c.bezierCurveTo(-110, -236, -150, -190, -186, -226); c.bezierCurveTo(-204, -246, -176, -262, -170, -240); c.stroke();
    for (const [x, w] of [[-100, 66], [100, 66], [-54, 76], [54, 76], [0, 74]]) { c.beginPath(); c.ellipse(x, -98, w, 98 - Math.abs(x) * 0.1, 0, 0, TAU); c.fillStyle = lg(c, x - w, -190, x + w, 0, '#ffc262', '#ff9a34', '#e2701a'); c.fill(); c.strokeStyle = '#b8560f'; c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(-28, -160, 26, 12, -0.3, 0, TAU); c.fill();
    c.beginPath(); c.moveTo(-18, -188); c.quadraticCurveTo(-14, -218, -30, -240); c.lineTo(2, -248); c.quadraticCurveTo(12, -216, 20, -188); c.closePath(); c.fillStyle = lg(c, -20, 0, 20, 0, '#7cc152', '#4d8f34'); c.fill(); c.strokeStyle = '#37701f'; c.lineWidth = 5; c.stroke();
    c.save(); c.translate(44, -196); c.rotate(0.3); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(12, -44, 66, -46, 86, -10); c.bezierCurveTo(60, 14, 24, 18, 0, 0); c.fillStyle = '#6cb846'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(6, -2); c.lineTo(66, -14); c.lineWidth = 3; c.stroke(); c.restore();
    const o = m > 0.02 ? 1 : 0.12 + 0.88 * clamp(Math.sin(t * 0.7) * 6 + 3, 0, 1); // sleepy eyes that open wide with the magic
    for (const k of [-1, 1]) { c.save(); c.translate(k * 44, -104); if (o > 0.3) { c.scale(1, o); c.fillStyle = '#4a2410'; c.beginPath(); c.ellipse(0, 0, 13, 18 + m * 5, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-4, -7, 5.4, 0, TAU); c.arc(4, 6, 2.6, 0, TAU); c.fill(); } else { c.lineWidth = 5; c.strokeStyle = '#4a2410'; c.beginPath(); c.arc(0, -6, 13, 0.3, 2.84); c.stroke(); } c.restore(); c.fillStyle = 'rgba(255,90,90,.4)'; c.beginPath(); c.ellipse(k * 76, -76, 17, 11, 0, 0, TAU); c.fill(); }
    c.lineWidth = 5; c.strokeStyle = '#4a2410'; c.beginPath(); if (m > 0.02) { c.ellipse(0, -72, 13 + m * 4, 12 + m * 8, 0, 0, TAU); c.fillStyle = '#7a2a20'; c.fill(); } else c.arc(0, -86, 18, 0.35, 2.8); c.stroke();
  }
  function wheel(c, x, r, a) {
    c.save(); c.translate(x, -r); c.rotate(a); c.lineWidth = 17; c.strokeStyle = '#a8701a'; c.beginPath(); c.arc(0, 0, r - 9, 0, TAU); c.stroke(); c.lineWidth = 10; c.strokeStyle = '#ffd55c'; c.stroke();
    for (let i = 0; i < 8; i++) { c.save(); c.rotate((i * TAU) / 8); c.lineWidth = 9; c.strokeStyle = '#a8701a'; c.beginPath(); c.moveTo(0, 8); c.quadraticCurveTo(12, r * 0.45, 0, r - 14); c.stroke(); c.lineWidth = 4.6; c.strokeStyle = '#ffe48c'; c.stroke(); c.restore(); } c.beginPath(); c.arc(0, 0, r * 0.23, 0, TAU); c.fillStyle = '#ff7fb5'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#a8701a'; c.stroke(); c.restore();
  }
  // inside(c) draws who looks out of the window
  function carriage(c, t, rot, inside) {
    c.lineJoin = 'round'; c.lineCap = 'round'; c.fillStyle = 'rgba(20,10,60,.25)'; c.beginPath(); c.ellipse(0, 0, 270, 22, 0, 0, TAU); c.fill(); const gold = '#a8701a';
    wheel(c, -128, 74, rot + 0.3); wheel(c, 152, 60, rot * 1.23 + 0.7); // the far wheels peep out
    c.lineWidth = 24; c.strokeStyle = gold; c.beginPath(); c.moveTo(-238, -176); c.bezierCurveTo(-216, -92, -60, -96, 40, -104); c.bezierCurveTo(150, -112, 214, -118, 306, -96); c.stroke(); c.lineWidth = 15; c.strokeStyle = '#ffd55c'; c.stroke(); for (const [x, y, q] of [[-244, -186, 1], [214, -172, -1]]) { c.lineWidth = 15; c.strokeStyle = gold; c.beginPath(); c.arc(x + q * 6, y, 20, q > 0 ? 1.7 : 1.4, q > 0 ? 6.4 : -3.2, q < 0); c.stroke(); c.lineWidth = 7.5; c.strokeStyle = '#ffe48c'; c.stroke(); }
    // the body: a pumpkin of gold
    for (const [x, w, k] of [[-120, 62, 0], [120, 62, 0], [-68, 82, 0.5], [68, 82, 0.5], [0, 92, 1]]) { c.beginPath(); c.ellipse(x, -258, w, 140 - Math.abs(x) * 0.18, 0, 0, TAU); c.fillStyle = lg(c, x - w, -390, x + w, -120, '#fffbe0', '#ffdc6e', k === 1 ? '#f7b838' : '#eba62c'); c.fill(); c.lineWidth = 6.5; c.strokeStyle = gold; c.stroke(); }
    for (const [x, y, r] of [[-126, -300, 9], [-132, -228, 7], [126, -300, 9], [132, -228, 7], [-104, -180, 6], [104, -180, 6]]) twinkle(c, x, y, r * 2 * (0.7 + 0.3 * Math.sin(t * 4 + x)), 0.9, '#fff');
    // window
    const win = () => { c.beginPath(); c.moveTo(-62, -190); c.lineTo(-62, -286); c.bezierCurveTo(-62, -360, 62, -360, 62, -286); c.lineTo(62, -190); c.closePath(); };
    win(); c.fillStyle = lg(c, 0, -350, 0, -190, '#5a3f9e', '#8f6bd0'); c.fill(); c.save(); c.clip(); if (inside) inside(c); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 66, -352); c.lineTo(s * 14, -352); c.quadraticCurveTo(s * 22, -290, s * 48, -262); c.quadraticCurveTo(s * 40, -230, s * 48, -186); c.lineTo(s * 66, -186); c.closePath(); c.fillStyle = '#ff8fc4'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#c94a86'; c.stroke(); } c.restore(); win(); c.lineWidth = 15; c.strokeStyle = gold; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#fff1b0'; c.stroke();
    heart(c, 0, -156, 15); c.fillStyle = '#ff6fae'; c.fill(); c.lineWidth = 4; c.strokeStyle = gold; c.stroke();
    // leaves and a crown on the roof
    for (const s of [-1, 1]) { c.save(); c.translate(s * 20, -390); c.scale(s, 1); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(22, -40, 76, -34, 96, 8); c.bezierCurveTo(66, 24, 26, 22, 0, 0); c.fillStyle = lg(c, 0, -30, 0, 20, '#a5e07c', '#5bb04a'); c.fill(); c.lineWidth = 5; c.strokeStyle = '#37803a'; c.stroke(); c.restore(); }
    c.save(); c.translate(0, -394); c.beginPath(); c.moveTo(-34, 4); c.lineTo(-42, -42); c.lineTo(-18, -20); c.lineTo(0, -54); c.lineTo(18, -20); c.lineTo(42, -42); c.lineTo(34, 4); c.closePath(); c.fillStyle = lg(c, 0, -54, 0, 4, '#fff6c0', '#ffc22e'); c.fill(); c.lineWidth = 5.5; c.strokeStyle = gold; c.stroke(); [[-42, -46], [0, -60], [42, -46]].forEach(([x, y], i) => { c.beginPath(); c.arc(x, y, 7.5, 0, TAU); c.fillStyle = ['#ff7fb5', '#7cd3ff', '#ff7fb5'][i]; c.fill(); c.lineWidth = 3; c.stroke(); }); c.restore();
    // lamps
    for (const s of [-1, 1]) { const x = s * 186, y = -300, g = c.createRadialGradient(x, y, 2, x, y, 58); g.addColorStop(0, `rgba(255,236,150,${0.8 + 0.15 * Math.sin(t * 7 + s)})`); g.addColorStop(1, 'rgba(255,236,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, 58, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = gold; c.beginPath(); c.moveTo(s * 160, y + 34); c.quadraticCurveTo(x, y + 44, x, y + 20); c.stroke(); rr(c, x - 13, y - 20, 26, 40, 8); c.fillStyle = '#fff6c8'; c.fill(); c.lineWidth = 5; c.stroke(); }
    wheel(c, -166, 82, rot); wheel(c, 178, 66, rot * 1.24 + 0.4);
  }
  function mouse(c, t, o = {}) { // faces right
    c.lineJoin = 'round'; c.lineCap = 'round'; const ln = '#6f6788'; if (!o.sit) { c.fillStyle = 'rgba(20,10,60,.22)'; c.beginPath(); c.ellipse(4, 0, 62, 8, 0, 0, TAU); c.fill(); }
    c.beginPath(); c.moveTo(-44, -22); c.bezierCurveTo(-100, -4, -84 + Math.sin(t * 3) * 8, -78, -122, -66 + Math.sin(t * 3) * 9); c.lineWidth = 11; c.strokeStyle = ln; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#ffb3c8'; c.stroke();
    c.lineWidth = 5; c.strokeStyle = ln; c.fillStyle = '#ffb3c8'; for (const x of [-22, 20]) { c.beginPath(); c.ellipse(x, -5, 15, 7, 0, 0, TAU); c.fill(); c.stroke(); }
    c.beginPath(); c.ellipse(-6, -38, 50, 36, 0, 0, TAU); c.fillStyle = lg(c, 0, -74, 0, 0, '#d2cce2', '#aaa2c2'); c.fill(); c.stroke(); c.fillStyle = '#efeaf8'; c.beginPath(); c.ellipse(8, -26, 30, 18, 0, 0, TAU); c.fill();
    const ear = (x, y, r) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#c5bed8'; c.fill(); c.lineWidth = 5; c.strokeStyle = ln; c.stroke(); c.beginPath(); c.arc(x + 1, y + 2, r * 0.6, 0, TAU); c.fillStyle = '#ffb3c8'; c.fill(); }; ear(62, -104, 18);
    c.beginPath(); c.ellipse(46, -68, 37, 32, 0.12, 0, TAU); c.fillStyle = lg(c, 0, -100, 0, -40, '#d8d2e8', '#b6aecb'); c.fill(); c.lineWidth = 5; c.strokeStyle = ln; c.stroke(); ear(22, -104, 22);
    const b = (t * 0.9 + (o.id || 0)) % 3 < 0.12 ? 0.1 : 1; for (const [x, k] of [[46, 1], [70, 0.86]]) { c.save(); c.translate(x, -72); c.scale(k, b); c.fillStyle = '#33284a'; c.beginPath(); c.ellipse(0, 0, 6.6, 9, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-2, -3.4, 2.8, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#ff6f96'; c.beginPath(); c.ellipse(84, -60, 8, 6.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,110,140,.35)'; c.beginPath(); c.ellipse(38, -54, 9, 6, 0, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = ln; c.beginPath(); c.moveTo(80, -52); c.quadraticCurveTo(70, -42, 58, -48); c.moveTo(72, -56); c.lineTo(100, -66); c.moveTo(72, -52); c.lineTo(102, -50); c.stroke();
    if (o.hat) { c.save(); c.translate(38, -96); c.rotate(-0.1); c.fillStyle = '#7a3fc0'; c.strokeStyle = '#4a2280'; c.lineWidth = 5; rr(c, -22, -48, 44, 46, 7); c.fill(); c.stroke(); c.fillStyle = '#ffd257'; c.fillRect(-21, -16, 42, 10); c.beginPath(); c.ellipse(0, -1, 37, 8, 0, 0, TAU); c.fillStyle = '#7a3fc0'; c.fill(); c.stroke(); c.restore(); bow(c, 34, -34, 13, '#ff5fa2'); }
  }
  // a glass shoe from the side, about 200 × 130 units around 0,0
  function slipper(c, Q, t, glow) {
    const L = css(dark(Q.a, 0.42)); if (glow) { const g = c.createRadialGradient(0, 0, 10, 0, 0, 170); g.addColorStop(0, 'rgba(255,255,230,.85)'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 170, 0, TAU); c.fill(); }
    const p = () => { c.beginPath(); c.moveTo(-86, -58); c.bezierCurveTo(-100, -30, -96, -4, -82, 14); c.lineTo(-77, 62); c.lineTo(-60, 62); c.bezierCurveTo(-58, 34, -44, 20, -22, 26); c.bezierCurveTo(10, 35, 26, 60, 62, 62); c.bezierCurveTo(98, 64, 112, 50, 98, 34); c.bezierCurveTo(78, 12, 48, 12, 22, -12); c.bezierCurveTo(6, 6, -34, 2, -52, -22); c.bezierCurveTo(-64, -38, -72, -54, -86, -58); c.closePath(); };
    c.lineJoin = 'round'; p(); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.fillStyle = lg(c, -90, -60, 90, 70, css(light(Q.a, 0.75), 0.9), css(Q.a, 0.9), css(mix(Q.a, '#b39cff', 0.35), 0.9)); c.fill(); c.lineWidth = 6; c.strokeStyle = L; c.stroke();
    c.save(); p(); c.clip(); c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineCap = 'round'; c.lineWidth = 8; c.beginPath(); c.moveTo(-80, -34); c.quadraticCurveTo(-82, -8, -68, 4); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(52, 42); c.quadraticCurveTo(76, 44, 88, 44); c.stroke(); c.fillStyle = 'rgba(255,255,255,.45)'; c.beginPath(); c.moveTo(-30, -20); c.lineTo(-12, -20); c.lineTo(-40, 60); c.lineTo(-62, 60); c.fill(); c.restore();
    const ox = 28, oy = 6; if (Q.orn === 'heart') heart(c, ox, oy, 21); else if (Q.orn === 'star') star(c, ox, oy, 26, 0.52); if (Q.orn === 'flower') { flower(c, ox, oy, 27, Q.ornC, '#ffd23f', 5); } else { c.lineWidth = 6; c.strokeStyle = css(dark(Q.ornC, 0.4)); c.stroke(); c.fillStyle = Q.ornC; c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(ox - 7, oy - 7, 5, 3.4, -0.6, 0, TAU); c.fill(); }
    twinkle(c, 84, 20, 24 * (0.6 + 0.4 * Math.sin(t * 4)), 0.95, '#fff'); twinkle(c, -72, -44, 18 * (0.6 + 0.4 * Math.sin(t * 4 + 2)), 0.95, '#fff');
  }
  function cushion(c, w, h, col) { c.save(); c.lineJoin = 'round'; c.beginPath(); c.moveTo(-w, -h * 0.5); c.quadraticCurveTo(0, -h * 0.95, w, -h * 0.5); c.quadraticCurveTo(w * 1.02, 0, w, h * 0.5); c.quadraticCurveTo(0, h * 0.98, -w, h * 0.5); c.quadraticCurveTo(-w * 1.02, 0, -w, -h * 0.5); c.closePath(); c.fillStyle = lg(c, 0, -h, 0, h, css(light(col, 0.35)), css(col), css(dark(col, 0.18))); c.fill(); c.lineWidth = Math.max(3, h * 0.1); c.strokeStyle = '#ffd257'; c.stroke(); for (const [x, y] of [[-w, -h * 0.5], [w, -h * 0.5], [-w, h * 0.5], [w, h * 0.5]]) { c.beginPath(); c.arc(x, y, h * 0.16, 0, TAU); c.fillStyle = '#ffd257'; c.fill(); } c.restore(); }
  const bell = (v = 0.3) => { for (const [f, a, d] of [[196, 1, 2.2], [392, 0.7, 1.7], [493.9, 0.4, 1.2], [784, 0.35, 0.9]]) Sound.tone({ freq: f, dur: d, vol: v * a, attack: 0.004 }); };
  const COUNT = [...App.NUMS.slice(1), 'أحد عشر', 'اثنا عشر'];

  App.register({
    id: 'cinderella',
    name: 'سندريلا',
    emoji: '👠',
    colors: ['#cfd3ff', '#9aa0f5', '#5f5fce'],
    bg: '#f1d4ab',
    cat: 'girls', also: { stories: 5 },
    rank: 9,
    start(g) {
      const puffs = new G.Puffs(360);
      let D = null, fairy = null, nLook = Math.floor(rand(0, LOOKS.length)), scene = 'home', phase = 'wait', still = 0, stop = null, still0 = 0;
      let dust = [], cleaned = 0, thought = null, wandK = 0, wandAt = null, V = { x: 0, k: 1 }, view = { x: 0, k: 1 }, m = 0, flash = 0, flashAt = [0, 0], car = 0, hor = 0, mount = 0, Gown = GOWNS[0], Shoe = SLIPPERS[0], walkTo = null, tGo = 0, rot = 0;
      let scroll = 0, tRide = 0, stars = [], tStar = 0, guests = [], dance = 0, ribbon = [], spinAcc = 0, clock = 0, clockTo = 0, count = 0, struck = 0, lost = null, picks = [], fly = null, hoof = 0, tTell = 0;
      const horses = [new G.Unicorn(['#ffffff', '#e4e2f6', '#9c96c4']), new G.Unicorn(['#fff8ec', '#f1dfc4', '#b89a72'])]; horses.forEach((u, i) => { u.horn = false; u.plume = i ? '#9a6cf0' : '#ff6fae'; u.paint(i ? '#fff0d0' : '#f3eaff'); u.x = 0; u.y = -150; u.H.ready = false; });
      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const Sh = G.shelf(g);

      // ---------- where things are ----------
      const toW = (x, y) => [(x - S.W / 2) / V.k + V.x, (y - S.gy) / V.k], toS = (x, y) => [(x - V.x) * V.k + S.W / 2, y * V.k + S.gy];
      const TARGET = { pumpkin: [120, -110, 200], mice: [650, -90, 230], dress: [-330, -210, 250] };
      function cam() { // what the camera should show now
        const { W, H } = S, land = S.land, hk = (S.gy - S.top) / (scene === 'garden' ? 610 : 590);
        if (scene === 'garden') {
          const a = phase === 'color' || phase === 'dress' || phase === 'dressed' ? 'dress' : car && (phase === 'mice' || hor) ? (hor && !land && phase !== 'leave' ? 'mice' : phase === 'leave' ? 'all' : 'mice') : 'pumpkin';
          if (land) return a === 'dress' ? { x: -330 + Math.min(110, W * 0.05), k: Math.min(hk, W / 760) } : a === 'pumpkin' ? { x: -20, k: Math.min(hk, W / 1080) } : { x: 235, k: Math.min(hk, W / 1430) };
          return a === 'dress' ? { x: -330, k: Math.min(hk, W / 520) } : a === 'pumpkin' ? { x: -26, k: Math.min(hk, W / 860) } : a === 'all' ? { x: 235, k: W / 1360 } : { x: 640, k: Math.min(hk, W / 640) };
        }
        if (scene === 'ride') return { x: 280, k: Math.min((S.gy - S.top) / 760, W / 1240) };
        if (scene === 'shoe') { const k = land ? Math.min(hk, W / 1000) : Math.min((S.gy - S.top) * 0.56 / 590, W / 420); return { x: land ? (W * 0.29) / k : 0, k }; }
        if (scene === 'ball') { const k = land ? Math.min((S.gy - S.top) / 640, W / 900) : Math.min((S.gy - S.top) / 900, W / 560); return { x: 0, k }; }
        return { x: 0, k: land ? Math.min(hk, W / 900) : Math.min((S.gy - S.top) / 770, W / 540) };
      }
      function layout(S) {
        const m = S.min; Sh.room(S, S.H - S.bot - 4, 6); const r = S.land ? 0 : Sh.size + 26;
        S.gy = scene === 'garden' ? (S.land ? S.H * 0.87 : Math.min(S.H * 0.8, S.H - S.bot - r - 26)) : scene === 'ride' ? S.H * (S.land ? 0.84 : 0.8) : S.H - S.bot - m * (S.land ? 0.07 : 0.14);
        view = cam(); V = { ...view }; ribbon = []; Sh.relayout(); if (D) { D.lastX = null; }
        S.dust = m * (S.land ? 0.075 : 0.092); S.cr = S.land ? (S.gy - S.top) * 0.4 : Math.min(S.W * 0.4, (S.gy - 545 * V.k - S.top) * 0.47); S.cx = S.W * (S.land ? 0.54 : 0.5); S.cy = S.land ? (S.top + S.gy) / 2 : S.top + S.cr + 8;
      }
      function set(sc) { scene = sc; S.size(); if (D) { D.hair.ready = false; D.lastX = null; } }

      // ---------- painted scenes ----------
      function back(c, S) { if (scene === 'home' || scene === 'shoe') cottage(c, S); else if (scene === 'garden') garden(c, S); else if (scene === 'ride') night(c, S); else hall(c, S); }
      function night(c, S) {
        const { W, H } = S, m = S.min, y = S.gy; P.sky(c, W, y, '#1d2166', '#3f3fa8', '#8a6fd6', '#f3b6e2'); for (let i = 0; i < 60; i++) twinkle(c, W * P.rnd(i), y * 0.72 * P.rnd(i + 50), m * (0.005 + 0.013 * P.rnd(i + 9)), 0.9, '#fff');
        const mx = W * (S.land ? 0.2 : 0.24), my = S.top + (y - S.top) * 0.2, r = m * 0.085, q = c.createRadialGradient(mx, my, r * 0.5, mx, my, r * 4.4); q.addColorStop(0, 'rgba(255,250,215,.85)'); q.addColorStop(1, 'rgba(255,250,215,0)'); c.fillStyle = q; c.fillRect(0, 0, W, y); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(240,225,170,.7)'; for (const [a, b, k] of [[-0.3, -0.2, 0.2], [0.35, 0.25, 0.26], [0.1, -0.5, 0.13]]) { c.beginPath(); c.arc(mx + a * r, my + b * r, k * r, 0, TAU); c.fill(); }
        for (const [a, b, k] of [[0.06, 0.4, 0.05], [0.55, 0.1, 0.045], [0.93, 0.32, 0.055]]) { c.save(); c.globalAlpha = 0.3; P.cloud(c, W * a, S.top + (y - S.top) * b, m * k, '#e9dcff'); c.restore(); }
      }
      function garden(c, S) {
        const { W, H } = S, m = S.min, y = S.gy; night(c, S); c.fillStyle = '#5a4bb0'; c.beginPath(); c.ellipse(W * 0.85, y, W * 0.5, m * 0.26, 0, 0, TAU); c.fill(); P.castle(c, W * (S.land ? 0.84 : 0.78), y - m * 0.2, m * (S.land ? 0.27 : 0.3), '#8f7ae0', '#ffe68a'); c.fillStyle = '#4a4aa0'; c.beginPath(); c.ellipse(W * 0.2, y + m * 0.04, W * 0.6, m * 0.18, 0, 0, TAU); c.fill();
        c.fillStyle = lg(c, 0, y - m * 0.07, 0, H, '#4f9a78', '#3a7a68', '#28566a'); c.beginPath(); c.moveTo(0, H); c.lineTo(0, y - m * 0.06); c.quadraticCurveTo(W * 0.5, y - m * 0.1, W, y - m * 0.05); c.lineTo(W, H); c.fill(); for (let i = 0; i < 30; i++) { const yy = lerp(y + m * 0.02, H, P.rnd(i + 11)); flower(c, W * P.rnd(i), yy, m * lerp(0.008, 0.018, (yy - y) / Math.max(1, H - y)), ['#ff9fd0', '#ffffff', '#ffe27a', '#c4adff'][i % 4], '#ffe9a0', 5, i); }
      }
      function cottage(c, S) {
        const { W, H } = S, m = S.min, y = S.gy - 62 * V.k; G.SCENE.wall(c, S, '#fbe8c6', '#efc791', 'rgba(255,255,255,.16)');
        c.fillStyle = '#a8703d'; for (const x of S.land ? [0.02, 0.98] : [0.015, 0.985]) c.fillRect(W * x - m * 0.022, 0, m * 0.044, y); c.fillRect(0, S.top * 0.86, W, m * 0.032); c.fillStyle = 'rgba(90,50,20,.22)'; c.fillRect(0, S.top * 0.86 + m * 0.032, W, m * 0.01);
        // window with the palace far away
        const ww = m * (S.land ? 0.34 : 0.4), wh = ww * 0.95, wx = W * (S.land ? 0.78 : 0.74), wy = S.top + (y - S.top) * (S.land ? 0.1 : 0.14); c.save(); rr(c, wx - ww / 2, wy, ww, wh, ww * 0.1); c.clip(); c.translate(wx - ww / 2, wy); P.sky(c, ww, wh, '#8fd0ff', '#e6f6ff'); P.cloud(c, ww * 0.24, wh * 0.24, ww * 0.07, '#fff'); c.fillStyle = '#a9db8f'; c.beginPath(); c.ellipse(ww * 0.62, wh * 1.02, ww * 0.7, wh * 0.34, 0, 0, TAU); c.fill(); P.castle(c, ww * 0.62, wh * 0.74, ww * 0.42, '#f0b8dc', '#fff3c4'); c.fillStyle = '#7cc46c'; c.beginPath(); c.ellipse(ww * 0.15, wh * 1.06, ww * 0.6, wh * 0.26, 0, 0, TAU); c.fill(); c.restore();
        c.lineWidth = m * 0.026; c.strokeStyle = '#a8703d'; rr(c, wx - ww / 2, wy, ww, wh, ww * 0.1); c.stroke(); c.lineWidth = m * 0.013; c.beginPath(); c.moveTo(wx, wy); c.lineTo(wx, wy + wh); c.moveTo(wx - ww / 2, wy + wh * 0.5); c.lineTo(wx + ww / 2, wy + wh * 0.5); c.stroke(); c.fillStyle = '#8a5a30'; rr(c, wx - ww * 0.6, wy + wh, ww * 1.2, m * 0.03, m * 0.012); c.fill(); for (const s of [-1, 1]) { c.fillStyle = s < 0 ? '#ff9fb4' : '#ff8fa8'; c.beginPath(); c.moveTo(wx + s * ww * 0.6, wy - m * 0.02); c.lineTo(wx + s * ww * 0.12, wy - m * 0.02); c.quadraticCurveTo(wx + s * ww * 0.22, wy + wh * 0.42, wx + s * ww * 0.56, wy + wh * 0.6); c.closePath(); c.fill(); }
        // fireplace
        const fx = W * (S.land ? 0.2 : 0.2), fw = m * (S.land ? 0.42 : 0.36), fh = fw * 0.9; c.fillStyle = lg(c, 0, y - fh, 0, y, '#c98b74', '#a5674f'); c.fillRect(fx - fw / 2, y - fh, fw, fh); c.fillRect(fx - fw * 0.36, S.top, fw * 0.72, y - fh - S.top + 2); c.strokeStyle = 'rgba(90,40,25,.35)'; c.lineWidth = Math.max(1.5, m * 0.004); for (let i = 0; i * m * 0.05 < y - S.top; i++) { const yy = y - i * m * 0.05, hw = yy > y - fh ? fw / 2 : fw * 0.36; c.beginPath(); c.moveTo(fx - hw, yy); c.lineTo(fx + hw, yy); for (let q = -4; q < 5; q++) { const xx = fx + (q + (i % 2) * 0.5) * fw * 0.17; if (Math.abs(xx - fx) < hw) { c.moveTo(xx, yy); c.lineTo(xx, yy - m * 0.05); } } c.stroke(); }
        c.fillStyle = '#8a5a30'; rr(c, fx - fw * 0.58, y - fh - m * 0.02, fw * 1.16, m * 0.045, m * 0.012); c.fill(); c.fillStyle = '#40221c'; c.beginPath(); c.moveTo(fx - fw * 0.3, y); c.lineTo(fx - fw * 0.3, y - fh * 0.44); c.quadraticCurveTo(fx, y - fh * 0.8, fx + fw * 0.3, y - fh * 0.44); c.lineTo(fx + fw * 0.3, y); c.closePath(); c.fill(); const fl = c.createRadialGradient(fx, y, 2, fx, y - fh * 0.1, fw * 0.34); fl.addColorStop(0, 'rgba(255,190,80,.95)'); fl.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = fl; c.fillRect(fx - fw * 0.3, y - fh * 0.5, fw * 0.6, fh * 0.5); c.drawImage(FX.emojiImg('🔥'), fx - fw * 0.13, y - fw * 0.27, fw * 0.26, fw * 0.26); c.drawImage(FX.emojiImg('🏺'), fx - fw * 0.46, y - fh - m * 0.115, m * 0.1, m * 0.1); c.drawImage(FX.emojiImg('🌼'), fx + fw * 0.2, y - fh - m * 0.108, m * 0.09, m * 0.09);
        G.SCENE.floor(c, S, y, '#d9a066', '#a8683a'); c.strokeStyle = 'rgba(100,55,20,.3)'; c.lineWidth = 2; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * W * 0.06, y); c.lineTo(W / 2 + i * W * 0.14, H); c.stroke(); } const px = toS(0, 0)[0]; c.fillStyle = '#e8748f'; c.beginPath(); c.ellipse(px, S.gy + 8 * V.k, 250 * V.k, 42 * V.k, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(2, 7 * V.k); c.strokeStyle = '#ffe0a8'; c.beginPath(); c.ellipse(px, S.gy + 8 * V.k, 222 * V.k, 33 * V.k, 0, 0, TAU); c.stroke();
      }
      function hall(c, S) {
        const { W, H } = S, m = S.min, y = S.gy - 96 * V.k; c.fillStyle = lg(c, 0, 0, 0, y, '#6a4bb8', '#a884e6', '#e6c3f0'); c.fillRect(0, 0, W, y);
        const win = (x, w) => { const t = S.top + (y - S.top) * 0.16, h = (y - S.top) * 0.62; c.save(); c.beginPath(); c.moveTo(x - w / 2, t + h); c.lineTo(x - w / 2, t + w / 2); c.arc(x, t + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, t + h); c.closePath(); c.fillStyle = lg(c, 0, t, 0, t + h, '#1f2470', '#5a55c8', '#c79be6'); c.fill(); c.clip(); for (let i = 0; i < 12; i++) twinkle(c, x + (P.rnd(i + x) - 0.5) * w, t + h * P.rnd(i + 7 + x) * 0.8, m * 0.014, 0.9, '#fff'); c.lineWidth = m * 0.009; c.strokeStyle = '#ffd98a'; c.beginPath(); c.moveTo(x, t); c.lineTo(x, t + h); c.moveTo(x - w / 2, t + h * 0.5); c.lineTo(x + w / 2, t + h * 0.5); c.stroke(); c.restore(); c.lineWidth = m * 0.016; c.strokeStyle = '#ffcf5c'; c.beginPath(); c.moveTo(x - w / 2, t + h); c.lineTo(x - w / 2, t + w / 2); c.arc(x, t + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w / 2, t + h); c.closePath(); c.stroke(); };
        const col = (x, w) => { c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, '#e8d3b0', '#fffaf0', '#d6bb92'); c.fillRect(x - w / 2, 0, w, y); c.fillStyle = '#ffcf5c'; c.fillRect(x - w * 0.66, y - m * 0.035, w * 1.32, m * 0.035); c.fillRect(x - w * 0.66, S.top * 0.7, w * 1.32, m * 0.03); };
        if (S.land) { for (const x of [0.155, 0.845]) win(W * x, W * 0.13); for (const x of [0.045, 0.265, 0.735, 0.955]) col(W * x, m * 0.075); } else { for (const x of [0.17, 0.83]) win(W * x, W * 0.17); for (const x of [0.02, 0.98]) col(W * x, m * 0.07); }
        // stairs with a red carpet up to the clock
        const sh = (y - S.top) * (S.land ? 0.3 : 0.22), sw = S.land ? W * 0.34 : W * 0.56, n = 7; for (let i = n - 1; i >= 0; i--) { const v = (i + 1) / n, w = lerp(sw, sw * 0.52, i / n), yy = y - sh * v; c.fillStyle = i % 2 ? '#fff4e0' : '#f6e2c6'; c.fillRect(W / 2 - w / 2, yy, w, sh / n + 1); c.fillStyle = 'rgba(140,90,80,.25)'; c.fillRect(W / 2 - w / 2, yy + sh / n - 2, w, 3); c.fillStyle = i % 2 ? '#e0486c' : '#cf3659'; c.fillRect(W / 2 - w * 0.27, yy, w * 0.54, sh / n + 1); }
        S.wall = [W / 2, S.top + (y - sh - S.top) * 0.5, Math.min(m * 0.12, (y - sh - S.top) * 0.4)];
        // floor: shining tiles
        c.fillStyle = lg(c, 0, y, 0, H, '#fbe3ee', '#e7b7d6'); c.fillRect(0, y, W, H - y); const rows = 5; for (let r = 0; r < rows; r++) { const a = Math.pow(r / rows, 1.5), b = Math.pow((r + 1) / rows, 1.5), y0 = lerp(y, H, a), y1 = lerp(y, H, b); for (let i = -9; i < 9; i++) { if ((i + r) % 2) continue; const f = (q, z) => W / 2 + q * W * lerp(0.085, 0.2, z); c.fillStyle = 'rgba(190,120,200,.28)'; c.beginPath(); c.moveTo(f(i, a), y0); c.lineTo(f(i + 1, a), y0); c.lineTo(f(i + 1, b), y1); c.lineTo(f(i, b), y1); c.fill(); } } c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, y, W, Math.max(3, m * 0.007));
      }
      function chandelier(c, x, y, r, t) { c.strokeStyle = '#ffcf5c'; c.lineWidth = Math.max(2, r * 0.07); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y); c.stroke(); const q = c.createRadialGradient(x, y + r * 0.3, 2, x, y + r * 0.3, r * 2.8); q.addColorStop(0, 'rgba(255,244,190,.55)'); q.addColorStop(1, 'rgba(255,244,190,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y + r * 0.3, r * 2.8, 0, TAU); c.fill(); c.lineCap = 'round'; for (const k of [-1, -0.5, 0.5, 1]) { c.beginPath(); c.moveTo(x, y + r * 0.62); c.quadraticCurveTo(x + k * r * 0.9, y + r * 0.8, x + k * r, y + r * 0.2); c.stroke(); c.fillStyle = '#fff'; c.fillRect(x + k * r - r * 0.05, y - r * 0.02, r * 0.1, r * 0.24); c.fillStyle = '#ffb52e'; c.beginPath(); c.ellipse(x + k * r, y - r * 0.12, r * 0.06, r * (0.11 + 0.02 * Math.sin(t * 9 + k * 4)), 0, 0, TAU); c.fill(); } for (let i = 0; i < 5; i++) twinkle(c, x + (i - 2) * r * 0.4, y + r * (0.86 - Math.abs(i - 2) * 0.1), r * 0.17 * (0.7 + 0.3 * Math.sin(t * 4 + i)), 0.9, '#fff'); }

      // ---------- telling ----------
      const len = (s) => 0.9 + s.length * 0.082;
      function tell(list, then) { // sentence after sentence; each may do something when it begins
        const [q, ...rest] = list; if (!q) { if (then) then(); return; } const [text, fn, more = 0] = q; g.say(text); if (fn) fn(); tTell = g.timeout(() => tell(rest, then), (len(text) + more) * 1000);
      }
      const sparks = (x, y, n, sp = 260, up = 1) => { const z = clamp(S.min / 700, 0.6, 1.2); for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-sp, sp), vy: rand(-sp * 1.2 * up, sp * 0.3), g: 330, r: rand(6, 14) * z, col: pick(['#ffe27a', '#fff', '#ff9ccb', '#b9a2ff']), al: 1, life: rand(0.6, 1.3), vr: rand(-5, 5) }); };
      const poke = g.idle(9000, () => {
        if (S.ptr.size) return; const q = { clean: 'البيت مليء بالغبار! ساعديها في التنظيف!', pumpkin: 'حرّكي العصا فوق اليقطينة!', mice: 'والآن حرّكي العصا فوق الفئران!', color: 'والآن سندريلا! اختاري لون فستانها!', dress: 'حرّكي العصا فوق سندريلا!', dance: 'حرّكي إصبعكِ لترقص!', clock: 'دقّت الساعة! اضغطي على الساعة وعدّي!', lost: 'لقد نسيت حذاءها!', match: 'أيّ حذاء يشبه حذاء سندريلا؟' }[phase]; if (q) g.say(q); if (phase === 'color') Sh.hint(pick(GOWNS).k);
      });
      const DUST = { land: [[0.1, 0.42], [0.27, 0.72], [0.1, 0.93], [0.63, 0.2], [0.92, 0.5], [0.74, 0.74], [0.9, 0.95]], port: [[0.16, 0.24], [0.83, 0.3], [0.13, 0.52], [0.86, 0.6], [0.14, 0.84], [0.85, 0.88], [0.5, 0.12]] };
      const dustAt = (q) => { const [u, v] = DUST[S.land ? 'land' : 'port'][q.i]; return [u * S.W, lerp(S.top + S.dust, S.H - S.bot - S.dust, v)]; };

      // ---------- once upon a time ----------
      function begin() {
        const look = LOOKS[nLook++ % LOOKS.length]; D = new Doll({ ...look, hair: { ...look.hair, style: 'braids' } }); D.tieCol = '#c9707f'; D.wear.dress = OLD; D.wear.shoes = OLDSHOE; D.wear.hand = { type: 'broom' }; D.propFront = false; D.x = 0; D.y = -410; D.s = 1; still = 0; puffs.a.length = 0; thought = null; wandK = 0; m = 0; car = hor = mount = 0; walkTo = null; fairy = null; clock = clockTo = count = dance = 0; lost = null; picks = []; fly = null; ribbon = []; guests = []; stars = []; cleaned = 0; if (stop) stop(); stop = null;
        Shoe = pick(SLIPPERS); dust = [0, 1, 2, 3, 4, 5, 6].map((i) => ({ i, hp: 1, hit: 0, id: rand(0, 9) })); phase = 'wait'; g.root.classList.remove('gl-off'); g.progress(0, 7); set('home'); D.setPose('sweep'); D.mood('smile'); g.root.dataset.night = '';
        tell([['كان يا ما كان، فتاة طيبة اسمها سندريلا.', () => { phase = 'clean'; }], ['البيت مليء بالغبار! ساعديها في التنظيف!', () => poke()]]);
      }
      function rub(q, amt) { // dust under the finger
        if (q.hp <= 0) return; q.hp -= amt; q.hit = 1; const [x, y] = dustAt(q); if (Math.random() < 0.4) puffs.add({ kind: 'dot', x: x + rand(-20, 20), y: y + rand(-20, 20), vx: rand(-90, 90), vy: rand(-120, -20), r: rand(4, 9), r1: 1, col: '#b3a89f', al: 0.7, life: 0.6 });
        if (q.hp > 0) return; q.hp = 0; cleaned++; g.progress(cleaned, 7); Sound.pop(); G.chime([72, 74, 76, 77, 79, 81, 84][cleaned - 1], 0.22); for (let i = 0; i < 12; i++) puffs.add({ kind: 'dot', x, y, vx: rand(-190, 190), vy: rand(-190, 120), r: rand(8, 18), r1: 2, col: pick(['#b3a89f', '#cfc5bd']), al: 0.6, life: 0.6 }); sparks(x, y, 14); D.mood('laugh', 1.1); if (cleaned === 3 || cleaned === 5) { g.say(G.cheer()); D.jump(420); }
        if (cleaned === 7) g.timeout(cleanDone, 600);
      }
      function cleanDone() {
        phase = 'wait'; Sound.good(); D.wear.hand = null; D.setPose('cheer', 1.4); D.jump(560); D.mood('love', 2);
        tell([['البيت نظيف! شكراً لكِ!'], ['تريد سندريلا أن تذهب إلى حفلة القصر.', () => { thought = { k: 0, to: 1, what: 'castle' }; D.setPose('hands', 3.2); D.mood('love', 4); [76, 79, 84].forEach((n, i) => G.chime(n, 0.16, i * 0.16)); }], ['لكن فستانها قديم!', () => { thought.what = 'dress'; D.setPose('show', 2.4); D.mood('sad', 3); G.chime(67, 0.16); G.chime(64, 0.16, 0.25); }]], () => {
          thought.to = 0; fairyIn(); tell([['جاءت الجنّية الطيبة، وأعطتكِ العصا السحرية!', () => { D.mood('wow', 3); D.setPose('hands', 2.5); }, 0.6]], () => G.curtain(g, () => { phase = 'pumpkin'; set('garden'); D.x = -330; D.lastX = null; D.hair.ready = false; D.setPose('rest'); D.mood('smile'); fairy.sx = null; m = 0; g.progress(0, 3); wandK = 1; }, () => { still = 0; g.say('حرّكي العصا فوق اليقطينة!'); poke(); }));
        });
      }
      function fairyIn() {
        const f = Doll.item('dress', 'fairy'); fairy = new Doll({ skin: 'fair', eyes: '#7a5ad0', hair: { color: '#e9c8ff', fringe: 'bangs', style: 'buns' }, wear: { dress: { ...f, a: '#ffe0f2', b: '#c08bf5', top: '#cfa2ff', sleeveC: '#ffd6ee', belt: '#ffe27a', beltBow: '#ffd257' }, shoes: { type: 'ballet', a: '#ffc4e0' }, wings: Doll.item('wings', 'fairy'), head: Doll.item('head', 'tiara'), hand: Doll.item('hand', 'wand') } });
        fairy.propFront = true; fairy.s = 1; fairy.x = 0; fairy.y = 0; fairy.setPose({ aL: 1.1, bL: 0.3, aR: 1.9, bR: 0.5, hL: 0.12, kL: -0.4, hR: 0.1, kR: -0.2 }); fairy.mood('happy'); fairy.sx = null; Sound.sparkle(); [84, 88, 91, 96].forEach((n, i) => G.chime(n, 0.12, i * 0.13)); wandAt = null; g.timeout(() => { wandK = 0.001; Sound.whoosh(); }, 1500);
      }
      const fairySpot = () => (scene === 'garden' ? (S.land ? [phase === 'color' || phase === 'dress' || phase === 'dressed' ? Math.max(S.W * 0.1, toS(-590, 0)[0]) : phase === 'leave' ? S.W * 0.1 : toS(-152, 0)[0], S.top + S.min * 0.11, 0.31] : [S.W * 0.16, S.top + S.H * 0.12, 0.3]) : [S.W * (S.land ? 0.3 : 0.2), S.top + (S.gy - S.top) * (S.land ? 0.24 : 0.16), S.land ? 0.4 : 0.34]);

      // ---------- magic ----------
      function magic(p, amt) {
        const T = TARGET[phase]; if (!T) return; const [x, y] = toS(T[0], T[1]), R = Math.max(T[2] * V.k, S.min * 0.17); if (Math.hypot(p.x - x, p.y - y) > R * 1.15) return; const was = Math.floor(m * 7); m = Math.min(1, m + amt); still = 0; if (Math.floor(m * 7) > was) { G.chime([72, 74, 76, 79, 81, 84, 86][was % 7], 0.18); fairy.mood('laugh', 0.8); } if (m >= 1) change();
      }
      function boom(x, y) { flash = 1; flashAt = toS(x, y); sparks(flashAt[0], flashAt[1], 46, 520); FX.ring && FX.ring(flashAt[0], flashAt[1]); Sound.sparkle(); [72, 76, 79, 84, 88, 91].forEach((n, i) => G.chime(n, 0.2, i * 0.07)); fairy.twirl(1, 1); fairy.mood('love', 2); }
      function change() {
        const was = phase; phase = 'wait'; m = 0; const T = TARGET[was]; boom(T[0], T[1]); poke();
        if (was === 'pumpkin') { car = 0.001; g.progress(1, 3); D.mood('wow', 1.6); D.setPose('cheer', 1.6); D.jump(480); tell([['صارت اليقطينة عربةً ذهبية!', null, 0.3]], () => { phase = 'mice'; still = 0; g.say('والآن حرّكي العصا فوق الفئران!'); }); } else if (was === 'mice') { hor = 0.001; g.progress(2, 3); D.mood('laugh', 2); D.setPose('cheer', 1.6); horses.forEach((u, i) => { u.hopV = 520 + i * 90; u.happy = 1.5; u.H.ready = false; }); g.timeout(() => App.SFX.play('horse', { vol: 0.7 }), 500); tell([['صارت الفئران خيولاً بيضاء!', null, 0.9]], () => { phase = 'color'; still = 0; g.say('والآن سندريلا! اختاري لون فستانها!'); choose(); }); } else {
          D.wear.dress = Gown.dress; D.wear.shoes = { ...glass, ...Shoe }; D.wear.head = Doll.item('head', 'tiara'); D.wear.neck = Doll.item('neck', 'pearls'); D.hair.setStyle('buns'); D.tieCol = '#ffd257'; D.twirl(2, 1); D.mood('love', 4); g.progress(3, 3); phase = 'dressed'; Sound.win(); tell([['يا له من فستان رائع!', null, 0.4]], () => { g.clear(tGo); tGo = g.timeout(leave, 1500); });
        }
      }
      function choose() {
        Sh.show(GOWNS.map((q) => ({ ...q, draw: (c) => G.ICON.dress(c, q.dress) })), (q) => {
          Gown = q; Sound.pop(); if (phase === 'color') { phase = 'dress'; m = 0; still = 0; g.say(q.n + ' ' + 'حرّكي العصا فوق سندريلا!'); } else if (phase === 'dress') g.say(q.n); else if (phase === 'dressed') { D.wear.dress = q.dress; D.twirl(1, 1); g.say(q.n); const [x, y] = toS(D.x, -150); sparks(x, y, 24); G.chime(84, 0.2); g.clear(tGo); tGo = g.timeout(leave, 2600); } poke();
        }, {});
      }
      function leave() {
        if (phase !== 'dressed') return; phase = 'leave'; Sh.hide(); walkTo = [120, () => { mount = 0.001; const [x, y] = toS(120, -250); sparks(x, y, 26); Sound.sparkle(); g.timeout(() => G.curtain(g, () => { phase = 'ride'; set('ride'); fairy = null; wandK = 0; tRide = 0; scroll = 0; stars = []; tStar = 0.6; horses.forEach((u) => { u.H.ready = false; }); g.progress(0, 0); }, () => { stop = G.music(g, 'minuet', 0.25, 0.12); }), 900); }]; g.say('هيا إلى القصر!'); App.SFX.play('horse', { vol: 0.5 });
      }

      // ---------- the ball ----------
      function arrive() {
        if (phase !== 'ride') return; phase = 'wait'; G.curtain(g, () => {
          set('ball'); if (stop) stop(); stop = null; mount = 0; D.x = 0; D.y = -410; D.lastX = null; D.hair.ready = false; D.setPose('open'); D.mood('happy'); const cs = shuffle([0, 1, 2, 3, 4]).slice(0, 2), ds = shuffle(GOWNS.filter((q) => q.k !== Gown.k)); guests = cs.map((k, i) => { const d = G.make(G.CAST[k], { hair: { style: i ? 'pony' : 'pigs' } }); d.wear.dress = ds[i].dress; d.wear.shoes = Doll.item('shoes', 'gold'); d.wear.head = Doll.item('head', i ? 'bow' : 'wreath'); d.s = 1; d.side = i ? 1 : -1; d.x = 0; d.y = -410; return d; });
        }, () => { stop = G.music(g, 'waltz', 0.27, 0.13); tell([['وصلت سندريلا إلى القصر!', () => { D.setPose('curtsy', 1.6); G.applause(2, 0.08); }]], () => { phase = 'dance'; dance = 0; still = 0; g.progress(0, 10); g.say('حرّكي إصبعكِ لترقص!'); poke(); }); });
      }
      function danceDone() { phase = 'wait'; D.twirl(2, 1); D.mood('love', 2); Sound.good(); g.say(G.cheer()); G.applause(2, 0.09); if (stop) stop(); stop = null; ribbon = []; g.timeout(() => { bell(); clockTo = 1; count = 0; g.progress(0, 0); walkTo = [S.land ? -(S.W * 0.3) / V.k : 0, () => { D.setPose('hands'); D.mood('wow', 2); }]; g.say('دقّت الساعة! اضغطي على الساعة وعدّي!'); g.timeout(() => { phase = 'clock'; still = 0; poke(); }, 900); }, 2200); }
      function strike() {
        if (count >= 12) return; count++; struck = 1; still = 0; bell(); g.say(COUNT[count - 1]); sparks(S.cx, S.cy, 6, 300); if (count < 12) return; phase = 'wait'; D.mood('wow', 3); g.timeout(() => tell([['انتصف الليل! أسرعي إلى البيت يا سندريلا!', () => { clockTo = 0; g.timeout(run, 1200); }, 0.4]]), 1500);
      }
      function run() { const x0 = S.land ? 0 : -20; walkTo = [x0, () => { D.wear.bare = 1; lost = { x: x0 + 30, y: -60, vy: -520, on: false }; Sound.pop(); walkTo = [(S.W * 0.5) / V.k + 220, () => { D.gone = true; g.say('لقد نسيت حذاءها!'); phase = 'lost'; still = 0; poke(); }, 1.25]; }, 1.25]; }
      function takeShoe() { if (phase !== 'lost') return; phase = 'wait'; lost.vy = -900; lost.on = true; Sound.sparkle(); G.chime(84, 0.2); G.chime(91, 0.2, 0.12); const [x, y] = toS(lost.x, -50); sparks(x, y, 26); g.timeout(() => G.curtain(g, matching, () => { g.say('أيّ حذاء يشبه حذاء سندريلا؟'); phase = 'match'; still = 0; poke(); }), 900); }
      function matching() {
        lost = null; D.gone = false; D.wear.dress = OLD; D.wear.shoes = OLDSHOE; D.wear.bare = null; D.wear.head = D.wear.neck = null; D.hair.setStyle('braids', true); D.tieCol = '#c9707f'; D.x = 0; D.setPose('rest'); D.mood('smile'); guests = []; set('shoe'); D.hair.ready = false;
        const no = shuffle(SLIPPERS.filter((q) => q.a !== Shoe.a)).sort((a, b) => (a.orn === Shoe.orn) - (b.orn === Shoe.orn)).slice(0, 2); picks = shuffle([{ q: Shoe, ok: true }, ...no.map((q) => ({ q }))]); picks.forEach((k) => { k.sh = 0; k.k = 0; });
      }
      const pickAt = (i) => (S.land ? [lerp(0.47, 0.88, i / 2) * S.W, S.top + (S.H - S.top) * 0.7, Math.min(S.W * 0.085, S.min * 0.15)] : [lerp(0.19, 0.81, i / 2) * S.W, S.top + (S.gy - S.top) * 0.42 - Math.min(S.W * 0.135, (S.gy - S.top) * 0.105), Math.min(S.W * 0.135, (S.gy - S.top) * 0.105)]), sample = () => (S.land ? [S.W * 0.675, S.top + (S.H - S.top) * 0.26, Math.min(S.W * 0.11, S.min * 0.18)] : [S.W * 0.5, S.top + Math.min(S.W * 0.16, (S.gy - S.top) * 0.1) * 0.72, Math.min(S.W * 0.16, (S.gy - S.top) * 0.1)]);
      function choice(i) {
        const k = picks[i]; if (phase !== 'match' || !k) return; still = 0; if (!k.ok) { k.sh = 1; Sound.oops(); g.say('ليس هذا! حاولي مرة ثانية!'); D.mood('sad', 1); return; }
        phase = 'wait'; const [x, y] = pickAt(i); Sound.good(); sparks(x, y, 24); fly = { t: 0, x, y, r: pickAt(i)[2] / 100 }; k.gone = true; D.mood('wow', 1.4); g.say('هذا هو حذاؤها!'); g.timeout(() => {
          D.wear.shoes = { ...glass, ...Shoe }; D.wear.dress = Gown.dress; D.wear.head = Doll.item('head', 'crown'); D.wear.neck = Doll.item('neck', 'pearls'); D.hair.setStyle('buns'); D.tieCol = '#ffd257'; D.twirl(2, 1); D.jump(620); D.mood('love', 5); const [a, b] = toS(D.x, -200); flash = 1; flashAt = [a, b]; sparks(a, b, 46, 520); Sound.win(); FX.confetti(70);
        }, 1300); g.timeout(() => G.curtain(g, ending), 4300);
      }
      function ending() {
        phase = 'wait'; set('ball'); D.x = 0; D.lastX = null; D.hair.ready = false; D.setPose('open'); D.mood('happy'); const cs = shuffle([0, 1, 2, 3, 4]).slice(0, 2), ds = shuffle(GOWNS.filter((q) => q.k !== Gown.k)); guests = cs.map((k, i) => { const d = G.make(G.CAST[k], { hair: { style: i ? 'pony' : 'pigs' } }); d.wear.dress = ds[i].dress; d.wear.shoes = Doll.item('shoes', 'gold'); d.wear.head = Doll.item('head', i ? 'bow' : 'wreath'); d.s = 1; d.side = i ? 1 : -1; d.x = 0; d.y = -410; return d; });
        g.timeout(() => { D.setPose('cheer', 2.2); D.twirl(1, 1); G.applause(4, 0.1); FX.fireworks(4); guests.forEach((d) => { d.setPose('cheer', 3); d.jump(420); }); }, 1100); g.timeout(() => { tell([['وعاشت سندريلا في القصر سعيدة!', null, 0.6]], () => {
          phase = 'photo'; g.root.classList.add('gl-off'); D.setPose('hands'); g.timeout(() => { const h = Math.min(S.H, 640 * V.k), w = Math.min(S.W, h * 1.25), x = (S.W - w) / 2, y = clamp(S.gy + 44 * V.k - h, 0, S.H - h); G.photo(g, S, { rect: { x, y, w, h }, text: 'النهاية السعيدة!', then: () => G.curtain(g, begin) }); }, 700);
        }); }, 1300);
      }

      // ---------- fingers ----------
      function down(p) {
        if (!D) return; poke(); still = 0; wandAt = null;
        if (phase === 'clean') { let hit = false; for (const q of dust) { const [x, y] = dustAt(q); if (q.hp > 0 && Math.hypot(p.x - x, p.y - y) < S.dust * 1.7) { rub(q, 0.28); hit = true; } } if (!hit) greet(p); } else if (TARGET[phase]) magic(p, 0.09); else if (phase === 'ride') { if (!catchStar(p)) { const w = toW(p.x, p.y); if (w[1] < 40 && w[1] > -520 && w[0] > 380) { horses.forEach((u, i) => { if (u.hop <= 0) u.hopV = 620 + i * 60; }); Sound.whoosh(); } } } else if (phase === 'clock') { if (Math.hypot(p.x - S.cx, p.y - S.cy) < S.cr * 1.25) strike(); } else if (phase === 'lost') { const [x, y] = toS(lost.x, -40); if (Math.hypot(p.x - x, p.y - y) < Math.max(S.min * 0.16, 130 * V.k)) takeShoe(); } else if (phase === 'match') { const i = [0, 1, 2].map((i) => [Math.hypot(p.x - pickAt(i)[0], p.y - pickAt(i)[1]), i]).sort((a, b) => a[0] - b[0])[0]; if (i[0] < pickAt(0)[2] * 1.35) choice(i[1]); else greet(p); } else greet(p);
      }
      function greet(p) { const w = toW(p.x, p.y); puffs.add({ kind: 'twinkle', x: p.x, y: p.y, r: 16, col: '#fff', life: 0.5 }); if (!D.gone && !mount && Math.abs(w[0] - D.x) < 120 && w[1] > -540) { D.mood('laugh', 1); D.jump(360); Sound.pop(); } else G.chime(pick([72, 76, 79, 84]), 0.1); }
      function move(p) {
        if (!D) return; const d = Math.hypot(p.vx, p.vy); if (phase === 'clean') { for (const q of dust) { const [x, y] = dustAt(q); if (q.hp > 0 && Math.hypot(p.x - x, p.y - y) < S.dust * 1.5) rub(q, (Math.hypot(p.x - (p.lx || p.x), p.y - (p.ly || p.y))) / (S.min * 0.5)); } } else if (TARGET[phase]) magic(p, Math.hypot(p.x - (p.lx || p.x), p.y - (p.ly || p.y)) / (S.min * 2.6)); else if (phase === 'ride') catchStar(p); p.lx = p.x; p.ly = p.y; if (d > 2) still = 0;
      }
      function up(p) { poke(); wandAt = { x: p.x, y: p.y, t: 0 }; }
      function catchStar(p) { const q = stars.find((a) => !a.got && Math.hypot(p.x - a.x, p.y - a.y) < Math.max(a.r * 2, S.min * 0.09)); if (!q) return false; q.got = true; G.chime(pick([79, 81, 84, 86, 88]), 0.22); sparks(q.x, q.y, 14); D.mood('laugh', 1); return true; }

      // ---------- every frame ----------
      function tick(dt) {
        if (!D) return; still += dt; puffs.step(dt); const p = [...S.ptr.values()][0], t = S.t; view = cam(); const e = 1 - Math.exp(-dt * 3.2); V.x = lerp(V.x, view.x, e); V.k = lerp(V.k, view.k, e); flash = Math.max(0, flash - dt * 1.5); struck = Math.max(0, struck - dt * 2.6); clock += (clockTo - clock) * (1 - Math.exp(-dt * 4)); if (thought) thought.k += (thought.to - thought.k) * (1 - Math.exp(-dt * 6)); m = Math.max(0, m - (TARGET[phase] && !p ? dt * 0.03 : 0));
        if (car) car = Math.min(1, car + dt * 1.6); if (hor) hor = Math.min(1.4, hor + dt * 1.6); if (mount) mount = Math.min(1, mount + dt * 3); if (wandK && wandK < 1) wandK = Math.min(1, wandK + dt * 0.9); if (wandAt) wandAt.t += dt; for (const q of dust) q.hit = Math.max(0, q.hit - dt * 3); for (const q of picks) { q.sh = Math.max(0, q.sh - dt * 1.6); q.k = Math.min(1, q.k + dt * 2.4); } if (fly) { fly.t += dt / 1.3; if (fly.t >= 1) fly = null; }
        if (lost) { lost.vy += 2300 * dt; lost.y += lost.vy * dt; if (lost.y > -30 && !lost.on) { lost.y = -30; if (lost.vy > 120) Sound.tone({ freq: 1500, slide: 1900, dur: 0.12, vol: 0.1 }); lost.vy *= -0.4; if (Math.abs(lost.vy) < 60) lost.vy = 0; } }
        // sparkles from the wand
        if (p && (TARGET[phase] || phase === 'ride') && Math.random() < 0.8) puffs.add({ kind: pick(['star', 'twinkle', 'dot']), x: p.x + rand(-10, 10), y: p.y + rand(-10, 10), vx: rand(-60, 60), vy: rand(-20, 120), g: 160, r: rand(4, 11), col: pick(['#ffe27a', '#fff', '#ffb3dd', '#c9a4ff']), life: 0.8, vr: 4 });
        if (m > 0.02 && TARGET[phase]) { const T = TARGET[phase], n = m * 60 * dt; for (let i = 0; i < 3; i++) if (Math.random() < n) { const a = rand(0, TAU), [x, y] = toS(T[0] + Math.cos(a) * T[2] * 0.8, 0); puffs.add({ kind: pick(['star', 'twinkle']), x, y, vy: rand(-260, -120), vx: Math.cos(a) * -30, r: rand(5, 11), col: pick(['#ffe27a', '#fff', '#ffb3dd']), life: 1, vr: 3 }); } }
        // she walks or runs
        if (walkTo) { const [x, fn, q = 1] = walkTo, d = x - D.x, v = 430 * q * dt; if (Math.abs(d) <= v) { D.x = x; walkTo = null; D.setPose('rest'); if (fn) fn(); } else { D.x += Math.sign(d) * v; const a = Math.sin(t * 17 * q) * 0.42 * q; D.goal = { aL: 0.55 + a * 0.5, bL: 0.5, aR: 0.55 - a * 0.5, bR: 0.5, hL: Math.max(0, a) * 0.6, kL: -Math.max(0, a) * 1.1, hR: Math.max(0, -a) * 0.6, kR: -Math.max(0, -a) * 1.1 }; D.poseSpeed = 20; D.poseName = 'run'; D.poseT = 0; D.tilt = Math.sign(d) * 0.05; if ((hoof -= dt) < 0) { hoof = 0.19 / q; Sound.tone({ freq: 240, slide: 170, dur: 0.05, vol: 0.05 }); } } } else D.tilt = 0;
        if (scene === 'home') { if (phase === 'clean' || (dust.length && cleaned < 7)) { const a = Math.sin(t * 3.4); D.goal = { aL: 0.75, bL: -1.1, aR: 0.5 + a * 0.28, bR: -0.5 - a * 0.1 }; D.poseSpeed = 12; D.poseT = 0; D.tilt = a * 0.03; } if (p) D.look((p.x - S.W / 2) / V.k + V.x, (p.y - S.gy) / V.k); else D.look(null); } else if (scene === 'garden') { const T = TARGET[phase]; if (p) { const w = toW(p.x, p.y); D.look(w[0], w[1]); } else if (T && phase !== 'dress') D.look(T[0], T[1]); else D.look(null); } else if (phase === 'dance' && p) { const w = toW(p.x, p.y); D.look(w[0], w[1]); } else if (phase === 'clock') { const w = toW(S.cx, S.cy); D.look(w[0], w[1]); } else if (phase === 'match') { const w = toW(S.W * 0.6, S.H * (S.land ? 0.5 : 0.2)); D.look(w[0], w[1]); } else D.look(null);
        if (phase === 'dance') {
          ribbon.forEach((q) => { q.t += dt; }); ribbon = ribbon.filter((q) => q.t < 0.8); if (p) { const v = Math.hypot(p.vx, p.vy); ribbon.push({ x: p.x, y: p.y, t: 0 }); const lim = (S.W * 0.5) / V.k - 130, X = clamp(toW(p.x, p.y)[0], -lim, lim), d = X - D.x, mv = clamp(d * 5, -760, 760) * dt; D.x += mv; if (v > 0.5) { still = 0; dance += v / (S.min * 6); spinAcc += v; if (spinAcc > S.min * 0.75 && D.spinTo == null) { spinAcc = 0; D.twirl(1, Math.sign(mv) || 1); D.mood('laugh', 1); Sound.noise({ dur: 0.18, vol: 0.05, freq: 1000, q: 1.2 }); } const n = Math.floor(dance * 10); if (n > S.dn) { G.chime([72, 74, 76, 79, 81, 84, 86, 88, 91, 93][n - 1] || 84, 0.16); const [x, y] = toS(D.x, -200); sparks(x, y, 8); } S.dn = n; g.progress(Math.min(10, n), 10); if (Math.random() < 0.35) puffs.add({ kind: pick(['heart', 'twinkle', 'note']), ch: pick(['♪', '♫']), x: toS(D.x, 0)[0] + rand(-80, 80) * V.k, y: S.gy - rand(0, 300) * V.k, vy: -60, r: rand(6, 12), col: pick(['#ff7fb5', '#ffe27a', '#fff']), life: 1 }); if (dance >= 1) { S.dn = 0; danceDone(); } } }
          if (phase === 'dance' && D.spinTo == null) { const a = Math.sin(t * 5.4); D.goal = { aL: 1.25 + a * 0.2, bL: 0.3, aR: 1.25 - a * 0.2, bR: 0.3, hL: Math.max(0, a) * 0.2, kL: 0, hR: Math.max(0, -a) * 0.2, kR: 0 }; D.poseSpeed = 9; D.poseT = 0; }
        }
        if (scene === 'ride') {
          tRide += dt; const v = 560 * clamp(tRide / 1.2, 0, 1); scroll += v * dt; rot += (v / 80) * dt; if ((hoof -= dt) < 0) { hoof = 0.17; Sound.tone({ freq: rand(420, 560), slide: 300, dur: 0.035, vol: 0.045 }); } if ((tStar -= dt) < 0 && tRide < 8) { tStar = rand(0.7, 1.15); const r = S.min * 0.05; stars.push({ x: S.W + r * 2, y: lerp(S.top + r * 1.6, S.gy - 520 * V.k - r, rand(0, 1)), r, id: rand(0, 9), v: S.W * rand(0.2, 0.28) + 40 }); } stars.forEach((q) => { q.x -= q.v * dt; }); stars = stars.filter((q) => q.x > -80 && !q.got); if (tRide > 10) arrive();
        }
        horses.forEach((u, i) => { if (!hor && scene !== 'ride') return; if (scene === 'ball' || scene === 'shoe') return; u.gallop = scene === 'ride' ? clamp(tRide / 1.2, 0, 1) : 0; u.H.wind = scene === 'ride' ? (x, y, z, k, j) => { const n = Math.sin(t * 9 + k.ph * 4 + j * 0.6); return [-4600 * (0.7 + 0.3 * n), -1500 + n * 1400, 0]; } : null; u.update(dt); });
        D.update(dt); if (mount) { D.x = 0; } guests.forEach((d, i) => { if (d.poseT <= 0) d.setPose(Math.sin(t * 2.2 + i * 2) > 0 ? 'open' : 'rest', 0, 3); d.tilt = Math.sin(t * 2.6 + i) * 0.05; d.update(dt); });
        if (fairy) { const [x, y, k] = fairySpot(); if (fairy.sx == null) { fairy.sx = scene === 'home' ? S.W * 1.1 : x; fairy.sy = scene === 'home' ? S.top : y; } fairy.sx = lerp(fairy.sx, x + Math.sin(t * 0.9) * S.min * 0.03, 1 - Math.exp(-dt * 2.4)); fairy.sy = lerp(fairy.sy, y + Math.sin(t * 1.7) * S.min * 0.022, 1 - Math.exp(-dt * 2.4)); fairy.k = k * S.min / 640; fairy.look(p ? (p.x - fairy.sx) : 200, p ? (p.y - fairy.sy) : 160); fairy.update(dt); if (Math.random() < 0.25) puffs.add({ kind: 'twinkle', x: fairy.sx + rand(-40, 40), y: fairy.sy + rand(20, 150) * fairy.k, vy: 40, r: rand(5, 10), col: pick(['#fff', '#ffe27a', '#ffc4e6']), life: 0.9 }); }
      }
      const pop = (k) => { k = clamp(k, 0, 1); return 1 + 2.4 * Math.pow(k - 1, 3) + 1.4 * Math.pow(k - 1, 2); };
      const world = (c, fn) => { c.save(); c.translate(S.W / 2, S.gy); c.scale(V.k, V.k); c.translate(-V.x, 0); fn(); c.restore(); };
      function team(c, t, inRide) { // the carriage and its horses
        const bob = inRide ? Math.sin(t * 15) * 3 : 0; if (hor || inRide) for (const i of [1, 0]) { const k = inRide ? 1 : pop(hor - i * 0.25); if (k <= 0.02) continue; c.save(); c.translate(i ? 700 : 610, i ? -34 : 0); c.scale(k * 0.9, k * 0.9); horses[i].draw(c); if (!i || inRide) { c.strokeStyle = '#a8432f'; c.lineWidth = 9; c.beginPath(); c.moveTo(-120, -160 - horses[i].hop); c.quadraticCurveTo(-190, -150, i ? -420 : -330, -112); c.stroke(); } c.restore(); }
        if (car || inRide) { const k = inRide ? 1 : pop(car); c.save(); c.translate(120, bob); c.scale(k, k); carriage(c, t, rot, mount || inRide ? (c) => { c.save(); c.translate(0, -262); c.scale(0.52, 0.52); D.x = 0; const y = D.y; D.y = 0; D.draw(c, { legs: false, shadow: false }); D.y = y; c.restore(); } : null); c.save(); c.translate(232, -118); c.scale(0.82, 0.82); mouse(c, t, { hat: true, sit: true }); c.restore(); c.restore(); }
      }
      function draw(c) {
        if (!D) return; const t = S.t, p = [...S.ptr.values()][0], T = TARGET[phase], z = clamp(S.min / 760, 0.52, 1.15);
        if (scene === 'garden') {
          world(c, () => { // a fence, bushes, then everybody
            c.lineJoin = 'round'; for (let x = -900; x < 1500; x += 62) { c.fillStyle = '#8f7fd0'; c.beginPath(); c.moveTo(x, -28); c.lineTo(x, -108); c.lineTo(x + 18, -128); c.lineTo(x + 36, -108); c.lineTo(x + 36, -28); c.closePath(); c.fill(); } c.fillStyle = '#7a6bc0'; c.fillRect(-900, -88, 2400, 13); for (const [x, r] of [[-640, 86], [-90, 60], [420, 70], [930, 92], [1160, 70]]) { c.fillStyle = '#3f8a70'; for (const [a, b, q] of [[0, 0.5, 1], [-0.9, 0.35, 0.7], [0.9, 0.35, 0.72]]) { c.beginPath(); c.arc(x + a * r, -b * r, q * r * 0.8, 0, TAU); c.fill(); } for (let i = 0; i < 6; i++) flower(c, x + (P.rnd(i + r) - 0.5) * r * 2.2, -r * (0.2 + P.rnd(i + x) * 0.9), 10, ['#ff9fd0', '#fff', '#ffe27a'][i % 3], '#ffe9a0', 5, i); }
            const sh = T ? Math.sin(t * 40) * m * 7 : 0;
            if (!car) { c.save(); c.translate(120 + (phase === 'pumpkin' ? sh : 0), 0); const q = 1 + (phase === 'pumpkin' ? m * 0.25 : 0) + Math.sin(t * 2) * 0.012; c.scale(2 - q > 0.7 ? 2 - q + (q - 1) * 2 : 1, q); pumpkin(c, t, phase === 'pumpkin' ? m : 0); c.restore(); }
            if (!hor) { for (const [i, x, y, k] of [[1, 706, -26, 0.95], [0, 588, 0, 1.12]]) { c.save(); c.translate(x + (phase === 'mice' ? sh : 0), y - Math.abs(Math.sin(t * 3 + i * 1.3)) * (phase === 'mice' ? 16 + m * 40 : 5)); c.scale(k * (1 + (phase === 'mice' ? m * 0.3 : 0)), k * (1 + (phase === 'mice' ? m * 0.3 : 0))); mouse(c, t + i, { id: i }); c.restore(); } }
            team(c, t, false); if (!mount) D.draw(c);
          });
          if (T) { const [x, y] = toS(T[0], T[1]), R = T[2] * V.k; if (m > 0.01) { const q = c.createRadialGradient(x, y, R * 0.1, x, y, R * 1.25); q.addColorStop(0, `rgba(255,250,200,${0.75 * m})`); q.addColorStop(1, 'rgba(255,250,200,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, R * 1.25, 0, TAU); c.fill(); } for (let i = 0; i < 10; i++) { const a = t * (1.4 + m * 5) + (i * TAU) / 10, r = R * (1 - m * 0.25); twinkle(c, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, (10 + m * 14) * z, 0.5 + 0.5 * Math.sin(t * 6 + i * 2), i % 3 ? '#ffe27a' : '#fff'); } }
        } else if (scene === 'ride') {
          const w = S.W, y = S.gy, mn = S.min, near = clamp(tRide / 9, 0, 1); c.fillStyle = '#4d46a8'; c.beginPath(); c.ellipse(w * 0.8, y, w * 0.55, mn * 0.24, 0, 0, TAU); c.fill(); P.castle(c, w * (S.land ? 0.82 : 0.76), y - mn * 0.17, mn * lerp(0.2, 0.46, near), '#9c86ea', '#ffe68a'); c.fillStyle = '#433f98'; c.beginPath(); c.moveTo(0, y); for (let i = 0; i <= 24; i++) c.lineTo((i / 24) * w, y - mn * (0.1 + 0.035 * Math.sin(i * 0.9 + scroll * 0.0016) + 0.02 * Math.sin(i * 2.1 + scroll * 0.0023))); c.lineTo(w, y); c.fill();
          const tree = (sp, gap, s, col, yy) => { const n = Math.ceil(w / gap) + 2, o = (scroll * V.k * sp) % (gap * 1000), i0 = Math.floor(o / gap); for (let i = 0; i < n; i++) { const id = i0 + i, x = id * gap - o + (P.rnd(id) - 0.5) * gap * 0.4; P.pine(c, x, yy, s * (0.8 + 0.4 * P.rnd(id + 7)), col); } }; tree(0.3, mn * 0.22, mn * 0.2, '#3b5f9a', y - mn * 0.03); tree(0.55, mn * 0.46, mn * 0.3, '#2f7a78', y + 2);
          c.fillStyle = lg(c, 0, y - mn * 0.02, 0, S.H, '#4f9a78', '#357066', '#27506a'); c.fillRect(0, y - mn * 0.03, w, S.H); c.fillStyle = lg(c, 0, y - 20 * V.k, 0, y + 90 * V.k, '#e9cf9c', '#c9a878'); c.fillRect(0, y - 22 * V.k, w, 104 * V.k); c.fillStyle = 'rgba(150,110,70,.45)'; for (let i = 0; i < 14; i++) { const gap = w / 10, x = ((((i * gap - scroll * V.k) % (gap * 14)) + gap * 14) % (gap * 14)) - gap; c.beginPath(); c.ellipse(x, y + (14 + (i % 3) * 22) * V.k, 24 * V.k, 6 * V.k, 0, 0, TAU); c.fill(); }
          world(c, () => team(c, t, true)); for (let i = 0; i < 16; i++) { const gap = Math.max(70, w / 9), x = ((((i * gap * 0.93 - scroll * V.k * 1.35) % (gap * 15)) + gap * 15) % (gap * 15)) - gap, yy = y + 118 * V.k + (i % 3) * mn * 0.03; flower(c, x, yy, mn * 0.02, ['#ff9fd0', '#fff', '#ffe27a', '#c4adff'][i % 4], '#ffe9a0', 5, i); }
          stars.forEach((q) => G.smileStar(c, q.x, q.y + Math.sin(t * 3 + q.id) * 8, q.r, t, q.id));
        } else {
          if (scene === 'ball') {
            const r = S.min * 0.075; for (const x of S.land ? [0.37, 0.63] : [0.2, 0.8]) chandelier(c, S.W * x, S.top + S.min * (S.land ? 0.05 : 0.02), r, t); if (S.wall && clock < 0.02) dial(c, S.wall[0], S.wall[1], S.wall[2], t, 0);
            for (const d of guests) { const gx = S.land ? 0.36 : 0.36, k = S.land ? 0.8 : 0.62; c.save(); c.translate(S.W * (0.5 + d.side * gx), S.gy - 52 * V.k); c.scale(V.k * k, V.k * k); d.draw(c); c.restore(); }
          }
          if (scene === 'home') { for (const q of dust) if (q.hp > 0) { const [x, y] = dustAt(q); c.save(); c.globalAlpha = 0.5 * q.hp; c.fillStyle = '#9c8f83'; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i * 0.9 + q.id, r = S.dust * (0.7 + 0.25 * P.rnd(i + q.i * 9)); c.moveTo(x + Math.cos(a) * r + S.dust * 0.6, y + Math.sin(a) * r * 0.8); c.arc(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, S.dust * 0.6, 0, TAU); } c.fill(); c.restore(); } }
          if (!D.gone) world(c, () => D.draw(c));
          if (scene === 'home') { for (const q of dust) if (q.hp > 0) { const [x, y] = dustAt(q); c.save(); c.translate(x + Math.sin(t * 50) * q.hit * 5, y); const s = 0.62 + 0.38 * q.hp, dx = p ? clamp((p.x - x) / 120, -1, 1) : Math.sin(t + q.id), dy = p ? clamp((p.y - y) / 120, -1, 1) : 0; c.scale(s, s); bunny(c, S.dust, t, q.hp, dx, dy, q.id); c.restore(); } if (thought && thought.k > 0.02) { const [hx, hy] = toS(0, -500), w = S.min * (S.land ? 0.36 : 0.42), h = w * 0.78, x = S.land ? S.W * 0.5 + S.W * 0.22 : S.W * 0.5, y = S.land ? S.top + h * 0.62 : Math.max(S.top + h * 0.56, hy - h * 0.86); c.save(); if (G.bubble(c, x, y, w, h, S.land ? hx + 110 * V.k : hx + 40 * V.k, S.land ? hy + 40 * V.k : hy + 8, { think: true, k: thought.k, line: '#c9a4ff' })) { if (thought.what === 'castle') { c.save(); rr(c, x - w * 0.46, y - h * 0.45, w * 0.92, h * 0.9, h * 0.28); c.clip(); c.fillStyle = lg(c, 0, y - h / 2, 0, y + h / 2, '#4a4fb8', '#e0a8ec'); c.fillRect(x - w / 2, y - h / 2, w, h); for (let i = 0; i < 9; i++) twinkle(c, x + (P.rnd(i) - 0.5) * w * 0.9, y - h * 0.4 + P.rnd(i + 5) * h * 0.4, w * 0.035, 0.5 + 0.5 * Math.sin(t * 4 + i), '#fff'); P.castle(c, x, y + h * 0.4, h * 0.6, '#ffb9e0', '#fff3a8'); c.restore(); } else { c.save(); c.translate(x, y); c.scale(h / 118, h / 118); G.ICON.dress(c, OLD); c.restore(); } } c.restore(); } }
          if (lost && lost.y < 400) { const [x, y] = toS(lost.x, lost.y); c.save(); c.translate(x, y); c.scale(V.k * 0.62, V.k * 0.62); slipper(c, Shoe, t, true); c.restore(); }
          if (scene === 'shoe') { const [x, y, r] = sample(); c.save(); c.translate(x, y + r * 0.62); cushion(c, r * 1.35, r * 0.5, '#9a5cf0'); c.restore(); c.save(); c.translate(x, y - r * 0.02); c.scale(r / 100, r / 100); slipper(c, Shoe, t, true); c.restore(); picks.forEach((k, i) => { const [a, b, q] = pickAt(i), s = pop(k.k - i * 0.0); c.save(); c.translate(a + Math.sin(t * 40) * k.sh * 7, b); c.scale(s, s); rr(c, -q * 1.12, -q * 0.98, q * 2.24, q * 1.96, q * 0.4); c.fillStyle = 'rgba(255,255,255,.82)'; c.fill(); c.lineWidth = Math.max(3, q * 0.06); c.strokeStyle = '#ffb3d6'; c.stroke(); if (!k.gone) { c.scale(q / 112, q / 112); slipper(c, k.q, t + i, false); } c.restore(); }); if (fly) { const [a, b] = toS(D.x, -30), k = ease(clamp(fly.t, 0, 1)); c.save(); c.translate(lerp(fly.x, a, k), lerp(fly.y, b, k) - Math.sin(k * Math.PI) * S.min * 0.2); c.rotate(Math.sin(k * Math.PI) * -0.5); const s = lerp(fly.r, V.k * 0.3, k); c.scale(s, s); slipper(c, Shoe, t, true); c.restore(); } }
          if (scene === 'ball' && clock >= 0.02 && S.wall) dial(c, lerp(S.wall[0], S.cx, ease(clock)), lerp(S.wall[1], S.cy, ease(clock)), lerp(S.wall[2], S.cr, ease(clock)), t, clock);
          if (ribbon.length > 2) { c.lineCap = 'round'; ['#ff7fb5', '#ffd257', '#b48cff'].forEach((col, j) => { for (let i = 1; i < ribbon.length; i++) { const a = ribbon[i - 1], b = ribbon[i], k = 1 - b.t / 0.8; c.globalAlpha = k * 0.85; c.lineWidth = Math.max(1, 12 * k * z); c.strokeStyle = col; const o = (j - 1) * 10 * z; c.beginPath(); c.moveTo(a.x, a.y + o); c.lineTo(b.x, b.y + o); c.stroke(); } }); c.globalAlpha = 1; }
        }
        if (flash > 0) { const [x, y] = flashAt, r = S.min * (0.3 + (1 - flash) * 0.6), q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(255,255,245,${flash})`); q.addColorStop(0.5, `rgba(255,244,190,${flash * 0.7})`); q.addColorStop(1, 'rgba(255,244,190,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
        if (fairy && fairy.sx != null) { const q = c.createRadialGradient(fairy.sx, fairy.sy + 100 * fairy.k, 4, fairy.sx, fairy.sy + 100 * fairy.k, 330 * fairy.k); q.addColorStop(0, 'rgba(255,240,255,.6)'); q.addColorStop(1, 'rgba(255,240,255,0)'); c.fillStyle = q; c.beginPath(); c.arc(fairy.sx, fairy.sy + 100 * fairy.k, 330 * fairy.k, 0, TAU); c.fill(); c.save(); c.translate(fairy.sx, fairy.sy); c.scale(fairy.k, fairy.k); fairy.draw(c, { shadow: false }); c.restore(); }
        puffs.draw(c);
        // the tool in the child's hand
        const hz = clamp(S.min * 0.13, 46, 92);
        if (phase === 'clean') { if (p) { c.save(); c.translate(p.x, p.y); c.scale(z * 1.15, z * 1.15); duster(c, clamp(p.vx * 0.03, -0.5, 0.5) + Math.sin(t * 9) * 0.05); c.restore(); } else if (still > 2.5) { const q = dust.find((a) => a.hp > 0); if (q) { const [x, y] = dustAt(q); G.hand(c, t * 1.3, hz, x - S.dust, y, x + S.dust, y); } } } else if (wandK && (scene === 'home' || TARGET[phase])) {
          let x, y, k = z * 1.1; if (p && TARGET[phase]) { x = p.x; y = p.y; } else if (TARGET[phase]) { const [a, b, r] = TARGET[phase], q = toS(a, b), n = Math.sin(t * 2.4); x = q[0] + n * r * V.k * 0.55; y = q[1] + Math.abs(Math.cos(t * 2.4)) * -r * V.k * 0.2; if (wandAt && wandAt.t < 0.6) { const e = ease(clamp(wandAt.t / 0.6, 0, 1)); x = lerp(wandAt.x, x, e); y = lerp(wandAt.y, y, e); } } else { const e = ease(clamp(wandK, 0, 1)), f = fairy && fairy.sx != null ? [fairy.sx + 60 * fairy.k, fairy.sy + 100 * fairy.k] : [S.W / 2, S.top]; x = lerp(f[0], S.W * 0.5, e); y = lerp(f[1], S.H * 0.55, e) - Math.sin(e * Math.PI) * S.min * 0.1; k = z * lerp(0.3, 1.9, e); }
          c.save(); c.translate(x, y); c.scale(k, k); wandTool(c, t); c.restore();
        } else if (!S.ptr.size && still > 2.5) { if (phase === 'dance') G.hand(c, t, hz, S.W * 0.28, S.gy - 200 * V.k, S.W * 0.72, S.gy - 200 * V.k); else if (phase === 'clock') G.hand(c, t, hz, S.cx + S.cr * 0.1, S.cy + S.cr * 0.2); else if (phase === 'lost') { const [x, y] = toS(lost.x, -30); G.hand(c, t, hz, x, y); } else if (phase === 'match' && still > 9) { const i = picks.findIndex((k) => k.ok); G.hand(c, t, hz, pickAt(i)[0], pickAt(i)[1]); } }
      }
      // the palace clock: the numbers light up one after the other while she counts
      function dial(c, x, y, r, t, k) {
        c.save(); c.translate(x, y); if (struck) c.rotate(Math.sin(t * 46) * struck * 0.03); if (k > 0.1) { c.fillStyle = `rgba(40,16,80,${0.28 * k})`; c.beginPath(); c.arc(r * 0.05, r * 0.08, r * 1.12, 0, TAU); c.fill(); } for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, r * 0.115, 0, TAU); c.fillStyle = i % 2 ? '#ffcf4a' : '#ffe48c'; c.fill(); }
        c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = lg(c, -r, -r, r, r, '#fff0b0', '#ffc22e', '#d98a1c'); c.fill(); c.beginPath(); c.arc(0, 0, r * 0.87, 0, TAU); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = r * 0.03; c.strokeStyle = '#c98a1c'; c.stroke();
        c.textAlign = 'center'; c.textBaseline = 'middle'; for (let n = 1; n <= 12; n++) { const a = (n / 12) * TAU - Math.PI / 2, on = n <= count && k > 0.1, big = n === count ? 1 + struck * 0.5 : 1, xx = Math.cos(a) * r * 0.69, yy = Math.sin(a) * r * 0.69; if (on) { c.beginPath(); c.arc(xx, yy, r * 0.145 * big, 0, TAU); c.fillStyle = n === count ? '#ff5fa2' : '#ffb3d6'; c.fill(); } c.fillStyle = on ? '#fff' : '#7a4fb0'; c.font = `800 ${r * 0.2 * big}px ${getComputedStyle(document.body).fontFamily}`; c.fillText(App.arNum(n), xx, yy + r * 0.012); }
        const h = -Math.PI / 2 + (k > 0.1 ? 0 : -0.06), mn = -Math.PI / 2 - (k > 0.1 ? 0 : 0.7); c.lineCap = 'round'; for (const [a, l, w] of [[h, 0.34, 0.07], [mn, 0.5, 0.045]]) { c.lineWidth = r * w; c.strokeStyle = '#5a2f8a'; c.beginPath(); c.moveTo(-Math.cos(a) * r * 0.08, -Math.sin(a) * r * 0.08); c.lineTo(Math.cos(a) * r * l, Math.sin(a) * r * l); c.stroke(); } c.beginPath(); c.arc(0, 0, r * 0.065, 0, TAU); c.fillStyle = '#ff5fa2'; c.fill();
        c.restore();
      }

      function jumpTo(page) { // for the tests: open the story at a later page
        dust = []; cleaned = 7; D.wear.hand = null; g.progress(0, 0);
        if (page === 'garden') { fairyIn(); g.timeout(() => { wandK = 1; phase = 'pumpkin'; set('garden'); D.x = -330; D.setPose('rest'); fairy.sx = null; g.progress(0, 3); g.say('حرّكي العصا فوق اليقطينة!'); }, 100); return; }
        Gown = pick(GOWNS); D.wear.dress = Gown.dress; D.wear.shoes = { ...glass, ...Shoe }; D.wear.head = Doll.item('head', 'tiara'); D.wear.neck = Doll.item('neck', 'pearls'); D.hair.setStyle('buns', true); D.tieCol = '#ffd257'; car = 1; hor = 1.4;
        if (page === 'ride') { mount = 1; phase = 'ride'; set('ride'); tRide = 0; tStar = 0.6; } else if (page === 'ball') { phase = 'ride'; arrive(); } else if (page === 'shoe') { matching(); g.say('أيّ حذاء يشبه حذاء سندريلا؟'); phase = 'match'; }
      }

      if (App.debug) App.debug.cinderella = { S, Sh, get D() { return D; }, get phase() { return phase; }, get scene() { return scene; }, dust: () => dust.filter((q) => q.hp > 0).map(dustAt), target: () => { const T = TARGET[phase]; return T ? [...toS(T[0], T[1]), T[2] * V.k] : null; }, get m() { return m; }, get stars() { return stars.map((q) => [q.x, q.y]); }, get count() { return count; }, get dance() { return dance; }, lost: () => lost && toS(lost.x, -40), picks: () => picks.map((k, i) => [...pickAt(i), !!k.ok]), get V() { return V; } };
      if (App.debug && App.debug.from) { begin(); g.clear(tTell); jumpTo(App.debug.from); } else begin();
      S.run();
    },
  });
})();
