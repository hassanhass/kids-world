/* b3 — كعكة للجميع: friends come to the table and the cake is cut along the dotted lines into as many equal pieces as there are friends.
   Then everybody gets one: a first feeling for sharing, halves and quarters. */
(() => {
  const { rand, pick, shuffle, Sound, NUMS, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light, dark } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { oval, dot, ink, near, TOPS } = K;

  const CUT = { 2: 'اقطع الكعكة لصديقين!', 3: 'اقطع الكعكة لثلاثة أصدقاء!', 4: 'اقطع الكعكة لأربعة أصدقاء!', 5: 'اقطع الكعكة لخمسة أصدقاء!', 6: 'اقطع الكعكة لستة أصدقاء!' }, MADE = { 2: 'قطعتان متساويتان!', 3: 'ثلاث قطع متساوية!', 4: 'أربع قطع متساوية!', 5: 'خمس قطع متساوية!', 6: 'ست قطع متساوية!' };
  const LOOK = [['#ff9ccb', '#ffffff', 'berry'], ['#8a5030', '#fff3e0', 'cherry'], ['#8fd0ff', '#fffaf0', 'star'], ['#ffe06a', '#ff9ccb', 'heart'], ['#93e6b0', '#fffaf0', 'flower'], ['#c3a0ff', '#ffe9f5', 'berry'], ['#fffaf2', '#5f3420', 'cherry']], SP = ['#ffd98a', '#ffb3cf', '#a9dcff', '#b9ecc0', '#ffc48a'];
  const R = 150, KK = 0.5, HH = 74, M = 16;

  App.register({
    id: 'share', name: 'كعكة للجميع', emoji: '🍰', colors: ['#f1eaff', '#b79cff', '#7a63d8'], bg: '#ece4ff', cat: 'cakes', rank: 5,
    pic(c) { const q = new K.Cake({ R, H: HH, k: KK, layers: ['#ffd98a', '#ffb3cf'], cream: '#fffaf2' }); for (let i = 0; i < 4; i++) q.add({ a: ((i + 0.5) / 4) * TAU, r: 0.6, s: 1.3, draw: TOPS.berry.draw }); c.translate(0, 18); c.scale(0.265, 0.265); for (const i of [2, 1, 3, 0]) { const m = ((i + 0.5) / 4) * TAU; c.save(); c.translate(Math.sin(m) * 24, Math.cos(m) * 15); q.part(c, 0, (i / 4) * TAU, ((i + 1) / 4) * TAU); c.restore(); } q.free(); },
    start(g) {
      g.root.classList.add('kw');
      const puffs = new G.Puffs(200), L = App.Learn.start(g, { board: true }), saw = K.hum(g, { freq: 1500, q: 0.8, vol: 0.12 });
      let pals = [], n = 2, cake = null, lines = [], step = 'come', gap = 0, bits = [], held = null, tm = 0, hint = 0, slips = 0, turn = 0, plan = [], first = true, served = 0, cutting = 0, squash = 0;

      const S = G.stage(g, { thumb: true,
        layout(S) {
          const { W, H, land, ins } = S, row = land || n < 4 ? 1 : 2, front = row === 1 ? n : Math.ceil(n / 2), w = W - 24 - ins.left - ins.right; S.s = Math.min(((land ? 0.28 : row === 1 ? 0.24 : 0.17) * H) / 250, w / front / 226); const s = S.s;
          S.y0 = S.top + (land ? 116 : 118) * s; S.y1 = S.y0 + (row - 1) * 262 * s; S.edge = S.y1 + 178 * s; const cell = Math.min(w / front, 300 * s); pals.forEach((f, i) => { const b = i >= front, m = b ? n - front : front, j = b ? i - front : i; f.gx = W / 2 + (j - (m - 1) / 2) * cell; f.gy = b ? S.y0 : S.y1; f.back = b; });
          S.cx = W / 2; const room = H - S.bot - S.edge; S.k = Math.min((room - 10) / 280, (W * 0.94) / 380, 1.7); S.cy = S.edge + room / 2 + 48 * S.k;
        },
        back, tick, draw,
        alone(p) { // a tap on the cake: the knife goes along the nearest line by itself
          if (step !== 'cut') return 0; let l = null, bd = 130 * S.k; for (const q of lines) if (!q.done) for (let i = 0; i <= 8; i++) { const u = q.one ? i / 8 : i / 4 - 1, [x, y] = pos(q.a + (u < 0 ? Math.PI : 0), Math.abs(u)), d = Math.hypot(p.x - x, p.y - y); if (d < bd) { bd = d; l = q; } }
          if (!l) return 0; const A = l.one ? pos(l.a, 0) : pos(l.a + Math.PI, 1), B = pos(l.a, 1); [p.x, p.y] = [p.lx, p.ly] = A; return { path: (e) => [lerp(A[0], B[0], e), lerp(A[1], B[1], e)], s: 0.6 };
        },
        down(p) { poke(); first = false; hint = 0; p.lx = p.x; p.ly = p.y; if (step === 'cut') slice(p, p.x, p.y); if (step === 'give' && !held) { const q = pieceAt(p.x, p.y); if (q) { held = q; q.id = p.id; q.px = p.x; q.py = p.y; q.far = 0; q.st = 1; Sound.pick(); } } },
        move(p) { if (step === 'cut') { const d = Math.hypot(p.x - p.lx, p.y - p.ly), m = Math.max(1, Math.ceil(d / (10 * S.k))); for (let i = 1; i <= m; i++) slice(p, lerp(p.lx, p.x, i / m), lerp(p.ly, p.y, i / m)); } p.lx = p.x; p.ly = p.y; if (held && held.id === p.id) { held.far += Math.hypot(p.x - held.px, p.y - held.py); held.px = p.x; held.py = p.y; } poke(); },
        up(p) { if (!held || held.id !== p.id) return; const q = held; held = null; let f = null, bd = 150 * S.s; for (const z of pals) { const d = Math.hypot(q.px - z.gx, q.py - (z.gy + 70 * S.s)); if (d < bd) { bd = d; f = z; } } if (!f && q.far < 16) f = pals.filter((z) => !z.q).sort((a, b) => Math.abs(a.gx - q.px) - Math.abs(b.gx - q.px))[0]; if (!f) { q.st = 0; Sound.drop(); } else if (f.q) { q.st = 0; slips++; f.no = 1; Sound.oops(); g.say('عندي قطعة! شكراً!'); } else serve(q, f); },
      });
      const pos = (a, r) => [S.cx + Math.sin(a) * R * r * S.k, S.cy + (Math.cos(a) * R * r * KK - HH) * S.k]; // a point on the top of the cake

      function begin() { const lv = L.step; plan = lv < 2 ? [2, 4, 3] : lv < 5 ? [3, 4, 6] : shuffle([4, 5, 6]); turn = 0; g.progress(0, 3); round(); }
      function round() {
        n = plan[turn]; if (cake) cake.free(); const [cream, glaze, top] = LOOK[Math.floor(rand(0, LOOK.length))], [a, b, d] = shuffle(SP); cake = new K.Cake({ R, H: HH, k: KK, layers: [a, b, d], cream }); if (Math.random() < 0.6) { cake.pour(glaze, 1); const m = 14; for (let i = 0; i < m; i++) cake.drip((i / m) * TAU + 0.2, rand(0.25, 0.6)); for (let i = 0; i < 70; i++) cake.flow(0.05); }
        const off = n === 2 ? 0 : n === 4 ? Math.PI / 4 : n === 6 ? Math.PI / 6 : 0; cake.off = off; for (let i = 0; i < n; i++) cake.add({ a: off + ((i + 0.5) / n) * TAU, r: 0.6, s: 1.15, draw: TOPS[top].draw });
        lines = n % 2 ? Array.from({ length: n }, (_, i) => ({ a: off + (i / n) * TAU, one: true })) : Array.from({ length: n / 2 }, (_, i) => ({ a: off + (i / n) * TAU })); for (const l of lines) { l.hit = new Array(M).fill(0); l.done = 0; }
        bits = []; gap = 0; step = 'come'; tm = 0; served = 0; slips = 0; squash = 0; pals = shuffle(['bear', 'bunny', 'cat', 'panda', 'fox', 'koala']).slice(0, n).map((k, i) => ({ ...K.friend(k, i, { top: ['bow', 'flower', 'crown', '', 'flower', 'bow'][i] }), up: 0, q: null, no: 0, gx: 0, gy: 0 })); S.size();
        pals.forEach((f, i) => g.timeout(() => { f.on = 1; Sound.pop(); G.chime(67 + [0, 2, 4, 5, 7, 9][i], 0.16); }, 350 + i * 300)); g.timeout(() => { step = 'cut'; tm = 0; hint = turn ? 3.5 : 7; g.say(CUT[n]); poke(); }, 500 + n * 300);
      }
      function slice(p, x, y) {
        for (const l of lines) { if (l.done) continue; for (let i = 0; i < M; i++) { if (l.hit[i]) continue; const u = l.one ? i / (M - 1) : (i / (M - 1)) * 2 - 1, [X, Y] = pos(l.a + (u < 0 ? Math.PI : 0), Math.abs(u)); if (Math.hypot(x - X, (y - Y) * 1.25) < 25 * S.k) { l.hit[i] = 1; cutting = 0.2; if (Math.random() < 0.7) for (let j = 0; j < 2; j++) puffs.add({ x: X, y: Y, vx: rand(-70, 70), vy: rand(-120, -20), g: 420, r: rand(2, 5) * S.k, col: pick([cake.cream, '#ffd98a', '#fff']), al: 1, life: 0.6 }); } } if (l.hit.reduce((a, b) => a + b, 0) >= M * 0.72) cutDone(l); }
      }
      function cutDone(l) {
        l.done = 1; l.hit.fill(1); squash = 1; const m = lines.filter((q) => q.done).length; Sound.tone({ freq: 200, slide: 90, dur: 0.14, vol: 0.25 }); G.chime([72, 74, 76, 79, 84][m - 1], 0.22, 0.05); g.vib && g.vib(); if (m < lines.length) return;
        step = 'open'; tm = 0; g.timeout(() => { bits = Array.from({ length: n }, (_, i) => { const a0 = cake.off + (i / n) * TAU; return { i, a0, a1: a0 + TAU / n, m: a0 + TAU / n / 2, st: 0, e: 0, ox: 0, oy: 0 }; }); Sound.sparkle(); for (let i = 0; i < 6; i++) K.gleam(puffs, S.cx + rand(-130, 130) * S.k, S.cy - rand(30, 110) * S.k, 20 * S.k); g.say(MADE[n]); }, 320); g.timeout(() => { step = 'give'; tm = 0; hint = turn ? 3 : 7; g.quiet(() => { if (step === 'give') g.say('قطعة لكل صديق!'); }, 200, 1800); poke(); }, 1100);
      }
      const place = (q) => { const e = 13 * gap + (S.ptr.size || step !== 'give' ? 0 : 3 * Math.max(0, Math.sin(S.t * 4 - q.i))); return [S.cx + Math.sin(q.m) * e * S.k, S.cy + Math.cos(q.m) * e * KK * S.k]; };
      const mid = (q) => { const [x, y] = place(q); return [x + Math.sin(q.m) * R * 0.6 * S.k, y + (Math.cos(q.m) * R * 0.6 * KK - HH * 0.7) * S.k]; };
      function pieceAt(x, y) { let b = null, bd = 1e9; for (const q of bits) if (!q.st) { const [X, Y] = mid(q), d = Math.hypot(x - X, (y - Y) * 1.5); if (d < bd) { bd = d; b = q; } } return bd < 130 * S.k ? b : null; }
      function serve(q, f) { q.st = 2; q.f = f; f.q = q; q.e = 0; const [X, Y] = q.px != null ? [q.px, q.py] : mid(q); q.x0 = X; q.y0 = Y; served++; Sound.whoosh(0.2); g.say(NUMS[served]); g.timeout(() => { Sound.tone({ freq: 880, dur: 0.1, vol: 0.12 }); G.chime([72, 74, 76, 77, 79, 81][served - 1], 0.2); f.hv = 260; f.wow = 1; }, 380); if (served === n) { step = 'eat'; tm = 0; g.quiet(eat, 700, 1700); } }
      function eat() {
        for (let j = 0; j < 4; j++) g.timeout(() => { Sound.chomp(); pals.forEach((f) => { f.bite = j + 1; const [x, y] = [f.gx, f.gy + 60 * S.s]; for (let i = 0; i < 4; i++) puffs.add({ x: x + rand(-20, 20), y, vx: rand(-90, 90) * S.s, vy: rand(-120, -10) * S.s, g: 500 * S.s, r: rand(2, 5) * S.s, col: pick([cake.cream, '#ffd98a', '#fff']), al: 1, life: 0.7 }); }); }, j * 300);
        g.timeout(() => { pals.forEach((f) => { f.q = null; K.cheerUp(f, 2.4); }); bits = []; g.say('كل صديق أخذ قطعة! هذا عدل!'); turn++; g.progress(turn, 3); L.board(slips, 0, 3); G.applause(1.4); }, 1300); g.timeout(() => { if (turn < 3) G.slide(g, S, round); else g.celebrate({ emoji: '🍰', text: 'ما أجمل المشاركة!', say: 'ما أجمل أن نتقاسم الكعكة مع الأصدقاء!', then: begin }); }, 4300);
      }

      function tick(dt) {
        tm += dt; hint = Math.max(0, hint - dt); cutting = Math.max(0, cutting - dt); squash = Math.max(0, squash - dt * 3); saw.set(cutting > 0 ? 1 : 0, 1300 + 300 * Math.sin(S.t * 30)); gap = near(gap, bits.length ? 1 : 0, dt * 7);
        for (const q of bits) { if (q.st === 2) q.e = Math.min(1, q.e + dt * 2.5); if (q.st === 0 && q.px != null) { const [X, Y] = mid(q); q.px = near(q.px, X, dt * 12); q.py = near(q.py, Y, dt * 12); if (Math.hypot(q.px - X, q.py - Y) < 2) q.px = null; } }
        pals.forEach((f) => { f.up = near(f.up, f.on ? 1 : 0, dt * 7); f.no = Math.max(0, f.no - dt * 1.4); f.tilt = Math.sin(S.t * 22) * 0.15 * f.no; const t = held ? [held.px, held.py] : S.ptr.size ? [[...S.ptr.values()][0].x, [...S.ptr.values()][0].y] : [S.cx, S.cy - 60 * S.k]; f.lx = near(f.lx, clamp((t[0] - f.gx) / 160, -1, 1), dt * 6); f.ly = near(f.ly, clamp((t[1] - f.gy) / 160, -1, 1), dt * 6); f.chew = step === 'eat' && f.q ? 1 : 0; K.live(f, dt, S.t); if (f.chew && f.bite) f.mouth = 0.5 + 0.5 * Math.sin(S.t * 21 + f.i); else if (held && !f.q && Math.hypot(held.px - f.gx, held.py - f.gy) < 190 * S.s) f.mouth = near(f.mouth, 0.9, dt * 10); }); puffs.step(dt);
      }

      // ---------- the party ----------
      function back(c, S) {
        const { W, H, k, s, edge: E } = S; c.fillStyle = lg(c, 0, 0, 0, E, '#f4eeff', '#d9ccff'); c.fillRect(0, 0, W, E); for (let i = 0; i < 60; i++) { const x = P.rnd(i) * W, y = P.rnd(i + 70) * E; c.save(); c.translate(x, y); c.rotate(P.rnd(i + 9) * 6); c.fillStyle = css(['#ff9ccb', '#ffd36b', '#8fd6ff', '#a6e6a0'][i % 4], 0.45); if (i % 3) { dot(c, 0, 0, S.min * 0.007); c.fill(); } else c.fillRect(-S.min * 0.012, -S.min * 0.004, S.min * 0.024, S.min * 0.008); c.restore(); }
        const u = S.min / 400, m = Math.ceil(W / (52 * u)); c.beginPath(); c.moveTo(0, S.top - 2); c.quadraticCurveTo(W / 2, S.top + 34 * u, W, S.top - 2); ink(c, 3, '#a48be0'); for (let i = 0; i < m; i++) { const v = (i + 0.5) / m, X = v * W, Y = S.top - 2 + 4 * 18 * u * v * (1 - v); body(c, () => { c.beginPath(); c.moveTo(X - 14 * u, Y); c.lineTo(X + 14 * u, Y); c.lineTo(X, Y + 26 * u); c.closePath(); }, ['#ff8fae', '#ffd36b', '#8fd6ff', '#a6e6a0', '#fff'][i % 5], 2.6); }
        // the table with a checked cloth
        c.save(); c.beginPath(); c.moveTo(-10, E + 24 * s); c.quadraticCurveTo(W / 2, E - 12 * s, W + 10, E + 24 * s); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); c.fillStyle = lg(c, 0, E, 0, H, '#fff6d8', '#ffe7a6'); c.fill(); c.lineWidth = 6 * s; c.strokeStyle = LN; c.stroke(); c.clip(); const z = 74 * k; c.fillStyle = 'rgba(255,170,70,.2)'; for (let i = -9; i < 10; i++) { c.beginPath(); const x0 = W / 2 + i * z * 0.8, x1 = W / 2 + i * z * 1.5; c.moveTo(x0, E - 20); c.lineTo(x0 + z * 0.4, E - 20); c.lineTo(x1 + z * 0.75, H + 10); c.lineTo(x1, H + 10); c.fill(); } for (let i = 0, y = E; y < H; i++) { const h = z * (0.24 + i * 0.05); c.fillRect(0, y, W, h); y += h * 2; } c.restore();
      }
      function plate(c, w) { oval(c, 0, 5, w, w * 0.32); c.fillStyle = 'rgba(80,40,90,.18)'; c.fill(); body(c, () => oval(c, 0, 0, w, w * 0.3), '#ffffff', 5); oval(c, 0, -1, w * 0.72, w * 0.19); c.lineWidth = 3; c.strokeStyle = '#ffb3cf'; c.stroke(); }
      function piece(c, q, x, y, s, rot) { const r0 = cake.rot; cake.rot = rot; c.save(); c.translate(x, y); c.scale(s, s); cake.part(c, S.t, q.a0, q.a1); c.restore(); cake.rot = r0; }
      const wrap = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; };
      function pal(c, f) {
        const s = S.s, y = f.gy + (1 - f.up) * 300 * s; c.save(); K.sitAt(c, f, f.gx, y, s, S.t); c.translate(f.gx, y + 142 * s); c.scale(s, s); plate(c, 88); for (const z of [-1, 1]) { c.save(); c.translate(z * 88, 4); G.paw(c, 0, 0, f); c.restore(); } c.restore();
        const q = f.q; if (q && q.e >= 1) { const b = f.bite || 0, sc = s * S.pq; c.save(); if (b) { c.beginPath(); const X = f.gx - 90 * s, Y = y - 60 * s; c.rect(X, Y, 180 * s, 250 * s); c.clip(); } c.globalAlpha = 1; if (b < 4) piece(c, q, f.gx, y + (134 + 12) * s, sc * (1 - b * 0.2), Math.PI - q.m + Math.sin(S.t * 2 + f.i) * 0.03); c.restore(); }
      }
      function groove(c, l) { // where the knife has been
        const at = (i) => { const u = l.one ? i / (M - 1) : (i / (M - 1)) * 2 - 1, a = l.a + (u < 0 ? Math.PI : 0), r = Math.abs(u); return [Math.sin(a) * R * r, Math.cos(a) * R * r * KK - HH]; }; c.lineCap = 'round'; for (const [w, col] of [[11, css(dark(cake.cream, 0.42))], [5, css(dark(cake.cream, 0.62))]]) { c.beginPath(); for (let i = 0; i < M; i++) if (l.hit[i]) { const [x, y] = at(i); if (i && l.hit[i - 1]) c.lineTo(x, y); else { c.moveTo(x, y); c.lineTo(x + 0.1, y); } } c.lineWidth = w; c.strokeStyle = col; c.stroke(); if (l.done) for (const s of l.one ? [0] : [0, Math.PI]) { const a = l.a + s; if (Math.cos(a) > 0.02) { const x = Math.sin(a) * R, y = Math.cos(a) * R * KK; c.beginPath(); c.moveTo(x, y - HH); c.lineTo(x, y - 2); c.stroke(); } } }
      }
      function draw(c) {
        const { k, cx, cy } = S, H = S.min * 0.15; S.pq = n === 2 ? 0.5 : n === 3 ? 0.56 : 0.66; for (const f of pals) if (f.back) pal(c, f); c.save(); c.beginPath(); c.rect(0, 0, S.W, S.edge + 4 * S.s); c.clip(); for (const f of pals) if (!f.back) { c.save(); K.sitAt(c, f, f.gx, f.gy + (1 - f.up) * 300 * S.s, S.s, S.t); c.restore(); } c.restore(); for (const f of pals) if (!f.back && f.up > 0.9) { const s = S.s; c.save(); c.translate(f.gx, f.gy + 158 * s); c.scale(s, s); plate(c, 88); for (const z of [-1, 1]) { c.save(); c.translate(z * 90, 2); G.paw(c, 0, 0, f); c.restore(); } c.restore(); const q = f.q, b = f.bite || 0; if (q && q.e >= 1 && b < 4) piece(c, q, f.gx, f.gy + 164 * s, s * S.pq * (1 - b * 0.2), Math.PI - q.m + Math.sin(S.t * 2 + f.i) * 0.03); }
        c.save(); c.translate(cx, cy); c.scale(k, k); K.cakeStand(c, 178, KK, 34); c.restore();
        if (!bits.length) { c.save(); c.translate(cx, cy); const b = step === 'come' ? clamp(tm * 2.2, 0, 1) : 1; if (step !== 'eat') { c.scale(k * b * (1 + squash * 0.03), k * b * (1 - squash * 0.05)); cake.draw(c, S.t); for (const l of lines) groove(c, l); if (step === 'cut') { c.lineCap = 'round'; for (const l of lines) if (!l.done) { const e = [pos(l.a, 1.04), l.one ? pos(l.a, 0) : pos(l.a + Math.PI, 1.04)].map(([x, y]) => [(x - cx) / k, (y - cy) / k]); for (const [w, col] of [[10, LN], [5.5, '#fff']]) { c.beginPath(); c.moveTo(...e[1]); c.lineTo(...e[0]); c.setLineDash([1, 17]); c.lineDashOffset = -S.t * 26; c.lineWidth = w; c.strokeStyle = col; c.stroke(); } c.setLineDash([]); for (const [x, y] of e) { dot(c, x, y, 8 + 2 * Math.sin(S.t * 6)); c.fillStyle = '#ffd23f'; c.fill(); ink(c, 4); } } } } c.restore(); }
        else { const l = bits.filter((q) => !q.st && q !== held).sort((a, b) => Math.cos(a.m) - Math.cos(b.m)); for (const q of l) { let [x, y] = place(q); if (q.px != null) { const [X, Y] = mid(q); x += q.px - X; y += q.py - Y; } piece(c, q, x, y, k, cake.rot); } }
        // what is under way
        for (const q of bits) if (q === held || (q.st === 2 && q.e < 1)) { const s0 = k * 1.06, [ax, ay] = [Math.sin(q.m) * R * 0.6, Math.cos(q.m) * R * 0.6 * KK - HH * 0.7]; if (q === held) piece(c, q, q.px - ax * s0, q.py - 20 * k - ay * s0, s0, cake.rot); else { const e = q.e * q.e * (3 - 2 * q.e), f = q.f, r = wrap(Math.PI - q.m) * e, s1 = lerp(s0, S.s * S.pq, e), m = q.m + r, bx = Math.sin(m) * R * 0.6 * (1 - e), by = (Math.cos(m) * R * 0.6 * KK - HH * 0.7) * (1 - e), tx = lerp(q.x0, f.gx, e), ty = lerp(q.y0, f.gy + (f.back ? 146 : 164) * S.s, e) - Math.sin(e * Math.PI) * 60 * k; piece(c, q, tx - bx * s1, ty - by * s1, s1, r); } }
        puffs.draw(c); if (step === 'cut') { for (const p of S.ptr.values()) knife(c, p.x, p.y); if (hint > 0 && !S.ptr.size) { const l = lines.find((q) => !q.done); if (l) { const a = l.one ? pos(l.a, 1.02) : pos(l.a + Math.PI, 1.02), b = l.one ? pos(l.a, 0) : pos(l.a, 1.02), e = clamp(((S.t % 1.9) / 1.9) * 1.35, 0, 1), x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e); knife(c, x, y); G.hand(c, 0.22, H, x + 24 * k, y - 6 * k); } } }
        if (step === 'give' && hint > 0 && !S.ptr.size) { const q = bits.find((z) => !z.st), f = pals.find((z) => !z.q); if (q && f) { const [x, y] = mid(q); G.hand(c, S.t, H, x, y, f.gx, f.gy + 90 * S.s); } }
      }
      function knife(c, x, y) { c.save(); c.translate(x + 34 * S.k, y - 48 * S.k); c.scale(1.25 * S.k, 1.25 * S.k); c.rotate(-0.55); K.TOOL.knife(c); c.restore(); }

      const poke = g.idle(6500, () => { if (step === 'cut') { hint = 6; g.say(CUT[n]); } else if (step === 'give') { hint = 6; g.say('قطعة لكل صديق!'); } });
      let acts = 0; g.bot = () => { if (step === 'cut') { const l = lines.find((q) => !q.done); if (!l || squash > 0.5) return null; return { drag: [l.one ? pos(l.a, 1.05) : pos(l.a + Math.PI, 1.05), l.one ? pos(l.a, 0) : pos(l.a, 1.05)], ms: 500, pause: 250 }; } if (step === 'give' && !held) { const q = bits.find((z) => !z.st), f = pals.find((z) => !z.q); if (!q || !f) return null; acts++; const to = acts === 3 && pals.find((z) => z.q) ? pals.find((z) => z.q) : f; return acts % 2 ? { drag: [mid(q), [to.gx, to.gy + 60 * S.s]], ms: 350, pause: 500 } : { tap: mid(q), pause: 500 }; } return null; };
      S.size(); begin(); S.run();
    },
  });
})();
