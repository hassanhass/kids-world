/* 3 — لنعدّ معاً: tap each thing to count it onto the shelf; later, pick the total */
(() => {
  const { el, pick, rand, randi, shuffle, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-count .ct-item{position:absolute;left:0;top:0;display:grid;place-items:center;line-height:1;transition:transform .6s cubic-bezier(.34,1.3,.64,1);z-index:2}
.g-count .ct-item .v{display:block;filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.15));animation:ct-bob 2.4s ease-in-out infinite;animation-delay:var(--d)}
.g-count .ct-item.done{pointer-events:none}
.g-count .ct-item.done .v{animation:none}
.g-count .ct-item.hint .v{animation:pulse .8s ease-in-out infinite}
@keyframes ct-bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-1.2vmin) rotate(4deg)}}
.g-count .ct-tray{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);display:flex;align-items:flex-start;justify-content:center;gap:var(--gap);padding:1.6vmin 2vmin 1vmin;border-radius:3vmin;background:linear-gradient(#d39556,#b0703a);box-shadow:inset 0 .8vmin 0 rgba(255,255,255,.25),0 1.2vmin 0 #7c4a1f,0 2vmin 3vmin rgba(42,34,87,.2)}
.g-count .ct-col{display:flex;flex-direction:column;align-items:center;gap:.4vmin}
.g-count .ct-slot{width:var(--ss);aspect-ratio:1;border-radius:50%;background:rgba(0,0,0,.12);border:.45vmin dashed rgba(255,255,255,.6)}
.g-count .ct-num{height:calc(var(--ss)*.66);font-weight:800;font-size:calc(var(--ss)*.56);line-height:calc(var(--ss)*.7);color:#fff;text-shadow:0 .4vmin 0 rgba(0,0,0,.25);opacity:0;transform:scale(.3);transition:transform .35s cubic-bezier(.34,1.56,.64,1),opacity .2s}
.g-count .ct-num.on{opacity:1;transform:scale(1)}
.g-count .ct-quiz{position:absolute;left:var(--side);right:var(--side);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;z-index:3}
.g-count .ct-quiz .q{font-weight:800;font-size:clamp(26px,6vmin,54px);background:#fff;border-radius:999px;padding:.1em .9em;box-shadow:0 .9vmin 0 rgba(42,34,87,.14)}
.g-count .ct-opts{display:flex;gap:4vmin}
.g-count .ct-opt{width:clamp(80px,19vmin,170px);aspect-ratio:1;border-radius:50%;font-weight:800;font-size:clamp(46px,12vmin,110px);line-height:1;color:#fff;background:radial-gradient(circle at 35% 30%,var(--a),var(--b));box-shadow:0 1.2vmin 0 var(--c),0 2vmin 3vmin rgba(42,34,87,.22);text-shadow:0 .5vmin 0 rgba(0,0,0,.2);padding-top:.1em}
`);

  const THINGS = [
    { e: '🍎', n: 'التفاحات' }, { e: '🍓', n: 'الفراولات' }, { e: '⭐', n: 'النجوم' }, { e: '🐥', n: 'الصيصان' },
    { e: '🎈', n: 'البالونات' }, { e: '🍩', n: 'الدونات' }, { e: '🦋', n: 'الفراشات' }, { e: '🐟', n: 'الأسماك' },
    { e: '🌸', n: 'الزهور' }, { e: '🍪', n: 'الكعكات' }, { e: '🚗', n: 'السيارات' }, { e: '🐢', n: 'السلاحف' },
    { e: '🍊', n: 'البرتقالات' }, { e: '🐞', n: 'الخنافس' }, { e: '🧁', n: 'الحلويات' },
  ];
  const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
  const OPT_COLORS = [['#ff8a9a', '#ff3b55', '#c21d3a'], ['#7cc0ff', '#2f86ff', '#1957bd'], ['#7ee69a', '#2fbf55', '#1d8a39']];

  App.register({
    id: 'count',
    name: 'لنعدّ معاً',
    emoji: '🍎',
    colors: ['#ffd95c', '#ffbf00', '#c79300'],
    bg: 'radial-gradient(ellipse 80% 40% at 50% 105%,#ffe7a6 0 60%,transparent 61%),linear-gradient(180deg,#9fdcff 0%,#e6f8ff 62%,#fff1c9 100%)',
    cat: 'numbers',
    start(g) {
      const L = App.Learn.start(g, { set: 'count', board: true });
      let slips = 0, N = 2, thing = null, lastThing = null, count = 0, counted = 0, busy = false;
      let items = [], slots = [];
      const tray = el('div', 'ct-tray');
      g.root.append(tray);

      function newRound() {
        const maxN = Math.min(10, 3 + Math.floor(L.step / 2));
        N = L.next(Array.from({ length: maxN - Math.max(2, maxN - 3) + 1 }, (_, i) => maxN - i));
        slips = 0;
        thing = pick(THINGS.filter((t) => t !== lastThing));
        lastThing = thing;
        build();
        g.timeout(() => g.say(`هيا نعدّ ${thing.n}!`), 300);
      }

      function build() {
        count = 0; busy = false;
        items.forEach((it) => it.node.remove());
        g.root.querySelectorAll('.ct-quiz').forEach((n) => n.remove());
        items = []; slots = [];
        g.progress(0, N);
        const W = g.root.clientWidth, H = g.root.clientHeight;
        const top = App.topSpace(), ins = App.insets();
        const side = Math.max(16, Math.min(W, H) * 0.03, ins.left, ins.right);
        const bot = ins.bottom + Math.min(W, H) * 0.025;
        const gap = Math.min(W, H) * 0.015;
        const ss = Math.min((W - side * 2 - 40 - gap * (N - 1)) / N, Math.min(W, H) * 0.13, 110);
        tray.style.setProperty('--ss', ss + 'px');
        tray.style.setProperty('--gap', gap + 'px');
        tray.innerHTML = '';
        for (let i = 0; i < N; i++) {
          const col = el('div', 'ct-col', '<div class="ct-slot"></div><div class="ct-num"></div>');
          tray.append(col);
          slots.push({ slot: col.firstChild, num: col.lastChild });
        }
        const trayTop = H - bot - tray.offsetHeight;
        // the field sits between the top bar and the shelf
        const fx = side, fy = top, fw = W - side * 2, fh = Math.max(80, trayTop - top - gap * 2);
        const { s, pts } = scatter(fw, fh, N);
        pts.forEach((p, i) => {
          const b = el('button', 'ct-item', `<span class="v">${thing.e}</span>`);
          b.style.cssText = `width:${s}px;height:${s}px;font-size:${s * 0.8}px;left:${fx + p.x - s / 2}px;top:${fy + p.y - s / 2}px;--d:${-i * 0.3}s`;
          const it = { node: b, done: false, s };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tap(it); });
          g.root.append(b);
          App.popIn(b, i * 70);
          items.push(it);
        });
        g._field = { fx, fy, fw, fh };
      }

      function scatter(fw, fh, n) {
        let s = Math.min(Math.sqrt((fw * fh) / (n * 2.2)), Math.min(fw, fh) * (n <= 3 ? 0.55 : n <= 6 ? 0.42 : 0.34), 200);
        for (let attempt = 0; attempt < 10; attempt++) {
          const pts = [];
          let ok = true;
          for (let i = 0; i < n && ok; i++) {
            let found = false;
            for (let k = 0; k < 300; k++) {
              const x = rand(s / 2, fw - s / 2), y = rand(s / 2, fh - s / 2);
              if (pts.every((p) => Math.hypot(p.x - x, p.y - y) > s * 1.08)) { pts.push({ x, y }); found = true; break; }
            }
            ok = found;
          }
          if (ok) return { s, pts };
          s *= 0.9;
        }
        // fallback: tidy grid
        const f = App.fitGrid(n, fw, fh, 8, 1);
        s = f.w * 0.9;
        const pts = [];
        for (let i = 0; i < n; i++) pts.push({ x: (i % f.cols + 0.5) * (fw / f.cols), y: (Math.floor(i / f.cols) + 0.5) * (fh / f.rows) });
        return { s, pts };
      }

      function tap(it) {
        if (it.done || busy) return;
        poke();
        it.done = true;
        const i = count++;
        const sl = slots[i];
        const a = App.center(it.node.getBoundingClientRect());
        const b = App.center(sl.slot.getBoundingClientRect());
        const k = (sl.slot.offsetWidth * 0.95) / it.s;
        it.node.classList.remove('hint');
        it.node.classList.add('done');
        it.node.style.transform = `translate(${b.x - a.x}px,${b.y - a.y}px) scale(${k})`;
        Sound.note(SCALE[i % SCALE.length], 0.32);
        FX.burst(a.x, a.y, { count: 12, speed: 320 });
        g.timeout(() => { sl.num.textContent = arNum(i + 1); sl.num.classList.add('on'); }, 350);
        g.say(NUMS[i + 1], { rate: 0.95 });
        g.progress(count, N);
        if (count === N) { busy = true; g.timeout(finish, 1000); }
      }

      function finish() {
        if (L.step >= 2 && Math.random() < 0.6) quiz();
        else win();
      }
      function win() {
        const prize = L.board(slips, 0, 2);
        counted += N;
        if (counted < 10) { // a party for every ten things that were counted; small groups follow one another
          Sound.good();
          slots.forEach((s, i) => g.timeout(() => { const p = App.center(s.slot.getBoundingClientRect()); FX.burst(p.x, p.y, { count: 14, speed: 380 }); }, i * 90));
          g.say(`${NUMS[N]}! ${g.cheer()}`);
          g.quiet(newRound, 1300, 3000);
          return;
        }
        counted = 0;
        g.celebrate({ prize, emoji: arNum(N), text: `${thing.e} ${g.cheer()}`, say: `${NUMS[N]}! ${g.cheer()}`, then: newRound });
      }

      function quiz() {
        const f = g._field;
        const opts = shuffle([N, ...shuffle([N - 2, N - 1, N + 1, N + 2].filter((v) => v >= 1 && v <= 10)).slice(0, 2)]);
        const box = el('div', 'ct-quiz', '<div class="q">كم العدد؟</div><div class="ct-opts"></div>');
        box.style.top = f.fy + 'px';
        box.style.height = f.fh + 'px';
        const row = box.lastChild;
        opts.forEach((v, i) => {
          const c = OPT_COLORS[i];
          const b = el('button', 'ct-opt', arNum(v));
          b.style.cssText = `--a:${c[0]};--b:${c[1]};--c:${c[2]}`;
          b.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (!g.alive || box.dataset.done) return;
            if (v === N) {
              box.dataset.done = '1';
              L.good();
              const p = App.center(b.getBoundingClientRect());
              FX.burst(p.x, p.y, { count: 30 });
              g.timeout(() => { box.remove(); win(); }, 500);
            } else {
              App.anim(b, 'shake', 550);
              slips++;
              L.bad(v);
              Sound.oops();
              g.say(`هذا ${NUMS[v]}. عدّ مرة ثانية`);
            }
          });
          row.append(b);
          App.popIn(b, 150 + i * 120);
        });
        g.root.append(box);
        g.say('كم العدد؟');
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        const it = items.find((x) => !x.done);
        if (it) { it.node.classList.add('hint'); g.say(`اضغط على ${thing.n} لنعدّها`); }
      });

      g.onResize(() => { if (!busy) build(); });
      newRound();
    },
  });
})();
