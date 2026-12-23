/* 74 — اليونيكورن السحري: brush and dye a real moving mane, dress and feed a unicorn, then fly with it over the rainbow. */
(() => {
  const { rand, pick, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, rgb, css, light, dark, star, heart, flower, bow, twinkle } = Doll.util;
  const G = App.Girls, P = G.PAINT;

  const COLORS = [
    { k: 'pink', n: 'وردي!', c: '#ff6fb5' }, { k: 'purple', n: 'بنفسجي!', c: '#9a5cf0' }, { k: 'blue', n: 'أزرق!', c: '#3f97f7' }, { k: 'mint', n: 'أخضر!', c: '#3ccf8e' },
    { k: 'yellow', n: 'أصفر!', c: '#ffd23f' }, { k: 'orange', n: 'برتقالي!', c: '#ff9138' }, { k: 'red', n: 'أحمر!', c: '#f0405a' }, { k: 'rainbow', n: 'ألوان قوس قزح!', c: 'rainbow' },
  ];
  const DECO = [{ k: 'wreath', n: 'تاج الزهور!' }, { k: 'neck', n: 'عقد القلب!' }, { k: 'blanket', n: 'غطاء النجوم!' }, { k: 'bow', n: 'ربطة للذيل!' }, { k: 'marks', n: 'قلوب ونجوم!' }, { k: 'wings', n: 'أجنحة سحرية!' }];
  const FOOD = [{ k: '🍎', n: 'تفاحة!' }, { k: '🥕', n: 'جزرة!' }, { k: '🍰', n: 'كعكة!' }, { k: '🍓', n: 'فراولة!' }, { k: '🍉', n: 'بطيخة!' }, { k: '🍭', n: 'مصّاصة!' }];
  const TOOLS = [{ k: 'brush', n: 'الفرشاة!' }, { k: 'spray', n: 'اختاري لوناً!' }, { k: 'deco', n: 'الزينة!' }, { k: 'food', n: 'الطعام!' }];
  const STEPS = [
    { k: 'comb', tool: 'brush', ask: 'شعره متشابك! مشّطيه بالفرشاة!' }, { k: 'dye', tool: 'spray', ask: 'هيا نلوّن شعره وذيله!' }, { k: 'deco', tool: 'deco', ask: 'اختاري له زينة جميلة!' }, { k: 'feed', tool: 'food', ask: 'إنه جائع! أطعميه!' },
  ];
  const COATS = [['#ffffff', '#e9defa', '#a78bca'], ['#fff0f7', '#ffd3e6', '#cf83ac'], ['#eef8ff', '#cfe6fb', '#7fa6cf'], ['#fff9e6', '#ffe9b0', '#cfa35c']];
  const WOW = ['يونيكورن رائع!', 'ما أجمل هذا اليونيكورن!'];

  // ---------- the unicorn: units, facing right; 0,0 = middle of the body ----------
  const bez = (a, b, c, d, t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]]; };
  // locks as curves: root, two handles, tip; part = what they hang on
  const MANE = [
    ['head', [96, -252], [58, -276], [10, -250], [8, -160], 42], ['head', [76, -244], [30, -262], [-22, -220], [-18, -124], 44], ['head', [62, -226], [14, -236], [-34, -186], [-30, -92], 44],
    ['head', [54, -204], [6, -204], [-36, -150], [-34, -58], 44], ['neck', [50, -178], [4, -172], [-30, -118], [-34, -26], 42], ['neck', [48, -150], [8, -140], [-22, -90], [-30, -2], 40], ['neck', [44, -120], [10, -108], [-14, -64], [-20, 14], 36],
    ['head', [104, -250], [84, -240], [76, -186], [92, -132], 34], ['head', [88, -240], [58, -214], [52, -160], [66, -98], 36],
  ];
  const TAIL = [
    ['body', [-112, -26], [-176, -70], [-236, -10], [-214, 96], 44], ['body', [-112, -22], [-166, -50], [-206, 10], [-178, 120], 44], ['body', [-114, -30], [-190, -92], [-268, -40], [-250, 62], 40], ['body', [-110, -18], [-152, -30], [-176, 24], [-142, 132], 38], ['body', [-112, -28], [-180, -84], [-246, -24], [-234, 84], 36],
  ];
  const FORE = [['head', [112, -254], [140, -262], [152, -226], [142, -196], 30], ['head', [118, -256], [158, -262], [182, -232], [178, -204], 28]];
  const REF = -4000; // the hair engine keeps hair off a ball at this far-away point

  class Unicorn {
    constructor(coat) {
      this.horn = true; this.coat = coat.map(rgb); this.x = 0; this.y = 0; this.lean = 0; this.t = rand(0, 9); this.nod = 0; this.nodTo = 0; this.blink = 1; this.nextBlink = 2; this.mouth = 0; this.mouthTo = 0; this.chew = 0; this.gallop = 0; this.ph = 0; this.happy = 0; this.deco = {}; this.decoT = {}; this.hop = 0; this.hopV = 0; this.look = [0, 0]; this.flap = 0;
      const H = (this.H = new Doll.Hair({ color: '#f0e4ff' })), Lock = H.locks[0].constructor;
      const mk = (o) => {
        const [part, a, b, c, d, w] = o; const pts = []; let L = 0; for (let i = 0; i <= 60; i++) { const p = bez(a, b, c, d, i / 60); if (i) L += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); pts.push([p[0], p[1], L]); }
        const k = new Lock({ kind: 'top', L, w, k: 0.02, min: 0.5 }); k.part = part; k.base = [];
        for (let i = 0; i < k.n; i++) { const s = i * k.seg; let j = 1; while (j < 60 && pts[j][2] < s) j++; const A = pts[j - 1], B = pts[j], q = clamp((s - A[2]) / (B[2] - A[2] || 1), 0, 1); k.base.push([lerp(A[0], B[0], q), lerp(A[1], B[1], q)]); }
        k.pin = k.pin2 = 2; k.front = true; k.z = 0; k.col.forEach((v) => { v[0] = 240; v[1] = 228; v[2] = 255; }); k.mess = rand(0.85, 1.1); return k;
      };
      this.mane = MANE.map(mk); this.tail = TAIL.map(mk); this.fore = FORE.map(mk); H.locks = [...this.tail, ...this.mane, ...this.fore]; H.ready = false; H.blend = 1;
    }
    // a point of the drawing → the world, with the nod of the head and the lean of the body
    at(part, x, y) {
      if (part === 'head') { const a = this.nod, c = Math.cos(a), s = Math.sin(a), dx = x - 96, dy = y + 130; x = 96 + dx * c - dy * s; y = -130 + dx * s + dy * c; }
      const c = Math.cos(this.lean), s = Math.sin(this.lean); return [this.x + x * c - y * s, this.y - this.hop + x * s + y * c];
    }
    update(dt) {
      this.t += dt; this.nextBlink -= dt; if (this.nextBlink < 0) { this.blink -= dt * 11; if (this.blink <= 0) { this.blink = 0; this.nextBlink = rand(1.8, 4.6); } } else if (this.blink < 1) this.blink = Math.min(1, this.blink + dt * 8);
      const e = 1 - Math.exp(-dt * 7); this.nod = lerp(this.nod, this.nodTo + Math.sin(this.t * 1.6) * 0.025 + (this.chew > 0 ? Math.sin(this.t * 16) * 0.03 : 0), e);
      this.chew = Math.max(0, this.chew - dt); this.happy = Math.max(0, this.happy - dt); this.mouth = lerp(this.mouth, this.chew > 0 ? 0.35 + 0.35 * Math.sin(this.t * 16) : this.mouthTo, 1 - Math.exp(-dt * 16)); this.ph += dt * lerp(0, 11, this.gallop); this.flap += dt * lerp(3, 13, this.gallop);
      if (this.hop > 0 || this.hopV > 0) { this.hopV -= 2000 * dt; this.hop = Math.max(0, this.hop + this.hopV * dt); if (!this.hop) this.hopV = 0; }
      for (const k in this.decoT) this.decoT[k] += dt;
      for (const k of this.H.locks) for (let i = 0; i < k.n; i++) { const b = k.base[i], sway = k.part === 'body' ? Math.sin(this.t * 1.9) * 10 * (i / k.n) : 0, p = this.at(k.part, b[0] + sway, b[1]); k.rest[i * 3] = p[0] - REF; k.rest[i * 3 + 1] = p[1] - REF; k.rest[i * 3 + 2] = 0; }
      this.H.step(dt, { x: REF, y: REF, yaw: 0, roll: 0 }, { body: false });
    }
    paint(col) { if (col === 'rainbow') G.rainbow(this.H); else this.H.paint(col); }
    draw(c) { // in units: the caller has scaled the canvas
      const [A, B, L] = this.coat, H = this.H, t = this.t, ln = css(L);
      H.draw(c, this.tail);
      const local = (fn) => { c.save(); c.translate(this.x, this.y - this.hop); c.rotate(this.lean); fn(); c.restore(); };
      const headT = (fn) => { c.save(); c.translate(96, -130); c.rotate(this.nod); c.translate(-96, 130); fn(); c.restore(); };
      const g = this.gallop, legA = (o) => Math.sin(this.ph + o) * 0.62 * g + Math.sin(t * 1.4 + o) * 0.012;
      const leg = (x, y, o, far) => {
        c.save(); c.translate(x, y); c.rotate(legA(o)); const w = 21, h = 92; const path = () => { c.beginPath(); c.moveTo(-w - 4, -20); c.lineTo(-w, h - 26); c.lineTo(w, h - 26); c.lineTo(w + 4, -20); c.closePath(); };
        path(); c.fillStyle = css(far ? mixc(B, L, 0.12) : A); c.fill(); c.beginPath(); c.moveTo(-w - 4, -18); c.lineTo(-w, h - 24); c.moveTo(w + 4, -18); c.lineTo(w, h - 24); c.lineWidth = 5; c.strokeStyle = ln; c.lineCap = 'round'; c.stroke();
        c.beginPath(); c.moveTo(-w - 1, h - 28); c.lineTo(w + 1, h - 28); c.quadraticCurveTo(w + 9, h + 2, w - 2, h + 4); c.lineTo(-w + 2, h + 4); c.quadraticCurveTo(-w - 9, h + 2, -w - 1, h - 28); c.closePath(); c.fillStyle = G.lg(c, -w, 0, w, 0, far ? '#e6a83e' : '#ffd76a', far ? '#d08f2c' : '#ffb93e'); c.fill(); c.strokeStyle = '#b9741f'; c.lineWidth = 4.4; c.lineJoin = 'round'; c.stroke(); c.restore();
      };
      const bodyP = () => { c.beginPath(); c.moveTo(-120, -14); c.bezierCurveTo(-124, -78, -56, -88, 0, -78); c.bezierCurveTo(40, -72, 70, -84, 100, -56); c.bezierCurveTo(134, -14, 120, 58, 64, 70); c.bezierCurveTo(18, 80, -58, 84, -94, 62); c.bezierCurveTo(-122, 44, -118, 12, -120, -14); c.closePath(); };
      const neckP = () => { c.beginPath(); c.moveTo(20, -66); c.bezierCurveTo(42, -108, 46, -150, 62, -196); c.lineTo(168, -120); c.bezierCurveTo(150, -96, 138, -60, 116, -12); c.bezierCurveTo(90, 24, 34, 6, 20, -66); c.closePath(); };
      const headP = () => { c.beginPath(); c.moveTo(56, -172); c.bezierCurveTo(54, -236, 100, -262, 146, -256); c.bezierCurveTo(192, -250, 212, -220, 218, -190); c.bezierCurveTo(258, -182, 262, -130, 230, -112); c.bezierCurveTo(200, -96, 160, -92, 130, -94); c.bezierCurveTo(82, -96, 58, -126, 56, -172); c.closePath(); };
      local(() => {
        leg(78, 48, 2.4, true); leg(-60, 50, 0.9, true);
        if (this.deco.wings) this.wing(c, true);
        // one outline around body, neck and head, then the fills
        c.lineJoin = 'round'; c.lineWidth = 10; c.strokeStyle = ln; bodyP(); c.stroke(); neckP(); c.stroke(); headT(() => { headP(); c.stroke(); });
        leg(52, 54, 0, false); leg(-88, 54, 3.6, false);
        const fill = G.lg(c, 0, -80, 0, 84, css(A), css(A), css(B)); c.fillStyle = fill; bodyP(); c.fill(); c.fillStyle = css(A); neckP(); c.fill();
        c.save(); bodyP(); c.clip(); c.fillStyle = css(B, 0.75); c.beginPath(); c.ellipse(-6, 92, 120, 44, 0, 0, TAU); c.fill(); c.restore();
        // shadow under the chin
        c.save(); neckP(); c.clip(); c.fillStyle = css(B, 0.9); c.beginPath(); c.ellipse(142, -96, 74, 30, -0.3, 0, TAU); c.fill(); c.restore();
        // the mark on the hip
        c.save(); c.translate(-72, -6); c.rotate(-0.15); if (this.deco.marks) { const k = this.pop('marks'); c.scale(k, k); for (const [x, y, r, col, h] of [[0, 0, 20, '#ff6fb5', 1], [34, -34, 12, '#ffc52e', 0], [-24, 30, 11, '#ffc52e', 0], [40, 14, 10, '#9a5cf0', 1], [112, -16, 13, '#ffc52e', 0], [90, 26, 11, '#ff6fb5', 1]]) { if (h) heart(c, x, y, r); else star(c, x, y, r, 0.5); c.fillStyle = col; c.fill(); } } else { heart(c, 0, 0, 15); c.fillStyle = css(B); c.fill(); c.lineWidth = 2.4; c.strokeStyle = css(L, 0.5); c.stroke(); } c.restore();
        if (this.deco.blanket) { const k = this.pop('blanket'); c.save(); c.translate(-12, -76); c.scale(k, k); c.beginPath(); c.moveTo(-50, 0); c.quadraticCurveTo(0, -12, 48, 2); c.lineTo(52, 78); for (let i = 0; i < 5; i++) { const x = 52 - i * 21; c.quadraticCurveTo(x - 10, 98, x - 21, 78); } c.closePath(); c.fillStyle = G.lg(c, 0, 0, 0, 90, '#8f6bff', '#6a45d8'); c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffd257'; c.stroke(); c.fillStyle = '#ffe27a'; for (const [x, y, r] of [[-28, 24, 10], [0, 48, 13], [28, 24, 10], [-30, 64, 7], [32, 62, 7]]) { star(c, x, y, r, 0.5); c.fill(); } c.restore(); }
        if (this.deco.neck) { const k = this.pop('neck'); c.save(); c.translate(84, -66); c.scale(k, k); c.strokeStyle = '#d99a2b'; c.lineWidth = 9; c.beginPath(); c.moveTo(-54, -14); c.quadraticCurveTo(0, 38, 56, 2); c.stroke(); c.strokeStyle = '#ffd35c'; c.lineWidth = 5; c.stroke(); heart(c, 8, 30, 20); c.fillStyle = G.lg(c, 0, 12, 0, 48, '#ff8fc0', '#f0357f'); c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffd35c'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(0, 24, 4.6, 3, -0.6, 0, TAU); c.fill(); c.restore(); }
        headT(() => { c.fillStyle = G.lg(c, 60, -250, 240, -100, css(A), css(A), css(mixc(A, B, 0.5))); headP(); c.fill(); this.face(c); });
        if (this.deco.wings) this.wing(c, false);
      });
      H.draw(c, this.mane);
      local(() => headT(() => this.crown(c)));
      H.draw(c, this.fore);
      local(() => { headT(() => { if (this.deco.wreath) { const k = this.pop('wreath'); c.save(); c.translate(132, -250); c.scale(k, k); [[-46, 10, 13, '#ffd257'], [-26, -2, 15, '#ff8fc4'], [-2, -6, 16, '#ffffff'], [24, -2, 15, '#b79cff'], [46, 10, 13, '#7cd3ff']].forEach(([x, y, r, col], i) => flower(c, x, y, r, col, i === 0 ? '#ff9d3c' : '#ffe27a', 5, i)); c.restore(); } }); if (this.deco.bow) { const k = this.pop('bow'); c.save(); c.translate(-128, -32); c.scale(k, k); bow(c, 0, 0, 26, '#ff5fa2', -0.3); c.restore(); } });
    }
    pop(k) { const t = clamp((this.decoT[k] || 0) * 2.6, 0, 1); return 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2); }
    wing(c, far) {
      const [A, B] = this.coat, a = Math.sin(this.flap) * lerp(0.12, 0.5, this.gallop), k = this.pop('wings'); c.save(); c.translate(far ? 6 : -14, -50); c.scale(k, k); c.rotate(-0.42 - a + (far ? 0.2 : 0)); if (far) c.globalAlpha = 0.8;
      for (let i = 5; i >= 0; i--) { c.save(); c.rotate(-i * 0.21); const L = 132 - i * 13; c.beginPath(); c.moveTo(-6, 6); c.bezierCurveTo(-30, -L * 0.5, -18, -L, 4, -L); c.bezierCurveTo(26, -L, 24, -L * 0.5, 8, 6); c.closePath(); c.fillStyle = G.lg(c, 0, 0, 0, -L, '#ffffff', ['#ffd9ee', '#e6dcff', '#d3ecff'][i % 3]); c.fill(); c.lineWidth = 3.6; c.strokeStyle = '#b79add'; c.stroke(); c.restore(); }
      c.beginPath(); c.ellipse(0, 2, 17, 14, 0, 0, TAU); c.fillStyle = css(mixc(A, B, 0.3)); c.fill(); c.restore();
    }
    face(c) {
      const [, , L] = this.coat, ln = css(L), h = this.happy > 0;
      c.fillStyle = 'rgba(255,120,170,.42)'; c.beginPath(); c.ellipse(166, -132, 19, 12, 0, 0, TAU); c.fill();
      c.fillStyle = css(L, 0.75); c.beginPath(); c.ellipse(240, -160, 4.4, 6.4, 0.3, 0, TAU); c.fill();
      // mouth
      c.lineCap = 'round'; if (this.mouth > 0.06) { const o = this.mouth; c.beginPath(); c.ellipse(222, -122, 19, 17 * o, -0.15, 0, TAU); c.fillStyle = '#a02848'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8aa5'; c.beginPath(); c.ellipse(218, -122 + 13 * o, 13, 9 * o, 0, 0, TAU); c.fill(); c.restore(); c.lineWidth = 4; c.strokeStyle = ln; c.stroke(); } else { c.lineWidth = 5; c.strokeStyle = ln; c.beginPath(); c.moveTo(238, -132); c.quadraticCurveTo(222, -112, 198, -120); c.stroke(); }
      // eye
      c.save(); c.translate(168, -182); const op = h ? 0 : this.blink;
      if (op < 0.12) { c.lineWidth = 7; c.strokeStyle = '#4a2f74'; c.beginPath(); if (h) { c.moveTo(-20, 6); c.quadraticCurveTo(0, -20, 20, 6); } else { c.moveTo(-20, 2); c.quadraticCurveTo(0, 14, 20, 2); } c.stroke(); } else {
        c.save(); c.scale(1, op); c.beginPath(); c.ellipse(0, 0, 22, 29, 0, 0, TAU); c.fillStyle = '#fff'; c.fill(); const dx = this.look[0] * 3, dy = this.look[1] * 4; c.save(); c.clip(); c.beginPath(); c.ellipse(1 + dx, 1 + dy, 19, 26, 0, 0, TAU); c.fillStyle = G.lg(c, 0, -26, 0, 28, '#33206a', '#6d42c8', '#c79bff'); c.fill(); c.beginPath(); c.ellipse(2 + dx, dy, 9, 13, 0, 0, TAU); c.fillStyle = '#1f1245'; c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-5 + dx, -11 + dy, 7, 8.6, 0.3, 0, TAU); c.fill(); c.beginPath(); c.arc(8 + dx, 11 + dy, 3.8, 0, TAU); c.fill(); c.restore();
        c.lineWidth = 6.4; c.strokeStyle = '#3a2460'; c.beginPath(); c.moveTo(-23, -4); c.quadraticCurveTo(-18, -30, 2, -30); c.quadraticCurveTo(20, -29, 23, -8); c.stroke(); c.restore();
      }
      c.lineWidth = 4.6; c.strokeStyle = '#3a2460'; if (op > 0.3 || h) for (const [a, b, d, e] of [[-21, -12, -36, -20], [-15, -23, -27, -35], [-4, -30, -10, -44]]) { c.beginPath(); c.moveTo(a, b * (h ? 0.3 : op)); c.quadraticCurveTo((a + d) / 2 - 3, (b + e) / 2, d, e * (h ? 0.6 : 1)); c.stroke(); }
      c.restore();
    }
    crown(c) { // ear and horn
      const [A, B, L] = this.coat; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(84, -238); c.bezierCurveTo(70, -270, 74, -300, 90, -316); c.bezierCurveTo(110, -304, 122, -276, 118, -246); c.closePath(); c.fillStyle = css(A); c.fill(); c.lineWidth = 5; c.strokeStyle = css(L); c.stroke(); c.beginPath(); c.moveTo(93, -246); c.bezierCurveTo(84, -268, 86, -286, 93, -298); c.bezierCurveTo(104, -288, 109, -268, 108, -250); c.closePath(); c.fillStyle = '#ffb3d1'; c.fill();
      if (this.plume) { c.save(); c.translate(116, -258); for (const [a, l, col] of [[-0.42, 74, light(this.plume, 0.35)], [0.3, 78, light(this.plume, 0.35)], [-0.06, 96, this.plume]]) { c.save(); c.rotate(a + Math.sin(this.t * 3 + a) * 0.06); c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-26, -l * 0.4, -18, -l, 4, -l); c.bezierCurveTo(24, -l * 0.9, 20, -l * 0.35, 0, 6); c.fillStyle = css(col); c.fill(); c.lineWidth = 3.4; c.strokeStyle = css(dark(this.plume, 0.35)); c.stroke(); c.restore(); } c.fillStyle = '#ffd257'; c.beginPath(); c.arc(0, 4, 11, 0, TAU); c.fill(); c.lineWidth = 3.4; c.strokeStyle = '#c47f1c'; c.stroke(); c.restore(); }
      if (!this.horn) return;
      c.save(); c.translate(150, -250); c.rotate(0.44); c.beginPath(); c.moveTo(-17, 8); c.lineTo(0, -104); c.lineTo(17, 8); c.quadraticCurveTo(0, 16, -17, 8); c.closePath(); c.fillStyle = G.lg(c, -17, 0, 17, 0, '#fff3b0', '#ffd24a', '#f0a02e'); c.fill(); c.lineWidth = 4.6; c.strokeStyle = '#c47f1c'; c.stroke(); c.save(); c.clip(); c.lineWidth = 4; c.strokeStyle = 'rgba(200,120,20,.55)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-20, 2 - i * 21); c.quadraticCurveTo(0, 6 - i * 21, 20, -10 - i * 21); c.stroke(); } c.restore();
      const q = 0.5 + 0.5 * Math.sin(this.t * 3); twinkle(c, 0, -106, 16 + q * 8, 0.6 + 0.4 * q, '#fff'); c.restore();
    }
  }
  G.Unicorn = Unicorn;
  const mixc = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  App.register({
    id: 'unicorn',
    name: 'اليونيكورن السحري',
    emoji: '🦄',
    colors: ['#d6c6ff', '#a98bf5', '#6f52c4'],
    bg: '#d9ecff',
    cat: 'girls',
    rank: 4,
    start(g) {
      const puffs = new G.Puffs(320);
      let u = null, nUni = Math.floor(rand(0, 4)), tool = null, color = COLORS[0], done = {}, busy = true, scene = 'field', eaten = 0, bites = [], junk = [], tSound = 0, tCheck = 0, still = 0, stopTune = null;
      let front = 1, trail = [], stars = [], got = 0, uy = 0, ty = null, scroll = 0, landed = false, sky = 0, clouds = [], touched = 0;
      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const T = G.tray(g, TOOLS.map((t) => ({ ...t, draw: (c) => (t.k === 'brush' ? G.TOOL.brush(c) : t.k === 'spray' ? G.TOOL.spray(c, { color: color.c }) : t.k === 'deco' ? decoPic(c, 'wreath') : c.drawImage(FX.emojiImg('🍎'), -42, -42, 84, 84)) })), choose);
      const Sh = G.shelf(g);
      const go = G.button(g, { k: 'fly', n: 'هيا نطير', draw: flyPic }, fly, 'gl-cam');
      g.root.append(go);

      function decoPic(c, k) {
        if (k === 'wreath') { [[-32, 8, 13, '#ffd257'], [-16, -6, 15, '#ff8fc4'], [4, -10, 15, '#7cd3ff'], [24, -4, 14, '#b79cff'], [36, 12, 12, '#ff9d5c']].forEach(([x, y, r, col], i) => flower(c, x, y, r, col, '#ffe27a', 5, i)); c.strokeStyle = '#6fbf5a'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-38, 22); c.quadraticCurveTo(0, 2, 40, 26); c.stroke(); } else if (k === 'neck') { c.strokeStyle = '#d99a2b'; c.lineWidth = 9; c.beginPath(); c.moveTo(-34, -30); c.quadraticCurveTo(-26, 12, 0, 14); c.quadraticCurveTo(26, 12, 34, -30); c.stroke(); c.strokeStyle = '#ffd35c'; c.lineWidth = 5; c.stroke(); heart(c, 0, 22, 20); c.fillStyle = '#ff4f93'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#ffd35c'; c.stroke(); } else if (k === 'blanket') { c.beginPath(); c.moveTo(-40, -32); c.lineTo(40, -32); c.lineTo(42, 24); for (let i = 0; i < 4; i++) { const x = 42 - i * 21; c.quadraticCurveTo(x - 10, 44, x - 21, 24); } c.closePath(); c.fillStyle = '#7a55e6'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#ffd257'; c.stroke(); c.fillStyle = '#ffe27a'; for (const [x, y, r] of [[-20, -10, 10], [18, -12, 10], [0, 12, 12]]) { star(c, x, y, r, 0.5); c.fill(); } } else if (k === 'bow') bow(c, 0, -2, 38, '#ff5fa2', 0); else if (k === 'marks') { heart(c, -14, -8, 22); c.fillStyle = '#ff6fb5'; c.fill(); star(c, 20, 14, 22, 0.5); c.fillStyle = '#ffc52e'; c.fill(); } else { c.save(); c.scale(0.44, 0.44); c.translate(0, 60); for (const s of [-1, 1]) { c.save(); c.scale(s, 1); c.rotate(0.5); for (let i = 5; i >= 0; i--) { c.save(); c.rotate(i * 0.24); const L = 120 - i * 12; c.beginPath(); c.moveTo(-6, 6); c.bezierCurveTo(-28, -L * 0.5, -18, -L, 4, -L); c.bezierCurveTo(26, -L, 24, -L * 0.5, 8, 6); c.closePath(); c.fillStyle = ['#ffd9ee', '#e6dcff', '#d3ecff'][i % 3]; c.fill(); c.lineWidth = 5; c.strokeStyle = '#b79add'; c.stroke(); c.restore(); } c.restore(); } c.restore(); }
      }
      function flyPic(c) { c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.fillStyle = G.lg(c, 0, -43, 0, 43, '#6cc6ff', '#d6f1ff'); c.fill(); c.save(); c.clip(); P.rainbowArc(c, 0, 26, 38, 6.4); P.cloud(c, -26, 30, 11, '#fff'); P.cloud(c, 26, 30, 11, '#fff'); c.restore(); star(c, 0, 14, 13, 0.5); c.fillStyle = '#ffd23f'; c.fill(); c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.lineWidth = 4; c.strokeStyle = G.LN; c.stroke(); }

      // ---------- layout ----------
      function layout(S) {
        T.layout(S, S.land ? 112 : 100, S.land); const r = Sh.room(S, T.top, 8), cs = clamp(S.min * 0.16, 62, 124);
        go.style.cssText = S.land ? `--gs:${cs}px;left:${T.w + 10}px;bottom:${S.bot + 4}px` : `--gs:${cs}px;left:${12 + S.ins.left}px;top:${S.top + 6}px`; go.redraw(cs);
        if (scene === 'field') {
          const x0 = S.land ? T.w + 6 : 4, x1 = S.land ? S.W - Sh.size * 2 - 44 - S.ins.right : S.W - 4, y0 = S.top + 4, y1 = S.land ? S.H - S.bot - 8 : T.top - r.h - 6;
          S.s = Math.min((x1 - x0) / (S.land ? 540 : 572), (y1 - y0) / 520); S.cx = (x0 + x1) / 2 + (S.land ? 4 : -6) * S.s; S.cy = y0 + (y1 - y0) / 2 + 92 * S.s; S.ground = S.cy + 148 * S.s;
        } else { S.s = Math.min(S.H * 0.44, S.W * 0.52) / 500; S.cx = S.W * (S.land ? 0.27 : 0.34); S.cy = S.H * 0.55; }
        if (u) { u.x = S.cx / S.s; u.y = S.cy / S.s; u.H.ready = false; uy = u.y; trail = []; }
        Sh.relayout();
      }
      function back(c, S) {
        const { W, H } = S, m = S.min;
        if (scene === 'sky') { P.sky(c, W, H, '#5b7bf0', '#9fb8ff', '#ffc9ec', '#ffe9c4'); for (let i = 0; i < 34; i++) twinkle(c, W * P.rnd(i), H * 0.5 * P.rnd(i + 30), m * (0.006 + 0.012 * P.rnd(i + 9)), 0.8, '#fff'); P.rainbowArc(c, W * 0.62, H * 1.06, Math.min(W * 0.62, H * 0.86), m * 0.032, 0.5); return; }
        P.sky(c, W, H, '#8fd0ff', '#dff3ff', '#ffe3f3'); const gy = S.ground - 40 * S.s;
        P.rainbowArc(c, W * 0.5, gy + m * 0.05, Math.min(W * 0.52, gy - S.top + m * 0.02), m * 0.03, 0.62);
        P.cloud(c, W * 0.16, S.top + m * 0.09, m * 0.055, '#fff'); P.cloud(c, W * 0.84, S.top + m * 0.13, m * 0.06, '#fff');
        P.castle(c, W * 0.82, gy + 4, m * 0.28, '#c9b3f5', '#fff3c4');
        c.fillStyle = '#b5e8a0'; c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy - m * 0.06); c.bezierCurveTo(W * 0.3, gy - m * 0.13, W * 0.6, gy + m * 0.03, W, gy - m * 0.05); c.lineTo(W, H); c.fill();
        c.fillStyle = G.lg(c, 0, gy, 0, H, '#97db83', '#6cc367'); c.beginPath(); c.moveTo(0, H); c.lineTo(0, gy + m * 0.02); c.quadraticCurveTo(W * 0.5, gy - m * 0.04, W, gy + m * 0.03); c.lineTo(W, H); c.fill();
        for (let i = 0; i < 26; i++) { const y = lerp(gy + m * 0.05, H, P.rnd(i + 11)); flower(c, W * P.rnd(i), y, m * lerp(0.011, 0.024, (y - gy) / (H - gy)), ['#ff8fc4', '#ffffff', '#ffd257', '#b79cff', '#7cd3ff'][i % 5], i % 5 === 2 ? '#ff9d3c' : '#ffe27a', 5, i); }
        P.shroom(c, W * 0.07, gy + m * 0.13, m * 0.1, '#ff6b9d'); P.shroom(c, W * 0.93, gy + m * 0.15, m * 0.12, '#a978f5');
      }

      // ---------- a new unicorn ----------
      function arrive() {
        u = new Unicorn(COATS[nUni++ % COATS.length]); done = {}; eaten = 0; bites = []; tool = null; busy = true; got = 0; stars = []; trail = []; touched = 0; puffs.a.length = 0;
        junk = [['🍃', 0], ['🍂', 2], ['🌿', 4], ['🐞', 1]].map(([ch, k], i) => ({ ch, k: i === 3 ? u.tail[1] : u.mane[k], i: 4 + (i % 3), hp: 1 }));
        T.reset(); Sh.hide(); go.classList.remove('hint'); g.root.classList.remove('gl-off'); g.progress(0, STEPS.length); S.size(); u.hopV = 420; u.happy = 1; Sound.sparkle();
        g.say('أهلاً! هذا يونيكورن صغير! ' + STEPS[0].ask);
        g.timeout(() => { busy = false; T.hint('brush'); poke(); }, 900);
      }
      const next = () => STEPS.find((s) => !done[s.k]);
      const wp = (part, x, y) => { const p = u.at(part, x, y); return [p[0] * S.s, p[1] * S.s]; };
      function finish(k) {
        if (done[k]) return; done[k] = true; T.done(STEPS.find((s) => s.k === k).tool); g.progress(STEPS.filter((s) => done[s.k]).length, STEPS.length);
        Sound.good(); u.hopV = 480; u.happy = 1.6; const p = wp('head', 140, -180); FX.burst(p[0], p[1], { count: 24, speed: 460, colors: ['#ff8fc8', '#ffe27a', '#fff', '#c7a4ff'] });
        const s = next();
        g.timeout(() => { if (busy) return; if (s) { g.say(G.cheer() + ' ' + s.ask); T.hint(s.tool); } else { g.say('هيا نطير فوق قوس قزح!'); go.classList.add('hint'); } }, 700); poke();
      }
      const poke = g.idle(10000, () => {
        if (busy || S.ptr.size) return;
        if (scene === 'sky') { g.say('اجمعي النجوم!'); return; }
        const s = next(); if (s) { g.say(s.ask); if (tool !== s.tool) T.hint(s.tool); else if (s.tool !== 'brush' && s.tool !== 'spray') Sh.hint((s.tool === 'food' ? FOOD : DECO)[Math.floor(rand(0, 6))].k); } else { g.say('هيا نطير فوق قوس قزح!'); go.classList.add('hint'); }
      });
      const sparks = (x, y, n, sp = 220) => { for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-sp, sp), vy: rand(-sp * 1.2, sp * 0.2), g: 360, r: rand(6, 14) * Math.max(0.8, S.s), col: pick(['#ffe27a', '#fff', '#ff9ccb', '#b48cff']), al: 1, life: rand(0.6, 1.2), vr: rand(-5, 5) }); };

      function choose(it) {
        if (busy) return; poke(); still = 0; Sound.tap(); T.hint(null); tool = it.k; T.select(it.k); g.say(it.n);
        const cols = S.land ? 2 : 1;
        if (it.k === 'spray') Sh.show(COLORS.map((q) => ({ ...q, draw: (c) => G.ICON.color(c, q.c) })), (q) => { color = q; Sound.pop(); g.say(q.n); T.redraw('spray'); poke(); }, { on: color.k, cols });
        else if (it.k === 'deco') Sh.show(DECO.map((q) => ({ ...q, draw: (c) => decoPic(c, q.k) })), (q, b) => wear(q, b), { cols });
        else if (it.k === 'food') Sh.show(FOOD.map((q) => ({ ...q, draw: (c) => c.drawImage(FX.emojiImg(q.k), -42, -42, 84, 84) })), (q, b) => feed(q, b), { cols });
        else Sh.hide();
        if (it.k === 'deco') Sh.buttons.forEach((b, i) => b.classList.toggle('on', !!u.deco[DECO[i].k]));
      }
      function wear(q, b) {
        if (busy) return; poke(); const on = !u.deco[q.k]; u.deco[q.k] = on; u.decoT[q.k] = 0; Sh.buttons.forEach((x, i) => x.classList.toggle('on', !!u.deco[DECO[i].k]));
        if (!on) { Sound.drop(); return; }
        Sound.pop(); Sound.sparkle(); g.say(q.n); u.happy = 1.3; const at = { wreath: ['head', 132, -250], neck: ['neck', 90, -46], blanket: ['body', -12, -40], bow: ['body', -128, -32], marks: ['body', -40, -6], wings: ['body', -30, -110] }[q.k], p = wp(...at); sparks(p[0], p[1], 16); if (q.k === 'wings') u.hopV = 620;
        g.timeout(() => finish('deco'), 1500);
      }
      function feed(q, b) {
        if (busy || bites.length) return; poke(); b.classList.remove('on'); g.say(q.n); Sound.pick(); const r = b.getBoundingClientRect(), o = S.fg.getBoundingClientRect(); u.mouthTo = 1; u.nodTo = 0.06;
        bites.push({ ch: q.k, x0: r.left + r.width / 2 - o.left, y0: r.top + r.height / 2 - o.top, t: 0, left: 1 });
      }

      // ---------- fingers ----------
      const nearUni = (p) => { const x = p.x / S.s - u.x, y = p.y / S.s - u.y; return Math.hypot(x, y) < 130 || Math.hypot(x - 140, y + 170) < 110; };
      function down(p) {
        if (busy || !u) return; poke(); still = 0;
        if (scene === 'sky') { ty = p.y / S.s; touched++; return; }
        if (!tool || tool === 'deco' || tool === 'food') { if (nearUni(p)) { u.hopV = u.hop > 0 ? 0 : 420; u.happy = 1.1; Sound.pop(); G.chime(pick([79, 83, 86]), 0.16); sparks(p.x, p.y, 8); } if (!tool) { const s = next(); if (s) { T.hint(s.tool); g.say(s.ask); } } }
      }
      function move(p) { if (scene === 'sky' && !busy) { ty = p.y / S.s; still = 0; } }
      function up() { poke(); }
      const buzz = (every, fn) => { if (S.t - tSound > every) { tSound = S.t; fn(); } };
      function work(p) {
        const s = S.s, x = p.x / s, y = p.y / s, vx = p.vx / s, vy = p.vy / s, spd = Math.hypot(vx, vy), H = u.H;
        if (tool === 'brush') {
          const n = H.brush(x, y, vx, vy, 74); if (spd < 1.5 || !n) return;
          buzz(0.11, () => Sound.noise({ dur: 0.1, vol: 0.12, freq: rand(2600, 3800), q: 1.6 })); if (Math.random() < 0.35) puffs.add({ kind: 'twinkle', x: p.x + rand(-34, 34) * s, y: p.y + rand(-34, 34) * s, r: rand(7, 14) * s, col: '#fff', life: 0.6, vy: 20 });
          for (let i = junk.length - 1; i >= 0; i--) { const j = junk[i], q = Math.min(j.i, j.k.m - 1) * 3; if (Math.hypot(j.k.p[q] - x, j.k.p[q + 1] - y) < 80) { j.hp -= 0.06; if (j.hp <= 0) { junk.splice(i, 1); puffs.add({ kind: 'emoji', ch: j.ch, x: j.k.p[q] * s, y: j.k.p[q + 1] * s, vx: rand(-220, 220), vy: -320, g: 900, r: 16 * s, life: 1.4, vr: rand(-5, 5), al: 1 }); Sound.pop(); } } }
        } else if (tool === 'spray') {
          if (color.c === 'rainbow') { const V = G.RAINBOW.map(rgb); H.near(x, y, 74, (k, i, f) => { const v = V[Math.min(5, Math.floor((i / k.n) * 6.2))], w = k.col[i], a = 0.3 * (0.4 + f); for (let j = 0; j < 3; j++) w[j] = lerp(w[j], v[j], a); }); } else H.dye(x, y, color.c, 74, 0.26);
          const col = color.c === 'rainbow' ? pick(G.RAINBOW) : color.c; for (let i = 0; i < 3; i++) puffs.add({ x: p.x + rand(-16, 16) * s, y: p.y + rand(-16, 16) * s, vx: rand(-70, 70), vy: rand(-60, 60), r: 5 * s, r1: rand(15, 26) * s, col: css(light(col, 0.25)), al: 0.34, life: 0.5 }); buzz(0.1, () => Sound.noise({ dur: 0.16, vol: 0.12, freq: 4800, q: 0.7, type: 'highpass' }));
        }
      }
      function check() {
        let mess = 0; for (const k of u.H.locks) mess += k.mess; mess /= u.H.locks.length;
        if (!done.comb && mess < 0.2) { u.H.locks.forEach((k) => { k.mess = 0; k.shine = 1; }); junk = []; finish('comb'); }
        if (!done.dye) { let n = 0, a = 0; for (const k of u.H.locks) for (let i = 0; i < k.n; i++) { a++; const v = k.col[i]; if (Math.abs(v[0] - 240) + Math.abs(v[1] - 228) + Math.abs(v[2] - 255) > 90) n++; } if (n / a > 0.62) finish('dye'); }
      }

      // ---------- the flight ----------
      function fly() {
        if (busy || scene === 'sky') return;
        if (!STEPS.some((s) => done[s.k])) { const s = next(); g.say(s.ask); T.hint(s.tool); Sound.tap(); return; }
        busy = true; T.reset(); Sh.hide(); tool = null; go.classList.remove('hint'); g.root.classList.add('gl-off'); Sound.good(); u.happy = 1; u.H.locks.forEach((k) => { k.mess = 0; }); junk = [];
        if (!u.deco.wings) { u.deco.wings = true; u.decoT.wings = 0; g.say('أجنحة سحرية!'); Sound.sparkle(); const p = wp('body', -30, -110); sparks(p[0], p[1], 24); }
        g.timeout(() => G.curtain(g, () => {
          scene = 'sky'; puffs.a.length = 0; S.size(); u.gallop = 1; ty = null; still = 0; got = 0; g.progress(0, 10); scroll = 0; landed = false; const V = S.min * 0.36; sky = V;
          stars = Array.from({ length: 10 }, (_, i) => ({ x: S.W + 120 + i * V * 1.35, k: i * 0.95 + rand(-0.2, 0.2) }));
          clouds = Array.from({ length: 9 }, (_, i) => ({ x: rand(0, S.W), y: S.H * rand(0.2, 0.98), r: S.min * rand(0.04, 0.09), z: rand(0.3, 0.9) }));
          stopTune = G.music(g, 'waltz', 0.34, 0.1);
        }, () => { busy = false; g.say('هيا نطير! اسحبي إصبعك إلى الأعلى والأسفل!'); poke(); }), 1300);
      }
      const starY = (s) => S.top + (S.H - S.top) * (0.5 + 0.34 * Math.sin(s.k));
      function collect(s) {
        got++; g.progress(got, 10); G.chime([74, 76, 78, 79, 81, 83, 85, 86, 88, 90][got - 1], 0.3); Sound.sparkle(); sparks(s.x, starY(s), 14, 300); u.happy = 0.7;
        if (got < 10) g.say(App.NUMS[got] + '!'); else { g.say('عشر نجوم! رائع!'); busy = true; ty = (S.H * 0.5) / S.s; Sound.good(); g.timeout(finale, 1500); }
      }
      function finale() {
        if (stopTune) stopTune(); u.happy = 9;
        g.timeout(() => {
          const w = Math.min(S.W, 640 * S.s), h = Math.min(S.H - S.top, 560 * S.s), x = clamp(u.x * S.s - w / 2, 0, S.W - w), y = clamp(u.y * S.s - h * 0.62, S.top * 0.4, S.H - h);
          G.photo(g, S, { rect: { x, y, w, h }, text: pick(WOW), then: () => G.curtain(g, () => { scene = 'field'; arrive(); }) });
        }, 300);
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!u) return; still += dt; puffs.step(dt); const p = [...S.ptr.values()][0];
        if (scene === 'field') {
          u.gallop = 0; u.lean = 0; u.H.wind = null; if (p && !busy && (tool === 'brush' || tool === 'spray')) work(p);
          if (p) u.look = [clamp((p.x / S.s - u.x - 168) / 200, -1, 1), clamp((p.y / S.s - u.y + 182) / 200, -1, 1)]; else u.look = [lerp(u.look[0], 0, dt * 3), lerp(u.look[1], 0, dt * 3)];
          if ((tCheck += dt) > 0.25) { tCheck = 0; if (!busy) check(); }
          for (let i = bites.length - 1; i >= 0; i--) { const b = bites[i]; b.t += dt; if (b.t > 0.55 && !b.ate) { b.ate = true; u.mouthTo = 0; u.chew = 1.5; u.nodTo = 0; for (let j = 0; j < 3; j++) g.timeout(() => { Sound.chomp(); b.left -= 0.34; const m = wp('head', 232, -120); for (let q = 0; q < 6; q++) puffs.add({ x: m[0], y: m[1], vx: rand(-90, 130), vy: rand(-140, 20), g: 700, r: rand(3, 6) * S.s, col: { '🍎': '#ff5a5a', '🥕': '#ff9138', '🍰': '#ffd0e0', '🍓': '#ff4f6f', '🍉': '#ff6b7a', '🍭': '#ff9ccb' }[b.ch], al: 1, life: 0.6 }); }, j * 420); } if (b.t > 2.1) { bites.splice(i, 1); eaten++; u.happy = 1.4; const m = wp('head', 150, -200); for (let j = 0; j < 6; j++) puffs.add({ kind: 'heart', x: m[0] + rand(-50, 50), y: m[1], vx: rand(-30, 30), vy: rand(-150, -70), r: rand(8, 15) * S.s, col: pick(['#ff5f9e', '#ff9ccb']), al: 1, life: 1.3 }); if (eaten >= 3 && !done.feed) { g.say('شكراً! لقد شبعت!'); g.timeout(() => finish('feed'), 1500); } else g.say('لذيذ!'); } }
        } else {
          scroll += dt * sky; front = clamp(front + (got >= 10 ? -dt * 1.6 : dt * 2), 0, 1); const y0 = (S.top + 130 * S.s) / S.s, y1 = (S.H - 150 * S.s) / S.s; const want = clamp(ty == null ? (S.H * (0.55 + 0.06 * Math.sin(S.t * 1.5))) / S.s : ty + 40, y0, y1), old = uy; uy = lerp(uy, want, 1 - Math.exp(-dt * 5)); const vy = (uy - old) / Math.max(dt, 0.001);
          u.y = uy + Math.sin(S.t * 5) * 5; u.lean = lerp(u.lean, clamp(vy / 1700, -0.32, 0.32), 1 - Math.exp(-dt * 8)); u.gallop = 1; u.look = [0.5, 0];
          u.H.wind = (x, y, z, k, i) => { const n = Math.sin(S.t * 9 + k.ph * 4 + i * 0.6); return [-7200 * (0.7 + 0.3 * n), -2600 + n * 1900 - vy * 1.2, 0]; };
          trail.forEach((q) => { q.x -= sky * dt; }); const t0 = wp('body', -60, 30); trail.push({ x: t0[0], y: t0[1] }); while (trail.length && trail[0].x < -80) trail.shift(); if (trail.length > 260) trail.shift();
          const m = wp('head', 150, -150), b = wp('body', 20, -20), reach = 118 * S.s + S.min * 0.05;
          for (let i = stars.length - 1; i >= 0; i--) { const s = stars[i]; s.x -= sky * dt; const y = starY(s), d = Math.min(Math.hypot(s.x - m[0], y - m[1]), Math.hypot(s.x - b[0], y - b[1])); if (d < reach && got < 10) { stars.splice(i, 1); collect(s); } else if (s.x < -60) { s.x = Math.max(S.W + 60, ...stars.map((q) => q.x + sky * 1.35)); s.k = rand(0, 6); } }
          for (const q of clouds) { q.x -= sky * q.z * dt; if (q.x < -q.r * 3) { q.x = S.W + q.r * 3; q.y = S.H * rand(0.2, 0.98); } }
          if (Math.random() < 0.5) puffs.add({ kind: pick(['twinkle', 'star']), x: t0[0] + rand(-20, 20), y: t0[1] + rand(-50, 50) * S.s, vx: -sky * rand(0.5, 0.9), vy: rand(-30, 30), r: rand(5, 11) * Math.max(0.7, S.s), col: pick(['#fff', '#ffe27a', '#ffb3dd']), al: 0.95, life: 0.9, vr: 3 });
        }
        u.update(dt);
      }
      function draw(c) {
        if (!u) return; const s = S.s;
        if (scene === 'sky') {
          clouds.filter((q) => q.z < 0.62).forEach((q) => P.cloud(c, q.x, q.y, q.r, 'rgba(255,255,255,.6)'));
          if (trail.length > 2) { const w = 15 * s; c.lineJoin = 'round'; c.lineCap = 'butt'; G.RAINBOW.forEach((k, i) => { c.beginPath(); trail.forEach((q, j) => { const y = q.y + (i - 2.5) * w + Math.sin(j * 0.12 - S.t * 5) * 5 * s; j ? c.lineTo(q.x, y) : c.moveTo(q.x, y); }); c.lineWidth = w + 1; c.strokeStyle = k; c.globalAlpha = 0.9; c.stroke(); }); c.globalAlpha = 1; }
          for (const q of stars) { if (q.x > S.W + 60) continue; G.smileStar(c, q.x, starY(q), S.min * 0.05, S.t, q.k); }
        } else { c.fillStyle = 'rgba(40,90,50,.22)'; c.beginPath(); c.ellipse(S.cx - 6 * s, S.ground, (150 - u.hop * 0.2) * s, 17 * s, 0, 0, TAU); c.fill(); }
        c.save(); c.scale(s, s); u.draw(c);
        for (const j of junk) { const i = Math.min(j.i, j.k.m - 1) * 3; c.save(); c.translate(j.k.p[i], j.k.p[i + 1]); c.rotate(Math.sin(S.t * 2 + j.i) * 0.2); c.drawImage(FX.emojiImg(j.ch), -18, -18, 36, 36); c.restore(); }
        c.restore();
        for (const b of bites) { if (b.left < 0.05) continue; const k = ease(clamp(b.t / 0.55, 0, 1)), m = wp('head', 246, -122), z = 62 * s * lerp(1.1, 1, k), x = lerp(b.x0, m[0], k), y = lerp(b.y0, m[1], k) - Math.sin(k * Math.PI) * S.min * 0.12; c.save(); c.beginPath(); c.rect(x - z / 2 + z * (1 - b.left), y - z, z, z * 2); c.clip(); c.drawImage(FX.emojiImg(b.ch), x - z / 2, y - z / 2, z, z); c.restore(); }
        if (scene === 'sky' && front > 0.02) clouds.filter((q) => q.z >= 0.62).forEach((q) => P.cloud(c, q.x, Math.max(q.y, S.H * 0.93) + (1 - front) * S.min * 0.4, q.r * 1.3, 'rgba(255,255,255,.92)'));
        puffs.draw(c);
        const p = [...S.ptr.values()][0], sz = clamp(S.min * 0.13, 46, 92);
        if (scene === 'field') {
          if (p && !busy && (tool === 'brush' || tool === 'spray')) { c.save(); c.translate(p.x, p.y); const k = clamp(s * 1.05, 0.75, 1.6); c.scale(k, k); if (tool === 'brush') { c.rotate(0.15); c.translate(26, 22); c.scale(1.15, 1.15); G.TOOL.brush(c); } else { c.translate(30, 26); G.TOOL.spray(c, { color: color.c }); } c.restore(); }
          if (!busy && !p && still > 3 && ((tool === 'brush' && !done.comb) || (tool === 'spray' && !done.dye))) { const L = tool === 'brush' ? u.H.locks.reduce((a, b) => (b.mess > a.mess ? b : a)) : u.H.locks.find((k) => { const v = k.col[k.n >> 1]; return Math.abs(v[0] - 240) + Math.abs(v[1] - 228) + Math.abs(v[2] - 255) < 60; }) || u.mane[2], q = (L.m - 2) * 3; G.hand(c, S.t, sz, L.p[3] * s, L.p[4] * s, L.p[q] * s, L.p[q + 1] * s); }
        } else if (!busy && still > 2.6) G.hand(c, S.t, sz, S.W * 0.7, S.H * 0.36, S.W * 0.7, S.H * 0.74);
      }

      if (App.debug) App.debug.unicorn = { S, T, Sh, get u() { return u; }, get done() { return done; }, get busy() { return busy; }, get scene() { return scene; }, get stars() { return stars.map((s) => [s.x, starY(s)]); }, get got() { return got; } };
      arrive();
      S.run();
    },
  });
})();
