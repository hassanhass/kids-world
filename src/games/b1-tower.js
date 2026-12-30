/* b1 — برج الكيك: a bee brings layer after layer; one touch lets it fall. The tower grows from the garden through the clouds up to the moon,
   every layer has a face, says its number and has its own note. What falls beside the tower is eaten by a friend in a balloon. */
(() => {
  const { rand, pick, shuffle, Sound, NUMS, FX, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light, dark, mix } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { oval, dot, ink, near } = K;

  // sponge, cream, glaze
  const KINDS = [['#ffd98a', '#ff9ccb', '#ffffff'], ['#8a5030', '#fff3e0', '#5f3420'], ['#a9dcff', '#8fd0ff', '#fffaf0'], ['#ffb3cf', '#ffe27a', '#ff7fae'], ['#b9ecc0', '#93e6c4', '#ffffff'], ['#d9c2ff', '#c6a6ff', '#ffe9f5'], ['#ffc48a', '#ffb060', '#fff3d6'], ['#ff9d9d', '#ff8a8a', '#fffaf0'], ['#ffe08a', '#fffaf2', '#ff9ccb'], ['#a5b8ff', '#93a8ff', '#e9f0ff']];
  const N = 10, HANG = 138, R = 150, HH = 84, KK = 0.28, SCALE = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76];
  const SKY = [[-200, '#eafaff'], [150, '#c5ecff'], [450, '#8fd4ff'], [720, '#86aef6'], [900, '#8a7fe0'], [1120, '#4a3c9c'], [1500, '#231c5c']];
  const skyAt = (a) => { for (let i = 1; i < SKY.length; i++) if (a < SKY[i][0]) return css(mix(SKY[i - 1][1], SKY[i][1], clamp((a - SKY[i - 1][0]) / (SKY[i][0] - SKY[i - 1][0]), 0, 1))); return SKY[SKY.length - 1][1]; };

  // a layer once painted is only a picture from then on
  function paintLayer([sp, cream, glaze], q, seed) {
    const cake = new K.Cake({ R, H: HH, k: KK, layers: [sp], cream }), cv = K.canvas(Math.ceil((R * 2 + 30) * q), Math.ceil((HH + R * KK * 2 + 26) * q)), c = cv.getContext('2d');
    cake.pour(glaze, 1); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + 0.2; if (Math.abs(Math.sin(a / 2)) > 0.3) cake.drip(a, 0.2 + 0.42 * P.rnd(seed * 7 + i)); } for (let i = 0; i < 70; i++) cake.flow(0.05);
    const pearl = light(glaze === '#ffffff' || glaze === '#fffaf0' ? '#ff9ccb' : glaze, 0.25); cake.ring(26, { on: 'side', v: 0.95, s: 0.72, draw: (z) => { dot(z, 0, 0, 13); z.fillStyle = css(pearl); z.fill(); ink(z, 3, css(dark(cream, 0.4))); dot(z, -4, -4, 3.6); z.fillStyle = 'rgba(255,255,255,.8)'; z.fill(); } });
    c.scale(q, q); c.translate(R + 15, HH + R * KK + 13); cake.draw(c, 0, { line: LN }); cake.free(); return cv;
  }
  const bee = (c, t, o = {}) => {
    for (const s of [-1, 1]) for (const [w, h, a] of [[62, 30, -0.5], [44, 22, 0.05]]) { c.save(); c.translate(s * 26, -30); c.rotate(s * (a + Math.sin(t * 38 + (h > 25 ? 0 : 1)) * 0.28)); oval(c, s * w * 0.72, 0, w * 0.72, h); c.fillStyle = 'rgba(214,240,255,.86)'; c.fill(); ink(c, 4); c.restore(); }
    const b = () => { oval(c, 0, 0, 56, 47); }; body(c, b, lg(c, 0, -46, 0, 46, '#ffe884', '#ffc52e'), 5.4); c.save(); b(); c.clip(); c.fillStyle = '#5b3a55'; for (const x of [-49, 49]) { oval(c, x, 0, 9, 50); c.fill(); } c.beginPath(); c.rect(-60, 27, 120, 9); c.fill(); c.restore(); b(); ink(c, 5.4);
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 18, -42); c.quadraticCurveTo(s * 22, -66, s * 36, -70); ink(c, 4.4); dot(c, s * 37, -71, 6.5); c.fillStyle = '#ff8fae'; c.fill(); ink(c, 3.4); }
    K.face(c, 0, -10, 0.94, { white: true, ...o });
  };
  function moon(c, r, t, m) { const q = c.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 2.2); q.addColorStop(0, 'rgba(255,246,190,.5)'); q.addColorStop(1, 'rgba(255,246,190,0)'); c.fillStyle = q; dot(c, 0, 0, r * 2.2); c.fill(); body(c, () => dot(c, 0, 0, r), lg(c, -r, -r, r, r, '#fffbe0', '#ffe392'), 5); c.fillStyle = 'rgba(226,178,90,.32)'; for (const [x, y, z] of [[-0.58, -0.5, 0.15], [0.62, 0.42, 0.17], [0.5, -0.62, 0.1], [-0.42, 0.66, 0.11]]) { dot(c, x * r, y * r, z * r); c.fill(); } K.face(c, 0, 0, r / 46, { m, b: K.blinks(t, 5) }); }

  App.register({
    id: 'tower', name: 'برج الكيك', emoji: '🗼', colors: ['#e2f4ff', '#7cc8ff', '#4a86e0'], bg: '#cdefff', cat: 'cakes', rank: 3,
    pic(c) { const l = [3, 2, 1].map((i) => paintLayer(KINDS[i], 1, i)); c.scale(0.27, 0.27); c.translate(0, 148); l.forEach((cv, i) => { const x = [0, 16, -12][i]; c.save(); c.translate(x, -i * HH); c.drawImage(cv, -R - 15, -HH - R * KK - 13); K.face(c, 0, -14, 1.25, { m: ['smile', 'laugh', 'wow'][i] }); c.restore(); }); c.save(); c.translate(-12, -3 * HH - 2); c.scale(2.1, 2.1); K.TOPS.cherry.draw(c, 0); c.restore(); },
    start(g) {
      g.root.classList.add('kw');
      const puffs = new G.Puffs(240); let tower = [], next = null, fall = null, state = 'come', n = 0, tm = 0, cam = 0, camT = 0, zoom = 1, zoomT = 1, ph = 0, misses = 0, hint = 5, first = true, rounds = 0, pals = [], kinds = [], bx = 0, by = 0, shake = 0, cherry = null, seed = 1, dusk = 0, said = 0, ghost = 0;

      const S = G.stage(g, {
        layout(S) { const { W, H, land } = S; S.k = land ? clamp(H / 730, 0.5, 1.3) : Math.min(W / 520, H / 1000); S.cx = W / 2; S.gy = H - S.bot - 118 * S.k; S.amp = Math.min(236, W / 2 / S.k - 104); S.px = Math.min(W / 2 / S.k - 66, land ? 330 : 300); S.view = (S.gy - H * (land ? 0.63 : 0.56)) / S.k; for (const q of tower) q.cv = null; if (next) next.cv = null; if (fall) fall.cv = null; aim(); },
        tick, draw, down() { poke(); hint = 0; first = false; drop(); },
      });
      const q_ = () => Math.min(2, S.k * S.dpr * 1.02), pic = (q) => { if (!q.cv) q.cv = paintLayer(kinds[q.i % kinds.length], q_(), q.i + seed); return q.cv; };
      const topY = () => tower.length * HH, tip = () => (tower.length ? tower[tower.length - 1].x : 0);
      function aim() { camT = Math.max(0, topY() - S.view); }

      function begin() { tower = []; n = 0; cam = camT = 0; zoom = zoomT = 1; fall = cherry = null; dusk = 0; misses = 0; seed++; kinds = shuffle(KINDS); pals = shuffle(['bear', 'bunny', 'cat', 'panda', 'fox', 'koala']).slice(0, 2).map((k, i) => ({ ...K.friend(k, i, { top: 'hat' }), side: i ? 1 : -1, bob: i * 2, x: 0, y: 0, fx: 0, fy: 0 })); g.progress(0, N); bring(); hint = first ? 7 : 3; g.quiet(() => g.say('اضغط لتنزل الطبقة فوق الكعكة!'), 200, 1700); poke(); }
      function bring() { state = 'come'; tm = 0; next = { i: tower.length, n: n + 1, sq: 0, m: 'smile' }; if (n >= N) next = { cherry: true, sq: 0 }; ph = rand(0, 1) < 0.5 ? Math.PI * 0.5 : -Math.PI * 0.5; }
      function drop() {
        if (state !== 'swing') { if (state === 'come') Sound.blip(620, 0.05); return; } state = 'fall'; tm = 0; ghost = 0; fall = { ...next, x: bx, y: by - HANG, vy: -40, rot: Math.cos(ph) * 0.1, vr: 0 }; next = null; Sound.tone({ freq: 900, slide: -520, dur: 0.42, vol: 0.13 }); for (const q of tower) q.m = 'wow';
      }
      function land() {
        const q = fall, d = q.x - tip(), k = S.k; fall = null; const [sx, sy] = scr(tip(), topY());
        if (q.cherry) { cherry = { x: tip(), sq: 1 }; Sound.pop(); G.chime(84, 0.25); finish(); return; }
        const good = Math.abs(d) < 24, x = clamp(tip() * 0.72 + d * 0.3, -56, 56); tower.push({ i: q.i, n: q.n, x0: q.x, x, u: 0, sq: 1, m: 'laugh', cv: q.cv }); n++; misses = 0; shake = Math.min(1, 0.35 + Math.abs(d) / 150); aim(); g.progress(n, N); g.say(NUMS[n]);
        Sound.tone({ freq: 150, slide: 80, dur: 0.18, vol: 0.32 }); Sound.noise({ dur: 0.12, vol: 0.12, freq: 500, q: 0.6 }); G.chime(SCALE[n - 1], 0.24, 0.05); if (good) { G.chime(SCALE[n - 1] + 4, 0.16, 0.14); G.chime(SCALE[n - 1] + 7, 0.16, 0.22); }
        for (let i = 0; i < (good ? 20 : 9); i++) { const s = rand(0, 1) < 0.5 ? -1 : 1; puffs.add(good ? { kind: pick(['star', 'heart', 'twinkle']), x: sx + s * rand(90, 160) * k, y: sy - rand(-10, 30) * k, vx: s * rand(40, 200) * k, vy: rand(-240, -60) * k, g: 320 * k, r: rand(8, 15) * k, col: pick(['#ffe27a', '#ff9ccb', '#fff', '#a9dcff']), al: 1, life: rand(0.7, 1.2), vr: rand(-4, 4) } : { x: sx + s * rand(100, 160) * k, y: sy, vx: s * rand(20, 90), vy: rand(-60, -10), r: rand(4, 8) * k, col: '#fff', al: 0.7, life: 0.5 }); }
        tower.forEach((z, i) => { g.timeout(() => { if (i < tower.length - 1) z.sq = 0.55; z.m = 'laugh'; }, (tower.length - 1 - i) * 55); }); g.timeout(() => { for (const z of tower) z.m = 'smile'; }, 1500); state = 'wait'; g.timeout(bring, n >= N ? 1300 : 750); if (n === N) g.timeout(() => g.say('والآن الكرزة فوق القمة!'), 1500);
      }
      function miss(s) { const q = fall, f = pals.find((z) => z.side === s); state = 'miss'; misses++; f.chew = 1; f.eat = q; q.eat = f; q.t = 0; q.x0 = q.x; q.y0 = q.y; for (const z of tower) z.m = 'sad'; Sound.whoosh(0.3); }
      function eaten(f) { fall = null; f.eat = null; Sound.chomp(); for (const i of [1, 2]) g.timeout(() => Sound.chomp(), i * 230); const [x, y] = scr(f.x, f.y); for (let i = 0; i < 16; i++) puffs.add({ x: x + rand(-20, 20) * S.k, y: y + 20 * S.k, vx: rand(-110, 110) * S.k, vy: rand(-150, 10) * S.k, g: 520 * S.k, r: rand(3, 6) * S.k, col: pick(['#ffd98a', '#ff9ccb', '#fff']), al: 1, life: 0.8 }); f.t0 = 0.9; g.timeout(() => { f.chew = 0; K.cheerUp(f, 1.6); for (const z of tower) z.m = 'smile'; }, 850); g.say(['نم نم! لذيذة!', 'شكراً! أحب الكيك!', 'نم نم! لذيذة!'][said++ % 3]); state = 'wait'; g.timeout(() => { hint = misses > 1 ? 6 : 0; bring(); }, 1100); }
      function finish() {
        state = 'end'; tm = 0; g.progress(N, N); Sound.sparkle(); g.timeout(() => { zoomT = Math.min(1, (S.H - S.top - S.bot - 24) / ((topY() + 250) * S.k)); camT = 0; dusk = 1; for (const z of tower) z.m = 'laugh'; pals.forEach((f) => K.cheerUp(f, 9)); G.applause(2); }, 500); g.timeout(() => { FX.fireworks(5); g.say('عشر طبقات! وصلت الكعكة إلى القمر!'); }, 1500);
        g.timeout(() => { const w = Math.min(S.W, S.H * 0.95), h = S.H - S.top * 0.6; G.photo(g, S, { rect: { x: S.cx - w / 2, y: S.top * 0.6, w, h }, text: 'برج الكيك!', say: 'ما أعلى هذا البرج! أحسنت البناء!', then: () => { rounds++; G.slide(g, S, begin); } }); }, 5200);
      }
      // world (units, up) → screen
      const scr = (x, a) => [S.cx + x * S.k * zoom, S.gy - (a - cam) * S.k * zoom];

      function tick(dt) {
        tm += dt; hint = Math.max(0, hint - dt); shake = Math.max(0, shake - dt * 0.75); ghost = near(ghost, state === 'swing' ? 1 : 0, dt * 8); cam = near(cam, camT, dt * (state === 'end' ? 1.7 : 3.2)); zoom = near(zoom, zoomT, dt * 1.7);
        const ty = cam + (S.gy - S.top - 74 * S.k) / S.k, speed = Math.min(1.75, (1.18 + n * 0.035 + Math.min(rounds, 4) * 0.09) * (misses > 1 ? 0.68 : 1)); // the bee flies here
        if (state === 'come') { const e = clamp(tm / 0.8, 0, 1), z = 1 - (1 - e) ** 3; bx = lerp((ph > 0 ? 1 : -1) * (S.W / 2 / S.k + 170), S.amp * Math.sin(ph), z); by = ty + (1 - z) * 60; if (e >= 1) { state = 'swing'; tm = 0; } } else if (state === 'swing') { ph += dt * speed; bx = S.amp * Math.sin(ph); by = near(by, ty + Math.sin(S.t * 3) * 5, dt * 6); } else { by += dt * 220; bx += Math.sign(bx || 1) * dt * 60; }
        if (fall && state === 'fall') { fall.vy -= 2100 * dt; const y0 = fall.y; fall.y += fall.vy * dt; const d = fall.x - tip(); if (fall.cherry) fall.x = near(fall.x, tip(), dt * 7); fall.rot = near(fall.rot, 0, dt * 6); if (fall.y <= topY() && y0 >= topY() - 60 && (fall.cherry || Math.abs(d) < (rounds ? 108 : 122))) { fall.y = topY(); land(); } else if (fall.y < topY() - 10) miss(Math.sign(d) || 1); }
        if (fall && state === 'miss') { const q = fall, f = q.eat; q.t += dt / 0.72; const e = Math.min(1, q.t); q.x = lerp(q.x0, f.x, e); q.y = lerp(q.y0, f.y, e) + Math.sin(e * Math.PI) * 90; q.rot += dt * 5 * f.side; q.s = lerp(1, 0.16, e * e); f.mouth = near(f.mouth, 1, dt * 14); if (e >= 1) eaten(f); }
        for (const q of tower) { q.u = Math.min(1, q.u + dt * 5); q.sq = Math.max(0, q.sq - dt * 2.1); } if (cherry) cherry.sq = Math.max(0, cherry.sq - dt * 1.8);
        for (const f of pals) { f.bob += dt; const want = state === 'end' ? topY() * (f.side < 0 ? 0.42 : 0.7) : Math.max(150, topY() + (f.eat ? -20 : 26)) + Math.sin(f.bob * 1.6) * 9; f.y = f.y ? near(f.y, want, dt * 2.6) : want; f.x = f.side * (S.px + (state === 'end' ? 30 : 0) - (f.eat ? 14 : 0)); K.live(f, dt, S.t); if (f.t0 > 0) { f.t0 -= dt; f.mouth = 0.45 + 0.45 * Math.sin(S.t * 26); } const [ax, ay] = fall ? [fall.x, fall.y] : [bx, by]; f.lx = near(f.lx, clamp((ax - f.x) / 200, -1, 1), dt * 7); f.ly = near(f.ly, clamp((f.y - ay) / 200, -1, 1), dt * 7); }
        puffs.step(dt); if (state === 'end' && tm > 0.6 && Math.random() < dt * 7) puffs.add({ kind: pick(['heart', 'star']), x: rand(0, S.W), y: S.H + 10, vy: -rand(90, 190), vx: rand(-14, 14), r: rand(8, 16) * S.k, col: pick(['#ff9ccb', '#ffe27a', '#fff']), al: 0.9, life: 3.4 });
      }

      // ---------- the world: garden, clouds, stars ----------
      function world(c) {
        const { W, H, k } = S, u = k * zoom, alt = (y) => cam + (S.gy - y) / u, g0 = c.createLinearGradient(0, 0, 0, H); for (let i = 0; i <= 6; i++) g0.addColorStop(i / 6, skyAt(alt((H * i) / 6))); c.fillStyle = g0; c.fillRect(0, 0, W, H);
        const half = W / 2 / u, at = (x, a, f) => { const [X, Y] = scr(x, a); if (Y < -260 * u || Y > H + 260 * u) return; c.save(); c.translate(X, Y); c.scale(u, u); f(); c.restore(); };
        for (let i = 0; i < 46; i++) { const a = 860 + P.rnd(i) * 760, x = (P.rnd(i + 50) * 2 - 1) * half, [X, Y] = scr(x, a); if (Y > -20 && Y < H) { const z = 0.45 + 0.55 * Math.sin(S.t * (1.4 + P.rnd(i + 9)) + i); App.Doll.util.twinkle(c, X, Y, (4 + 8 * P.rnd(i + 20)) * u, clamp((a - 820) / 220, 0, 1) * (0.35 + 0.65 * Math.abs(z)), '#fffbe0'); } }
        at(Math.min(half - 84, 330), 1150, () => moon(c, 74, S.t, state === 'end' ? 'yum' : 'smile')); at(-half * 0.55, 560, () => P.rainbowArc(c, 0, 60, 190, 13, 0.6));
        [[-0.72, 300, 40], [0.7, 390, 46], [-0.35, 500, 36], [0.55, 620, 50], [-0.8, 700, 46], [0.2, 760, 34], [-0.5, 900, 40], [0.86, 860, 34]].forEach(([x, a, r], i) => { const X = ((((x * half + S.t * (5 + i)) + half + 130) % (half * 2 + 260)) + half * 2 + 260) % (half * 2 + 260) - half - 130; at(X, a, () => { P.cloud(c, 0, 5, r, 'rgba(120,150,210,.22)'); P.cloud(c, 0, 0, r, a > 800 ? '#e9e2ff' : '#ffffff'); }); });
        for (const [i, a] of [[0, 380], [1, 440], [2, 590]]) { const X = ((S.t * 34 + i * 260) % (half * 2 + 200)) - half - 100; at(X, a + Math.sin(S.t * 2 + i) * 10, () => { c.beginPath(); const f = Math.sin(S.t * 9 + i) * 9; c.moveTo(-20, -f); c.quadraticCurveTo(-9, -12, 0, 2); c.quadraticCurveTo(9, -12, 20, -f); ink(c, 5, '#5a6fa8'); }); }
        // the garden
        const [, Y0] = scr(0, -54); if (Y0 < H + 420 * u) { c.save(); c.translate(S.cx, Y0); c.scale(u, u); const w = half + 40; c.fillStyle = '#a9e3a0'; c.beginPath(); c.moveTo(-w, 400); c.lineTo(-w, -60); c.bezierCurveTo(-w * 0.5, -170, -w * 0.1, -20, w * 0.3, -96); c.bezierCurveTo(w * 0.6, -150, w * 0.8, -80, w, -90); c.lineTo(w, 400); c.fill(); for (const [x, z] of [[-0.86, 1], [-0.62, 0.72], [0.66, 0.8], [0.9, 1.05]]) { c.save(); c.translate(x * half, -40); c.scale(z, z); body(c, () => rr(c, -11, -20, 22, 76, 6), '#b07a4c', 5); G.union(c, () => G.discs(c, [[0, -80, 50], [-38, -48, 36], [38, -48, 36]]), lg(c, 0, -130, 0, -10, '#8fe08a', '#57bf72')); c.restore(); }
          c.fillStyle = lg(c, 0, 0, 0, 260, '#8fdc7e', '#5cbf6a'); c.beginPath(); c.moveTo(-w, 400); c.lineTo(-w, 6); c.quadraticCurveTo(0, -34, w, 10); c.lineTo(w, 400); c.fill(); for (let i = 0; i < 16; i++) { const x = (P.rnd(i + 3) * 2 - 1) * half, y = 22 + P.rnd(i + 30) * 120; App.Doll.util.flower(c, x, y, 9 + 5 * P.rnd(i), ['#fff', '#ff9ccb', '#ffe27a', '#c6a6ff'][i % 4], '#ffb02e'); }
          // a table with a cloth
          oval(c, 0, 118, 250, 26); c.fillStyle = 'rgba(40,90,50,.22)'; c.fill(); body(c, () => { c.beginPath(); c.moveTo(-222, 0); c.lineTo(-206, 92); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-206 + (i + 0.5) * 51.5, 124, -206 + (i + 1) * 51.5, 92); c.lineTo(222, 0); c.closePath(); }, lg(c, 0, 0, 0, 110, '#ffffff', '#ffd3e3'), 6); c.fillStyle = '#ff9ccb'; for (let i = 0; i < 8; i++) { dot(c, -180 + i * 51.5, 66, 8); c.fill(); } body(c, () => oval(c, 0, 0, 224, 40), '#fff3f8', 6); c.restore(); }
      }
      const drawLayer = (c, q, o = {}) => { const cv = pic(q); c.drawImage(cv, -R - 15, -HH - R * KK - 13, R * 2 + 30, HH + R * KK * 2 + 26); K.face(c, 14, -14, 1.08, { m: q.m, lx: o.lx || 0, ly: o.ly || 0, b: K.blinks(S.t, q.i) }); K.text(c, App.arNum(q.n), -86, -8, 44, '#fff'); };
      const cherryAt = (c) => { c.scale(2.3, 2.3); K.TOPS.cherry.draw(c, S.t); K.face(c, 0, -17, 0.4, { m: 'laugh', cheeks: false }); };
      function draw(c) {
        const u = S.k * zoom, sway = Math.sin(S.t * 9) * shake * shake * 11 + Math.sin(S.t * 1.3) * tower.length * 0.5; world(c); const [bxs, bys] = scr(0, 0); c.save(); c.translate(bxs, bys); c.scale(u, u); K.cakeStand(c, 178, KK, 54); c.restore();
        const eye = fall && !fall.eat ? [fall.x, fall.y] : [bx, by - HANG]; tower.forEach((q, i) => { const e = q.u * q.u * (3 - 2 * q.u), x = lerp(q.x0, q.x, e) + sway * ((i + 1) / N) ** 1.6, z = q.sq * Math.sin(q.sq * 13) * 0.17, [X, Y] = scr(x, i * HH); if (Y < -200 * u || Y > S.H + 200 * u) return; c.save(); c.translate(X, Y); c.rotate(((sway * (i + 1)) / N) * 0.0016); c.scale(u * (1 + z * 0.6), u * (1 - z)); drawLayer(c, q, { lx: clamp((eye[0] - x) / 130, -1, 1), ly: clamp((i * HH - eye[1]) / 160, -1, 1) }); c.restore(); });
        const tx = tip() + (tower.length ? sway * (tower.length / N) ** 1.6 : 0); if (cherry) { const [X, Y] = scr(tx, topY()); c.save(); c.translate(X, Y); c.scale(u, u * (1 - cherry.sq * Math.sin(cherry.sq * 14) * 0.2)); cherryAt(c); c.restore(); }
        // where it would land
        if (ghost > 0.05 && (next || fall)) { const [X, Y] = scr(tx, topY()), d = bx - tx, on = Math.abs(d) < 150; c.save(); c.translate(X, Y); c.scale(u, u); oval(c, 0, 0, tower.length ? 144 : 168, tower.length ? 40 : 46); c.clip(); oval(c, d, 0, next && next.cherry ? 34 : 118, next && next.cherry ? 10 : 33); c.fillStyle = `rgba(90,30,100,${(on ? 0.26 : 0.14) * ghost})`; c.fill(); c.restore(); }
        for (const f of pals) friend(c, f, u); if (fall) { const [X, Y] = scr(fall.x, fall.y); c.save(); c.translate(X, Y); c.rotate(fall.rot); c.scale(u * (fall.s || 1), u * (fall.s || 1)); if (fall.cherry) cherryAt(c); else { fall.m = fall.eat ? 'wow' : 'laugh'; drawLayer(c, fall, { ly: 1 }); } c.restore(); }
        if (state !== 'end' || tm < 1.4) { const [X, Y] = scr(bx, by), tilt = state === 'swing' ? Math.cos(ph) * 0.12 : 0; c.save(); c.translate(X, Y); c.scale(u, u); c.rotate(tilt); if (next) { c.lineCap = 'round'; const w = next.cherry ? 6 : 132; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 16, 34); c.lineTo(s * w, next.cherry ? 66 : HANG - HH - 4); ink(c, 7); c.lineWidth = 3; c.strokeStyle = '#ffe3a8'; c.stroke(); } c.save(); c.translate(0, HANG + (next.cherry ? 6 : 0)); if (next.cherry) cherryAt(c); else drawLayer(c, next, { ly: 1, lx: Math.cos(ph) * 0.6 }); c.restore(); } bee(c, S.t, { m: state === 'fall' ? 'wow' : 'smile', lx: Math.cos(ph) * 0.5, ly: 0.7, b: K.blinks(S.t, 2) }); c.restore(); }
        puffs.draw(c); if (hint > 0 && state === 'swing' && Math.abs(bx - tip()) < 70 && !S.ptr.size) { const [X, Y] = scr(bx, by - HANG); G.hand(c, 0.22 + 0.2 * Math.abs(Math.sin(S.t * 6)), S.min * 0.15, X + 10 * u, Y + 6 * u); }
      }
      function friend(c, f, u) { const [X, Y] = scr(f.x, f.y), s = 0.44; c.save(); c.translate(X, Y); c.scale(u * s, u * s); c.rotate(Math.sin(f.bob * 1.3) * 0.05); const col = f.o.col; for (const z of [-1, 1]) { c.beginPath(); c.moveTo(z * 92, 128); c.lineTo(z * 74, -196); ink(c, 6, '#8a5b46'); } G.union(c, () => { c.beginPath(); c.moveTo(-64, -190); c.bezierCurveTo(-190, -300, -150, -470, 0, -470); c.bezierCurveTo(150, -470, 190, -300, 64, -190); c.closePath(); }, lg(c, -140, 0, 140, 0, css(light(col, 0.35)), col, css(dark(col, 0.12))), 6); c.save(); c.beginPath(); c.moveTo(-64, -190); c.bezierCurveTo(-190, -300, -150, -470, 0, -470); c.bezierCurveTo(150, -470, 190, -300, 64, -190); c.clip(); c.fillStyle = 'rgba(255,255,255,.55)'; oval(c, 0, -330, 34, 170); c.fill(); oval(c, -128, -330, 30, 150); c.fill(); oval(c, 128, -330, 30, 150); c.fill(); c.restore(); body(c, () => rr(c, -70, -200, 140, 26, 10), css(dark(col, 0.18)), 6); c.save(); c.beginPath(); c.rect(-200, -190, 400, 340); c.clip(); G.toy(c, f, S.t); c.restore(); body(c, () => { c.beginPath(); c.moveTo(-112, 128); c.lineTo(112, 128); c.lineTo(90, 232); c.quadraticCurveTo(0, 250, -90, 232); c.closePath(); }, lg(c, 0, 128, 0, 240, '#f2bd7c', '#d99450'), 7); c.strokeStyle = 'rgba(120,70,30,.35)'; c.lineWidth = 6; for (const y of [160, 192, 222]) { c.beginPath(); c.moveTo(-104 + (y - 128) * 0.2, y); c.lineTo(104 - (y - 128) * 0.2, y); c.stroke(); } body(c, () => rr(c, -122, 112, 244, 30, 14), '#e8a862', 7); c.restore(); }

      const poke = g.idle(6000, () => { if (state !== 'swing') return; hint = 6; g.say(n >= N ? 'والآن الكرزة فوق القمة!' : 'اضغط لتنزل الطبقة فوق الكعكة!'); });
      let acts = 0; g.bot = () => { if (state !== 'swing') return null; if (Math.abs(bx + Math.cos(ph) * S.amp * 0.12 - tip()) < 34 || (++acts > 30 && n === 3 && Math.abs(bx - tip()) > 150)) { acts = n === 3 ? -9999 : acts; return { tap: [S.cx, S.H * 0.4], pause: 200 }; } return null; };
      S.size(); begin(); S.run();
    },
  });
})();
