/* 93 — ليلى والذئب: a gentle telling. The wolf only wants the cake; he learns to ask politely, and Layla no longer walks through the forest alone. */
(() => {
  const { Sound, FX, Doll, Girls: G, Story } = App;
  const { TAU, clamp, lerp, css, light, dark, flower, bow } = Doll.util, { lg, rr } = G, { Toy, person, room, forest, tree, bed } = Story;

  // ---------- clothes; 0,0 = the middle of a doll's head (radius 100) ----------
  const RED = '#e8344e';
  function hoodBack(c) { c.beginPath(); c.moveTo(-58, 84); c.bezierCurveTo(-120, 150, -138, 250, -132, 318); for (let i = 0; i < 6; i++) { const x = -132 + i * 44; c.quadraticCurveTo(x + 22, 346, x + 44, i === 5 ? 318 : 322); } c.bezierCurveTo(138, 250, 120, 150, 58, 84); c.closePath(); c.fillStyle = lg(c, 0, 80, 0, 330, RED, '#b81d3b'); c.fill(); c.lineWidth = 4; c.strokeStyle = '#7d1029'; c.lineJoin = 'round'; c.stroke(); }
  function hoodFront(c) { c.beginPath(); c.moveTo(0, -150); c.bezierCurveTo(-96, -148, -140, -70, -128, 14); c.bezierCurveTo(-122, 66, -84, 104, -34, 112); c.lineTo(34, 112); c.bezierCurveTo(84, 104, 122, 66, 128, 14); c.bezierCurveTo(140, -70, 96, -148, 0, -150); c.closePath(); c.moveTo(0, -84); c.bezierCurveTo(62, -84, 96, -40, 94, 12); c.bezierCurveTo(90, 62, 50, 94, 0, 94); c.bezierCurveTo(-50, 94, -90, 62, -94, 12); c.bezierCurveTo(-96, -40, -62, -84, 0, -84); c.closePath(); c.fillStyle = lg(c, 0, -150, 0, 112, '#ff5f73', RED, '#c4223f'); c.fill('evenodd'); c.lineWidth = 4.5; c.lineJoin = 'round'; c.strokeStyle = '#7d1029'; c.stroke(); c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.arc(-14, -8, 116, 3.5, 4.4); c.stroke(); bow(c, 0, 110, 22, '#fff'); }
  function cap(c, k = 1) { c.save(); c.scale(k, k); c.lineWidth = 5; c.strokeStyle = '#8a6fc0'; c.lineJoin = 'round'; c.fillStyle = lg(c, 0, -150, 0, -50, '#f3ecff', '#cdbcf5'); c.beginPath(); c.moveTo(-104, -46); c.bezierCurveTo(-116, -168, 116, -168, 104, -46); c.quadraticCurveTo(0, -84, -104, -46); c.closePath(); c.fill(); c.stroke(); c.beginPath(); for (let i = 0; i < 8; i++) { const x = -98 + i * 28, y = -52 - Math.sin(((i + 0.5) / 8) * Math.PI) * 18; c.moveTo(x + 17, y); c.arc(x, y, 17, 0, TAU); } c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3.5; c.stroke(); bow(c, 0, -80, 17, '#ff7fae'); c.restore(); }
  function specs(c, x, y, r) { c.lineWidth = 6; c.strokeStyle = '#c98a10'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * x, y, r, 0, TAU); c.fillStyle = 'rgba(210,240,255,.3)'; c.fill(); c.stroke(); } c.beginPath(); c.moveTo(-x + r, y); c.quadraticCurveTo(0, y - 9, x - r, y); c.stroke(); }

  // ---------- things ----------
  function basket(c, x, y, s, cakes = 0, flowers = 0) {
    c.save(); c.translate(x, y); c.scale(s, s); c.lineCap = 'round'; for (const [w, k] of [[15, '#7a4c24'], [8, '#d9a05c']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(-66, -62); c.bezierCurveTo(-60, -176, 60, -176, 66, -62); c.stroke(); }
    for (let i = 0; i < cakes; i++) c.drawImage(FX.emojiImg('🧁'), -62 + i * 36, -122 + (i % 2) * 8, 54, 54);
    for (let i = 0; i < flowers; i++) { const a = -58 + i * 29, h = -92 - (i % 2) * 18; c.lineWidth = 5; c.strokeStyle = '#4a9a45'; c.beginPath(); c.moveTo(a * 0.7, -56); c.lineTo(a, h); c.stroke(); flower(c, a, h, 17, COLS[i % 5], '#ffe27a'); }
    c.beginPath(); c.moveTo(-82, -68); c.lineTo(82, -68); c.lineTo(62, 0); c.quadraticCurveTo(0, 10, -62, 0); c.closePath(); c.fillStyle = lg(c, 0, -68, 0, 4, '#f0bd78', '#cd8b48'); c.fill(); c.save(); c.clip(); c.strokeStyle = 'rgba(130,75,30,.5)'; c.lineWidth = 4; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(i * 15, -70); c.lineTo(i * 12, 8); c.stroke(); } for (const v of [-46, -24]) { c.beginPath(); c.moveTo(-90, v); c.lineTo(90, v); c.stroke(); } c.restore();
    c.beginPath(); c.moveTo(-82, -68); c.lineTo(82, -68); c.lineTo(62, 0); c.quadraticCurveTo(0, 10, -62, 0); c.closePath(); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = '#7a4c24'; c.stroke(); rr(c, -89, -80, 178, 19, 9); c.fillStyle = '#e3a65f'; c.fill(); c.stroke(); c.restore();
  }
  const COLS = ['#ff6f9f', '#ffc93a', '#8f7bff', '#ff8a4d', '#5bb4ff'];
  function table(c, x, w, h) { c.fillStyle = 'rgba(60,30,10,.18)'; c.beginPath(); c.ellipse(x, 4, w * 0.5, 13, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { rr(c, x + s * w * 0.4 - 12, -h, 24, h, 8); c.fillStyle = '#a8703d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#6f4420'; c.stroke(); } rr(c, x - w / 2, -h - 22, w, 30, 12); c.fillStyle = lg(c, 0, -h - 22, 0, -h + 8, '#e2a869', '#bd7d42'); c.fill(); c.stroke(); }
  function cup(c, x, y, t) { c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineWidth = 5; for (const i of [-1, 1]) { const q = (t * 0.5 + i * 0.25 + 1) % 1; c.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI) * 0.9})`; c.beginPath(); c.moveTo(i * 9, -50 - q * 26); c.quadraticCurveTo(i * 9 + 8, -60 - q * 26, i * 9, -72 - q * 26); c.stroke(); } c.lineWidth = 6; c.strokeStyle = '#c04a78'; c.beginPath(); c.arc(30, -22, 12, -1.4, 1.5); c.stroke(); c.beginPath(); c.moveTo(-28, -42); c.lineTo(28, -42); c.quadraticCurveTo(26, 0, 0, 0); c.quadraticCurveTo(-26, 0, -28, -42); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4.5; c.stroke(); flower(c, 0, -22, 9, '#ff8fbe', '#ffe27a'); c.restore(); }
  const cottage = (c, S) => room(c, S, { a: '#fff0d6', b: '#ffdcb0' }), granny = (c, S) => room(c, S, { a: '#f3e4ff', b: '#e2cdf8', c: '#cf9f70', d: '#a87848', wx: 0.12 }), wood = (c, S) => forest(c, S), yard = (c, S) => forest(c, S, { open: 1 });
  const draw = (c, st, t, ...ks) => ks.forEach((k) => st.A[k].draw(c, t));
  // something flies in a bow from a to b
  const fly = (st, e, from, to, sec, done) => { st.v.fly = st.v.fly || []; st.v.fly.push({ e, from, to, sec, t: 0, done }); };
  const flies = (dt, st) => { const l = st.v.fly; if (!l) return; for (let i = l.length - 1; i >= 0; i--) { l[i].t += dt / l[i].sec; if (l[i].t >= 1) { const f = l.splice(i, 1)[0]; if (f.done) f.done(); } } };
  const paintFlies = (c, st) => (st.v.fly || []).forEach((f) => { const e = f.t, x = lerp(f.from[0], f.to[0], e), y = lerp(f.from[1], f.to[1], e) - Math.sin(e * Math.PI) * 120; c.save(); c.translate(x, y); c.rotate(Math.sin(e * 6) * 0.3); if (typeof f.e === 'function') f.e(c); else c.drawImage(FX.emojiImg(f.e), -36, -36, 72, 72); c.restore(); });
  const BIG = 80;

  Story.make({
    id: 'hood', name: 'ليلى والذئب', title: 'ليلى والذئب', emoji: '🐺', colors: ['#ffc9cf', '#ee5a6b', '#a8213a'], bg: '#d3f0c8', rank: 4, back: wood,
    cast(st) {
      const wolf = new Toy('wolf', 0.9, { voice: 0.84 });
      st.A = {
        layla: person({ skin: 'fair', eyes: '#5b3a26', hair: { color: '#4a2c22', fringe: 'bangs', style: 'braids' } }, { dress: { ...Doll.item('dress', 'dots'), a: '#ffffff', b: '#ffe1e6', top: '#ff8b9a' }, shoes: { type: 'flat', a: '#7a2a35' } }, 0.66, { voice: 1.16, hairLen: 0.55, paint: { under: hoodBack, over: hoodFront } }),
        mum: person({ skin: 'fair', eyes: '#5b3a26', hair: { color: '#5a3524', fringe: 'side', style: 'pony' } }, { dress: { ...Doll.item('dress', 'kaftan'), a: '#7fd6c0', b: '#3fae97' }, shoes: { type: 'flat', a: '#4b8f80' } }, 0.8, { voice: 1.06, hairLen: 0.6 }),
        gran: person({ skin: 'fair', eyes: '#6b6f8a', hair: { color: '#dcdde8', fringe: 'curtain', style: 'buns' } }, { dress: { ...Doll.item('dress', 'kaftan'), a: '#c8b2f2', b: '#8f74cf' }, shoes: { type: 'flat', a: '#6d56a8' } }, 0.74, { voice: 0.97, hairLen: 0.5, paint: { over(c) { cap(c, 1.08); specs(c, 37, 14, 27); } } }),
        wolf,
      };
      st.A.layla.d.tieCol = '#ff4d63'; st.wearWolf = (a, b) => { wolf.wear = { ...(a ? { hat: (c) => cap(c, 0.98) } : {}), ...(b ? { face: (c) => specs(c, 41, 4, 28) } : {}) }; };
      for (const k of ['mum', 'gran']) st.A[k].hide = 1; st.A.wolf.hide = 1;
    },
    cover: { back: wood, set(st) { const { layla, wolf } = st.A; layla.x = st.X(-90); wolf.hide = 0; wolf.x = st.X(128); wolf.y = -34; wolf.rest = 'wave'; }, draw(c, st, t) { tree(c, st.X(232), -48, 600, '#5cbf6c', '#43a55a'); draw(c, st, t, 'wolf', 'layla'); basket(c, st.X(-90) + 78, 0, 0.72, 3, 0); } },
    pages: [
      { // the basket
        back: cottage, say: 'أعدّت أم ليلى كعكاً لذيذاً للجدة. المس الكعكات الثلاث لتضعها في السلة!', ask: 'المس الكعكات!', wait: 1800,
        set(st) { const { layla, mum } = st.A; layla.hide = mum.hide = 0; st.A.wolf.hide = st.A.gran.hide = 1; layla.x = st.X(-205); mum.x = st.X(205); layla.y = mum.y = -10; st.v.in = 0; st.v.out = []; st.v.n = 0; },
        hot: (st) => [0, 1, 2].map((i) => { const x = st.X(-20 + i * 62); return { x, y: -196, r: 52, on() { st.v.out[i] = 1; const n = ++st.v.n; st.tell(null, App.NUMS[n]); G.chime([64, 67, 72][n - 1], 0.16, 0.1); fly(st, '🧁', [x, -196], [st.X(-105), -190], 0.5, () => { st.v.in++; Sound.pop(); }); if (n === 3) st.then(() => { st.A.mum.act('wave', 2.4); st.tell(st.A.mum, 'مع السلامة يا ليلى! سلّمي على جدتكِ!'); }, 500, 2500); } }; }),
        tick: flies,
        draw(c, st, t) { draw(c, st, t, 'layla', 'mum'); table(c, st.X(0), st.X(100) * 2 + 150, 150); basket(c, st.X(-105), -170, 0.86, st.v.in); for (let i = 0; i < 3; i++) if (!st.v.out[i]) { c.drawImage(FX.emojiImg('🧁'), st.X(-20 + i * 62) - 34, -236 + Math.sin(t * 2.4 + i) * 3, 68, 68); } paintFlies(c, st); },
      },
      { // five flowers
        say: 'مشت ليلى في الغابة، ورأت أزهاراً جميلة. اقطف خمس زهرات للجدة!', ask: 'المس الأزهار!', wait: 1500,
        set(st) { const { layla } = st.A; st.A.mum.hide = 1; layla.hide = 0; layla.y = -14; layla.x = st.X(-320); st.walk(layla, st.X(-20), 2.6); st.v.out = []; st.v.n = 0; st.v.in = 0; },
        hot: (st) => [[-215, -70], [-125, 34], [110, 30], [165, -92], [232, -14]].map(([a, y], i) => { const x = st.X(a); return { x, y: y - 14, r: 56, on() { st.v.out[i] = 1; const n = ++st.v.n; st.tell(null, App.NUMS[n]); G.chime([60, 62, 64, 67, 72][n - 1], 0.15, 0.1); fly(st, (c) => flower(c, 0, 0, 24, COLS[i], '#ffe27a'), [x, y - 14], [st.A.layla.x + 78, -90], 0.5, () => { st.v.in++; }); if (n === 5) st.A.layla.act('cheer', 1.8); } }; }),
        tick: flies,
        draw(c, st, t) { draw(c, st, t, 'layla'); basket(c, st.A.layla.x + 82, 0, 0.72, 3, st.v.in); [[-215, -70], [-125, 34], [110, 30], [165, -92], [232, -14]].forEach(([a, y], i) => { if (st.v.out[i]) return; const x = st.X(a), w = Math.sin(t * 2 + i) * 4; c.lineWidth = 6; c.lineCap = 'round'; c.strokeStyle = '#3f9f55'; c.beginPath(); c.moveTo(x, y + 26); c.quadraticCurveTo(x - 4, y, x + w, y - 14); c.stroke(); flower(c, x + w, y - 16, 25, COLS[i], '#ffe27a'); }); paintFlies(c, st); },
      },
      { // who is behind the tree?
        say: 'ششش! مَن يختبئ خلف الشجرة؟ المس الشجرة!', ask: 'المس الشجرة!', wait: 9000,
        set(st) { const { layla, wolf } = st.A; layla.hide = 0; layla.x = st.X(-150); layla.y = -8; layla.d.look(9999, 0); wolf.hide = 0; wolf.x = st.X(152); wolf.y = -30; wolf.rest = ''; st.wearWolf(0, 0); st.v.p = 0; },
        hot: (st) => [{ x: st.X(150), y: -230, r: 130, on() { const { layla, wolf } = st.A; st.v.p = 1; st.walk(wolf, st.X(70), 0.5); layla.act('wow', 1.6); Sound.tone({ freq: 300, slide: 620, dur: 0.25, vol: 0.14 }); st.tell(wolf, 'مرحباً يا ليلى! إلى أين؟'); st.then(() => { layla.act('show', 2.4); st.tell(layla, 'إلى بيت جدتي! معي كعك لذيذ!'); st.then(() => { wolf.act('laugh', 2.4); st.tell(wolf, 'يمّ! أنا أحب الكعك!'); }, 500, 4000); }, 600, 4000); } }],
        draw(c, st, t) { const big = () => tree(c, st.X(188), 0, 590, '#5cbf6c', '#43a55a'); if (st.v.p) big(); draw(c, st, t, 'wolf'); if (!st.v.p) big(); draw(c, st, t, 'layla'); basket(c, st.A.layla.x + 80, 6, 0.72, 3, 5); },
      },
      { // the wolf dresses up
        back: granny, say: 'ركض الذئب إلى بيت الجدة، والجدة في الحديقة! لبس ثيابها ليأخذ الكعك. المس القبعة، والنظارة، والسرير!', ask: 'المس القبعة والنظارة والسرير!', wait: 2600,
        set(st) { const { layla, wolf } = st.A; layla.hide = 1; wolf.hide = 0; wolf.x = st.X(-40); wolf.y = 0; wolf.rest = ''; st.v.a = st.v.b = 0; st.wearWolf(0, 0); st.v.bed = 0; },
        hot(st) { const { wolf } = st.A, v = st.v, on = (k) => { v[k] = 2; st.wearWolf(v.a === 2, v.b === 2); Sound.pop(); wolf.act('laugh', 1.2); }; return [
          { x: st.X(-205), y: -316, r: BIG, on() { v.a = 1; st.tell(null, 'لبس القبعة!'); fly(st, (c) => { c.scale(0.8, 0.8); c.translate(0, 100); cap(c, 1); }, [st.X(-205), -300], [wolf.x, -370], 0.45, () => on('a')); } },
          { x: st.X(-205), y: -166, r: BIG * 0.9, on() { v.b = 1; st.tell(null, 'ولبس النظارة!'); fly(st, (c) => specs(c, 36, 0, 25), [st.X(-205), -166], [wolf.x, -300], 0.45, () => on('b')); } },
          { x: st.X(160), y: -150, r: 118, if: () => v.a && v.b, on() { st.tell(null, 'ونام في سرير الجدة!'); wolf.v = 700; st.walk(wolf, st.X(160), 0.5, () => { v.bed = 1; wolf.y = 58; wolf.noShade = 1; Sound.tone({ freq: 160, slide: 110, dur: 0.2, vol: 0.25 }); wolf.act('laugh', 2); }); } }]; },
        tick: flies,
        draw(c, st, t) {
          const v = st.v, x = st.X(160), sx = st.X(-205); for (const y of [-262, -118]) { rr(c, sx - 78, y, 156, 16, 6); c.fillStyle = '#b9824c'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#7a4c24'; c.stroke(); }
          if (!v.a) { c.save(); c.translate(sx, -222); c.scale(0.8, 0.8); cap(c, 1); c.restore(); } if (!v.b) { c.save(); c.translate(sx, -150); specs(c, 36, 0, 25); c.restore(); }
          bed.back(c, x, 236, 300, '#a98be0'); if (v.bed) { c.save(); c.beginPath(); c.rect(-3000, -3000, 6000, 2986); c.clip(); draw(c, st, t, 'wolf'); c.restore(); } bed.front(c, x, 236, 300, '#c3a9f0', t); if (!v.bed) draw(c, st, t, 'wolf'); paintFlies(c, st);
        },
      },
      { // what big ears you have
        back: granny, say: 'دخلت ليلى، وقالت: ما أكبر أذنيكِ يا جدتي! المس أُذُنَي الذئب، ثم عينيه، ثم فمه!', ask: 'المس الذئب!', wait: 3600,
        set(st) { const { layla, wolf } = st.A; layla.hide = 0; layla.x = st.X(-150); layla.y = 0; layla.d.look(9999, 0); wolf.hide = 0; wolf.x = st.X(120); wolf.y = 58; wolf.noShade = 1; wolf.rest = ''; wolf.lookX = -0.8; st.wearWolf(1, 1); st.v.bed = 1; },
        hot(st) { const { layla, wolf } = st.A, d = {}, x = st.X(120), y = 58 - 338 * 0.9, two = (a, b) => { layla.act('wow', 1.6); st.tell(layla, a); st.then(() => { wolf.act('wow', 1.4); st.tell(wolf, b); }, 400, 3500); }; return [
          { x: x + 78, y: y - 92, r: 62, on() { d.a = 1; wolf.act('wow', 1.4); st.tell(wolf, 'حتى أسمعكِ جيداً!'); } },
          { x, y: y + 2, r: 62, if: () => d.a, on() { d.b = 1; two('وما أكبر عينيكِ!', 'حتى أراكِ جيداً!'); } },
          { x, y: y + 48, r: 66, if: () => d.b, on() { two('وما أكبر فمكِ!', 'حتى آكل الكعك!'); st.then(() => { st.v.bed = 0; wolf.y = 0; wolf.noShade = 0; wolf.x = st.X(60); wolf.v = 760; st.wearWolf(0, 0); fly(st, (c) => { c.translate(0, 100); cap(c, 1); }, [st.X(60), -330], [st.X(230), -40], 0.9); Sound.whoosh(); Sound.tone({ freq: 260, slide: 720, dur: 0.3, vol: 0.18 }); layla.act('wow', 3); st.then(() => st.tell(layla, 'أنتَ لستَ جدتي! أنتَ الذئب!'), 700, 3000); }, 2600, 6500); } }]; },
        tick: flies,
        draw(c, st, t) { const x = st.X(120); bed.back(c, x, 236, 300, '#a98be0'); if (st.v.bed) { c.save(); c.beginPath(); c.rect(-3000, -3000, 6000, 2986); c.clip(); draw(c, st, t, 'wolf'); c.restore(); } bed.front(c, x, 236, 300, '#c3a9f0', t); if (!st.v.bed) draw(c, st, t, 'wolf'); draw(c, st, t, 'layla'); basket(c, st.A.layla.x + 80, 14, 0.72, 3, 5); paintFlies(c, st); },
      },
      { // the grandmother comes home
        back: granny, say: 'عادت الجدة، وقالت: يا ذئب، الكعك نطلبه بأدب! خجل الذئب، وقال: أنا آسف، أنا جائع. المس السلة لتعطيه كعكة!', ask: 'المس السلة!', wait: 3200,
        set(st) { const { layla, wolf, gran } = st.A; layla.hide = gran.hide = wolf.hide = 0; gran.x = st.X(-205); layla.x = st.X(-70); gran.y = -20; layla.y = 6; wolf.x = st.X(175); wolf.y = 0; wolf.noShade = 0; wolf.rest = 'sad'; wolf.lookX = -0.6; st.wearWolf(0, 0); st.v.n = 3; },
        hot: (st) => [{ x: st.X(-70) + 90, y: -30, r: 88, on() { const { wolf } = st.A; st.v.n = 2; fly(st, '🧁', [st.X(-70) + 90, -70], [wolf.x, -260], 0.6, () => { wolf.rest = 'eat'; for (const d of [0, 0.2, 0.4]) Sound.noise({ dur: 0.07, vol: 0.2, freq: 1700, q: 1.4, delay: d }); st.after(() => { wolf.rest = 'laugh'; st.tell(wolf, 'شكراً! ما ألذّ هذا الكعك!'); }, 900); }); } }],
        tick: flies,
        draw(c, st, t) { draw(c, st, t, 'gran', 'wolf', 'layla'); basket(c, st.A.layla.x + 90, 16, 0.76, st.v.n, 5); paintFlies(c, st); },
      },
      { // tea for all
        back: yard, say: 'شربوا الشاي معاً، وصار الذئب صديقاً مؤدباً. المس الأصدقاء!', ask: 'المس الأصدقاء!', wait: 1600, rest: 2600,
        set(st) { const { layla, wolf, gran } = st.A; layla.hide = gran.hide = wolf.hide = 0; gran.x = st.X(-190); layla.x = st.X(0); wolf.x = st.X(185); gran.y = -24; layla.y = -58; wolf.y = -20; wolf.rest = ''; wolf.lookX = -0.5; st.wearWolf(0, 0); },
        hot: (st) => [['gran', 'أهلاً بكم في حديقتي!'], ['layla', 'ما أجمل هذا اليوم!'], ['wolf', 'من فضلكم، كعكة أخرى!']].map(([k, line]) => { const a = st.A[k], y = k === 'wolf' ? -20 - 338 * 0.9 : a.y - 410 * a.f; return { x: a.x, y, r: 84, on() { a.act('eat', 3); for (let i = 0; i < 5; i++) { const [px, py] = st.px(a.x + (i - 2) * 24, y - 70); st.puffs.add({ kind: 'heart', x: px, y: py, vx: (i - 2) * 16, vy: -64, r: 14 * st.S.k, col: '#ff5f8f', al: 1, life: 1.6 }); } st.tell(a, line); } }; }),
        end(st) { for (const k of ['gran', 'layla', 'wolf']) st.A[k].act('wave', 5); st.tell(null, 'ومنذ ذلك اليوم تمشي ليلى في الغابة مع أمها، لا وحدها.'); },
        draw(c, st, t) { draw(c, st, t, 'gran', 'wolf', 'layla'); table(c, 0, st.X(190) * 2 + 130, 128); cup(c, st.X(-190), -150, t); cup(c, st.X(0) + 62, -150, t); cup(c, st.X(178), -150, t); basket(c, st.X(-95), -150, 0.6, 2, 5); c.drawImage(FX.emojiImg('🫖'), st.X(95) - 44, -232, 88, 88); },
      },
    ],
  });
})();
