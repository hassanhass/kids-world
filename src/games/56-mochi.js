/* 56 — جيلي: glossy mochi/jelly squishies (seal, frog, heart, octopus, drop, star). Press and they squish
   with a shine, then bounce back and wobble. */
(() => {
  const { P } = App.Squish;
  const ell = (cx, cy, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); return p; };
  function roundStar(cx, cy, R, r) {
    const v = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; v.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const p = new Path2D();
    const m0 = mid(v[9], v[0]);
    p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < 10; i++) { const m = mid(v[i], v[(i + 1) % 10]); p.quadraticCurveTo(v[i][0], v[i][1], m[0], m[1]); }
    p.closePath();
    return p;
  }
  const SEAL = ell(512, 612, 362, 288), SEAL_FLIP = [ell(176, 728, 96, 46, -0.55), ell(848, 728, 96, 46, 0.55)];
  const FROG = ell(512, 652, 368, 262), FROG_EYES = [ell(350, 420, 106, 100), ell(674, 420, 106, 100)];
  const HEART = new Path2D('M512 900 C250 720 92 560 92 342 C92 190 202 102 332 102 C422 102 480 152 512 232 C544 152 602 102 692 102 C822 102 932 190 932 342 C932 560 774 720 512 900 Z');
  const OCTO = [ell(512, 452, 302, 268), ell(512, 640, 292, 122)];
  const OCTO_LEGS = [ell(262, 744, 74, 112, 0.32), ell(388, 780, 70, 114, 0.12), ell(512, 792, 70, 114), ell(636, 780, 70, 114, -0.12), ell(762, 744, 74, 112, -0.32)];
  const DROP = new Path2D('M512 118 C600 290 810 470 810 652 C810 814 676 916 512 916 C348 916 214 814 214 652 C214 470 424 290 512 118 Z');
  const STAR = roundStar(512, 548, 420, 205);

  // jelly look: light passes through the middle, colour deepens at the edge, a few tiny air bubbles inside
  function jelly(x, R, c0, c1, c2, cx = 512, cy = 560) {
    x.fillStyle = P.rad(x, cx - 60, cy - 70, 520, [[0, c0], [0.55, c1], [1, c2]]);
    x.fillRect(0, 0, 1024, 1024);
    P.blob(x, cx + 40, cy + 120, 260, 160, '255,255,255', 0.28);
    for (let i = 0; i < 16; i++) {
      const px = cx - 260 + R() * 520, py = cy - 220 + R() * 440, r = 4 + R() * 9;
      x.fillStyle = 'rgba(255,255,255,.28)';
      x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
      x.fillStyle = 'rgba(255,255,255,.6)';
      x.beginPath(); x.arc(px - r * 0.3, py - r * 0.3, r * 0.35, 0, Math.PI * 2); x.fill();
    }
  }

  const TOYS = [
    {
      id: 'seal', n: 'فقمة', f: 1, mat: 'mochi', round: 0.15, puff: 0.09, seed: 41,
      sil(x) { SEAL_FLIP.forEach((p) => x.fill(p)); x.fill(SEAL); },
      paint(x, mode, R) {
        jelly(x, R, '#ffffff', '#f1f4ff', '#d4dcf8', 512, 600);
        x.fillStyle = 'rgba(200,210,245,.6)';
        SEAL_FLIP.forEach((p) => x.fill(p));
        P.face(x, { x: 512, y: 585, mode, gap: 214, mouth: 'cat', mouthY: 80, cheekA: 0.55 });
        x.fillStyle = '#2a2257';
        x.beginPath(); x.ellipse(512, 640, 22, 15, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = 'rgba(42,34,87,.45)';
        [[-70, 668], [-86, 694], [-58, 702], [70, 668], [86, 694], [58, 702]].forEach(([dx, y]) => { x.beginPath(); x.arc(512 + dx, y, 6, 0, Math.PI * 2); x.fill(); });
      },
    },
    {
      id: 'frog', n: 'ضفدع', f: 0, mat: 'mochi', round: 0.15, puff: 0.08, seed: 43,
      sil(x) { FROG_EYES.forEach((p) => x.fill(p)); x.fill(FROG); },
      paint(x, mode, R) {
        jelly(x, R, '#e3ffd6', '#86ea93', '#34b35a', 512, 600);
        P.blob(x, 512, 760, 230, 120, '235,255,215', 0.55);
        P.face(x, { x: 512, y: 414, mode, gap: 324, mouth: 'none', cheekA: 0 });
        P.blob(x, 372, 612, 54, 32, '255,120,150', mode === 'squeeze' ? 0.7 : 0.45);
        P.blob(x, 652, 612, 54, 32, '255,120,150', mode === 'squeeze' ? 0.7 : 0.45);
        x.strokeStyle = '#2a2257'; x.fillStyle = '#2a2257'; x.lineWidth = 11; x.lineCap = 'round';
        if (mode === 'squeeze') {
          x.beginPath(); x.ellipse(512, 632, 26, 30, 0, 0, Math.PI * 2); x.fill();
          x.fillStyle = '#ff7d9a';
          x.beginPath(); x.ellipse(512, 646, 15, 10, 0, 0, Math.PI * 2); x.fill();
        } else {
          x.beginPath(); x.moveTo(430, 606); x.quadraticCurveTo(512, 668, 594, 606); x.stroke();
        }
      },
    },
    {
      id: 'heart', n: 'قلب', f: 0, mat: 'mochi', round: 0.15, puff: 0.09, seed: 47,
      sil(x) { x.fill(HEART); },
      paint(x, mode, R) {
        jelly(x, R, '#ffe1e9', '#ff7ea2', '#e2386a', 512, 480);
        P.face(x, { x: 512, y: 470, mode, gap: 176, cheek: '255,200,215', cheekA: 0.5 });
      },
    },
    {
      id: 'octo', n: 'أخطبوط', f: 0, mat: 'mochi', round: 0.14, puff: 0.08, seed: 53,
      sil(x) { OCTO_LEGS.forEach((p) => x.fill(p)); OCTO.forEach((p) => x.fill(p)); },
      paint(x, mode, R) {
        jelly(x, R, '#ffe6f8', '#f59be3', '#c752bf', 512, 500);
        [[380, 300, 30], [630, 290, 24], [700, 380, 18], [330, 400, 16], [560, 250, 14]].forEach(([px, py, r]) => {
          x.fillStyle = 'rgba(255,255,255,.4)';
          x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
        });
        OCTO_LEGS.forEach((p, i) => P.blob(x, [262, 388, 512, 636, 762][i], [830, 868, 880, 868, 830][i], 46, 34, '255,230,250', 0.6));
        P.face(x, { x: 512, y: 486, mode, gap: 184 });
      },
    },
    {
      id: 'drop', n: 'قطرة', f: 1, mat: 'mochi', round: 0.15, puff: 0.1, seed: 59,
      sil(x) { x.fill(DROP); },
      paint(x, mode, R) {
        jelly(x, R, '#e9f8ff', '#86cfff', '#2f8fe8', 512, 660);
        x.strokeStyle = 'rgba(255,255,255,.65)'; x.lineWidth = 26; x.lineCap = 'round';
        x.beginPath(); x.moveTo(430, 330); x.quadraticCurveTo(350, 440, 330, 540); x.stroke();
        P.face(x, { x: 512, y: 690, mode, gap: 176, cheek: '255,140,190' });
      },
    },
    {
      id: 'star', n: 'نجمة', f: 1, mat: 'mochi', round: 0.13, puff: 0.07, seed: 61,
      sil(x) { x.fill(STAR); },
      paint(x, mode, R) {
        jelly(x, R, '#fffbd6', '#ffdd4a', '#f0a400', 512, 560);
        P.face(x, { x: 512, y: 566, mode, gap: 150, s: 0.92 });
      },
    },
  ];

  App.Squish.collection({
    id: 'mochi',
    name: 'جيلي',
    emoji: '🍮',
    colors: ['#c8f0ff', '#7cd0ff', '#3a9ae0'],
    bg: 'radial-gradient(ellipse 70% 55% at 50% 52%,#ffffff 0,rgba(255,255,255,0) 70%),linear-gradient(180deg,#e8f7ff 0%,#f6ecff 100%)',
    rank: 2,
    toys: TOYS,
    softF: ['تهتز!', 'ما أنعمها!'],
    softM: ['يهتز!', 'ما أنعمه!'],
  });
})();
