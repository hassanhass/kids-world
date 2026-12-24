/* 71 — لبّسي الأميرة: a girl, a wardrobe and a special day; then the curtain opens on her show. */
(() => {
  const { rand, pick, Sound, FX, Doll, el } = App;
  const { TAU, clamp, lerp, css, light, dark, star, heart, flower, twinkle } = Doll.util;
  const G = App.Girls, W = Doll.WARDROBE;

  const { sky, cloud, hill, pine, balloon, lantern, castle, shroom, rnd } = G.PAINT;

  // A day: what the narrator says, the picture outside the window, what falls through the air,
  // and clothes that suit it (with the reason, so that she learns why).
  const DAYS = [
    {
      k: 'rain', say: 'السماء تمطر!', em: '🌧️', tune: 'minuet', tip: 'اليوم مطر',
      good: { umbrella: 'المظلّة تحمينا من المطر!', boots: 'هذا الحذاء مناسب للمطر!' },
      art(c, w, h, u) { sky(c, w, h, '#7f9ccc', '#c4d8ef'); cloud(c, w * 0.2, h * 0.16, u * 0.11, '#e3ebf7'); cloud(c, w * 0.72, h * 0.12, u * 0.13, '#cfdcee'); cloud(c, w * 0.48, h * 0.24, u * 0.09, '#f2f6fc'); hill(c, w, h, 0.72, 0.06, '#8fc4a0'); hill(c, w, h, 0.84, 0.04, '#74b08a'); c.fillStyle = 'rgba(170,205,245,.9)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(w * (0.12 + i * 0.19), h * (0.9 + 0.05 * (i % 2)), u * 0.09, u * 0.018, 0, 0, TAU); c.fill(); } },
      air: (P, w, h, u) => P.add({ kind: 'drop', x: rand(0, w), y: -10, vx: -30, vy: h * 1.5, r: u * 0.006, col: '#e8f3ff', al: 0.8, life: 0.75 }), rate: 60,
    },
    {
      k: 'snow', say: 'الثلج يتساقط!', em: '❄️', tune: 'sugar', tip: 'اليوم ثلج',
      good: { snow: 'فستان دافئ للثلج!', skate: 'هيا نتزلّج على الجليد!', cape: 'العباءة تدفئها!' },
      art(c, w, h, u) { sky(c, w, h, '#8cc6fb', '#e2f3ff'); hill(c, w, h, 0.6, 0.08, '#d4ebfd'); for (let i = 0; i < 6; i++) pine(c, w * (0.06 + i * 0.18), h * (0.74 + 0.05 * (i % 2)), u * (0.24 + 0.08 * (i % 3)), ['#3f9c86', '#57b09a'][i % 2], true); hill(c, w, h, 0.76, 0.04, '#ffffff'); c.fillStyle = 'rgba(150,205,245,.35)'; hill(c, w, h, 0.9, 0.03, 'rgba(170,215,248,.45)'); },
      air: (P, w, h, u) => P.add({ x: rand(-w * 0.1, w), y: -10, vx: rand(5, 40), vy: h * rand(0.16, 0.3), r: u * rand(0.005, 0.013), col: '#fff', al: 0.95, life: 5 }), rate: 13,
    },
    {
      k: 'sun', say: 'الشمس ساطعة!', em: '☀️', tune: 'minuet', tip: 'اليوم مشمس',
      good: { hat: 'القبّعة تحمينا من الشمس!', sun: 'فستان جميل للصيف!', dots: 'فستان جميل للصيف!' },
      art(c, w, h, u) { sky(c, w, h, '#5cbcff', '#d8f3ff'); const x = w * 0.78, y = h * 0.2, r = u * 0.12; c.save(); c.translate(x, y); c.fillStyle = 'rgba(255,236,140,.75)'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-r * 0.18, -r * 1.15); c.lineTo(0, -r * 1.75); c.lineTo(r * 0.18, -r * 1.15); c.fill(); } c.restore(); c.fillStyle = '#ffe14f'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); cloud(c, w * 0.26, h * 0.2, u * 0.08, '#fff'); hill(c, w, h, 0.66, 0.08, '#9fe07a'); hill(c, w, h, 0.8, 0.05, '#7ccf5c'); for (let i = 0; i < 14; i++) flower(c, w * rnd(i), h * (0.82 + 0.16 * rnd(i + 40)), u * 0.028, ['#ff8fbd', '#fff', '#ffb35c', '#c49bff'][i % 4], '#ffe27a', 5, i); },
      air: (P, w, h, u) => P.add({ kind: 'emoji', ch: pick(['🦋', '🌸']), x: -20, y: h * rand(0.2, 0.6), vx: w * rand(0.1, 0.18), vy: rand(-14, 14), r: u * 0.026, al: 1, life: 9, vr: rand(-0.4, 0.4) }), rate: 0.5,
    },
    {
      k: 'party', say: 'اليوم عيد ميلادها!', em: '🎂', tune: 'waltz', tip: 'عيد ميلاد سعيد!',
      good: { princess: 'فستان الأميرة للحفلة!', crown: 'تاج لصاحبة العيد!', balloon: 'بالون لعيد الميلاد!' },
      art(c, w, h, u) { sky(c, w, h, '#ffd0e8', '#fff0c9'); for (let i = 0; i < 40; i++) { c.fillStyle = ['#ff9ccb', '#ffd257', '#9fd8ff', '#c7a4ff'][i % 4]; c.beginPath(); c.arc(w * rnd(i), h * rnd(i + 70) * 0.8, u * 0.008, 0, TAU); c.fill(); } for (let i = 0; i < 7; i++) balloon(c, w * (0.07 + i * 0.145), h * (0.24 + 0.14 * rnd(i + 3)), u * 0.062, ['#ff5f8f', '#ffc23f', '#5fb7ff', '#a873f5', '#5fd878', '#ff8a3c', '#ff7fc0'][i]); c.fillStyle = '#ffb3d6'; c.fillRect(0, h * 0.82, w, h * 0.18); const x = w * 0.5, y = h * 0.82; for (const [k, b, t, col] of [[0.2, 0, 0.1, '#ff8fbd'], [0.14, 0.1, 0.09, '#fff'], [0.085, 0.19, 0.08, '#ffc4de']]) { c.fillStyle = col; G.rr(c, x - u * k, y - u * (b + t), u * k * 2, u * t, u * 0.02); c.fill(); } c.fillStyle = '#7cc8ff'; c.fillRect(x - u * 0.009, y - u * 0.33, u * 0.018, u * 0.07); c.fillStyle = '#ffb52e'; c.beginPath(); c.ellipse(x, y - u * 0.35, u * 0.012, u * 0.022, 0, 0, TAU); c.fill(); },
      air: (P, w, h, u) => P.add({ kind: pick(['star', 'dot', 'heart']), x: rand(0, w), y: -10, vx: rand(-20, 20), vy: h * rand(0.18, 0.32), r: u * rand(0.007, 0.012), col: pick(['#ff5f8f', '#ffc23f', '#5fb7ff', '#a873f5', '#5fd878']), al: 1, life: 5, vr: rand(-3, 3) }), rate: 7,
    },
    {
      k: 'eid', say: 'اليوم العيد!', em: '🌙', tune: 'waltz', tip: 'عيد مبارك!',
      good: { kaftan: 'قفطان جديد للعيد!', gold: 'حذاء جديد للعيد!', bag: 'حقيبة للعيديّة!' },
      art(c, w, h, u) { sky(c, w, h, '#2f2470', '#8a4aa8', '#ff9f8a'); c.fillStyle = '#ffeaa0'; const mx = w * 0.8, my = h * 0.2, r = u * 0.11; c.beginPath(); c.arc(mx, my, r, 0.5, TAU - 0.5 + 0.0); c.arc(mx + r * 0.42, my, r * 0.76, TAU - 0.9, 0.9, true); c.closePath(); c.fill(); for (let i = 0; i < 26; i++) twinkle(c, w * rnd(i), h * 0.5 * rnd(i + 30), u * (0.008 + 0.012 * rnd(i + 9)), 0.9, '#fff6cf'); const b = h * 0.86; c.fillStyle = '#3a2467'; c.fillRect(0, b, w, h - b); const x = w * 0.5, s = u * 0.32; c.fillRect(x - s, b - s * 0.55, s * 2, s * 0.6); c.beginPath(); c.moveTo(x - s * 0.5, b - s * 0.55); c.bezierCurveTo(x - s * 0.72, b - s * 1.1, x - s * 0.1, b - s * 1.15, x, b - s * 1.5); c.bezierCurveTo(x + s * 0.1, b - s * 1.15, x + s * 0.72, b - s * 1.1, x + s * 0.5, b - s * 0.55); c.fill(); for (const k of [-1, 1]) { const q = x + k * s * 1.12; c.fillRect(q - s * 0.08, b - s * 1.35, s * 0.16, s * 1.4); c.fillRect(q - s * 0.13, b - s * 1.05, s * 0.26, s * 0.07); c.beginPath(); c.moveTo(q - s * 0.12, b - s * 1.35); c.quadraticCurveTo(q - s * 0.1, b - s * 1.55, q, b - s * 1.72); c.quadraticCurveTo(q + s * 0.1, b - s * 1.55, q + s * 0.12, b - s * 1.35); c.fill(); } c.fillStyle = '#ffd98a'; for (let i = -2; i <= 2; i++) { const q = x + i * s * 0.38; c.beginPath(); c.arc(q, b - s * 0.26, s * 0.09, Math.PI, 0); c.lineTo(q + s * 0.09, b); c.lineTo(q - s * 0.09, b); c.fill(); } for (const [a, y] of [[0.1, 0.2], [0.26, 0.12], [0.42, 0.18], [0.6, 0.11]]) lantern(c, w * a, h * y + u * 0.05, u * 0.045); },
      air: (P, w, h, u) => P.add({ kind: 'twinkle', x: rand(0, w), y: h * rand(0, 0.6), r: u * rand(0.012, 0.03), col: '#fff3b0', al: 0.9, life: 1.2 }), rate: 5,
    },
    {
      k: 'ballet', say: 'اليوم عرض الباليه!', em: '🩰', tune: 'swan', tip: 'عرض الباليه',
      good: { ballet: 'هذا للباليه! أحسنتِ!', tiara: 'تاج جميل للعرض!' },
      art(c, w, h, u) { sky(c, w, h, '#d9b8ff', '#ffd6ea'); for (let i = 0; i < 5; i++) { const x = w * (0.1 + i * 0.2), q = c.createRadialGradient(x, h * 0.34, 0, x, h * 0.34, u * 0.22); q.addColorStop(0, 'rgba(255,255,255,.75)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); } for (let i = 0; i < 16; i++) { c.fillStyle = ['#fff', '#ffe9a8', '#ffc4e0'][i % 3]; star(c, w * rnd(i + 5), h * 0.7 * rnd(i + 50), u * (0.012 + 0.016 * rnd(i)), 0.48); c.fill(); } for (const k of [0, 1]) G.SCENE.curtain(c, k ? w - w * 0.13 : 0, w * 0.13, h, '#ff7fb5', k ? 1 : -1); c.fillStyle = G.lg(c, 0, h * 0.8, 0, h, '#f3c79a', '#d59a63'); c.fillRect(0, h * 0.8, w, h * 0.2); },
      air: (P, w, h, u) => P.add({ kind: 'heart', x: rand(0, w), y: -10, vx: rand(-14, 14), vy: h * rand(0.12, 0.2), r: u * rand(0.006, 0.012), col: pick(['#ffb3d6', '#fff', '#ff8fbd']), al: 0.95, life: 7 }), rate: 4,
    },
    {
      k: 'fairy', say: 'سنذهب إلى الغابة السحرية!', em: '🍄', tune: 'sugar', tip: 'الغابة السحرية',
      good: { fairy: 'مثل جنّية الغابة!', butterfly: 'الآن يمكنها أن تطير!', wand: 'عصا سحرية للجنّية!', uni: 'مثل اليونيكورن!', wreath: 'زهور من الغابة!' },
      art(c, w, h, u) { sky(c, w, h, '#7fdcc0', '#d8f7b8'); hill(c, w, h, 0.62, 0.06, '#8fd88a'); for (let i = 0; i < 7; i++) { const x = w * (0.04 + i * 0.155), s = u * (0.05 + 0.02 * (i % 2)); c.fillStyle = ['#a8744f', '#8d5f42'][i % 2]; c.beginPath(); c.moveTo(x - s * 0.5, 0); c.lineTo(x - s * 0.62, h * 0.8); c.quadraticCurveTo(x - s * 1.3, h * 0.83, x - s * 1.5, h * 0.86); c.lineTo(x + s * 1.5, h * 0.86); c.quadraticCurveTo(x + s * 1.3, h * 0.83, x + s * 0.62, h * 0.8); c.lineTo(x + s * 0.5, 0); c.fill(); } for (let i = 0; i < 9; i++) cloud(c, w * (i / 8), h * (0.03 + 0.06 * (i % 2)), u * 0.1, ['#5fc06a', '#7ad07c', '#4fb060'][i % 3]); hill(c, w, h, 0.82, 0.03, '#6cc46a'); shroom(c, w * 0.16, h * 0.96, u * 0.15, '#ff6b74'); shroom(c, w * 0.86, h * 0.97, u * 0.18, '#b07bff'); shroom(c, w * 0.68, h * 0.93, u * 0.09, '#ff9d5c'); },
      air: (P, w, h, u) => P.add({ kind: 'twinkle', x: rand(0, w), y: h * rand(0.3, 0.95), vx: rand(-12, 12), vy: rand(-26, -8), r: u * rand(0.014, 0.028), col: '#fdffb0', al: 1, life: 2 }), rate: 7,
    },
    {
      k: 'sea', say: 'سنذهب إلى البحر!', em: '🐚', tune: 'waltz', tip: 'إلى البحر',
      good: { sea: 'مثل حورية البحر!', hat: 'القبّعة تحمينا من الشمس!' },
      art(c, w, h, u) { sky(c, w, h, '#ffdf9a', '#ffb9a8'); c.fillStyle = '#fff3c0'; c.beginPath(); c.arc(w * 0.5, h * 0.46, u * 0.13, 0, TAU); c.fill(); for (let i = 0; i < 4; i++) { const y = h * (0.46 + i * 0.1); c.fillStyle = ['#7fe0dc', '#55c8d6', '#3cb0cc', '#2f96bd'][i]; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y); const n = Math.max(4, Math.round(w / (u * 0.22))); for (let k = 0; k < n; k++) { const x = (k + (i % 2) * 0.5) * (w / n); c.quadraticCurveTo(x + w / n / 2, y - u * 0.045, x + w / n, y); } c.lineTo(w, h); c.closePath(); c.fill(); } c.fillStyle = '#ffe6b0'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.9); c.quadraticCurveTo(w * 0.4, h * 0.82, w, h * 0.91); c.lineTo(w, h); c.fill(); for (const [x, y, k] of [[0.14, 0.94, '#ff8f6b'], [0.8, 0.96, '#ff9ccb'], [0.62, 0.92, '#ffc23f']]) { c.fillStyle = k; star(c, w * x, h * y, u * 0.035, 0.55, 5, x * 5); c.fill(); } },
      air: (P, w, h, u) => P.add({ kind: 'bubble', x: rand(0, w), y: h, vx: rand(-14, 14), vy: -h * rand(0.12, 0.22), r: u * rand(0.007, 0.018), al: 0.9, life: 5 }), rate: 4,
    },
    {
      k: 'night', say: 'حفلة في القصر!', em: '🏰', tune: 'waltz', tip: 'حفلة في القصر',
      good: { night: 'فستان لامع مثل النجوم!', glass: 'حذاء جميل للرقص!', tiara: 'تاج يلمع في الليل!', veil: 'مثل العروس!' },
      art(c, w, h, u) { sky(c, w, h, '#191c56', '#5a48a8', '#a678d0'); for (let i = 0; i < 40; i++) twinkle(c, w * rnd(i), h * 0.62 * rnd(i + 30), u * (0.006 + 0.014 * rnd(i + 9)), 0.95, '#fff'); c.fillStyle = '#fff6cf'; c.beginPath(); c.arc(w * 0.82, h * 0.18, u * 0.09, 0, TAU); c.fill(); hill(c, w, h, 0.8, 0.05, '#4a3a92'); castle(c, w * 0.5, h * 0.84, u * 0.62, '#33276f', '#ffe27a'); hill(c, w, h, 0.9, 0.03, '#2f2468'); },
      air: (P, w, h, u) => P.add({ kind: 'twinkle', x: rand(0, w), y: h * rand(0, 0.7), r: u * rand(0.012, 0.03), col: '#fff', al: 0.95, life: 1.3 }), rate: 6,
    },
  ];

  const CATS = [
    { k: 'dress', n: 'الفساتين!', ask: 'اختاري لها فستاناً جميلاً!' },
    { k: 'shoes', n: 'الأحذية!', ask: 'والآن اختاري الحذاء!' },
    { k: 'head', n: 'التيجان والقبّعات!', ask: 'ماذا تلبس على رأسها؟' },
    { k: 'hand', n: 'أشياء جميلة ليدها!', ask: 'ماذا تحمل في يدها؟' },
    { k: 'wings', n: 'الأجنحة!', ask: 'اختاري لها أجنحة!' },
    { k: 'hair', n: 'الشعر!', ask: 'اختاري تسريحة!' },
  ];
  const MAIN = ['dress', 'shoes', 'head', 'hand'];
  const HAIR = [
    { k: 'down', n: 'شعر مفتوح!' }, { k: 'pigs', n: 'ذيلان!' }, { k: 'pony', n: 'ذيل الحصان!' }, { k: 'braids', n: 'ضفيرتان!' }, { k: 'buns', n: 'كعكتان!' },
    { k: 'pink', n: 'وردي!', c: '#ff6fb5' }, { k: 'purple', n: 'بنفسجي!', c: '#9a5cf0' }, { k: 'blue', n: 'أزرق!', c: '#3f97f7' }, { k: 'brown', n: 'بنّي!', c: '#7a4a2c' }, { k: 'rainbow', n: 'ألوان قوس قزح!', c: 'rainbow' },
  ];
  // how she holds things: the arm on the right of the screen
  const ARM = {
    none: {}, bag: { aR: 0.5, bR: -0.2 }, flowers: { aR: 0.62, bR: 0.95 }, wand: { aR: 1.15, bR: 0.7 }, lolly: { aR: 1.0, bR: 0.75 }, balloon: { aR: 0.9, bR: 0.5 }, umbrella: { aR: 1.2, bR: 0.62 },
  };
  const PRINCESS = { layla: 'هذه الأميرة ليلى!', nour: 'هذه الأميرة نور!', salma: 'هذه الأميرة سلمى!', joud: 'هذه الأميرة جود!', maryam: 'هذه الأميرة مريم!' };
  const WEARS = { layla: 'ماذا ستلبس ليلى؟', nour: 'ماذا ستلبس نور؟', salma: 'ماذا ستلبس سلمى؟', joud: 'ماذا ستلبس جود؟', maryam: 'ماذا ستلبس مريم؟' };
  const WOW = ['ما أجملها!', 'أميرة رائعة!', 'يا لها من أميرة جميلة!'];

  App.register({
    id: 'dressup',
    name: 'لبّسي الأميرة',
    emoji: '👗',
    colors: ['#ffc4e6', '#f77fc4', '#b8469a'],
    bg: '#ffe3f1',
    cat: 'girls',
    rank: 2,
    start(g) {
      const puffs = new G.Puffs(260), air = new G.Puffs(140);
      let doll = null, who = -1, day = null, dayN = Math.floor(rand(0, DAYS.length)), cat = null, got = {}, busy = true, scene = 'room', free = false, thrown = [], stopTune = null, fly = 0, walk = null, airT = 0, touches = 0, clap = 0, lamps = 0, empty = false;
      const win = { x: 0, y: 0, w: 10, h: 10 };

      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const T = G.tray(g, CATS.map((t) => ({ ...t, draw: (c) => icon(t.k)(c) })), openCat);
      const Sh = G.shelf(g);
      const go = G.button(g, { k: 'show', n: 'العرض', draw: (c) => G.TOOL.show(c) }, show, 'gl-cam');
      const tip = el('div', 'gl-tip', '<canvas></canvas><span></span>'); tip.dataset.tap = '';
      g.on(tip, 'click', () => { if (!busy) { Sound.tap(); intro(); poke(); } });
      g.root.append(go, tip);

      function icon(k) {
        if (k === 'hair') return (c) => G.ICON.face(c, G.CAST[Math.max(0, who)], 'pigs');
        const D = { dress: W.dress[0], shoes: W.shoes[0], head: W.head[0], wings: W.wings[0], hand: W.hand[0] }[k];
        return (c) => G.ICON[k](c, D);
      }

      // ---------- layout ----------
      function layout(S) {
        T.layout(S, S.land ? 104 : 96, S.land);
        const r = Sh.room(S, T.top, 10);
        const cs = clamp(S.min * 0.15, 60, 116), tipH = S.land ? 0 : S.min * 0.09;
        go.style.cssText = S.land ? `--gs:${cs}px;left:${T.w + 10}px;bottom:${S.bot + 4}px` : `--gs:${cs}px;left:${12 + S.ins.left}px;top:${T.top - r.h - cs - 14}px`;
        go.redraw(cs);
        const top = S.top + 4 + tipH, bot = T.top - r.h - 8;
        if (scene === 'room') {
          S.s = Math.min((bot - top) / 632, (S.land ? S.W - 2 * Math.max(T.w, Sh.size * 2 + 50) : S.W) / 340);
          S.cx = S.W / 2; S.cy = top + 196 * S.s;
        } else {
          S.crowd = clamp(S.min * 0.17, 60, 150);
          S.s = Math.min((S.H - S.top - S.crowd * 0.55) / 632, S.W / 380);
          S.cx = S.W / 2; S.cy = S.H - S.crowd * 0.62 - 426 * S.s;
        }
        S.feet = S.cy + 418 * S.s;
        // the window stands to the left of her (behind her on narrow screens)
        const room = S.cx - 120 * S.s - (S.land ? T.w + 14 : 10);
        win.w = clamp(room, S.min * 0.2, S.min * 0.42); win.h = Math.min(win.w * 1.35, (S.feet - top) * 0.62);
        win.x = (S.land ? T.w + 12 : 8) + Math.max(0, (room - win.w) / 2); win.y = top + (S.land ? S.min * 0.03 : S.min * 0.05);
        if (doll) place();
        Sh.relayout();
      }
      function place() { doll.s = S.s; doll.x = S.cx; doll.y = S.cy; doll.lastX = null; if (doll.hair) doll.hair.ready = false; }

      // ---------- backgrounds ----------
      function back(c, S) { if (scene === 'room') dressing(c, S); else theatre(c, S); }
      function dressing(c, S) {
        const u = S.min;
        G.SCENE.wall(c, S, '#ffe9f4', '#ffd3e9', 'rgba(255,255,255,.32)');
        const fy = S.feet - 46 * S.s;
        // window
        if (day) {
          const { x, y, w, h } = win, path = () => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); };
          c.save(); c.shadowColor = 'rgba(120,40,110,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 6; path(); c.lineWidth = u * 0.03; c.strokeStyle = '#fff'; c.stroke(); c.restore();
          c.save(); path(); c.clip(); c.translate(x, y); day.art(c, w, h, w * 1.05); c.restore();
          path(); c.lineWidth = u * 0.024; c.strokeStyle = '#fff'; c.stroke(); c.lineWidth = u * 0.011; c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h * 0.55); c.lineTo(x + w, y + h * 0.55); c.stroke();
          c.fillStyle = '#fff'; G.rr(c, x - w * 0.09, y + h - 2, w * 1.18, u * 0.026, 5); c.fill(); c.fillStyle = 'rgba(150,60,130,.2)'; G.rr(c, x - w * 0.09, y + h + u * 0.02, w * 1.18, u * 0.008, 3); c.fill();
          for (const k of [-1, 1]) { const q = x + w / 2 + k * w * 0.56; c.fillStyle = G.lg(c, q - w * 0.12, 0, q + w * 0.12, 0, '#ff9ccb', '#ffd0e6', '#ff86bf'); c.beginPath(); c.moveTo(q + k * w * 0.1, y - u * 0.02); c.lineTo(q - k * w * 0.24, y - u * 0.02); c.quadraticCurveTo(q - k * w * 0.12, y + h * 0.36, q, y + h * 0.5); c.quadraticCurveTo(q - k * w * 0.06, y + h * 0.8, q - k * w * 0.04, y + h * 1.02); c.lineTo(q + k * w * 0.1, y + h * 1.02); c.closePath(); c.fill(); c.fillStyle = '#ffd257'; c.beginPath(); c.ellipse(q + k * w * 0.02, y + h * 0.5, w * 0.06, u * 0.008, 0, 0, TAU); c.fill(); }
          c.strokeStyle = '#d98f4a'; c.lineCap = 'round'; c.lineWidth = u * 0.014; c.beginPath(); c.moveTo(x - w * 0.16, y - u * 0.022); c.lineTo(x + w * 1.16, y - u * 0.022); c.stroke();
        }
        G.SCENE.floor(c, S, fy, '#f1c3df', '#dba2cc');
        // wardrobe on the right
        const ww = clamp(S.W - (S.cx + 128 * S.s) - 12, u * 0.2, u * 0.5), wx = S.W - ww - (S.land ? Math.max(10, S.ins.right) : 6), wh = Math.min(ww * 1.9, fy - S.top - u * 0.05), wy = fy + u * 0.035 - wh;
        if (wh > u * 0.2) {
          c.fillStyle = 'rgba(120,50,100,.18)'; c.beginPath(); c.ellipse(wx + ww / 2, wy + wh + 2, ww * 0.6, u * 0.02, 0, 0, TAU); c.fill();
          c.fillStyle = '#fff'; G.rr(c, wx, wy, ww, wh, ww * 0.08); c.fill(); c.lineWidth = Math.max(2, u * 0.006); c.strokeStyle = '#e9a9cc'; c.stroke();
          c.fillStyle = G.lg(c, 0, wy, 0, wy + wh, '#c78fd8', '#a96fc4'); G.rr(c, wx + ww * 0.07, wy + wh * 0.05, ww * 0.86, wh * 0.66, ww * 0.04); c.fill();
          c.strokeStyle = '#ffd257'; c.lineWidth = u * 0.009; c.beginPath(); c.moveTo(wx + ww * 0.08, wy + wh * 0.12); c.lineTo(wx + ww * 0.92, wy + wh * 0.12); c.stroke();
          [W.dress[0], W.dress[2], W.dress[4]].forEach((D, i) => { const k = (ww * 0.42) / 110; c.save(); c.translate(wx + ww * (0.25 + i * 0.25), wy + wh * 0.12 + 58 * k); c.scale(k, k); G.ICON.dress(c, D); c.restore(); });
          for (let i = 0; i < 2; i++) { const y = wy + wh * (0.735 + i * 0.125); c.fillStyle = '#ffeaf5'; G.rr(c, wx + ww * 0.07, y, ww * 0.86, wh * 0.105, ww * 0.04); c.fill(); c.strokeStyle = '#f0b9d6'; c.lineWidth = Math.max(1.4, u * 0.004); c.stroke(); c.fillStyle = '#ffc23f'; heart(c, wx + ww / 2, y + wh * 0.052, u * 0.014); c.fill(); }
          c.fillStyle = '#ff7fb5'; heart(c, wx + ww / 2, wy - u * 0.004, u * 0.03); c.fill();
        }
        // round rug
        c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(S.cx, S.feet, 165 * S.s, 34 * S.s, 0, 0, TAU); c.fill(); c.fillStyle = '#ff9ccb'; c.beginPath(); c.ellipse(S.cx, S.feet, 150 * S.s, 29 * S.s, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd3e8'; c.beginPath(); c.ellipse(S.cx, S.feet, 118 * S.s, 21 * S.s, 0, 0, TAU); c.fill();
      }
      function theatre(c, S) {
        const { W: w, H: h } = S, fy = S.feet - 54 * S.s;
        c.save(); c.beginPath(); c.rect(0, 0, w, fy); c.clip(); day.art(c, w, fy, Math.min(w, fy)); c.restore();
        c.fillStyle = G.lg(c, 0, fy, 0, h, '#f0bb80', '#b8743f'); c.fillRect(0, fy, w, h - fy);
        c.strokeStyle = 'rgba(120,60,20,.28)'; c.lineWidth = 2; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(w / 2 + i * w * 0.055, fy); c.lineTo(w / 2 + i * w * 0.13, h); c.stroke(); }
        c.fillStyle = 'rgba(70,20,60,.3)'; c.fillRect(0, fy - 2, w, 5);
        // a pink runway
        c.fillStyle = G.lg(c, 0, fy, 0, h, '#ff9ccb', '#ff5fa2'); c.beginPath(); c.moveTo(w / 2 - 150 * S.s, fy); c.lineTo(w / 2 + 150 * S.s, fy); c.lineTo(w / 2 + 260 * S.s, h); c.lineTo(w / 2 - 260 * S.s, h); c.closePath(); c.fill(); c.lineWidth = Math.max(3, 7 * S.s); c.strokeStyle = '#ffd257'; c.stroke();
        const cw = Math.max(26, (w - Math.min(w, h * 1.5)) / 2 * 0.6, w * 0.075);
        G.SCENE.curtain(c, 0, cw, h, '#e0407c', -1); G.SCENE.curtain(c, w - cw, cw, h, '#e0407c', 1);
        const m = Math.max(7, Math.round(w / 120)), v = w / m, d = S.min * 0.07;
        for (let i = 0; i < m; i++) { c.fillStyle = G.lg(c, 0, 0, 0, d * 1.6, '#c21f5e', '#f0568e'); c.beginPath(); c.moveTo(i * v, 0); c.lineTo((i + 1) * v, 0); c.lineTo((i + 1) * v, d * 0.5); c.quadraticCurveTo((i + 0.5) * v, d * 2, i * v, d * 0.5); c.closePath(); c.fill(); c.lineWidth = Math.max(3, S.min * 0.007); c.strokeStyle = '#ffc94f'; c.beginPath(); c.moveTo((i + 1) * v, d * 0.5); c.quadraticCurveTo((i + 0.5) * v, d * 2, i * v, d * 0.5); c.stroke(); }
      }

      // ---------- a new girl and a new day ----------
      function arrive() {
        who = (who + 1 + (who < 0 ? Math.floor(rand(0, G.CAST.length)) : 0)) % G.CAST.length;
        day = DAYS[dayN++ % DAYS.length];
        const C = G.CAST[who];
        doll = G.make(C, { hair: { length: rand(0.86, 1) } });
        doll.wear.dress = Doll.TEE; doll.blush = 0.9; place();
        got = {}; cat = null; thrown = []; air.a.length = 0; puffs.a.length = 0; touches = 0; free = false; fly = 0; walk = null;
        T.reset(); T.redraw('hair'); Sh.hide(); go.classList.remove('hint'); g.root.classList.remove('gl-off');
        tip.style.display = ''; tip.querySelector('span').textContent = day.tip;
        const cv = tip.querySelector('canvas'); cv.width = cv.height = 96; cv.getContext('2d').drawImage(FX.emojiImg(day.em), 0, 0, 96, 96);
        g.progress(0, MAIN.length);
        S.repaint();
        hold(); doll.setPose('wave', 2.2); doll.mood('happy', 2);
        g.timeout(() => { busy = false; intro(); T.hint('dress'); poke(); }, 700);
      }
      const intro = () => g.say(day.say + ' ' + WEARS[G.CAST[who].k]);
      const hold = (sec, name) => { // back to the pose that suits what she carries
        const H = doll.wear.hand, base = { ...Doll.POSES.rest, ...ARM[H ? H.k : 'none'] };
        doll.propFront = !!H && H.k !== 'bag';
        if (name) { doll.setPose({ ...Doll.POSES[name], ...(H ? ARM[H.k] : {}) }, 0); const d = doll; g.timeout(() => { if (d === doll) hold(); }, sec * 1000); } else doll.setPose(base, 0);
      };
      const next = () => CATS.find((k) => MAIN.includes(k.k) && !got[k.k]);
      const poke = g.idle(10000, () => {
        if (busy || S.ptr.size) return;
        if (scene !== 'room') return;
        const n = next();
        if (!n) { g.say('هي جاهزة! اضغطي على النجمة!'); go.classList.add('hint'); return; }
        if (cat === n.k) { const k = Object.keys(day.good).find((q) => (W[cat] || []).some((i) => i.k === q)); Sh.hint(k || W[cat][Math.floor(rand(0, W[cat].length))].k); } else T.hint(n.k);
        g.say(n.ask);
      });

      // ---------- choosing ----------
      function openCat(it) {
        if (busy) return;
        poke(); Sound.tap(); T.hint(null); T.select(it.k); cat = it.k;
        g.say(got[it.k] || !MAIN.includes(it.k) ? it.n : it.ask);
        if (it.k === 'hair') {
          const C = G.CAST[who];
          Sh.show(HAIR.map((h) => ({ ...h, draw: (c) => (h.c ? G.ICON.color(c, h.c) : G.ICON.face(c, { ...C, hair: { ...C.hair, color: doll.hair.cap } }, h.k)) })), hairTap, { on: doll.hair.style, cols: S.land ? 2 : 1 });
        } else Sh.show(W[it.k].map((x) => ({ ...x, draw: (c) => G.ICON[it.k](c, x) })), (x, b) => put(it.k, x, b), { on: doll.wear[it.k] && doll.wear[it.k].k });
      }
      function hairTap(h, b) {
        if (busy) return;
        poke();
        g.say(h.n);
        if (h.c) { magic('hair', () => { if (h.c === 'rainbow') G.rainbow(doll.hair); else doll.hair.paint(h.c); }); b.classList.remove('on'); } else { doll.hair.setStyle(h.k); Sound.whoosh(); g.timeout(() => { Sound.pop(); Sound.sparkle(); }, 420); }
        doll.mood('happy', 1.5); doll.tieCol = pick(['#ff5fa2', '#8f6bff', '#3fb0ff', '#ff9138']);
        got.hair = true; T.done('hair');
      }
      const AT = { dress: [0, 255, 120], shoes: [0, 400, 46], head: [0, -112, 70], wings: [0, 190, 170], hand: [92, 170, 64], hair: [0, 10, 130] };
      function magic(k, fn) { // a sparkling cloud hides the change
        const [ax, ay, r] = AT[k], s = S.s, x = doll.x + ax * s, y = doll.y + ay * s;
        for (let i = 0; i < 24; i++) { const a = rand(0, TAU), q = Math.sqrt(Math.random()) * r * s; puffs.add({ x: x + Math.cos(a) * q, y: y + Math.sin(a) * q, vx: Math.cos(a) * 70 * s, vy: Math.sin(a) * 70 * s - 20, r: rand(16, 30) * s, r1: rand(40, 58) * s, col: pick(['#ffffff', '#ffe3f2', '#fff6d2', '#efe2ff']), al: 0.92, life: rand(0.36, 0.6) }); }
        for (let i = 0; i < 16; i++) { const a = rand(0, TAU), v = rand(140, 420) * s; puffs.add({ kind: pick(['star', 'heart', 'twinkle']), x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, g: 260, r: rand(7, 15) * s, col: pick(['#ffd23f', '#ff7fc0', '#fff', '#b48cff']), al: 1, life: rand(0.7, 1.2), vr: rand(-5, 5) }); }
        Sound.sparkle(); Sound.tone({ freq: 520, slide: 1560, type: 'triangle', dur: 0.3, vol: 0.14 });
        g.timeout(fn, 130);
      }
      function put(k, it, b) {
        if (busy) return;
        poke();
        const d = doll, w = d.wear;
        if (w[k] && w[k].k === it.k && k !== 'dress') { w[k] = null; b.classList.remove('on'); Sound.drop(); hold(); T.done(k, false); return; }
        magic(k, () => { if (d !== doll) return; w[k] = it; hold(); });
        const why = day.good[it.k];
        g.say(it.n + (why ? ' ' + why : ''));
        if (why) { d.mood('love', 2.6); for (let i = 0; i < 7; i++) puffs.add({ kind: 'heart', x: d.x + rand(-90, 90) * S.s, y: d.y + rand(-80, 40) * S.s, vx: rand(-20, 20), vy: rand(-150, -80) * S.s, r: rand(9, 17) * S.s, col: pick(['#ff5f9e', '#ff9ccb']), al: 1, life: rand(1, 1.7) }); g.timeout(() => Sound.good(), 260); } else d.mood('happy', 1.6);
        if (k === 'dress') g.timeout(() => { if (d === doll) { d.twirl(1); Sound.whoosh(); } }, 200);
        else if (k === 'shoes') g.timeout(() => { if (d === doll) { d.jump(430); Sound.pop(); } }, 200);
        else if (k === 'head') g.timeout(() => { if (d === doll) hold(1.1, 'hands'); }, 160);
        else if (k === 'wings') { fly = 2.4; Sound.noise({ dur: 0.9, vol: 0.1, freq: 500, sweep: 1400, q: 0.8 }); }
        const first = !got[k];
        got[k] = true; T.done(k);
        if (MAIN.includes(k)) g.progress(MAIN.filter((q) => got[q]).length, MAIN.length);
        if (first && MAIN.includes(k)) {
          const n = next();
          g.timeout(() => { if (busy || S.ptr.size) return; if (n && got[k]) T.hint(n.k); else if (!n) { go.classList.add('hint'); g.say('هي جاهزة! اضغطي على النجمة!'); } }, 3000);
        }
      }

      // ---------- fingers ----------
      const onDoll = (p) => Math.abs(p.x - doll.x) < 125 * S.s && p.y > doll.y - 150 * S.s && p.y < doll.y + 430 * S.s;
      function down(p) {
        if (!doll) return;
        poke(); doll.look(p.x, p.y);
        if (scene === 'room') {
          if (busy) return;
          if (onDoll(p)) { touches++; doll.mood('laugh', 1.1); if (touches % 3) { doll.jump(380); Sound.pop(); } else { doll.twirl(1, p.x < doll.x ? -1 : 1); Sound.whoosh(); } puffs.add({ kind: 'heart', x: p.x, y: p.y, vy: -90, r: 14 * S.s, col: '#ff7fc0', al: 1, life: 1 }); }
          return;
        }
        if (!free) return;
        touches++; clap = 1;
        if (onDoll(p)) {
          const k = touches % 4;
          if (k === 0) doll.twirl(2, 1); else if (k === 1) { doll.jump(560); hold(0.9, 'cheer'); } else if (k === 2) doll.twirl(1, -1); else { hold(1.4, 'curtsy'); }
          doll.mood(k === 3 ? 'love' : 'laugh', 1.3); G.chime(pick([76, 79, 83, 84, 88]), 0.2);
          for (let i = 0; i < 9; i++) puffs.add({ kind: pick(['star', 'twinkle']), x: p.x, y: p.y, vx: rand(-220, 220), vy: rand(-320, -60), g: 420, r: rand(8, 16) * S.s, col: pick(['#ffe27a', '#fff', '#ff9ccb']), al: 1, life: 1, vr: rand(-5, 5) });
        } else { // a flower for the princess
          const tx = clamp(doll.x + (p.x - doll.x) * 0.55 + rand(-30, 30), 40, S.W - 40), ty = S.feet + rand(-14, 26) * S.s;
          thrown.push({ ch: pick(['🌹', '🌷', '🌸', '💐', '🌻', '💝']), x: p.x, y0: S.H + 20, tx, ty, t: 0, rot: rand(-0.7, 0.7) });
          if (thrown.length > 22) thrown.shift();
          Sound.whoosh();
          g.timeout(() => { doll.mood('love', 1.2); G.chime(pick([72, 76, 79, 84]), 0.18); }, 560);
        }
      }
      function move(p) { if (doll) doll.look(p.x, p.y); }
      function up() { if (doll && !S.ptr.size) doll.look(null); poke(); }

      // ---------- the show ----------
      function show() {
        if (busy) return;
        if (!got.dress) { const k = CATS[0]; g.say(k.ask); T.hint('dress'); Sound.tap(); return; }
        busy = true; T.reset(); T.hint(null); Sh.hide(); cat = null; go.classList.remove('hint');
        g.root.classList.add('gl-off'); tip.style.display = 'none';
        Sound.good();
        G.curtain(g, () => { scene = 'stage'; air.a.length = 0; puffs.a.length = 0; S.size(); doll.x = -170 * S.s; doll.lastX = null; doll.hair.ready = false; hold(); lamps = 0; g.progress(0, 0); }, enter);
      }
      function enter() {
        stopTune = G.music(g, day.tune, day.tune === 'swan' ? 0.42 : 0.36, 0.13);
        g.say('والآن يبدأ العرض!');
        walk = { x0: doll.x, x1: S.cx, t: 0, len: 2.6, then() {
          free = true; clap = 1; touches = 0;
          G.applause(2.2); hold(2.2, 'wave'); doll.mood('laugh', 2.4);
          g.say(PRINCESS[G.CAST[who].k]);
          g.timeout(() => { if (free && !touches) doll.twirl(2); }, 1700);
          g.timeout(() => { if (free) g.say('ارمي لها الورود!'); }, 3400);
          g.timeout(finale, 11500);
        } };
      }
      function finale() {
        free = false; doll.look(null); if (stopTune) stopTune();
        hold(0, 'open'); doll.setPose({ ...Doll.POSES.open, ...(doll.wear.hand ? ARM[doll.wear.hand.k] : {}) }, 0); doll.mood('love', 0);
        G.applause(2.6); clap = 1;
        g.timeout(() => { empty = true; }, 830); // the friends duck for the photo
        g.timeout(() => {
          const w = Math.min(S.W, 420 * S.s), y = Math.max(0, S.cy - 200 * S.s);
          empty = false;
          G.photo(g, S, { rect: { x: S.cx - w / 2, y, w, h: Math.min(S.H - y, 640 * S.s) }, text: pick(WOW), then: () => { G.curtain(g, () => { scene = 'room'; S.size(); arrive(); }); } });
        }, 900);
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!doll) return;
        if (walk) {
          const q = walk; q.t += dt; const k = clamp(q.t / q.len, 0, 1);
          doll.x = lerp(q.x0, q.x1, k); doll.y = S.cy - Math.abs(Math.sin(q.t * 7.5)) * 9 * S.s;
          const a = Math.sin(q.t * 7.5) * 0.3, H = doll.wear.hand;
          doll.goal = { ...Doll.POSES.rest, aL: 0.36 + a * 0.5, hL: a, hR: -a, kL: 0, kR: 0, ...(H ? ARM[H.k] : { aR: 0.36 - a * 0.5 }) }; doll.poseSpeed = 14;
          if (k >= 1) { walk = null; doll.y = S.cy; hold(); q.then(); }
        } else if (fly > 0) { fly = Math.max(0, fly - dt); const e = Math.sin((1 - fly / 2.4) * Math.PI); doll.y = S.cy - e * 46 * S.s; if (Math.random() < 0.5) puffs.add({ kind: 'twinkle', x: doll.x + rand(-120, 120) * S.s, y: doll.y + rand(120, 400) * S.s, vy: 60, r: rand(7, 15) * S.s, col: pick(['#fff', '#ffe27a', '#9fe6ff']), al: 1, life: 0.9 }); if (!fly) doll.y = S.cy; }
        doll.update(dt);
        const w = scene === 'room' ? win.w : S.W, h = scene === 'room' ? win.h : S.feet - 54 * S.s;
        airT += dt * day.rate * (scene === 'room' ? 0.6 : 1); while (airT > 1) { airT -= 1; day.air(air, w, h, scene === 'room' ? w * 1.3 : Math.min(w, h)); }
        air.step(dt); puffs.step(dt);
        clap = Math.max(scene === 'stage' ? 0.12 : 0, clap - dt * 0.45); lamps = Math.min(1, lamps + dt * 1.2);
        for (const f of thrown) f.t += dt;
        if (!busy && !S.ptr.size && Math.random() < dt * 0.12) doll.look(S.cx + rand(-300, 300), S.cy + rand(-100, 200));
      }
      function draw(c) {
        if (!doll) return;
        if (scene === 'room') {
          const { x, y, w, h } = win; c.save(); c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w / 2); c.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y + h); c.closePath(); c.clip(); c.translate(x, y); air.draw(c); c.restore();
          doll.draw(c); puffs.draw(c);
          return;
        }
        c.save(); c.beginPath(); c.rect(0, 0, S.W, S.feet - 54 * S.s); c.clip(); air.draw(c); c.restore();
        G.spot(c, S.W * 0.12, -20, doll.x, S.feet, 170 * S.s, '255,244,190', 0.4 * lamps); G.spot(c, S.W * 0.88, -20, doll.x, S.feet, 170 * S.s, '255,200,235', 0.36 * lamps);
        const fall = (f) => { const k = clamp(f.t / 0.6, 0, 1), x = lerp(f.x, f.tx, k), y = lerp(f.y0, f.ty, k) - Math.sin(k * Math.PI) * S.H * 0.34, r = S.crowd * 0.42; c.save(); c.translate(x, y); c.rotate(f.rot + (1 - k) * 5); c.drawImage(FX.emojiImg(f.ch), -r / 2, -r / 2, r, r); c.restore(); };
        thrown.filter((f) => f.ty <= S.feet).forEach(fall);
        doll.draw(c);
        thrown.filter((f) => f.ty > S.feet).forEach(fall);
        puffs.draw(c);
        if (!empty) G.crowd(c, S, clap, S.crowd);
      }

      if (App.debug) App.debug.dressup = { S, T, Sh, DAYS, setDay(k) { day = DAYS.find((d) => d.k === k); S.repaint(); }, get doll() { return doll; }, get scene() { return scene; }, get busy() { return busy; }, get free() { return free; }, get got() { return got; } };
      S.size();
      arrive();
      S.run();
    },
  });
})();
