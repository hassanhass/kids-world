/* 89 — ارفعا معاً: a basket under two balloons. Each player holds one side of the screen and lifts one side of the basket;
   it only gets anywhere when both help. A friend waits on every floor, and the journey ends at the moon or at a castle in the clouds. */
(() => {
  const { pick, rand, Sound, FX, Voice, Girls: G } = App;
  const { TAU, clamp, lerp, star } = App.Doll.util, { lg, rr, PAINT: P, Puffs, GUESTS } = G;
  const FLOORS = 4, COL = [['#3f9bff', '#a9d4ff', '#1d5fb0'], ['#ff6fa8', '#ffc4dc', '#b52f68']];
  const AIMS = [{ k: 'moon', say: 'هيا إلى القمر! اضغطا معاً لترتفع السلّة!', cheer: 'وصلنا إلى القمر! أنتما فريق رائع!', emoji: '🌙' }, { k: 'castle', say: 'هيا إلى قصر الغيوم! اضغطا معاً لترتفع السلّة!', cheer: 'وصلنا إلى قصر الغيوم! أنتما فريق رائع!', emoji: '🏰' }];
  const NAMES = { bear: 'الدب', bunny: 'الأرنب', fox: 'الثعلب', cat: 'القطة', panda: 'الباندا', koala: 'الكوالا' };
  const UP = { bear: 'ركب الدب معنا!', bunny: 'ركب الأرنب معنا!', fox: 'ركب الثعلب معنا!', cat: 'ركبت القطة معنا!', panda: 'ركب الباندا معنا!', koala: 'ركب الكوالا معنا!' };

  App.register({
    id: 'lift', name: 'ارفعا معاً', emoji: '🎈', colors: ['#d5dcff', '#8b8cf5', '#4c48c4'], bg: '#9fdcff', cat: 'together', rank: 2,
    start(g) {
      let round = Math.floor(Math.random() * 2), aim, h, floor, riders, waiting, mode, slide, lone, lead, hint, tick = 0, note = 0, said = 0, cam = 0, fire = [0, 0];
      const puffs = new Puffs(160);
      const mk = (k, i) => ({ o: GUESTS.find((x) => x.k === k), i, tilt: 0, lx: 0, ly: 0, mouth: 0, happy: 0, aL: 0.6, aR: 0.6, x: 0, hop: -1 });
      function begin() {
        aim = AIMS[round % 2]; h = [0, 0]; floor = 0; mode = 'fly'; slide = 0; lone = 0; hint = 3.5; lead = -1;
        const l = App.shuffle(Object.keys(NAMES)); riders = [mk(l[0], 0)]; waiting = l.slice(1, FLOORS).map((k, i) => mk(k, i + 1));
        g.progress(0, FLOORS);
      }
      const mid = () => (h[0] + h[1]) / 2;

      const S = G.stage(g, {
        layout(S) {
          S.k = Math.min(S.min * 0.0021, S.W * 0.0024); S.bw = Math.min(S.W * 0.6, S.min * 0.74, 600); // the basket
          S.cy = S.H * (S.land ? 0.66 : 0.6); S.fl = Math.max(S.H * 0.62, S.min * 0.72); S.lean = (S.bw * 0.17) / S.fl; // one floor in pixels, and how far one side may be above the other
          S.br = Math.min(S.min * 0.1, 78); S.by = S.H - S.bot - S.br - S.min * 0.015; S.bx = [Math.max(S.ins.left, 0) + S.br + S.min * 0.04, S.W - Math.max(S.ins.right, 0) - S.br - S.min * 0.04];
        },
        down(p) { p.side = p.x < S.W / 2 ? 0 : 1; hint = 0; Sound.blip(p.side ? 480 : 400, 0.08); },
        tick(dt) {
          const on = [0, 1].map((s) => mode === 'fly' && [...S.ptr.values()].some((p) => p.side === s)), both = on[0] && on[1];
          tick += dt;
          for (const s of [0, 1]) {
            fire[s] += ((on[s] ? 1 : 0) - fire[s]) * Math.min(1, dt * 12);
            if (on[s] && (both || h[s] - h[1 - s] < S.lean)) { h[s] += dt * (both ? 0.235 : 0.16); if (both && h[s] < h[1 - s]) h[s] += Math.min(h[1 - s] - h[s], dt * 0.22); }
            if (on[s] && tick > 0.11) for (let i = 0; i < 2; i++) { const b = ball(s); puffs.add({ x: b.x + rand(-8, 8) * S.k, y: b.fy, vx: rand(-14, 14), vy: rand(40, 90) * S.k, r: rand(7, 13) * S.k, r1: 2, col: pick(['#ffd23f', '#ff9a2e', '#fff0a8']), al: 0.9, life: 0.4 }); }
          }
          if (tick > 0.11) tick = 0;
          note += dt;
          if (both && note > 0.32) { note = 0; G.chime([60, 64, 67, 72, 76, 79][Math.floor(mid() * 6) % 6] + Math.floor(mid()) * 2, 0.1, 0, 0.5); Sound.noise({ dur: 0.3, vol: 0.05, freq: 500, q: 0.5 }); }
          // only one of them is lifting: the basket leans, the friends slide, and somebody calls for help
          const one = on[0] !== on[1] ? (on[0] ? 0 : 1) : -1;
          if (one >= 0) { lead = one; lone += dt; if (lone > 1.1 && performance.now() - said > 5200) { said = performance.now(); hint = 3; g.say(pick(['ساعد صديقك! اضغط أنت أيضاً!', 'السلّة مائلة! ارفعا معاً!'])); for (const r of riders) r.mouth = 1; } } else if (both) { lone = 0; hint = 0; }
          const lean = (h[1] - h[0]) / S.lean; slide += (lean - slide) * Math.min(1, dt * 3.4);
          for (const r of riders) { r.mouth += ((Math.abs(slide) > 0.6 ? 0.9 : mode === 'end' ? 0.7 : both ? 0.35 : 0) - r.mouth) * Math.min(1, dt * 5); r.tilt = slide * 0.1; r.lx = -slide * 0.8; r.ly = both ? -0.7 : 0; const a = both || mode === 'end' ? 2.4 : 0.8; r.aL += (a - r.aL) * Math.min(1, dt * 6); r.aR = r.aL; r.happy = both || mode === 'end' ? 0.4 : 0; if (r.hop >= 0) { r.hop += dt * 1.5; if (r.hop >= 1) { r.hop = -1; Sound.pop(); } } }
          hint = Math.max(0, hint - dt);
          if (mode === 'fly' && mid() >= floor + 1) arrive();
          if (mode === 'stop') { const m = floor; for (const s of [0, 1]) h[s] += (m - h[s]) * Math.min(1, dt * 5); }
          cam += (mid() - cam) * Math.min(1, dt * 7);
          puffs.step(dt);
        },
        draw,
      });
      // the balloon of one side: where it floats (its top end moves with the height of its side)
      function ball(s) { const y = S.cy - (h[s] - cam) * S.fl, r = S.bw * 0.2; return { x: S.W / 2 + (s ? 1 : -1) * S.bw * 0.36, y: y - r * 2.15, fy: y - r * 0.62, ry: y, r }; }
      const yOf = (f) => S.cy - (f - cam) * S.fl; // the screen height of a floor

      function arrive() {
        floor++; mode = 'stop'; lone = 0; g.progress(floor, FLOORS); Sound.good();
        if (floor >= FLOORS) { finish(); return; }
        g.timeout(() => {
          const r = waiting[floor - 1]; r.hop = 0; riders.push(r); Sound.tone({ freq: 380, slide: 900, dur: 0.3, vol: 0.14 }); g.say(UP[r.o.k]);
          g.quiet(() => { mode = 'fly'; hint = 2.4; g.say(floor === FLOORS - 1 ? 'اقتربنا! ارفعا معاً!' : 'هيا، ارفعا معاً!'); }, 900, 2600);
        }, 450);
      }
      function finish() {
        mode = 'end'; G.applause(1.6, 0.08); FX.confetti(90); FX.fireworks(3); Sound.win();
        g.timeout(() => g.celebrate({ emoji: aim.emoji, text: 'فريق رائع!', say: aim.cheer, then: () => { round++; begin(); cam = 0; g.say(aim.say); } }), 1700);
      }

      // ---------- the picture ----------
      const mixc = (a, b, k) => { const n = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16)), A = n(a), B = n(b); return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], k))).join(',')})`; };
      function grad(list) { const f = clamp(cam, 0, list.length - 1.001), i = Math.floor(f), k = f - i; return list[i].map((c, j) => mixc(c, list[i + 1][j], k)); }
      const SKY = { moon: [['#7fd0ff', '#e6f8ff'], ['#7cc0ff', '#ffe9d0'], ['#8a86e8', '#ffc7c9'], ['#4a3f9e', '#a06fc9'], ['#1c1e58', '#4a3f94']], castle: [['#7fd0ff', '#e6f8ff'], ['#74c8ff', '#dff6ff'], ['#86c9ff', '#fff3d6'], ['#a9c8ff', '#ffe0ee'], ['#c4c4ff', '#ffe2f4']] };
      function draw(c) {
        const { W, H, k } = S, [a, b] = grad(SKY[aim.k]);
        c.fillStyle = lg(c, 0, 0, 0, H, a, b); c.fillRect(0, 0, W, H);
        if (aim.k === 'moon' && cam > 1.8) { const al = clamp((cam - 1.8) / 1.4, 0, 1); for (let i = 0; i < 60; i++) { const y = ((P.rnd(i) * 1.4 + cam * 0.12) % 1.4) * H - H * 0.2; c.globalAlpha = al * (0.45 + 0.55 * Math.abs(Math.sin(S.t * 1.6 + i))); c.fillStyle = '#fff'; c.beginPath(); c.arc(P.rnd(i + 70) * W, y, (1 + P.rnd(i + 30) * 2.2) * Math.max(1, k), 0, TAU); c.fill(); } c.globalAlpha = 1; }
        // clouds in three depths
        for (let i = 0; i < 16; i++) { const f = 0.35 + i * 0.27, d = 0.55 + P.rnd(i + 5) * 0.5, y = H * 0.55 - (f - cam) * S.fl * d; if (y < -90 || y > H + 90) continue; const x = ((P.rnd(i + 20) * 1.2 + S.t * 0.006 * d) % 1.2) * W - W * 0.1; P.cloud(c, x, y, (22 + P.rnd(i + 9) * 30) * k * 1.6 * d, `rgba(255,255,255,${0.35 + 0.35 * d})`); }
        // the end of the journey floats in the sky, behind the friends: a round moon to land on, or an island of clouds with the castle
        const ye = yOf(FLOORS) + S.bw * 0.13, m = S.min, R = m * 0.46;
        if (aim.k === 'moon' && ye + R * 2.4 > 0) {
          const Y = ye + R, X = W / 2, q = c.createRadialGradient(X, Y, R * 0.9, X, Y, R * 1.35); q.addColorStop(0, 'rgba(255,246,200,.6)'); q.addColorStop(1, 'rgba(255,246,200,0)'); c.fillStyle = q; c.beginPath(); c.arc(X, Y, R * 1.35, 0, TAU); c.fill();
          const l = c.createRadialGradient(X - R * 0.3, Y - R * 0.5, R * 0.1, X, Y, R); l.addColorStop(0, '#fffbe2'); l.addColorStop(0.7, '#fbe7a4'); l.addColorStop(1, '#eccd7c'); c.fillStyle = l; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fill();
          for (const [x, y, r] of [[-0.42, -0.62, 0.1], [0.3, -0.7, 0.075], [0.02, -0.42, 0.05], [0.6, -0.3, 0.12], [-0.68, -0.1, 0.09], [-0.2, 0.05, 0.15], [0.36, 0.22, 0.1], [-0.5, 0.45, 0.12], [0.08, 0.62, 0.14], [0.56, 0.6, 0.07]]) { c.fillStyle = 'rgba(214,176,96,.4)'; c.beginPath(); c.ellipse(X + x * R, Y + y * R, r * R, r * R * 0.8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,224,.5)'; c.beginPath(); c.ellipse(X + x * R, Y + y * R + r * R * 0.2, r * R * 0.86, r * R * 0.62, 0, 0, TAU); c.fill(); }
        }
        if (aim.k === 'castle' && ye + m * 0.5 > 0) {
          P.rainbowArc(c, W / 2, ye, m * 0.62, m * 0.022, 0.85); P.castle(c, W / 2, ye + 4, m * 0.52, '#fff7ff', '#ffb8e0');
          const n = Math.max(6, Math.ceil(W / (m * 0.17))), row = (y, r, col) => { for (let i = 0; i <= n; i++) P.cloud(c, (W * i) / n, ye + y * m + (i % 2) * m * 0.018, m * r, col); };
          row(0.27, 0.085, '#dfeaff'); c.fillStyle = '#fff'; c.fillRect(0, ye + m * 0.12, W, m * 0.14); row(0.23, 0.07, '#fff'); row(0.09, 0.11, '#fff');
        }
        const y0 = yOf(0) + S.bw * 0.13; // the ground
        if (y0 < H + 10) {
          const base = Math.min(H, y0); P.hill(c, W, H * 2, (y0 - S.min * 0.13) / (H * 2), 0.02, '#a6e59a'); c.fillStyle = lg(c, 0, base, 0, base + H * 0.4, '#79d07a', '#4dab5a'); c.fillRect(0, y0 - 2, W, H);
          for (const [x, s] of [[0.08, 0.3], [0.93, 0.36], [0.2, 0.2]]) { const X = W * x, r = S.min * s * 0.34; c.fillStyle = '#9a6a42'; c.fillRect(X - r * 0.14, y0 - r * 1.3, r * 0.28, r * 1.32); P.cloud(c, X, y0 - r * 1.7, r * 0.62, '#4fb85f'); }
        }
        // the floors and the friends who wait there: a house in a tree, then clouds
        for (let f = 1; f < FLOORS; f++) {
          const y = yOf(f) + S.bw * 0.13; if (y < -H * 0.4 || y > H * 1.5) continue;
          const left = f % 2 === 0, x = left ? W * 0.5 - S.bw * 0.78 : W * 0.5 + S.bw * 0.78, r = S.min * 0.1, X = clamp(x, r * 1.6, W - r * 1.6);
          if (f === 1) { c.fillStyle = lg(c, X - r * 0.5, 0, X + r * 0.5, 0, '#8a5a34', '#b98352', '#7a4c2a'); c.fillRect(X - r * 0.42, y, r * 0.84, S.fl * 1.4); P.cloud(c, X, y - r * 1.9, r * 1.25, '#57c069'); P.cloud(c, X + r * 0.3, y - r * 2.6, r * 0.9, '#74d182'); rr(c, X - r * 1.5, y - 2, r * 3, r * 0.34, r * 0.12); c.fillStyle = '#c98b52'; c.fill(); c.lineWidth = 4 * k; c.strokeStyle = '#7a4c2a'; c.stroke(); } else { P.cloud(c, X, y + r * 0.5, r * 1.15, '#fff'); if (f === 3) { star(c, X + (left ? 1 : -1) * r * 1.7, y - r * 1.9, r * 0.4, 0.55, 5, S.t); c.fillStyle = '#ffe27a'; c.fill(); } }
          const w = waiting[f - 1]; if (floor < f || (floor === f && w.hop < 0 && !riders.includes(w))) { w.aL = 1.6 + Math.sin(S.t * 6) * 0.5; w.aR = 0.6; w.lx = left ? 0.8 : -0.8; w.mouth = 0.4; doll(c, w, X, y, k * 0.62); }
        }
        basket(c);
        puffs.draw(c);
        // the two big buttons
        for (const s of [0, 1]) {
          const on = fire[s], x = S.bx[s], y = S.by + on * 5, r = S.br, [m, l, d] = COL[s], help = hint > 0 && mode === 'fly' && (lead < 0 || s !== lead || lone === 0), z = r * (1 + (help ? Math.sin(S.t * 8) * 0.06 : 0));
          c.fillStyle = d; c.beginPath(); c.arc(x, S.by + r * 0.13, z, 0, TAU); c.fill(); const q = c.createRadialGradient(x - z * 0.3, y - z * 0.4, z * 0.1, x, y, z); q.addColorStop(0, on > 0.5 ? '#fff6c0' : '#fff'); q.addColorStop(0.35, l); q.addColorStop(1, m); c.fillStyle = q; c.beginPath(); c.arc(x, y, z, 0, TAU); c.fill(); c.lineWidth = r * 0.08; c.strokeStyle = '#fff'; c.stroke();
          c.beginPath(); c.moveTo(x, y - z * 0.5); c.lineTo(x + z * 0.46, y + z * 0.02); c.lineTo(x + z * 0.17, y + z * 0.02); c.lineTo(x + z * 0.17, y + z * 0.46); c.lineTo(x - z * 0.17, y + z * 0.46); c.lineTo(x - z * 0.17, y + z * 0.02); c.lineTo(x - z * 0.46, y + z * 0.02); c.closePath(); c.lineJoin = 'round'; c.lineWidth = z * 0.12; c.strokeStyle = d; c.stroke(); c.fillStyle = '#fff'; c.fill();
          if (help) G.hand(c, S.t, r * 1.05, x, y + r * 0.1);
        }
      }
      function doll(c, q, x, y, k) { c.save(); c.translate(x, y - 338 * k); c.scale(k, k); G.plush(c, q, S.t); c.restore(); }
      function basket(c) {
        const A = ball(0), B = ball(1), k = S.k, w = S.bw, a = Math.atan2(B.ry - A.ry, B.x - A.x), x = S.W / 2, y = (A.ry + B.ry) / 2 + Math.sin(S.t * 1.7) * 3 * k;
        const ends = [-1, 1].map((s) => [x + Math.cos(a) * s * w * 0.36, y + Math.sin(a) * s * w * 0.36]);
        [A, B].forEach((b, s) => { const [ex, ey] = ends[s], [m, l, d] = COL[s]; c.lineWidth = 4 * k; c.strokeStyle = '#8a5a34'; for (const o of [-0.45, 0.45]) { c.beginPath(); c.moveTo(ex + o * b.r * 0.5, ey - w * 0.06); c.lineTo(b.x + o * b.r, b.y + b.r * 0.82); c.stroke(); }
          c.fillStyle = '#e8a75c'; rr(c, b.x - b.r * 0.2, b.y + b.r * 1.02, b.r * 0.4, b.r * 0.22, 5 * k); c.fill(); if (fire[s] > 0.05) { c.fillStyle = 'rgba(255,190,60,.9)'; c.beginPath(); c.moveTo(b.x - b.r * 0.14, b.y + b.r * 1.02); c.quadraticCurveTo(b.x, b.y + b.r * (1.02 - fire[s] * (0.5 + Math.sin(S.t * 40) * 0.08)), b.x + b.r * 0.14, b.y + b.r * 1.02); c.fill(); }
          c.beginPath(); c.moveTo(b.x - b.r * 0.34, b.y + b.r * 0.95); c.bezierCurveTo(b.x - b.r * 1.5, b.y + b.r * 0.1, b.x - b.r * 1.05, b.y - b.r * 1.1, b.x, b.y - b.r * 1.1); c.bezierCurveTo(b.x + b.r * 1.05, b.y - b.r * 1.1, b.x + b.r * 1.5, b.y + b.r * 0.1, b.x + b.r * 0.34, b.y + b.r * 0.95); c.closePath();
          c.save(); c.fillStyle = lg(c, b.x - b.r, 0, b.x + b.r, 0, m, l, m); c.fill(); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; for (const o of [-0.62, 0.62]) { c.beginPath(); c.ellipse(b.x + o * b.r, b.y, b.r * 0.2, b.r * 1.3, 0, 0, TAU); c.fill(); } star(c, b.x, b.y - b.r * 0.12, b.r * 0.34, 0.55); c.fillStyle = '#ffe27a'; c.fill(); c.restore(); c.lineWidth = 5 * k; c.strokeStyle = d; c.lineJoin = 'round'; c.stroke(); });
        c.save(); c.translate(x, y); c.rotate(a);
        // the friends slide to the lower side
        c.save(); c.beginPath(); c.rect(-w, -w * 3, w * 2, w * 3.04); c.clip();
        const n = riders.length, gap = Math.min(w * 0.23, (w * 0.72) / n), pk = Math.min(k * 0.55, w / 900);
        riders.forEach((r, i) => { const tx = (i - (n - 1) / 2) * gap - slide * w * 0.1; r.x += (tx - r.x) * 0.14; let ry = 0; if (r.hop >= 0) { ry = -Math.sin(r.hop * Math.PI) * w * 0.2; } c.save(); c.translate(r.x, w * 0.1 + ry - 300 * pk - (mode === 'end' ? Math.abs(Math.sin(S.t * 7 + i)) * 20 * k : 0)); c.scale(pk, pk); G.plush(c, r, S.t); c.restore(); });
        c.restore();
        const edge = () => { c.beginPath(); c.moveTo(-w * 0.46, -w * 0.06); c.lineTo(w * 0.46, -w * 0.06); c.bezierCurveTo(w * 0.44, w * 0.09, w * 0.36, w * 0.13, w * 0.3, w * 0.13); c.lineTo(-w * 0.3, w * 0.13); c.bezierCurveTo(-w * 0.36, w * 0.13, -w * 0.44, w * 0.09, -w * 0.46, -w * 0.06); c.closePath(); };
        edge(); c.fillStyle = lg(c, 0, -w * 0.06, 0, w * 0.13, '#f2bf7c', '#cf8d49'); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(130,75,30,.45)'; c.lineWidth = 3.4 * k; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(i * w * 0.055, -w * 0.1); c.lineTo(i * w * 0.045, w * 0.16); c.stroke(); } for (const yy of [0, 0.05]) { c.beginPath(); c.moveTo(-w * 0.5, yy * w); c.lineTo(w * 0.5, yy * w); c.stroke(); } c.restore(); edge(); c.lineJoin = 'round'; c.lineWidth = 5 * k; c.strokeStyle = '#7a4c2a'; c.stroke();
        rr(c, -w * 0.48, -w * 0.085, w * 0.96, w * 0.045, w * 0.022); c.fillStyle = '#e0a05c'; c.fill(); c.stroke();
        c.restore();
      }

      begin();
      g.idle(9000, () => { if (mode === 'fly' && !S.ptr.size) { hint = 3; lead = -1; lone = 0; g.say('اضغطا معاً لترتفع السلّة!'); } });
      g.timeout(() => g.say(aim.say), 400);
      S.size(); S.run();
    },
  });
})();
