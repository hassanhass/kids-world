/* 95 — الأسد والفأر: the big lion lets the little mouse go, and later the mouse sets the lion free. */
(() => {
  const { Sound, SFX, FX, Doll, Girls: G, Story } = App;
  const { TAU, clamp, lerp, heart } = Doll.util, { lg, rr, PAINT: P } = G, { Toy, forest, tree, zzz } = Story;

  const savanna = (c, S) => { const { W, H } = S, y = S.gy, m = S.min; P.sky(c, W, H, '#ffd98f', '#fff0c4', '#fff8df'); const q = c.createRadialGradient(W * 0.78, S.top + m * 0.16, 0, W * 0.78, S.top + m * 0.16, m * 0.3); q.addColorStop(0, '#fff7c9'); q.addColorStop(0.35, 'rgba(255,240,160,.9)'); q.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H); P.hill(c, W, H, (y - m * 0.24) / H, 0.05, '#f3d48c'); P.hill(c, W, H, (y - m * 0.12) / H, -0.03, '#e8c274'); c.fillStyle = lg(c, 0, y - m * 0.05, 0, H, '#dcb765', '#c0954a'); c.fillRect(0, y - m * 0.045, W, H); c.strokeStyle = '#a97f35'; c.lineCap = 'round'; c.lineWidth = Math.max(2, m * 0.005); for (let i = 0; i < 26; i++) { const x = P.rnd(i + 7) * W, v = y + m * 0.03 + P.rnd(i + 60) * (H - y), s = m * 0.022; for (const a of [-0.5, 0, 0.5]) { c.beginPath(); c.moveTo(x, v); c.quadraticCurveTo(x + a * s * 0.4, v - s * 0.6, x + a * s, v - s); c.stroke(); } } };
  // the flat tree of the savanna
  function acacia(c, x, y, s) { c.fillStyle = '#8a5a34'; c.beginPath(); c.moveTo(x - s * 0.05, y); c.quadraticCurveTo(x - s * 0.02, y - s * 0.4, x - s * 0.16, y - s * 0.72); c.lineTo(x - s * 0.1, y - s * 0.74); c.lineTo(x, y - s * 0.5); c.lineTo(x + s * 0.13, y - s * 0.76); c.lineTo(x + s * 0.19, y - s * 0.73); c.quadraticCurveTo(x + s * 0.05, y - s * 0.4, x + s * 0.06, y); c.closePath(); c.fill(); for (const [a, b, r, w, k] of [[-0.12, -0.8, 0.13, 0.4, '#5fa84a'], [0.16, -0.86, 0.12, 0.36, '#6fba57'], [0.02, -0.95, 0.1, 0.3, '#86cc6a']]) { c.beginPath(); c.ellipse(x + a * s, y + b * s, w * s, r * s, 0, 0, TAU); c.fillStyle = k; c.fill(); } }
  const roar = () => { if (!SFX.play('lion', { vol: 0.8 })) Sound.noise({ dur: 0.9, vol: 0.3, freq: 180, q: 0.7 }); };
  const squeak = () => { Sound.tone({ freq: 1500, slide: 2100, dur: 0.08, vol: 0.08 }); Sound.tone({ freq: 1700, slide: 2300, dur: 0.08, vol: 0.07, delay: 0.12 }); };
  const KN = [[-132, -262], [-66, -166], [70, -172], [140, -236], [4, -84]]; // the knots of the net
  function net(c, x, cut, fall) { // cut = a list of the ropes that are bitten through
    c.save(); c.translate(x, fall * 30); c.globalAlpha = 1 - fall; c.lineCap = 'round'; c.save(); c.beginPath(); c.rect(-900, -900, 1800, 1800); c.ellipse(0, -290, 92, 84, 0, 0, TAU); c.clip('evenodd'); // the face looks out of a hole
    for (const [w, k] of [[9, '#7a4c24'], [4.6, '#d9a566']]) { c.lineWidth = w; c.strokeStyle = k; for (let i = -2; i <= 2; i++) { const o = i * 82; c.beginPath(); c.moveTo(o - 90, 6); c.quadraticCurveTo(o + 6, -210, lerp(o, 0, 0.35) + 60, -400); c.stroke(); c.beginPath(); c.moveTo(o + 90, 6); c.quadraticCurveTo(o - 6, -210, lerp(o, 0, 0.35) - 60, -400); c.stroke(); } }
    c.restore();
    KN.forEach(([a, b], i) => { if (cut[i]) { c.fillStyle = 'rgba(255,240,200,.9)'; c.beginPath(); c.arc(a, b, 17, 0, TAU); c.fill(); c.lineWidth = 5; c.strokeStyle = '#d9a566'; for (const q of [0.4, 2, 3.6, 5.2]) { c.beginPath(); c.moveTo(a + Math.cos(q) * 15, b + Math.sin(q) * 15); c.lineTo(a + Math.cos(q) * 30, b + Math.sin(q) * 30); c.stroke(); } } else { c.beginPath(); c.arc(a, b, 19, 0, TAU); c.fillStyle = '#e8b878'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7a4c24'; c.stroke(); c.beginPath(); c.moveTo(a - 9, b - 7); c.lineTo(a + 9, b + 7); c.moveTo(a + 9, b - 7); c.lineTo(a - 9, b + 7); c.stroke(); } }); c.restore();
  }
  const draw = (c, st, t, ...ks) => ks.forEach((k) => st.A[k].draw(c, t));
  const tail = (c, t) => { c.lineCap = 'round'; const w = Math.sin(t * 4) * 16; for (const [k, l] of [[13, '#79718f'], [7, '#ffb9cc']]) { c.lineWidth = k; c.strokeStyle = l; c.beginPath(); c.moveTo(50, 250); c.bezierCurveTo(130, 270, 120, 190 + w, 178, 196 + w); c.stroke(); } };

  Story.make({
    id: 'lion', name: 'الأسد والفأر', title: 'الأسد والفأر', emoji: '🦁', colors: ['#ffe9a8', '#f7b23c', '#b9731a'], bg: '#ffe7ad', rank: 3, back: savanna,
    cast(st) { st.A = { lion: new Toy('lion', 0.94, { voice: 0.74 }), mouse: new Toy('mouse', 0.34, { voice: 1.42, wear: { body: { under: tail } } }) }; },
    cover: { set(st) { const { lion, mouse } = st.A; lion.x = st.X(-50); mouse.x = st.X(175); mouse.rest = 'wave'; }, draw(c, st, t) { draw(c, st, t, 'lion', 'mouse'); } },
    pages: [
      { // the mouse plays on the sleeping lion
        say: 'كان الأسد الكبير نائماً تحت الشجرة. جاء فأر صغير يلعب فوقه! المس الفأر!', ask: 'المس الفأر!', wait: 2200,
        set(st) { const { lion, mouse } = st.A; lion.x = st.X(-30); lion.y = -10; lion.sit = 1; lion.rest = 'sleep'; mouse.x = st.X(215); mouse.y = 26; mouse.rest = ''; mouse.lookX = -0.8; },
        hot(st) { const { mouse } = st.A, at = [[118, -92], [66, -210], [-30, -452]]; return [{ get x() { return mouse.x; }, get y() { return mouse.y - 95; }, r: 92, times: 3, quiet: 1, on(_, h, n) { const [x, y] = at[n - 1]; squeak(); Sound.tone({ freq: 420 + n * 120, slide: 700 + n * 140, dur: 0.2, vol: 0.12 }); mouse.y = y; mouse.noShade = 1; st.walk(mouse, st.X(-30) + (x + 30), 0.35, () => mouse.act('laugh', 1)); st.tell(null, ['على ذيل الأسد!', 'على بطن الأسد!', 'على رأس الأسد!'][n - 1]); } }]; },
        draw(c, st, t) { acacia(c, st.X(-215), -14, 520); draw(c, st, t, 'lion', 'mouse'); zzz(c, st.X(-30) + 130, -330, t, 1.2); },
      },
      { // the lion wakes up
        say: 'استيقظ الأسد، وأمسك الفأر! المس الأسد لتسمع صوته!', ask: 'المس الأسد!', wait: 3600,
        set(st) { const { lion, mouse } = st.A; lion.x = st.X(-90); lion.y = 0; lion.sit = 0; lion.rest = ''; lion.lookX = 0.8; lion.act('wow', 2); mouse.x = st.X(-90) + 176; mouse.y = -170; mouse.noShade = 1; mouse.rest = 'sad'; mouse.lookX = -0.8; },
        hot: (st) => [{ x: st.X(-90), y: -310, r: 118, quiet: 1, on() { const { lion, mouse } = st.A; roar(); lion.act('wow', 1.8); lion.v = 300; st.after(() => { mouse.act('wow', 3); st.tell(mouse, 'أرجوكَ، اتركني! وسأساعدكَ يوماً ما!'); }, 1700); } }],
        draw(c, st, t) { const { lion, mouse } = st.A; draw(c, st, t, 'lion', 'mouse'); G.paw(c, mouse.x - 26, mouse.y - 18, lion); },
      },
      { // he lets him go
        say: 'ضحك الأسد، وقال: أنتَ صغير جداً! كيف تساعدني؟ لكنه كان طيباً. المس يده ليترك الفأر!', ask: 'المس يد الأسد!', wait: 3000,
        set(st) { const { lion, mouse } = st.A; lion.x = st.X(-90); lion.y = 0; lion.rest = 'laugh'; mouse.x = st.X(-90) + 176; mouse.y = -170; mouse.noShade = 1; mouse.rest = 'sad'; st.v.held = 1; },
        hot: (st) => [{ x: st.X(-90) + 160, y: -190, r: 96, on() { const { lion, mouse } = st.A; st.v.held = 0; lion.rest = ''; mouse.rest = ''; mouse.noShade = 0; mouse.v = 380; st.v.drop = 1; squeak(); st.tell(mouse, 'شكراً أيها الأسد الطيب!'); st.after(() => { mouse.act('wave', 1.4); st.after(() => st.walk(mouse, st.X(420), 1.4), 1500); }, 700); } }],
        tick(dt, st) { const { mouse } = st.A; if (st.v.drop) mouse.y = Math.min(10, mouse.y + dt * 460); },
        draw(c, st, t) { const { lion, mouse } = st.A; draw(c, st, t, 'lion', 'mouse'); if (st.v.held) G.paw(c, mouse.x - 26, mouse.y - 18, lion); },
      },
      { // the net
        say: 'وبعد أيام وقع الأسد في شبكة الصياد! زأر الأسد، فسمعه الفأر. المس الفأر ليأتي بسرعة!', ask: 'المس الفأر!', wait: 2600,
        set(st) { const { lion, mouse } = st.A; lion.x = st.X(-60); lion.y = 0; lion.sit = 1; lion.rest = 'sad'; mouse.x = st.X(225); mouse.y = -40; mouse.rest = ''; mouse.noShade = 0; mouse.lookX = -0.9; mouse.act('wow', 3); st.v.cut = []; st.after(roar, 900); },
        hot: (st) => [{ x: st.X(225), y: -130, r: 90, quiet: 1, on() { const { mouse } = st.A; squeak(); st.tell(mouse, 'أنا قادم يا صديقي!'); mouse.y = 26; st.walk(mouse, st.X(-60) + 176, 1.4, () => mouse.act('cheer', 1.2)); } }],
        draw(c, st, t) { acacia(c, st.X(215), -30, 420); draw(c, st, t, 'lion'); net(c, st.A.lion.x, st.v.cut, 0); draw(c, st, t, 'mouse'); },
      },
      { // five knots
        say: 'قال الفأر: سأقطع الحبال بأسناني! المس العُقَد، وعدّ معي!', ask: 'المس العُقَد!', wait: 3000,
        set(st) { const { lion, mouse } = st.A; lion.x = 0; lion.y = 0; lion.sit = 1; lion.rest = 'sad'; mouse.x = 176; mouse.y = 26; mouse.rest = ''; mouse.lookX = -0.7; st.v.cut = []; st.v.f = 0; st.v.n = 0; },
        hot: (st) => KN.map(([x, y], i) => ({ x, y, r: 56, quiet: 1, on() { const { lion, mouse } = st.A; st.v.cut[i] = 1; const n = ++st.v.n; mouse.noShade = 1; mouse.x = x + 34; mouse.y = y + 40; mouse.act('eat', 0.9); for (const d of [0, 0.14, 0.28]) Sound.noise({ dur: 0.05, vol: 0.3, freq: 2600, q: 1.6, delay: d }); G.chime([60, 64, 67, 72, 76][n - 1], 0.14, 0.2); st.tell(null, App.NUMS[n]); if (n === 5) st.then(() => { st.v.go = 1; Sound.win(); FX.confetti(70); lion.sit = 0; lion.rest = 'cheer'; mouse.x = 176; mouse.y = 26; mouse.noShade = 0; mouse.rest = 'cheer'; st.tell(null, 'صار الأسد حراً!'); }, 400, 2000); } })),
        tick(dt, st) { if (st.v.go) st.v.f = Math.min(1, st.v.f + dt * 1.6); },
        draw(c, st, t) { draw(c, st, t, 'lion'); if (st.v.f < 1) net(c, 0, st.v.cut, st.v.f); draw(c, st, t, 'mouse'); },
      },
      { // friends
        say: 'قال الأسد: شكراً يا صديقي الصغير! الصغير يساعد الكبير أيضاً. المس الأسد ليعانق الفأر!', ask: 'المس الأسد!', wait: 2600, rest: 2400,
        set(st) { const { lion, mouse } = st.A; lion.x = st.X(-70); lion.y = 0; lion.sit = 0; lion.rest = ''; lion.lookX = 0.7; mouse.x = st.X(160); mouse.y = 14; mouse.rest = ''; mouse.lookX = -0.7; },
        hot: (st) => [{ x: st.X(-70), y: -300, r: 118, on() { const { lion, mouse } = st.A; lion.rest = 'hug'; mouse.rest = 'laugh'; mouse.noShade = 1; mouse.y = -132; st.walk(mouse, st.X(-70), 0.6); Sound.good(); for (let i = 0; i < 12; i++) { const [x, y] = st.px(st.X(-70) + (i - 6) * 22, -330 - (i % 3) * 30); st.puffs.add({ kind: 'heart', x, y, vx: (i - 6) * 9, vy: -70 - (i % 4) * 14, r: (12 + (i % 3) * 5) * st.S.k, col: ['#ff5f8f', '#ffb02e', '#ff8fbe'][i % 3], al: 1, life: 2 }); } st.tell(lion, 'أنتَ أفضل صديق!'); } }],
        end(st) { st.tell(null, 'وعاش الأسد والفأر صديقين.'); },
        draw(c, st, t) { acacia(c, st.X(-225), -14, 470); draw(c, st, t, 'lion', 'mouse'); },
      },
    ],
  });
})();
