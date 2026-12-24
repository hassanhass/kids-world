/* 76 — حفلة الشاي: soft toys come to tea; she listens to what each one asks for, pours, counts sugar cubes and hands out treats. */
(() => {
  const { rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, star, heart, flower, bow } = Doll.util;
  const G = App.Girls, { rr, lg, body, LN, GUESTS, toy, paw } = G, P = G.PAINT;

  const DRINKS = { tea: { ask: 'أريد شاياً من فضلكِ!', col: '#c9702c' }, milk: { ask: 'أريد حليباً من فضلكِ!', col: '#fffaf0' }, juice: { ask: 'أريد عصيراً من فضلكِ!', col: '#ff9f2e' } };
  const SUGAR = ['', 'أريد قطعة سكر واحدة!', 'أريد قطعتي سكر!', 'أريد ثلاث قطع سكر!', 'أريد أربع قطع سكر!', 'أريد خمس قطع سكر!'];
  const TREATS = [{ k: '🍰', ask: 'أريد الكعكة من فضلكِ!' }, { k: '🧁', ask: 'أريد الكب كيك من فضلكِ!' }, { k: '🍩', ask: 'أريد الدونات من فضلكِ!' }, { k: '🍪', ask: 'أريد البسكويت من فضلكِ!' }, { k: '🥐', ask: 'أريد الكرواسون من فضلكِ!' }, { k: '🍨', ask: 'أريد البوظة من فضلكِ!' }];

  // ---------- things on the table; each about 100 × 100 around 0,0; the spouts look left ----------
  const SPOUT = [-49, -22];
  const JUG = {
    tea(c) {
      c.lineCap = 'round'; for (const [w, k] of [[14, LN], [7, '#ffd257']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(24, -14); c.bezierCurveTo(56, -24, 56, 26, 25, 24); c.stroke(); }
      body(c, () => { c.beginPath(); c.moveTo(-26, 24); c.bezierCurveTo(-46, 18, -40, -8, -56, -24); c.lineTo(-43, -28); c.bezierCurveTo(-34, -14, -34, -6, -24, -6); c.closePath(); }, '#ffa8d2');
      body(c, () => { c.beginPath(); c.ellipse(0, 10, 36, 32, 0, 0, TAU); }, lg(c, -36, 0, 36, 0, '#ff8cc4', '#ffd0e7', '#ff7ab9')); c.save(); c.beginPath(); c.ellipse(0, 10, 34, 30, 0, 0, TAU); c.clip(); flower(c, 0, 14, 14, '#fff', '#ffd257', 5, 0.3); flower(c, -21, 26, 8, '#fff', '#ffd257', 5, 1); flower(c, 22, 26, 8, '#fff', '#ffd257', 5, 2); c.restore();
      body(c, () => { c.beginPath(); c.moveTo(-23, -17); c.quadraticCurveTo(0, -38, 23, -17); c.quadraticCurveTo(0, -9, -23, -17); c.closePath(); }, '#ffb9db'); body(c, () => { c.beginPath(); c.arc(0, -34, 6.4, 0, TAU); }, '#ffd257', 3.6); body(c, () => rr(c, -20, 38, 40, 8, 4), '#ffd257', 3.6);
    },
    milk(c) { jug(c, '#eaf4ff', '#fffdf6', '#8fbcf5'); c.save(); c.translate(0, 12); c.fillStyle = '#8fbcf5'; heart(c, 0, 0, 12); c.fill(); c.restore(); },
    juice(c) { jug(c, 'rgba(255,240,215,.95)', '#ffab3d', '#ff8a2a'); c.save(); c.translate(2, 14); c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fillStyle = '#fff3d6'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ff8a2a'; c.stroke(); c.lineWidth = 2.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos((i * TAU) / 6) * 11, Math.sin((i * TAU) / 6) * 11); c.stroke(); } c.restore(); },
  };
  function jug(c, glass, liquid, col) {
    c.lineCap = 'round'; for (const [w, k] of [[14, LN], [7, col]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(22, -20); c.bezierCurveTo(54, -24, 52, 26, 26, 24); c.stroke(); }
    const p = () => { c.beginPath(); c.moveTo(-54, -26); c.quadraticCurveTo(-34, -32, -26, -36); c.lineTo(26, -36); c.bezierCurveTo(20, -14, 34, 4, 34, 24); c.quadraticCurveTo(32, 44, 16, 45); c.lineTo(-16, 45); c.quadraticCurveTo(-32, 44, -34, 24); c.bezierCurveTo(-34, 6, -24, -8, -54, -26); c.closePath(); };
    body(c, p, glass); c.save(); p(); c.clip(); c.fillStyle = liquid; c.fillRect(-60, -14, 120, 70); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-19, 16, 5, 18, 0.1, 0, TAU); c.fill(); c.restore(); p(); c.lineWidth = 4; c.strokeStyle = LN; c.lineJoin = 'round'; c.stroke();
  }
  function cube(c, z) { const h = z * 0.5; c.lineJoin = 'round'; const f = (pts, col) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill(); c.lineWidth = z * 0.07; c.strokeStyle = '#8fa6cf'; c.stroke(); }; f([[0, -h], [h, -h * 0.5], [0, 0], [-h, -h * 0.5]], '#ffffff'); f([[-h, -h * 0.5], [0, 0], [0, h], [-h, h * 0.5]], '#e9f1ff'); f([[h, -h * 0.5], [0, 0], [0, h], [h, h * 0.5]], '#d2e0f7'); }
  function bowl(c) {
    for (const [x, y, r] of [[-20, -12, 0.1], [2, -16, -0.1], [23, -11, 0.16], [-9, -27, -0.15], [13, -28, 0.1], [2, -40, 0]]) { c.save(); c.translate(x, y); c.rotate(r); cube(c, 24); c.restore(); }
    const p = () => { c.beginPath(); c.moveTo(-44, -8); c.lineTo(44, -8); c.bezierCurveTo(42, 28, 24, 38, 0, 38); c.bezierCurveTo(-24, 38, -42, 28, -44, -8); c.closePath(); }; body(c, p, lg(c, -44, 0, 44, 0, '#8fd0ff', '#dff3ff', '#74bdf5')); heart(c, 0, 14, 11); c.fillStyle = '#fff'; c.fill(); body(c, () => rr(c, -18, 37, 36, 8, 4), '#ffd257', 3.6);
  }
  // a glass with a handle: lv = how full, cubes = sugar still melting; stands on y = 40
  function saucer(c, q) { c.beginPath(); c.ellipse(0, 41, 44, 9, 0, 0, TAU); c.fillStyle = css(light(q.o.col, 0.45)); c.fill(); c.lineWidth = 3.6; c.strokeStyle = css(dark(q.o.col, 0.35)); c.stroke(); }
  function glass(c, q) {
    c.lineCap = 'round'; for (const [w, k] of [[11, css(dark(q.o.col, 0.35))], [5.4, q.o.col]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(27, -14); c.bezierCurveTo(52, -16, 48, 20, 23, 18); c.stroke(); }
    const p = () => { c.beginPath(); c.moveTo(-31, -32); c.lineTo(31, -32); c.bezierCurveTo(31, 6, 25, 38, 13, 39); c.lineTo(-13, 39); c.bezierCurveTo(-25, 38, -31, 6, -31, -32); c.closePath(); };
    p(); c.fillStyle = 'rgba(206,226,250,.62)'; c.fill(); c.save(); p(); c.clip();
    if (q.lv > 0.01) { const y = lerp(39, -20, q.lv); c.fillStyle = css(q.liq, 0.94); c.fillRect(-34, y, 68, 90); c.beginPath(); c.ellipse(0, y, 32, 4.6, 0, 0, TAU); c.fillStyle = css(light(q.liq, 0.35)); c.fill(); for (const b of q.cubes) { c.save(); c.globalAlpha = clamp(b.hp, 0, 1); c.translate(b.x, Math.min(30, y + 8 + b.t * 60)); c.rotate(b.x * 0.05); cube(c, 17 * clamp(b.hp + 0.3, 0, 1)); c.restore(); } }
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-19, 0, 4, 21, 0.1, 0, TAU); c.fill(); c.restore(); p(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#8c86b8'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#ffd257'; c.beginPath(); c.moveTo(-31, -32); c.lineTo(31, -32); c.stroke();
  }
  const treat = (c, k, z = 92) => c.drawImage(FX.emojiImg(k), -z / 2, -z / 2, z, z);

  App.register({
    id: 'tea',
    name: 'حفلة الشاي',
    emoji: '🫖',
    colors: ['#c9f0d8', '#86dcae', '#3f9d74'],
    bg: '#e6f8ee',
    cat: 'girls',
    rank: 6,
    start(g) {
      const puffs = new G.Puffs(260);
      let Q = [], jobs = [], n = 0, cur = null, busy = true, tools = [], held = null, bub = 0, wob = 0, still = 0, level = 0, count = 0, settle = 0, tSnd = 0, flying = [], party = 0, last = [];
      const S = G.stage(g, { back, layout, tick, draw, down, up });
      const who = () => (cur ? Q[cur.w] : null);

      // ---------- layout ----------
      function layout(S) {
        const m = S.min, H = S.H, x0 = S.ins.left + 4, x1 = S.W - S.ins.right - 4, cw = (x1 - x0) / 3; S.ty = S.top + (H - S.top) * (S.land ? 0.545 : 0.46);
        S.s = Math.min(cw / (S.land ? 290 : 262), (S.ty - S.top) / (S.land ? 352 : 440)); S.cs = clamp(S.s * 1.25, 0.72, 1.7); S.cw = cw;
        Q.forEach((q, i) => { q.x = x0 + cw * (i + 0.5); q.y = S.ty - 166 * S.s; q.cx = q.x - 40 * S.cs; q.px = q.x + 46 * S.cs; q.cy = S.ty + (S.land ? 26 : 40) * S.cs; });
        S.bz = S.land ? Math.min(cw - 176 * S.s, 176 * S.s) : Math.min(S.ty - S.top - 285 * S.s, cw * 1.15, 184);
        const a = tools.length, y0 = S.ty + 84 * S.cs, y1 = H - S.bot - 2;
        if (S.land) { const w = (x1 - x0) / a, z = Math.min(w * 0.98, (y1 - y0) * 1.04); tools.forEach((t, i) => { t.hx = x0 + w * (i + 0.5); t.hy = (y0 + y1) / 2 + z * 0.02; t.z = z; }); } else { const w = (x1 - x0) / 4, z = Math.min(w * 0.98, (y1 - y0) / 2.15, 190), gap = Math.min(z * 1.25, (y1 - y0) / 2); tools.forEach((t, i) => { const r = i >> 2; t.hx = x0 + w * ((i % 4) + 0.5); t.hy = y0 + (y1 - y0) / 2 + (r - 0.5) * gap; t.z = z; }); }
        tools.forEach((t) => { if (t !== held) { t.x = t.hx; t.y = t.hy; } });
      }
      function back(c, S) {
        const { W, H, ty } = S, m = S.min; P.sky(c, W, ty + 20, '#9fdcff', '#e4f7ff', '#fff2f8'); P.cloud(c, W * 0.2, S.top + m * 0.06, m * 0.05, '#fff'); P.cloud(c, W * 0.8, S.top + m * 0.1, m * 0.06, '#fff');
        const gy = ty - m * 0.17; for (const [x, r] of [[0.03, 0.2], [0.28, 0.15], [0.52, 0.19], [0.75, 0.15], [0.97, 0.21]]) { c.fillStyle = '#7fcf7a'; c.beginPath(); c.arc(W * x, gy, m * r, 0, TAU); c.fill(); c.fillStyle = '#96dc8c'; c.beginPath(); c.arc(W * x - m * 0.03, gy - m * 0.03, m * r * 0.78, 0, TAU); c.fill(); }
        c.fillStyle = lg(c, 0, gy, 0, ty, '#a6e39a', '#7ccb74'); c.fillRect(0, gy + m * 0.02, W, ty - gy + 30); for (let i = 0; i < 30; i++) flower(c, W * P.rnd(i), lerp(gy - m * 0.1, ty, P.rnd(i + 30)), m * (0.012 + 0.01 * P.rnd(i + 60)), ['#ff8fc4', '#fff', '#ffd257', '#b79cff'][i % 4], i % 4 === 2 ? '#ff9d3c' : '#ffe27a', 5, i);
        G.SCENE.bunting(c, S, S.top * 0.86, ['#ff8fc4', '#ffd257', '#8fd0ff', '#a5e08f', '#c9a4ff']);
        // the table fills the lower half
        const edge = (k) => { c.beginPath(); c.moveTo(-10, ty + 16 + k); c.quadraticCurveTo(W / 2, ty - 18 + k, W + 10, ty + 16 + k); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); };
        c.fillStyle = 'rgba(60,110,70,.25)'; edge(-6); c.fill(); edge(0); c.save(); c.fillStyle = '#fff'; c.fill(); c.clip(); const z = Math.max(26, m * 0.055); for (let i = 0; i * z < W; i++) { if (i % 2) continue; c.fillStyle = 'rgba(255,150,196,.24)'; c.fillRect(i * z, ty - 20, z, H); } for (let j = 0; ty - 20 + j * z < H; j += 2) { c.fillStyle = 'rgba(255,150,196,.24)'; c.fillRect(0, ty - 20 + j * z, W, z); } c.restore();
        c.lineWidth = Math.max(5, m * 0.013); c.strokeStyle = '#ff9ccb'; edge(0); c.stroke(); c.fillStyle = '#fff'; const nn = Math.round(W / (m * 0.06)); for (let i = 0; i <= nn; i++) { const x = (i / nn) * W, y = ty + 16 - 34 * (1 - Math.pow((x / W) * 2 - 1, 2)) * 0.5; c.beginPath(); c.arc(x, y - m * 0.004, m * 0.013, 0, TAU); c.fill(); }
      }

      // ---------- a party ----------
      function begin() {
        const now = shuffle(GUESTS.filter((o) => !last.includes(o.k))).slice(0, 3); last = now.map((o) => o.k); Q = now.map((o, i) => ({ o, i, x: 0, y: 0, tilt: 0, lx: 0, ly: 0, mouth: 0, mouthTo: 0, happy: 0, hop: 0, hopV: 0, lv: 0, liq: '#fff', cubes: [], sip: 0, food: null, no: 0, inn: -0.25 * i }));
        const T4 = shuffle([...TREATS]).slice(0, 4), dr = shuffle(['tea', 'tea', pick(['milk', 'juice'])]), tr = shuffle([0, 1, 2, 3]).slice(0, 3), top = Math.min(5, 3 + party); jobs = [];
        [0, 1, 2].forEach((w, i) => { jobs.push({ w, k: 'drink', v: dr[i] }); if (dr[i] === 'tea') jobs.push({ w, k: 'sugar', v: i === 0 && !party ? 2 : Math.ceil(rand(0, top)) }); }); [0, 1, 2].forEach((w, i) => jobs.push({ w, k: 'treat', v: T4[tr[i]].k }));
        tools = [...['tea', 'milk', 'juice'].map((k) => ({ k: 'drink', v: k })), { k: 'sugar', v: 0 }, ...T4.map((t) => ({ k: 'treat', v: t.k }))].map((t) => ({ ...t, x: 0, y: 0, rot: 0, w: 0, pop: 0 }));
        n = 0; cur = null; held = null; flying = []; busy = true; bub = 0; party++; g.root.classList.remove('gl-off'); g.progress(0, jobs.length); S.size(); G.phrase(G.TUNES.minuet[0], 0.24, 0.13); g.timeout(() => G.phrase(G.TUNES.minuet[1], 0.24, 0.13), 960); g.say('أهلاً بالضيوف! هيا نقدّم لهم الشاي والحلوى!'); g.timeout(ask, 3600);
      }
      const line = () => (cur.k === 'drink' ? DRINKS[cur.v].ask : cur.k === 'sugar' ? SUGAR[cur.v] : TREATS.find((t) => t.k === cur.v).ask);
      function ask() {
        if (n >= jobs.length) { end(); return; } cur = jobs[n]; busy = false; still = 0; level = 0; count = 0; settle = 0; const q = who(); q.hopV = 330; if (cur.k === 'drink') { q.liq = DRINKS[cur.v].col; } Sound.pop(); g.say(line()); poke();
      }
      const poke = g.idle(8500, () => { if (busy || !cur || S.ptr.size) return; still = 9; g.say(line()); g.timeout(() => { if (!busy && cur && still > 8) g.say(cur.k === 'drink' ? 'اسحبي الإبريق إلى الكأس!' : cur.k === 'sugar' ? 'اضغطي على السكّر وعدّي!' : 'اضغطي على الحلوى!'); }, 2600); });
      function done() { n++; g.progress(n, jobs.length); cur = null; busy = true; still = 0; }
      function thanks(q, food) { q.happy = 1.7; q.hopV = 420; Sound.good(); g.say(food ? 'شكراً! هذا لذيذ!' : 'شكراً لكِ!'); for (let i = 0; i < 6; i++) puffs.add({ kind: 'heart', x: q.x + rand(-70, 70) * S.s, y: q.y - rand(40, 100) * S.s, vx: rand(-30, 30), vy: rand(-150, -70), r: rand(9, 16) * S.s, col: pick(['#ff5f9e', '#ff9ccb']), al: 1, life: 1.3 }); }
      function wrong(t) { if (wob > 0) return; const q = who(); q.no = 0.8; wob = 1; if (t) t.w = 1; Sound.oops(); still = 0; g.say('لا! اسمعي جيداً!'); g.timeout(() => { if (!busy && cur) g.say(line()); }, 1500); }
      function end() {
        busy = true; Q.forEach((q, i) => { q.happy = 6; g.timeout(() => { q.hopV = 460; }, i * 160); g.timeout(() => { q.hopV = 460; }, 900 + i * 160); }); g.say('بالهناء والشفاء!'); G.applause(2, 0.1); [2, 3].forEach((i, j) => g.timeout(() => G.phrase(G.TUNES.minuet[i], 0.24, 0.13), j * 960)); FX.confetti(70);
        g.timeout(() => { const h = S.ty - S.top * 0.7 + 70 * S.cs, y = S.top * 0.7, w = Math.min(S.W, h * 1.9); G.photo(g, S, { rect: { x: (S.W - w) / 2, y, w, h }, text: 'حفلة شاي رائعة!', then: () => G.curtain(g, begin) }); }, 2300);
      }

      // ---------- serving ----------
      function plop(q) { Sound.tone({ freq: 620, slide: 260, dur: 0.16, vol: 0.26 }); Sound.noise({ dur: 0.12, vol: 0.12, freq: 1700, q: 0.9 }); for (let i = 0; i < 6; i++) puffs.add({ kind: 'drop', x: q.cx + rand(-10, 10) * S.cs, y: q.cy - 26 * S.cs, vx: rand(-70, 70), vy: rand(-190, -90), g: 700, r: 3.6 * S.cs, col: q.liq, al: 1, life: 0.5 }); }
      function sugar(t) {
        const q = who(), extra = count + flying.length >= cur.v; t.w = 1; still = 0; Sound.pick(); flying.push({ x0: t.x, y0: t.y - t.z * 0.3, t: 0, extra, q }); if (extra) settle = 1.3;
      }
      function land(f) {
        const q = f.q; if (f.extra) { Sound.tone({ freq: 300, slide: 620, dur: 0.16, vol: 0.2 }); puffs.add({ kind: 'emoji', ch: '🧊', x: q.cx, y: q.cy - 40 * S.cs, vx: rand(-160, 160), vy: -360, g: 1100, r: 13 * S.cs, life: 1, vr: 6, al: 1 }); q.no = 0.6; g.say('هذا يكفي!'); return; }
        count++; q.cubes.push({ x: rand(-14, 14), t: 0, hp: 1 }); plop(q); g.say(App.NUMS[count] + '!'); FX.sparkle(q.cx, q.cy - 30 * S.cs); if (count >= cur.v) settle = 1.5;
      }
      function serve(t) {
        const q = who(); busy = true; Sound.pick(); const f = { ch: t.v, x: t.x, y: t.y, z: t.z * 0.9, k: 0, left: 1, t: 0 }; f.x0 = f.x; f.y0 = f.y; q.food = f; t.gone = true; held = null;
        g.timeout(() => { Sound.drop(); q.mouthTo = 1; }, 520); for (let i = 0; i < 3; i++) g.timeout(() => { if (!q.food) return; q.food.left -= 0.34; q.chew = 0.4; Sound.chomp(); for (let j = 0; j < 7; j++) puffs.add({ x: q.x, y: q.y + 54 * S.s, vx: rand(-110, 110), vy: rand(-130, 10), g: 700, r: rand(2.5, 5) * S.s, col: pick(['#ffd9a0', '#ff9ccb', '#c98a4a', '#fff']), al: 1, life: 0.6 }); }, 1150 + i * 420);
        done(); g.timeout(() => { q.food = null; q.mouthTo = 0; thanks(q, true); g.timeout(ask, 2100); }, 2350);
      }
      function sip(q) { // lifts the glass, drinks and says thank you
        busy = true; done(); q.sip = 1.7; g.timeout(() => { Sound.noise({ dur: 0.5, vol: 0.14, freq: 700, sweep: 1900, q: 3 }); }, 480); g.timeout(() => { thanks(q); g.timeout(ask, 1900); }, 1750);
      }

      // ---------- fingers ----------
      const near = (p) => tools.filter((t) => !t.gone).map((t) => [Math.hypot(p.x - t.x, p.y - t.y) / t.z, t]).sort((a, b) => a[0] - b[0])[0];
      function down(p) {
        if (busy || !cur || held) return; poke(); still = 0; const hit = near(p);
        if (hit && hit[0] < 0.62) { const t = hit[1]; if (t.k === 'sugar') { if (cur.k !== 'sugar') { t.w = 1; wrong(t); } else sugar(t); return; } held = t; t.id = p.id; t.dx = t.x - p.x; t.dy = t.y - p.y; t.w = 0.6; t.auto = false; Sound.tap(); return; }
        const q = Q.find((a) => Math.hypot(p.x - a.x, p.y - a.y) < 125 * S.s); if (q) { q.happy = 1; q.hopV = 340; Sound.pop(); if (q === who()) g.say(line()); }
      }
      function up(p) {
        poke(); const t = held; if (!t || t.id !== p.id) return; const tap = p.t < 0.45 && Math.hypot(p.x - p.x0, p.y - p.y0) < 16; if (!cur || busy) { held = null; return; }
        if (t.k === 'drink') { if (tap || t.pour) { if (cur.k === 'drink' && cur.v === t.v) { t.auto = true; t.id = null; return; } if (tap) wrong(t); } held = null; return; }
        const q = who(), onto = tap || (Math.abs(p.x - q.x) < S.cw * 0.5 && p.y < S.ty + 90 * S.cs); held = null; if (!onto) return; if (cur.k === 'treat' && cur.v === t.v) serve(t); else wrong(t);
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!Q.length) return; still += dt; puffs.step(dt); wob = Math.max(0, wob - dt); bub = lerp(bub, cur && !busy ? 1 : 0, 1 - Math.exp(-dt * 10)); const q0 = who(), fin = S.ptr.values().next().value;
        for (const q of Q) {
          q.inn = Math.min(1, q.inn + dt * 1.5); if (q.hop > 0 || q.hopV > 0) { q.hopV -= 1900 * dt; q.hop = Math.max(0, q.hop + q.hopV * dt); if (!q.hop) q.hopV = 0; } q.happy = Math.max(0, q.happy - dt); q.no = Math.max(0, q.no - dt); q.chew = Math.max(0, (q.chew || 0) - dt);
          q.mouth = lerp(q.mouth, q.chew > 0 ? 0.2 : q.happy > 0 ? 0.8 : q.mouthTo, 1 - Math.exp(-dt * 16)); q.tilt = q.no > 0 ? Math.sin(q.no * 24) * 0.12 : lerp(q.tilt, 0, dt * 6); const L = held || fin; q.lx = lerp(q.lx, q.no > 0 ? Math.sin(q.no * 24) : L ? clamp((L.x - q.x) / 260, -1, 1) : 0, dt * 7); q.ly = lerp(q.ly, L ? clamp((L.y - q.y) / 300, -1, 1) : 0, dt * 7);
          for (const b of q.cubes) { b.t = Math.min(1, b.t + dt * 1.6); b.hp -= dt * 0.16; } q.cubes = q.cubes.filter((b) => b.hp > 0);
          if (q.sip > 0) { q.sip = Math.max(0, q.sip - dt); if (q.sip < 1.2 && q.sip > 0.6) q.lv = Math.max(0.28, q.lv - dt * 1.1); } else if (q.liq === DRINKS.tea.col && q.lv > 0.3 && Math.random() < dt * 5) puffs.add({ x: q.cx + rand(-14, 14) * S.cs, y: q.cy - 40 * S.cs, vx: rand(-8, 8), vy: -34, r: 5 * S.cs, r1: 13 * S.cs, col: '#ffffff', al: 0.4, life: 1.3 });
          if (q.food) q.food.t += dt;
        }
        for (const t of tools) {
          let tx = t.hx, ty = t.hy, rot = 0; t.w = Math.max(0, t.w - dt * 2); t.pour = false;
          if (t === held) {
            const p = t.id != null ? S.ptr.get(t.id) : null; if (p) { tx = p.x + t.dx * 0.6; ty = p.y + t.dy * 0.6; }
            const q = q0, ok = q && !busy && cur.k === 'drink'; if (t.k === 'drink' && ok) {
              const k = t.z / 110, a = -0.62, sx = (SPOUT[0] * Math.cos(a) - SPOUT[1] * Math.sin(a)) * k, sy = (SPOUT[0] * Math.sin(a) + SPOUT[1] * Math.cos(a)) * k, X = q.cx - sx, Y = q.cy - 62 * S.cs - sy, by = Math.hypot(tx - X, ty - Y) < t.z * 0.95 || (p && Math.hypot(p.x - q.cx, p.y - q.cy) < t.z * 0.85);
              if (cur.v === t.v) { if (t.auto || by) { tx = X; ty = Y; rot = a; if (Math.hypot(t.x - X, t.y - Y) < 9 && Math.abs(t.rot - a) < 0.12) { t.pour = true; still = 0; q.lv = Math.min(1, q.lv + dt / 2.3); if (S.t - tSnd > 0.11) { tSnd = S.t; Sound.noise({ dur: 0.17, vol: 0.13, freq: lerp(520, 1700, q.lv), q: 3.4 }); Sound.tone({ freq: lerp(260, 620, q.lv), dur: 0.09, vol: 0.05 }); } if (Math.random() < 0.3) puffs.add({ kind: 'drop', x: q.cx + rand(-14, 14) * S.cs, y: q.cy + lerp(30, -20, q.lv) * S.cs, vx: rand(-60, 60), vy: rand(-120, -50), g: 700, r: 2.8 * S.cs, col: q.liq, al: 0.9, life: 0.35 }); if (q.lv >= 1) { held = null; t.pour = false; Sound.ding(); FX.sparkle(q.cx, q.cy - 30 * S.cs); const nx = jobs[n + 1]; if (nx && nx.k === 'sugar') { done(); q.happy = 1; q.hopV = 300; g.say('شكراً لكِ!'); g.timeout(ask, 1500); } else sip(q); } } } } else if (by && p && p.t > 0.5 && !t.told) { t.told = true; wrong(t); }
            }
          } else { t.told = false; t.auto = false; }
          const e = 1 - Math.exp(-dt * (t === held ? 18 : 9)); t.x = lerp(t.x, tx, e); t.y = lerp(t.y, ty, e); t.rot = lerp(t.rot, rot, 1 - Math.exp(-dt * 11));
        }
        for (let i = flying.length - 1; i >= 0; i--) { const f = flying[i]; f.t += dt * 2.1; if (f.t >= 1) { flying.splice(i, 1); land(f); } }
        if (settle > 0 && cur && cur.k === 'sugar' && count >= cur.v && !flying.length) { settle -= dt; if (settle <= 0) sip(q0); }
      }
      function drawTool(c, t) { c.save(); c.translate(t.x, t.y); c.rotate(t.rot + Math.sin(t.w * 26) * 0.16 * t.w); const z = (t.z / 110) * (t === held ? 1.06 : 1); c.scale(z, z); if (t === held && !t.pour) { c.fillStyle = 'rgba(120,60,110,.16)'; c.beginPath(); c.ellipse(4, 58, 40, 8, 0, 0, TAU); c.fill(); } else if (t !== held) { c.fillStyle = 'rgba(190,90,140,.2)'; c.beginPath(); c.ellipse(0, 45, 42, 8, 0, 0, TAU); c.fill(); } if (t.k === 'drink') JUG[t.v](c); else if (t.k === 'sugar') bowl(c); else { c.beginPath(); c.ellipse(0, 40, 46, 11, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#ffb3d6'; c.stroke(); treat(c, t.v, 82); } c.restore(); }
      function draw(c) {
        if (!Q.length) return; const s = S.s, cs = S.cs;
        for (const q of Q) { const k = ease(clamp(q.inn, 0, 1)); c.save(); c.beginPath(); c.moveTo(-10, S.ty + 16); c.quadraticCurveTo(S.W / 2, S.ty - 18, S.W + 10, S.ty + 16); c.lineTo(S.W + 10, -400); c.lineTo(-10, -400); c.closePath(); c.clip(); c.translate(q.x, q.y + (1 - k) * 300 * s - q.hop * s); c.scale(s, s); toy(c, q, S.t); c.restore(); }
        for (const q of Q) {
          if (q.inn < 0.9) continue; const lift = q.sip > 0 ? ease(clamp(Math.min((1.7 - q.sip) / 0.4, q.sip / 0.35), 0, 1)) : 0, gx = lerp(q.cx, q.x - 6 * s, lift), gy = lerp(q.cy, q.y + 58 * s, lift);
          c.save(); c.translate(q.px, q.cy + 36 * cs); c.scale(cs, cs); c.beginPath(); c.ellipse(0, 4, 42, 12, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = css(dark(q.o.col, 0.2)); c.stroke(); c.beginPath(); c.ellipse(0, 3, 27, 7, 0, 0, TAU); c.fillStyle = css(light(q.o.col, 0.65)); c.fill(); c.restore();
          c.save(); c.translate(q.cx, q.cy); c.scale(cs, cs); saucer(c, q); c.restore(); c.save(); c.translate(gx, gy); c.scale(cs, cs); c.rotate(lift * -0.32); glass(c, q); c.restore();
          c.save(); c.translate(q.x, q.y - q.hop * s * 0.3); c.scale(s, s); const px = (gx - q.x) / s, py = (gy - q.y) / s; paw(c, lift > 0.02 ? lerp(-86, px + 26, lift) : -86, lift > 0.02 ? lerp(172, py + 20, lift) : 172, q); paw(c, 90, 172, q); c.restore();
          const f = q.food; if (f) { const a = ease(clamp(f.t / 0.5, 0, 1)), b = ease(clamp((f.t - 0.75) / 0.35, 0, 1)), z = lerp(f.z, 84 * cs, a), x = lerp(lerp(f.x0, q.px, a), q.x, b), y = lerp(lerp(f.y0, q.cy + 8 * cs, a) - Math.sin(a * Math.PI) * 60 * cs, q.y + 58 * s, b); if (f.left > 0.05) { c.save(); c.beginPath(); c.rect(x - z / 2, y - z / 2 + z * (1 - f.left), z, z); c.clip(); c.drawImage(FX.emojiImg(f.ch), x - z / 2, y - z / 2, z, z); c.restore(); } }
        }
        tools.forEach((t) => { if (!t.gone && t !== held) drawTool(c, t); });
        for (const f of flying) { const k = f.t, q = f.q, x = lerp(f.x0, q.cx, k), y = lerp(f.y0, q.cy - 30 * cs, k) - Math.sin(k * Math.PI) * 110 * cs; c.save(); c.translate(x, y); c.rotate(k * 5); cube(c, 26 * cs); c.restore(); }
        if (held && !held.gone) { const t = held, q = who(); if (t.pour && q) { const k = t.z / 110, a = t.rot, x = t.x + (SPOUT[0] * Math.cos(a) - SPOUT[1] * Math.sin(a)) * k, y = t.y + (SPOUT[0] * Math.sin(a) + SPOUT[1] * Math.cos(a)) * k, y1 = q.cy + lerp(37, -19, q.lv) * cs; c.lineCap = 'round'; for (const [w, col] of [[11, css(dark(q.liq, 0.18))], [7, q.liq]]) { c.lineWidth = w * cs * 0.8; c.strokeStyle = col; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(q.cx - 2, y + 8, q.cx + Math.sin(S.t * 18) * 1.4, y1); c.stroke(); } } drawTool(c, t); }
        puffs.draw(c);
        const q = who(); if (q && bub > 0.02) {
          const z = S.bz * (1 + 0.08 * Math.sin(wob * 22) * wob), right = q.i < 2, x = S.land ? q.x + (right ? 1 : -1) * S.cw * 0.5 : clamp(q.x, z / 2 + 8, S.W - z / 2 - 8), y = S.land ? q.y - 34 * s : Math.max(S.top + z / 2 + 6, q.y - 142 * s - z * 0.6); c.save();
          if (G.bubble(c, x, y, z, z, q.x + (S.land ? (right ? 1 : -1) * 84 * s : 0), q.y - (S.land ? 6 : 104) * s, { k: bub })) {
            c.translate(x, y); const k = (z / 128) * (1 + 0.03 * Math.sin(S.t * 4)); c.scale(k, k); if (cur.k === 'drink') { c.translate(4, 0); c.scale(0.98, 0.98); JUG[cur.v](c); } else if (cur.k === 'treat') treat(c, cur.v, 92); else { const v = cur.v, L = [[], [[0, 0]], [[-19, 0], [19, 0]], [[0, -17], [-20, 17], [20, 17]], [[-19, -17], [19, -17], [-19, 19], [19, 19]], [[-30, -17], [0, -17], [30, -17], [-16, 19], [16, 19]]][v]; L.forEach(([a, b], i) => { c.save(); c.translate(a * 1.1, b * 1.1); if (i < count) c.globalAlpha = 0.25; cube(c, v === 1 ? 56 : v < 4 ? 38 : 32); c.restore(); if (i < count) { c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = '#3fbf6f'; c.beginPath(); c.moveTo(a * 1.1 - 9, b * 1.1); c.lineTo(a * 1.1 - 2, b * 1.1 + 8); c.lineTo(a * 1.1 + 11, b * 1.1 - 9); c.stroke(); } }); }
          } c.restore();
        }
        if (cur && !busy && !held && still > 3.4) { const hz = clamp(S.min * 0.13, 46, 92), t = tools.find((a) => a.k === cur.k && (cur.k === 'sugar' || a.v === cur.v)); if (t) cur.k === 'sugar' ? G.hand(c, S.t, hz, t.x, t.y) : G.hand(c, S.t, hz, t.x, t.y, cur.k === 'drink' ? q.cx + t.z * 0.4 : q.x, cur.k === 'drink' ? q.cy - 40 * cs : q.y + 60 * s); }
      }

      if (App.debug) App.debug.tea = { S, get Q() { return Q; }, get cur() { return cur; }, get busy() { return busy; }, get tools() { return tools; }, get n() { return n; }, get jobs() { return jobs; }, get count() { return count; } };
      begin();
      S.run();
    },
  });
})();
