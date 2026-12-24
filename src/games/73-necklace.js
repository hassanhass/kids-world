/* 73 — عقد الخرز: finish the pattern of beads on a string, then a friend wears the necklace. Every fourth one is free. */
(() => {
  const { rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, heart, twinkle } = Doll.util;
  const G = App.Girls;

  const COL = { pink: ['وردي!', '#ff6fb5'], blue: ['أزرق!', '#3f9bf7'], yellow: ['أصفر!', '#ffd02e'], purple: ['بنفسجي!', '#a066f2'], mint: ['أخضر!', '#3ccf8e'], red: ['أحمر!', '#f0405a'], orange: ['برتقالي!', '#ff9138'] };
  const SHAPE = { ball: 'كرة!', star: 'نجمة!', heart: 'قلب!', flower: 'زهرة!' };
  // the steps of the game: the pattern as letters, and whether the beads differ by colour or by shape
  const LEVELS = [
    { p: 'AB', by: 'col', give: 4, n: 8 }, { p: 'AB', by: 'shape', give: 4, n: 8 }, { p: 'AAB', by: 'col', give: 6, n: 9 }, { free: true, n: 9 },
    { p: 'ABC', by: 'col', give: 6, n: 9 }, { p: 'ABB', by: 'shape', give: 6, n: 9 }, { p: 'ABC', by: 'shape', give: 6, n: 9 }, { free: true, n: 11 },
    { p: 'AABB', by: 'col', give: 6, n: 10 }, { p: 'ABAC', by: 'shape', give: 6, n: 10 }, { p: 'AABC', by: 'col', give: 6, n: 10 }, { free: true, n: 11 },
  ];
  const HELLO = { layla: 'أهلاً يا ليلى!', nour: 'أهلاً يا نور!', salma: 'أهلاً يا سلمى!', joud: 'أهلاً يا جود!', maryam: 'أهلاً يا مريم!' };
  const WOW = ['عقد رائع!', 'يا له من عقد جميل!', 'ما أجمل هذا العقد!'];

  App.register({
    id: 'necklace',
    name: 'عقد الخرز',
    emoji: '💎',
    colors: ['#e3ccff', '#b083f2', '#7a4fc4'],
    bg: '#f3e8ff',
    cat: 'girls',
    rank: 8,
    start(g) {
      const puffs = new G.Puffs(200);
      const M = App.Learn.start(g, { board: true }); // the pattern the child had reached
      let doll = null, who = -1, C = null, lv = M.step - 1, L = null, beads = [], want = [], bowls = [], flying = [], busy = true, held = null, swing = 0, swingV = 0, wear = 0, zoom = 0, miss = 0, still = 0, glow = -1, glowT = 0, board = { x: 0, y: 0, w: 10, h: 10 };
      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const LTR = () => App.lang === 'en';

      // ---------- layout ----------
      function layout(S) {
        const { W, H } = S, pad = Math.max(10, S.min * 0.02), n = bowls.length || 2;
        if (S.land) {
          const dw = clamp(W * 0.27, 150, 380); S.ds = Math.min((H - S.top) / 420, dw / 265); S.dx = dw / 2 + S.ins.left + 6; S.dy = S.top + 6 + 128 * S.ds;
          const bh = clamp(H * 0.27, 84, 200), x = dw + S.ins.left + 12;
          board = { x, y: S.top + 4, w: W - x - pad - S.ins.right, h: H - S.top - bh - S.bot - 16 }; S.bowl = { x, y: H - S.bot - bh, w: board.w, h: bh };
        } else {
          const dh = H * 0.36; S.ds = Math.min((dh - 20) / 245, W / 330); S.dx = W / 2; S.dy = S.top + 2 + 128 * S.ds; const y = S.top + dh - 6;
          const rows = n > 4 ? 2 : 1, bh = clamp(H * 0.15, 90, 190) * rows;
          board = { x: pad, y, w: W - pad * 2, h: H - y - bh - S.bot - 14 }; S.bowl = { x: pad, y: H - S.bot - bh, w: W - pad * 2, h: bh };
        }
        const m = L ? L.n : 9; // the string hangs between two pins
        const bw = board.w * 0.9, sag = clamp(board.h * 0.52, 30, bw * 0.34); S.x0 = board.x + board.w * 0.05; S.x1 = S.x0 + bw; S.y0 = board.y + board.h * 0.2; S.sag = sag;
        let len = 0; const pts = []; for (let i = 0; i <= 80; i++) { const p = curve(i / 80); if (i) len += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); pts.push([...p, len]); }
        S.pts = pts; S.len = len; S.R = clamp((len / (m + 0.9)) / 2.08, 13, Math.min(board.h * 0.17, 62));
        placeBowls(S);
        if (doll) { doll.s = S.ds; doll.x = S.dx; doll.y = S.dy; doll.lastX = null; doll.hair.ready = false; }
      }
      const curve = (t, sw = 0) => [lerp(S.x0, S.x1, t) + Math.sin(t * Math.PI) * sw, S.y0 + S.sag * 4 * t * (1 - t)];
      // the middle of bead number i, measured along the string so that beads touch
      function slot(i) {
        const m = L.n, d = S.len / 2 + (LTR() ? 1 : -1) * (i - (m - 1) / 2) * S.R * 2.08; let k = 1; while (k < 80 && S.pts[k][2] < d) k++;
        const a = S.pts[k - 1], b = S.pts[k], q = (d - a[2]) / (b[2] - a[2] || 1), t = (k - 1 + q) / 80, sw = Math.sin(t * Math.PI) * swing;
        return [lerp(a[0], b[0], q) + sw, lerp(a[1], b[1], q), Math.atan2(b[1] - a[1], b[0] - a[0])];
      }
      function placeBowls(S) {
        const n = bowls.length; if (!n) return; const rows = !S.land && n > 4 ? 2 : 1, per = Math.ceil(n / rows), w = Math.min(S.bowl.w / per, S.bowl.h / rows * 1.5), h = S.bowl.h / rows;
        bowls.forEach((b, i) => { const r = Math.floor(i / per), c = i % per, cnt = Math.min(per, n - r * per); b.w = w * 0.9; b.x = S.bowl.x + S.bowl.w / 2 + (c - (cnt - 1) / 2) * w * (LTR() ? 1 : -1); b.y = S.bowl.y + h * (r + 0.5); b.h = h * 0.94; });
      }

      // ---------- pictures ----------
      function back(c, S) {
        G.SCENE.wall(c, S, '#f6ecff', '#e6d2ff', 'rgba(255,255,255,.38)');
        for (let i = 0; i < 14; i++) { const a = Math.sin(i * 91.7) * 43758.5, b = Math.sin(i * 37.3) * 9631.7; c.fillStyle = 'rgba(190,140,245,.28)'; heart(c, (a - Math.floor(a)) * S.W, S.top + (b - Math.floor(b)) * (S.H - S.top), S.min * 0.016); c.fill(); }
        // the doll's corner
        const R = 150 * S.ds; c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(S.dx, S.dy + 20 * S.ds, R, 0, TAU); c.fill();
        // a velvet board with a golden frame
        const { x, y, w, h } = board, r = S.min * 0.05; c.fillStyle = 'rgba(90,40,130,.22)'; G.rr(c, x + 4, y + 9, w, h, r); c.fill();
        c.fillStyle = G.lg(c, x, y, x + w, y + h, '#ffe9a8', '#ffc94f', '#e8a33a', '#ffdf86'); G.rr(c, x, y, w, h, r); c.fill();
        const f = S.min * 0.016; c.fillStyle = G.lg(c, 0, y, 0, y + h, '#6f43b8', '#5a3399'); G.rr(c, x + f, y + f, w - f * 2, h - f * 2, r * 0.75); c.fill();
        c.save(); G.rr(c, x + f, y + f, w - f * 2, h - f * 2, r * 0.75); c.clip(); const q = c.createRadialGradient(x + w / 2, y, 0, x + w / 2, y, w * 0.6); q.addColorStop(0, 'rgba(255,255,255,.26)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(x, y, w, h);
        c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 2; const st = S.min * 0.07; for (let i = -h; i < w; i += st) { c.beginPath(); c.moveTo(x + i, y); c.lineTo(x + i + h, y + h); c.moveTo(x + i + h, y); c.lineTo(x + i, y + h); c.stroke(); } c.restore();
      }
      function bowl(c, b, i) {
        const w = b.w, h = b.h, r = Math.min(w * 0.17, h * 0.2), y = b.y + h * 0.1, on = held && held.b === b;
        c.save(); c.translate(b.x, y); const k = 1 + (glow === i ? 0.07 * (0.5 + 0.5 * Math.sin(S.t * 7)) : 0) - (on ? 0.05 : 0) + b.pop * 0.08; c.scale(k, k);
        c.fillStyle = 'rgba(90,40,130,.2)'; c.beginPath(); c.ellipse(0, h * 0.37, w * 0.36, h * 0.06, 0, 0, TAU); c.fill();
        if (glow === i) { c.beginPath(); c.ellipse(0, h * 0.02, w * 0.52, h * 0.46, 0, 0, TAU); c.fillStyle = `rgba(255,226,110,${0.35 + 0.25 * Math.sin(S.t * 7)})`; c.fill(); }
        c.fillStyle = '#8c62cf'; c.beginPath(); c.ellipse(0, 0, w * 0.45, h * 0.12, 0, 0, TAU); c.fill();
        for (const [a, e] of [[-1.7, -0.25], [0, -0.38], [1.7, -0.25], [-0.9, 0.25], [0.9, 0.25]]) Doll.bead(c, a * r * 1.02, -h * 0.06 + e * r, r, b.bead);
        c.beginPath(); c.moveTo(-w * 0.47, 0); c.quadraticCurveTo(0, h * 0.16, w * 0.47, 0); c.quadraticCurveTo(w * 0.4, h * 0.38, w * 0.17, h * 0.38); c.lineTo(-w * 0.17, h * 0.38); c.quadraticCurveTo(-w * 0.4, h * 0.38, -w * 0.47, 0); c.closePath();
        c.fillStyle = G.lg(c, -w * 0.47, 0, w * 0.47, 0, '#ffffff', '#fdeaff', '#e2c4ff'); c.fill(); c.lineJoin = 'round'; c.lineWidth = Math.max(2.4, w * 0.024); c.strokeStyle = '#8c62cf'; c.stroke();
        c.fillStyle = css(light(b.bead.c, 0.2)); heart(c, 0, h * 0.25, Math.min(w, h) * 0.09); c.fill(); c.restore();
      }

      // ---------- a round ----------
      function round() {
        M.setStep(++lv); L = LEVELS[lv < LEVELS.length ? lv : 4 + ((lv - LEVELS.length) % 8)];
        who = (who + 1 + (who < 0 ? Math.floor(rand(0, G.CAST.length)) : 0)) % G.CAST.length; C = G.CAST[who];
        doll = G.make(C, { hair: { length: 0.8, style: pick(['down', 'pigs', 'pony', 'braids', 'buns']) } });
        doll.wear.dress = pick(Doll.WARDROBE.dress.filter((d) => ['princess', 'sun', 'sea', 'fairy', 'dots', 'ballet', 'rainbow'].includes(d.k)));
        flying = []; held = null; wear = 0; zoom = 0; miss = 0; glow = -1; busy = true; still = 0; puffs.a.length = 0;
        const cols = shuffle(Object.keys(COL)), shapes = shuffle(['star', 'heart', 'flower', 'ball']);
        const mk = (c, k) => ({ c: COL[c][1], k, n: null, ck: c });
        if (L.free) {
          want = Array(L.n).fill(null); beads = Array(L.n).fill(null);
          bowls = cols.slice(0, S.land ? 6 : 8).map((c, i) => ({ bead: mk(c, ['ball', 'star', 'heart', 'flower'][i % 4]) }));
          if (!S.land) while (bowls.length < 8) bowls.push({ bead: mk(cols[0], 'star') });
          bowls.forEach((b) => { b.bead.n = b.bead.k === 'ball' ? COL[b.bead.ck][0] : SHAPE[b.bead.k]; });
        } else {
          const kinds = [...new Set(L.p)], one = L.by === 'shape' ? cols[0] : pick(['ball', 'ball', 'heart', 'star']);
          const set = kinds.map((_, i) => { const b = L.by === 'col' ? mk(cols[i], one) : mk(cols[i], shapes[i]); b.n = L.by === 'col' ? COL[b.ck][0] : SHAPE[b.k]; return b; });
          want = Array.from({ length: L.n }, (_, i) => set[kinds.indexOf(L.p[i % L.p.length])]);
          beads = want.map((b, i) => (i < L.give ? { ...b, y: 0, v: 0 } : null));
          const opts = set.map((bead) => ({ bead })); if (kinds.length < 3 && lv > 0) { const b = L.by === 'col' ? mk(cols[kinds.length], one) : mk(cols[kinds.length], shapes[kinds.length]); b.n = L.by === 'col' ? COL[b.ck][0] : SHAPE[b.k]; opts.push({ bead: b }); }
          bowls = shuffle(opts);
        }
        bowls.forEach((b) => { b.pop = 0; });
        S.size(); g.progress(0, L.n - (L.give || 0)); Sound.whoosh(); doll.mood('happy', 2); doll.setPose('wave', 1.6);
        if (L.free) g.say(HELLO[C.k] + ' هيا نصنع لها عقداً كما تحبّين!'); else g.say(HELLO[C.k] + ' انظري إلى الخرز! ' + chant() + ' ما الخرزة التالية؟');
        g.timeout(() => { busy = false; poke(); }, 700);
        if (!L.free) g.timeout(count, 3000);
      }
      const chant = () => want.slice(0, Math.min(4, L.p.length * 2)).map((b) => b.n).join(' ');
      function count() { for (let i = 0; i < L.give; i++) { const b = beads[i]; g.timeout(() => { if (b) { b.v = -260; G.chime(67 + [0, 4, 7][[...new Set(L.p)].indexOf(L.p[i % L.p.length])], 0.12); } }, i * 330); } }
      const nextSlot = () => beads.findIndex((b) => !b);
      const right = () => bowls.findIndex((b) => b.bead === want[nextSlot()] || (want[nextSlot()] && b.bead.c === want[nextSlot()].c && b.bead.k === want[nextSlot()].k));
      const poke = g.idle(9000, () => {
        if (busy || S.ptr.size) return;
        if (L.free) { g.say('اختاري خرزة!'); glow = Math.floor(rand(0, bowls.length)); return; }
        glow = right(); g.say(chant() + ' ما الخرزة التالية؟'); count();
      });

      // ---------- choosing a bead ----------
      function send(b, x, y) {
        const i = nextSlot(); if (i < 0 || busy) return;
        const ok = L.free || (want[i].c === b.bead.c && want[i].k === b.bead.k); glow = -1; still = 0; poke();
        const f = { bead: b.bead, x0: x, y0: y, b, i, t: 0, ok, st: 'go' };
        if (ok) { beads[i] = { ...b.bead, y: 0, v: 0, hide: true }; f.to = beads[i]; }
        flying.push(f); Sound.whoosh();
      }
      function land(f) {
        const [x, y] = slot(f.i);
        if (f.ok) {
          f.to.hide = false; f.to.v = 320; swingV += (LTR() ? 1 : -1) * 90; if (beads[f.i - 1]) beads[f.i - 1].v += 160;
          Sound.tone({ freq: 1500, slide: 900, dur: 0.05, vol: 0.2 }); G.chime([72, 74, 76, 77, 79, 81, 83, 84, 86, 88, 91][f.i - (L.give || 0)] || 84, 0.24);
          for (let i = 0; i < 9; i++) puffs.add({ kind: pick(['star', 'twinkle']), x, y, vx: rand(-190, 190), vy: rand(-220, 60), g: 320, r: rand(6, 12), col: pick(['#ffe27a', '#fff', '#ffb3dd']), al: 1, life: rand(0.5, 0.9), vr: rand(-5, 5) });
          doll.mood('happy', 1); miss = 0; const done = beads.filter((b) => b && !b.hide).length - (L.give || 0); g.progress(done, L.n - (L.give || 0));
          if (beads.every((b) => b && !b.hide)) finish(); else if (L.free || Math.random() < 0.7) g.say(f.bead.n); else g.say(g.cheer());
        } else {
          miss++; Sound.oops(); f.st = 'shake'; f.t = 0; g.say('حاولي مرة ثانية!'); doll.mood('wow', 0.9);
          if (miss >= 2) g.timeout(() => { glow = right(); g.say(chant() + ' ما الخرزة التالية؟'); count(); }, 1500);
        }
      }
      function finish() {
        busy = true; glow = -1;
        beads.forEach((b, i) => g.timeout(() => { b.v = -300; G.chime(60 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17][i], 0.2); const [x, y] = slot(i); puffs.add({ kind: 'twinkle', x, y, r: S.R * 1.2, col: '#fff', al: 1, life: 0.6 }); }, 250 + i * 110));
        g.timeout(() => { wear = 0.001; Sound.whoosh(); Sound.sparkle(); }, 700 + beads.length * 110);
      }
      function worn() {
        doll.wear.neck = { beads: beads.map((b) => ({ c: b.c, k: b.k })) }; if (LTR()) doll.wear.neck.beads = doll.wear.neck.beads.slice(); else doll.wear.neck.beads.reverse();
        beads = beads.map(() => null); doll.mood('love', 3.4); doll.setPose('hands', 1.5); zoom = 0.001;
        for (let i = 0; i < 26; i++) puffs.add({ kind: pick(['heart', 'star']), x: S.dx + rand(-90, 90) * S.ds, y: S.dy + rand(20, 190) * S.ds, vx: rand(-120, 120), vy: rand(-260, -60), g: 120, r: rand(7, 15), col: pick(['#ff7fc0', '#ffe27a', '#fff']), al: 1, life: rand(0.9, 1.6) });
        g.timeout(() => { const t = pick(WOW); work.touch(); g.celebrate({ work, emoji: '💎', text: t, say: t + ' شكراً لكِ!', ms: 3000, then: () => { work.next(); zoom = -1; g.timeout(round, 260); } }); }, 1500);
      }

      // ---------- fingers: tap a bowl, or drag a bead up to the string ----------
      const hit = (p) => bowls.find((b) => Math.abs(p.x - b.x) < b.w * 0.55 && Math.abs(p.y - b.y) < b.h * 0.55);
      function down(p) {
        poke(); still = 0; doll.look(p.x, p.y);
        if (busy) return;
        const b = hit(p); if (b) { held = { b, id: p.id, x: p.x, y: p.y }; b.pop = 1; Sound.pick(); return; }
        const [dx, dy] = [p.x - S.dx, p.y - S.dy - 40 * S.ds]; if (Math.hypot(dx, dy) < 170 * S.ds) { doll.mood('laugh', 1.2); doll.jump(300); Sound.pop(); return; }
        // touching the string swings it
        if (p.y > board.y && p.y < board.y + board.h) { swingV += (p.x < (S.x0 + S.x1) / 2 ? 1 : -1) * 260; beads.forEach((q, i) => { if (q) { const s = slot(i); if (Math.hypot(s[0] - p.x, s[1] - p.y) < S.R * 1.4) q.v = -340; } }); G.chime(pick([72, 76, 79]), 0.12); }
      }
      function move(p) { doll.look(p.x, p.y); if (held && held.id === p.id) { held.x = p.x; held.y = p.y; } }
      function up(p, S, cancel) {
        if (!S.ptr.size) doll.look(null); poke();
        if (held && held.id === p.id) { const h = held; held = null; const back = !cancel && (p.y > S.bowl.y + 4 && Math.hypot(p.x - p.x0, p.y - p.y0) > h.b.w * 0.6); if (cancel || back) { Sound.drop(); return; } send(h.b, p.x, p.y - S.R * 0.6); }
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!doll) return;
        doll.update(dt); puffs.step(dt); still += dt;
        swingV += (-swing * 42 - swingV * 3.2) * dt; swing += swingV * dt;
        for (const b of beads) if (b) { b.v += (-b.y * 420 - b.v * 13) * dt; b.y += b.v * dt; }
        for (const b of bowls) b.pop = Math.max(0, b.pop - dt * 4);
        for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt; if (f.st === 'go' && f.t > 0.42) { if (f.ok) flying.splice(i, 1); land(f); } else if (f.st === 'shake' && f.t > 0.45) { f.st = 'back'; f.t = 0; } else if (f.st === 'back' && f.t > 0.4) { flying.splice(i, 1); f.b.pop = 1; Sound.drop(); } }
        if (wear > 0 && wear < 1) { wear = Math.min(1, wear + dt * 1.05); if (wear >= 1) worn(); }
        if (zoom > 0 && zoom < 1) zoom = Math.min(1, zoom + dt * 1.6);
      }
      function draw(c) {
        if (!doll) return;
        const hz = zoom > 0 ? ease(zoom) : 0;
        if (!hz) doll.draw(c, { shadow: S.land }); // when she comes closer she is drawn further down
        // the board is painted on the back canvas, so bring its top edge over the doll in portrait
        if (!S.land) { const b = board, d = S.dpr; c.drawImage(S.bg, 0, (b.y - 2) * d, S.W * d, (S.H - b.y + 2) * d, 0, b.y - 2, S.W, S.H - b.y + 2); }
        const al = 1 - hz; c.globalAlpha = al;
        // string, pins, empty places
        const e = wear > 0 ? ease(wear) : 0;
        if (e < 1) {
          c.globalAlpha = al * (1 - e); c.lineCap = 'round'; c.lineWidth = Math.max(2, S.R * 0.12); c.strokeStyle = '#ffe9b8'; c.beginPath(); for (let i = 0; i <= 40; i++) c.lineTo(...curve(i / 40, swing)); c.stroke();
          for (const x of [S.x0, S.x1]) { c.fillStyle = '#ffcf4a'; c.beginPath(); c.arc(x, S.y0, S.R * 0.42, 0, TAU); c.fill(); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(x - S.R * 0.12, S.y0 - S.R * 0.14, S.R * 0.14, 0, TAU); c.fill(); }
        }
        c.globalAlpha = al; const nx = nextSlot();
        beads.forEach((b, i) => {
          const [x, y] = slot(i);
          if (!b || b.hide) { const on = i === nx && !busy, r = S.R * (on ? 0.86 + 0.1 * Math.sin(S.t * 6) : 0.72); c.lineWidth = Math.max(2, S.R * 0.09); c.strokeStyle = on ? '#ffe27a' : 'rgba(255,255,255,.5)'; c.fillStyle = on ? 'rgba(255,226,122,.3)' : 'rgba(255,255,255,.12)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.setLineDash([r * 0.35, r * 0.3]); c.stroke(); c.setLineDash([]); return; }
          let X = x, Y = y + clamp(b.y, -S.R, S.R), r = S.R;
          if (e > 0) { const n = beads.length, j = LTR() ? i : n - 1 - i, t = (j + 0.5) / n, u = 1 - t, bx = (u * u * -26 + t * t * 26) * S.ds + S.dx, by = (u * u * 116 + 2 * u * t * 168 + t * t * 116) * S.ds + S.dy; X = lerp(X, bx, e); Y = lerp(Y, by, e) - Math.sin(e * Math.PI) * S.min * 0.12; r = lerp(S.R, clamp(62 / n, 4, 8.5) * S.ds, e); }
          Doll.bead(c, X, Y, r, b);
        });
        bowls.forEach((b, i) => bowl(c, b, i));
        for (const f of flying) {
          const [x, y] = slot(f.i); let X, Y, r;
          if (f.st === 'go') { const k = ease(clamp(f.t / 0.42, 0, 1)); X = lerp(f.x0, x, k); Y = lerp(f.y0, y, k) - Math.sin(k * Math.PI) * S.min * 0.08; r = lerp(S.R * 1.15, S.R, k); } else if (f.st === 'shake') { X = x + Math.sin(f.t * 45) * S.R * 0.3; Y = y; r = S.R; } else { const k = ease(clamp(f.t / 0.4, 0, 1)); X = lerp(x, f.b.x, k); Y = lerp(y, f.b.y, k) - Math.sin(k * Math.PI) * S.min * 0.07; r = S.R; }
          Doll.bead(c, X, Y, r, f.bead);
        }
        if (held) Doll.bead(c, held.x, held.y - S.R * 0.6, S.R * 1.2, held.b.bead);
        if (!busy && still > 4 && !held && !flying.length) { const i = L.free ? 0 : right(), b = bowls[i]; if (b && nx >= 0) { const [x, y] = slot(nx); G.hand(c, S.t, clamp(S.min * 0.12, 44, 86), b.x, b.y, x, y); } }
        c.globalAlpha = 1;
        if (hz) { // she comes closer to show it
          c.fillStyle = `rgba(240,226,255,${0.72 * hz})`; c.fillRect(0, 0, S.W, S.H);
          const z = lerp(1, Math.min((S.H * 0.92) / (330 * S.ds), (S.W * 0.95) / (300 * S.ds), 2.4), hz), tx = lerp(S.dx, S.W / 2, hz), ty = lerp(S.dy + 60 * S.ds, S.H * 0.56, hz);
          c.save(); c.translate(tx, ty); c.scale(z, z); c.translate(-S.dx, -S.dy - 60 * S.ds); doll.draw(c, { shadow: false }); c.restore();
        }
        puffs.draw(c);
      }

      const work = g.work(() => { const h = S.H * 0.86, w = Math.min(S.W * 0.96, h * 1.05); return G.shot(S, { x: (S.W - w) / 2, y: S.H * 0.12, w, h }); });
      if (App.debug) App.debug.necklace = { S, get bowls() { return bowls; }, get want() { return want; }, get beads() { return beads; }, get busy() { return busy; }, get L() { return L; }, right, nextSlot, slot, skip(n) { lv = n - 1; round(); } };
      S.size();
      round();
      S.run();
    },
  });
})();
