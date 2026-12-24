/* 57 — اصنع سكويشي: build your own foam squishy — shape, colour, face, decoration — and squeeze it while
   you make it. Teaches shapes and colours by name. */
(() => {
  const { el, Sound } = App;
  const { P } = App.Squish;
  const ell = (cx, cy, rx, ry, rot = 0) => { const p = new Path2D(); p.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2); return p; };
  function roundStar(cx, cy, R, r) {
    const v = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; v.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const p = new Path2D(), m0 = mid(v[9], v[0]);
    p.moveTo(m0[0], m0[1]);
    for (let i = 0; i < 10; i++) { const m = mid(v[i], v[(i + 1) % 10]); p.quadraticCurveTo(v[i][0], v[i][1], m[0], m[1]); }
    p.closePath();
    return p;
  }

  App.style(`
.g-maker .mk-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:rgba(255,255,255,.92);border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(20px,4.6vmin,40px);box-shadow:0 .9vmin 0 rgba(42,34,87,.1)}
.g-maker .mk-ask .spk{font-size:.7em}
.g-maker .mk-stage{position:absolute;top:calc(var(--top) + clamp(48px,8.5vmin,80px));bottom:calc(var(--bot) + var(--panel) + 1vmin);left:0;right:0}
.g-maker .mk-panel{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--panel);display:flex;flex-direction:column;align-items:center;gap:var(--gap)}
.g-maker .mk-tabs,.g-maker .mk-opts{display:flex;justify-content:center;gap:var(--gap)}
.g-maker .mk-tab{width:calc(var(--ob) * .86);height:calc(var(--ob) * .86);border-radius:50%;background:rgba(255,255,255,.65);display:grid;place-items:center;font-size:calc(var(--ob) * .46);line-height:1;box-shadow:0 .5vmin 0 rgba(42,34,87,.12);transition:transform .2s}
.g-maker .mk-tab.on{background:#fff;transform:scale(1.12);box-shadow:0 0 0 .5vmin #ffd23f,0 .5vmin 0 .5vmin rgba(42,34,87,.12)}
.g-maker .mk-done{background:radial-gradient(circle at 35% 30%,#b8ffd0,#2fd16b);box-shadow:0 .6vmin 0 #169c48}
.g-maker .mk-opt{width:var(--ob);height:var(--ob);border-radius:26%;background:rgba(255,255,255,.75);display:grid;place-items:center;padding:calc(var(--ob) * .08);font-size:calc(var(--ob) * .5);line-height:1;box-shadow:0 .5vmin 0 rgba(42,34,87,.12);transition:transform .2s}
.g-maker .mk-opt canvas{width:100%;height:100%;display:block}
.g-maker .mk-opt.on{background:#fff;transform:translateY(-.6vmin) scale(1.08);box-shadow:0 0 0 .5vmin #ffd23f,0 .5vmin 0 .5vmin rgba(42,34,87,.12)}
.g-maker .mk-opt:active,.g-maker .mk-tab:active{transform:scale(.9)}
.g-maker .mk-sw{width:78%;height:78%;border-radius:50%;box-shadow:inset 0 -.5vmin .8vmin rgba(0,0,0,.18),inset 0 .4vmin .6vmin rgba(255,255,255,.6)}
`);

  // ---------------------------------------------------------------- choices
  const SHAPES = [
    { k: 'circle', n: 'دائرة', face: [512, 560], parts: [ell(512, 560, 340, 322)] },
    { k: 'heart', n: 'قلب', face: [512, 470], parts: [new Path2D('M512 892 C258 716 104 560 104 346 C104 198 212 112 338 112 C426 112 482 160 512 238 C542 160 598 112 686 112 C812 112 920 198 920 346 C920 560 766 716 512 892 Z')] },
    { k: 'star', n: 'نجمة', face: [512, 566], s: 0.9, parts: [roundStar(512, 548, 420, 210)] },
    { k: 'cat', n: 'قطة', face: [512, 560], ears: 'cat', parts: [new Path2D('M206 430 C190 334 196 222 240 136 C300 164 372 222 430 292 Z'), new Path2D('M818 430 C834 334 828 222 784 136 C724 164 652 222 594 292 Z'), ell(512, 575, 345, 298)] },
    { k: 'bear', n: 'دب', face: [512, 580], ears: 'bear', parts: [ell(276, 332, 104, 104), ell(748, 332, 104, 104), ell(512, 592, 334, 288)] },
    { k: 'cloud', n: 'غيمة', face: [520, 625], parts: [ell(320, 628, 178, 170), ell(516, 500, 232, 220), ell(714, 618, 190, 180), ell(452, 718, 168, 140), ell(610, 722, 168, 140)] },
  ];
  const COLORS = [
    { n: 'وردي', c: ['#ffe3ef', '#ff9ac4', '#e9659c'] },
    { n: 'أصفر', c: ['#fff8c8', '#ffd93d', '#f2b000'] },
    { n: 'أزرق', c: ['#e2f3ff', '#7cc4ff', '#3a8ee6'] },
    { n: 'أخضر', c: ['#e6ffe0', '#8fe69a', '#3fb35e'] },
    { n: 'بنفسجي', c: ['#f1e6ff', '#c09bff', '#8a55e8'] },
    { n: 'برتقالي', c: ['#fff0dc', '#ffb46a', '#f07f22'] },
    { n: 'أبيض', c: ['#ffffff', '#f4f3fb', '#d8d6ea'] },
    { n: 'أحمر', c: ['#ffe0e3', '#ff6b7d', '#d9243f'] },
  ];
  const FACES = [
    { k: 'smile', n: 'ابتسامة' },
    { k: 'cat', n: 'وجه قطة' },
    { k: 'sparkle', n: 'عيون لامعة' },
    { k: 'sleepy', n: 'نعسان' },
  ];
  const DECOS = [
    { k: 'none', n: 'بلا زينة', e: '⭕' },
    { k: 'sprinkles', n: 'حلوى ملونة', e: '🎊' },
    { k: 'hearts', n: 'قلوب', e: '💗' },
    { k: 'stars', n: 'نجوم', e: '⭐' },
    { k: 'dots', n: 'نقاط', e: '⚪' },
  ];
  const SPR = ['#ffffff', '#ffd23f', '#5ec8ff', '#7cf08a', '#b07bff', '#ff6f91'];

  function heartPath(x, cx, cy, s) {
    x.beginPath();
    x.moveTo(cx, cy + s * 0.9);
    x.bezierCurveTo(cx - s * 1.3, cy, cx - s * 0.7, cy - s * 1.0, cx, cy - s * 0.35);
    x.bezierCurveTo(cx + s * 0.7, cy - s * 1.0, cx + s * 1.3, cy, cx, cy + s * 0.9);
    x.closePath();
  }
  function starPath(x, cx, cy, s) {
    x.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.45 : s; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    x.closePath();
  }

  function makeItem(st) {
    const S = SHAPES[st.shape], C = COLORS[st.color], F = FACES[st.face], Dk = DECOS[st.deco].k;
    return {
      id: 'diy-' + S.k, shapeKey: S.k, n: S.n, f: 1, mat: 'foam', rise: 1.7, round: 0.13, puff: 0.07, seed: 71,
      sil(x) { S.parts.forEach((p) => x.fill(p)); },
      paint(x, mode, R) {
        x.fillStyle = P.rad(x, 420, 430, 600, [[0, C.c[0]], [0.55, C.c[1]], [1, C.c[2]]]);
        x.fillRect(0, 0, 1024, 1024);
        if (S.ears === 'cat') {
          x.fillStyle = 'rgba(255,170,200,.85)';
          x.fill(new Path2D('M246 392 C238 322 246 250 270 200 C306 224 342 256 372 292 Z'));
          x.fill(new Path2D('M778 392 C786 322 778 250 754 200 C718 224 682 256 652 292 Z'));
        } else if (S.ears === 'bear') {
          P.blob(x, 276, 336, 62, 62, '255,255,255', 0.5);
          P.blob(x, 748, 336, 62, 62, '255,255,255', 0.5);
          P.blob(x, 512, 668, 150, 100, '255,255,255', 0.5);
        }
        P.blob(x, 400, 420, 170, 100, '255,255,255', 0.35, -0.5);
        P.speckle(x, R, 1300, [120, 120, 900, 920], '255,255,255', 0.3, 1.2, 3.5);
        const [fx, fy] = S.face, fs = S.s || 1;
        // decoration, kept away from the face
        const away = (px, py) => Math.hypot(px - fx, py - (fy + 30)) > 175 * fs;
        if (Dk !== 'none') {
          for (let i = 0; i < 90; i++) {
            const px = 130 + R() * 764, py = 120 + R() * 800, rot = R() * 3.14, c = SPR[Math.floor(R() * SPR.length)], z = 0.7 + R() * 0.6;
            if (!away(px, py)) continue;
            if (Dk === 'sprinkles') {
              x.save(); x.translate(px, py); x.rotate(rot); x.lineCap = 'round'; x.lineWidth = 11; x.strokeStyle = c;
              x.beginPath(); x.moveTo(-13, 0); x.lineTo(13, 0); x.stroke(); x.restore();
            } else if (Dk === 'hearts' && i % 3 === 0) {
              x.fillStyle = 'rgba(255,90,140,.85)'; heartPath(x, px, py, 22 * z); x.fill();
            } else if (Dk === 'stars' && i % 3 === 0) {
              x.fillStyle = 'rgba(255,210,50,.95)'; starPath(x, px, py, 24 * z); x.fill();
            } else if (Dk === 'dots' && i % 2 === 0) {
              x.fillStyle = 'rgba(255,255,255,.8)'; x.beginPath(); x.arc(px, py, 16 * z, 0, Math.PI * 2); x.fill();
            }
          }
        }
        const look = F.k;
        if (look === 'sleepy' && mode === 'open') mode = 'happy';
        P.face(x, { x: fx, y: fy, s: fs, mode, gap: 176, mouth: look === 'cat' ? 'cat' : 'smile', mouthY: look === 'cat' ? 52 : 44 });
        if (look === 'cat') {
          x.strokeStyle = 'rgba(80,50,60,.45)'; x.lineWidth = 7; x.lineCap = 'round';
          [[-150, 70, -270, 52], [-150, 96, -272, 110], [150, 70, 270, 52], [150, 96, 272, 110]].forEach(([a, b, c2, d]) => { x.beginPath(); x.moveTo(fx + a * fs, fy + b * fs); x.lineTo(fx + c2 * fs, fy + d * fs); x.stroke(); });
        }
        if (look === 'sparkle' && mode === 'open') {
          // extra sparkle highlights in the eyes
          [-88, 88].forEach((dx) => {
            x.fillStyle = '#fff';
            starPath(x, fx + (dx - 8) * fs, fy + 8 * fs, 9 * fs); x.fill();
          });
          x.fillStyle = 'rgba(255,255,255,.9)';
          starPath(x, fx - 150 * fs, fy - 70 * fs, 20 * fs); x.fill();
          starPath(x, fx + 160 * fs, fy - 80 * fs, 14 * fs); x.fill();
        }
      },
    };
  }

  App.register({
    id: 'maker',
    name: 'اصنع سكويشي',
    emoji: '🎨',
    colors: ['#ffd6f0', '#ff8fd1', '#c94f9a'],
    bg: 'radial-gradient(ellipse 70% 55% at 50% 50%,#ffffff 0,rgba(255,255,255,0) 70%),linear-gradient(180deg,#fff1e6 0%,#f1e9ff 100%)',
    cat: 'squishy',
    rank: 3,
    start(g) {
      const st = Object.assign({ shape: 0, color: 0, face: 0, deco: 1 }, App.store.get('maker', {}));
      let tab = 0, made = 0;
      const ask = el('button', 'mk-ask', '<span class="spk">🔊</span><span class="t">اصنع سكويشي!</span>');
      const stage = el('div', 'mk-stage');
      const panel = el('div', 'mk-panel', '<div class="mk-tabs"></div><div class="mk-opts"></div>');
      g.root.append(stage, panel, ask);
      const tabsEl = panel.firstChild, optsEl = panel.lastChild;
      const eng = App.Squish.create(g, stage, { fit: 0.88 });

      // the squishy for the album
      const work = g.work(() => {
        const k = document.createElement('canvas'), c = k.getContext('2d'); k.width = k.height = 900;
        const q = c.createRadialGradient(450, 430, 40, 450, 450, 620); q.addColorStop(0, '#fff'); q.addColorStop(1, '#ffd3ee'); c.fillStyle = q; c.fillRect(0, 0, 900, 900);
        c.drawImage(App.Squish.thumb(makeItem(st), 760), 70, 70, 760, 760);
        return k;
      });

      const TABS = [
        { e: '🔷', n: 'الشكل', key: 'shape', list: SHAPES },
        { e: '🎨', n: 'اللون', key: 'color', list: COLORS },
        { e: '😊', n: 'الوجه', key: 'face', list: FACES },
        { e: '✨', n: 'الزينة', key: 'deco', list: DECOS },
      ];
      const tabBtns = TABS.map((T, i) => {
        const b = el('button', 'mk-tab', T.e);
        b.setAttribute('aria-label', T.n);
        b.addEventListener('click', () => { if (!g.alive) return; Sound.tap(); tab = i; drawTabs(); drawOpts(); g.say(T.n); });
        tabsEl.append(b);
        return b;
      });
      const done = el('button', 'mk-tab mk-done', '🎉');
      done.setAttribute('aria-label', 'انتهيت');
      tabsEl.append(done);

      function optionFace(i) {
        const c = document.createElement('canvas');
        c.width = c.height = 120;
        const x = c.getContext('2d');
        const col = COLORS[st.color].c;
        x.fillStyle = P.rad(x, 50, 48, 70, [[0, col[0]], [0.6, col[1]], [1, col[2]]]);
        x.beginPath(); x.arc(60, 60, 56, 0, Math.PI * 2); x.fill();
        x.save(); x.translate(60, 60); x.scale(0.22, 0.22); x.translate(-512, -560);
        const look = FACES[i].k;
        P.face(x, { x: 512, y: 540, mode: look === 'sleepy' ? 'happy' : 'open', gap: 176, mouth: look === 'cat' ? 'cat' : 'smile', s: 1.6 });
        x.restore();
        return c;
      }
      function drawTabs() { tabBtns.forEach((b, i) => b.classList.toggle('on', i === tab)); }
      function drawOpts() {
        const T = TABS[tab];
        optsEl.innerHTML = '';
        T.list.forEach((o, i) => {
          const b = el('button', 'mk-opt');
          b.setAttribute('aria-label', o.n);
          if (T.key === 'shape') b.append(App.Squish.thumb(makeItem(Object.assign({}, st, { shape: i, deco: 0, face: 0 })), 110));
          else if (T.key === 'color') { const sw = el('span', 'mk-sw'); sw.style.background = `radial-gradient(circle at 35% 30%,${o.c[0]},${o.c[1]} 55%,${o.c[2]})`; b.append(sw); }
          else if (T.key === 'face') b.append(optionFace(i));
          else b.textContent = o.e;
          b.classList.toggle('on', st[T.key] === i);
          b.addEventListener('click', () => {
            if (!g.alive) return;
            const changedShape = T.key === 'shape' && st.shape !== i;
            if (made) { made = 0; work.next(); } // a change after «done»: this is a new one
            if (st[T.key] !== i) work.touch();
            st[T.key] = i;
            App.store.set('maker', st);
            Sound.pop();
            g.say(o.n);
            optsEl.querySelectorAll('.mk-opt').forEach((n, k) => n.classList.toggle('on', k === i));
            apply(changedShape);
            if (T.key === 'color') drawOpts();
          });
          optsEl.append(b);
        });
        layout();
      }
      function apply(plop) {
        eng.setItem(makeItem(st), plop);
      }
      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        const side = Math.max(16, Math.min(W, H) * 0.03), gap = Math.max(6, Math.min(W, H) * 0.016);
        const most = Math.max(TABS.length + 1, ...TABS.map((t) => t.list.length));
        const ob = Math.max(44, Math.min(96, Math.min(W, H) * 0.12, (W - side * 2 - gap * (most - 1)) / most));
        g.root.style.setProperty('--ob', ob + 'px');
        g.root.style.setProperty('--gap', gap + 'px');
        g.root.style.setProperty('--panel', ob * 0.86 + ob + gap + 'px');
        eng.layout();
      }

      done.addEventListener('click', () => {
        if (!g.alive) return;
        if (!made) work.touch();
        made++;
        eng.wiggle();
        g.celebrate({ work, emoji: '🍡', text: 'سكويشي جميل!', say: 'واو! سكويشي جميل!' });
      });
      ask.addEventListener('click', () => { Sound.tap(); g.say('اصنع سكويشي! اختر الشكل واللون'); });
      const poke = g.idle(14000, () => { g.say('اضغط على السكويشي!'); eng.wiggle(); });
      g.on(stage, 'pointerdown', () => poke());

      drawTabs();
      drawOpts();
      layout();
      g.onResize(layout);
      apply(true);
      g.timeout(() => g.say('اصنع سكويشي! اختر الشكل واللون'), 300);
    },
  });
})();
