/* 75 — العناية بالبيبي: the baby thinks of what it needs; she finds it, then feeds, plays, washes, dresses and rocks it to sleep. */
(() => {
  const { rand, pick, shuffle, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, ease, css, light, dark, star, heart, bow, twinkle } = Doll.util;
  const G = App.Girls, { rr, lg, body, LN } = G, P = G.PAINT;

  // what the baby can need: what we hear, how it is done, what we hear afterwards
  const NEEDS = {
    milk: { ask: 'البيبي جائع! ماذا نعطيه؟', how: 'قرّبي الرضّاعة من فمه!', end: 'شبع البيبي!' },
    play: { ask: 'البيبي يريد أن يلعب!', how: 'اختاري لعبة وهُزّيها!', end: 'البيبي سعيد جداً!' },
    bath: { ask: 'البيبي متّسخ! حان وقت الحمّام!', how: 'نظّفيه بالإسفنجة!', end: 'صار نظيفاً ولامعاً!' },
    dress: { ask: 'البيبي بردان! لبّسيه البيجاما!', how: 'اختاري البيجاما!', end: 'ما أجمل البيجاما!' },
    sleep: { ask: 'البيبي نعسان! نوّميه في سريره!', how: 'هُزّي السرير يميناً ويساراً!', end: 'هدوء! نام البيبي!' },
  };
  const TOYS = [{ k: 'rattle', n: 'خشخيشة!' }, { k: '🧸', n: 'دب!' }, { k: '🦆', n: 'بطة!' }, { k: '⚽', n: 'كرة!' }];
  const SUITS = [
    { k: 'bunny', n: 'أرنب!', a: '#ffc9df', b: '#fff6fa', l: '#c9749f' }, { k: 'bear', n: 'دب!', a: '#cf9f6f', b: '#f8e4c8', l: '#855838' }, { k: 'duck', n: 'بطة!', a: '#ffe066', b: '#fff8d6', l: '#c98f22' },
    { k: 'cat', n: 'قطة!', a: '#bdb6e2', b: '#f3f0fd', l: '#7168a6' }, { k: 'frog', n: 'ضفدع!', a: '#90dc7c', b: '#e8fbdf', l: '#46934a' }, { k: 'uni', n: 'يونيكورن!', a: '#ffffff', b: '#ffe4f3', l: '#ad90d4' },
  ];
  const BASE = { k: 'base', a: '#ffffff', b: '#ff9ccb', l: '#c79bbb', bare: true }, TOWEL = { k: 'towel', a: '#ffffff', b: '#a9d8ff', l: '#8fb0d6' };
  const BABIES = [{ skin: 'fair', eyes: '#3f86d6', hair: '#d99a45', bow: '#ff7fbb' }, { skin: 'tan', eyes: '#6b4226', hair: '#3a2624' }, { skin: 'deep', eyes: '#5b3a26', hair: '#2c1d22', bow: '#ffc53d' }, { skin: 'warm', eyes: '#3f8f5a', hair: '#b0522f' }];
  Object.assign(Doll.POSES, {
    bRest: { aL: 0.75, bL: -1.1, aR: 0.75, bR: -1.1 }, bUp: { aL: 2.2, bL: 0.35, aR: 2.2, bR: 0.35 }, bHold: { aL: 0.95, bL: -2.75, aR: 1, bR: -3 }, bClap: { aL: 0.35, bL: -2.05, aR: 0.35, bR: -2.05 }, bRub: { aL: 0.7, bL: -1.2, aR: 2.3, bR: 1.7 }, bRim: { aL: 0.95, bL: 0.35, aR: 0.95, bR: 0.35 }, bTuck: { aL: 0.42, bL: -2.12, aR: 0.42, bR: -2.12 },
  });

  // ---------- the baby: units, sitting; 0,0 = middle of the head, the feet end at 262 ----------
  class Baby {
    constructor(o) { this.o = o; const d = (this.d = new Doll({ skin: o.skin, eyes: o.eyes, hair: null })); d.setPose('bRest'); d.pose = { ...Doll.POSES.bRest }; this.wear = BASE; this.t = 0; this.kick = 0; this.pop = 1; this.shiver = 0; this.dirt = []; this.foam = []; }
    update(dt) { this.t += dt; this.kick = Math.max(0, this.kick - dt * 0.8); this.pop = Math.min(1, this.pop + dt * 2.4); this.d.update(dt); const d = this.d; if (d.poseName === 'rest') d.setPose(this.idle || 'bRest'); if (this.clap > 0) { this.clap -= dt; d.goal = { ...Doll.POSES.bClap }; d.goal.bL = d.goal.bR = -2.05 - 0.36 * Math.sin(this.t * 19); d.poseSpeed = 24; if (this.clap <= 0) d.setPose(this.idle || 'bRest'); } }
    arm(s) { const p = this.d.pose, a = s < 0 ? p.aL : p.aR, b = s < 0 ? p.bL : p.bR, S = [s * 60, 122], E = [S[0] + s * 44 * Math.sin(a), S[1] + 44 * Math.cos(a)]; return [S, E, [E[0] + s * 50 * Math.sin(a + b), E[1] + 50 * Math.cos(a + b)]]; }
    limb(c, pts, w, col, ln) { this.d.limb(c, pts, w, col, ln); }
    drawArms(c) {
      const [sk, , ln] = this.d.skin, W = this.wear, sl = W.bare ? null : W;
      for (const s of [-1, 1]) {
        const [A, E, H] = this.arm(s); c.fillStyle = css(sk); c.strokeStyle = css(ln);
        this.limb(c, [A, E, H], 31, css(sk), ln); // skin first, then the sleeve
        c.save(); c.translate(H[0], H[1]); c.rotate(Math.atan2(H[1] - E[1], H[0] - E[0])); c.lineWidth = 2.4; c.beginPath(); c.ellipse(4, -s * -11, 9, 7, 0.5 * s, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.ellipse(7, 0, 19, 17, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 1.8; c.lineCap = 'round'; for (const k of [-6, 0, 6]) { c.beginPath(); c.moveTo(17, k); c.lineTo(23, k * 1.05); c.stroke(); } c.restore();
        if (sl) { const q = [lerp(E[0], H[0], 0.72), lerp(E[1], H[1], 0.72)]; this.limb(c, [A, E, q], 37, W.a, W.l); this.patch(c, A, E, 33, W.a, s); const an = Math.atan2(H[1] - E[1], H[0] - E[0]); c.save(); c.translate(q[0], q[1]); c.rotate(an); rr(c, 8, -22, 14, 44, 7); c.fillStyle = W.b; c.fill(); c.lineWidth = 2.8; c.strokeStyle = W.l; c.stroke(); c.restore(); } else if (W.k === 'base' && !this.nude) { const q = [lerp(A[0], E[0], 0.55), lerp(A[1], E[1], 0.55)]; this.limb(c, [A, q], 38, W.a, W.l); this.patch(c, A, q, 34, W.a, s); }
      }
    }
    patch(c, A, E, w, col, s) { // hides the outline where a sleeve joins the body
      c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(A[0] - s * 10, A[1] + 3); c.lineTo(lerp(A[0], E[0], 0.3), lerp(A[1], E[1], 0.3)); c.stroke();
    }
    drawBody(c) {
      const [sk, sk2, ln] = this.d.skin, W = this.wear, nude = this.nude;
      const path = () => { c.beginPath(); c.moveTo(-40, 88); c.bezierCurveTo(-76, 102, -94, 160, -90, 206); c.bezierCurveTo(-86, 246, -40, 252, 0, 252); c.bezierCurveTo(40, 252, 86, 246, 90, 206); c.bezierCurveTo(94, 160, 76, 102, 40, 88); c.closePath(); };
      path(); c.lineJoin = 'round'; c.lineWidth = 5.4; c.strokeStyle = nude ? css(ln) : W.l; c.stroke(); c.fillStyle = nude ? lg(c, 0, 90, 0, 250, css(sk), css(sk2)) : lg(c, 0, 90, 0, 252, css(light(W.a, 0.2)), css(W.a), css(dark(W.a, 0.07))); c.fill();
      if (nude) return;
      if (W.k === 'base') { c.save(); path(); c.clip(); c.fillStyle = 'rgba(255,190,220,.5)'; for (const [x, y] of [[-58, 150], [-26, 214], [34, 214], [62, 150], [-64, 205], [66, 205]]) { heart(c, x, y, 8); c.fill(); } c.restore(); heart(c, 0, 172, 22); c.fillStyle = W.b; c.fill(); } else if (W.k === 'towel') { c.beginPath(); c.moveTo(-60, 108); c.quadraticCurveTo(-6, 170, 82, 190); c.lineWidth = 9; c.strokeStyle = W.b; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(56, 106); c.quadraticCurveTo(34, 140, 18, 156); c.stroke(); } else {
        c.beginPath(); c.ellipse(0, 186, 48, 54, 0, 0, TAU); c.fillStyle = W.b; c.fill(); c.fillStyle = W.l; for (const y of [150, 182, 214]) { c.beginPath(); c.arc(0, y, 5.4, 0, TAU); c.fill(); }
        if (W.k === 'uni') { const V = ['#ff9ccb', '#ffd257', '#8fdc7b', '#7cc8ff', '#b79cff']; V.forEach((v, i) => { c.beginPath(); c.arc(0, 250, 74 - i * 7, Math.PI * 1.18, Math.PI * 1.82); c.lineWidth = 7.4; c.strokeStyle = v; c.stroke(); }); }
      }
    }
    drawLegs(c) {
      const [sk, , ln] = this.d.skin, W = this.wear;
      for (const s of [-1, 1]) {
        const k = Math.sin(this.t * (2.2 + this.kick * 9) + s * 1.3) * (2.5 + this.kick * 13), F = [s * 101, 224 - Math.abs(k) * (this.kick > 0 ? 0.6 : 0.1)];
        this.limb(c, [[s * 46, 221], [s * 84, 230]], 46, W.bare ? css(sk) : W.a, W.bare ? ln : W.l); if (!W.bare) this.patch(c, [s * 34, 214], [s * 74, 226], 40, W.a, s);
        c.save(); c.translate(F[0], F[1]); c.rotate(s * 0.2 + k * 0.014); c.lineWidth = 2.8; c.strokeStyle = W.bare ? css(ln) : W.l; c.fillStyle = W.bare ? css(light(sk, 0.12)) : W.a; c.beginPath(); c.ellipse(0, 2, 25, 31, 0, 0, TAU); c.fill(); c.stroke();
        if (W.bare) { [[-17, -25, 6], [-8, -31, 7], [3, -33, 7.6], [14, -29, 8.6]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x * -s, y, r, 0, TAU); c.fill(); c.stroke(); }); c.fillStyle = css(light(sk, 0.12)); c.beginPath(); c.ellipse(0, 2, 23, 27, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,130,150,.28)'; c.beginPath(); c.ellipse(0, 14, 12, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(0, -12, 15, 7, 0, 0, TAU); c.fill(); } else { c.fillStyle = W.k === 'bear' ? '#8a5c3c' : '#ff9cc4'; c.beginPath(); c.ellipse(0, 10, 12, 10, 0, 0, TAU); c.fill(); for (const [x, y] of [[-13, -8], [0, -14], [13, -8]]) { c.beginPath(); c.arc(x, y, 5.2, 0, TAU); c.fill(); } }
        c.restore();
      }
    }
    skinFill(c) { const [sk, sk2] = this.d.skin, g = c.createRadialGradient(-24, -20, 18, 0, 8, 128); g.addColorStop(0, css(light(sk, 0.35))); g.addColorStop(0.55, css(sk)); g.addColorStop(1, css(sk2)); return g; }
    drawHead(c) {
      const d = this.d, [sk, , ln] = d.skin, W = this.wear, hc = this.o.hair, hood = !W.bare && !this.nude;
      c.lineJoin = 'round';
      if (hood) {
        const col = W.a, l = W.l, bd = (p, f, w = 5) => { p(); c.fillStyle = f; c.fill(); c.lineWidth = w; c.strokeStyle = l; c.stroke(); }, w = Math.sin(this.t * 2.6) * 0.04;
        for (const s of [-1, 1]) {
          if (W.k === 'bunny') { c.save(); c.translate(s * 42, -98); c.rotate(s * (0.2 + w)); bd(() => { c.beginPath(); c.ellipse(0, -44, 23, 62, 0, 0, TAU); }, col); c.fillStyle = '#ff9cc4'; c.beginPath(); c.ellipse(0, -44, 11, 46, 0, 0, TAU); c.fill(); c.restore(); } else if (W.k === 'bear') { bd(() => { c.beginPath(); c.arc(s * 78, -88, 34, 0, TAU); }, col); c.fillStyle = W.b; c.beginPath(); c.arc(s * 80, -90, 18, 0, TAU); c.fill(); } else if (W.k === 'cat') { bd(() => { c.beginPath(); c.moveTo(s * 34, -104); c.quadraticCurveTo(s * 66, -166, s * 84, -158); c.quadraticCurveTo(s * 108, -120, s * 106, -58); c.closePath(); }, col); c.fillStyle = '#ffb1d2'; c.beginPath(); c.moveTo(s * 56, -108); c.quadraticCurveTo(s * 72, -142, s * 82, -138); c.quadraticCurveTo(s * 94, -112, s * 92, -80); c.closePath(); c.fill(); } else if (W.k === 'frog') { bd(() => { c.beginPath(); c.arc(s * 52, -112, 32, 0, TAU); }, col); } else if (W.k === 'uni') { bd(() => { c.beginPath(); c.moveTo(s * 42, -104); c.quadraticCurveTo(s * 58, -156, s * 74, -152); c.quadraticCurveTo(s * 92, -122, s * 88, -80); c.closePath(); }, col); c.fillStyle = '#ffb1d2'; c.beginPath(); c.moveTo(s * 58, -106); c.quadraticCurveTo(s * 66, -134, s * 73, -132); c.quadraticCurveTo(s * 80, -114, s * 78, -96); c.closePath(); c.fill(); }
        }
        if (W.k === 'duck') for (const a of [-0.5, 0, 0.5]) { c.save(); c.translate(0, -112); c.rotate(a + w); bd(() => { c.beginPath(); c.ellipse(0, -20, 9, 25, 0, 0, TAU); }, col, 4); c.restore(); }
        bd(() => { c.beginPath(); c.moveTo(0, -120); c.bezierCurveTo(72, -120, 123, -68, 123, 0); c.bezierCurveTo(123, 70, 78, 114, 0, 114); c.bezierCurveTo(-78, 114, -123, 70, -123, 0); c.bezierCurveTo(-123, -68, -72, -120, 0, -120); c.closePath(); }, lg(c, 0, -120, 0, 114, css(light(col, 0.22)), col, css(dark(col, 0.08))));
        if (W.k === 'uni') { ['#ff9ccb', '#ffd257', '#8fdc7b', '#7cc8ff', '#b79cff'].forEach((v, i) => { c.fillStyle = v; c.beginPath(); c.ellipse((i - 2) * 19, -96 + Math.abs(i - 2) * 6, 15, 20, (i - 2) * 0.3, 0, TAU); c.fill(); }); body(c, () => { c.beginPath(); c.moveTo(-15, -112); c.lineTo(0, -182); c.lineTo(15, -112); c.quadraticCurveTo(0, -104, -15, -112); c.closePath(); }, lg(c, -15, 0, 15, 0, '#fff3b0', '#ffd24a', '#f0a02e')); }
        c.fillStyle = '#4a2c3c'; if (W.k === 'frog') for (const s of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 52, -113, 20, 0, TAU); c.fill(); c.fillStyle = '#2c3a2c'; c.beginPath(); c.arc(s * 50, -111, 11, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(s * 50 - 4, -116, 4, 0, TAU); c.fill(); } else if (W.k !== 'towel' && W.k !== 'uni') { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 27, -90, 5.4, 7, 0, 0, TAU); c.fill(); } if (W.k === 'duck') { body(c, () => { c.beginPath(); c.ellipse(0, -76, 25, 11, 0, 0, TAU); }, '#ff9a3c'); } else { c.fillStyle = W.k === 'bear' ? '#6b4030' : '#ff7fae'; c.beginPath(); c.ellipse(0, -80, 7, 5, 0, 0, TAU); c.fill(); if (W.k === 'cat') { c.strokeStyle = l; c.lineWidth = 2.6; for (const s of [-1, 1]) for (const y of [-84, -76]) { c.beginPath(); c.moveTo(s * 46, y); c.lineTo(s * 70, y - 3 + (y + 84) * 0.7); c.stroke(); } } } }
        // the face looks out of a soft ring
        const op = () => { c.beginPath(); c.ellipse(0, 18, 89, 77, 0, 0, TAU); };
        op(); c.lineWidth = 17; c.strokeStyle = l; c.stroke(); c.lineWidth = 12; c.strokeStyle = W.b; c.stroke(); c.fillStyle = this.skinFill(c); c.fill(); c.save(); op(); c.clip(); c.fillStyle = css(dark(d.skin[1], 0.2), 0.35); c.beginPath(); c.ellipse(0, -62, 90, 22, 0, 0, TAU); c.fill(); d.drawFace(c); c.restore();
        this.curl(c, 0, -44, 0.62); return;
      }
      for (const s of [-1, 1]) { c.fillStyle = css(sk); c.strokeStyle = css(ln); c.lineWidth = 2.6; c.beginPath(); c.ellipse(s * 103, 24, 15, 19, 0, 0, TAU); c.fill(); c.stroke(); c.lineWidth = 2; c.beginPath(); c.arc(s * 105, 25, 7.5, -1.2, 1.4); c.stroke(); }
      const shape = () => { c.beginPath(); c.moveTo(0, -98); c.bezierCurveTo(60, -98, 101, -58, 101, -6); c.bezierCurveTo(101, 14, 110, 28, 107, 50); c.bezierCurveTo(101, 85, 56, 99, 0, 99); c.bezierCurveTo(-56, 99, -101, 85, -107, 50); c.bezierCurveTo(-110, 28, -101, 14, -101, -6); c.bezierCurveTo(-101, -58, -60, -98, 0, -98); c.closePath(); };
      shape(); c.lineWidth = 5; c.strokeStyle = css(ln); c.stroke(); c.fillStyle = this.skinFill(c); c.fill();
      c.save(); shape(); c.clip(); const f = c.createLinearGradient(0, -100, 0, -34); f.addColorStop(0, css(hc, 0.95)); f.addColorStop(0.55, css(hc, 0.6)); f.addColorStop(1, css(hc, 0)); c.fillStyle = f; c.beginPath(); c.ellipse(0, -100, 96, 62, 0, 0, TAU); c.fill(); d.drawFace(c); c.restore();
      this.curl(c, 0, -96, 1); if (this.o.bow && !this.foamHat) { c.lineCap = 'round'; c.beginPath(); c.moveTo(-90, -44); c.quadraticCurveTo(0, -88, 90, -44); c.lineWidth = 13; c.strokeStyle = css(dark(this.o.bow, 0.3)); c.stroke(); c.lineWidth = 9; c.strokeStyle = this.o.bow; c.stroke(); bow(c, 34, -74, 25, this.o.bow, 0.3); }
    }
    curl(c, x, y, k) { const hc = this.o.hair, w = Math.sin(this.t * 2.1) * 3; c.save(); c.translate(x, y); c.scale(k, k); c.lineCap = 'round'; for (const [lw, col] of [[13, css(dark(hc, 0.45))], [8, hc]]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(-10, 8); c.bezierCurveTo(-24, -26, 4, -46 + w, 20, -30 + w); c.bezierCurveTo(30, -18, 12, -8, 6, -18); c.stroke(); c.beginPath(); c.moveTo(4, 6); c.quadraticCurveTo(16, -4, 30, -4 + w * 0.6); c.stroke(); } c.restore(); }
    drawDirt(c) { for (const q of this.dirt) { c.globalAlpha = clamp(q.hp, 0, 1) * 0.92; c.fillStyle = q.col; c.beginPath(); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, r = q.r * (0.78 + 0.36 * P.rnd(q.id * 9 + i)); i ? c.lineTo(q.x + Math.cos(a) * r, q.y + Math.sin(a) * r) : c.moveTo(q.x + r, q.y); } c.closePath(); c.fill(); } c.globalAlpha = 1; }
    drawFoam(c) { for (const pass of [0, 1]) for (const q of this.foam) { const r = q.r * clamp(q.hp, 0, 1) * ease(clamp(q.t * 4, 0, 1)); if (r < 1) continue; c.beginPath(); c.arc(q.x, q.y, r + (pass ? 0 : 2.6), 0, TAU); c.fillStyle = pass ? '#ffffff' : '#a9d4f5'; c.fill(); if (pass) { c.fillStyle = 'rgba(170,215,250,.45)'; c.beginPath(); c.arc(q.x + r * 0.2, q.y + r * 0.25, r * 0.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(q.x - r * 0.1, q.y - r * 0.05, r * 0.62, 0, TAU); c.fill(); } } }
    // o.tub, o.crib = 0…1 (how far they have come up), o.ang = the swing of the cradle
    draw(c, o = {}) {
      const d = this.d, k = 1 + 0.12 * Math.sin(clamp(this.pop, 0, 1) * Math.PI) * (this.pop < 1 ? 1 : 0), tub = o.tub || 0, crib = o.crib || 0, inTub = tub > 0.5, inCrib = crib > 0.5; this.nude = inTub; this.foamHat = inTub;
      c.save(); if (this.shiver) c.translate(Math.sin(this.t * 60) * 2.4 * this.shiver, 0); c.translate(0, 252); c.scale(k, 2 - k); c.translate(0, -252 - d.hop);
      if (crib > 0.01) { c.translate(0, 300); c.rotate((o.ang || 0) * crib); c.translate(0, -300); c.save(); c.translate(0, (1 - crib) * 520); cribBack(c); c.restore(); }
      if (tub > 0.01) { c.save(); c.translate(0, (1 - tub) * 440); tubBack(c, this.t); c.restore(); }
      if (!inCrib) { this.drawBody(c); if (!inTub) this.drawLegs(c); }
      const head = () => { c.save(); c.translate(0, d.headDy()); c.translate(0, 88); c.rotate(d.roll); c.translate(0, -88); this.drawHead(c); this.drawDirt(c); this.drawFoam(c); c.restore(); };
      head();
      if (crib > 0.01) { c.save(); c.translate(0, (1 - crib) * 520); blanket(c); c.restore(); }
      this.drawArms(c);
      if (tub > 0.01) { c.save(); c.translate(0, (1 - tub) * 440); tubFront(c, this.t); c.restore(); }
      if (crib > 0.01) { c.save(); c.translate(0, (1 - crib) * 520); cribFront(c); c.restore(); }
      c.restore();
    }
  }

  // ---------- the tub and the cradle, in the baby's units ----------
  const blobs = (c, list, t) => { for (const pass of [0, 1]) list.forEach(([x, y, r], i) => { const q = r + Math.sin(t * 2 + i * 1.7) * 1.2; c.beginPath(); c.arc(x, y, q + (pass ? 0 : 2.6), 0, TAU); c.fillStyle = pass ? '#fff' : '#a9d4f5'; c.fill(); if (pass) { c.fillStyle = 'rgba(180,220,250,.4)'; c.beginPath(); c.arc(x + q * 0.2, y + q * 0.25, q * 0.6, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - q * 0.1, y - q * 0.05, q * 0.62, 0, TAU); c.fill(); } }); };
  function tubBack(c, t) { c.beginPath(); c.ellipse(0, 160, 188, 32, 0, 0, TAU); c.fillStyle = lg(c, 0, 128, 0, 192, '#bfe9ff', '#7cc8ff'); c.fill(); c.lineWidth = 15; c.strokeStyle = LN; c.stroke(); c.lineWidth = 9; c.strokeStyle = '#fff'; c.stroke(); blobs(c, [[-150, 146, 18], [-120, 138, 22], [118, 138, 22], [148, 147, 17]], t); }
  function tubFront(c, t) {
    for (const s of [-1, 1]) body(c, () => { c.beginPath(); c.moveTo(s * 100, 268); c.quadraticCurveTo(s * 138, 276, s * 134, 300); c.quadraticCurveTo(s * 116, 306, s * 104, 298); c.quadraticCurveTo(s * 112, 284, s * 84, 278); c.closePath(); }, '#ffcf4a', 5);
    blobs(c, [[-92, 154, 20], [-62, 162, 25], [-28, 158, 24], [6, 163, 26], [40, 158, 24], [72, 162, 23], [98, 155, 18]], t);
    const p = () => { c.beginPath(); c.moveTo(-188, 160); c.bezierCurveTo(-182, 236, -156, 286, -96, 286); c.lineTo(96, 286); c.bezierCurveTo(156, 286, 182, 236, 188, 160); c.bezierCurveTo(176, 202, -176, 202, -188, 160); c.closePath(); };
    body(c, p, lg(c, -188, 0, 188, 0, '#ff9fcd', '#ffd3e8', '#ffb1d6', '#ff8cc0'), 5); c.save(); p(); c.clip(); c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.ellipse(-110, 214, 18, 44, 0.35, 0, TAU); c.fill(); for (const [x, y, r] of [[0, 236, 24], [-62, 244, 13], [62, 244, 13]]) { heart(c, x, y, r); c.fillStyle = '#fff'; c.fill(); } c.restore();
    c.lineCap = 'round'; c.beginPath(); c.moveTo(-188, 160); c.bezierCurveTo(-176, 202, 176, 202, 188, 160); c.lineWidth = 17; c.strokeStyle = LN; c.stroke(); c.lineWidth = 11; c.strokeStyle = '#fff'; c.stroke(); blobs(c, [[-128, 184, 16], [-104, 192, 20], [96, 192, 19], [122, 186, 15]], t);
  }
  const WOOD = () => ['#d9b8ff', '#b18af0'];
  function cribBack(c) {
    const p = () => { c.beginPath(); c.moveTo(-170, 230); c.lineTo(-170, -34); c.bezierCurveTo(-170, -178, 170, -178, 170, -34); c.lineTo(170, 230); c.closePath(); };
    body(c, p, lg(c, 0, -150, 0, 230, ...WOOD()), 5); c.save(); p(); c.clip(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.ellipse(0, -128, 120, 14, 0, 0, TAU); c.fill(); c.fillStyle = '#ffe27a'; for (const [x, y, r] of [[-142, -20, 11], [142, -20, 11], [-128, -74, 8], [128, -74, 8]]) { star(c, x, y, r, 0.5); c.fill(); } c.restore();
    body(c, () => rr(c, -140, -78, 280, 210, 74), lg(c, 0, -78, 0, 130, '#ffffff', '#ffe3f1'), 4); c.setLineDash([9, 8]); c.lineWidth = 3; c.strokeStyle = '#ffb3d6'; rr(c, -128, -66, 256, 186, 64); c.stroke(); c.setLineDash([]);
  }
  function blanket(c) {
    const p = () => { c.beginPath(); c.moveTo(-150, 128); c.bezierCurveTo(-70, 92, 70, 92, 150, 128); c.lineTo(158, 250); c.lineTo(-158, 250); c.closePath(); };
    body(c, p, lg(c, 0, 100, 0, 250, '#8fd0ff', '#5fa8f2'), 5); c.save(); p(); c.clip(); c.fillStyle = '#ffe98f'; for (const [x, y, r] of [[-104, 168, 12], [-44, 184, 9], [44, 184, 9], [104, 168, 12], [0, 164, 10]]) { star(c, x, y, r, 0.5); c.fill(); } c.restore();
    body(c, () => { c.beginPath(); c.moveTo(-152, 126); c.bezierCurveTo(-70, 88, 70, 88, 152, 126); c.lineTo(150, 152); c.bezierCurveTo(70, 114, -70, 114, -150, 152); c.closePath(); }, '#ffffff', 4);
  }
  function cribFront(c) {
    c.lineCap = 'round'; for (const [w, k] of [[25, LN], [17, '#a87be8']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.moveTo(-182, 268); c.quadraticCurveTo(0, 326, 182, 268); c.stroke(); }
    for (const s of [-1, 1]) body(c, () => rr(c, s * 170 - 15, 120, 30, 168, 14), lg(c, 0, 120, 0, 288, ...WOOD()), 5);
    const p = () => rr(c, -166, 190, 332, 88, 22); body(c, p, lg(c, 0, 190, 0, 278, '#e6d0ff', '#b892f2'), 5); for (const [x, r] of [[0, 25], [-78, 15], [78, 15], [-132, 9], [132, 9]]) { heart(c, x, 234, r); c.fillStyle = r > 20 ? '#ff7fbb' : '#fff'; c.fill(); }
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 170, 116, 16, 0, TAU); c.fillStyle = '#ffd257'; c.fill(); c.lineWidth = 4.6; c.strokeStyle = LN; c.stroke(); }
  }

  // ---------- things to hold ----------
  function bottle(c, lv) { // the teat is at 0,0 and the bottle hangs down from it
    body(c, () => { c.beginPath(); c.moveTo(-6, 5); c.quadraticCurveTo(0, -5, 6, 5); c.lineTo(9, 18); c.quadraticCurveTo(21, 21, 22, 31); c.lineTo(-22, 31); c.quadraticCurveTo(-21, 21, -9, 18); c.closePath(); }, '#ffd3a3', 4);
    const gl = () => rr(c, -27, 44, 54, 88, 17); body(c, gl, '#d6eeff', 4); c.save(); gl(); c.clip(); const y = lerp(134, 56, lv); c.fillStyle = '#fffdf4'; c.fillRect(-30, y, 60, 90); c.fillStyle = '#f4e9d2'; c.beginPath(); c.ellipse(0, y, 28, 4.6, 0, 0, TAU); c.fill(); c.restore(); gl(); c.lineWidth = 4; c.strokeStyle = LN; c.stroke();
    body(c, () => rr(c, -27, 29, 54, 17, 6), lg(c, -27, 0, 27, 0, '#ff8cc4', '#ffc0df', '#ff70b3'), 4); c.strokeStyle = 'rgba(90,130,190,.7)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(14, 66 + i * 14); c.lineTo(21, 66 + i * 14); c.stroke(); } heart(c, -4, 92, 12); c.fillStyle = '#ff7fbb'; c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-18, 80, 3.4, 19, 0, 0, TAU); c.fill();
  }
  function rattle(c) {
    c.lineWidth = 15; c.strokeStyle = LN; c.beginPath(); c.arc(0, 39, 9, 0, TAU); c.stroke(); c.lineWidth = 8; c.strokeStyle = '#ffd257'; c.stroke(); body(c, () => rr(c, -6, 2, 12, 28, 5), '#fff', 4);
    const p = () => { c.beginPath(); c.arc(0, -20, 28, 0, TAU); }; body(c, p, lg(c, -28, -40, 28, 8, '#a5e4ff', '#4fb0ff'), 4); c.save(); p(); c.clip(); c.fillStyle = '#ff8cc4'; c.fillRect(-30, -28, 60, 16); c.restore(); star(c, 0, -20, 13, 0.5); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = '#c98a1e'; c.stroke(); p(); c.lineWidth = 4; c.strokeStyle = LN; c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-12, -34, 7, 4, -0.6, 0, TAU); c.fill();
  }
  const toyPic = (c, k, z = 84) => (k === 'rattle' ? rattle(c) : c.drawImage(FX.emojiImg(k), -z / 2, -z / 2, z, z));
  function sponge(c) { body(c, () => rr(c, -40, -24, 80, 50, 15), lg(c, 0, -25, 0, 25, '#ffe88a', '#ffc94a')); c.fillStyle = 'rgba(200,130,20,.45)'; for (const [x, y, r] of [[-24, -8, 5], [-6, 8, 6], [14, -6, 4], [26, 10, 6], [-26, 13, 4]]) { c.beginPath(); c.ellipse(x, y, r, r * 0.8, 0, 0, TAU); c.fill(); } for (const [x, y, r] of [[-28, -26, 11], [-10, -32, 14], [11, -30, 12], [28, -25, 9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#9ed2f2'; c.stroke(); } }
  const mini = new Baby(BABIES[0]); mini.t = 1; mini.d.t = 1;
  const PIC = {
    milk(c) { c.save(); c.rotate(0.5); c.translate(0, -50); c.scale(0.76, 0.76); bottle(c, 0.8); c.restore(); },
    play(c) { c.save(); c.rotate(0.45); c.scale(0.98, 0.98); c.translate(0, -2); rattle(c); c.restore(); },
    bath(c) { c.save(); c.scale(0.235, 0.235); c.translate(0, -190); tubBack(c, 0); tubFront(c, 0); c.restore(); for (const [x, y, r] of [[-20, -26, 9], [4, -36, 7], [22, -24, 10]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = 'rgba(210,238,255,.9)'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = '#6cbcf2'; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, TAU); c.fill(); } },
    dress(c) { suitPic(c, SUITS[0]); },
    sleep(c) { c.save(); G.crescent(c, -6, 2, 34); c.fillStyle = lg(c, 0, -34, 0, 36, '#fff0a0', '#ffc93c'); c.fill(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = '#c98a1e'; c.stroke(); c.restore(); for (const [x, y, r] of [[26, -22, 13], [34, 14, 8]]) { star(c, x, y, r, 0.5); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 3; c.strokeStyle = '#c98a1e'; c.stroke(); } },
  };
  // a pyjama with its hood, as a picture
  function suitPic(c, W) { mini.wear = W; mini.nude = false; c.save(); const k = { bunny: 0.225, uni: 0.232, duck: 0.246 }[W.k] || 0.25; c.scale(k, k); c.translate(0, { bunny: -36, uni: -30, duck: -52 }[W.k] || -58); mini.drawBody(c); mini.drawLegs(c); mini.drawHead(c); mini.drawArms(c); c.restore(); }

  App.register({
    id: 'baby',
    name: 'العناية بالبيبي',
    emoji: '👶',
    colors: ['#ffd9b8', '#ffab7a', '#d9713f'],
    bg: '#ffeef5',
    cat: 'girls',
    rank: 5,
    start(g) {
      const puffs = new G.Puffs(320);
      let B = null, nBaby = Math.floor(rand(0, BABIES.length)), order = [], step = 0, phase = 'ask', busy = true, bub = 0, still = 0, tCry = 0, tDrop = 0, tSnd = 0, prop = null, toy = TOYS[0], shakes = 0, travel = 0, rinse = false, drink = 0, level = 1, gulp = 0;
      let tub = 0, tubTo = 0, crib = 0, cribTo = 0, night = 0, nightTo = 0, ang = 0, angV = 0, side = 0, song = 0, songT = 0, asleep = false, duck = { t: 0 }, rounds = 0;
      const S = G.stage(g, { back, layout, tick, draw, down, up });
      const T = G.tray(g, Object.keys(NEEDS).map((k) => ({ k, n: { milk: 'الرضّاعة', play: 'الألعاب', bath: 'الحمّام', dress: 'البيجاما', sleep: 'السرير' }[k], draw: PIC[k] })), choose);
      const Sh = G.shelf(g);
      const need = () => order[step];

      // ---------- the room ----------
      function layout(S) {
        T.layout(S, S.land ? 108 : 100, S.land); const r = Sh.room(S, T.top, 6), x0 = S.land ? T.w + 6 : 0, x1 = S.land ? S.W - S.ins.right : S.W, y0 = S.top + 2, y1 = S.land ? S.H - S.bot - 6 : T.top - r.h - 4;
        S.s = Math.min((x1 - x0) / (S.land ? 620 : 400), (y1 - y0) / 492); const free = y1 - y0 - 492 * S.s; S.cx = (x0 + x1) / 2 - (S.land ? 30 * S.s : 0); S.cy = y0 + 184 * S.s + free * 0.7; S.fl = S.cy + 196 * S.s;
        S.bub = S.land ? [S.cx + 226 * S.s, S.cy - 78 * S.s, 148 * S.s] : [S.cx + 118 * S.s, Math.max(y0 + 62 * S.s, S.cy - 186 * S.s), 118 * S.s];
        const m = S.min; S.win = S.land ? [S.cx - 262 * S.s, S.top + m * 0.19, m * 0.17] : [S.W * 0.24, S.top + m * 0.2, m * 0.16]; if (S.land && S.win[0] < T.w + S.win[2]) S.win[0] = T.w + S.win[2] * 0.9; Sh.relayout();
      }
      function windowPic(c, S, dark) {
        const [x, y, r] = S.win, p = () => { c.beginPath(); c.moveTo(x - r, y + r); c.lineTo(x - r, y - r * 0.1); c.arc(x, y - r * 0.1, r, Math.PI, 0); c.lineTo(x + r, y + r); c.closePath(); };
        c.save(); p(); c.clip(); c.fillStyle = dark ? lg(c, 0, y - r, 0, y + r, '#1f2766', '#4a4bab') : lg(c, 0, y - r, 0, y + r, '#8fd4ff', '#e6f7ff'); c.fillRect(x - r, y - r * 1.2, r * 2, r * 2.4);
        if (dark) { G.crescent(c, x + r * 0.2, y - r * 0.3, r * 0.4); c.fillStyle = '#ffe99a'; c.fill(); for (const [a, b, k] of [[-0.55, -0.5, 0.1], [-0.3, 0.2, 0.07], [0.6, 0.35, 0.09], [-0.7, 0.45, 0.06], [0.1, 0.6, 0.06]]) twinkle(c, x + a * r, y + b * r, r * k * 1.6, 0.9, '#fff'); } else { c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(x + r * 0.45, y - r * 0.5, r * 0.26, 0, TAU); c.fill(); P.cloud(c, x - r * 0.35, y - r * 0.15, r * 0.2, '#fff'); c.fillStyle = '#8fd77d'; c.beginPath(); c.ellipse(x - r * 0.3, y + r * 1.05, r, r * 0.45, 0, 0, TAU); c.fill(); c.fillStyle = '#74c96a'; c.beginPath(); c.ellipse(x + r * 0.7, y + r * 1.1, r * 0.8, r * 0.42, 0, 0, TAU); c.fill(); }
        c.restore(); c.lineJoin = 'round'; c.lineWidth = r * 0.12; c.strokeStyle = '#fff'; p(); c.stroke(); c.lineWidth = r * 0.07; c.beginPath(); c.moveTo(x, y - r * 1.05); c.lineTo(x, y + r); c.moveTo(x - r, y + r * 0.1); c.lineTo(x + r, y + r * 0.1); c.stroke(); c.lineWidth = Math.max(2, r * 0.02); c.strokeStyle = 'rgba(200,130,170,.5)'; p(); c.stroke();
      }
      function back(c, S) {
        const { W, H } = S, m = S.min; G.SCENE.wall(c, S, '#fff4ea', '#ffdcec', 'rgba(255,255,255,.35)');
        for (let i = 0; i < 40; i++) { const x = ((i % 8) + 0.5 + (Math.floor(i / 8) % 2) * 0.5) * (W / 8), y = S.top + (Math.floor(i / 8) + 0.4) * m * 0.17; if (y > S.fl - m * 0.05) continue; i % 3 ? star(c, x, y, m * 0.014, 0.5) : heart(c, x, y, m * 0.014); c.fillStyle = i % 3 ? 'rgba(255,205,120,.4)' : 'rgba(255,150,195,.32)'; c.fill(); }
        G.SCENE.floor(c, S, S.fl, '#ffd9c2', '#f7b996'); c.fillStyle = '#fff'; c.fillRect(0, S.fl - m * 0.03, W, m * 0.03); c.fillStyle = 'rgba(200,120,150,.25)'; c.fillRect(0, S.fl - 2, W, 3);
        windowPic(c, S, false);
        for (const [k, a, b] of [[1.16, '#ffffff', 0.9], [1.08, '#ffb3d6', 1], [0.94, '#fff', 0.9], [0.84, '#bfe3ff', 1]]) { c.globalAlpha = b; c.fillStyle = a; c.beginPath(); c.ellipse(S.cx, S.cy + 262 * S.s, 215 * S.s * k, 44 * S.s * k, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
        const put = (e, x, y, z) => c.drawImage(FX.emojiImg(e), x - z / 2, y - z, z, z);
        if (S.land) { const x = S.cx + 262 * S.s, z = m * 0.13; put('🧸', x, S.cy + 262 * S.s, z * 1.5); put('📚', S.cx - 252 * S.s, S.cy + 258 * S.s, z); }
      }

      // ---------- the day of a baby ----------
      function arrive() {
        B = new Baby(BABIES[nBaby++ % BABIES.length]); order = [...shuffle(['milk', 'play']), 'bath', 'dress', 'sleep']; step = 0; rounds++; tub = tubTo = crib = cribTo = 0; night = nightTo = 0; ang = angV = 0; asleep = false; prop = null; bub = 0; busy = true; phase = 'hello'; puffs.a.length = 0; T.reset(); Sh.hide(); g.root.classList.remove('gl-off'); g.progress(0, 5); S.size();
        B.d.setPose('bUp', 1.6); B.d.mood('laugh', 1.6); giggle(); g.say('أهلاً! هذا البيبي يحتاج إليكِ!'); g.timeout(ask, 3000);
      }
      function ask() {
        if (step >= order.length) return; phase = 'ask'; busy = false; still = 0; tCry = 0.6; const k = need(), d = B.d; T.select(null); Sh.hide(); prop = null; g.say(NEEDS[k].ask); B.shiver = k === 'dress' ? 1 : 0;
        if (k === 'milk' || k === 'dress') d.mood('sad'); else if (k === 'sleep') d.mood('calm'); else d.mood('smile');
        B.idle = k === 'sleep' ? 'bRub' : k === 'play' ? 'bUp' : 'bRest'; d.setPose(B.idle);
        if (k === 'bath') { const C = ['#ff7a59', '#6cc4ff', '#ff86c2', '#86dc70', '#ffcf3f']; B.dirt = [[-62, 52, 17], [58, 40, 15], [-22, -52, 16], [40, -40, 13], [8, 80, 12], [-78, -8, 13], [80, 72, 12]].map(([x, y, r], i) => ({ x, y, r, hp: 1, id: i + rounds, col: C[i % 5] })); Sound.pop(); }
        poke();
      }
      const poke = g.idle(8000, () => {
        if (busy || S.ptr.size || !B) return; const k = need();
        if (phase === 'ask') { g.say(NEEDS[k].ask); T.hint(k); } else if (phase === 'do') { g.say(rinse ? 'والآن اشطفي الصابون بالماء!' : NEEDS[k].how); if (k === 'dress') Sh.hint(pick(SUITS).k); }
      });
      function choose(it) {
        if (busy) return; poke(); still = 0; const k = need();
        if (phase !== 'ask') { if (it.k === k) g.say(rinse ? 'والآن اشطفي الصابون بالماء!' : NEEDS[k].how); else Sound.tap(); return; }
        if (it.k !== k) { Sound.oops(); B.d.wantX = 0; B.no = 0.9; g.say('لا! انظري ماذا يريد البيبي!'); bubPop = 1; return; }
        T.hint(null); T.select(k); Sound.good(); phase = 'do'; B.shiver = 0; B.d.mood('happy', 1.2); B.d.baseMood = 'smile'; g.say(NEEDS[k].how); START[k]();
      }
      const START = {
        milk() { level = 1; drink = 0; gulp = 0; B.idle = 'bRest'; B.d.setPose('bUp', 1); prop = { k: 'milk', x: S.W * 0.6, y: S.H + 90 }; },
        play() { shakes = 0; travel = 0; toy = TOYS[0]; B.idle = 'bRest'; prop = { k: 'toy', x: S.W * 0.6, y: S.H + 90, w: 0 }; Sh.show(TOYS.map((t) => ({ ...t, draw: (c) => toyPic(c, t.k) })), (t) => { toy = t; Sound.pop(); g.say(t.n); shake(true); poke(); }, { on: toy.k }); },
        bath() { busy = true; rinse = false; B.foam = []; tubTo = 1; B.idle = 'bRim'; B.d.setPose('bRim'); splash(0.4); g.timeout(() => { busy = false; }, 900); },
        dress() { Sh.show(SUITS.map((q) => ({ ...q, draw: (c) => suitPic(c, q) })), wear, {}); },
        sleep() { busy = true; cribTo = 1; nightTo = 1; song = 0; songT = 0; side = 0; B.idle = 'bTuck'; B.d.setPose('bTuck'); B.d.mood('calm'); Sound.whoosh(); g.timeout(() => { busy = false; angV = 1.1; }, 1000); },
      };
      let bubPop = 0;
      function finish(k) {
        if (phase !== 'do' || need() !== k) return; phase = 'done'; busy = true; prop = null; T.done(k); T.select(null); step++; g.progress(step, 5); Sound.good(); g.say(NEEDS[k].end);
        const [x, y] = [S.cx, S.cy]; FX.burst(x, y - 40 * S.s, { count: 22, speed: 420, colors: ['#ff8fc8', '#ffe27a', '#fff', '#8fd0ff'] });
        if (k !== 'sleep') { B.d.mood('laugh', 1.8); B.kick = 1; B.clap = 1.6; g.timeout(giggle, 250); if (k !== 'dress') Sh.hide(); g.timeout(ask, k === 'dress' ? 3400 : 2700); if (k === 'dress') busy = false; } else good();
      }
      function good() { // night-night
        asleep = true; B.d.mood('sleep'); B.d.tilt = 0.1; G.phrase(G.TUNES.lullaby[7], 0.5, 0.12);
        g.timeout(() => { g.root.classList.add('gl-off'); }, 1800);
        g.timeout(() => { const w = Math.min(S.W, 430 * S.s), h = Math.min(S.H, 510 * S.s), x = clamp(S.cx - w / 2, 0, S.W - w), y = clamp(S.cy - 196 * S.s, 0, S.H - h); G.photo(g, S, { rect: { x, y, w, h }, text: 'أحلام سعيدة!', soft: true, then: () => { B.d.tilt = 0; G.curtain(g, arrive); } }); }, 2600);
      }
      function wear(q) { if (!B || step >= order.length) return; poke(); B.wear = q; B.pop = 0; B.shiver = 0; Sound.pop(); Sound.sparkle(); g.say(q.n); B.d.mood('love', 1.4); B.clap = 1; sparks(S.cx, S.cy + 60 * S.s, 18); g.clear(tWear); if (phase === 'do' && need() === 'dress') tWear = g.timeout(() => finish('dress'), 1500); }
      let tWear = 0;

      // ---------- noises ----------
      function giggle() { const b = rand(620, 760); for (let i = 0; i < 6; i++) Sound.tone({ freq: b * (1 + 0.12 * (i % 2)) * (1 - i * 0.015), slide: b * 1.35, type: 'triangle', dur: 0.075, vol: 0.13, attack: 0.008, delay: i * 0.105 + rand(0, 0.012) }); }
      function whimper() { for (let i = 0; i < 2; i++) { Sound.tone({ freq: 640, slide: 470, type: 'triangle', dur: 0.34, vol: 0.1, attack: 0.05, delay: i * 0.46 }); Sound.tone({ freq: 1290, slide: 950, dur: 0.3, vol: 0.022, attack: 0.05, delay: i * 0.46 }); } }
      const splash = (d = 0) => { Sound.noise({ dur: 0.5, vol: 0.3, freq: 900, sweep: 300, q: 0.6, delay: d }); Sound.noise({ dur: 0.35, vol: 0.16, freq: 2600, q: 0.7, type: 'highpass', delay: d + 0.05 }); };
      const sparks = (x, y, n, sp = 230) => { for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-sp, sp), vy: rand(-sp * 1.2, sp * 0.2), g: 340, r: rand(6, 13) * Math.max(0.8, S.s), col: pick(['#ffe27a', '#fff', '#ff9ccb', '#8fd0ff']), al: 1, life: rand(0.6, 1.2), vr: rand(-5, 5) }); };
      const loves = (n) => { for (let i = 0; i < n; i++) puffs.add({ kind: 'heart', x: S.cx + rand(-70, 70) * S.s, y: S.cy - rand(60, 110) * S.s, vx: rand(-30, 30), vy: rand(-150, -70), r: rand(8, 15) * S.s, col: pick(['#ff5f9e', '#ff9ccb']), al: 1, life: 1.3 }); };
      function toyNoise() { if (toy.k === 'rattle') { if (!App.SFX.play('tambourine', { vol: 0.5 })) for (const q of [0, 0.07]) Sound.noise({ dur: 0.05, vol: 0.25, freq: 5200, q: 1.2, delay: q }); } else if (toy.k === '🦆') App.SFX.play('duck', { vol: 0.6 }) || Sound.tone({ freq: 700, slide: 500, type: 'sawtooth', dur: 0.12, vol: 0.1 }); else if (toy.k === '⚽') Sound.tone({ freq: 180, slide: 420, dur: 0.2, vol: 0.3 }); else { Sound.tone({ freq: 880, slide: 1250, type: 'triangle', dur: 0.09, vol: 0.14 }); Sound.tone({ freq: 1250, slide: 900, type: 'triangle', dur: 0.1, vol: 0.12, delay: 0.1 }); } }
      function shake(first) {
        if (S.t - tSnd > 0.24) { tSnd = S.t; toyNoise(); } if (prop) prop.w = 1; if (first) return; shakes++; still = 0;
        const [x, y] = [prop.x, prop.y]; for (let i = 0; i < 3; i++) puffs.add({ kind: 'note', ch: pick(['♪', '♫']), x: x + rand(-30, 30) * S.s, y: y - 30 * S.s, vx: rand(-50, 50), vy: rand(-130, -60), r: rand(9, 14) * S.s, col: pick(['#ff7fbb', '#8a63e6', '#4fb0ff', '#ffb02e']), al: 1, life: 1 });
        if (shakes % 4 === 0) { B.d.mood('laugh', 1.3); B.kick = 1; pick([0, 1]) ? (B.clap = 1.1) : B.d.setPose('bUp', 1.1); giggle(); loves(3); } if (shakes >= 14) finish('play');
      }

      // ---------- fingers ----------
      const rel = (p) => [(p.x - S.cx) / S.s, (p.y - S.cy) / S.s];
      function down(p) {
        if (!B || busy) return; poke(); still = 0; const [x, y] = rel(p), k = need();
        if (phase === 'do') { if (k === 'milk' && level > 0) drink = Math.max(drink, 1.3); else if (k === 'play') shake(); else if (k === 'sleep' && !asleep) angV += (x < 0 ? -1 : 1) * 1.5; else if (k === 'bath' && Math.hypot(x - 132, y - 130) < 46) quack(); if (k !== 'dress') return; }
        if (Math.abs(x) < 130 && y > -130 && y < 262) { B.d.mood('laugh', 1.2); B.kick = 1; giggle(); loves(3); B.d.setPose('bUp', 0.9); }
      }
      function up(p) { if (!B) return; poke(); }
      function quack() { duck.t = 1; App.SFX.play('duck', { vol: 0.6 }); }
      const buzz = (every, fn) => { if (S.t - tSnd > every) { tSnd = S.t; fn(); } };
      function work(p, dt) {
        const [x, y] = rel(p), sp = Math.hypot(p.vx, p.vy) / S.s, k = need(); if (sp > 1) still = 0;
        if (k === 'play') { travel += sp; if (travel > 105) { travel = 0; shake(); } }
        else if (k === 'bath' && !rinse) {
          let hit = false; for (const q of B.dirt) if (q.hp > 0 && Math.hypot(q.x - x, q.y - y) < 52) { q.hp -= sp * 0.011 + dt * 0.5; hit = true; }
          const on = Math.hypot(x, y) < 118; if (on && sp > 1) { buzz(0.12, () => Sound.noise({ dur: 0.12, vol: 0.1, freq: rand(1500, 2400), q: 1.3 })); if (Math.random() < 0.3) puffs.add({ kind: 'bubble', x: p.x + rand(-30, 30) * S.s, y: p.y + rand(-30, 20) * S.s, vx: rand(-40, 40), vy: rand(-110, -40), r: rand(5, 14) * S.s, life: 1.4 }); if (B.foam.length < 34 && Math.random() < 0.34) { const a = Math.atan2(y - 6, x), r = Math.min(Math.hypot(x, y - 6), 92), fx = Math.cos(a) * r + rand(-16, 16), fy = 6 + Math.sin(a) * r + rand(-14, 14); if (!(Math.abs(fx) < 70 && fy > -12 && fy < 84)) B.foam.push({ x: fx, y: fy, r: rand(13, 24), hp: 1, t: 0 }); } }
          B.dirt = B.dirt.filter((q) => q.hp > 0); if (!B.dirt.length) { rinse = true; if (B.foam.length < 9) for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.14 + (i / 8) * 0.72); B.foam.push({ x: Math.cos(a) * 88, y: 8 + Math.sin(a) * 92, r: rand(18, 25), hp: 1, t: 0 }); } Sound.sparkle(); giggle(); B.d.mood('laugh', 1.2); g.say('والآن اشطفي الصابون بالماء!'); }
        } else if (k === 'bath') {
          buzz(0.16, () => Sound.noise({ dur: 0.22, vol: 0.13, freq: 3200, q: 0.5, type: 'highpass' }));
          for (let i = 0; i < 3; i++) puffs.add({ kind: 'drop', x: p.x + rand(-34, 34) * S.s, y: p.y + rand(8, 26) * S.s, vx: rand(-20, 20), vy: rand(330, 470), g: 700, r: rand(4, 7) * S.s, col: pick(['#7cc8ff', '#a9dcff']), al: 0.9, life: 0.42 });
          for (const q of B.foam) if (Math.abs(q.x - x) < 62 && q.y > y - 34 && q.y < y + 190) q.hp -= dt * 2.1; B.foam = B.foam.filter((q) => q.hp > 0.05); if (Math.random() < 0.06) B.d.mood('laugh', 0.8);
          if (!B.foam.length) { rinse = false; finish('bath'); splash(); B.idle = 'bRest'; g.timeout(() => { tubTo = 0; B.wear = TOWEL; B.pop = 0; B.d.setPose('bRest'); }, 900); }
        } else if (k === 'sleep') angV += (p.vx / S.s) * 0.0125;
      }

      // ---------- every frame ----------
      function tick(dt) {
        if (!B) return; still += dt; puffs.step(dt); const p = [...S.ptr.values()][0], s = S.s, d = B.d, k = need(), doing = phase === 'do' && !busy;
        bub = lerp(bub, phase === 'ask' ? 1 : 0, 1 - Math.exp(-dt * 9)); bubPop = Math.max(0, bubPop - dt); tub = clamp(tub + Math.sign(tubTo - tub) * dt * 1.7, 0, 1); crib = clamp(crib + Math.sign(cribTo - crib) * dt * 1.4, 0, 1); night = clamp(night + Math.sign(nightTo - night) * dt * 0.8, 0, 1); duck.t = Math.max(0, duck.t - dt * 2); for (const q of B.foam) q.t += dt;
        if (p && doing) work(p, dt);
        // eyes follow the thing that moves
        const L = prop ? prop : p; if (L && !asleep) { d.wantX = clamp((L.x - S.cx) / (s * 260), -1, 1); d.wantY = clamp((L.y - S.cy) / (s * 300), -1, 1); } else { d.wantX = 0; d.wantY = 0; } if (B.no > 0) { B.no -= dt; d.wantX = Math.sin(B.no * 17); }
        if (prop) {
          let tx = S.cx + 158 * s, ty = S.cy + 150 * s; prop.w = Math.max(0, (prop.w || 0) - dt * 2.4);
          if (prop.k === 'milk') {
            const ax = [54, 58], M = [S.cx, S.cy + 66 * s]; tx = S.cx + 128 * s; ty = S.cy + 96 * s; if (p && doing) { tx = p.x - ax[0] * s; ty = p.y - ax[1] * s; if (Math.hypot(tx - M[0], ty - M[1]) < 78 * s) drink = Math.max(drink, 0.35); }
            if (drink > 0 && level > 0 && doing) { drink -= dt; tx = M[0]; ty = M[1]; if (Math.hypot(prop.x - tx, prop.y - ty) < 14 * s) { level = Math.max(0, level - dt / 4.6); d.moodName = 'chew'; d.moodT = 0.2; d.setPose('bHold', 0.4); if ((gulp += dt) > 0.46) { gulp = 0; Sound.tone({ freq: 210, slide: 330, dur: 0.1, vol: 0.2 }); puffs.add({ kind: 'heart', x: S.cx + rand(-60, 60) * s, y: S.cy - 100 * s, vy: -80, r: 9 * s, col: '#ff9ccb', al: 0.9, life: 1 }); } } }
            if (level <= 0 && doing) { finish('milk'); g.timeout(() => { Sound.tone({ freq: 170, slide: 105, type: 'sawtooth', dur: 0.24, vol: 0.09 }); d.mood('wow', 0.5); for (let i = 0; i < 4; i++) puffs.add({ x: S.cx + rand(-10, 10) * s, y: S.cy + 60 * s, vx: rand(-40, 40), vy: rand(-90, -40), r: 6 * s, r1: 16 * s, col: '#fff', al: 0.7, life: 0.7 }); g.timeout(giggle, 450); }, 1500); prop = null; }
          } else if (p && doing) { tx = p.x; ty = p.y; }
          if (prop) { const e = 1 - Math.exp(-dt * 14); prop.x = lerp(prop.x, tx, e); prop.y = lerp(prop.y, ty, e); }
        }
        if (phase === 'ask') {
          if (d.moodName === 'sad') { if ((tCry -= dt) < 0) { tCry = 3.4; whimper(); } if ((tDrop += dt) > 0.36) { tDrop = 0; for (const q of [-1, 1]) puffs.add({ kind: 'drop', x: S.cx + q * 58 * s, y: S.cy + 44 * s, vx: q * rand(20, 60), vy: 30, g: 520, r: 6 * s, col: '#6fc0ff', al: 0.95, life: 0.75 }); } } else if (k === 'sleep' && (tCry -= dt) < 0) { tCry = 3.8; d.mood('wow', 1); d.baseMood = 'calm'; Sound.tone({ freq: 420, slide: 300, dur: 0.7, vol: 0.09, attack: 0.2 }); } }
        if (crib > 0.5) {
          angV += -ang * 9.5 * dt; angV *= Math.exp(-dt * (p ? 0.7 : 0.42)); angV = clamp(angV, -1.5, 1.5); ang = clamp(ang + angV * dt, -0.24, 0.24); const lively = Math.abs(ang) + Math.abs(angV) * 0.33 > 0.055;
          if (doing && !asleep) { songT -= dt; if (songT <= 0 && lively) { if (song >= 8) finish('sleep'); else { songT = G.phrase(G.TUNES.lullaby[song], 0.44, 0.15) + 0.05; song++; if (song === 5) d.mood('sleep'); puffs.add({ kind: 'note', ch: '♪', x: S.cx + rand(-150, 150) * s, y: S.cy - 90 * s, vy: -40, r: 13 * s, col: '#fff', al: 0.9, life: 1.8 }); } } }
          if (song >= 5 && Math.random() < dt * 0.9) puffs.add({ kind: 'emoji', ch: '💤', x: S.cx + 70 * s, y: S.cy - 70 * s, vx: 24, vy: -46, r: 17 * s, al: 0.95, life: 2 });
        }
        if (prop && prop.k === 'toy') B.d.blush = 1; B.update(dt);
      }
      function draw(c) {
        if (!B) return; const s = S.s, k = need();
        if (night > 0.01) { c.save(); c.globalAlpha = night; c.fillStyle = 'rgba(36,30,104,.5)'; c.fillRect(0, 0, S.W, S.H); windowPic(c, S, true); for (let i = 0; i < 26; i++) { const x = S.W * P.rnd(i), y = lerp(S.top, S.fl, P.rnd(i + 40)); twinkle(c, x, y, S.min * (0.01 + 0.012 * P.rnd(i + 80)), 0.35 + 0.35 * Math.sin(S.t * 2 + i), '#ffeeb0'); } const q = c.createRadialGradient(S.cx, S.cy, 0, S.cx, S.cy, 330 * s); q.addColorStop(0, 'rgba(255,240,190,.34)'); q.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = q; c.fillRect(0, 0, S.W, S.H); c.restore(); }
        c.save(); c.translate(S.cx, S.cy); c.scale(s, s); B.draw(c, { tub, crib, ang });
        if (tub > 0.6) { const y = 118 + Math.sin(S.t * 2.3) * 4 - duck.t * 16; c.save(); c.translate(134, y); c.rotate(Math.sin(S.t * 1.7) * 0.08); c.scale(1 + duck.t * 0.12, 1 - duck.t * 0.12); c.drawImage(FX.emojiImg('🐤'), -32, -34, 64, 64); c.restore(); } c.restore();
        if (prop) { c.save(); c.translate(prop.x, prop.y); c.scale(s, s); if (prop.k === 'milk') { c.rotate(-0.75); bottle(c, level); } else { c.rotate(Math.sin(S.t * 34) * 0.34 * prop.w); c.scale(1.35, 1.35); toyPic(c, toy.k); } c.restore(); }
        puffs.draw(c);
        const p = [...S.ptr.values()][0]; if (phase === 'do' && !busy && k === 'bath') { const x = p ? p.x : S.cx + 150 * s, y = p ? p.y : S.cy + 20 * s, z = clamp(s * 1.05, 0.8, 1.7); c.save(); c.translate(x, y); c.scale(z, z); rinse ? G.TOOL.shower(c) : sponge(c); c.restore(); }
        if (bub > 0.02 && k) { const [x, y, z] = S.bub, w = z * (1 + 0.1 * Math.sin(bubPop * 20) * bubPop); c.save(); if (G.bubble(c, x, y, w, w, S.cx + (S.land ? 96 : 60) * s, S.cy - (S.land ? 56 : 84) * s, { k: bub, think: true })) { c.translate(x, y); const q = (w / 128) * (1 + 0.04 * Math.sin(S.t * 4)); c.scale(q, q); PIC[k](c); } c.restore(); }
        const hz = clamp(S.min * 0.13, 46, 92);
        if (phase === 'do' && !busy && !p && still > 2.6) { const x = S.cx, y = S.cy; if (k === 'milk' && prop) G.hand(c, S.t, hz, prop.x + 54 * s, prop.y + 58 * s, x + 54 * s, y + 124 * s); else if (k === 'play' && prop) G.hand(c, S.t * 1.7, hz, prop.x - 50 * s, prop.y, prop.x + 60 * s, prop.y); else if (k === 'bath') { const q = (rinse ? B.foam : B.dirt)[0]; if (q) G.hand(c, S.t, hz, x + (q.x - 40) * s, y + (rinse ? -60 : q.y) * s, x + (q.x + 40) * s, y + (rinse ? -60 : q.y) * s); } else if (k === 'sleep' && !asleep) G.hand(c, S.t, hz, x - 110 * s, y + 220 * s, x + 110 * s, y + 220 * s); }
      }

      if (App.debug) App.debug.baby = { S, T, Sh, get B() { return B; }, get need() { return need(); }, get phase() { return phase; }, get busy() { return busy; }, get level() { return level; }, get shakes() { return shakes; }, get rinse() { return rinse; }, get prop() { return prop; }, get song() { return song; }, get asleep() { return asleep; } };
      arrive();
      S.run();
    },
  });
})();
