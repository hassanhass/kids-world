/* a0 — الفيل الشفّاط: the wind has blown leaves, paper and popcorn over the meadow. The elephant's trunk follows the finger and sucks
   everything up; little dust balls run away from it. When the elephant is full it sneezes — and the whole meadow is in bloom. */
(() => {
  const { rand, pick, Sound, FX, SFX, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light, dark, flower } = App.Doll.util, { lg, body, LN, PAINT: P } = G, { oval, dot, ink, near } = K;

  // what lies about; about 60 × 60 around 0,0
  const leaf = (a) => (c) => { body(c, () => { c.beginPath(); c.moveTo(-30, 12); c.quadraticCurveTo(-22, -26, 26, -24); c.quadraticCurveTo(28, 22, -14, 24); c.quadraticCurveTo(-24, 24, -30, 12); c.closePath(); }, lg(c, -30, 0, 28, 0, css(light(a, 0.25)), a), 4); c.beginPath(); c.moveTo(-38, 24); c.quadraticCurveTo(-10, 8, 16, -14); c.moveTo(-10, 8); c.lineTo(-6, -8); c.moveTo(0, 0); c.lineTo(14, 4); ink(c, 3); };
  const JUNK = [
    leaf('#ff8a3d'), leaf('#f2503f'), leaf('#ffc42e'), leaf('#c98a3a'),
    (c) => K.paper(c), (c) => K.paper(c, '#fff3c9', '#e2c98e'),
    (c) => { c.beginPath(); c.moveTo(8, -26); c.lineTo(13, -42); c.lineTo(24, -44); ink(c, 7); ink(c, 3.4, '#ff7a8c'); body(c, () => G.rr(c, -20, -26, 40, 56, 6), lg(c, 0, -26, 0, 30, '#ffb45c', '#ff8a3d'), 4); body(c, () => G.rr(c, -20, -8, 40, 24, 1), '#fff', 3); dot(c, 0, 4, 8); c.fillStyle = '#ff9a3d'; c.fill(); c.beginPath(); c.moveTo(0, -4); c.lineTo(5, -9); ink(c, 3, '#4fae52'); },
    (c) => { body(c, () => { c.beginPath(); c.moveTo(-4, -30); c.bezierCurveTo(8, -34, 12, -20, 10, -8); c.bezierCurveTo(26, 2, 34, 18, 26, 28); c.bezierCurveTo(16, 26, 10, 12, 4, 6); c.bezierCurveTo(4, 16, 2, 28, -6, 32); c.bezierCurveTo(-14, 24, -10, 10, -6, 2); c.bezierCurveTo(-14, 8, -22, 20, -32, 18); c.bezierCurveTo(-34, 4, -18, -6, -8, -10); c.bezierCurveTo(-8, -18, -10, -26, -4, -30); c.closePath(); }, lg(c, 0, -30, 0, 32, '#ffe870', '#ffcf2e'), 4); c.fillStyle = '#7a5230'; oval(c, 0, -30, 5, 4); c.fill(); },
    (c) => { body(c, () => { c.beginPath(); c.moveTo(-34, 2); c.lineTo(32, -24); c.lineTo(10, 26); c.lineTo(0, 8); c.closePath(); }, '#fff', 4); body(c, () => { c.beginPath(); c.moveTo(32, -24); c.lineTo(0, 8); c.lineTo(-6, 26); c.lineTo(-10, 10); c.closePath(); }, '#cfe3fb', 3.6); },
    (c) => { G.union(c, () => G.discs(c, [[-10, 4, 13], [9, 7, 13], [0, -10, 14]]), '#fff6d8', 4); c.fillStyle = '#ffd86b'; for (const [x, y] of [[-8, 2], [8, 6], [1, -8]]) { dot(c, x, y, 5); c.fill(); } },
    (c) => { for (const s of [-1, 1]) body(c, () => { c.beginPath(); c.moveTo(s * 14, 0); c.lineTo(s * 32, -13); c.lineTo(s * 27, 0); c.lineTo(s * 32, 13); c.closePath(); }, '#ff9ccb', 3.6); body(c, () => { c.beginPath(); c.ellipse(0, 0, 18, 14, 0, 0, TAU); }, '#ff6fa8', 3.6); c.beginPath(); c.moveTo(-6, -12); c.lineTo(-10, 12); c.moveTo(7, -13); c.lineTo(3, 13); ink(c, 3.4, '#ffd6e8'); },
  ];
  const BLOOM = ['#ff7fae', '#ffd23f', '#ff8a4d', '#a98cf0', '#6fc3ff', '#ffffff'];

  App.register({
    id: 'trunk', name: 'الفيل الشفّاط', emoji: '🐘', colors: ['#d6f3c2', '#6cc46a', '#3a8f4a'], bg: '#cdeffc', cat: 'clean', rank: 5,
    pic(c) { c.scale(0.21, 0.21); c.translate(20, 70); const A = { full: 0.3, m: 'laugh', lx: 0, ly: 0, t: 1 }; elephant(c, A); trunk(c, [[0, 20], [6, 70], [30, 116], [80, 130], [124, 104], [136, 52], [130, 4], [126, -40], [122, -80]], 1, []); },
    start(g) {
      g.root.classList.add('kb');
      const N = 16, puffs = new G.Puffs(260), air = K.hum(g, { freq: 900, q: 0.8, vol: 0.16 }), engine = K.hum(g, { kind: 'motor', freq: 110, cut: 420, vol: 0.05 }), E = { full: 0, m: 'smile', lx: 0, ly: 0, t: 0, ah: 0 };
      let junk = [], blooms = [], flies = [], pts = [], tip = { x: 0, y: 0 }, bulge = [], total = 1, got = 0, mode = 'wind', tm = 0, hint = 0, first = true, tick = 0, blow = 0, round = 0, last = 0, aim = null, stay = 0;
      const S = G.stage(g, {
        layout(S) { const { W, H, land } = S, h = H - S.top; S.k = land ? Math.min(h / 640, W / 900) : Math.min(W / 480, h / 780); S.hz = S.top + h * (land ? 0.17 : 0.15); S.ex = W / 2; S.ey = H - S.bot - 104 * S.k; if (!pts.length) for (let i = 0; i < N; i++) pts.push([S.ex, S.ey - i * 10 * S.k]); for (const q of junk) { q.x = q.u * W; q.y = lerp(S.hz + 34 * S.k, S.ey - 150 * S.k, q.v); } for (const b of blooms) { b.x = b.u * W; b.y = lerp(S.hz + 20 * S.k, H - 20, b.v); } },
        back, tick: step, draw, down(p) { poke(); first = false; hint = 0; if (mode === 'play') Sound.tone({ freq: 180, slide: 420, dur: 0.25, vol: 0.08, type: 'triangle' }); }, move() { poke(); },
      });

      function begin() {
        const area = (S.W * (S.ey - S.hz)) / (S.k * S.k); total = Math.round(clamp(area / 15000, 20, 40)) + Math.min(6, round * 2); junk = []; got = last = 0; E.full = 0; mode = 'wind'; tm = 0; bulge = []; g.progress(0, 5);
        for (let i = 0; i < total; i++) { const ball = i < 3 + Math.min(2, round), tries = []; for (let j = 0; j < 9; j++) { const u = rand(0.05, 0.95), v = Math.random(), x = u * S.W, y = lerp(S.hz + 34 * S.k, S.ey - 150 * S.k, v); let d = 1e9; for (const q of junk) d = Math.min(d, Math.hypot(q.x - x, q.y - y)); tries.push([d, u, v, x, y]); } tries.sort((a, b) => b[0] - a[0]); const [, u, v, x, y] = tries[0]; junk.push({ ball, draw: ball ? null : pick(JUNK), u, v, x, y, vx: 0, vy: 0, r: rand(0, TAU), s: rand(0.95, 1.3) * S.k, in: -rand(0, 0.9), side: Math.random() < 0.5 ? -1 : 1, z: 0, tired: 0, c: pick(['#b9a7c9', '#c9b59a', '#a9b8c9']), i }); }
        Sound.noise({ dur: 1.8, vol: 0.16, freq: 500, sweep: 1300, q: 0.7, attack: 0.5 }); g.say(round ? 'هبّت الريح مرة أخرى!' : 'هبّت الريح واتّسخت الحديقة!');
      }
      function eat(q) {
        got++; junk.splice(junk.indexOf(q), 1); bulge.push(1); const n = got / total; E.full = n; E.gulp = 0.25; Sound.tone({ freq: rand(260, 340) + n * 260, slide: 620 + n * 300, dur: 0.09, vol: 0.17 }); if (q.ball) { [0, 0.07, 0.14].forEach((t, i) => Sound.tone({ freq: 900 + i * 160, slide: 1300 + i * 160, dur: 0.08, vol: 0.08, delay: t })); E.joy = 1; } const st = Math.floor(n * 5 + 0.001); if (st > last) { last = st; g.progress(st, 5); if (st < 5) Sound.ding(); }
        if (got === total) { mode = 'full'; tm = 0; g.progress(5, 5); g.quiet(() => { g.say('آه… آه… هاتشي!', () => {}); g.timeout(sneeze, 1500); }, 300, 1200); }
      }
      function sneeze() {
        mode = 'sneeze'; tm = 0; blow = 1; SFX.play('elephant', { vol: 0.8 }); Sound.noise({ dur: 0.7, vol: 0.5, freq: 900, sweep: 3000, q: 0.5 }); FX.confetti(90); const n = Math.round(clamp((S.W * (S.H - S.hz)) / (S.k * S.k) / 12000, 22, 46));
        blooms = blooms.slice(-Math.round(n * 0.5)); for (let i = 0; i < n; i++) { const u = rand(0.03, 0.97), v = Math.random(); blooms.push({ u, v, x: u * S.W, y: lerp(S.hz + 20 * S.k, S.H - 20, v), c: pick(BLOOM), s: rand(0.8, 1.25) * lerp(0.6, 1.1, v), t: -rand(0.1, 0.9), n: pick([5, 5, 6, 7]) }); } blooms.sort((a, b) => a.y - b.y); for (let i = 0; i < 3; i++) flies.push({ x: S.ex, y: S.ey - 200 * S.k, a: rand(0, TAU), c: pick(['#ff9ccb', '#8fd6ff', '#ffd23f', '#c4a5ff']), t: rand(0, 9) }); flies = flies.slice(-7);
        for (let i = 0; i < 26; i++) { const a = rand(-2.6, -0.5); puffs.add({ kind: pick(['star', 'heart', 'dot']), x: tip.x, y: tip.y, vx: Math.cos(a) * rand(200, 620) * S.k, vy: Math.sin(a) * rand(300, 760) * S.k, g: 700 * S.k, r: rand(7, 15) * S.k, col: pick(BLOOM), al: 1, life: rand(0.9, 1.6), vr: rand(-6, 6) }); }
        E.m = 'laugh'; g.timeout(() => { round++; g.celebrate({ emoji: '🌷', text: 'حديقة جميلة!', say: 'صارت الحديقة نظيفة ومليئة بالزهور!', then: () => { E.m = 'smile'; begin(); } }); }, 2300);
      }

      function step(dt) {
        const k = S.k, bx = S.ex, by = S.ey + 24 * k; E.t = S.t; tm += dt; tick += dt; hint = Math.max(0, hint - dt); E.gulp = Math.max(0, (E.gulp || 0) - dt); E.joy = Math.max(0, (E.joy || 0) - dt); blow = near(blow, 0, dt * 1.6); E.b = K.blinks(S.t, 1);
        let p = null; for (const q of S.ptr.values()) p = q; if (p) { aim = { x: p.x, y: p.y, vx: 0, vy: 0 }; stay = 0.6; } else if ((stay -= dt) > 0) p = aim; /* a short tap is enough: the trunk still goes there */ const on = p && mode === 'play'; let tx, ty; if (on) { tx = p.x; ty = Math.min(p.y, S.ey + 10 * k); } else if (mode === 'full') { tx = bx + Math.sin(S.t * 30) * 6 * k; ty = S.ey - 230 * k - tm * 30 * k; } else if (mode === 'sneeze') { tx = bx; ty = S.ey - 330 * k + tm * 60 * k; } else { tx = bx + Math.sin(S.t * 1.3) * 90 * k; ty = S.ey - 190 * k + Math.cos(S.t * 1.7) * 26 * k; }
        tip.x = near(tip.x || bx, tx, dt * (on ? 16 : 6)); tip.y = near(tip.y || by, ty, dt * (on ? 16 : 6));
        // the chain: it reaches the finger wherever it is
        const n = N - 1, d = Math.hypot(tip.x - bx, tip.y - by), seg = Math.max((d / n) * 1.045, (250 * k) / n); for (let it = 0; it < 4; it++) { pts[n] = [tip.x, tip.y]; for (let i = n - 1; i >= 0; i--) { const [ax, ay] = pts[i + 1], q = pts[i], r = Math.hypot(q[0] - ax, q[1] - ay) || 1; pts[i] = [ax + ((q[0] - ax) / r) * seg, ay + ((q[1] - ay) / r) * seg]; } pts[0] = [bx, by]; for (let i = 1; i <= n; i++) { const [ax, ay] = pts[i - 1], q = pts[i], r = Math.hypot(q[0] - ax, q[1] - ay) || 1; pts[i] = [ax + ((q[0] - ax) / r) * seg, ay + ((q[1] - ay) / r) * seg]; } } pts[n] = [tip.x, tip.y];
        bulge = bulge.map((b) => b - dt * 1.9).filter((b) => b > 0); E.lx = clamp((tip.x - bx) / (220 * k), -1, 1); E.ly = clamp((tip.y - S.ey) / (260 * k), -1, 0.6); E.m = mode === 'full' ? 'wow' : mode === 'sneeze' || E.joy > 0 ? 'laugh' : 'smile'; E.ah = near(E.ah, mode === 'full' ? 1 : 0, dt * 3); air.set(on ? 1 : 0, 760 + Math.sin(S.t * 11) * 120); engine.set(on ? 0.9 : 0, 104 + (on ? Math.hypot(p.vx, p.vy) * 0.6 : 0)); E.on = on;
        let landed = true; const R = 165 * k;
        for (const q of [...junk]) {
          if (q.in < 1) { q.in = Math.min(1, q.in + dt * 0.75); if (q.in < 1) landed = false; continue; }
          if (q.ball) { const dx = q.x - tip.x, dy = q.y - tip.y, D = Math.hypot(dx, dy); if (on && D < 215 * k && q.tired < 1.5) { q.tired += dt * (junk.length < 7 ? 2 : 1); const v = 205 * k; q.vx = near(q.vx, (dx / D) * v, dt * 8); q.vy = near(q.vy, (dy / D) * v, dt * 8); q.run = 1; } else { q.tired = Math.max(0, q.tired - dt * 0.08); q.run = near(q.run || 0, 0, dt * 4); } const l = 40 * k; if (q.x < l || q.x > S.W - l) { q.vx *= -0.6; q.x = clamp(q.x, l, S.W - l); } const t0 = S.hz + 24 * k, t1 = S.ey - 130 * k; if (q.y < t0 || q.y > t1) { q.vy *= -0.6; q.y = clamp(q.y, t0, t1); } q.z = Math.abs(Math.sin(S.t * 13 + q.i)) * 15 * k * q.run; }
          if (on) { const dx = tip.x - q.x, dy = tip.y - q.y, D = Math.hypot(dx, dy) || 1; if (D < 30 * k) { eat(q); continue; } if (D < R && !(q.ball && q.tired < 1.5)) { const f = (1 - D / R) * 5200 * k + 500 * k; q.vx += (dx / D) * f * dt; q.vy += (dy / D) * f * dt; q.r += dt * 9; q.pull = clamp(1 - D / R, 0, 1); } else q.pull = 0; } else q.pull = 0;
          const fr = Math.exp(-dt * (q.pull ? 3.4 : 5)); q.vx *= fr; q.vy *= fr; q.x += q.vx * dt; q.y += q.vy * dt; q.u = q.x / S.W;
        }
        if (mode === 'wind' && landed) { mode = 'play'; if (first) hint = 9; if (first) g.quiet(() => { if (mode === 'play') g.say('حرّك خرطوم الفيل واشفط الأوراق!'); }, 100, 1800); poke(); }
        if (on && tick > 0.05) { tick = 0; const a = rand(0, TAU), r = rand(60, 130) * k; puffs.add({ x: tip.x + Math.cos(a) * r, y: tip.y + Math.sin(a) * r, vx: -Math.cos(a) * r * 3, vy: -Math.sin(a) * r * 3, r: 3 * k, r1: 1, col: '#ffffff', al: 0.8, life: 0.3 }); }
        for (const b of blooms) if (b.t < 1) { const o = b.t; b.t = Math.min(1, b.t + dt * 1.5); if (o < 0 && b.t >= 0) G.chime(pick([72, 74, 76, 79, 81, 84]), 0.07); } for (const f of flies) { f.t += dt; f.a += Math.sin(f.t * 1.3) * dt * 1.6; f.x += Math.cos(f.a) * 62 * k * dt; f.y += (Math.sin(f.a) * 44 + Math.sin(f.t * 5) * 20) * k * dt; if (f.x < 30 || f.x > S.W - 30) f.a = Math.PI - f.a; if (f.y < S.top || f.y > S.ey - 120 * k) f.a = -f.a; f.x = clamp(f.x, 20, S.W - 20); f.y = clamp(f.y, S.top, S.ey); } puffs.step(dt);
      }

      function back(c, S) {
        const { W, H, k, hz } = S; c.fillStyle = lg(c, 0, 0, 0, hz, '#9fdcff', '#e4f7ff'); c.fillRect(0, 0, W, hz + 4); for (const [x, y, r] of [[0.16, 0.45, 0.032], [0.5, 0.3, 0.026], [0.83, 0.5, 0.036]]) P.cloud(c, W * x, hz * y + 6, Math.max(12, S.min * r), '#fff'); for (const [x, r, col] of [[0.1, 0.3, '#9bdc8c'], [0.62, 0.34, '#8dd482'], [0.98, 0.26, '#a5e296']]) { c.fillStyle = col; oval(c, W * x, hz + 8 * k, W * r, 62 * k); c.fill(); }
        c.fillStyle = lg(c, 0, hz, 0, H, '#a5e58c', '#6cc468'); c.fillRect(0, hz, W, H - hz); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.1)' : 'rgba(40,140,60,.07)'; const y = hz + (H - hz) * (i / 6) ** 1.35; oval(c, W / 2, y + 60 * k, W * 0.9, 34 * k + i * 10 * k); c.fill(); }
        for (const [x, s] of [[0.05, 1], [0.95, 1.1], [0.28, 0.6], [0.75, 0.62]]) { const X = W * x, Y = hz + 14 * k, z = s * 62 * k; body(c, () => G.rr(c, X - z * 0.14, Y - z * 0.7, z * 0.28, z * 0.75, z * 0.08), '#b07a4a', Math.max(2, 3 * k)); G.union(c, () => G.discs(c, [[X, Y - z * 1.35, z * 0.52], [X - z * 0.4, Y - z * 0.98, z * 0.42], [X + z * 0.4, Y - z * 0.98, z * 0.42]]), '#6ccb72', Math.max(1.4, 2.4 * k)); }
        c.strokeStyle = 'rgba(50,140,60,.4)'; c.lineCap = 'round'; c.lineWidth = 3 * k; for (let i = 0; i < 70; i++) { const x = W * P.rnd(i + 5), y = lerp(hz + 20 * k, H, P.rnd(i + 90)), z = (6 + 10 * (y - hz) / (H - hz)) * k; c.beginPath(); c.moveTo(x - z * 0.5, y - z); c.lineTo(x, y); c.lineTo(x + z * 0.6, y - z * 0.9); c.stroke(); }
      }
      function bloom(c, b) { const e = clamp(b.t, 0, 1), z = (1 - (1 - e) ** 3) * (1 + 0.25 * Math.sin(e * Math.PI)) * b.s * S.k; if (z < 0.02) return; c.save(); c.translate(b.x, b.y); c.scale(z, z); c.rotate(Math.sin(S.t * 1.8 + b.x) * 0.07); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -18, 0, -36); ink(c, 6, '#3f9a4e'); c.fillStyle = '#5cc46a'; oval(c, 9, -14, 10, 4.6, -0.5); c.fill(); flower(c, 0, -44, 23, dark(b.c, 0.4), '#ffb52e', b.n, 0.2); flower(c, 0, -44, 20, b.c, '#ffcf3f', b.n, 0.2); c.restore(); }
      function draw(c) {
        const k = S.k; for (const b of blooms) if (b.t >= 0) bloom(c, b);
        for (const q of junk) {
          let x = q.x, y = q.y, r = q.r, s = q.s * (1 - (q.pull || 0) * 0.35); if (q.in < 1) { const e = clamp(q.in, 0, 1), o = 1 - (1 - e) ** 2; if (e <= 0) continue; x = lerp(q.side < 0 ? -60 : S.W + 60, q.x, o); y = lerp(q.y - 260 * k, q.y, o) + Math.sin(e * 9 + q.i) * 34 * k * (1 - e); r += (1 - e) * 9; } if (!q.pull) { oval(c, x, y + 20 * s, 24 * s, 6 * s); c.fillStyle = 'rgba(30,90,40,.18)'; c.fill(); }
          c.save(); c.translate(x, y - (q.z || 0)); c.scale(s, s); if (q.ball) dust(c, q); else { c.rotate(r); q.draw(c); } c.restore();
        }
        for (const f of flies) { const w = Math.abs(Math.sin(f.t * 11)); c.save(); c.translate(f.x, f.y); c.rotate(0.3 * Math.sin(f.a)); c.scale(k, k); for (const s of [-1, 1]) { c.save(); c.scale(s * (0.35 + 0.65 * w), 1); body(c, () => { c.beginPath(); c.moveTo(2, 0); c.bezierCurveTo(8, -30, 36, -30, 30, -6); c.bezierCurveTo(36, 18, 12, 24, 2, 4); c.closePath(); }, f.c, 3.4); c.restore(); } oval(c, 0, 0, 3.6, 13); c.fillStyle = LN; c.fill(); c.restore(); }
        c.save(); c.translate(S.ex, S.ey); c.scale(k, k); if (mode === 'full') { c.translate(Math.sin(S.t * 44) * 3, -tm * 7); } elephant(c, E); c.restore(); trunk(c, pts, k, bulge, E.on ? 1 : blow > 0.1 ? 1 : 0, S.t); puffs.draw(c);
        if (blow > 0.15) { const [x, y] = pts[N - 1]; c.save(); c.globalAlpha = blow * 0.6; c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.24, r = (1.3 - blow) * 420 * k; dot(c, x + Math.cos(a) * r, y + Math.sin(a) * r, 26 * k * blow); c.fill(); } c.restore(); }
        if (hint > 0 && !S.ptr.size && junk.length && mode === 'play') { const q = junk.find((z) => !z.ball) || junk[0]; G.hand(c, S.t, S.min * 0.14, tip.x, tip.y, q.x, q.y); }
      }
      const poke = g.idle(6500, () => { if (mode !== 'play' || S.ptr.size) return; hint = 4.5; g.say('حرّك خرطوم الفيل واشفط الأوراق!'); });
      g.bot = () => { if (mode !== 'play' || !junk.length) return null; const l = junk.slice(0, 6), p = [[tip.x, tip.y]]; let a = p[0]; while (l.length) { l.sort((x, y) => Math.hypot(x.x - a[0], x.y - a[1]) - Math.hypot(y.x - a[0], y.y - a[1])); const q = l.shift(); a = [q.x, q.y]; p.push(a); } return { drag: p, ms: 260 }; };
      S.size(); begin(); S.run();
    },
  });

  // a dust ball with a face and little feet
  function dust(c, q) { const r = q.run || 0; for (const s of [-1, 1]) { oval(c, s * 11, 25, 8, 5); c.fillStyle = '#8a7899'; c.fill(); } c.fillStyle = q.c; c.beginPath(); for (let i = 0; i <= 22; i++) { const a = (i / 22) * TAU, z = 27 + (i % 2 ? 5 : -2); c.lineTo(Math.cos(a) * z, Math.sin(a) * z); } c.closePath(); c.fill(); ink(c, 3.4); K.face(c, 0, -2, 0.62, { m: r > 0.4 ? 'wow' : 'smile', white: true, gap: 20 }); }
  // the elephant from the front: the middle of its face is at 0,0
  function elephant(c, A) {
    const col = '#a9bfe6', f = A.full || 0, w = 128 + 34 * f, fl = Math.sin((A.t || 0) * 2.2) * 5; body(c, () => { c.beginPath(); c.ellipse(0, 190, 150 + 40 * f, 130, 0, 0, TAU); }, lg(c, 0, 80, 0, 260, '#9db4de', '#7f98c8'), 7);
    for (const s of [-1, 1]) { c.save(); c.translate(s * (w - 14), -22); c.rotate(s * (0.1 + fl * 0.016 - 0.16 * (A.ah || 0))); body(c, () => { c.beginPath(); c.moveTo(0, -62); c.bezierCurveTo(s * 60, -128, s * 170, -96, s * 158, 0); c.bezierCurveTo(s * 150, 84, s * 60, 112, 0, 56); c.closePath(); }, col, 7); body(c, () => { c.beginPath(); c.moveTo(s * 18, -40); c.bezierCurveTo(s * 60, -92, s * 132, -66, s * 124, 2); c.bezierCurveTo(s * 118, 58, s * 56, 72, s * 18, 34); c.closePath(); }, '#ffc3d8', 0.1); c.restore(); }
    body(c, () => { c.beginPath(); c.moveTo(-w, 6); c.bezierCurveTo(-w, -92, -74, -142, 0, -142); c.bezierCurveTo(74, -142, w, -92, w, 6); c.bezierCurveTo(w + 8, 86, 76, 122, 0, 122); c.bezierCurveTo(-76, 122, -w - 8, 86, -w, 6); c.closePath(); }, lg(c, 0, -142, 0, 122, '#c6d6f3', col, '#95abd8'), 7); c.fillStyle = '#8fa6d4'; for (const x of [-14, 0, 14]) { c.beginPath(); c.moveTo(x, -140); c.quadraticCurveTo(x * 1.7, -168, x * 2.3, -166); ink(c, 6); }
    K.face(c, 0, -50, 1.32, { m: A.m, white: true, gap: 47, lx: A.lx, ly: A.ly, b: A.ah > 0.4 ? 0 : A.b, mouth: false, lid: '#d9e4f8', cheeks: false }); c.fillStyle = 'rgba(255,110,150,.42)'; for (const s of [-1, 1]) { oval(c, s * (86 + 22 * f), 28, 25 + 12 * f, 17 + 8 * f); c.fill(); } if (A.m === 'laugh' || A.m === 'wow') { body(c, () => { c.beginPath(); c.moveTo(-44, 74); c.quadraticCurveTo(0, 92, 44, 74); c.quadraticCurveTo(34, 118, 0, 118); c.quadraticCurveTo(-34, 118, -44, 74); c.closePath(); }, '#a32650', 5); } else { c.beginPath(); c.moveTo(-50, 74); c.quadraticCurveTo(-28, 98, 0, 96); c.quadraticCurveTo(28, 98, 50, 74); ink(c, 5.4); }
  }
  // the trunk: points from the face to the tip; bulge = things on their way in (1 = tip … 0 = face)
  function trunk(c, pts, k, bulge, on, t = 0) {
    const n = pts.length - 1, wid = (i) => { const u = i / n; let w = lerp(47, 27, u ** 0.8); for (const b of bulge) w += 17 * Math.exp(-((u - b) ** 2) * 160); return w * k; }, run = (ex, col) => { c.fillStyle = col; c.strokeStyle = col; c.lineCap = 'round'; for (let i = 0; i < n; i++) { c.lineWidth = wid(i) * 2 * 0.62 + ex * k * 2; c.beginPath(); c.moveTo(...pts[i]); c.lineTo(...pts[i + 1]); c.stroke(); } };
    const [x1, y1] = pts[n], [x0, y0] = pts[n - 1], a = Math.atan2(y1 - y0, x1 - x0), z = k * (1 + (on ? 0.12 * Math.sin(t * 30) : 0)); run(6.5, LN); const lip = (ex, col) => { c.save(); c.translate(x1, y1); c.rotate(a); c.scale(z, z); oval(c, 4, 0, 15 + ex, 27 + ex); c.fillStyle = col; c.fill(); c.restore(); }; lip(6, LN); run(0, '#b3c7ec');
    c.lineWidth = 4 * k; c.strokeStyle = 'rgba(80,104,160,.42)'; for (let i = 1; i < n; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1], q = Math.atan2(by - ay, bx - ax), w = wid(i) * 0.5; c.beginPath(); c.moveTo(pts[i][0] + Math.cos(q + 1.57) * w, pts[i][1] + Math.sin(q + 1.57) * w); c.quadraticCurveTo(pts[i][0] + Math.cos(q) * 7 * k, pts[i][1] + Math.sin(q) * 7 * k, pts[i][0] + Math.cos(q - 1.57) * w, pts[i][1] + Math.sin(q - 1.57) * w); c.stroke(); }
    lip(0, '#c3d3f2'); c.save(); c.translate(x1, y1); c.rotate(a); c.scale(z, z); oval(c, 8, 0, 8, 19); c.fillStyle = '#ff9dbd'; c.fill(); for (const s of [-1, 1]) { oval(c, 9, s * 8, 4, 5.6); c.fillStyle = '#7d3358'; c.fill(); } c.restore();
  }
})();
