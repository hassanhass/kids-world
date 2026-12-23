/* 77 — راقصة الباليه: every star she touches makes the dancer leap and plays the next phrase of an old ballet melody; then a pirouette under her finger. */
(() => {
  const { rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, star, heart, flower } = Doll.util;
  const G = App.Girls, { lg } = G, P = G.PAINT;

  const base = Doll.item('dress', 'ballet');
  const tutu = (k, n, a, b, top, bowCol) => ({ k, n, dress: { ...base, a, b, top, sleeveC: a, beltBow: bowCol } });
  const TUTUS = [
    tutu('pink', 'وردي!', '#ffe3f0', '#ffaed3', '#ff9fcb', '#ff5fa2'), tutu('white', 'أبيض!', '#ffffff', '#d5e6ff', '#eef5ff', '#8fbcff'), tutu('purple', 'بنفسجي!', '#eadcff', '#b893f7', '#a97bf2', '#7a4fd0'),
    tutu('blue', 'أزرق!', '#d9f0ff', '#78c0fa', '#5fb0f5', '#3f86e0'), tutu('yellow', 'أصفر!', '#fff6cc', '#ffd257', '#ffcb3d', '#ff9d3c'), tutu('red', 'أحمر!', '#ffd9de', '#ff6b7d', '#f0405a', '#c21f3e'),
  ];
  const ACTS = [
    { k: 'swan', n: 'بحيرة البجع!', tune: 'swan', beat: 0.36, up: 0 }, { k: 'candy', n: 'أرض الحلوى!', tune: 'sugar', beat: 0.34, up: 0 }, { k: 'garden', n: 'حديقة الزهور!', tune: 'waltz', beat: 0.27, up: 0 },
  ];
  Object.assign(Doll.POSES, {
    jete: { aL: 2, bL: 0.3, aR: 1.45, bR: 0.12, hL: 1.26, kL: 0.02, hR: 1.26, kR: 0.02 }, fifth: { aL: 2.25, bL: 1.05, aR: 2.25, bR: 1.05, hL: 0.02, kL: 0, hR: 0.95, kR: -2.1 }, arab: { aL: 1.95, bL: 0.2, aR: 1.25, bR: 0.1, hL: 0.02, kL: 0, hR: 1.32, kR: 0.05 },
    plie: { aL: 1.05, bL: -0.55, aR: 1.05, bR: -0.55, hL: 0.8, kL: -1.45, hR: 0.8, kR: -1.45 }, tendu: { aL: 2.3, bL: 0.9, aR: 1.2, bR: 0.12, hL: 0.02, kL: 0, hR: 0.5, kR: 0.02 }, pass: { aL: 1.2, bL: 0.1, aR: 1.2, bR: 0.1, hL: 0.02, kL: 0, hR: 0.95, kR: -2.1 },
  });
  const MOVES = ['arab', 'plie', 'tendu', 'pass'];

  App.register({
    id: 'ballet',
    name: 'راقصة الباليه',
    emoji: '🩰',
    colors: ['#ffc9dc', '#ff8fb8', '#d44f86'],
    bg: '#3a1f63',
    cat: 'girls',
    rank: 7,
    start(g) {
      const puffs = new G.Puffs(340);
      let D = null, nGirl = Math.floor(rand(0, G.CAST.length)), nAct = (App.debug && App.debug.act) || 0, A = ACTS[0], phase = 'pick', busy = true, stars = [], taken = 0, queue = [], act = null, busyTune = 0, still = 0, w = 0, turns = 0, stop = null, trail = [], thrown = [], joy = 0.15, idleMove = 0, tPick = 0, whole = 0, blooms = 0;
      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const Sh = G.shelf(g);

      // ---------- the theatre ----------
      function layout(S) {
        const fan = S.min * (S.land ? 0.125 : 0.15); S.fan = fan; S.fy = S.H - fan * 0.86 - S.min * (S.land ? 0.035 : 0.09); S.s = Math.min((S.fy - S.top) / 775, S.W / 610); if (!S.land) S.fy = Math.min(S.fy, S.top + 800 * S.s + (S.fy - S.top - 800 * S.s) * 0.72);
        S.floor = S.fy - 74 * S.s; S.x0 = S.W * 0.09 + 60 * S.s; S.x1 = S.W - S.x0; Sh.room(S, S.H - S.bot - 4, 6);
        if (D) { D.s = S.s; D.x = clamp(D.x || S.W / 2, S.x0, S.x1); if (phase === 'pick') D.x = S.W * (S.land ? 0.44 : 0.5); D.y = S.fy - 410 * S.s; D.lastX = null; D.hair.ready = false; }
        stars.forEach((q) => { q.x = lerp(S.x0, S.x1, q.u); }); trail = []; Sh.relayout();
      }
      const starY = (q) => S.fy - (400 + 118 + q.h) * S.s;
      function back(c, S) {
        const { W, H } = S, m = S.min, y = S.floor;
        G.SCENE.theatre(c, S, y, '#8a3aa6', '#4c1a70', () => {
          c.save(); c.beginPath(); c.rect(0, 0, W, y); c.clip(); const at = (e, x, yy, z) => c.drawImage(FX.emojiImg(e), x - z / 2, yy - z, z, z);
          if (A.k === 'swan') {
            P.sky(c, W, y, '#232a72', '#5563cf', '#b9a3f0', '#ffd0ea'); for (let i = 0; i < 40; i++) Doll.util.twinkle(c, W * P.rnd(i), y * 0.55 * P.rnd(i + 50), m * (0.006 + 0.012 * P.rnd(i + 9)), 0.85, '#fff');
            const mx = W * 0.7, my = S.top + (y - S.top) * 0.2, r = m * 0.085, q = c.createRadialGradient(mx, my, r * 0.5, mx, my, r * 4); q.addColorStop(0, 'rgba(255,250,215,.8)'); q.addColorStop(1, 'rgba(255,250,215,0)'); c.fillStyle = q; c.fillRect(0, 0, W, y); c.fillStyle = '#fffbe0'; c.beginPath(); c.arc(mx, my, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(240,225,170,.7)'; for (const [a, b, k] of [[-0.3, -0.2, 0.2], [0.35, 0.25, 0.26], [0.1, -0.5, 0.13]]) { c.beginPath(); c.arc(mx + a * r, my + b * r, k * r, 0, TAU); c.fill(); }
            const ly = y - (y - S.top) * 0.3; c.fillStyle = '#5a4fae'; c.beginPath(); c.moveTo(0, ly); for (const [a, b] of [[0.12, 0.13], [0.25, 0.04], [0.42, 0.17], [0.58, 0.05], [0.76, 0.15], [0.9, 0.05], [1, 0.1]]) c.lineTo(W * a, ly - y * b); c.lineTo(W, ly); c.fill(); c.fillStyle = lg(c, 0, ly, 0, y, '#8fa0ff', '#5b6fe0', '#8f7fe8'); c.fillRect(0, ly, W, y - ly);
            c.fillStyle = 'rgba(255,250,215,.5)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(mx + Math.sin(i * 2.1) * r * 0.4, lerp(ly, y, (i + 0.5) / 9), r * (0.5 + i * 0.09), m * 0.005, 0, 0, TAU); c.fill(); } for (const [a, z] of [[0.04, 0.2], [0.1, 0.15], [0.93, 0.2], [0.87, 0.14]]) { c.strokeStyle = '#3f7f6a'; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.lineWidth = m * 0.007; c.beginPath(); c.moveTo(W * a, y); c.quadraticCurveTo(W * a + i * m * 0.012, y - m * z * 0.6, W * a + i * m * 0.03, y - m * z * (1 - Math.abs(i) * 0.1)); c.stroke(); } }
          } else if (A.k === 'candy') {
            P.sky(c, W, y, '#ffb3dc', '#ffd9ee', '#fff3d9'); for (const [a, b, r] of [[0.16, 0.2, 0.06], [0.5, 0.12, 0.05], [0.84, 0.24, 0.07]]) P.cloud(c, W * a, S.top + (y - S.top) * b, m * r, '#fff5fb'); P.castle(c, W * 0.5, y - m * 0.03, m * 0.4, '#f7b6d8', '#fff3b8');
            c.fillStyle = '#ffd1e6'; c.beginPath(); c.ellipse(W * 0.2, y + m * 0.03, W * 0.34, m * 0.13, 0, 0, TAU); c.ellipse(W * 0.85, y + m * 0.03, W * 0.34, m * 0.15, 0, 0, TAU); c.fill();
            const lolly = (x, h, r, a, b) => { c.lineCap = 'round'; c.lineWidth = r * 0.22; c.strokeStyle = '#fff'; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h); c.stroke(); c.fillStyle = a; c.beginPath(); c.arc(x, y - h, r, 0, TAU); c.fill(); c.strokeStyle = b; c.lineWidth = r * 0.17; c.beginPath(); for (let i = 0; i < 60; i++) { const t = i * 0.26, q = (i / 60) * r * 0.86; c.lineTo(x + Math.cos(t) * q, y - h + Math.sin(t) * q); } c.stroke(); };
            lolly(W * 0.1, m * 0.4, m * 0.09, '#ff7fb5', '#fff'); lolly(W * 0.22, m * 0.27, m * 0.066, '#8fd0ff', '#fff'); lolly(W * 0.9, m * 0.42, m * 0.09, '#b48cff', '#fff'); lolly(W * 0.78, m * 0.28, m * 0.066, '#ffd257', '#fff'); at('🧁', W * 0.33, y + 2, m * 0.13); at('🍩', W * 0.67, y + 2, m * 0.12);
          } else {
            P.sky(c, W, y, '#a7c8ff', '#e3d5ff', '#ffe6d5'); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(W * 0.24, S.top + (y - S.top) * 0.24, m * 0.075, 0, TAU); c.fill(); P.cloud(c, W * 0.68, S.top + (y - S.top) * 0.16, m * 0.06, '#fff'); for (const [a, r, k] of [[0.1, 0.36, '#a9e09a'], [0.5, 0.3, '#93d587'], [0.88, 0.38, '#a9e09a']]) { c.fillStyle = k; c.beginPath(); c.ellipse(W * a, y + m * 0.04, W * r, m * 0.24, 0, 0, TAU); c.fill(); }
            for (let i = 0; i < 15; i++) { const x = W * (0.03 + (i / 14) * 0.94), h = m * (0.1 + 0.15 * P.rnd(i)), r = m * (0.03 + 0.022 * P.rnd(i + 20)); c.strokeStyle = '#5fae5a'; c.lineWidth = m * 0.008; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + m * 0.012, y - h * 0.5, x, y - h); c.stroke(); flower(c, x, y - h, r, ['#ff7fb5', '#ffffff', '#ffb347', '#b48cff', '#ff5f7a'][i % 5], '#ffe27a', 6, i); }
          }
          c.restore();
        });
        const cw = W * 0.09; G.SCENE.curtain(c, 0, cw, y + 6, '#d92f72', -1); G.SCENE.curtain(c, W - cw, cw, y + 6, '#d92f72', 1); c.fillStyle = '#ffc94f'; c.fillRect(0, y * 0.62, cw, m * 0.014); c.fillRect(W - cw, y * 0.62, cw, m * 0.014);
        c.fillStyle = lg(c, 0, S.H - S.fan * 0.95, 0, S.H, 'rgba(50,12,60,0)', 'rgba(50,12,60,.85)'); c.fillRect(0, S.H - S.fan * 1.1, W, S.fan * 1.2);
      }

      // ---------- the evening ----------
      function arrive() {
        A = ACTS[nAct++ % ACTS.length]; const C = G.CAST[nGirl++ % G.CAST.length]; D = G.make(C, { hair: { style: 'buns' } }); D.wear.dress = TUTUS[Math.floor(rand(0, 6))].dress; D.wear.shoes = { type: 'ballet', a: '#ffb3d1' }; D.wear.head = Doll.item('head', 'tiara'); D.x = 0; phase = 'pick'; busy = false; stars = []; queue = []; act = null; taken = 0; w = turns = 0; trail = []; thrown = []; joy = 0.15; still = 0; blooms = 0; puffs.a.length = 0; if (stop) stop(); stop = null;
        g.root.classList.remove('gl-off'); g.progress(0, 0); S.size(); D.setPose('wave', 1.8); D.mood('happy', 2);
        Sh.show(TUTUS.map((q) => ({ ...q, draw: (c) => G.ICON.dress(c, q.dress) })), (q) => {
          if (phase !== 'pick') return; D.wear.dress = q.dress; D.twirl(1, 1); D.mood('love', 1.4); Sound.pop(); Sound.sparkle(); g.say(q.n); sparks(D.x, D.y + 240 * S.s, 20); poke(); g.clear(tPick); tPick = g.timeout(open, 2300);
        }, {});
        g.say('أهلاً! اختاري تنورة الراقصة!'); poke();
      }
      function open() {
        phase = 'wait'; Sh.hide(); G.curtain(g, () => { D.x = S.W / 2; D.lastX = null; D.hair.ready = false; D.setPose('open'); }, () => { g.say(A.n + ' ' + 'اضغطي على النجوم لترقص!'); phase = 'stars'; still = 0; g.progress(0, 8); for (let i = 0; i < 3; i++) g.timeout(addStar, 300 + i * 260); poke(); });
      }
      const sparks = (x, y, n, sp = 260) => { for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-sp, sp), vy: rand(-sp * 1.2, sp * 0.3), g: 330, r: rand(6, 14) * Math.max(0.75, S.s), col: pick(['#ffe27a', '#fff', '#ff9ccb', '#b9a2ff']), al: 1, life: rand(0.6, 1.2), vr: rand(-5, 5) }); };
      const poke = g.idle(9000, () => {
        if (S.ptr.size) return; if (phase === 'pick') { g.say('أهلاً! اختاري تنورة الراقصة!'); Sh.hint(pick(TUTUS).k); } else if (phase === 'stars') g.say('اضغطي على النجوم لترقص!'); else if (phase === 'spin') g.say('والآن دوّريها! حرّكي إصبعك بسرعة!');
      });
      function addStar() { // away from the dancer and from the other stars
        if (phase !== 'stars' || taken + queue.length + stars.length >= 8) return; let best = [0.5, 100], d = -1;
        for (let i = 0; i < 24; i++) { const u = rand(0.02, 0.98), h = rand(30, 215), x = lerp(S.x0, S.x1, u), k = Math.min(Math.abs(x - D.x) * 0.8 + S.min * 0.05, ...stars.map((q) => Math.hypot(q.x - x, (q.h - h) * S.s)), 9999); if (k > d) { d = k; best = [u, h]; } }
        stars.push({ u: best[0], x: lerp(S.x0, S.x1, best[0]), h: best[1], id: rand(0, 6), k: 0 }); Sound.tone({ freq: 1200, slide: 1700, dur: 0.12, vol: 0.05 });
      }

      // ---------- dancing ----------
      function tuneNext() { // the next phrase, straight after the one that is still sounding
        const T = G.TUNES[A.tune], wait = Math.max(0, busyTune - S.t), i = whole++ % T.length; if (wait > 1.3) { whole--; return; } if (wait < 0.03) busyTune = S.t + G.phrase(T[i], A.beat, 0.2, A.up); else { busyTune += T[i].reduce((a, n) => a + n[1], 0) * A.beat; g.timeout(() => G.phrase(T[i], A.beat, 0.2, A.up), wait * 1000); }
      }
      function go() { // start on the next star in the queue
        if (!queue.length) { act = null; return; } const q = queue[0], far = Math.abs(q.x - D.x) / S.s, dir = Math.sign(q.x - D.x) || 1; if (far > 250) act = { k: 'run', x: q.x - dir * 190 * S.s }; else leap(q);
      }
      function leap(q) {
        const v = Math.sqrt(4600 * (q.h + 34)), T = (2 * v) / 2300; D.hop = 0; D.jump(v); act = { k: 'leap', q, x0: D.x, x1: q.x, x2: clamp(q.x + Math.sign(q.x - D.x) * 46 * S.s, S.x0, S.x1), t: 0, T, got: false }; D.setPose('jete', 0, 15); Sound.whoosh(); D.mood('happy', T + 0.6);
      }
      function catchStar(q) {
        queue = queue.filter((a) => a !== q); taken++; g.progress(taken, 8); tuneNext(); joy = 1; const y = starY(q); sparks(q.x, y, 18, 320); FX.ring && FX.ring(q.x, y); D.mood('laugh', 1.3); if (taken < 8) { if (taken % 3 === 0) g.say(taken === 3 ? 'قفزة رائعة!' : G.cheer()); g.timeout(addStar, 260); } else { g.say(G.cheer()); phase = 'wait'; g.timeout(startSpin, 2100); }
      }
      function startSpin() { phase = 'spin'; act = { k: 'run', x: S.W / 2 }; w = 0; turns = 0; still = 0; g.progress(0, 10); g.say('والآن دوّريها! حرّكي إصبعك بسرعة!'); const wait = Math.max(0, busyTune - S.t); g.timeout(() => { if (phase === 'spin') stop = G.music(g, A.tune, A.beat * 0.86, 0.12, A.up); }, wait * 1000 + 150); poke(); }
      function finale() {
        phase = 'bow'; still = 0; D.turn = D.turn % TAU; D.spinTo = null; D.twirl(1, 1); w = 0; joy = 1; D.jump(760); D.setPose('jete', 0.55, 16); D.mood('love', 6); Sound.win(); sparks(D.x, D.y + 150 * S.s, 40, 460); FX.confetti(90); g.timeout(() => { D.setPose('curtsy', 1.7, 8); }, 800); G.applause(4.4, 0.14); g.timeout(() => g.say('الجمهور سعيد! اضغطي لترمي لها الزهور!'), 500); for (let i = 0; i < 7; i++) g.timeout(() => toss(rand(0.15, 0.85) * S.W), 700 + i * 330); g.timeout(() => D.setPose('cheer', 1.4), 2700); g.timeout(() => D.setPose('open'), 4200);
        g.timeout(() => { if (stop) stop(); stop = null; phase = 'photo'; g.root.classList.add('gl-off'); D.setPose('tendu'); }, 6200);
        g.timeout(() => { const h = Math.min(S.H, 660 * S.s), wd = Math.min(S.W, h * 1.15), x = clamp(D.x - wd / 2, 0, S.W - wd), y = clamp(S.fy + 50 * S.s - h, 0, S.H - h); G.photo(g, S, { rect: { x, y, w: wd, h }, text: 'راقصة رائعة!', then: () => G.curtain(g, arrive) }); }, 6700);
      }
      function toss(x) { if (thrown.length > 40) return; const tx = clamp(D.x + rand(-1, 1) * 300 * S.s, S.W * 0.1, S.W * 0.9); thrown.push({ ch: pick(['🌹', '🌷', '💐', '🌸', '🌻']), x0: x, y0: S.H - S.fan * 0.4, x1: tx, y1: S.fy + rand(6, 40) * S.s, t: 0, r: rand(-0.7, 0.7), z: rand(50, 72) * S.s }); Sound.tone({ freq: 500, slide: 950, dur: 0.16, vol: 0.08 }); }

      // ---------- fingers ----------
      const hitStar = (p) => stars.map((q) => [Math.hypot(p.x - q.x, p.y - starY(q)), q]).filter((a) => a[0] < Math.max(S.min * 0.1, 80 * S.s)).sort((a, b) => a[0] - b[0])[0];
      function take(q) { stars = stars.filter((a) => a !== q); queue.push(q); q.hot = true; still = 0; G.chime([76, 79, 81, 84, 86, 88][queue.length + (taken % 4)] || 84, 0.2); if (!act || act.k !== 'leap') go(); }
      function down(p) {
        if (!D) return; poke(); still = 0; if (phase === 'stars') { const q = hitStar(p); if (q) take(q[1]); else if (!queue.length) { act = { k: 'run', x: clamp(p.x, S.x0, S.x1) }; G.chime(pick([72, 76, 79]), 0.12); } } else if (phase === 'spin') { w += 2.6; Sound.pop(); } else if (phase === 'bow') { toss(p.x); blooms++; } else if (phase === 'pick' && Math.hypot(p.x - D.x, p.y - D.y - 150 * S.s) < 230 * S.s) { D.twirl(1, 1); D.mood('laugh', 1.2); Sound.pop(); }
      }
      function move(p) { if (!D) return; if (phase === 'stars') { const q = hitStar(p); if (q) take(q[1]); } }
      function up() { poke(); }

      // ---------- every frame ----------
      function tick(dt) {
        if (!D) return; still += dt; puffs.step(dt); const s = S.s, p = [...S.ptr.values()][0]; joy = Math.max(phase === 'bow' ? 1 : 0.15, joy - dt * 0.5); if (phase === 'stars') stars.forEach((q) => { q.k = Math.min(1, q.k + dt * 4); }); queue.forEach((q) => { q.k = 1; });
        if (p && (phase === 'stars' || phase === 'spin')) { trail.push({ x: p.x, y: p.y, t: 0 }); if (phase === 'stars' && !queue.length && (!act || act.k === 'run') && Math.abs(p.x - D.x) > 24 * s) act = { k: 'run', x: clamp(p.x, S.x0, S.x1) }; } trail.forEach((q) => { q.t += dt; }); trail = trail.filter((q) => q.t < 0.75);
        // where she goes
        if (act && act.k === 'run') {
          const d = act.x - D.x, v = 640 * s * dt; if (Math.abs(d) <= v) { D.x = act.x; act = null; if (queue.length) go(); else { D.setPose('open', 0, 9); idleMove = 0.5; } } else { D.x += Math.sign(d) * v; const a = Math.sin(S.t * 26) * 0.13; D.goal = { aL: 1.15, bL: 0.15, aR: 1.15, bR: 0.15, hL: 0.1 + a, kL: -0.1, hR: 0.1 - a, kR: -0.1 }; D.poseSpeed = 20; D.poseName = 'run'; D.poseT = 0; if (Math.random() < 0.3) puffs.add({ kind: 'twinkle', x: D.x + rand(-30, 30) * s, y: S.fy - 8 * s, r: 7 * s, col: '#fff', life: 0.5, vy: -20 }); }
        } else if (act && act.k === 'leap') {
          act.t += dt; const k = act.t / act.T; D.x = k < 0.5 ? lerp(act.x0, act.x1, ease(k * 2) * 0.35 + k * 2 * 0.65) : lerp(act.x1, act.x2, (k - 0.5) * 2); if (!act.got && k >= 0.46) { act.got = true; catchStar(act.q); } if (Math.random() < 0.6) puffs.add({ kind: 'twinkle', x: D.x + rand(-60, 60) * s, y: D.y + (rand(80, 330) - D.hop) * s, r: rand(5, 10) * s, col: pick(['#fff', '#ffe27a', '#ffb3dd']), life: 0.7, vy: 30 });
          if (k >= 1) { act = null; Sound.tone({ freq: 210, slide: 150, dur: 0.09, vol: 0.14 }); if (queue.length) go(); else { const m = pick(MOVES); D.setPose(m, 0, 9); if (m === 'pass') D.twirl(1, pick([-1, 1])); idleMove = 1.5; } }
        } else if (phase === 'stars' || phase === 'wait') { if ((idleMove -= dt) < 0) { idleMove = rand(1.6, 2.6); const m = pick(['open', 'tendu', 'arab', 'plie']); D.setPose(m, 0, 5); } }
        if (phase === 'spin' && !act) {
          if (p) { const v = Math.hypot(p.vx, p.vy) / s; if (v > 0.5) { w += v * 0.0072; still = 0; } } w = Math.min(15, w * Math.exp(-dt * 0.85)); const was = Math.floor(turns); turns += (w * dt) / TAU; D.turn += w * dt; if (D.turn > TAU) D.turn -= TAU; D.spinTo = null; D.spinV = w; D.setPose(w > 5 ? 'fifth' : w > 1.2 ? 'pass' : 'open', 0, 7); joy = Math.max(joy, w / 13);
          if (Math.floor(turns) > was) { g.progress(Math.min(10, Math.floor(turns)), 10); G.chime([72, 74, 76, 77, 79, 81, 83, 84, 86, 88][was % 10], 0.16); Sound.noise({ dur: 0.16, vol: 0.06, freq: 900 + w * 90, q: 1.4 }); if (turns >= 10) finale(); }
          const n = w * dt * 5; for (let i = 0; i < n || Math.random() < n - i; i++) { const a = rand(0, TAU), r = rand(110, 170) * s, y = D.y + rand(60, 370) * s; puffs.add({ kind: pick(['twinkle', 'star', 'dot']), x: D.x + Math.cos(a) * r, y: y + Math.sin(a) * r * 0.22, vx: -Math.sin(a) * w * 34, vy: rand(-90, -20), r: rand(4, 10) * s, col: pick(['#ffe27a', '#fff', '#ff9ccb', '#9fd8ff', '#c9a4ff']), al: 0.95, life: 0.8, vr: 4 }); if (i > 6) break; }
        }
        for (const f of thrown) { if (f.t < 1) { f.t = Math.min(1, f.t + dt * 1.15); if (f.t >= 1) Sound.tone({ freq: 260, slide: 180, dur: 0.05, vol: 0.06 }); } }
        // she always stands on her lowest foot
        const low = Math.max(D.legPts(-1)[2][1], D.legPts(1)[2][1]); D.y = S.fy - 410 * s + (398 - low) * s * clamp(1 - D.hop / 70, 0, 1); const L = p || queue[0] || (phase === 'stars' && stars[0]); if (L && phase !== 'spin') D.look(L.x, L.h != null ? starY(L) : L.y); else D.look(null); D.update(dt);
      }
      function draw(c) {
        if (!D) return; const s = S.s, y = S.floor, t = S.t; // small things move on the painted scene
        if (A.k === 'swan') { for (const [k, sp, z] of [[0, 0.018, 0.085], [0.42, 0.018, 0.075], [0.75, -0.014, 0.07]]) { const u = (((k + t * sp) % 1) + 1) % 1, x = lerp(-0.1, 1.1, u) * S.W, yy = y - (y - S.top) * (0.1 + z) + Math.sin(t * 1.5 + k * 9) * 3, q = S.min * z * 1.25; c.save(); c.beginPath(); c.rect(S.W * 0.09, 0, S.W * 0.82, y); c.clip(); c.translate(x, yy); if (sp > 0) c.scale(-1, 1); c.drawImage(FX.emojiImg('🦢'), -q / 2, -q / 2, q, q); c.restore(); } } else if (A.k === 'garden') { for (let i = 0; i < 4; i++) { const x = S.W * (0.2 + 0.2 * i + 0.07 * Math.sin(t * 0.6 + i * 2)), yy = S.top + (y - S.top) * (0.35 + 0.12 * Math.sin(t * 0.9 + i * 1.7)), q = S.min * 0.055; c.save(); c.translate(x, yy); c.rotate(Math.sin(t * 2 + i) * 0.3); c.scale(0.35 + 0.65 * Math.abs(Math.sin(t * 7 + i)), 1); c.drawImage(FX.emojiImg('🦋'), -q / 2, -q / 2, q, q); c.restore(); } } else for (let i = 0; i < 9; i++) { const u = (P.rnd(i) + t * (0.03 + 0.02 * P.rnd(i + 5))) % 1, x = S.W * (0.1 + 0.8 * P.rnd(i + 30)) + Math.sin(t + i) * 12, yy = lerp(S.top * 0.6, y, u); c.save(); c.globalAlpha = 0.85 * Math.min(1, u * 6, (1 - u) * 6); c.translate(x, yy); c.rotate(t + i); c.fillStyle = ['#ff7fb5', '#8fd0ff', '#ffd257', '#b48cff'][i % 4]; heart(c, 0, 0, S.min * 0.014); c.fill(); c.restore(); }
        G.spot(c, S.W * 0.12, S.top * 0.5, D.x, S.fy + 8 * s, 150 * s, '255,240,200', 0.3); G.spot(c, S.W * 0.88, S.top * 0.5, D.x, S.fy + 8 * s, 150 * s, A.k === 'swan' ? '200,215,255' : '255,205,232', 0.3);
        for (const f of thrown) if (f.y1 < S.fy + 14 * s) flowerAt(c, f);
        if (trail.length > 2) { c.lineCap = 'round'; c.lineJoin = 'round'; ['#ff7fb5', '#ffd257', '#8fd0ff'].forEach((col, j) => { for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], k = 1 - b.t / 0.75; c.globalAlpha = k * 0.85; c.lineWidth = Math.max(1, 13 * k * Math.max(0.6, s)); c.strokeStyle = col; const o = (j - 1) * 11 * Math.max(0.6, s), wv = Math.sin(i * 0.5 - t * 9) * 7 * (1 - k); c.beginPath(); c.moveTo(a.x, a.y + o + wv); c.lineTo(b.x, b.y + o + wv); c.stroke(); } }); c.globalAlpha = 1; }
        D.draw(c);
        for (const q of [...stars, ...queue]) { const z = ease(q.k); if (z < 0.02) continue; if (act && act.q === q && act.got) continue; const yy = starY(q); c.save(); c.translate(q.x, yy); c.scale(z, z); c.translate(-q.x, -yy); G.smileStar(c, q.x, yy, Math.max(S.min * 0.052, 46 * s) * (q.hot ? 1.15 : 1), t, q.id); c.restore(); }
        for (const f of thrown) if (f.y1 >= S.fy + 14 * s) flowerAt(c, f);
        puffs.draw(c); G.crowd(c, S, joy, S.fan);
        const hz = clamp(S.min * 0.13, 46, 92); if (!S.ptr.size && still > 3) { if (phase === 'stars' && stars[0] && !act) G.hand(c, t, hz, stars[0].x, starY(stars[0])); else if (phase === 'spin' && !act) G.hand(c, t * 1.6, hz, D.x - 130 * s, D.y + 230 * s, D.x + 130 * s, D.y + 230 * s); else if (phase === 'bow' && !blooms) G.hand(c, t, hz, S.W * 0.3, S.fy - 40 * s); }
      }
      function flowerAt(c, f) { const k = f.t, x = lerp(f.x0, f.x1, k), y = lerp(f.y0, f.y1, k) - Math.sin(k * Math.PI) * S.min * 0.34; c.save(); c.translate(x, y - f.z * 0.3); c.rotate(f.r + (1 - k) * 7); c.drawImage(FX.emojiImg(f.ch), -f.z / 2, -f.z / 2, f.z, f.z); c.restore(); }

      if (App.debug) App.debug.ballet = { S, Sh, get D() { return D; }, get phase() { return phase; }, get stars() { return stars.map((q) => [q.x, starY(q)]); }, get taken() { return taken; }, get turns() { return turns; }, get act() { return act && act.k; }, get w() { return w; } };
      arrive();
      S.run();
    },
  });
})();
