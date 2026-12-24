/* 92 — ذات الشعر الذهبي والدببة الثلاثة: big, middle and small bowls, chairs and beds. She says sorry, mends the chair, and they become friends. */
(() => {
  const { Sound, FX, Doll, Girls: G, Story } = App;
  const { TAU, clamp, lerp, css, light, dark, heart, star, bow, flower } = Doll.util, { lg, rr } = G, { Toy, person, room, forest, bed, zzz } = Story;
  const BLUE = '#5b9df0', PINK = '#ff8fbe', GREEN = '#6fcf7c';

  // ---------- things of the house; y = 0 is the ground ----------
  function bowl(c, x, y, s, col, full, t, how) { // how: 'hot' steams, 'cold' has snowflakes
    c.save(); c.translate(x, y); c.scale(s, s); c.lineJoin = 'round';
    if (how === 'hot') { c.lineCap = 'round'; c.lineWidth = 8; for (let i = -1; i <= 1; i++) { const q = (t * 0.6 + i * 0.3 + 1) % 1; c.strokeStyle = `rgba(255,255,255,${Math.sin(q * Math.PI) * 0.9})`; c.beginPath(); c.moveTo(i * 26, -58 - q * 46); c.bezierCurveTo(i * 26 - 14, -72 - q * 46, i * 26 + 14, -86 - q * 46, i * 26, -100 - q * 46); c.stroke(); } }
    if (how === 'cold') { c.textAlign = 'center'; c.font = '34px sans-serif'; for (let i = -1; i <= 1; i++) { c.globalAlpha = 0.6 + 0.4 * Math.sin(t * 2 + i); c.drawImage(FX.emojiImg('❄️'), i * 34 - 15, -104 - Math.sin(t * 1.6 + i * 2) * 8, 30, 30); } c.globalAlpha = 1; }
    c.beginPath(); c.moveTo(-62, -48); c.bezierCurveTo(-58, 2, -30, 4, 0, 4); c.bezierCurveTo(30, 4, 58, 2, 62, -48); c.closePath(); c.fillStyle = lg(c, -60, 0, 60, 0, css(light(col, 0.35)), col, css(dark(col, 0.12))); c.fill(); c.lineWidth = 6; c.strokeStyle = css(dark(col, 0.45)); c.stroke();
    c.beginPath(); c.ellipse(0, -48, 62, 15, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.stroke(); if (full) { c.beginPath(); c.ellipse(0, -47, 49, 10, 0, 0, TAU); c.fillStyle = '#ffb347'; c.fill(); c.fillStyle = '#7ac74f'; for (const [a, b] of [[-20, -49], [8, -45], [26, -49]]) { c.beginPath(); c.arc(a, b, 4, 0, TAU); c.fill(); } }
    heart(c, 0, -20, 11); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); c.restore();
  }
  function table(c, w, h = 138) { c.fillStyle = 'rgba(60,30,10,.18)'; c.beginPath(); c.ellipse(0, 4, w * 0.5, 14, 0, 0, TAU); c.fill(); for (const s of [-1, 1]) { rr(c, s * w * 0.42 - 13, -h, 26, h, 8); c.fillStyle = '#a8703d'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#6f4420'; c.stroke(); } c.beginPath(); c.moveTo(-w / 2, -h - 12); c.lineTo(w / 2, -h - 12); c.lineTo(w / 2 - 4, -h * 0.5); for (let i = 0; i < 9; i++) { const a = w / 2 - 4 - (i * (w - 8)) / 9, b = a - (w - 8) / 9; c.quadraticCurveTo((a + b) / 2, -h * 0.5 + 26, b, -h * 0.5); } c.closePath(); c.fillStyle = lg(c, 0, -h, 0, -h * 0.4, '#fff', '#ffe3ea'); c.fill(); c.lineWidth = 5; c.strokeStyle = '#d98ba3'; c.lineJoin = 'round'; c.stroke(); c.save(); c.clip(); c.fillStyle = 'rgba(255,120,150,.35)'; for (let i = -9; i <= 9; i++) c.fillRect(i * w * 0.056 - 7, -h - 12, 14, h); c.restore(); rr(c, -w / 2 - 6, -h - 22, w + 12, 20, 9); c.fillStyle = '#fff6f8'; c.fill(); c.stroke(); }
  // an armchair seen from the front: its back, and (after who sits in it) the seat that hides the legs
  const chair = {
    back(c, x, w, h, col) { c.fillStyle = 'rgba(60,30,10,.18)'; c.beginPath(); c.ellipse(x, 3, w * 0.62, 13, 0, 0, TAU); c.fill(); rr(c, x - w * 0.44, -h, w * 0.88, h * 0.9, w * 0.2); c.fillStyle = lg(c, 0, -h, 0, 0, css(light(col, 0.3)), col); c.fill(); c.lineWidth = 6; c.strokeStyle = css(dark(col, 0.45)); c.stroke(); c.fillStyle = css(dark(col, 0.2)); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * w * 0.18, -h * 0.76, w * 0.035, 0, TAU); c.fill(); } },
    front(c, x, w, h, col) { const y = -h * 0.42; rr(c, x - w * 0.4, y, w * 0.8, h * 0.34, w * 0.07); c.fillStyle = lg(c, 0, y, 0, 0, css(light(col, 0.15)), css(dark(col, 0.08))); c.fill(); c.lineWidth = 6; c.strokeStyle = css(dark(col, 0.45)); c.stroke(); rr(c, x - w * 0.37, y - h * 0.05, w * 0.74, h * 0.13, w * 0.06); c.fillStyle = css(light(col, 0.42)); c.fill(); c.stroke(); for (const s of [-1, 1]) { rr(c, x + s * w * 0.46 - w * 0.1, y - h * 0.14, w * 0.2, h * 0.5, w * 0.09); c.fillStyle = css(light(col, 0.12)); c.fill(); c.stroke(); } c.fillStyle = '#8a5a30'; for (const s of [-1, 1]) { rr(c, x + s * w * 0.36 - 8, -h * 0.07, 16, h * 0.07, 4); c.fill(); } },
    // broken into pieces that lie on the floor; k = how much of it has been mended (0…1)
    pieces(c, x, w, h, col, k) { const P = [[-0.7, -0.02, -1.4, 0, -0.62, 0.86, 0.55], [0.75, 0, 0.9, 0, -0.26, 0.84, 0.3], [0.05, -0.02, 0.35, -0.46, -0.3, 0.2, 0.46], [-0.2, 0, -0.5, 0.46, -0.3, 0.2, 0.46]]; P.forEach(([px, py, pa, qx, qy, pw, ph], i) => { const e = clamp(k * 4 - i, 0, 1), u = e * e * (3 - 2 * e); c.save(); c.translate(x + lerp(px, qx, u) * w, lerp(-ph * h * 0.24 + py, qy * h, u)); c.rotate(lerp(pa, 0, u)); rr(c, (-pw * w) / 2, (-ph * h) / 2, pw * w, ph * h, w * 0.1); c.fillStyle = lg(c, 0, -h * 0.3, 0, h * 0.3, css(light(col, 0.3)), col); c.fill(); c.lineWidth = 6; c.strokeStyle = css(dark(col, 0.45)); c.stroke(); c.restore(); }); },
  };
  function door(c, x, k) { // k: 0 shut … 1 open
    const w = 150, h = 330; rr(c, x - w / 2 - 14, -h - 14, w + 28, h + 14, 14); c.fillStyle = '#8a5a30'; c.fill(); c.save(); rr(c, x - w / 2, -h, w, h, 8); c.clip(); c.fillStyle = lg(c, 0, -h, 0, 0, '#a7e6ff', '#e8fbff'); c.fillRect(x - w / 2, -h, w, h); c.fillStyle = '#8fd685'; c.beginPath(); c.ellipse(x, 0, w, 96, 0, 0, TAU); c.fill(); Story.tree(c, x + 22, -60, 190); c.restore();
    c.save(); c.translate(x + w / 2, 0); c.transform(Math.max(0.06, 1 - k * 0.94), k * 0.12, 0, 1, 0, 0); rr(c, -w, -h, w, h, 8); c.fillStyle = lg(c, -w, 0, 0, 0, '#d98f4e', '#c2763a'); c.fill(); c.lineWidth = 6; c.strokeStyle = '#7a4a22'; c.stroke(); for (const y of [-h * 0.88, -h * 0.44]) { rr(c, -w * 0.82, y, w * 0.64, h * 0.34, 10); c.strokeStyle = '#a3602c'; c.stroke(); } c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(-w * 0.86, -h * 0.47, 9, 0, TAU); c.fill(); c.lineWidth = 3; c.strokeStyle = '#a87408'; c.stroke(); c.restore();
  }
  const hammer = (c, x, y, a, s = 1) => { c.save(); c.translate(x, y); c.scale(s, s); c.rotate(a); rr(c, -7, -10, 14, 92, 6); c.fillStyle = '#c98b52'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#6f4420'; c.stroke(); rr(c, -38, -36, 76, 32, 8); c.fillStyle = lg(c, 0, -36, 0, 0, '#dfe5f2', '#97a2bb'); c.fill(); c.strokeStyle = '#4d566e'; c.stroke(); c.restore(); };
  const hatOf = (c) => { c.save(); c.translate(0, -82); c.lineWidth = 5; c.strokeStyle = '#3a2a5a'; c.fillStyle = '#5c4a8c'; c.beginPath(); c.ellipse(0, 6, 78, 17, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-50, 2); c.bezierCurveTo(-52, -62, 52, -62, 50, 2); c.quadraticCurveTo(0, 14, -50, 2); c.closePath(); c.fillStyle = '#7460ad'; c.fill(); c.stroke(); c.fillStyle = '#ffcf4a'; c.fillRect(-49, -12, 98, 11); c.restore(); };
  const tie = (c) => { bow(c, 0, 98, 24, BLUE); }, scarf = (c) => { c.save(); c.lineWidth = 5; c.strokeStyle = '#b4407c'; c.fillStyle = PINK; c.beginPath(); c.ellipse(0, 96, 62, 17, 0, 0, TAU); c.fill(); c.stroke(); flower(c, 40, 100, 17, '#fff', '#ffd23f'); c.restore(); }, bib = (c) => { c.beginPath(); c.moveTo(-36, 92); c.quadraticCurveTo(-40, 160, 0, 164); c.quadraticCurveTo(40, 160, 36, 92); c.closePath(); c.fillStyle = '#eafff0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#3f9f55'; c.stroke(); star(c, 0, 130, 15, 0.5); c.fillStyle = '#ffcf3a'; c.fill(); };

  const home = (c, S) => room(c, S), bedroom = (c, S) => room(c, S, { a: '#dfe6ff', b: '#c8d2fb', c: '#caa27a', d: '#a87e58', wx: 0.5 });
  const draw = (c, st, t, ...ks) => ks.forEach((k) => st.A[k].draw(c, t));
  const say3 = (st, h) => st.tell(st.A[h.k], h.line);

  Story.make({
    id: 'bears', name: 'الدببة الثلاثة', title: 'ذات الشعر الذهبي والدببة الثلاثة', emoji: '🐻', colors: ['#ffe0b0', '#f2a65a', '#b9682a'], bg: '#ffe9c9', rank: 1, back: home,
    cast(st) {
      st.A = {
        papa: new Toy('bear', 0.98, { voice: 0.76, wear: { neck: tie, hat: hatOf } }), mama: new Toy('bear', 0.84, { voice: 1.08, top: 'flower', wear: { neck: scarf }, skin: { a: '#dda56c', l: '#8a5a2c', col: PINK } }), baby: new Toy('bear', 0.58, { voice: 1.36, wear: { neck: bib }, skin: { a: '#e6b884', l: '#94653a' } }),
        gold: person({ skin: 'fair', eyes: '#3f7fbf', hair: { color: '#f7c948', fringe: 'bangs', style: 'pigs' } }, { dress: { ...Doll.item('dress', 'dots'), a: '#ff9cb8', b: '#ff6f98', top: '#ff86a8' }, shoes: { type: 'flat', a: '#d8334f' } }, 0.68, { voice: 1.16, hairLen: 0.62 }),
      };
      st.A.gold.d.tieCol = '#ff4d79'; st.A.gold.hide = 1;
    },
    cover: { set(st) { const { papa, mama, baby } = st.A; papa.x = st.X(-170); mama.x = 0; baby.x = st.X(150); papa.y = mama.y = baby.y = 0; }, draw(c, st, t) { draw(c, st, t, 'papa', 'mama', 'baby'); } },
    pages: [
      { // who lives here
        say: 'في بيت صغير في الغابة عاشت ثلاثة دببة. المس الدببة لتسلّم عليك!', ask: 'المس الدببة!',
        set(st) { const { papa, mama, baby, gold } = st.A; papa.x = st.X(-175); mama.x = st.X(10); baby.x = st.X(180); papa.y = mama.y = baby.y = -26; for (const a of [papa, mama, baby]) a.hide = 0; baby.y = -96; gold.hide = 1; },
        hot: (st) => [['papa', 'أنا بابا دب!'], ['mama', 'أنا ماما دبة!'], ['baby', 'وأنا الدب الصغير!']].map(([k, line]) => ({ k, line, x: st.A[k].x, y: st.A[k].y - 338 * st.A[k].f, r: 96 * Math.max(0.75, st.A[k].f), on(st, h) { st.A[k].act('wave', 2.4); say3(st, h); } })),
        draw(c, st, t) { draw(c, st, t, 'papa', 'mama', 'baby'); table(c, st.X(175) * 2 + 190); bowl(c, st.X(-175), -158, 0.98, BLUE, 1, t, 'hot'); bowl(c, st.X(10), -158, 0.8, PINK, 1, t, 'hot'); bowl(c, st.X(165), -158, 0.62, GREEN, 1, t, 'hot'); },
      },
      { // out for a walk
        say: 'كان الحساء ساخناً جداً، فخرجت الدببة إلى الغابة حتى يبرد. المس الباب!', ask: 'المس الباب!', wait: 4300,
        set(st) { const { papa, mama, baby } = st.A; papa.x = st.X(-190); mama.x = st.X(-40); baby.x = st.X(75); papa.y = mama.y = baby.y = 0; st.v.d = 0; },
        hot: (st) => [{ x: st.X(186), y: -170, r: 92, on() { st.v.go = 1; Sound.tone({ freq: 240, slide: 340, dur: 0.4, vol: 0.1, type: 'triangle' }); const { papa, mama, baby } = st.A, x = st.X(186); st.tell(baby, 'هيا بنا نتمشى!'); [[baby, 300, 1], [mama, 1100, 1.5], [papa, 1900, 2]].forEach(([a, ms, s]) => st.after(() => st.walk(a, x, s, () => { a.hide = 1; }), ms)); } }],
        tick(dt, st) { st.v.d = lerp(st.v.d, st.v.go ? 1 : 0, Math.min(1, dt * 5)); },
        draw(c, st, t) { door(c, st.X(186), st.v.d); draw(c, st, t, 'papa', 'mama', 'baby'); },
      },
      { // three bowls
        say: 'ثم جاءت بنت اسمها ذهبية، ودخلت البيت، وكانت جائعة. أي حساء يعجبها؟', ask: 'المس الأطباق!',
        set(st) { const { papa, mama, baby, gold } = st.A; papa.hide = mama.hide = baby.hide = 1; gold.hide = 0; gold.cut = 0; gold.x = st.X(-60); gold.y = -40; st.v.left = 1; },
        hot(st) {
          const ds = st.v.done = {}, to = (x, k, line, sec = 2) => { const a = st.A.gold; st.walk(a, x, 0.6, () => { st.tell(a, line); a.act(k, sec); }); };
          return [{ x: st.X(-175), y: -185, r: 78, on() { ds.a = 1; to(st.X(-175), 'wow', 'آه! هذا الحساء ساخن جداً!'); } }, { x: 0, y: -182, r: 70, on() { ds.b = 1; to(0, 'sad', 'أوه! هذا الحساء بارد جداً!'); } }, { x: st.X(165), y: -178, r: 64, if: () => ds.a && ds.b, on() { to(st.X(165), 'eat', 'هذا الحساء لذيذ!', 3); st.after(() => { st.v.left = 0; st.sparks(st.X(165), -200, 12); }, 2300); } }];
        },
        wait: 3600, end(st) { st.tell(null, 'وأكلت ذهبية حساء الدب الصغير كله!'); st.A.gold.act('love', 3); },
        draw(c, st, t) { draw(c, st, t, 'gold'); table(c, st.X(175) * 2 + 190); bowl(c, st.X(-175), -158, 1, BLUE, 1, t, 'hot'); bowl(c, 0, -158, 0.82, PINK, 1, t, 'cold'); bowl(c, st.X(165), -158, 0.64, GREEN, st.v.left, t); },
      },
      { // three chairs
        say: 'تعبت ذهبية، وأرادت أن تجلس. أي كرسي يناسبها؟', ask: 'المس الكراسي!',
        set(st) { const g = st.A.gold; g.hide = 0; g.cut = 0; g.x = st.X(-95); g.y = 0; st.v.on = 0; },
        hot(st) {
          const ds = {}, a = st.A.gold, sit = (n, x, y, k, line) => { a.move = null; st.v.on = n; a.x = x; a.y = y; a.cut = -14; a.settle(); st.tell(a, line); a.act(k, 2.2); };
          return [{ x: st.X(-185), y: -200, r: 100, on() { ds.a = 1; sit(1, st.X(-185), -42, 'wow', 'هذا الكرسي كبير جداً!'); } }, { x: 0, y: -160, r: 84, on() { ds.b = 1; sit(2, 0, -2, 'sad', 'وهذا الكرسي قاسٍ جداً!'); } }, { x: st.X(172), y: -110, r: 74, if: () => ds.a && ds.b, on() { sit(3, st.X(172), 34, 'open', 'هذا الكرسي مناسب تماماً!'); st.then(() => { st.v.crash = 1; Sound.noise({ dur: 0.25, vol: 0.5, freq: 900, q: 0.6 }); Sound.tone({ freq: 200, slide: 90, dur: 0.25, vol: 0.3 }); st.sparks(st.X(172), -60, 16); a.cut = 0; a.y = 0; a.x = st.X(110); a.settle(); a.act('wow', 2); st.tell(null, 'آه! انكسر الكرسي!'); }, 700, 5000); } }];
        },
        wait: 3400,
        draw(c, st, t) {
          const L = [[st.X(-185), 185, 330, BLUE], [0, 160, 245, PINK], [st.X(172), 126, 172, GREEN]], v = st.v;
          L.forEach(([x, w, h, k], i) => { if (i === 2 && v.crash) chair.pieces(c, x + 14, w, h, k, 0); else { chair.back(c, x, w, h, k); if (v.on === i + 1) draw(c, st, t, 'gold'); chair.front(c, x, w, h, k); } }); if (!v.on || v.crash) draw(c, st, t, 'gold');
        },
      },
      { // three beds
        back: bedroom, say: 'صعدت ذهبية إلى غرفة النوم، ووجدت ثلاثة أسرّة. أين تنام؟', ask: 'المس الأسرّة!',
        set(st) { const g = st.A.gold; g.hide = 0; g.cut = 0; g.x = st.X(-88); g.y = 0; st.v.on = 0; },
        hot(st) {
          const ds = {}, a = st.A.gold, lie = (n, x, y, k, line, sec = 2.2) => { a.move = null; st.v.on = n; a.x = x; a.y = y; a.cut = -14; a.settle(); st.tell(a, line); a.act(k, sec); };
          return [{ x: st.X(-180), y: -150, r: 100, on() { ds.a = 1; lie(1, st.X(-180), 62, 'wow', 'هذا السرير قاسٍ جداً!'); } }, { x: st.X(20), y: -130, r: 84, on() { ds.b = 1; lie(2, st.X(20), 92, 'sad', 'وهذا السرير طري جداً!'); } }, { x: st.X(188), y: -100, r: 74, if: () => ds.a && ds.b, on() { lie(3, st.X(188), 130, 'love', 'هذا السرير مريح!'); st.then(() => { st.v.z = 1; a.act('sleep', 99); st.tell(null, 'ونامت ذهبية نوماً عميقاً.'); G.chime(76, 0.1, 0.2); G.chime(72, 0.1, 0.8); G.chime(67, 0.1, 1.4); }, 700, 5000); } }];
        },
        wait: 3600,
        draw(c, st, t) { const v = st.v; [[st.X(-180), 196, 300, BLUE], [st.X(20), 160, 262, PINK], [st.X(188), 142, 222, GREEN]].forEach(([x, w, h, k], i) => { bed.back(c, x, w, h, k); if (v.on === i + 1) draw(c, st, t, 'gold'); bed.front(c, x, w, h, k, t); if (v.z && i === 2) zzz(c, x + 40, -270, t); }); if (!v.on) draw(c, st, t, 'gold'); },
      },
      { // the bears come home
        back: bedroom, say: 'عادت الدببة إلى البيت، ورأت كل شيء! ماذا تقول الدببة؟', ask: 'المس الدببة!',
        set(st) { const { papa, mama, baby, gold } = st.A; papa.x = st.X(-196); mama.x = st.X(-72); baby.x = st.X(42); for (const a of [papa, mama, baby]) { a.y = 0; a.hide = 0; a.rest = ''; a.lookX = 0.7; } gold.hide = 0; gold.cut = -14; gold.x = st.X(190); gold.y = 130; st.v.z = 1; gold.act('sleep', 99); },
        hot(st) {
          const ds = {}, one = (k, line, r, need) => ({ x: st.A[k].x, y: -338 * st.A[k].f, r, if: need, on() { ds[k] = 1; st.tell(st.A[k], line); st.A[k].act('wow', 2.2); if (k === 'baby') st.then(() => { st.v.z = 0; const a = st.A.gold; a.act('wow', 3); Sound.blip(880, 0.15); st.tell(null, 'استيقظت ذهبية، ورأت الدببة!'); }, 700, 5000); } });
          return [one('papa', 'مَن أَكَلَ مِن حسائي؟', 92), one('mama', 'مَن جلس على الكراسي؟', 82, () => ds.papa), one('baby', 'ومَن ينام في سريري؟', 72, () => ds.papa && ds.mama)];
        },
        wait: 3400,
        draw(c, st, t) { draw(c, st, t, 'papa', 'mama'); bed.back(c, st.X(190), 142, 222, GREEN); draw(c, st, t, 'gold'); bed.front(c, st.X(190), 142, 222, GREEN, t); draw(c, st, t, 'baby'); if (st.v.z) zzz(c, st.X(190) + 40, -270, t); },
      },
      { // sorry — and mended
        say: 'خجلت ذهبية، وقالت: أنا آسفة! ثم أصلحت الكرسي. المس المطرقة لتساعدها!', ask: 'المس المطرقة!',
        set(st) { const { papa, mama, baby, gold } = st.A; papa.hide = 0; mama.hide = 0; baby.hide = 0; papa.x = st.X(190); mama.x = st.X(98); papa.y = -30; mama.y = -14; baby.x = st.X(182); baby.y = 16; for (const a of [papa, mama, baby]) { a.lookX = -0.7; a.rest = ''; } gold.hide = 0; gold.cut = 0; gold.x = st.X(-205); gold.y = 0; gold.act('shy', 5); st.v.k = 0; st.v.to = 0; st.v.hit = 9; },
        hot: (st) => [{ x: st.X(-125), y: -120, r: 84, times: 4, quiet: 1, on(_, h, n) { st.v.to = n / 4; st.v.hit = 0; Sound.noise({ dur: 0.05, vol: 0.55, freq: 1700, q: 1 }); Sound.tone({ freq: 300, slide: 180, dur: 0.09, vol: 0.3 }); st.sparks(st.X(-40), -60, 8); st.tell(null, App.NUMS[n]); if (n === 4) st.then(() => { Sound.good(); for (const k of ['papa', 'mama', 'baby', 'gold']) st.A[k].act('cheer', 2.4); st.tell(st.A.baby, 'صار الكرسي جديداً! شكراً!'); }, 500, 2500); } }],
        wait: 3000,
        tick(dt, st) { st.v.k = lerp(st.v.k, st.v.to, Math.min(1, dt * 7)); st.v.hit += dt; },
        draw(c, st, t) { const v = st.v, x = st.X(-40); draw(c, st, t, 'papa', 'mama'); if (v.k > 0.985) { chair.back(c, x, 130, 180, GREEN); chair.front(c, x, 130, 180, GREEN); } else chair.pieces(c, x, 130, 180, GREEN, v.k); draw(c, st, t, 'gold', 'baby'); hammer(c, st.X(-125), -110, v.hit < 0.28 ? 0.9 - Math.sin((v.hit / 0.28) * Math.PI) * 1.5 : 0.35 + Math.sin(t * 2.4) * 0.12, 1.15); },
      },
      { // friends
        say: 'ومنذ ذلك اليوم صارت ذهبية صديقة الدببة، وأكلوا الحساء معاً! المس الأصدقاء!', ask: 'المس الأصدقاء!',
        set(st) { const { papa, mama, baby, gold } = st.A; papa.x = st.X(-205); mama.x = st.X(-75); gold.x = st.X(65); baby.x = st.X(190); papa.y = mama.y = -26; gold.y = -44; baby.y = -96; for (const a of [papa, mama, baby]) { a.hide = 0; a.lookX = 0; a.rest = ''; } gold.hide = 0; gold.cut = 0; },
        hot: (st) => ['papa', 'mama', 'gold', 'baby'].map((k) => { const a = st.A[k], y = k === 'gold' ? -44 - 410 * a.f : a.y - 338 * a.f; return { x: a.x, y, r: 74, on() { a.act('eat', 6); a.rest = 'eat'; Sound.noise({ dur: 0.08, vol: 0.12, freq: 2400, q: 1.5 }); for (let i = 0; i < 4; i++) { const [px, py] = st.px(a.x + (i - 1.5) * 26, y - 60); st.puffs.add({ kind: 'heart', x: px, y: py, vy: -60, vx: (i - 1.5) * 16, r: 13 * st.S.k, col: '#ff5f8f', al: 1, life: 1.5 }); } st.tell(a, { papa: 'يمّ! ما ألذّ هذا الحساء!', mama: 'أهلاً بكِ في بيتنا!', gold: 'شكراً يا أصدقائي!', baby: 'هيا نلعب معاً بعد الطعام!' }[k]); } }; }),
        wait: 1800,
        draw(c, st, t) { draw(c, st, t, 'papa', 'mama', 'gold', 'baby'); table(c, st.X(175) * 2 + 190); [[-205, 0.86, BLUE], [-75, 0.74, PINK], [65, 0.62, '#ffb84d'], [180, 0.56, GREEN]].forEach(([x, s, k]) => bowl(c, st.X(x), -158, s, k, 1, t, 'hot')); },
      },
    ],
  });
})();
