/* 44 — المتاهة: drag the bee through a hedge maze to the flower (3×3 → 4×4 → 5×5) */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-maze .mz-box{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-maze .mz-board{position:absolute;touch-action:none;border-radius:3vmin;background:linear-gradient(#5fbf4f,#3f9a3a);box-shadow:0 1.4vmin 0 #2f7a2c,0 2.6vmin 4vmin rgba(42,34,87,.25)}
.g-maze .mz-board canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.g-maze .mz-hint{opacity:0;transition:opacity .6s}
.g-maze .mz-hint.on{opacity:1}
.g-maze .mz-tok{position:absolute;left:0;top:0;display:grid;place-items:center;line-height:1;pointer-events:none}
.g-maze .mz-tok span{display:block}
.g-maze .mz-goal span{animation:maze-sway 2.2s ease-in-out infinite;transform-origin:50% 90%}
.g-maze .mz-goal.win span{animation:maze-spin 1s ease-in-out 2}
.g-maze .mz-bee{z-index:3}
.g-maze .mz-bee .flip{position:relative;z-index:1;display:block;transition:transform .2s}
.g-maze .mz-bee .flip.r{transform:scaleX(-1)}
.g-maze .mz-bee .b{animation:maze-hover .5s ease-in-out infinite alternate;filter:drop-shadow(0 1vmin .6vmin rgba(0,0,0,.28))}
.g-maze .mz-bee.held .b{animation:maze-hover .12s ease-in-out infinite alternate}
.g-maze .mz-bee.bonk .b{animation:maze-bonk .35s ease}
.g-maze .mz-bee.call .b{animation:maze-call .6s ease 2}
.g-maze .mz-bee.win .b{animation:maze-dance .5s ease-in-out 4}
.g-maze .mz-bee::before{content:"";position:absolute;inset:-18%;border-radius:50%;background:radial-gradient(circle,rgba(255,240,160,.85) 0 40%,transparent 70%);opacity:0;transition:opacity .25s}
.g-maze .mz-bee.held::before,.g-maze .mz-bee.call::before{opacity:1}
@keyframes maze-hover{from{transform:translateY(-4%) rotate(-4deg)}to{transform:translateY(4%) rotate(4deg)}}
@keyframes maze-bonk{0%,100%{transform:none}30%{transform:scale(.85) rotate(-12deg)}60%{transform:scale(1.05) rotate(10deg)}}
@keyframes maze-call{0%,100%{transform:scale(1)}50%{transform:scale(1.3) rotate(-10deg)}}
@keyframes maze-dance{0%,100%{transform:rotate(-15deg) translateY(0)}50%{transform:rotate(15deg) translateY(-18%)}}
@keyframes maze-sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.05)}}
@keyframes maze-spin{0%{transform:scale(1) rotate(0)}50%{transform:scale(1.35) rotate(180deg)}100%{transform:scale(1) rotate(360deg)}}
`);

  const SIZES = [3, 3, 4, 4, 5];
  const DIRS = [
    { k: 't', o: 'b', dx: 0, dy: -1 },
    { k: 'r', o: 'l', dx: 1, dy: 0 },
    { k: 'b', o: 't', dx: 0, dy: 1 },
    { k: 'l', o: 'r', dx: -1, dy: 0 },
  ];

  // recursive backtracker (iterative, with an explicit stack)
  function generate(N, sx, sy) {
    const cells = Array.from({ length: N * N }, () => ({ t: 1, r: 1, b: 1, l: 1, v: 0 }));
    const at = (x, y) => cells[y * N + x];
    const stack = [[sx, sy]];
    at(sx, sy).v = 1;
    while (stack.length) {
      const [x, y] = stack[stack.length - 1];
      const nb = DIRS.filter((d) => {
        const nx = x + d.dx, ny = y + d.dy;
        return nx >= 0 && ny >= 0 && nx < N && ny < N && !at(nx, ny).v;
      });
      if (!nb.length) { stack.pop(); continue; }
      const d = pick(nb), nx = x + d.dx, ny = y + d.dy;
      at(x, y)[d.k] = 0;
      at(nx, ny)[d.o] = 0;
      at(nx, ny).v = 1;
      stack.push([nx, ny]);
    }
    return cells;
  }

  App.register({
    id: 'maze',
    name: 'المتاهة',
    emoji: '🐝',
    colors: ['#ffe066', '#ffc300', '#c99400'],
    bg: 'radial-gradient(circle at 9% 24%,#fff6c0 0 3%,rgba(255,210,63,.6) 3.4% 5.2%,transparent 6%),linear-gradient(180deg,#a9e4ff 0%,#dcf6ff 45%,#c9f0a8 45.5%,#9fdc7c 100%)',
    cat: 'logic',
    start(g) {
      const Mem = App.Learn.start(g, { board: true });
      let solved = Mem.step, N = 3, cells = [], start = null, goal = null, bee = null, trail = [];
      let busy = true, held = null, lastBonk = 0, lastSpark = 0, lastCall = 0;
      let B = 0, M = 0, C = 0, T = 0, dpr = 1;
      const beePos = { x: 0, y: 0 }, beeTo = { x: 0, y: 0 };

      const q = el('button', 'q-bubble', '<span>🌻</span><span class="t">ساعد النحلة</span><span class="spk">🔊</span>');
      const box = el('div', 'mz-box');
      const board = el('div', 'mz-board');
      const base = el('canvas'), trailC = el('canvas'), hintC = el('canvas', 'mz-hint');
      const goalEl = el('div', 'mz-tok mz-goal', '<span>🌻</span>');
      const beeEl = el('div', 'mz-tok mz-bee', '<span class="flip"><span class="b">🐝</span></span>');
      board.append(base, trailC, hintC, goalEl, beeEl);
      box.append(board);
      g.root.append(box, q);
      const flip = beeEl.querySelector('.flip');
      const bctx = base.getContext('2d'), tctx = trailC.getContext('2d'), hctx = hintC.getContext('2d');

      const at = (x, y) => cells[y * N + x];
      const cc = (x, y) => ({ x: M + (x + 0.5) * C, y: M + (y + 0.5) * C });
      const isOpen = (x, y, d) => x >= 0 && y >= 0 && x < N && y < N && !at(x, y)[d.k];

      function solve(from) {
        const prev = new Map(), key = (x, y) => y * N + x;
        const qu = [from];
        prev.set(key(from.x, from.y), null);
        while (qu.length) {
          const c = qu.shift();
          if (c.x === goal.x && c.y === goal.y) break;
          DIRS.forEach((d) => {
            if (!isOpen(c.x, c.y, d)) return;
            const n = { x: c.x + d.dx, y: c.y + d.dy };
            if (!prev.has(key(n.x, n.y))) { prev.set(key(n.x, n.y), c); qu.push(n); }
          });
        }
        const path = [];
        for (let c = goal; c; c = prev.get(key(c.x, c.y))) path.unshift(c);
        return path;
      }

      function sizeIt() {
        const W = box.clientWidth, H = box.clientHeight;
        if (!W || !H) return false;
        B = Math.min(W, H);
        board.style.width = board.style.height = B + 'px';
        board.style.left = (W - B) / 2 + 'px';
        board.style.top = (H - B) / 2 + 'px';
        T = Math.max(10, (B / N) * 0.2);
        M = T * 0.75 + B * 0.02;
        C = (B - 2 * M) / N;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        [base, trailC, hintC].forEach((cv) => { cv.width = Math.round(B * dpr); cv.height = Math.round(B * dpr); });
        [bctx, tctx, hctx].forEach((c) => c.setTransform(dpr, 0, 0, dpr, 0, 0));
        const s = C * 0.72;
        [goalEl, beeEl].forEach((n) => { n.style.width = n.style.height = s + 'px'; n.style.fontSize = s * 0.86 + 'px'; });
        return true;
      }

      function rrect(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
        c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
      }

      function drawMaze() {
        const c = bctx;
        c.clearRect(0, 0, B, B);
        // sandy garden path with a soft checker
        rrect(c, M - T * 0.2, M - T * 0.2, N * C + T * 0.4, N * C + T * 0.4, T);
        c.fillStyle = '#fff1c9';
        c.fill();
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          if ((x + y) % 2) { c.fillStyle = 'rgba(240,200,120,.25)'; c.fillRect(M + x * C, M + y * C, C, C); }
        }
        c.fillStyle = 'rgba(214,160,70,.25)';
        for (let i = 0; i < N * N * 3; i++) { c.beginPath(); c.arc(M + rand(0, N * C), M + rand(0, N * C), rand(1, 2.4), 0, Math.PI * 2); c.fill(); }
        // goal glow
        const gc = cc(goal.x, goal.y);
        const gr = c.createRadialGradient(gc.x, gc.y, 0, gc.x, gc.y, C * 0.6);
        gr.addColorStop(0, 'rgba(255,220,90,.75)'); gr.addColorStop(1, 'rgba(255,220,90,0)');
        c.fillStyle = gr; c.fillRect(gc.x - C, gc.y - C, C * 2, C * 2);
        // hedges: every wall segment, drawn thick and rounded in three passes
        const segs = [];
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
          const k = at(x, y), x0 = M + x * C, y0 = M + y * C;
          if (k.t) segs.push([x0, y0, x0 + C, y0]);
          if (k.l) segs.push([x0, y0, x0, y0 + C]);
          if (x === N - 1 && k.r) segs.push([x0 + C, y0, x0 + C, y0 + C]);
          if (y === N - 1 && k.b) segs.push([x0, y0 + C, x0 + C, y0 + C]);
        }
        const stroke = (w, col, dy = 0) => {
          c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round';
          c.beginPath();
          segs.forEach(([a, b, d, e]) => { c.moveTo(a, b + dy); c.lineTo(d, e + dy); });
          c.stroke();
        };
        stroke(T, 'rgba(30,80,30,.35)', T * 0.22);
        stroke(T, '#2f8f3a');
        stroke(T * 0.62, '#4cb84a');
        c.fillStyle = 'rgba(190,255,160,.75)';
        segs.forEach(([a, b, d, e]) => {
          const len = Math.hypot(d - a, e - b), n = Math.max(2, Math.round(len / (T * 0.9)));
          for (let i = 0; i <= n; i++) {
            const t = i / n;
            c.beginPath();
            c.arc(a + (d - a) * t + rand(-T * 0.12, T * 0.12), b + (e - b) * t + rand(-T * 0.15, T * 0.05), T * rand(0.09, 0.15), 0, Math.PI * 2);
            c.fill();
          }
        });
        // little flowers on some hedges
        segs.forEach(([a, b, d, e], i) => {
          if (i % 3) return;
          const x = (a + d) / 2, y = (b + e) / 2;
          c.fillStyle = pick(['#ff7eb6', '#ffffff', '#ffd23f']);
          for (let p = 0; p < 5; p++) {
            const ang = (p * Math.PI * 2) / 5;
            c.beginPath(); c.arc(x + Math.cos(ang) * T * 0.14, y + Math.sin(ang) * T * 0.14, T * 0.1, 0, Math.PI * 2); c.fill();
          }
          c.fillStyle = '#ffb000';
          c.beginPath(); c.arc(x, y, T * 0.08, 0, Math.PI * 2); c.fill();
        });
      }

      function drawTrail() {
        const c = tctx;
        c.clearRect(0, 0, B, B);
        if (trail.length < 2) return;
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = 'rgba(255,190,40,.55)';
        c.lineWidth = C * 0.12;
        c.setLineDash([C * 0.01, C * 0.2]);
        c.beginPath();
        trail.forEach((p, i) => { const q2 = cc(p.x, p.y); if (i) c.lineTo(q2.x, q2.y); else c.moveTo(q2.x, q2.y); });
        c.stroke();
        c.setLineDash([]);
      }

      function placeToks(snap) {
        const s = C * 0.72;
        const gp = cc(goal.x, goal.y);
        goalEl.style.transform = `translate(${gp.x - s / 2}px,${gp.y - s / 2}px)`;
        const bp = cc(bee.x, bee.y);
        beeTo.x = bp.x; beeTo.y = bp.y;
        if (snap) { beePos.x = bp.x; beePos.y = bp.y; }
        beeEl.style.transform = `translate(${beePos.x - s / 2}px,${beePos.y - s / 2}px)`;
      }

      function newMaze() {
        busy = true; held = null;
        N = SIZES[solved] || pick([4, 5, 5]);
        const corners = [[0, 0], [N - 1, 0]];
        const [sx, sy] = pick(corners);
        start = { x: sx, y: sy };
        goal = { x: N - 1 - sx, y: N - 1 };
        let best = null;
        for (let i = 0; i < 30; i++) {
          cells = generate(N, sx, sy);
          const len = solve(start).length;
          if (!best || len > best.len) best = { cells, len };
          if (len >= N * 2 + (N - 3) * 2) break;
        }
        cells = best.cells;
        bee = { ...start };
        trail = [{ ...start }];
        if (!sizeIt()) { g.timeout(newMaze, 200); return; }
        drawMaze(); drawTrail();
        hctx.clearRect(0, 0, B, B); hintC.classList.remove('on');
        goalEl.classList.remove('win'); beeEl.classList.remove('win', 'held');
        placeToks(true);
        App.popIn(board);
        g.timeout(() => {
          busy = false;
          g.say(solved === 0 ? 'النحلة تريد الزهرة! اسحب النحلة إلى الزهرة' : 'ساعد النحلة لتصل إلى الزهرة!');
          beeEl.classList.add('call');
          g.timeout(() => beeEl.classList.remove('call'), 1300);
          buzz();
          poke();
        }, 450);
      }

      const buzz = () => {
        Sound.tone({ freq: rand(175, 205), slide: rand(225, 260), type: 'sawtooth', dur: 0.16, vol: 0.035 });
        Sound.tone({ freq: rand(350, 410), type: 'square', dur: 0.1, vol: 0.012 });
      };

      function step(n, d) {
        bee = n;
        trail.push({ ...n });
        if (d.dx) flip.classList.toggle('r', d.dx > 0);
        const p = cc(n.x, n.y);
        beeTo.x = p.x; beeTo.y = p.y;
        drawTrail();
        buzz();
        hintC.classList.remove('on');
        if (n.x === goal.x && n.y === goal.y) win();
      }

      function follow(px, py) {
        for (let k = 0; k < 4 && !busy; k++) {
          const cur = cc(bee.x, bee.y);
          const dcur = Math.hypot(px - cur.x, py - cur.y);
          if (dcur < C * 0.5) return;
          let best = null, bd = dcur - C * 0.15;
          DIRS.forEach((d) => {
            if (!isOpen(bee.x, bee.y, d)) return;
            const p = cc(bee.x + d.dx, bee.y + d.dy);
            const dd = Math.hypot(px - p.x, py - p.y);
            if (dd < bd) { bd = dd; best = d; }
          });
          if (!best) {
            const fx = Math.floor((px - M) / C), fy = Math.floor((py - M) / C);
            const now = performance.now();
            if (Math.abs(fx - bee.x) + Math.abs(fy - bee.y) === 1 && now - lastBonk > 700) {
              lastBonk = now;
              Sound.tone({ freq: 150, slide: 110, type: 'triangle', dur: 0.14, vol: 0.22 });
              beeEl.classList.remove('bonk'); void beeEl.offsetWidth; beeEl.classList.add('bonk');
            }
            return;
          }
          step({ x: bee.x + best.dx, y: bee.y + best.dy }, best);
        }
      }

      function win() {
        busy = true;
        held = null;
        beeEl.classList.remove('held');
        beeTo.y -= C * 0.3;
        g.timeout(() => {
          beeEl.classList.add('win');
          goalEl.classList.add('win');
          const r = board.getBoundingClientRect();
          const p = cc(goal.x, goal.y);
          const x = r.left + p.x, y = r.top + p.y;
          Sound.good();
          Sound.sparkle();
          FX.burst(x, y, { count: 34, colors: ['#ffd23f', '#ffffff', '#ff8fd1', '#ffb000'] });
          FX.floatUp(x, y, ['💛', '🍯', '✨'], 4);
          g.say(`وصلت النحلة إلى الزهرة! ${g.cheer()}`);
          Mem.setStep(++solved);
          g.timeout(() => g.celebrate({ emoji: '🐝', then: newMaze }), 2200);
        }, 250);
      }

      function local(e) {
        const r = board.getBoundingClientRect();
        return { x: ((e.clientX - r.left) * B) / r.width, y: ((e.clientY - r.top) * B) / r.height };
      }

      g.on(board, 'pointerdown', (e) => {
        e.preventDefault();
        if (busy || held !== null) return;
        poke();
        const p = local(e);
        if (Math.hypot(p.x - beePos.x, p.y - beePos.y) < C * 1.05) {
          held = e.pointerId;
          try { board.setPointerCapture(e.pointerId); } catch (_) {}
          beeEl.classList.add('held');
          Sound.pick();
          buzz();
          hintC.classList.remove('on');
          follow(p.x, p.y);
        } else {
          const now = performance.now();
          if (now - lastCall > 1500) {
            lastCall = now;
            beeEl.classList.remove('call'); void beeEl.offsetWidth; beeEl.classList.add('call');
            g.timeout(() => beeEl.classList.remove('call'), 1300);
            buzz();
            g.say('اسحب النحلة بإصبعك');
          }
        }
      });
      g.on(board, 'pointermove', (e) => {
        if (e.pointerId !== held || busy) return;
        const p = local(e);
        follow(p.x, p.y);
        poke();
      });
      const up = (e) => {
        if (e.pointerId !== held) return;
        held = null;
        beeEl.classList.remove('held');
      };
      g.on(board, 'pointerup', up);
      g.on(board, 'pointercancel', up);

      g.loop((dt, t) => {
        if (!C) return;
        const k = Math.min(1, dt * 16);
        const ox = beePos.x, oy = beePos.y;
        beePos.x += (beeTo.x - beePos.x) * k;
        beePos.y += (beeTo.y - beePos.y) * k;
        const s = C * 0.72;
        beeEl.style.transform = `translate(${beePos.x - s / 2}px,${beePos.y - s / 2}px)`;
        if (Math.hypot(beePos.x - ox, beePos.y - oy) > 0.6 && t - lastSpark > 45) {
          lastSpark = t;
          const r = board.getBoundingClientRect();
          FX.sparkle(r.left + (beePos.x * r.width) / B, r.top + (beePos.y * r.height) / B + s * 0.2, pick(['#ffd23f', '#fff3a0', '#ffffff']));
        }
      });

      function showPath() {
        const path = solve(bee);
        hctx.clearRect(0, 0, B, B);
        hctx.fillStyle = 'rgba(255,255,255,.9)';
        hctx.strokeStyle = 'rgba(255,180,0,.9)';
        hctx.lineWidth = Math.max(2, C * 0.03);
        path.slice(1, -1).forEach((p) => {
          const c2 = cc(p.x, p.y);
          hctx.beginPath(); hctx.arc(c2.x, c2.y, C * 0.1, 0, Math.PI * 2); hctx.fill(); hctx.stroke();
        });
        hintC.classList.add('on');
        g.timeout(() => hintC.classList.remove('on'), 3500);
      }

      const poke = g.idle(9000, () => {
        if (busy || held !== null) return;
        g.say('ساعد النحلة لتصل إلى الزهرة!');
        beeEl.classList.remove('call'); void beeEl.offsetWidth; beeEl.classList.add('call');
        g.timeout(() => beeEl.classList.remove('call'), 1300);
        showPath();
      });

      q.addEventListener('click', () => { Sound.tap(); g.say('اسحب النحلة إلى الزهرة!'); });
      g.onResize(() => {
        if (!cells.length) return;
        if (!sizeIt()) return;
        drawMaze(); drawTrail();
        hctx.clearRect(0, 0, B, B);
        placeToks(true);
      });
      g.timeout(newMaze, 50);
    },
  });
})();
