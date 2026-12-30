/* 99 — رتّب الغرفة: everything lies on the floor. Toys go into the toy box, books on the shelf, clothes into the basket and rubbish into the bin;
   each of them opens its mouth for what belongs to it. At the end: the room before and after. How many kinds there are grows with the child. */
(() => {
  const { el, rand, pick, shuffle, Sound, FX, Girls: G, Kit: K, Learn } = App;
  const { TAU, clamp, lerp, css, light, dark, star, heart, flower } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { oval, dot, ink, near } = K;

  App.style(`
.ty-ba{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;gap:4vmin;pointer-events:none}
.ty-ba div{background:#fff;padding:1.6vmin 1.6vmin .6vmin;border-radius:2.4vmin;box-shadow:0 2vmin 6vmin rgba(40,20,80,.35);text-align:center}
.ty-ba canvas{display:block;border-radius:1.4vmin}
.ty-ba b{font-size:clamp(22px,5vmin,48px);line-height:1.5;color:#2f7fd0}
`);
  const book = (a, b, k) => (c) => { body(c, () => rr(c, -44, -52, 88, 104, 9), lg(c, -44, 0, 44, 0, css(dark(a, 0.14)), a, a), 6); c.fillStyle = css(dark(a, 0.3), 0.6); c.fillRect(-34, -50, 5, 100); body(c, () => { c.beginPath(); c.moveTo(-41, 38); c.lineTo(44, 38); c.lineTo(44, 46); c.quadraticCurveTo(44, 52, 36, 52); c.lineTo(-34, 52); c.quadraticCurveTo(-44, 50, -41, 38); c.closePath(); }, '#fff', 4); c.fillStyle = b; if (k === 'star') star(c, 6, -8, 23, 0.5); else if (k === 'heart') heart(c, 6, -10, 20); else flower(c, 6, -8, 24, b, '#fff', 6, 0); c.fill(); };
  const THINGS = {
    toys: [
      { n: 'الكرة في صندوق الألعاب!', q: 'أين مكان الكرة؟', draw(c) { dot(c, 0, 0, 48); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); for (let i = 0; i < 6; i += 2) { c.fillStyle = ['#ff5f6d', '', '#ffc93d', '', '#4aa8ff'][i]; c.beginPath(); c.moveTo(0, -10); c.arc(0, -10, 90, (i / 6) * TAU, ((i + 1) / 6) * TAU); c.fill(); } c.restore(); dot(c, 0, 0, 48); ink(c, 6); dot(c, 0, -10, 10); c.fillStyle = '#fff'; c.fill(); ink(c, 4); } },
      { n: 'السيارة في صندوق الألعاب!', q: 'أين مكان السيارة؟', draw(c) { c.scale(0.27, 0.27); c.translate(0, 92); K.vehicle(c, 'car', { shadow: false, m: 'smile', b: 1 }); } },
      { n: 'الدب في صندوق الألعاب!', q: 'أين مكان الدب؟', draw(c, t) { c.save(); c.translate(0, -8); c.scale(0.36, 0.36); if (!THINGS.bear) THINGS.bear = K.friend('bear', 2); G.plush(c, THINGS.bear, 0); c.restore(); }, up: 46 },
      { n: 'المكعبات في صندوق الألعاب!', q: 'أين مكان المكعبات؟', draw(c) { for (const [x, y, a, s] of [[-26, 22, '#ff7a8a', 'A'], [26, 22, '#4fb8ff', 'B'], [0, -28, '#ffc93d', 'C']]) { body(c, () => rr(c, x - 25, y - 25, 50, 50, 9), lg(c, 0, y - 25, 0, y + 25, css(light(a, 0.25)), a), 5); c.fillStyle = '#fff'; s === 'A' ? star(c, x, y, 15, 0.5) : s === 'B' ? heart(c, x, y, 13) : dot(c, x, y, 11); c.fill(); } } },
      { n: 'البطة في صندوق الألعاب!', q: 'أين مكان البطة؟', draw(c) { body(c, () => { c.beginPath(); c.moveTo(-50, 6); c.quadraticCurveTo(-48, 48, 2, 48); c.quadraticCurveTo(54, 48, 56, -6); c.quadraticCurveTo(38, 4, 14, 2); c.quadraticCurveTo(26, -20, 12, -40); c.quadraticCurveTo(-16, -62, -38, -36); c.quadraticCurveTo(-48, -18, -34, -2); c.closePath(); }, lg(c, 0, -56, 0, 48, '#ffe96b', '#ffc62e'), 6); body(c, () => { c.beginPath(); c.moveTo(-42, -28); c.quadraticCurveTo(-66, -26, -62, -14); c.quadraticCurveTo(-48, -8, -38, -14); c.closePath(); }, '#ff8f3d', 5); c.fillStyle = LN; dot(c, -20, -28, 5.4); c.fill(); c.fillStyle = '#fff'; dot(c, -22, -30, 2); c.fill(); c.beginPath(); c.moveTo(-6, 18); c.quadraticCurveTo(12, 34, 30, 14); ink(c, 5); } },
    ],
    books: [{ n: 'الكتاب على رفّ الكتب!', q: 'أين مكان الكتاب؟', draw: book('#ff6b7d', '#ffe27a', 'star') }, { n: 'الكتاب على رفّ الكتب!', q: 'أين مكان الكتاب؟', draw: book('#3fa9f5', '#ffffff', 'heart') }, { n: 'الكتاب على رفّ الكتب!', q: 'أين مكان الكتاب؟', draw: book('#4fc27f', '#ffe27a', 'flower') }, { n: 'الكتاب على رفّ الكتب!', q: 'أين مكان الكتاب؟', draw: book('#a678f0', '#ffd1ec', 'star') }],
    clothes: [{ n: 'القميص في سلة الملابس!', q: 'أين مكان القميص؟', draw: (c) => K.wear(c, { k: 'shirt', col: '#5fc0ff', pat: 'stripes', pc: '#e6f6ff' }) }, { n: 'الجورب في سلة الملابس!', q: 'أين مكان الجورب؟', draw: (c) => K.wear(c, { k: 'sock', col: '#ff7f9e', pat: 'dots', pc: '#ffffff' }) }, { n: 'السروال في سلة الملابس!', q: 'أين مكان السروال؟', draw: (c) => K.wear(c, { k: 'shorts', col: '#7f8cf0' }) }, { n: 'القبعة في سلة الملابس!', q: 'أين مكان القبعة؟', draw: (c) => { c.save(); c.translate(-8, 16); K.wear(c, { k: 'cap', col: '#ffb02e', pat: 'plain' }); c.restore(); } }],
    trash: [
      { n: 'الورقة في سلة المهملات!', q: 'أين مكان الورقة؟', draw(c) { c.save(); c.scale(1.45, 1.45); K.paper(c); c.restore(); } },
      { n: 'قشرة الموز في سلة المهملات!', q: 'أين مكان قشرة الموز؟', draw(c) { body(c, () => { c.beginPath(); c.moveTo(-8, -44); c.lineTo(8, -46); c.quadraticCurveTo(14, -20, 48, 12); c.quadraticCurveTo(54, 30, 38, 32); c.quadraticCurveTo(14, 18, 6, -2); c.quadraticCurveTo(10, 30, -2, 46); c.quadraticCurveTo(-16, 46, -14, 28); c.quadraticCurveTo(-10, 8, -10, -4); c.quadraticCurveTo(-20, 18, -42, 30); c.quadraticCurveTo(-58, 24, -46, 10); c.quadraticCurveTo(-14, -18, -8, -44); c.closePath(); }, lg(c, 0, -46, 0, 46, '#ffe45c', '#ffc52e'), 5.4); body(c, () => rr(c, -9, -54, 18, 14, 4), '#8a6a3a', 4); } },
      { n: 'لبّ التفاحة في سلة المهملات!', q: 'أين مكان لبّ التفاحة؟', draw(c) { body(c, () => { c.beginPath(); c.moveTo(-32, -36); c.quadraticCurveTo(0, -22, 32, -36); c.quadraticCurveTo(4, 0, 32, 38); c.quadraticCurveTo(0, 48, -32, 38); c.quadraticCurveTo(-4, 0, -32, -36); c.closePath(); }, '#fff3c4', 5.4); c.save(); c.beginPath(); c.moveTo(-32, -36); c.quadraticCurveTo(0, -22, 32, -36); c.quadraticCurveTo(4, 0, 32, 38); c.quadraticCurveTo(0, 48, -32, 38); c.quadraticCurveTo(-4, 0, -32, -36); c.clip(); c.fillStyle = '#ff5a5a'; c.fillRect(-50, -46, 100, 22); c.fillRect(-50, 28, 100, 26); c.restore(); c.fillStyle = '#6b3f24'; oval(c, -4, 2, 3.6, 7, 0.3); c.fill(); oval(c, 5, 6, 3.6, 7, -0.3); c.fill(); c.beginPath(); c.moveTo(0, -30); c.quadraticCurveTo(2, -46, 14, -52); ink(c, 5, '#8a5a34'); } },
    ],
  };
  const PLACE = { toys: '#ff9d4a', books: '#b9834f', clothes: '#5fc3ee', trash: '#7fd08f' }; // the colour of each place

  App.register({
    id: 'tidy', name: 'رتّب الغرفة', emoji: '🧸', colors: ['#fff2cf', '#ffb648', '#d9832a'], bg: '#ffeccf', cat: 'clean', rank: 4,
    start(g) {
      g.root.classList.add('kb');
      const L = Learn.start(g, { board: true }), puffs = new G.Puffs(200), doll = App.Who.doll();
      let kinds = [], things = [], bins = {}, held = new Map(), put = 0, slips = 0, busy = true, hint = 0, first = true, before = null, light1 = 0, seed = 1, rug = 0;
      const S = G.stage(g, { thumb: true,
        layout(S) {
          const { W, H, land } = S, h = H - S.top - S.bot; S.fl = land ? S.top + h * 0.43 : S.top + h * 0.37; S.k = land ? Math.min(h / 620, W / 900) : Math.min(W / 430, h / 760); if (kinds.length) lay();
        },
        back, tick, draw,
        down(p) { poke(); first = false; hint = 0; if (busy) return; let b = null, bd = 80 * S.k; for (const q of things) if (q.st === 0 && ![...held.values()].includes(q)) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; b = q; } } if (b) { held.set(p.id, b); b.dx = b.x - p.x; b.dy = b.y - p.y; things.splice(things.indexOf(b), 1); things.push(b); Sound.pick(); doll.look(p.x, p.y); } },
        move(p) { poke(); const q = held.get(p.id); if (q) { q.dx *= 0.88; q.dy *= 0.88; q.x = p.x + q.dx; q.y = p.y + q.dy - 16 * S.k; q.sw = clamp((q.sw || 0) + p.vx * 0.0005, -0.5, 0.5); } },
        up(p) { const q = held.get(p.id); held.delete(p.id); if (q) drop(q); },
        alone(p) { const q = held.get(p.id), B = q && bins[q.k]; return B ? { to: [B.x, B.y - B.h * 0.4], up: 60 * S.k, s: 0.55 } : 0; },
      });
      const over = (q) => { let b = null, bd = 1; for (const k of kinds) { const B = bins[k], d = Math.hypot((q.x - B.x) / (B.w * 0.72), (q.y - B.y + B.h * 0.45) / (B.h * 0.95)); if (d < bd) { bd = d; b = k; } } return b; };

      function begin() {
        const n = L.step < 2 ? 2 : L.step < 5 ? 3 : 4, each = L.step < 1 ? 3 : n === 4 ? 3 : 4; kinds = (n === 2 ? ['toys', pick(['books', 'clothes'])] : n === 3 ? ['toys', 'books', pick(['clothes', 'trash'])] : ['toys', 'books', 'clothes', 'trash']).slice(); seed = rand(1, 99) | 0;
        things = shuffle(kinds.flatMap((k) => shuffle(THINGS[k]).slice(0, each).map((t) => ({ ...t, k })))).map((q, i) => ({ ...q, i, st: 0, r: rand(-0.7, 0.7), sw: 0, t: 0 })); bins = {}; kinds.forEach((k) => { bins[k] = { k, n: 0, open: 0, shake: 0, in: [] }; }); put = slips = 0; held.clear(); light1 = 0; rug = 0; busy = true; lay(); S.repaint(); g.progress(0, things.length);
        g.say('الغرفة ليست مرتّبة! هيا نرتّبها!'); g.timeout(() => { before = snap(); busy = false; if (first) hint = 9; poke(); }, 700); g.quiet(() => { if (!put) g.say('ضع كل شيء في مكانه!'); }, 800, 3400);
      }
      const snap = () => { const cv = K.canvas(S.W, S.H), c = cv.getContext('2d'); c.drawImage(S.bg, 0, 0, S.W, S.H); c.drawImage(S.fg, 0, 0, S.W, S.H); return cv; };
      function lay() {
        const { W, H, land, k } = S, n = kinds.length, x0 = S.ins.left + 12, w = W - x0 - S.ins.right - 12, dw = land ? 190 * k : 0, bw = Math.min(land ? 230 * k : 200 * k, (w - dw) / n - 10); S.dx = x0 + dw * 0.5; kinds.forEach((q, i) => { const B = bins[q]; B.w = bw; B.h = bw * 0.82; B.x = x0 + dw + ((i + 0.5) * (w - dw)) / n; B.y = S.fl + 34 * k; });
        const y0 = S.fl + 96 * k, y1 = H - S.bot - 52 * k, m = things.length, rows = Math.max(m > 5 && y1 - y0 > 120 * k ? 2 : 1, Math.min(m, Math.round(Math.sqrt((m * (y1 - y0)) / w)))), per = Math.ceil(m / rows); things.forEach((q) => { const r = Math.floor(q.i / per), c = q.i % per, inRow = Math.min(per, m - r * per); q.hx = x0 + 40 * k + ((c + 0.5 + (r % 2 ? 0.16 : -0.16) + 0.24 * (P.rnd(q.i + seed) - 0.5)) * (w - 80 * k)) / inRow; q.hy = lerp(y0, y1, rows === 1 ? 0.5 : (r + 0.3 + 0.4 * P.rnd(q.i * 3 + seed)) / rows + 0.04); q.hx = clamp(q.hx, x0 + 44 * k, W - 56 * k); if (q.st === 0) { q.x = q.hx; q.y = q.hy; } }); S.ts = k * Math.min(1.12, (w / per) / (112 * k));
      }
      function drop(q) {
        const k = over(q); if (!k) { Sound.drop(); q.st = 0; q.back = 0; if (q.y < S.fl + 40 * S.k) q.back = 1; q.hx = q.back ? q.hx : clamp(q.x, 40, S.W - 40); q.hy = q.back ? q.hy : q.y; q.back = 1; return; }
        const B = bins[k]; if (k !== q.k) { slips++; B.shake = 1; q.back = 1; Sound.oops(); g.say(q.n); if (slips > 2) hint = 3; doll.react('wow'); return; }
        q.st = 1; q.t = 0; q.x0 = q.x; q.y0 = q.y; B.n++; put++; Sound.chomp(); B.open = 1.3; B.joy = 1.2; g.progress(put, things.length); g.say(q.n); doll.react('happy'); if (put === things.length) g.quiet(tidy, 500, 2200);
      }
      function tidy() {
        busy = true; Sound.sparkle(); light1 = 0.01; doll.mood('laugh', 6); doll.setPose('cheer', 3); for (let i = 0; i < 16; i++) g.timeout(() => K.gleam(puffs, rand(0.05, 0.95) * S.W, rand(0.2, 0.95) * S.H, rand(18, 40) * S.k), i * 90);
        g.timeout(() => { // before and after, side by side
          const after = snap(), w = Math.min(S.land ? S.W * 0.4 : S.W * 0.42, 520), z = (cv) => { const o = K.canvas(w * S.dpr, (w * S.H * S.dpr) / S.W); o.style.width = w + 'px'; o.style.height = (w * S.H) / S.W + 'px'; o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height); return o; }, box = el('div', 'ty-ba'); for (const [cv, t] of [[before, 'قبل'], [after, 'بعد']]) { const d = el('div'), b = el('b', '', t); d.append(z(cv), b); box.append(d); } g.root.append(box); G.shutter(); g.say('انظر! قبل الترتيب، وبعد الترتيب!');
          g.timeout(() => { box.remove(); L.board(slips, 1, 4); g.celebrate({ emoji: '🧸', text: 'ما أجمل الغرفة!', say: 'ما أجمل الغرفة! شكراً لك يا بطل!', then: begin }); }, 4200);
        }, 1500);
      }

      function tick(dt) {
        hint = Math.max(0, hint - dt); doll.update(dt); const drag = [...held.values()]; if (drag.length) doll.look(drag[0].x, drag[0].y); if (light1) light1 = Math.min(1, light1 + dt * 1.1);
        for (const k of kinds) { const B = bins[k], want = drag.some((q) => over(q) === k) ? 1 : drag.some((q) => q.k === k && slips > 1) ? 0.4 : 0; B.open = near(B.open, want, dt * 8); B.shake = Math.max(0, B.shake - dt * 1.6); B.joy = Math.max(0, (B.joy || 0) - dt); B.lx = drag.length ? clamp((drag[0].x - B.x) / 200, -1, 1) : 0; }
        for (const q of things) { q.sw = near(q.sw || 0, 0, dt * 3); if (q.back) { q.x = near(q.x, q.hx, dt * 9); q.y = near(q.y, q.hy, dt * 9); if (Math.hypot(q.x - q.hx, q.y - q.hy) < 2) q.back = 0; } if (q.st === 1) { q.t = Math.min(1, q.t + dt * 3.6); const B = bins[q.k]; q.x = lerp(q.x0, B.x, q.t); q.y = lerp(q.y0, B.y - B.h * 0.62, q.t) - Math.sin(q.t * Math.PI) * 60 * S.k; if (q.t >= 1) { q.st = 2; B.in.push(q); for (let i = 0; i < 5; i++) K.gleam(puffs, B.x + rand(-0.4, 0.4) * B.w, B.y - rand(0.3, 1) * B.h, rand(10, 18) * S.k); } } } puffs.step(dt);
      }

      function back(c, S) {
        const { W, H, k, fl, land } = S; c.fillStyle = lg(c, 0, 0, 0, fl, '#d9f0ff', '#eef9ff'); c.fillRect(0, 0, W, fl); c.fillStyle = 'rgba(255,255,255,.6)'; const z = 74 * k; for (let y = 0; y * z < fl; y++) for (let x = 0; x * z < W + z; x++) { star(c, (x + (y % 2 ? 0.5 : 0)) * z, (y + 0.5) * z, 9 * k, 0.5); c.fill(); }
        c.fillStyle = lg(c, 0, fl, 0, H, '#ffd9a4', '#e7ad68'); c.fillRect(0, fl, W, H - fl); c.strokeStyle = 'rgba(150,90,40,.25)'; c.lineWidth = 3; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(W / 2 + i * W * 0.09, fl); c.lineTo(W / 2 + i * W * 0.2, H); c.stroke(); } body(c, () => rr(c, -20, fl - 16 * k, W + 40, 18 * k, 4), '#fff', 4);
        // the rug
        oval(c, W / 2, lerp(fl, H, 0.6), W * 0.42, (H - fl) * 0.31); c.fillStyle = '#8fd0f5'; c.fill(); ink(c, 5, '#5aa7d8'); oval(c, W / 2, lerp(fl, H, 0.6), W * 0.36, (H - fl) * 0.25); c.setLineDash([16 * k, 12 * k]); c.lineWidth = 5 * k; c.strokeStyle = '#fff'; c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.5)'; c.save(); c.translate(W / 2, lerp(fl, H, 0.6)); c.scale(1, 0.55); heart(c, 0, 0, 70 * k); c.fill(); c.restore();
      }
      function room(c) { // the window: its curtains open when everything is tidy
        const { W, k, fl, land } = S, w = Math.min(330 * k, W * 0.6), h = Math.min(190 * k, fl - S.top - bins[kinds[0]].h * 0.72), x = W / 2 - w / 2, y = S.top + 2; if (h < 40) return; const e = light1 * light1 * (3 - 2 * light1);
        body(c, () => rr(c, x, y, w, h, 14 * k), '#fff', 5); c.save(); rr(c, x + 9 * k, y + 9 * k, w - 18 * k, h - 18 * k, 8 * k); c.clip(); c.fillStyle = lg(c, 0, y, 0, y + h, '#8fd6ff', '#e6f8ff'); c.fillRect(x, y, w, h); dot(c, x + w * 0.5, y + h * (1.05 - 0.6 * e), h * 0.24); c.fillStyle = '#ffd94a'; c.fill(); if (e > 0.5) K.face(c, x + w * 0.5, y + h * (1.03 - 0.6 * e), k * 0.6, { m: 'laugh' }); P.cloud(c, x + w * 0.2, y + h * 0.4, h * 0.1, '#fff'); P.cloud(c, x + w * 0.82, y + h * 0.3, h * 0.09, '#fff'); c.fillStyle = '#8fdc8a'; oval(c, x + w * 0.5, y + h * 1.12, w * 0.7, h * 0.34); c.fill();
        for (const s of [-1, 1]) { const q = w * lerp(0.4, 0.14, e), a = s < 0 ? x : x + w - q; for (let i = 0; i < 4; i++) { c.fillStyle = lg(c, a + (q * i) / 4, 0, a + (q * (i + 1)) / 4, 0, '#ff8fae', '#ffb9cd', '#ff9db8'); c.fillRect(a + (q * i) / 4, y, q / 4 + 1, h); } } c.restore(); rr(c, x + 9 * k, y + 9 * k, w - 18 * k, h - 18 * k, 8 * k); ink(c, 4);
        if (e > 0) { c.save(); c.globalAlpha = 0.3 * e; c.fillStyle = lg(c, 0, y, 0, S.H, 'rgba(255,240,170,.95)', 'rgba(255,240,170,0)'); c.beginPath(); c.moveTo(x + w * 0.2, y + h); c.lineTo(x + w * 0.8, y + h); c.lineTo(W * 0.96, S.H); c.lineTo(W * 0.04, S.H); c.fill(); c.restore(); }
      }
      function bin(c, B) {
        const s = B.w / 200, col = PLACE[B.k], o = clamp(B.open, 0, 1.3), m = B.joy > 0 ? 'laugh' : B.shake > 0 ? 'sad' : 'smile'; c.save(); c.translate(B.x + (B.shake > 0 ? Math.sin(S.t * 34) * 7 * B.shake : 0), B.y); c.scale(s * (1 + 0.04 * o), s * (1 + 0.04 * o)); oval(c, 0, 2, 104, 12); c.fillStyle = 'rgba(80,40,60,.2)'; c.fill();
        const show = (list, y, z) => list.slice(-3).forEach((q, i) => { c.save(); c.translate((i - (Math.min(3, list.length) - 1) / 2) * 54, y); c.rotate((i - 1) * 0.16); c.scale(z, z); q.draw(c, S.t); c.restore(); });
        if (B.k === 'books') { body(c, () => rr(c, -94, -164, 188, 164, 14), lg(c, 0, -164, 0, 0, '#d79a62', '#b87945'), 6); for (const y of [-150, -82]) { rr(c, -80, y, 160, 56, 6); c.fillStyle = '#7a4a2a'; c.fill(); ink(c, 4); } B.in.forEach((q, i) => { c.save(); c.translate(-56 + (i % 4) * 36, -120 + Math.floor(i / 4) * 68); c.scale(0.34, 0.5); q.draw(c, 0); c.restore(); }); c.save(); c.translate(0, -54); K.face(c, 0, 0, 0.62, { m, white: true, lx: B.lx, b: K.blinks(S.t, 1) }); c.restore(); if (o > 0.1) { c.globalAlpha = Math.min(1, o); rr(c, -86, -156, 172, 68, 10); ink(c, 7, '#ffe27a'); c.globalAlpha = 1; } } else if (B.k === 'trash') { show(B.in, -140 + 14, 0.5); body(c, () => { c.beginPath(); c.moveTo(-74, -128); c.lineTo(74, -128); c.lineTo(60, -8); c.quadraticCurveTo(58, 0, 48, 0); c.lineTo(-48, 0); c.quadraticCurveTo(-58, 0, -60, -8); c.closePath(); }, lg(c, -74, 0, 74, 0, css(light(col, 0.3)), col, css(dark(col, 0.14))), 6); c.strokeStyle = css(dark(col, 0.3), 0.6); c.lineWidth = 5; for (const x of [-44, 0, 44]) { c.beginPath(); c.moveTo(x, -44); c.lineTo(x * 0.88, -12); c.stroke(); } c.save(); c.translate(-80, -130); c.rotate(-o * 0.9); body(c, () => rr(c, 0, -16, 160, 20, 9), css(light(col, 0.2)), 6); body(c, () => rr(c, 62, -30, 36, 15, 7), css(light(col, 0.2)), 5); c.restore(); K.face(c, 0, -84, 0.86, { m, white: true, lx: B.lx, b: K.blinks(S.t, 2) }); } else {
          const toy = B.k === 'toys'; oval(c, 0, -116, 88, 20); c.fillStyle = toy ? '#a4541d' : '#2d7fa8'; c.fill(); ink(c, 5); show(B.in, -140, 0.72); body(c, () => { c.beginPath(); c.moveTo(-90, -116); c.quadraticCurveTo(0, -92, 90, -116); c.lineTo(toy ? 88 : 72, -10); c.quadraticCurveTo(toy ? 88 : 70, 0, toy ? 78 : 60, 0); c.lineTo(toy ? -78 : -60, 0); c.quadraticCurveTo(toy ? -88 : -70, 0, toy ? -88 : -72, -10); c.closePath(); }, lg(c, -90, 0, 90, 0, css(light(col, 0.32)), col, css(dark(col, 0.12))), 6);
          if (toy) { for (const [x, y, q] of [[-62, -26, '#ffe27a'], [62, -26, '#8fe0ff']]) { star(c, x, y, 14, 0.5); c.fillStyle = q; c.fill(); ink(c, 3.4); } } else { c.save(); c.beginPath(); c.moveTo(-90, -116); c.quadraticCurveTo(0, -92, 90, -116); c.lineTo(72, 0); c.lineTo(-72, 0); c.clip(); c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 5; for (let i = -6; i < 8; i++) { c.beginPath(); c.moveTo(i * 30, -120); c.lineTo(i * 30 + 34, 0); c.moveTo(i * 30 + 34, -120); c.lineTo(i * 30, 0); c.stroke(); } c.restore(); } K.face(c, 0, -62, 0.98, { m: o > 0.35 ? 'wow' : m, white: true, lx: B.lx, b: K.blinks(S.t, 3) });
        } c.restore();
      }
      function thing(c, q, s, r) { c.save(); c.translate(q.x, q.y); c.rotate(r); c.scale(s, s); if (q.up) c.translate(0, -q.up * 0.4); q.draw(c, S.t); c.restore(); }
      function draw(c) {
        if (!kinds.length) return; const k = S.k; room(c); if (S.land) { const s = Math.min(0.62 * k, (S.fl + 60 * k - S.top) / 560); doll.x = S.dx; doll.s = s; doll.y = S.fl + 62 * k - 410 * s; doll.draw(c, { legs: true, shadow: true }); } for (const q of kinds) bin(c, bins[q]);
        for (const q of things) if (q.st === 0 && ![...held.values()].includes(q)) { oval(c, q.x, q.y + 40 * S.ts, 44 * S.ts, 9 * S.ts); c.fillStyle = 'rgba(80,40,40,.16)'; c.fill(); thing(c, q, S.ts, q.r); } for (const q of things) if (q.st === 1) thing(c, q, S.ts * (1 - q.t * 0.4), q.r + q.t * 3); for (const q of held.values()) thing(c, q, S.ts * 1.2, q.sw || 0); puffs.draw(c);
        if (hint > 0 && !S.ptr.size && !busy) { const q = things.find((z) => z.st === 0); if (q) { const B = bins[q.k]; G.hand(c, S.t, S.min * 0.14, q.hx, q.hy, B.x, B.y - B.h * 0.5); } }
      }
      const poke = g.idle(7000, () => { if (busy || S.ptr.size) return; hint = 4.5; const q = things.find((z) => z.st === 0); if (q) g.say(q.q); });
      g.bot = () => { const q = things.find((z) => z.st === 0 && !z.back); if (busy || !q) return null; const B = bins[q.k]; return { drag: [[q.x, q.y], [B.x, B.y - B.h * 0.5]] }; };
      S.size(); begin(); S.run();
    },
  });
})();
