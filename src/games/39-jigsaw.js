/* 39 — البازل: a picture breaks into pieces (2 → 4 → 6 → 9); drag each piece back to its place */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-jigsaw .jg-area{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-jigsaw .jg-board{position:absolute;z-index:0;border-radius:2.4vmin;overflow:hidden;background:#fff;box-shadow:0 0 0 1.1vmin #fff,0 1.5vmin 0 1.1vmin rgba(42,34,87,.14),0 3vmin 5vmin 1vmin rgba(42,34,87,.18)}
.g-jigsaw .jg-ghost,.g-jigsaw .jg-full{position:absolute;inset:0;background-image:var(--img);background-size:100% 100%}
.g-jigsaw .jg-ghost{opacity:.3;filter:saturate(.55)}
.g-jigsaw .jg-full{z-index:3;opacity:0;transition:opacity .6s;pointer-events:none}
.g-jigsaw .jg-board.show .jg-full{opacity:1}
.g-jigsaw .jg-cell{position:absolute;z-index:1}
.g-jigsaw .jg-cell::before{content:"";position:absolute;inset:.7vmin;border-radius:1.4vmin;border:.5vmin dashed rgba(255,255,255,.95);box-shadow:0 0 0 .25vmin rgba(42,34,87,.12),inset 0 0 0 .25vmin rgba(42,34,87,.12);transition:opacity .2s}
.g-jigsaw .jg-cell.glow::before{border-color:#ffd23f;border-style:solid;animation:jigsaw-glow .7s ease-in-out infinite alternate}
.g-jigsaw .jg-cell.filled{background-image:var(--img);background-repeat:no-repeat;animation:jigsaw-settle .45s ease-out}
.g-jigsaw .jg-cell.filled::before{opacity:0;animation:none}
.g-jigsaw .jg-shine{position:absolute;inset:0;z-index:4;pointer-events:none;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.75) 45%,rgba(255,255,255,0) 60%) no-repeat;background-size:250% 100%;background-position:150% 0;opacity:0}
.g-jigsaw .jg-board.done{animation:jigsaw-done 1.1s ease-in-out 2}
.g-jigsaw .jg-board.done .jg-shine{opacity:1;animation:jigsaw-sweep 1.3s ease-in-out .2s 2}
.g-jigsaw .jg-pc{position:absolute;left:0;top:0;z-index:5;touch-action:none;cursor:grab}
.g-jigsaw .jg-in{width:100%;height:100%;border-radius:1.2vmin;background-image:var(--img);background-repeat:no-repeat;box-shadow:0 0 0 .55vmin #fff,0 1vmin 0 .55vmin rgba(42,34,87,.16),0 1.6vmin 2.6vmin rgba(42,34,87,.2);transform:rotate(var(--r,0deg));transition:transform .25s,box-shadow .25s}
.g-jigsaw .jg-pc.dragging .jg-in,.g-jigsaw .jg-pc.placed .jg-in{transform:none}
.g-jigsaw .jg-pc.placed .jg-in{box-shadow:0 0 0 0 #fff;border-radius:0}
.g-jigsaw .jg-pc.hint .jg-in{animation:jigsaw-hint .9s ease-in-out infinite}
.g-jigsaw .jg-area.busy{pointer-events:none}
@keyframes jigsaw-glow{from{box-shadow:0 0 0 .3vmin rgba(255,210,63,.5),inset 0 0 1vmin rgba(255,210,63,.4)}to{box-shadow:0 0 0 1vmin rgba(255,210,63,.85),inset 0 0 3vmin rgba(255,210,63,.8)}}
@keyframes jigsaw-settle{0%{filter:brightness(1.6)}100%{filter:none}}
@keyframes jigsaw-hint{0%,100%{transform:rotate(var(--r,0deg)) scale(1)}50%{transform:rotate(0deg) scale(1.1)}}
@keyframes jigsaw-done{0%,100%{box-shadow:0 0 0 1.1vmin #fff,0 1.5vmin 0 1.1vmin rgba(42,34,87,.14),0 3vmin 5vmin 1vmin rgba(42,34,87,.18)}50%{box-shadow:0 0 0 1.4vmin #fff6b8,0 0 6vmin 3vmin #ffd23f,0 0 12vmin 4vmin rgba(255,170,60,.6)}}
@keyframes jigsaw-sweep{from{background-position:150% 0}to{background-position:-60% 0}}
`);

  /* ---------- picture painting (canvas → data URL) ---------- */
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  const SCENES = [
    { e: '🦁', n: 'أسد', sky: ['#8fd8ff', '#e8f9ff'], sun: [0.84, 0.15], clouds: [[0.3, 0.14], [0.62, 0.24]], ground: { y: 0.66, c: ['#a6e57f', '#5cb84a'] },
      deco: [['🌳', 0.13, 0.56, 0.24], ['🌼', 0.28, 0.9, 0.08], ['🌼', 0.86, 0.88, 0.08], ['🦋', 0.22, 0.3, 0.09]], hero: [0.56, 0.6, 0.46] },
    { e: '🚀', n: 'صاروخ', sky: ['#171a57', '#5a2d91'], stars: 60,
      deco: [['🌙', 0.17, 0.17, 0.17], ['🪐', 0.82, 0.8, 0.18], ['⭐', 0.86, 0.15, 0.08], ['⭐', 0.12, 0.66, 0.07], ['🌍', 0.18, 0.88, 0.13]], hero: [0.52, 0.48, 0.48] },
    { e: '🐳', n: 'حوت', sky: ['#bfeaff', '#e8f8ff'], sun: [0.86, 0.1], sea: { y: 0.3, c: ['#4fcbff', '#1264c8'] }, sand: 0.88, bubbles: 14,
      deco: [['🐠', 0.18, 0.7, 0.11], ['🐟', 0.84, 0.5, 0.1], ['🐚', 0.8, 0.93, 0.08], ['🌿', 0.12, 0.9, 0.1]], hero: [0.52, 0.58, 0.46] },
    { e: '🦄', n: 'حصان سحري', sky: ['#ffd3ef', '#e6e2ff'], rainbow: true, clouds: [[0.18, 0.62], [0.84, 0.6]], ground: { y: 0.76, c: ['#bff3a6', '#7fd46b'] },
      deco: [['🌸', 0.14, 0.9, 0.09], ['🌷', 0.87, 0.88, 0.1], ['✨', 0.82, 0.16, 0.09], ['✨', 0.18, 0.2, 0.08]], hero: [0.52, 0.6, 0.46] },
    { e: '🐢', n: 'سلحفاة', sky: ['#9ee0ff', '#e8fbff'], sun: [0.16, 0.14], sea: { y: 0.4, c: ['#56d0ff', '#2a8fe0'] }, sand: 0.6,
      deco: [['⛱️', 0.18, 0.6, 0.2], ['🐚', 0.86, 0.9, 0.08], ['🦀', 0.82, 0.68, 0.1], ['⛵', 0.74, 0.42, 0.1]], hero: [0.52, 0.77, 0.4] },
    { e: '🦋', n: 'فراشة', sky: ['#a8e4ff', '#f0fbff'], sun: [0.84, 0.14], clouds: [[0.22, 0.16]], ground: { y: 0.72, c: ['#9be07a', '#4fae45'] },
      deco: [['🌷', 0.1, 0.84, 0.12], ['🌻', 0.27, 0.8, 0.14], ['🌼', 0.5, 0.9, 0.1], ['🌻', 0.72, 0.8, 0.14], ['🌷', 0.9, 0.84, 0.12]], hero: [0.5, 0.42, 0.44] },
    { e: '🚂', n: 'قطار', sky: ['#ffe2a8', '#fff8e6'], sun: [0.82, 0.18], clouds: [[0.25, 0.16]], ground: { y: 0.6, c: ['#9fe07f', '#58b54c'] }, track: 0.83,
      deco: [['🌲', 0.11, 0.52, 0.18], ['🌲', 0.9, 0.55, 0.15]], hero: [0.5, 0.68, 0.42] },
    { e: '🦕', n: 'ديناصور', sky: ['#c6f4d0', '#f4fff0'], sun: [0.18, 0.15], ground: { y: 0.7, c: ['#92d46b', '#4d9e3f'] },
      deco: [['🌴', 0.13, 0.55, 0.26], ['🌴', 0.88, 0.58, 0.22], ['🌿', 0.32, 0.92, 0.1], ['🌿', 0.7, 0.93, 0.09]], hero: [0.52, 0.6, 0.46] },
    { e: '🐥', n: 'صوص', sky: ['#bfe8ff', '#f2fbff'], sun: [0.84, 0.15], clouds: [[0.3, 0.2]], ground: { y: 0.68, c: ['#f8e27f', '#d9b84a'] },
      deco: [['🌻', 0.14, 0.6, 0.18], ['🥚', 0.83, 0.88, 0.09], ['🌾', 0.87, 0.62, 0.14], ['🌼', 0.3, 0.92, 0.07]], hero: [0.53, 0.64, 0.42] },
  ];

  function emoji(c, e, x, y, size) {
    c.font = `${Math.round(size)}px ${EMOJI_FONT}`;
    c.fillStyle = '#000';
    c.globalAlpha = 1;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(e, x, y);
  }
  function cloud(c, x, y, r) {
    c.fillStyle = 'rgba(255,255,255,.95)';
    [[0, 0, 1], [-0.9, 0.25, 0.72], [0.9, 0.25, 0.72], [-0.4, 0.35, 0.8], [0.45, 0.32, 0.8]].forEach(([dx, dy, k]) => {
      c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, Math.PI * 2); c.fill();
    });
  }
  function paint(sc) {
    const S = 600;
    const cv = document.createElement('canvas');
    cv.width = cv.height = S;
    const c = cv.getContext('2d');
    let gr = c.createLinearGradient(0, 0, 0, S);
    gr.addColorStop(0, sc.sky[0]); gr.addColorStop(1, sc.sky[1]);
    c.fillStyle = gr; c.fillRect(0, 0, S, S);
    if (sc.stars) {
      for (let i = 0; i < sc.stars; i++) {
        c.fillStyle = `rgba(255,255,255,${rand(0.4, 1).toFixed(2)})`;
        c.beginPath(); c.arc(rand(0, S), rand(0, S), rand(1, 3.2), 0, Math.PI * 2); c.fill();
      }
    }
    if (sc.rainbow) {
      ['#ff5d6c', '#ff9f43', '#ffd93d', '#5ed67a', '#4dabff', '#a66bff'].forEach((col, i) => {
        c.strokeStyle = col; c.lineWidth = S * 0.035;
        c.beginPath(); c.arc(S / 2, S * 0.8, S * (0.46 - i * 0.034), Math.PI, 0); c.stroke();
      });
    }
    if (sc.sun) {
      const [sx, sy] = [sc.sun[0] * S, sc.sun[1] * S], r = S * 0.075;
      c.strokeStyle = 'rgba(255,200,40,.75)'; c.lineWidth = S * 0.016; c.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        c.beginPath(); c.moveTo(sx + Math.cos(a) * r * 1.35, sy + Math.sin(a) * r * 1.35); c.lineTo(sx + Math.cos(a) * r * 1.85, sy + Math.sin(a) * r * 1.85); c.stroke();
      }
      gr = c.createRadialGradient(sx - r * 0.3, sy - r * 0.3, r * 0.1, sx, sy, r);
      gr.addColorStop(0, '#fff6c0'); gr.addColorStop(1, '#ffc21a');
      c.fillStyle = gr; c.beginPath(); c.arc(sx, sy, r, 0, Math.PI * 2); c.fill();
    }
    (sc.clouds || []).forEach(([x, y]) => cloud(c, x * S, y * S, S * 0.05));
    if (sc.sea) {
      const y0 = sc.sea.y * S;
      gr = c.createLinearGradient(0, y0, 0, S);
      gr.addColorStop(0, sc.sea.c[0]); gr.addColorStop(1, sc.sea.c[1]);
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, S);
      for (let x = 0; x <= S; x += 10) c.lineTo(x, y0 + Math.sin(x / 30) * S * 0.012);
      c.lineTo(S, S); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = S * 0.008;
      for (let k = 1; k < 4; k++) {
        const yy = y0 + k * S * 0.07;
        c.beginPath();
        for (let x = 0; x <= S; x += 10) c.lineTo(x, yy + Math.sin(x / 26 + k) * S * 0.008);
        c.stroke();
      }
    }
    if (sc.bubbles) {
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2.5;
      for (let i = 0; i < sc.bubbles; i++) { c.beginPath(); c.arc(rand(0, S), rand(S * 0.4, S * 0.85), rand(4, 12), 0, Math.PI * 2); c.stroke(); }
    }
    if (sc.sand) {
      const y0 = sc.sand * S;
      gr = c.createLinearGradient(0, y0, 0, S);
      gr.addColorStop(0, '#ffe8ad'); gr.addColorStop(1, '#f2c565');
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, S);
      for (let x = 0; x <= S; x += 10) c.lineTo(x, y0 + Math.sin(x / 70) * S * 0.015);
      c.lineTo(S, S); c.closePath(); c.fill();
      c.fillStyle = 'rgba(200,140,40,.25)';
      for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(rand(0, S), rand(y0 + 8, S), rand(1, 2.5), 0, Math.PI * 2); c.fill(); }
    }
    if (sc.ground) {
      const y0 = sc.ground.y * S;
      gr = c.createLinearGradient(0, y0, 0, S);
      gr.addColorStop(0, sc.ground.c[0]); gr.addColorStop(1, sc.ground.c[1]);
      c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, S); c.lineTo(0, y0 + S * 0.04);
      c.bezierCurveTo(S * 0.25, y0 - S * 0.06, S * 0.55, y0 + S * 0.06, S, y0 - S * 0.02);
      c.lineTo(S, S); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,255,255,.18)';
      for (let i = 0; i < 26; i++) { c.beginPath(); c.ellipse(rand(0, S), rand(y0 + S * 0.06, S), S * 0.012, S * 0.005, 0, 0, Math.PI * 2); c.fill(); }
    }
    if (sc.track) {
      const y = sc.track * S;
      c.fillStyle = '#9a6a3c';
      for (let x = 6; x < S; x += S * 0.06) c.fillRect(x, y - S * 0.012, S * 0.03, S * 0.05);
      c.fillStyle = '#6d6f80';
      c.fillRect(0, y - S * 0.004, S, S * 0.012);
      c.fillRect(0, y + S * 0.026, S, S * 0.012);
    }
    sc.deco.forEach(([e, x, y, s]) => emoji(c, e, x * S, y * S, s * S));
    c.save();
    c.shadowColor = 'rgba(42,34,87,.3)'; c.shadowBlur = S * 0.03; c.shadowOffsetY = S * 0.018;
    emoji(c, sc.e, sc.hero[0] * S, sc.hero[1] * S, sc.hero[2] * S);
    c.restore();
    try { return cv.toDataURL('image/jpeg', 0.9); } catch (e) { return cv.toDataURL(); }
  }

  const LEVELS = [2, 2, 4, 4, 6, 6, 9];
  const posP = (i, n) => (n > 1 ? (i / (n - 1)) * 100 : 0);

  App.register({
    id: 'jigsaw',
    name: 'البازل',
    emoji: '🧩',
    colors: ['#7fd8ff', '#2fa8f0', '#1772b0'],
    bg: 'radial-gradient(rgba(255,255,255,.55) 2px,transparent 2.5px) 0 0/28px 28px,linear-gradient(160deg,#ffe7f3 0%,#e3ecff 55%,#dff8ea 100%)',
    cat: 'logic',
    start(g) {
      const M = App.Learn.start(g, { board: true });
      let slips = 0, scene = null, lastScene = null, cols = 2, rows = 1, n = 2, busy = true, L = null;
      let pieces = [], cells = [];
      const q = el('button', 'q-bubble', '<span>🧩</span><span class="t">ركّب الصورة</span><span class="spk">🔊</span>');
      const area = el('div', 'jg-area busy');
      const board = el('div', 'jg-board', '<div class="jg-ghost"></div><div class="jg-cells"></div><div class="jg-full"></div><div class="jg-shine"></div>');
      area.append(board);
      g.root.append(area, q);
      const cellsBox = board.querySelector('.jg-cells');

      function computeLayout() {
        const W = area.clientWidth, H = area.clientHeight;
        if (!W || !H) return null;
        const land = W >= H;
        const gap = Math.max(10, Math.min(W, H) * 0.03);
        const m = Math.ceil(n / 2);
        let res = null;
        for (let f = 1; f >= 0.5; f -= 0.04) {
          const B = (land ? Math.min(H * 0.98, W * 0.5) : Math.min(W * 0.98, H * 0.5)) * f;
          const cw = B / cols, ch = B / rows;
          const rw = land ? (W - B) / 2 - gap : W;
          const rh = land ? H : (H - B) / 2 - gap;
          if (rw < 20 || rh < 20) continue;
          const fit = App.fitGrid(m, rw, rh, gap * 0.6, ch / cw);
          const k = Math.min(0.88, (fit.w * 0.92) / cw);
          res = { W, H, B, cw, ch, k, land, rw, rh, fit };
          if (k >= 0.74) break;
        }
        return res;
      }

      function placeBoard() {
        board.style.width = board.style.height = L.B + 'px';
        board.style.left = (L.W - L.B) / 2 + 'px';
        board.style.top = (L.H - L.B) / 2 + 'px';
      }

      // tray spots: half the pieces on each side of the board (left/right in landscape, above/below in portrait)
      function traySpots(count) {
        const regions = L.land
          ? [{ x: 0, y: 0, w: L.rw, h: L.H }, { x: L.W - L.rw, y: 0, w: L.rw, h: L.H }]
          : [{ x: 0, y: 0, w: L.W, h: L.rh }, { x: 0, y: L.H - L.rh, w: L.W, h: L.rh }];
        const m = Math.ceil(count / 2);
        const pw = L.cw * L.k, ph = L.ch * L.k;
        const out = [];
        regions.forEach((R, ri) => {
          const want = ri === 0 ? m : count - m;
          const { cols: fc, rows: fr } = L.fit;
          const sw = R.w / fc, sh = R.h / fr;
          const spots = [];
          for (let r = 0; r < fr; r++) for (let c = 0; c < fc; c++) spots.push([c, r]);
          shuffle(spots).slice(0, want).forEach(([c, r]) => {
            const jx = Math.max(0, (sw - pw) / 2) * 0.6, jy = Math.max(0, (sh - ph) / 2) * 0.6;
            out.push({ x: R.x + (c + 0.5) * sw + rand(-jx, jx), y: R.y + (r + 0.5) * sh + rand(-jy, jy) });
          });
        });
        return shuffle(out);
      }

      function buildCells() {
        cellsBox.innerHTML = '';
        cells = [];
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const d = el('div', 'jg-cell');
            d.style.cssText = `left:${(c * 100) / cols}%;top:${(r * 100) / rows}%;width:${100 / cols}%;height:${100 / rows}%;background-size:${cols * 100}% ${rows * 100}%;background-position:${posP(c, cols)}% ${posP(r, rows)}%`;
            cellsBox.append(d);
            cells.push({ c, r, d, filled: false });
          }
        }
      }

      function buildPieces(fly) {
        pieces.forEach((p) => p.node.remove());
        const todo = cells.filter((cl) => !cl.filled);
        const spots = traySpots(todo.length);
        const pw = L.cw * L.k, ph = L.ch * L.k;
        pieces = todo.map((cl, i) => {
          const node = el('div', 'jg-pc', '<div class="jg-in"></div>');
          const inner = node.firstChild;
          const s = spots[i];
          node.style.width = pw + 'px';
          node.style.height = ph + 'px';
          node.style.left = s.x - pw / 2 + 'px';
          node.style.top = s.y - ph / 2 + 'px';
          inner.style.backgroundSize = `${cols * 100}% ${rows * 100}%`;
          inner.style.backgroundPosition = `${posP(cl.c, cols)}% ${posP(cl.r, rows)}%`;
          inner.style.setProperty('--r', rand(-9, 9).toFixed(1) + 'deg');
          area.append(node);
          const item = { cell: cl, node, k: L.k, wrong: 0 };
          App.draggable(g, node, {
            lift: (1 / L.k) * 1.03,
            onStart: () => {
              poke();
              node.classList.remove('hint');
              cells.forEach((o) => o.d.classList.remove('glow'));
            },
            onDrop: (pt, st) => drop(item, pt, st),
          });
          if (fly) {
            const bx = (L.W - L.B) / 2 + (cl.c + 0.5) * L.cw, by = (L.H - L.B) / 2 + (cl.r + 0.5) * L.ch;
            try {
              node.animate(
                [{ transform: `translate(${bx - s.x}px,${by - s.y}px) scale(${1 / L.k})` }, { transform: 'translate(0,0) scale(1)' }],
                { duration: 750, delay: 120 + i * 90, easing: 'cubic-bezier(.45,0,.3,1.25)', fill: 'backwards' }
              );
            } catch (e) {}
          }
          return item;
        });
      }

      function round() {
        busy = true;
        area.classList.add('busy');
        slips = 0;
        M.ask();
        n = LEVELS[M.step] || pick([6, 9, 9]);
        const land = area.clientWidth >= area.clientHeight;
        [cols, rows] = n === 2 ? (land ? [2, 1] : [1, 2]) : n === 4 ? [2, 2] : n === 6 ? (land ? [3, 2] : [2, 3]) : [3, 3];
        scene = pick(SCENES.filter((s) => s !== lastScene));
        lastScene = scene;
        area.style.setProperty('--img', `url("${paint(scene)}")`);
        board.classList.remove('done');
        board.classList.add('show');
        pieces.forEach((p) => p.node.remove());
        pieces = [];
        buildCells();
        L = computeLayout();
        if (!L) { g.timeout(round, 300); return; }
        placeBoard();
        App.popIn(board);
        g.progress(0, n);
        g.say(`صورة ${scene.n}! هيا نركّبها`);
        g.timeout(() => {
          board.classList.remove('show');
          Sound.whoosh();
          buildPieces(true);
        }, 1900);
        g.timeout(() => {
          busy = false;
          area.classList.remove('busy');
          poke();
        }, 1900 + 900 + n * 90);
      }

      function boardCenter(cl) {
        const r = board.getBoundingClientRect();
        return { x: r.left + ((cl.c + 0.5) * r.width) / cols, y: r.top + ((cl.r + 0.5) * r.height) / rows, cw: r.width / cols, ch: r.height / rows, r };
      }

      function drop(item, pt, st) {
        if (busy) return false;
        const own = boardCenter(item.cell);
        const d = App.dist(pt, own);
        let near = null, nd = 1e9;
        cells.forEach((cl) => {
          if (cl.filled) return;
          const cc = boardCenter(cl);
          const dd = App.dist(pt, cc);
          if (dd < nd) { nd = dd; near = cl; }
        });
        if (d < Math.min(own.cw, own.ch) * 0.45 || (near === item.cell && d < Math.max(own.cw, own.ch) * 0.75)) {
          item.node.classList.add('placed');
          st.snapTo(own, 1 / item.k, 320);
          st.lock();
          Sound.drop();
          place(item, own);
          return true;
        }
        const R = own.r;
        const onBoard = pt.x > R.left - own.cw * 0.3 && pt.x < R.right + own.cw * 0.3 && pt.y > R.top - own.ch * 0.3 && pt.y < R.bottom + own.ch * 0.3;
        if (onBoard) {
          item.wrong++; slips++;
          M.bad();
          Sound.oops();
          g.say(pick(['ليس هنا', 'مكان آخر!', 'جرّب مكاناً آخر']));
          if (item.wrong >= 2) {
            item.cell.d.classList.add('glow');
            g.timeout(() => App.handHint(g, item.node, item.cell.d), 600);
          }
        }
        return false;
      }

      function place(item, at) {
        pieces = pieces.filter((p) => p !== item);
        const cl = item.cell;
        cl.filled = true;
        cl.d.classList.remove('glow');
        g.timeout(() => {
          cl.d.classList.add('filled');
          item.node.remove();
          Sound.good();
          FX.burst(at.x, at.y, { count: 18, speed: 380 });
          FX.ring(at.x, at.y, '#fff', Math.max(at.cw, at.ch) * 0.7);
          const done = cells.filter((o) => o.filled).length;
          g.progress(done, n);
          if (done === n) complete();
          else if (Math.random() < 0.5) g.say(g.cheer());
        }, 330);
      }

      function complete() {
        busy = true;
        board.classList.add('show', 'done');
        Sound.sparkle();
        const r = board.getBoundingClientRect();
        [[0.15, 0.15], [0.85, 0.15], [0.15, 0.85], [0.85, 0.85], [0.5, 0.5]].forEach(([fx, fy], i) =>
          g.timeout(() => FX.burst(r.left + r.width * fx, r.top + r.height * fy, { count: 22 }), i * 140)
        );
        g.timeout(() => FX.floatUp(r.left + r.width / 2, r.top + r.height * 0.4, [scene.e, '✨', '💖'], 4), 300);
        g.say(`${scene.n}! ${g.cheer()}`);
        const prize = M.board(slips, 1, n);
        g.timeout(() => g.celebrate({ prize, emoji: scene.e, then: round }), 2000);
      }

      const poke = g.idle(10000, () => {
        if (busy || !pieces.length) return;
        const it = pick(pieces);
        it.node.classList.add('hint');
        g.say('اسحب القطعة إلى مكانها');
        App.handHint(g, it.node, it.cell.d);
      });

      q.addEventListener('click', () => {
        Sound.tap();
        g.say(busy ? `صورة ${scene ? scene.n : ''}` : 'ركّب الصورة! اسحب كل قطعة إلى مكانها');
      });
      g.onResize(() => {
        if (!L) return;
        const nl = computeLayout();
        if (!nl) return;
        L = nl;
        placeBoard();
        if (pieces.length) buildPieces(false);
      });
      g.timeout(round, 50);
    },
  });
})();
