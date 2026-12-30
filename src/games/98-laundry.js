/* 98 — غسالة الملابس: the dirty clothes go into the machine's mouth, then the soap, then the green button. A finger that goes round
   makes the drum turn faster. Afterwards everything hangs on the line in the sun, and every sock finds the one that looks like it. */
(() => {
  const { rand, pick, shuffle, Sound, NUMS, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { oval, dot, ink, near } = K;

  const SOCKS = [{ col: '#ff6b7d', pat: 'stripes', pc: '#ffe3e8' }, { col: '#4aa8ff', pat: 'dots', pc: '#ffffff' }, { col: '#ffc93d', pat: 'stars', pc: '#ff8a3d' }, { col: '#57c98a', pat: 'zig', pc: '#e2ffe9' }, { col: '#b58cf5', pat: 'hearts', pc: '#fff0a8' }];
  const CLOTHES = [{ k: 'shirt', col: '#5fc0ff', pat: 'stars', pc: '#ffffff' }, { k: 'shorts', col: '#ff9d4a', pat: 'plain' }, { k: 'dress', col: '#ff8fc0', pat: 'dots', pc: '#ffffff' }, { k: 'shirt', col: '#ffd23f', pat: 'stripes', pc: '#ff8f5a' }, { k: 'shorts', col: '#6d8cf0', pat: 'dots', pc: '#cfdcff' }, { k: 'shirt', col: '#8fdc7a', pat: 'hearts', pc: '#ffffff' }, { k: 'dress', col: '#a98cf0', pat: 'stars', pc: '#ffe98a' }];
  const SAY = { load: 'ضع الملابس في الغسالة!', soap: 'أضف الصابون!', go: 'اضغط الزر الأخضر!', spin: 'دوّر الملابس بإصبعك!', hang: 'انشر الملابس على الحبل!' };

  App.register({
    id: 'laundry', name: 'غسالة الملابس', emoji: '🧺', colors: ['#e3f0ff', '#6da8ff', '#3a6bd0'], bg: '#d3ecff', cat: 'clean', rank: 3,
    pic(c) { c.scale(0.27, 0.27); c.translate(0, 172); machine(c, { t: 1, open: 0, wob: 0, lx: -0.3, ly: 0.2, spin: 0.6, water: 0.4, items: [], m: 'laugh' }); },
    start(g) {
      g.root.classList.add('kb');
      const puffs = new G.Puffs(200), motor = K.hum(g, { kind: 'motor', freq: 70, cut: 260, vol: 0.09 }), slosh = K.hum(g, { freq: 700, q: 0.5, vol: 0.13 });
      let mode = 'load', items = [], twins = [], slots = [], held = new Map(), hint = 0, first = true, A = null, wash = 0, w = 0, soap = null, bubs = [], loaded = 0, hung = 0, tick = 0, told = false, sun = 0;

      const S = G.stage(g, { thumb: true,
        layout(S) {
          const { W, H, land } = S, h = H - S.top - S.bot; S.k = land ? Math.min(h / 520, W / 820) : Math.min(h / 800, W / 520); const k = S.k;
          S.mx = land ? W * 0.52 : W * 0.44; S.my = land ? H - S.bot - 6 * k : H - S.bot - 178 * k - Math.max(0, h - 800 * k) * 0.3; S.line = S.top + (land ? 12 : 16) * k; S.bx = land ? S.mx - Math.min(300 * k, S.mx - S.ins.left - 118 * k) : W * 0.47; S.by = land ? S.my : H - S.bot - 10 * k; S.sx = S.mx + 206 * k; S.sy = S.my - 60 * k; if (items.length) place();
        },
        back, tick: step, draw,
        down(p) {
          poke(); first = false; hint = 0; const k = S.k;
          for (const b of bubs) if (Math.hypot(p.x - b.x, p.y - b.y) < b.r * 1.5) { b.t = 99; Sound.pop(); puffs.add({ kind: 'bubble', x: b.x, y: b.y, r: b.r, r1: b.r * 1.7, life: 0.2, al: 0.9 }); return; }
          if (mode === 'soap' && !soap.t && Math.hypot(p.x - soap.x, p.y - soap.y) < 90 * k) { soap.t = 0.01; Sound.pick(); return; }
          if (mode === 'soap' && !soap.t && Math.abs(p.x - S.mx) < 160 * k && p.y > S.my - 360 * k) { soap.t = 0.01; Sound.pick(); return; }
          if (mode === 'go' && Math.abs(p.x - S.mx) < 160 * k && p.y > S.my - 370 * k && p.y < S.my) { go(); return; }
          let b = null, bd = 84 * k; for (const q of items) if (q.where === 'basket' && ![...held.values()].includes(q)) { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d < bd) { bd = d; b = q; } }
          if (b && (mode === 'load' || mode === 'hang')) { held.set(p.id, b); b.dx = b.x - p.x; b.dy = b.y - p.y; items.splice(items.indexOf(b), 1); items.push(b); Sound.pick(); }
        },
        move(p) { poke(); const q = held.get(p.id); if (q) { q.dx *= 0.9; q.dy *= 0.9; q.x = p.x + q.dx; q.y = p.y + q.dy - 14 * S.k; q.swing = clamp((q.swing || 0) + p.vx * 0.0004, -0.4, 0.4); } },
        up(p) { const q = held.get(p.id); held.delete(p.id); if (q) drop(q); },
        alone(p) { const q = held.get(p.id); if (!q) return 0; if (mode === 'load') return { to: door(), up: 50 * S.k, s: 0.45 }; const s = mode === 'hang' && slots.find((z) => !z.own && !z.q && (q.k === 'sock' ? z.twin === q.twin : z.twin == null)); return s ? { to: [s.x, s.y + 14 * S.k], up: 30 * S.k, s: 0.5 } : 0; },
      });
      const door = () => [S.mx, S.my - 142 * S.k];

      function begin() {
        const socks = shuffle(SOCKS).slice(0, 3), cl = []; for (const o of shuffle(CLOTHES)) if (cl.length < 3 && cl.filter((x) => x.k === o.k).length < 1) cl.push(o); while (cl.length < 3) cl.push(pick(CLOTHES));
        items = shuffle([...cl.map((o) => ({ ...o })), ...socks.map((o, i) => ({ k: 'sock', ...o, twin: i }))]).map((o, i) => ({ ...o, i, dirt: 1, where: 'basket', s: 1, swing: 0, r: rand(-0.4, 0.4) })); twins = socks.map((o, i) => ({ k: 'sock', ...o, dirt: 0, twin: i, wob: 0 }));
        A = { t: 0, open: 1, wob: 0, lx: 0, ly: 0, spin: 0, water: 0, m: 'smile', items: [], chew: 0, foam: 0 }; soap = { t: 0, x: 0, y: 0 }; bubs = []; held.clear(); mode = 'load'; loaded = hung = wash = w = sun = 0; told = false; place(true); for (const q of items) { q.x = q.hx; q.y = q.hy; } g.progress(0, 4); if (first) hint = 12;
        g.say('هذه ملابس متّسخة!'); g.quiet(() => { if (mode === 'load') g.say(SAY.load); }, 200, 2600);
      }
      // where everything lies: the basket and the washing line
      function place() {
        const k = S.k, { W, land } = S; items.forEach((q) => { const i = q.i; q.hx = S.bx + ((i % 3) - 1) * 74 * k; q.hy = S.by - (land ? 116 : 96) * k - Math.floor(i / 3) * (land ? 62 : 44) * k; if (q.where === 'basket' && ![...held.values()].includes(q)) { q.x = q.hx; q.y = q.hy; } });
        const cw = 128, sw = 70, gap = 26, total = 3 * cw + 6 * sw + 6 * gap; S.lk = land ? k * Math.min(1, (W - S.ins.left - S.ins.right - 24) / (total * k)) : k * Math.min(1, (W - 20) / (520 * k)); const u = S.lk; slots = [];
        if (land) { let x = (W - total * u) / 2; for (let i = 0; i < 3; i++) { slots.push({ x: x + (cw / 2) * u, row: 0 }); x += (cw + gap) * u; slots.push({ x: x + (sw / 2) * u, row: 0, twin: i, own: true }); slots.push({ x: x + sw * 1.5 * u, row: 0, twin: i }); x += (sw * 2 + gap) * u; } } else { for (let i = 0; i < 3; i++) slots.push({ x: W / 2 + (i - 1) * 156 * u, row: 0 }); for (let i = 0; i < 3; i++) { slots.push({ x: W / 2 + ((i - 1) * 166 - 34) * u, row: 1, twin: i, own: true }); slots.push({ x: W / 2 + ((i - 1) * 166 + 38) * u, row: 1, twin: i }); } }
        for (const s of slots) { s.y = rope(s.x, s.row) + 56 * u; s.q = items.find((q) => q.where === 'line' && q.slot === slots.indexOf(s)) || null; }
      }
      const rope = (x, row) => { const u = x / S.W; return S.line + row * 146 * S.lk + 22 * S.k * (1 - (2 * u - 1) ** 2); };

      function drop(q) {
        const k = S.k;
        if (mode === 'load') { const [dx, dy] = door(); if (Math.hypot(q.x - dx, q.y - dy) < 175 * k) { swallow(q); return; } Sound.drop(); q.where = 'back'; return; }
        if (mode === 'hang') {
          let b = null, bd = 128 * k; for (const s of slots) if (!s.own && !s.q) { const d = Math.hypot(q.x - s.x, (q.y - s.y) * 0.8); if (d < bd) { bd = d; b = s; } }
          if (b && q.k === 'sock' && b.twin == null) b = null; if (b && q.k !== 'sock' && b.twin != null) { b = slots.filter((s) => s.twin == null && !s.q).sort((a, z) => Math.abs(a.x - q.x) - Math.abs(z.x - q.x))[0]; }
          if (b && q.k === 'sock' && b.twin !== q.twin) { twins[b.twin].wob = 1; Sound.oops(); q.where = 'back'; g.say('هذا الجورب لا يشبهه!'); return; }
          if (!b) { Sound.drop(); q.where = 'back'; return; }
          b.q = q; q.where = 'line'; q.slot = slots.indexOf(b); q.swing = 0.5; hung++; Sound.tone({ freq: 900, slide: 500, dur: 0.07, vol: 0.2, type: 'square' }); G.chime([72, 74, 76, 79, 81, 84][hung - 1], 0.22, 0.08); for (let i = 0; i < 4; i++) K.gleam(puffs, b.x + rand(-40, 40) * k, b.y + rand(-30, 50) * k, rand(10, 18) * k);
          if (q.k === 'sock') { twins[q.twin].wob = -0.8; if (!told || Math.random() < 0.5) g.say('أحسنت! الجوربان متشابهان!'); told = true; }
          if (hung === items.length) g.timeout(finale, 700); return;
        }
        q.where = 'back';
      }
      function swallow(q) { q.where = 'in'; q.t = 0; q.x0 = q.x; q.y0 = q.y; loaded++; Sound.chomp(); A.chew = 0.5; g.say(NUMS[loaded]); if (loaded === items.length) g.quiet(() => { mode = 'soap'; g.progress(1, 4); g.say(SAY.soap); hint = 5; poke(); }, 500, 1800); }
      function go() { mode = 'spin'; Sound.good(); wash = 0; A.shut = 1; g.quiet(() => { if (mode === 'spin' && wash < 0.6) { g.say(SAY.spin); hint = 3.6; } }, 500, 1200); poke(); }
      function ready() {
        mode = 'out'; g.progress(3, 4); Sound.tone({ freq: 1047, dur: 0.25, vol: 0.2 }); Sound.tone({ freq: 1319, dur: 0.25, vol: 0.2, delay: 0.2 }); Sound.tone({ freq: 1568, dur: 0.5, vol: 0.2, delay: 0.4 }); A.shut = 0; A.m = 'laugh';
        items.forEach((q, i) => g.timeout(() => { q.dirt = 0; q.where = 'out'; q.t = 0; [q.x0, q.y0] = door(); Sound.whoosh(0.22, true); }, 700 + i * 170)); g.timeout(() => { mode = 'hang'; g.say(SAY.hang); hint = 5; g.quiet(() => { if (mode === 'hang' && !told) g.say('ضع كل جورب بجانب أخيه!'); }, 600, 3400); poke(); }, 700 + items.length * 170 + 500);
      }
      function finale() { mode = 'sun'; g.progress(4, 4); Sound.sparkle(); Sound.whoosh(1.2, true); g.timeout(() => g.celebrate({ emoji: '🧺', text: 'الملابس نظيفة!', say: 'الملابس نظيفة ورائحتها جميلة!', then: begin }), 2300); }

      function step(dt) {
        const k = S.k; tick += dt; A.t = S.t; hint = Math.max(0, hint - dt); A.chew = Math.max(0, A.chew - dt); const [dx, dy] = door(); let look = null;
        for (const p of S.ptr.values()) look = p; const near1 = mode === 'load' && [...held.values()].some((q) => Math.hypot(q.x - dx, q.y - dy) < 210 * k); A.lx = near(A.lx, look ? clamp((look.x - S.mx) / (220 * k), -1, 1) : Math.sin(S.t * 0.7) * 0.4, dt * 6); A.ly = near(A.ly, look ? clamp((look.y - S.my + 280 * k) / (200 * k), -1, 1) : 0.2, dt * 6);
        A.open = near(A.open, A.shut || mode === 'soap' || mode === 'go' ? 0 : 1, dt * 8); A.gulp = near(A.gulp || 0, near1 ? 1 : 0, dt * 9); if (mode !== 'spin') A.m = A.chew > 0 || near1 ? 'laugh' : 'smile';
        for (const q of items) {
          q.swing = near(q.swing, 0, dt * 2.4); if (q.where === 'back') { q.x = near(q.x, q.hx, dt * 10); q.y = near(q.y, q.hy, dt * 10); if (Math.hypot(q.x - q.hx, q.y - q.hy) < 3) q.where = 'basket'; }
          if (q.where === 'in') { q.t = Math.min(1, q.t + dt * 3.4); q.x = lerp(q.x0, dx, q.t); q.y = lerp(q.y0, dy, q.t); q.s = 1 - q.t * 0.45; if (q.t >= 1) { q.where = 'drum'; q.a = (q.i / 6) * TAU; } }
          if (q.where === 'out') { q.t = Math.min(1, q.t + dt * 1.9); const e = 1 - (1 - q.t) ** 2; q.x = lerp(q.x0, q.hx, e); q.y = lerp(q.y0, q.hy, e) - Math.sin(e * Math.PI) * 130 * k; q.s = lerp(0.5, 1, e); if (q.t >= 1) { q.where = 'basket'; q.s = 1; } }
        }
        A.items = items.filter((q) => q.where === 'drum');
        if (mode === 'soap' && soap.t) { soap.t = Math.min(1, soap.t + dt * 0.62); if (soap.t > 0.36 && soap.t < 0.86 && tick > 0.05) { tick = 0; puffs.add({ kind: 'drop', x: S.mx - 84 * k, y: S.my - 366 * k, vx: rand(-8, 8), vy: 60 * k, g: 500 * k, r: 6 * k, col: '#7fd0ff', life: 0.22 }); if (Math.random() < 0.3) Sound.blip(rand(500, 800), 0.06); A.foam = Math.min(1, A.foam + 0.1); } if (soap.t >= 1) { soap.t = 0; mode = 'go'; g.progress(2, 4); g.say(SAY.go); hint = 5; poke(); } }
        // the wash
        if (mode === 'spin') {
          let push = 0; for (const p of S.ptr.values()) { const x = p.x - dx, y = p.y - dy, r = Math.hypot(x, y); if (r > 8 && r < 230 * k) push += Math.abs((x * p.vy - y * p.vx) / (r * r)) / Math.max(dt, 0.008) * 0.5; }
          w = near(w, clamp(2.6 + push, 2.6, 13), dt * 2.4); A.spin += w * dt; wash += dt * (0.075 + (w - 2.6) * 0.02); A.water = near(A.water, wash > 0.9 ? 0 : 0.52, dt * 1.6); A.wob = clamp((w - 2) * 0.34, 0.4, 3); A.m = w > 6 ? 'laugh' : 'smile'; motor.set(0.6 + w * 0.05, 46 + w * 9); slosh.set(0.3 + w * 0.06, 520 + Math.sin(A.spin * 2) * 220); for (const q of items) q.dirt = Math.max(0, 1 - wash * 1.25);
          if (tick > 0.42 - w * 0.02) { tick = 0; bubs.push({ x: S.mx + rand(-120, 120) * k, y: S.my - 350 * k, vx: rand(-26, 26) * k, vy: -rand(50, 95) * k, r: rand(13, 30) * k, t: 0 }); if (Math.random() < 0.5) Sound.blip(rand(420, 760), 0.03); } if (wash >= 1) ready();
        } else { A.wob = near(A.wob, 0, dt * 4); A.water = near(A.water, 0, dt * 2); if (mode === 'out') A.foam = near(A.foam, 0, dt * 2); }
        for (const b of bubs) { b.t += dt; b.x += (b.vx + Math.sin(S.t * 2 + b.r) * 14) * dt; b.y += b.vy * dt; } bubs = bubs.filter((b) => b.t < 6 && b.y > -40); for (const s of twins) s.wob = near(s.wob, 0, dt * 2.6); if (mode === 'sun') sun = Math.min(1, sun + dt * 1.2); puffs.step(dt);
      }

      function back(c, S) {
        const { W, H, k, min, my } = S, fl = my - 26 * k; c.fillStyle = lg(c, 0, 0, 0, fl, '#bfe6ff', '#eefaff'); c.fillRect(0, 0, W, fl); for (let i = 0; i < 4; i++) P.cloud(c, W * (0.12 + 0.27 * i), S.top + (130 + 90 * P.rnd(i + 3)) * k, min * (0.045 + 0.025 * P.rnd(i)), 'rgba(255,255,255,.85)'); const hills = [['#a8e29a', 0.2, 0.75], ['#8ed686', 0.75, 0.85], ['#b9eaa2', 0.5, 0.6]]; for (const [col, x, r] of hills) { c.fillStyle = col; oval(c, W * x, fl + 50 * k, W * r * 0.6, 150 * k); c.fill(); }
        // a fence, then the wooden floor of the terrace
        for (let x = -10; x < W + 40; x += 52 * k) body(c, () => { c.beginPath(); c.moveTo(x, fl + 6); c.lineTo(x, fl - 84 * k); c.lineTo(x + 17 * k, fl - 104 * k); c.lineTo(x + 34 * k, fl - 84 * k); c.lineTo(x + 34 * k, fl + 6); c.closePath(); }, '#ffffff', Math.max(2.4, 4 * k)); K.table(c, S, fl, '#ffdcae', '#e2a868'); c.strokeStyle = 'rgba(150,90,40,.28)'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { const y = fl + (H - fl) * (i / 5) ** 1.3; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
      }
      function draw(c) {
        const k = S.k, { W } = S; // the sun looks out from behind the clouds at the end
        if (sun > 0) { const x = W * (S.land ? 0.9 : 0.86), y = S.top + 90 * k + (1 - sun) * 260 * k, r = 62 * k; c.save(); c.translate(x, y); c.rotate(S.t * 0.3); c.fillStyle = 'rgba(255,210,70,.8)'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-9 * k, r * 1.1); c.lineTo(0, r * 1.6); c.lineTo(9 * k, r * 1.1); c.fill(); } c.restore(); dot(c, x, y, r); c.fillStyle = '#ffd94a'; c.fill(); ink(c, 5, '#f0a020'); K.face(c, x, y - 6 * k, k * 0.95, { m: 'laugh' }); }
        // the washing line
        for (const row of S.land ? [0] : [0, 1]) { c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo((i / 20) * W, rope((i / 20) * W, row)); ink(c, 6 * k); c.beginPath(); for (let i = 0; i <= 20; i++) c.lineTo((i / 20) * W, rope((i / 20) * W, row)); ink(c, 3 * k, '#fff'); }
        const u = S.lk, wind = mode === 'sun' ? 1 : 0.25; slots.forEach((s, i) => { const q = s.own ? twins[s.twin] : s.q; c.save(); c.translate(s.x, s.y - 56 * u); c.rotate(Math.sin(S.t * (1.6 + wind) + i * 0.7) * (0.03 + 0.13 * wind) + (q ? (q.swing || 0) * Math.sin(S.t * 9) + (q.wob > 0 ? Math.sin(S.t * 24) * 0.2 * q.wob : 0) : 0)); c.scale(u, u); c.translate(0, 56);
          if (q) { if (q.wob < 0) { const z = 1 - q.wob * 0.2; c.scale(z, z); } K.wear(c, q); for (const x of q.k === 'sock' ? [0] : [-26, 26]) body(c, () => rr(c, x - 6, -72, 12, 30, 4), ['#ff8fae', '#ffd23f', '#7fd0ff'][i % 3], 3.4); } else if (mode === 'hang') { K.CUT[s.twin == null ? 'shirt' : 'sock'](c); c.setLineDash([9, 8]); c.lineWidth = 3.4; c.strokeStyle = 'rgba(70,110,190,.55)'; c.stroke(); c.setLineDash([]); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); } c.restore(); });
        // the machine
        c.save(); c.translate(S.mx + (A.wob ? Math.sin(S.t * 47) * A.wob * k : 0), S.my); c.scale(k, k * (1 - 0.02 * Math.sin(S.t * 30) * clamp(A.chew * 2, 0, 1))); machine(c, A, mode === 'go' || (mode === 'soap' && 0)); c.restore();
        // the basket with what lies in it
        const back1 = (f) => { c.save(); c.translate(S.bx, S.by); c.scale(k, k); f(); c.restore(); }; back1(() => { oval(c, 0, -92, 128, 26); c.fillStyle = '#b9773c'; c.fill(); ink(c, 6); }); const lay = items.filter((q) => ['basket', 'back'].includes(q.where) && ![...held.values()].includes(q)); for (const q of lay) one(c, q, 0.94); back1(() => { body(c, () => { c.beginPath(); c.moveTo(-130, -84); c.quadraticCurveTo(0, -56, 130, -84); c.lineTo(108, -8); c.quadraticCurveTo(0, 14, -108, -8); c.closePath(); }, lg(c, 0, -84, 0, 6, '#ffc987', '#e09a52'), 6); c.strokeStyle = 'rgba(140,80,30,.45)'; c.lineWidth = 5; for (const x of [-88, -44, 0, 44, 88]) { c.beginPath(); c.moveTo(x, -66 + Math.abs(x) * -0.12); c.lineTo(x * 0.84, 0); c.stroke(); } c.beginPath(); c.moveTo(-120, -44); c.quadraticCurveTo(0, -18, 120, -44); c.stroke(); });
        // the soap
        { let x = S.sx, y = S.sy, r = 0; if (soap.t) { const e = clamp(soap.t / 0.3, 0, 1) * (1 - clamp((soap.t - 0.86) / 0.14, 0, 1)), q = e * e * (3 - 2 * e); x = lerp(S.sx, S.mx - 24 * k, q); y = lerp(S.sy, S.my - 400 * k, q); r = -2.1 * q; } soap.x = x; soap.y = y; const z = mode === 'soap' && !soap.t ? 1 + 0.06 * Math.sin(S.t * 7) : 1; c.save(); c.translate(x, y); c.rotate(r); c.scale(1.25 * k * z, 1.25 * k * z); K.TOOL.soap(c); c.restore(); }
        for (const b of bubs) { c.beginPath(); c.arc(b.x, b.y, b.r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.lineWidth = Math.max(1.6, b.r * 0.09); c.strokeStyle = 'rgba(120,190,255,.95)'; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.2, 0, TAU); c.fill(); }
        for (const q of items) if (['in', 'out'].includes(q.where)) one(c, q, 1); for (const q of held.values()) one(c, q, 1.16); puffs.draw(c); const H = S.min * 0.14, [dx, dy] = door();
        if (hint > 0 && !S.ptr.size) { if (mode === 'load') { const q = items.find((z) => z.where === 'basket'); if (q) G.hand(c, S.t, H, q.hx, q.hy, dx, dy); } else if (mode === 'soap' && !soap.t) G.hand(c, S.t, H, S.sx, S.sy); else if (mode === 'go') G.hand(c, S.t, H, S.mx + 104 * k, S.my - 326 * k); else if (mode === 'spin') G.hand(c, 0.22, H, dx + Math.cos(S.t * 5) * 64 * k, dy + Math.sin(S.t * 5) * 64 * k); else if (mode === 'hang') { const q = items.find((z) => z.where === 'basket' && z.k === 'sock') || items.find((z) => z.where === 'basket'), s = q && slots.find((z) => !z.own && !z.q && (q.k === 'sock' ? z.twin === q.twin : z.twin == null)); if (s) G.hand(c, S.t, H, q.hx, q.hy, s.x, s.y); } }
      }
      function one(c, q, m) { c.save(); c.translate(q.x, q.y); c.rotate((q.where === 'basket' ? q.r : 0) + (q.swing || 0)); const s = S.k * m * (q.s == null ? 1 : q.s) * (q.where === 'basket' ? 0.86 : 1); c.scale(s, s); K.wear(c, q); c.restore(); }
      const poke = g.idle(7000, () => { if (S.ptr.size) return; hint = 4.5; if (SAY[mode]) g.say(SAY[mode]); });
      g.bot = () => { const [dx, dy] = door(), k = S.k, q = items.find((z) => z.where === 'basket' && z.k === 'sock') || items.find((z) => z.where === 'basket'); if (mode === 'load') return q && { drag: [[q.x, q.y], [dx, dy]] }; if (mode === 'soap') return soap.t ? null : { tap: [soap.x, soap.y] }; if (mode === 'go') return { tap: [S.mx + 104 * k, S.my - 326 * k] }; if (mode === 'spin') return { turn: [dx, dy, 62 * k] }; if (mode === 'hang' && q) { const s = slots.find((z) => !z.own && !z.q && (q.k === 'sock' ? z.twin === q.twin : z.twin == null)); return s && { drag: [[q.x, q.y], [s.x, s.y + 14 * k]] }; } return null; };
      S.size(); begin(); S.run();
    },
  });

  // the machine: its foot is at 0,0; 300 wide, 350 high; the door at 0,−142 is its mouth
  function machine(c, A, glow) {
    oval(c, 0, 2, 176, 14); c.fillStyle = 'rgba(60,30,80,.18)'; c.fill(); body(c, () => rr(c, -150, -352, 300, 352, 34), lg(c, 0, -352, 0, 0, '#ffffff', '#e8f1fd', '#c6d8f2'), 7);
    // the panel: drawer for the soap, dial and the green button
    c.save(); rr(c, -150, -352, 300, 352, 34); c.clip(); c.fillStyle = lg(c, 0, -352, 0, -296, '#8fc6ff', '#6daaf5'); c.fillRect(-150, -352, 300, 54); c.restore(); c.lineWidth = 5; c.strokeStyle = LN; c.beginPath(); c.moveTo(-148, -297); c.lineTo(148, -297); c.stroke(); rr(c, -150, -352, 300, 352, 34); ink(c, 7);
    body(c, () => rr(c, -130, -340, 92, 32, 9), '#fff', 4.6); if (A.foam > 0.05) { c.save(); c.globalAlpha = Math.min(1, A.foam * 1.4); for (let i = 0; i < 4; i++) c.drawImage(K.foam.at('#ffffff', i), -134 + i * 21, -362, 36, 36); c.restore(); } for (let i = 0; i < 3; i++) { dot(c, -4 + i * 24, -324, 7); c.fillStyle = ['#ffd23f', '#ff8fae', '#8fe39a'][i]; c.fill(); ink(c, 3.4); }
    { const z = glow ? 1 + 0.12 * Math.sin(A.t * 8) : 1; c.save(); c.translate(104, -325); c.scale(z, z); if (glow) { const q = c.createRadialGradient(0, 0, 8, 0, 0, 52); q.addColorStop(0, 'rgba(120,255,140,.9)'); q.addColorStop(1, 'rgba(120,255,140,0)'); c.fillStyle = q; dot(c, 0, 0, 52); c.fill(); } dot(c, 0, 0, 21); c.fillStyle = lg(c, 0, -20, 0, 20, '#7df08e', '#2fb84e'); c.fill(); ink(c, 5); c.beginPath(); c.moveTo(-6, -9); c.lineTo(10, 0); c.lineTo(-6, 9); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.restore(); }
    K.face(c, 0, -266, 0.92, { white: true, gap: 26, mouth: false, m: A.m === 'laugh' && A.chew > 0 ? 'laugh' : 'smile', lx: A.lx, ly: A.ly, b: K.blinks(A.t || 0, 2), cheeks: false }); c.fillStyle = 'rgba(255,110,150,.35)'; for (const s of [-1, 1]) { oval(c, s * 104, -216, 21, 13); c.fill(); }
    // the drum and its door
    const R = 100, q = 1 + 0.05 * (A.gulp || 0); c.save(); c.translate(0, -142); c.scale(q, q); dot(c, 0, 0, R + 9); c.fillStyle = '#dfe9f7'; c.fill(); ink(c, 6); dot(c, 0, 0, R - 9); const d = c.createRadialGradient(0, 0, 10, 0, 0, R); d.addColorStop(0, '#6a5a94'); d.addColorStop(1, '#3c3263'); c.fillStyle = d; c.fill(); c.save(); dot(c, 0, 0, R - 9); c.clip();
    c.save(); c.rotate(A.spin); c.fillStyle = 'rgba(255,255,255,.16)'; for (let r = 34; r < 90; r += 22) for (let i = 0; i < r / 5; i++) { const a = (i / Math.floor(r / 5)) * TAU; dot(c, Math.cos(a) * r, Math.sin(a) * r, 3.6); c.fill(); } c.restore();
    if (A.water > 0.02) { const y = 90 - 180 * A.water; c.fillStyle = 'rgba(110,190,255,.8)'; c.beginPath(); c.moveTo(-100, 110); for (let x = -100; x <= 100; x += 10) c.lineTo(x, y + Math.sin(x * 0.06 + A.spin * 3) * 6); c.lineTo(100, 110); c.fill(); }
    A.items.forEach((o, i) => { const a = A.spin + o.a, r = 46 + 8 * Math.sin(a * 2 + i); c.save(); c.translate(Math.cos(a) * r, Math.sin(a) * r * 0.9 + 6); c.rotate(a * 1.3 + i); c.scale(0.52, 0.52); K.wear(c, o, 6); c.restore(); });
    if (A.water > 0.02) { const y = 90 - 180 * A.water; for (let i = 0; i < 7; i++) c.drawImage(K.foam.at('#ffffff', i), -112 + i * 32 + Math.sin(A.spin + i) * 6, y - 24 + Math.sin(i * 2 + A.spin * 2) * 6, 48, 48); } c.restore();
    dot(c, 0, 0, R - 9); ink(c, 5); if (A.gulp > 0.05 || A.open > 0.5) { c.save(); c.globalAlpha = clamp(A.open, 0, 1); c.beginPath(); c.ellipse(0, 62, 44, 24 + 5 * (A.gulp || 0), 0, 0, TAU); c.save(); dot(c, 0, 0, R - 10); c.clip(); c.beginPath(); c.ellipse(0, 84, 52, 34 + 6 * (A.gulp || 0), 0, 0, TAU); c.fillStyle = '#ff86a4'; c.fill(); ink(c, 4); c.restore(); c.restore(); }
    // the glass door: closed in front of the drum, or open at the left
    const o = clamp(A.open, 0, 1); if (o < 0.5) { const s = 1 - o * 2; c.save(); c.translate(-R * (1 - s), 0); c.scale(Math.max(0.04, s), 1); dot(c, 0, 0, R - 4); c.fillStyle = 'rgba(190,232,255,.2)'; c.fill(); c.lineWidth = 17; c.strokeStyle = LN; c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffd36b'; c.stroke(); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(0, 0, R - 30, Math.PI * 1.08, Math.PI * 1.38); c.stroke(); body(c, () => rr(c, R - 22, -16, 26, 32, 9), '#ff8fae', 4.6); c.restore(); } else { const s = (o - 0.5) * 2 * 0.3; c.save(); c.translate(-R - 6 - 92 * s, 4); c.scale(Math.max(0.04, s), 1); dot(c, 0, 0, R - 2); c.fillStyle = 'rgba(200,236,255,.75)'; c.fill(); c.lineWidth = 17 / Math.max(0.3, s * 1.6); c.strokeStyle = LN; c.stroke(); c.lineWidth = 8 / Math.max(0.3, s * 1.6); c.strokeStyle = '#ffd36b'; c.stroke(); c.restore(); }
    c.restore(); for (const s of [-1, 1]) body(c, () => rr(c, s * 112 - 20, -10, 40, 14, 6), '#8a9cc0', 4.6);
  }
})();
