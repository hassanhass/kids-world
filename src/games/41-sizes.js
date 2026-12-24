/* 41 — من الصغير للكبير: drag each copy onto the shelf, into the outline of its own size (small → big) */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-sizes{--qh:clamp(56px,11vmin,96px)}
.g-sizes .sz-dots{display:inline-flex;align-items:flex-end;gap:.12em}
.g-sizes .sz-dots i{display:block;border-radius:50%;background:#ff9a2e}
.g-sizes .sz-dots i:nth-child(1){width:.32em;height:.32em;background:#ffc93a}
.g-sizes .sz-dots i:nth-child(2){width:.5em;height:.5em;background:#ff9a2e}
.g-sizes .sz-dots i:nth-child(3){width:.72em;height:.72em;background:#ff5d6c}
.g-sizes .sz-shelf{position:absolute;left:var(--side);right:var(--side);top:calc(var(--top) + var(--qh));height:calc((100% - var(--top) - var(--qh) - var(--bot)) * .52);display:flex;align-items:flex-end;justify-content:center}
.g-sizes .sz-row{position:relative;z-index:1;display:flex;align-items:flex-end;justify-content:center;gap:var(--gap);padding:0 calc(var(--gap) * 1.4) var(--plank)}
.g-sizes .sz-plank{position:absolute;z-index:-1;left:0;right:0;bottom:0;height:var(--plank);border-radius:1.6vmin;background:linear-gradient(#d9a066,#b77a42);box-shadow:inset 0 .6vmin 0 rgba(255,255,255,.3),0 1.2vmin 0 #8a5528,0 2.4vmin 3vmin rgba(42,34,87,.2)}
.g-sizes .sz-slot{position:relative;flex:none;display:grid;place-items:center;line-height:1;margin-bottom:.6vmin}
.g-sizes .sz-slot::before{content:"";position:absolute;inset:-4%;border-radius:22%;border:max(2px,.45vmin) dashed rgba(122,74,30,.45);background:rgba(255,255,255,.35);transition:opacity .3s}
.g-sizes .sz-slot span{grid-area:1/1;display:block;transform-origin:50% 100%}
.g-sizes .sz-slot .sil{filter:brightness(0);opacity:.17;transition:opacity .3s}
.g-sizes .sz-slot .real{opacity:0}
.g-sizes .sz-slot.filled::before,.g-sizes .sz-slot.filled .sil{opacity:0}
.g-sizes .sz-slot.filled .real{opacity:1;filter:drop-shadow(0 .6vmin 0 rgba(42,34,87,.18))}
.g-sizes .sz-slot.glow::before{border-color:#ffb800;border-style:solid;animation:sizes-glow .7s ease-in-out infinite alternate}
.g-sizes .sz-slot .real.sing{animation:sizes-sing .55s ease-out}
.g-sizes .sz-slot .real.land{animation:sizes-land .45s ease-out}
.g-sizes .sz-floor{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - var(--qh) - var(--bot)) * .46)}
.g-sizes .sz-rug{position:absolute;inset:4% 2% 0;border-radius:50%;background:radial-gradient(ellipse at 50% 50%,#fff 0 30%,transparent 31%),repeating-radial-gradient(ellipse at 50% 50%,#ffd6e8 0 6%,#d9ecff 6% 12%,#fff1c2 12% 18%);opacity:.75;box-shadow:0 1vmin 0 rgba(42,34,87,.08)}
.g-sizes .sz-pc{position:absolute;left:0;top:0;display:grid;place-items:center;line-height:1;touch-action:none;cursor:grab;z-index:5}
.g-sizes .sz-pc .v{display:block;filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.18));animation:sizes-bob 2.6s ease-in-out infinite;animation-delay:var(--d)}
.g-sizes .sz-pc.dragging .v,.g-sizes .sz-pc.placed .v{animation:none}
.g-sizes .sz-pc.hint .v{animation:pulse .8s ease-in-out infinite}
.g-sizes .sz-pc .v.shake{animation:shake .5s ease}
@keyframes sizes-bob{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-6%) rotate(5deg)}}
@keyframes sizes-sing{0%{transform:none}35%{transform:translateY(-22%) scale(1.18,1.1)}70%{transform:scale(1.1,.9)}100%{transform:none}}
@keyframes sizes-land{0%{transform:scale(1.15,.85)}60%{transform:scale(.95,1.06)}100%{transform:none}}
@keyframes sizes-glow{from{box-shadow:0 0 0 .4vmin rgba(255,200,40,.5)}to{box-shadow:0 0 0 1.2vmin rgba(255,200,40,.85),0 0 4vmin 1vmin rgba(255,200,40,.6)}}
`);

  // [emoji, name, feminine]
  const THINGS = [
    ['🐻', 'دب', 0], ['🐘', 'فيل', 0], ['🐰', 'أرنب', 0], ['🐶', 'كلب', 0], ['🐱', 'قطة', 1], ['🦆', 'بطة', 1],
    ['🍎', 'تفاحة', 1], ['🎈', 'بالون', 0], ['⭐', 'نجمة', 1], ['🐢', 'سلحفاة', 1], ['🐟', 'سمكة', 1], ['🚗', 'سيارة', 1],
    ['🌻', 'زهرة', 1], ['🐥', 'صوص', 0], ['🐳', 'حوت', 0], ['🍓', 'فراولة', 1], ['🐸', 'ضفدع', 0], ['🎁', 'هدية', 1],
    ['🐧', 'بطريق', 0], ['🦋', 'فراشة', 1],
  ];
  const FACTORS = { 3: [0.42, 0.68, 1], 4: [0.36, 0.55, 0.77, 1], 5: [0.32, 0.47, 0.63, 0.81, 1] };
  const SCALES = { 3: [523.25, 659.25, 783.99], 4: [523.25, 659.25, 783.99, 1046.5], 5: [523.25, 587.33, 659.25, 783.99, 1046.5] };
  const WORDS = { m: ['صغير', 'أكبر', 'الأكبر'], f: ['صغيرة', 'أكبر', 'الكبرى'] };

  App.register({
    id: 'sizes',
    name: 'من الصغير للكبير',
    emoji: '📏',
    colors: ['#ffc46b', '#ff9a2e', '#c96a0e'],
    bg: 'repeating-linear-gradient(90deg,rgba(255,255,255,.28) 0 4vmin,transparent 4vmin 8vmin),linear-gradient(180deg,#fff0c9 0%,#ffe1ec 55%,#f4e6ff 100%)',
    cat: 'logic',
    start(g) {
      const L = App.Learn.start(g, { board: true });
      let told = false, n = 3, thing = null, lastThing = null, busy = true, wrong = 0, sizes = [];
      let slots = [], pieces = [];
      const q = el('button', 'q-bubble', '<span class="sz-dots"><i></i><i></i><i></i></span><span class="t">من الصغير للكبير</span><span class="spk">🔊</span>');
      const shelf = el('div', 'sz-shelf');
      const rowEl = el('div', 'sz-row', '<div class="sz-plank"></div>');
      shelf.append(rowEl);
      const floor = el('div', 'sz-floor', '<div class="sz-rug"></div>');
      g.root.append(shelf, floor, q);

      const fem = () => (thing[2] ? 'f' : 'm');
      const word = (i) => WORDS[fem()][i === 0 ? 0 : i === n - 1 ? 2 : 1];
      const sayRow = () => g.say(Array.from({ length: n }, (_, i) => word(i)).join('، ') + '!');
      const hit = (s) => Math.max(s, 72);

      function measure() {
        const W = shelf.clientWidth, H = shelf.clientHeight, FH = floor.clientHeight;
        const f = FACTORS[n];
        const gap = Math.max(8, Math.min(W, H) * 0.035);
        const plank = Math.max(16, Math.min(W, H) * 0.07);
        const sum = f.reduce((a, b) => a + b, 0);
        const M = Math.max(60, Math.min((W - (n + 1.8) * gap) / (sum * 1.08), H - plank - 16, FH * 0.86, 250));
        sizes = f.map((k) => M * k);
        rowEl.style.setProperty('--gap', gap + 'px');
        rowEl.style.setProperty('--plank', plank + 'px');
      }

      function sizeSlots() {
        slots.forEach((s, i) => {
          const z = sizes[i];
          s.node.style.width = s.node.style.height = z + 'px';
          s.node.style.fontSize = z * 0.86 + 'px';
        });
      }

      // random, non-overlapping spots on the rug (largest first)
      function scatter(list) {
        const FW = floor.clientWidth, FH = floor.clientHeight;
        const order = list.map((s, i) => ({ s: hit(s), i })).sort((a, b) => b.s - a.s);
        const out = [];
        for (const o of order) {
          let best = null, bestGap = -1e9;
          for (let t = 0; t < 160; t++) {
            const x = rand(o.s / 2, Math.max(o.s / 2, FW - o.s / 2)), y = rand(o.s / 2, Math.max(o.s / 2, FH - o.s / 2));
            let gapMin = 1e9;
            for (const p of out) gapMin = Math.min(gapMin, Math.hypot(p.x - x, p.y - y) - (p.s + o.s) / 2);
            if (gapMin > bestGap) { bestGap = gapMin; best = { x, y }; }
            if (gapMin > 14) break;
          }
          out.push({ ...best, s: o.s, i: o.i });
        }
        const res = [];
        out.forEach((p) => (res[p.i] = p));
        return res;
      }

      function buildPieces(pop) {
        pieces.forEach((p) => p.node.remove());
        const todo = slots.filter((s) => !s.filled).map((s) => s.i);
        const spots = scatter(todo.map((i) => sizes[i]));
        pieces = todo.map((i, k) => {
          const z = sizes[i], hz = hit(z), sp = spots[k];
          const node = el('div', 'sz-pc', `<span class="v">${thing[0]}</span>`);
          node.style.width = node.style.height = hz + 'px';
          node.style.fontSize = z * 0.86 + 'px';
          node.style.left = sp.x - hz / 2 + 'px';
          node.style.top = sp.y - hz / 2 + 'px';
          node.style.setProperty('--d', -k * 0.6 + 's');
          floor.append(node);
          if (pop) App.popIn(node.firstChild, 350 + k * 140);
          const it = { i, node, v: node.firstChild };
          App.draggable(g, node, {
            lift: 1.08,
            onStart: () => {
              poke();
              node.classList.remove('hint');
              slots.forEach((s) => s.node.classList.remove('glow'));
            },
            onDrop: (pt, st) => drop(it, pt, st),
          });
          return it;
        });
      }

      function newRound() {
        busy = true; wrong = 0;
        L.ask();
        n = L.step < 3 ? 3 : L.step < 6 ? 4 : L.step % 2 ? 4 : 5;
        if (g.root.clientWidth < g.root.clientHeight * 0.8) n = Math.min(n, 4);
        thing = pick(THINGS.filter((t) => t !== lastThing));
        lastThing = thing;
        measure();
        rowEl.querySelectorAll('.sz-slot').forEach((s) => s.remove());
        slots = sizes.map((z, i) => {
          const node = el('div', 'sz-slot', `<span class="sil">${thing[0]}</span><span class="real">${thing[0]}</span>`);
          rowEl.append(node);
          App.popIn(node, i * 90);
          return { i, node, real: node.querySelector('.real'), filled: false };
        });
        sizeSlots();
        buildPieces(true);
        g.progress(0, n);
        g.timeout(() => {
          g.say(!told ? 'ضع كل واحد في مكانه، من الصغير إلى الكبير!' : 'من الصغير إلى الكبير!');
          told = true;
          busy = false;
          poke();
        }, 450);
      }

      function slotAt(pt) {
        let best = null, bd = 1e9;
        slots.forEach((s) => {
          if (s.filled) return;
          const r = s.node.getBoundingClientRect();
          const d = App.dist(pt, App.center(r));
          if (d < Math.max(r.width * 0.62, 52) && d < bd) { bd = d; best = s; }
        });
        return best;
      }

      function drop(it, pt, st) {
        if (busy) return false;
        const mine = slots[it.i];
        const r = mine.node.getBoundingClientRect(), c = App.center(r);
        if (App.dist(pt, c) < Math.max(r.width * 0.62, 56)) {
          st.snapTo(c, 1, 360);
          st.lock();
          it.node.classList.add('placed');
          Sound.drop();
          Sound.note(SCALES[n][it.i], 0.3);
          pieces = pieces.filter((p) => p !== it);
          mine.filled = true;
          mine.node.classList.remove('glow');
          g.timeout(() => {
            it.node.remove();
            mine.node.classList.add('filled');
            App.anim(mine.real, 'land', 460);
            FX.burst(c.x, c.y, { count: 16, speed: 360 });
            const done = slots.filter((s) => s.filled).length;
            g.progress(done, n);
            if (done === n) finish();
            else g.say(word(it.i) + '!');
          }, 370);
          return true;
        }
        const other = slotAt(pt);
        if (other) {
          wrong++;
          L.bad();
          Sound.oops();
          App.anim(it.v, 'shake', 550);
          const big = it.i > other.i;
          g.say(fem() === 'f' ? (big ? 'كبيرة جداً هنا!' : 'صغيرة جداً هنا!') : big ? 'كبير جداً هنا!' : 'صغير جداً هنا!');
          if (wrong >= 2) mine.node.classList.add('glow');
        }
        return false;
      }

      function finish() {
        busy = true;
        g.timeout(() => {
          sayRow();
          slots.forEach((s, i) =>
            g.timeout(() => {
              s.real.classList.remove('sing'); void s.real.offsetWidth; s.real.classList.add('sing');
              Sound.note(SCALES[n][i], 0.32);
              const p = App.center(s.node.getBoundingClientRect());
              FX.burst(p.x, p.y - sizes[i] * 0.2, { count: 10 + i * 4, speed: 260 + i * 60, g: 500 });
            }, 200 + i * 620)
          );
          g.timeout(() => {
            g.celebrate({ prize: L.board(wrong, 1, n), emoji: thing[0], then: newRound });
          }, 400 + n * 620 + 500);
        }, 500);
      }

      const poke = g.idle(9000, () => {
        if (busy || !pieces.length) return;
        const it = pieces.reduce((a, b) => (b.i < a.i ? b : a));
        it.node.classList.add('hint');
        g.say('اسحب كل واحد إلى مكانه');
        App.handHint(g, it.node, slots[it.i].node);
      });

      q.addEventListener('click', () => { Sound.tap(); sayRow(); });
      g.onResize(() => {
        if (!thing) return;
        measure();
        sizeSlots();
        if (pieces.length) buildPieces(false);
      });
      g.timeout(newRound, 50);
    },
  });
})();
