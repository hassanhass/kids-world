/* 13 — فرز الألوان: drag each thing from the picnic blanket into the basket of its colour */
(() => {
  const { el, pick, rand, shuffle, Sound, FX } = App;

  App.style(`
.g-colorsort .cs-mat{position:absolute;z-index:1;border-radius:5vmin;background:repeating-linear-gradient(0deg,rgba(255,110,150,.2) 0 3.5vmin,transparent 3.5vmin 7vmin),repeating-linear-gradient(90deg,rgba(255,110,150,.2) 0 3.5vmin,transparent 3.5vmin 7vmin),#fff7f9;box-shadow:0 1.2vmin 0 rgba(42,34,87,.1),0 2vmin 4vmin rgba(42,34,87,.1)}
.g-colorsort .cs-it{position:absolute;z-index:3;left:0;top:0;width:var(--is,100px);height:var(--is,100px);touch-action:none;cursor:grab}
.g-colorsort .cs-it .v{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 40% 34%,#fff 0 58%,#efe9ff 100%);box-shadow:0 .8vmin 0 rgba(42,34,87,.16),0 1.4vmin 2.4vmin rgba(42,34,87,.12);display:grid;place-items:center;font-size:calc(var(--is,100px)*.6);line-height:1;animation:colorsort-bob 2.6s ease-in-out infinite;animation-delay:var(--dl,0s)}
.g-colorsort .cs-it.dragging .v{animation:none}
.g-colorsort .cs-it .v.hint{animation:pulse .8s ease-in-out infinite}
.g-colorsort .cs-it.gone{opacity:0;transition:opacity .12s}
.g-colorsort .cs-row{position:absolute;z-index:2;left:var(--side);right:var(--side);bottom:0;display:flex;justify-content:center;align-items:flex-end;gap:var(--g,20px)}
.g-colorsort .cs-bk{position:relative;flex:none;width:var(--bs,160px);height:calc(var(--bs,160px)*.9);cursor:pointer}
.g-colorsort .cs-bk.got{animation:colorsort-got .5s cubic-bezier(.34,1.56,.64,1)}
.g-colorsort .cs-bk.hint .fr{animation:colorsort-glow .7s ease-in-out infinite alternate}
.g-colorsort .cs-bk .hd{position:absolute;left:17%;right:17%;top:0;height:58%;border:calc(var(--bs,160px)*.055) solid var(--d);border-bottom:0;border-radius:999px 999px 0 0}
.g-colorsort .cs-bk .bk{position:absolute;left:4%;right:4%;top:35%;height:17%;border-radius:50%;background:var(--d);box-shadow:inset 0 calc(var(--bs,160px)*.03) 0 rgba(0,0,0,.25)}
.g-colorsort .cs-bk .st{position:absolute;left:8%;right:8%;top:6%;height:42%}
.g-colorsort .cs-bk .st b{position:absolute;bottom:0;width:calc(var(--bs,160px)*.34);text-align:center;font-weight:400;font-size:calc(var(--bs,160px)*.3);line-height:1;transform-origin:50% 100%;animation:colorsort-in .55s cubic-bezier(.34,1.56,.64,1) both}
.g-colorsort .cs-bk .fr{position:absolute;left:0;right:0;top:43%;bottom:0;border-radius:6% 6% 28% 28%/10% 10% 38% 38%;background:repeating-linear-gradient(90deg,rgba(0,0,0,.13) 0 calc(var(--bs,160px)*.025),transparent calc(var(--bs,160px)*.025) calc(var(--bs,160px)*.11)),repeating-linear-gradient(0deg,rgba(255,255,255,.22) 0 calc(var(--bs,160px)*.05),rgba(0,0,0,.05) calc(var(--bs,160px)*.05) calc(var(--bs,160px)*.1)),var(--c);box-shadow:inset 0 calc(var(--bs,160px)*-.05) 0 rgba(0,0,0,.12),0 1vmin 0 rgba(42,34,87,.16)}
.g-colorsort .cs-bk .rm{position:absolute;left:-3%;right:-3%;top:37%;height:13%;border-radius:999px;background:repeating-linear-gradient(115deg,rgba(0,0,0,.14) 0 calc(var(--bs,160px)*.03),transparent calc(var(--bs,160px)*.03) calc(var(--bs,160px)*.07)),var(--c);box-shadow:0 .5vmin 0 var(--d)}
.g-colorsort .cs-bk .fc{position:absolute;left:30%;right:30%;top:62%;height:18%}
.g-colorsort .cs-bk .fc svg{display:block;width:100%;height:100%;overflow:visible}
@keyframes colorsort-bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6%) rotate(4deg)}}
@keyframes colorsort-in{0%{transform:translateY(-70%) scale(1.4)}60%{transform:translateY(6%) scale(.9,1.1)}100%{transform:none}}
@keyframes colorsort-got{30%{transform:scale(1.1,.88)}65%{transform:scale(.96,1.06)}}
@keyframes colorsort-glow{to{box-shadow:0 0 0 1vmin #fff,0 0 4vmin 1.4vmin #fff}}
`);

  const COLS = [
    { n: 'أحمر', f: 'الحمراء', c: '#ff4747', d: '#b81c26', items: ['🍎', '🍓', '🚒', '🍒', '❤️'] },
    { n: 'أصفر', f: 'الصفراء', c: '#ffd23a', d: '#cf9500', items: ['🍌', '🌻', '🐥', '🍋', '⭐'] },
    { n: 'أخضر', f: 'الخضراء', c: '#45cf5e', d: '#1d8a38', items: ['🥦', '🐸', '🍀', '🥒', '🐢'] },
    { n: 'أزرق', f: 'الزرقاء', c: '#3b8cff', d: '#1449b5', items: ['🐳', '🧢', '💙', '🫐', '🦋'] },
    { n: 'برتقالي', f: 'البرتقالية', c: '#ff9a2e', d: '#c95a08', items: ['🍊', '🥕', '🏀', '🦊'] },
    { n: 'بنفسجي', f: 'البنفسجية', c: '#a66bff', d: '#6a2fd0', items: ['🍇', '🍆', '💜', '☂️'] },
  ];
  const FACE = '<svg viewBox="0 0 40 22" aria-hidden="true"><circle cx="11" cy="7" r="3.6" fill="#2a2257"/><circle cx="29" cy="7" r="3.6" fill="#2a2257"/><circle cx="12.3" cy="5.7" r="1.2" fill="#fff"/><circle cx="30.3" cy="5.7" r="1.2" fill="#fff"/><path d="M14 13 Q20 19 26 13" fill="none" stroke="#2a2257" stroke-width="3" stroke-linecap="round"/></svg>';
  const SLOTS = [8, 58, 33, 0, 66, 20];

  App.register({
    id: 'colorsort',
    name: 'فرز الألوان',
    emoji: '🧺',
    colors: ['#ffd27a', '#ffad33', '#c97f10'],
    bg: 'radial-gradient(circle at 88% 12%,#fff6b8 0 5%,rgba(255,246,184,0) 12%),linear-gradient(180deg,#a8e2ff 0%,#dff6ff 48%,#bdeb9a 48.2%,#8fd56f 100%)',
    cat: 'colors',
    start(g) {
      const L = App.Learn.start(g, { set: 'color', key: (c) => c.n, board: true });
      let slips = 0, placed = 0, busy = true, items = [], baskets = [], lastSet = '';
      const mat = el('div', 'cs-mat');
      const row = el('div', 'cs-row');
      const q = el('button', 'q-bubble', '<span class="t">ضع كل شيء في سلة لونه!</span><span class="spk">🔊</span>');
      g.root.append(mat, row, q);

      const plan = (r) => (r === 0 ? [2, 2] : r === 1 ? [2, 3] : r < 4 ? [3, 2] : [4, 2]);
      const ask = () => g.say('ضع كل شيء في سلة لونه!');

      let geo = null;
      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const rr = g.root.getBoundingClientRect(), qb = q.getBoundingClientRect();
        const ins = App.insets(), vmin = Math.min(W, H) / 100;
        const side = Math.max(16, 3 * vmin, ins.left, ins.right), bot = ins.bottom + 2.5 * vmin;
        const availW = W - 2 * side;
        const top = qb.bottom - rr.top + 2.5 * vmin;
        const areaH = H - bot - top;
        const n = baskets.length || 2;
        const gap = Math.max(10, 2.6 * vmin);
        const bs = Math.max(70, Math.min((availW - (n - 1) * gap) / n, (areaH * 0.4) / 0.9, 250));
        row.style.setProperty('--bs', bs + 'px');
        row.style.setProperty('--g', gap + 'px');
        row.style.bottom = bot + 'px';
        const pileBot = H - bot - bs * 0.9 - 3 * vmin;
        geo = { x: side, y: top, w: availW, h: Math.max(80, pileBot - top), bs, vmin };
        mat.style.cssText = `left:${geo.x}px;top:${geo.y}px;width:${geo.w}px;height:${geo.h}px`;
        placeItems();
      }

      function placeItems() {
        if (!geo || !items.length) return;
        const pad = geo.vmin * 2;
        const W = geo.w - 2 * pad, H = geo.h - 2 * pad;
        const n = items.length;
        const f = App.fitGrid(n, W, H, geo.vmin * 2, 1);
        const is = Math.max(60, Math.min(f.w * 0.86, 150));
        g.root.style.setProperty('--is', is + 'px');
        const gw = f.cols * f.w, gh = f.rows * f.w;
        const ox = geo.x + pad + (W - gw) / 2, oy = geo.y + pad + (H - gh) / 2;
        items.forEach((it, i) => {
          if (it.done) return;
          const c = i % f.cols, r = Math.floor(i / f.cols);
          const jx = (it.jx * (f.w - is)) / 2, jy = (it.jy * (f.w - is)) / 2;
          it.node.style.left = ox + c * f.w + (f.w - is) / 2 + jx + 'px';
          it.node.style.top = oy + r * f.w + (f.w - is) / 2 + jy + 'px';
        });
      }

      function makeBasket(col) {
        const b = el('div', 'cs-bk', `<i class="hd"></i><i class="bk"></i><div class="st"></div><i class="fr"></i><i class="rm"></i><i class="fc">${FACE}</i>`);
        b.style.setProperty('--c', col.c);
        b.style.setProperty('--d', col.d);
        b.setAttribute('aria-label', 'السلة ' + col.f);
        const bo = { col, node: b, st: b.querySelector('.st'), n: 0 };
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!g.alive) return;
          poke();
          Sound.tap();
          App.anim(b, 'got', 520);
          g.say('السلة ' + col.f);
        });
        return bo;
      }

      function round() {
        busy = false; placed = 0; slips = 0;
        L.ask();
        const [nb, per] = plan(L.step);
        const pool = L.step < 2 ? COLS.slice(0, 4) : COLS;
        let cols, key;
        do {
          cols = L.some(pool, nb);
          key = cols.map((c) => c.n).sort().join();
        } while (key === lastSet && pool.length > nb);
        lastSet = key;
        row.innerHTML = '';
        items.forEach((it) => it.node.remove());
        baskets = cols.map(makeBasket);
        baskets.forEach((b, i) => { row.append(b.node); App.popIn(b.node, i * 110); });
        const list = [];
        cols.forEach((col) => shuffle(col.items).slice(0, per).forEach((e) => list.push({ col, e })));
        items = shuffle(list).map((o, i) => {
          const node = el('div', 'cs-it', `<div class="v">${o.e}</div>`);
          node.querySelector('.v').style.setProperty('--dl', -i * 0.37 + 's');
          g.root.append(node);
          const it = Object.assign(o, { node, v: node.querySelector('.v'), done: false, miss: 0, jx: rand(-1, 1), jy: rand(-1, 1) });
          App.draggable(g, node, {
            lift: 1.15,
            onStart: () => {
              poke();
              it.v.classList.remove('hint');
              baskets.forEach((b) => b.node.classList.remove('hint'));
              if (it.miss) g.say(it.col.n);
            },
            onDrop: (pt, st) => drop(it, pt, st),
          });
          App.popIn(it.v, 350 + i * 90);
          return it;
        });
        layout();
        g.progress(0, items.length);
        g.timeout(ask, 400);
      }

      function basketAt(pt) {
        let best = null, bd = Infinity;
        for (const b of baskets) {
          const r = b.node.getBoundingClientRect();
          const px = r.width * 0.28, py = r.height * 0.35;
          if (pt.x < r.left - px || pt.x > r.right + px || pt.y < r.top - py || pt.y > r.bottom + py) continue;
          const d = App.dist(pt, App.center(r));
          if (d < bd) { bd = d; best = b; }
        }
        return best;
      }

      function drop(it, pt, st) {
        if (busy || it.done) return false;
        const b = basketAt(pt);
        if (!b) return false;
        if (b.col !== it.col) {
          it.miss++; slips++;
          L.bad(b.col, it.col);
          Sound.oops();
          App.anim(b.node, 'shake', 520);
          g.say(`هذا ${it.col.n}`);
          if (it.miss >= 2) hint(it);
          return false;
        }
        const r = b.node.getBoundingClientRect();
        const mouth = { x: r.left + r.width / 2, y: r.top + r.height * 0.38 };
        const is = it.node.offsetWidth || 100;
        st.snapTo(mouth, (r.width * 0.3) / is, 300);
        st.lock();
        it.done = true;
        if (!it.miss) L.good(it.col);
        Sound.drop();
        g.timeout(() => {
          it.node.classList.add('gone');
          const k = b.n++;
          const s = el('b', '', it.e);
          s.style.left = SLOTS[k % SLOTS.length] + '%';
          s.style.bottom = (k >= 3 ? 18 : 0) + '%';
          b.st.append(s);
          App.anim(b.node, 'got', 520);
          Sound.ding();
          FX.burst(mouth.x, mouth.y, { colors: [it.col.c, it.col.c, '#ffffff', '#ffd23f'], count: 22, speed: 420 });
          g.timeout(() => it.node.remove(), 200);
        }, 300);
        placed++;
        g.progress(placed, items.length);
        if (placed === items.length) {
          busy = true;
          const prize = L.board(slips, 1, items.length);
          g.say(`${it.col.n}! ${g.cheer()}`);
          g.timeout(() => g.celebrate({ prize, emoji: '🧺', then: round }), 1100);
        } else {
          g.say(placed % 2 ? `${it.col.n}!` : `${it.col.n}! ${g.cheer()}`);
        }
        return true;
      }

      function hint(it) {
        const b = baskets.find((x) => x.col === it.col);
        if (!b) return;
        it.v.classList.add('hint');
        b.node.classList.add('hint');
        App.handHint(g, it.node, b.node);
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        const left = items.filter((x) => !x.done);
        if (!left.length) return;
        ask();
        hint(pick(left));
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.onResize(layout);
      round();
    },
  });
})();
