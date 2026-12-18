/* 53 — بوب إت: silicone pop-it boards (circle, heart, star, square…). Press or slide to pop; small boards count aloud,
   big rainbow boards name each colour row; when all are popped the board flips and everything pops up again. */
(() => {
  const { el, rand, Sound, FX, NUMS } = App;

  App.style(`
.g-popit .pi-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(22px,5.2vmin,46px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-popit .pi-ask:active{transform:translateX(-50%) scale(.96)}
.g-popit .pi-ask .spk{font-size:.7em}
.g-popit .pi-stage{position:absolute;top:calc(var(--top) + clamp(58px,11vmin,98px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center;perspective:1400px}
.g-popit .pi-board{position:relative;width:var(--bs);height:var(--bs);touch-action:none}
.g-popit .pi-board.flip{animation:popit-flip .9s ease-in-out}
@keyframes popit-flip{0%{transform:rotateY(0)}50%{transform:rotateY(90deg) scale(.92)}100%{transform:rotateY(0)}}
.g-popit .pi-base{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 1.4vmin 0 rgba(42,34,87,.16)) drop-shadow(0 3vmin 3vmin rgba(42,34,87,.18))}
.g-popit .pi-b{position:absolute;width:var(--d);height:var(--d);margin:calc(var(--d) / -2) 0 0 calc(var(--d) / -2);border-radius:50%;background:radial-gradient(circle at 34% 28%,rgba(255,255,255,.85) 0 9%,rgba(255,255,255,0) 26%),radial-gradient(circle at 50% 45%,var(--l) 0,var(--c) 58%,var(--k) 100%);box-shadow:0 calc(var(--d) * .07) 0 var(--k),0 calc(var(--d) * .12) calc(var(--d) * .12) rgba(0,0,0,.18);transition:transform .12s,box-shadow .12s}
.g-popit .pi-b.down{background:radial-gradient(circle at 50% 62%,var(--l) 0,var(--c) 40%,var(--k) 100%);box-shadow:inset 0 calc(var(--d) * .12) calc(var(--d) * .14) rgba(0,0,0,.32),inset 0 calc(var(--d) * -.04) calc(var(--d) * .06) rgba(255,255,255,.35);transform:scale(.94)}
.g-popit .pi-b.hit{animation:popit-hit .22s ease-out}
@keyframes popit-hit{40%{transform:scale(.8)}100%{transform:scale(.94)}}
.g-popit .pi-b.hint{animation:pulse .9s ease-in-out infinite}
`);

  // rainbow rows: fill, light, dark, name
  const RAIN = [
    ['#ff4d5e', '#ff9aa3', '#c51f33', 'الأحمر'], ['#ff9a2e', '#ffc98a', '#d0640a', 'البرتقالي'], ['#ffd23a', '#fff0a0', '#d9a300', 'الأصفر'],
    ['#3fd16a', '#a6f0b8', '#1e9443', 'الأخضر'], ['#3b8cff', '#a3cbff', '#1a55c4', 'الأزرق'], ['#a66bff', '#d6bbff', '#6b2fd0', 'البنفسجي'],
  ];
  function starPoly(R = 1, r = 0.48) {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; p.push([Math.cos(a) * rr, Math.sin(a) * rr + 0.08]); }
    return p;
  }
  const STAR = starPoly();
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  // shapes in a [-1,1] box: name, mask(x,y), outline path in a 0..100 viewBox
  const SHAPES = [
    { n: 'دائرة', hi: 'دائرة! افقع الفقاعات', in: (x, y) => x * x + y * y <= 0.9, path: 'M50 1 A49 49 0 1 1 49.9 1 Z' },
    {
      n: 'قلب', hi: 'قلب! افقع الفقاعات',
      in: (x, y) => { const X = x * 1.22, Y = -y * 1.22 + 0.32; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= -0.04; },
      path: 'M50 96 C22 78 0 58 0 32 C0 13 14 1 29 1 C39 1 46 6 50 15 C54 6 61 1 71 1 C86 1 100 13 100 32 C100 58 78 78 50 96 Z',
    },
    { n: 'نجمة', hi: 'نجمة! افقع الفقاعات', in: (x, y) => inPoly(x, y, starPoly(0.92, 0.42)), path: 'M' + STAR.map(([x, y]) => `${(50 + x * 50).toFixed(1)} ${(50 + y * 50).toFixed(1)}`).join(' L') + ' Z' },
    { n: 'مربع', hi: 'مربع! افقع الفقاعات', in: (x, y) => Math.abs(x) <= 0.86 && Math.abs(y) <= 0.86, path: 'M12 1 H88 Q99 1 99 12 V88 Q99 99 88 99 H12 Q1 99 1 88 V12 Q1 1 12 1 Z' },
    { n: 'مثلث', hi: 'مثلث! افقع الفقاعات', in: (x, y) => y <= 0.84 && Math.abs(x) <= (y + 0.9) * 0.5, path: 'M50 1 Q53 1 55 5 L98 92 Q99 99 92 99 H8 Q1 99 2 92 L45 5 Q47 1 50 1 Z' },
  ];
  // round plan: which shape, about how many bubbles, count aloud or name colours
  const PLAN = [[0, 7], [1, 9], [2, 10], [3, 16], [1, 22], [0, 19], [4, 15], [2, 15], [3, 30]];

  function layoutBubbles(S, target) {
    let best = null;
    for (let d = 1.0; d > 0.16; d -= 0.01) {
      const pts = [], dy = d * 0.866;
      for (let row = 0, y = -1 + d / 2; y <= 1; row++, y += dy) {
        for (let x = -1 + d / 2 + (row % 2 ? d / 2 : 0); x <= 1; x += d) {
          // keep the whole bubble inside: test the centre and 4 points on its edge
          const rr = d * 0.4;
          if (S.in(x, y) && S.in(x + rr, y) && S.in(x - rr, y) && S.in(x, y + rr) && S.in(x, y - rr)) pts.push({ x, y, row });
        }
      }
      if (pts.length >= target) { best = { d, pts }; break; }
      best = { d, pts };
    }
    // centre the cluster
    const xs = best.pts.map((p) => p.x), ys = best.pts.map((p) => p.y);
    const mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2;
    best.pts.forEach((p) => { p.x -= mx * 0.6; p.y -= my * 0.6; });
    return best;
  }

  App.register({
    id: 'popit',
    name: 'بوب إت',
    emoji: '🟣',
    colors: ['#c7a6ff', '#8a4dff', '#5d22c9'],
    bg: 'radial-gradient(circle at 50% 55%,#fff 0,rgba(255,255,255,0) 60%),linear-gradient(160deg,#fff3c9 0%,#ffe0f0 55%,#e2ecff 100%)',
    cat: 'squishy',
    start(g) {
      let round = 0, S = null, bubbles = [], popped = 0, counting = false, busy = false, rowsDone = new Set(), lastPop = 0;
      const ask = el('button', 'pi-ask', '<span class="spk">🔊</span><span class="t"></span>');
      const stage = el('div', 'pi-stage');
      const board = el('div', 'pi-board');
      stage.append(board);
      g.root.append(stage, ask);

      // the outline is drawn in a 108-unit box around a 100-unit shape, so positions shrink by K
      const K = 100 / 108;
      let spacing = 0.5;
      function size() {
        const r = stage.getBoundingClientRect();
        const bs = Math.max(160, Math.min(r.width * 0.96, r.height * 0.96, 760));
        g.root.style.setProperty('--bs', bs + 'px');
        board.style.setProperty('--d', (spacing * 0.5 * 0.86 * K * bs).toFixed(1) + 'px');
        return bs;
      }

      function build() {
        const [si, target] = PLAN[Math.min(round, PLAN.length - 1)];
        S = SHAPES[round < PLAN.length ? si : Math.floor(rand(0, SHAPES.length))];
        const tgt = round < PLAN.length ? target : Math.floor(rand(14, 30));
        const L = layoutBubbles(S, tgt);
        counting = L.pts.length <= 10;
        popped = 0; rowsDone = new Set(); busy = false;
        const rows = [...new Set(L.pts.map((p) => p.row))].sort((a, b) => a - b);
        const rowColor = (row) => RAIN[Math.floor((rows.indexOf(row) / rows.length) * RAIN.length)];
        const base = RAIN[(round * 2) % RAIN.length];
        board.innerHTML = `<svg class="pi-base" viewBox="-4 -4 108 108" aria-hidden="true"><path d="${S.path}" fill="${counting ? base[1] : '#fff'}" stroke="${counting ? base[2] : '#e3d7ff'}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
        spacing = L.d;
        size();
        bubbles = L.pts.map((p) => {
          const C = counting ? base : rowColor(p.row);
          const b = el('div', 'pi-b');
          b.style.cssText = `left:${(50 + p.x * 50 * K).toFixed(2)}%;top:${(50 + p.y * 50 * K).toFixed(2)}%;--c:${C[0]};--l:${C[1]};--k:${C[2]}`;
          const o = { el: b, down: false, row: p.row, C };
          b._o = o;
          board.append(b);
          return o;
        });
        ask.querySelector('.t').textContent = S.n;
        g.progress(0, bubbles.length);
        App.popIn(board);
        g.say(counting ? `${S.hi}، وعدّ معي!` : S.hi);
      }

      function popSound() {
        const now = performance.now();
        if (App.SFX.play('popit', { rate: rand(0.9, 1.15), vol: 0.9 })) return;
        Sound.tone({ freq: rand(420, 560), slide: rand(150, 200), dur: 0.07, vol: 0.32, type: 'sine' });
        if (now - lastPop > 40) Sound.noise({ dur: 0.04, vol: 0.22, freq: 1800, q: 1.2 });
        lastPop = now;
      }

      function popOne(o, x, y) {
        if (!o || o.down || busy) return;
        o.down = true;
        o.el.classList.remove('hint');
        o.el.classList.add('down', 'hit');
        g.timeout(() => o.el.classList.remove('hit'), 240);
        popSound();
        popped++;
        g.progress(popped, bubbles.length);
        poke();
        if (x != null) FX.burst(x, y, { colors: [o.C[0], o.C[1], '#fff'], count: 6, speed: 220, g: 400, life: [0.3, 0.5] });
        if (counting) {
          g.say(NUMS[popped], { rate: 1 });
        } else if (!rowsDone.has(o.C[3]) && bubbles.filter((b) => b.C === o.C).every((b) => b.down)) {
          rowsDone.add(o.C[3]);
          g.say(o.C[3] + '!');
          Sound.ding();
        }
        if (popped === bubbles.length) finish();
      }

      function finish() {
        busy = true;
        g.timeout(() => {
          Sound.whoosh();
          board.classList.remove('flip'); void board.offsetWidth; board.classList.add('flip');
          g.timeout(() => { bubbles.forEach((o) => { o.down = false; o.el.classList.remove('down'); }); }, 450);
          g.timeout(() => {
            board.classList.remove('flip');
            round++;
            g.celebrate({ emoji: '🫧', then: build });
          }, 950);
        }, counting ? 900 : 400);
      }

      // press or slide a finger across the board
      const held = new Map();
      const hitAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t._o ? t._o : null; };
      g.on(board, 'pointerdown', (e) => {
        e.preventDefault();
        try { board.releasePointerCapture(e.pointerId); } catch (_) {}
        held.set(e.pointerId, true);
        popOne(hitAt(e.clientX, e.clientY), e.clientX, e.clientY);
      });
      g.on(board, 'pointermove', (e) => { if (held.has(e.pointerId)) popOne(hitAt(e.clientX, e.clientY), e.clientX, e.clientY); });
      const up = (e) => held.delete(e.pointerId);
      g.on(board, 'pointerup', up);
      g.on(board, 'pointercancel', up);
      g.on(board, 'pointerleave', up);

      const poke = g.idle(8000, () => {
        if (busy) return;
        const left = bubbles.filter((o) => !o.down);
        left.slice(0, 3).forEach((o) => o.el.classList.add('hint'));
        g.say(popped ? 'بقيت فقاعات! افقعها' : 'اضغط على الفقاعات!');
      });
      ask.addEventListener('click', () => { Sound.tap(); g.say(S.hi); });

      size();
      g.onResize(size);
      build();
    },
  });
})();
