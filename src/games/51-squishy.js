/* 51 — سكويشي: slow-rise foam squishies (toast, strawberry, peach, cat, panda, chick, cloud, donut, ice cream).
   Press anywhere: the foam sinks under the finger, the face scrunches, and the dent rises back slowly.
   Drag to plough a trench; press with several fingers to flatten it. Calm, few words. */
(() => {
  const { P } = App.Squish;


  // ------------------------------------------------------------------ the toys (1024×1024 drawings)
  const TOAST = new Path2D('M262 884 L762 884 Q812 884 812 834 L812 566 C898 548 922 428 884 336 C846 226 722 154 512 154 C302 154 178 226 140 336 C102 428 126 548 212 566 L212 834 Q212 884 262 884 Z');
  const BERRY = new Path2D('M512 902 C378 902 196 760 172 562 C158 432 222 302 342 272 C424 252 470 272 512 292 C554 272 600 252 682 272 C802 302 866 432 852 562 C828 760 646 902 512 902 Z');
  const BERRY_LEAVES = (() => {
    const p = new Path2D();
    [-2.85, -2.25, -1.57, -0.89, -0.29].forEach((a) => {
      p.ellipse(512 + Math.cos(a) * 104, 286 + Math.sin(a) * 50, 94, 34, a, 0, Math.PI * 2);
      p.closePath();
    });
    return p;
  })();
  const BERRY_STEM = new Path2D('M498 236 Q500 176 540 142 L556 156 Q528 190 530 240 Z');
  const PEACH = new Path2D('M512 905 C300 905 150 760 150 560 C150 360 300 230 450 250 C480 255 500 270 512 290 C524 270 544 255 574 250 C724 230 874 360 874 560 C874 760 724 905 512 905 Z');
  const PEACH_LEAF = (() => { const p = new Path2D(); p.ellipse(610, 212, 100, 40, -0.45, 0, Math.PI * 2); return p; })();
  const ell = (cx, cy, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); return p; };
  const CAT_HEAD = ell(512, 575, 345, 298);
  const CAT_EARS = [new Path2D('M206 430 C190 334 196 222 240 136 C300 164 372 222 430 292 Z'), new Path2D('M818 430 C834 334 828 222 784 136 C724 164 652 222 594 292 Z')];
  const CAT_INNER = [new Path2D('M246 392 C238 322 246 250 270 200 C306 224 342 256 372 292 Z'), new Path2D('M778 392 C786 322 778 250 754 200 C718 224 682 256 652 292 Z')];
  const PANDA_HEAD = ell(512, 592, 332, 286);
  const PANDA_EARS = [ell(280, 334, 100, 100), ell(744, 334, 100, 100)];
  const CHICK_BODY = ell(512, 590, 322, 306);
  const CHICK_WINGS = [ell(200, 650, 74, 112, 0.45), ell(824, 650, 74, 112, -0.45)];
  const CHICK_TUFT = [ell(470, 296, 38, 62, -0.45), ell(512, 280, 40, 74), ell(556, 296, 38, 62, 0.45)];
  const CLOUD = [ell(320, 628, 178, 170), ell(516, 500, 232, 220), ell(714, 618, 190, 180), ell(452, 718, 168, 140), ell(610, 722, 168, 140)];
  const DONUT = (() => { const p = new Path2D(); p.arc(512, 530, 362, 0, Math.PI * 2); p.closePath(); p.arc(512, 530, 112, 0, Math.PI * 2); p.closePath(); return p; })();
  const FROSTING = (() => {
    const p = new Path2D();
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2, r = 300 + 16 * Math.sin(a * 7) + (Math.sin(a * 3 + 1) > 0.75 ? 26 * (Math.sin(a * 3 + 1) - 0.75) * 4 : 0);
      i ? p.lineTo(512 + Math.cos(a) * r, 530 + Math.sin(a) * r) : p.moveTo(512 + Math.cos(a) * r, 530 + Math.sin(a) * r);
    }
    p.closePath();
    for (let i = 0; i <= 120; i++) {
      const a = -(i / 120) * Math.PI * 2, r = 150 + 8 * Math.sin(a * 9);
      i ? p.lineTo(512 + Math.cos(a) * r, 530 + Math.sin(a) * r) : p.moveTo(512 + Math.cos(a) * r, 530 + Math.sin(a) * r);
    }
    p.closePath();
    return p;
  })();
  const CONE = new Path2D('M300 560 L724 560 L546 904 Q512 958 478 904 Z');
  const SCOOP = new Path2D('M250 520 C228 330 360 214 512 214 C664 214 796 330 774 520 C802 548 790 594 742 588 C730 634 680 644 650 604 C620 646 560 656 540 610 C510 656 450 656 430 610 C400 644 344 638 330 592 C280 602 226 572 250 520 Z');
  const CHERRY = ell(512, 206, 50, 48);

  const SPRINKLES = ['#ffffff', '#ffd23f', '#5ec8ff', '#7cf08a', '#b07bff', '#ff6f91'];
  function sprinkle(x, px, py, a, c) {
    x.save(); x.translate(px, py); x.rotate(a);
    x.lineCap = 'round'; x.lineWidth = 11; x.strokeStyle = c;
    x.beginPath(); x.moveTo(-13, 0); x.lineTo(13, 0); x.stroke();
    x.restore();
  }

  const TOYS = [
    {
      id: 'toast', n: 'خبزة', f: 1, mat: 'foam', rise: 2.0, round: 0.13, puff: 0.07, seed: 3, bumpH: 0.018,
      sil(x) { x.fill(TOAST); },
      bump(x) { x.lineWidth = 64; x.stroke(TOAST); },
      paint(x, mode, R) {
        x.fillStyle = P.lin(x, 0, 160, 0, 880, [[0, '#fff4dc'], [1, '#f6d9a3']]);
        x.fillRect(0, 0, 1024, 1024);
        P.blob(x, 470, 480, 330, 260, '255,255,248', 0.6);
        P.speckle(x, R, 2600, [140, 150, 890, 890], '190,135,65', 0.2, 1.6, 5.5);
        P.speckle(x, R, 800, [140, 150, 890, 890], '255,255,255', 0.65, 1.5, 4.5);
        x.lineJoin = 'round';
        x.strokeStyle = 'rgba(214,140,60,.28)'; x.lineWidth = 112; x.stroke(TOAST);
        x.strokeStyle = '#e8a65a'; x.lineWidth = 76; x.stroke(TOAST);
        x.strokeStyle = '#c47426'; x.lineWidth = 40; x.stroke(TOAST);
        P.speckle(x, R, 500, [120, 130, 910, 900], '150,80,20', 0.18, 2, 6);
        P.face(x, { x: 512, y: 545, mode, gap: 180, s: 1.05 });
      },
    },
    {
      id: 'berry', n: 'فراولة', f: 1, mat: 'foam', rise: 1.6, round: 0.12, puff: 0.08, seed: 5,
      sil(x) { x.fill(BERRY); x.fill(BERRY_LEAVES); x.fill(BERRY_STEM); },
      paint(x, mode, R) {
        x.fillStyle = P.rad(x, 420, 430, 560, [[0, '#ff8f9b'], [0.5, '#ff4d64'], [1, '#d61f3d']]);
        x.fillRect(0, 0, 1024, 1024);
        P.blob(x, 380, 430, 170, 100, '255,255,255', 0.32, -0.5);
        for (let row = 0, y = 352; y < 870; y += 62, row++) {
          for (let sx = 196 + (row % 2) * 40; sx < 840; sx += 80) {
            const px = sx + (R() - 0.5) * 18, py = y + (R() - 0.5) * 18;
            if (!P.inside(x, BERRY, px, py) || Math.hypot(px - 512, py - 620) < 175) continue;
            x.fillStyle = 'rgba(140,10,40,.32)';
            x.beginPath(); x.ellipse(px + 3, py + 6, 9, 13, 0.2, 0, Math.PI * 2); x.fill();
            x.fillStyle = '#ffe58f';
            x.beginPath(); x.ellipse(px, py, 8, 12, 0.2, 0, Math.PI * 2); x.fill();
            x.fillStyle = 'rgba(255,255,255,.7)';
            x.beginPath(); x.arc(px - 2, py - 4, 3, 0, Math.PI * 2); x.fill();
          }
        }
        x.fillStyle = P.lin(x, 0, 190, 0, 340, [[0, '#6fe07f'], [1, '#2e9d48']]);
        x.fill(BERRY_LEAVES);
        x.fillStyle = '#3d8f3a';
        x.fill(BERRY_STEM);
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 5; x.lineCap = 'round';
        [-2.85, -2.25, -1.57, -0.89, -0.29].forEach((a) => {
          x.beginPath(); x.moveTo(512 + Math.cos(a) * 30, 286 + Math.sin(a) * 14); x.lineTo(512 + Math.cos(a) * 170, 286 + Math.sin(a) * 80); x.stroke();
        });
        P.face(x, { x: 512, y: 612, mode, gap: 170, cheek: '255,200,210', cheekA: 0.45 });
      },
    },
    {
      id: 'peach', n: 'خوخة', f: 1, mat: 'foam', rise: 2.2, round: 0.14, puff: 0.08, seed: 9,
      sil(x) { x.fill(PEACH); x.fill(PEACH_LEAF); },
      paint(x, mode, R) {
        x.fillStyle = P.rad(x, 420, 430, 600, [[0, '#ffe6cc'], [0.55, '#ffb894'], [1, '#ff8c8c']]);
        x.fillRect(0, 0, 1024, 1024);
        P.blob(x, 700, 720, 240, 200, '255,105,130', 0.32);
        P.blob(x, 390, 420, 160, 100, '255,255,255', 0.35, -0.5);
        P.speckle(x, R, 1600, [150, 240, 880, 910], '255,255,255', 0.35, 1, 3);
        x.lineCap = 'round';
        for (const [w, a] of [[30, 0.07], [16, 0.12], [7, 0.18]]) {
          x.strokeStyle = `rgba(220,90,100,${a})`; x.lineWidth = w;
          x.beginPath(); x.moveTo(512, 300); x.bezierCurveTo(470, 420, 468, 560, 520, 720); x.stroke();
        }
        x.fillStyle = P.lin(x, 520, 170, 700, 260, [[0, '#7be08a'], [1, '#2f9e4c']]);
        x.fill(PEACH_LEAF);
        x.strokeStyle = 'rgba(255,255,255,.4)'; x.lineWidth = 5;
        x.beginPath(); x.moveTo(530, 245); x.lineTo(700, 180); x.stroke();
        P.face(x, { x: 512, y: 600, mode, gap: 176 });
      },
    },
    {
      id: 'cat', n: 'قطة', f: 1, mat: 'foam', rise: 1.5, round: 0.12, puff: 0.07, seed: 13, bumpH: 0.022,
      sil(x) { CAT_EARS.forEach((p) => x.fill(p)); x.fill(CAT_HEAD); },
      bump(x) { x.beginPath(); x.ellipse(512, 650, 130, 84, 0, 0, Math.PI * 2); x.fill(); },
      paint(x, mode, R) {
        x.fillStyle = P.lin(x, 0, 200, 0, 880, [[0, '#fff0c4'], [1, '#ffd27a']]);
        x.fillRect(0, 0, 1024, 1024);
        x.fillStyle = '#ffb3c6';
        CAT_INNER.forEach((p) => x.fill(p));
        P.blob(x, 512, 660, 170, 110, '255,255,255', 0.55);
        x.lineCap = 'round'; x.strokeStyle = 'rgba(240,160,70,.75)'; x.lineWidth = 24;
        [[468, 318, 482, 380], [512, 300, 512, 372], [556, 318, 542, 380]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); });
        P.speckle(x, R, 900, [170, 140, 860, 880], '255,255,255', 0.35, 1, 3);
        x.strokeStyle = 'rgba(150,100,60,.45)'; x.lineWidth = 7;
        [[300, 640, 168, 618], [300, 668, 164, 680], [724, 640, 856, 618], [724, 668, 860, 680]].forEach(([a, b, c, d]) => { x.beginPath(); x.moveTo(a, b); x.lineTo(c, d); x.stroke(); });
        P.face(x, { x: 512, y: 555, mode, gap: 198, mouth: 'cat', mouthY: 84 });
        x.fillStyle = '#ff8fab';
        x.beginPath(); x.moveTo(492, 606); x.quadraticCurveTo(512, 598, 532, 606); x.quadraticCurveTo(522, 628, 512, 630); x.quadraticCurveTo(502, 628, 492, 606); x.fill();
      },
    },
    {
      id: 'panda', n: 'باندا', f: 0, mat: 'foam', rise: 2.4, round: 0.13, puff: 0.07, seed: 17,
      sil(x) { PANDA_EARS.forEach((p) => x.fill(p)); x.fill(PANDA_HEAD); },
      paint(x, mode, R) {
        x.fillStyle = '#ffffff';
        x.fillRect(0, 0, 1024, 1024);
        x.fillStyle = '#34303f';
        PANDA_EARS.forEach((p) => x.fill(p));
        x.fillStyle = P.rad(x, 440, 450, 520, [[0, '#ffffff'], [1, '#e6e3f0']]);
        x.fill(PANDA_HEAD);
        P.speckle(x, R, 700, [180, 300, 850, 880], '210,205,225', 0.3, 1.2, 3.2);
        x.fillStyle = '#34303f';
        x.beginPath(); x.ellipse(512 - 120, 588, 74, 96, 0.5, 0, Math.PI * 2); x.fill();
        x.beginPath(); x.ellipse(512 + 120, 588, 74, 96, -0.5, 0, Math.PI * 2); x.fill();
        P.face(x, { x: 512, y: 582, mode, gap: 240, eyeWhite: true, mouthY: 112, cheekA: 0.42 });
        x.fillStyle = '#34303f';
        x.beginPath(); x.ellipse(512, 652, 32, 22, 0, 0, Math.PI * 2); x.fill();
        x.fillStyle = 'rgba(255,255,255,.5)';
        x.beginPath(); x.ellipse(502, 645, 10, 6, 0, 0, Math.PI * 2); x.fill();
      },
    },
    {
      id: 'chick', n: 'صوص', f: 0, mat: 'foam', rise: 1.3, round: 0.12, puff: 0.08, seed: 19,
      sil(x) { CHICK_WINGS.forEach((p) => x.fill(p)); x.fill(CHICK_BODY); CHICK_TUFT.forEach((p) => x.fill(p)); },
      paint(x, mode, R) {
        x.fillStyle = P.rad(x, 430, 440, 600, [[0, '#fff6b0'], [0.55, '#ffd93d'], [1, '#f5b000']]);
        x.fillRect(0, 0, 1024, 1024);
        x.fillStyle = '#ffc21a';
        CHICK_WINGS.forEach((p) => x.fill(p));
        P.blob(x, 512, 720, 220, 150, '255,250,210', 0.55);
        P.speckle(x, R, 900, [180, 250, 850, 900], '255,255,255', 0.35, 1, 3);
        P.face(x, { x: 512, y: 560, mode, gap: 180, mouth: 'beak', mouthY: 50 });
      },
    },
    {
      id: 'cloud', n: 'غيمة', f: 1, mat: 'foam', rise: 2.6, round: 0.14, puff: 0.09, seed: 23,
      sil(x) { CLOUD.forEach((p) => x.fill(p)); },
      paint(x, mode, R) {
        x.fillStyle = P.lin(x, 0, 280, 0, 860, [[0, '#ffffff'], [1, '#cde9ff']]);
        x.fillRect(0, 0, 1024, 1024);
        P.blob(x, 520, 820, 330, 120, '150,195,255', 0.35);
        P.blob(x, 430, 430, 220, 140, '255,255,255', 0.7, -0.3);
        P.speckle(x, R, 700, [140, 280, 900, 860], '180,215,255', 0.3, 1.5, 4);
        P.face(x, { x: 520, y: 625, mode, gap: 168, cheek: '255,140,180' });
      },
    },
    {
      id: 'donut', n: 'دونات', f: 1, mat: 'foam', rise: 1.7, round: 0.11, puff: 0.04, seed: 29, bumpH: 0.022,
      sil(x) { x.fill(DONUT, 'evenodd'); },
      bump(x) { x.fill(FROSTING, 'evenodd'); },
      paint(x, mode, R) {
        x.fillStyle = P.rad(x, 440, 420, 620, [[0, '#f8d08f'], [1, '#d18a42']]);
        x.fillRect(0, 0, 1024, 1024);
        P.speckle(x, R, 900, [150, 170, 880, 900], '160,90,30', 0.18, 1.5, 4);
        x.fillStyle = P.rad(x, 420, 400, 460, [[0, '#ffc6df'], [1, '#ff7fb6']]);
        x.fill(FROSTING, 'evenodd');
        P.blob(x, 400, 360, 150, 70, '255,255,255', 0.45, -0.6);
        for (let i = 0; i < 70; i++) {
          const a = R() * Math.PI * 2, r = 180 + R() * 105, px = 512 + Math.cos(a) * r, py = 530 + Math.sin(a) * r;
          const rot = R() * 3.14, c = SPRINKLES[Math.floor(R() * SPRINKLES.length)];
          if (Math.hypot(px - 512, py - 762) < 118) continue;
          sprinkle(x, px, py, rot, c);
        }
        P.face(x, { x: 512, y: 758, mode, gap: 130, s: 0.9 });
      },
    },
    {
      id: 'icecream', n: 'آيس كريم', f: 0, mat: 'foam', rise: 1.9, round: 0.12, puff: 0.06, seed: 31, bumpH: 0.03,
      sil(x) { x.fill(CONE); x.fill(SCOOP); x.fill(CHERRY); },
      bump(x) { x.fill(SCOOP); x.fill(CHERRY); },
      paint(x, mode, R) {
        x.fillStyle = P.lin(x, 0, 560, 0, 920, [[0, '#f6cf8c'], [1, '#d8984a']]);
        x.fillRect(0, 0, 1024, 1024);
        x.strokeStyle = 'rgba(160,95,35,.45)'; x.lineWidth = 9;
        for (let k = -6; k <= 6; k++) {
          x.beginPath(); x.moveTo(512 + k * 60 - 260, 520); x.lineTo(512 + k * 60 + 260, 960); x.stroke();
          x.beginPath(); x.moveTo(512 + k * 60 + 260, 520); x.lineTo(512 + k * 60 - 260, 960); x.stroke();
        }
        x.fillStyle = P.rad(x, 420, 330, 420, [[0, '#ffe0ec'], [0.6, '#ffaacb'], [1, '#ff86b4']]);
        x.fill(SCOOP);
        P.blob(x, 390, 320, 150, 80, '255,255,255', 0.45, -0.5);
        for (let i = 0; i < 40; i++) {
          const px = 270 + R() * 490, py = 240 + R() * 330;
          const rot = R() * 3.14, c = SPRINKLES[Math.floor(R() * SPRINKLES.length)];
          if (!P.inside(x, SCOOP, px, py) || Math.hypot(px - 512, py - 420) < 150) continue;
          sprinkle(x, px, py, rot, c);
        }
        x.fillStyle = P.rad(x, 495, 190, 60, [[0, '#ff8b8b'], [1, '#d81f3c']]);
        x.fill(CHERRY);
        x.fillStyle = 'rgba(255,255,255,.75)';
        x.beginPath(); x.ellipse(494, 188, 13, 9, -0.6, 0, Math.PI * 2); x.fill();
        P.face(x, { x: 512, y: 410, mode, gap: 164 });
      },
    },
  ];
  App.Squish.collection({
    id: 'squishy',
    name: 'سكويشي',
    emoji: '🍞',
    colors: ['#ffe2b8', '#ffc078', '#d9893a'],
    bg: 'radial-gradient(ellipse 70% 55% at 50% 52%,#ffffff 0,rgba(255,255,255,0) 70%),linear-gradient(180deg,#fdeff6 0%,#e9f3ff 100%)',
    rank: 1,
    toys: TOYS,
  });
})();
