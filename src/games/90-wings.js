/* 90 — جناح لك، وجناح لي: two painters, one butterfly. What one of them paints on a wing appears on the other wing as well.
   When both have painted, she flies over the flowers, and her picture goes into the album. */
(() => {
  const { el, pick, rand, Sound, FX, Voice, Girls: G } = App;
  const { TAU, clamp, lerp, star, heart, flower } = App.Doll.util, { lg, PAINT: P, Puffs } = G;

  App.style(`
.g-wings .q-bubble{z-index:6}
.g-wings .wg-p{position:absolute;z-index:5;display:flex;gap:var(--g);padding:var(--g);border-radius:999px;background:rgba(255,255,255,.72);box-shadow:0 .7vmin 0 rgba(60,40,120,.14)}
.g-wings .wg-c{width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.95) 0 9%,rgba(255,255,255,0) 26%),var(--c);box-shadow:0 .5vmin 0 rgba(40,30,90,.25);transition:transform .15s}
.g-wings .wg-c.on{transform:scale(1.2);box-shadow:0 0 0 .55vmin #fff,0 0 0 1vmin var(--e),0 .9vmin 1.6vmin rgba(40,30,90,.3)}
.g-wings .wg-go{position:absolute;z-index:7;left:50%;transform:translateX(-50%);padding:.12em .8em;border-radius:999px;font-weight:800;font-size:clamp(24px,5.4vmin,50px);color:#fff;background:linear-gradient(180deg,#ff8ac6,#e94a9a);box-shadow:0 .8vmin 0 #b02a70,0 1.8vmin 3vmin rgba(120,20,80,.3);white-space:nowrap}
.g-wings .wg-go[hidden]{display:none}
.g-wings.fly .wg-p,.g-wings.fly .wg-go,.g-wings.fly .q-bubble{opacity:0;pointer-events:none;transition:opacity .3s}
`);

  const SETS = [['#ff4d5e', '#ff9a2e', '#ffd21f', '#ff7fc0', '#ffffff'], ['#2f8df5', '#25c5c0', '#3ecb63', '#9a5cf0', '#ffffff']];
  const INK = '#4b2b6b';
  // one wing, painted for the right side: x to the outside, y down; about 250 wide
  const WINGS = [
    (p) => { p.moveTo(8, -24); p.bezierCurveTo(60, -190, 190, -226, 236, -176); p.bezierCurveTo(272, -132, 226, -26, 128, 2); p.bezierCurveTo(206, 14, 226, 74, 196, 128); p.bezierCurveTo(160, 188, 64, 150, 8, 30); p.closePath(); },
    (p) => { p.moveTo(8, -24); p.bezierCurveTo(36, -170, 150, -240, 222, -214); p.bezierCurveTo(258, -196, 214, -150, 240, -112); p.bezierCurveTo(262, -60, 196, -6, 132, 4); p.bezierCurveTo(196, 20, 190, 70, 172, 98); p.bezierCurveTo(182, 160, 150, 206, 122, 200); p.bezierCurveTo(96, 170, 52, 120, 8, 30); p.closePath(); },
    (p) => { p.moveTo(8, -24); p.bezierCurveTo(30, -130, 110, -210, 184, -206); p.bezierCurveTo(262, -198, 268, -100, 214, -46); p.bezierCurveTo(186, -18, 158, -2, 126, 6); p.bezierCurveTo(182, 6, 226, 50, 208, 104); p.bezierCurveTo(184, 164, 108, 168, 66, 118); p.bezierCurveTo(38, 88, 20, 60, 8, 30); p.closePath(); },
  ];
  const TINT = [['#fff8ea', '#ffeccb'], ['#f4f6ff', '#dfe6ff'], ['#fff3fb', '#ffdff0']];
  const X0 = -20, Y0 = -260, AW = 320, AH = 500, Q = 2; // the painting: one wing's units × Q

  App.register({
    id: 'wings', name: 'جناح لك وجناح لي', emoji: '🦋', colors: ['#f3d0ff', '#b983f5', '#7440c4'], bg: '#c9f0d2', cat: 'together', rank: 3,
    start(g) {
      const tip = el('button', 'q-bubble', '<span class="t">لوّنا الجناحين معاً!</span>'), go = el('button', 'wg-go', 'طيري يا فراشة! 🦋'); go.hidden = true;
      const box = SETS.map((cs, s) => { const b = el('div', 'wg-p'); b.style.setProperty('--e', s ? '#2f8df5' : '#ff4d8e'); cs.forEach((c) => { const k = el('button', 'wg-c'); k.style.setProperty('--c', c === '#ffffff' ? '#fff' : c); k.setAttribute('aria-label', 'لون'); k.addEventListener('click', () => { brush[s] = c; [...b.children].forEach((x) => x.classList.toggle('on', x === k)); Sound.blip(s ? 660 : 560, 0.12); poke(); }); b.append(k); }); g.root.append(b); return b; });
      g.root.append(tip, go);
      const art = el('canvas'); art.width = AW * Q; art.height = AH * Q; const ac = art.getContext('2d');
      let shape = Math.floor(rand(0, 3)), brush = [], count = [0, 0], told = false, fly = -1, path = null, flap = 1, stamp = 0, mood = 0, notes = 0;
      const puffs = new Puffs(200);
      const wing = () => { const p = new Path2D(); WINGS[shape % 3](p); return p; };
      let W2 = wing();
      function fresh() {
        ac.setTransform(1, 0, 0, 1, 0, 0); ac.clearRect(0, 0, art.width, art.height);
        count = [0, 0]; fly = -1; go.hidden = true; g.root.classList.remove('fly'); W2 = wing();
        brush = SETS.map((cs, s) => { const i = (shape + s) % 4; [...box[s].children].forEach((x, j) => x.classList.toggle('on', j === i)); return cs[i]; });
      }
      const S = G.stage(g, {
        layout(S) {
          const land = S.land, n = 5, one = (S.W - 40) / 12.7, two = !land && one < 52, s = clamp(land ? (S.H - S.top - S.bot) / (n * 1.42) : two ? (S.W - 40) / 7.9 : one, 30, 84), gp = s * 0.22, high = two ? s * 2 + gp * 3 : s + gp * 2; // on a narrow screen the colours stand in two rows
          box.forEach((b, i) => { b.style.cssText += `;--s:${s}px;--g:${gp}px;flex-direction:${land ? 'column' : 'row'};flex-wrap:${two ? 'wrap' : 'nowrap'};width:${two ? s * 3 + gp * 4 + 1 + 'px' : 'auto'};justify-content:center;border-radius:${s * 0.72}px`; b.style.left = b.style.right = b.style.top = b.style.bottom = ''; const e = Math.max(12, S.min * 0.02) + (i ? S.ins.right : S.ins.left); b.style[i ? 'right' : 'left'] = e + 'px'; if (land) b.style.top = S.top + 4 + Math.max(0, (S.H - S.top - S.bot - (n * s + (n + 1) * gp)) / 2) + 'px'; else b.style.bottom = S.bot + 'px'; });
          const side = land ? s + gp * 2 + S.min * 0.06 : 10, foot = land ? S.min * 0.02 : high + S.min * 0.03;
          const top = S.top + S.min * 0.1, low = S.H - S.bot - foot;
          S.k = Math.min((S.W - side * 2) / 540, (low - top) / 455); S.cx = S.W / 2; S.cy = top + (low - top) * 0.5 + 12 * S.k; go.style.bottom = S.bot + (land ? S.min * 0.02 : foot + 4) + 'px';
        },
        back(c, S) {
          const { W, H } = S; P.sky(c, W, H, '#a9e4ff', '#e2f9ff', '#f7fbe0'); for (const [x, y, r] of [[0.16, 0.2, 0.05], [0.8, 0.14, 0.06], [0.5, 0.3, 0.035]]) P.cloud(c, W * x, H * y, S.min * r, 'rgba(255,255,255,.85)');
          P.hill(c, W, H, 0.66, 0.07, '#b9ebae'); P.hill(c, W, H, 0.78, -0.05, '#93dc91'); P.hill(c, W, H, 0.88, 0.04, '#6fca78');
          for (let i = 0; i < 46; i++) { const y = H * (0.8 + P.rnd(i + 3) * 0.2), x = W * P.rnd(i + 50), s = S.min * (0.014 + (y / H - 0.8) * 0.09); c.strokeStyle = '#3f9f55'; c.lineWidth = s * 0.22; c.beginPath(); c.moveTo(x, y + s * 2); c.lineTo(x, y); c.stroke(); flower(c, x, y, s, ['#ff7fb0', '#fff', '#ffc93a', '#b28bff', '#ff8f6b'][i % 5], '#ffe27a'); }
        },
        down(p) {
          if (fly >= 0) return;
          p.s = p.x < S.cx ? 0 : 1; p.p0 = [p.x, p.y]; p.far = 0; p.was = unit(p); p.in = inside(p.was); if (p.in) { dab(p, p.was); }
        },
        move(p) {
          if (fly >= 0 || !p.was) return;
          const u = unit(p); p.far = Math.max(p.far, Math.hypot(p.x - p.p0[0], p.y - p.p0[1]) / S.k);
          if (inside(u) || p.in) { line(p.was, u, brush[p.s]); if (!p.in && !p.hit) { p.in = true; } if (p.far > 14) p.drew = true; if ((notes += Math.hypot(u.x - p.was.x, u.y - p.was.y)) > 46) { notes = 0; G.chime(pick([72, 74, 76, 79, 81, 84]) - (p.s ? 0 : 12), 0.07, 0, 0.4); puffs.add({ kind: 'twinkle', x: p.x, y: p.y, vx: rand(-30, 30), vy: rand(-60, -10), r: rand(7, 14) * S.k, col: brush[p.s], al: 1, life: 0.7 }); } }
          p.was = u;
        },
        up(p) {
          if (fly >= 0 || !p.in) return;
          if (!p.drew) { const u = unit(p); if (inside(u)) print(u, brush[p.s]); Sound.pop(); }
          count[p.s]++; mood = 1.2; poke();
          if (!told && (count[0] || count[1])) { told = true; g.timeout(() => g.say('كل رسمة على جناح تظهر على الجناح الآخر!'), 300); }
          const all = count[0] + count[1];
          if (go.hidden && ((count[0] && count[1] && all >= 6) || all >= 11)) { go.hidden = false; App.popIn(go); g.say('فراشة رائعة! المس الزر لتطير!'); }
        },
        tick(dt) {
          mood = Math.max(0, mood - dt); puffs.step(dt);
          if (fly >= 0) { fly += dt; flap = 0.62 + 0.38 * Math.cos(S.t * 17); if (Math.random() < dt * 24) { const f = at(fly); puffs.add({ kind: pick(['twinkle', 'star']), x: f.x + rand(-50, 50) * S.k, y: f.y + rand(-20, 60) * S.k, vy: rand(20, 70), r: rand(6, 14) * S.k, col: pick(['#fff', '#ffe27a', ...SETS[0], ...SETS[1]]), al: 1, life: 0.9, vr: 3 }); } } else flap = 1 - 0.03 * (1 + Math.sin(S.t * 2)) - (mood > 0 ? 0.05 * Math.abs(Math.sin(S.t * 13)) : 0);
        },
        draw(c) { const f = fly >= 0 ? at(fly) : { x: S.cx, y: S.cy, a: 0, k: 1 }; c.save(); c.translate(f.x, f.y); c.rotate(f.a); c.scale(S.k * f.k, S.k * f.k); insect(c, flap); c.restore(); puffs.draw(c); },
      });
      const unit = (p) => ({ x: Math.abs(p.x - S.cx) / (S.k * flap), y: (p.y - S.cy) / S.k });
      const probe = el('canvas').getContext('2d'), inside = (u) => probe.isPointInPath(W2, u.x, u.y); // (its own canvas: the painting's is scaled)
      const paint = (fn) => { ac.setTransform(Q, 0, 0, Q, -X0 * Q, -Y0 * Q); fn(ac); };
      const line = (a, b, col) => paint((c) => { c.lineCap = 'round'; c.lineWidth = 30; c.strokeStyle = col; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); });
      const dab = (p, u) => line(u, { x: u.x + 0.1, y: u.y }, brush[p.s]);
      // a tap prints a pattern: a flower, a heart, a star or an eye like real butterflies have
      function print(u, col) {
        const i = stamp++ % 4, w = col === '#ffffff' ? '#ffd9ee' : '#fff';
        paint((c) => { c.save(); c.translate(u.x, u.y); c.fillStyle = w; c.beginPath(); c.arc(0, 0, 31, 0, TAU); c.fill(); c.fillStyle = col; if (i === 0) flower(c, 0, 0, 25, col, '#ffe27a'); else if (i === 1) { heart(c, 0, 0, 23); c.fill(); } else if (i === 2) { star(c, 0, 0, 26, 0.5); c.fill(); } else { c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, 0, 12, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -6, 5, 0, TAU); c.fill(); } c.restore(); });
      }
      function insect(c, f) {
        for (const s of [-1, 1]) {
          c.save(); c.scale(s * f, 1); c.save(); c.clip(W2); const [a, b] = TINT[shape % 3]; c.fillStyle = lg(c, 0, -200, 0, 180, a, b); c.fillRect(-20, -260, 320, 500); c.drawImage(art, X0, Y0, AW, AH);
          c.strokeStyle = 'rgba(75,43,107,.16)'; c.lineWidth = 5; c.lineCap = 'round'; for (const [x, y] of [[210, -170], [236, -96], [150, -200], [180, 80], [110, 140]]) { c.beginPath(); c.moveTo(10, 0); c.quadraticCurveTo(x * 0.5, y * 0.3, x, y); c.stroke(); } c.restore();
          c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = INK; c.stroke(W2); c.restore();
        }
        // body, head and feelers
        c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, -92); c.bezierCurveTo(s * 14, -140, s * 40, -150, s * 52, -168); c.stroke(); c.fillStyle = '#ff7fb0'; c.beginPath(); c.arc(s * 54, -172, 10, 0, TAU); c.fill(); c.lineWidth = 5; c.stroke(); c.lineWidth = 7; }
        c.fillStyle = lg(c, -20, 0, 20, 0, '#8d5fc4', '#b98af0', '#7a4db0'); c.beginPath(); c.ellipse(0, 26, 19, 92, 0, 0, TAU); c.fill(); c.lineWidth = 7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 5; for (const y of [10, 38, 66, 92]) { c.beginPath(); c.arc(0, y - 16, 15, 0.9, 2.24); c.stroke(); }
        c.fillStyle = '#ffd9b8'; c.beginPath(); c.arc(0, -72, 37, 0, TAU); c.fill(); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
        const joy = mood > 0 || fly >= 0; c.fillStyle = INK; for (const s of [-1, 1]) { if (joy) { c.lineWidth = 5; c.beginPath(); c.arc(s * 14, -72, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } else { c.beginPath(); c.ellipse(s * 14, -75, 5.5, 7.5, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 14 - 2, -78, 2.4, 0, TAU); c.fill(); c.fillStyle = INK; } }
        c.fillStyle = 'rgba(255,100,140,.5)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 24, -60, 7, 5, 0, 0, TAU); c.fill(); } c.lineWidth = 4.6; c.beginPath(); c.arc(0, -64, joy ? 10 : 7, 0.25, Math.PI - 0.25); c.stroke();
      }
      // the flight: once around over the flowers and back to the middle
      const DUR = 5.2;
      function at(t) { const e = clamp(t / DUR, 0, 1), q = e * e * (3 - 2 * e), a = q * TAU, r = Math.sin(e * Math.PI); return { x: S.cx + Math.sin(a) * S.W * 0.3 * Math.min(1, r * 1.6), y: S.cy + Math.sin(a * 2) * S.H * 0.13 - r * S.H * 0.06, a: Math.cos(a) * 0.28 * r, k: 1 - 0.42 * r }; }
      function takeOff() {
        if (fly >= 0) return;
        go.hidden = true; g.root.classList.add('fly'); fly = 0; Sound.sparkle(); g.say('طيري يا فراشة!');
        const stop = G.music(g, 'waltz', 0.24, 0.12);
        g.timeout(() => {
          stop(); fly = -1; flap = 1; mood = 9;
          g.timeout(() => {
            const w = Math.min(S.W, 600 * S.k), h = Math.min(S.H, 500 * S.k), rect = { x: S.cx - w / 2, y: clamp(S.cy - 10 * S.k - h / 2, 0, S.H - h), w, h };
            G.photo(g, S, { rect, text: 'فراشتنا!', say: 'ما أجمل فراشتكما! حفظتها في الألبوم.', then: () => { shape++; mood = 0; fresh(); g.say('فراشة جديدة! لوّنا الجناحين معاً!'); } });
          }, 120);
        }, DUR * 1000);
      }
      go.addEventListener('click', takeOff);
      tip.addEventListener('click', () => { Sound.tap(); g.say('لوّنا الجناحين معاً!'); });
      const poke = g.idle(11000, () => { if (fly >= 0) return; if (!go.hidden) g.say('المس الزر لتطير الفراشة!'); else if (!count[0] !== !count[1]) g.say('والآن الجناح الآخر!'); else g.say('مرّر إصبعك على الجناح لتلوّنه!'); });
      fresh();
      g.timeout(() => g.say('فراشة بلا ألوان! لوّنا الجناحين معاً، جناح لك وجناح لي!'), 400);
      S.size(); S.run();
    },
  });
})();
