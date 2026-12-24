/* 37 — فواكه وخضار: sort each item into the fruit basket or the vegetable basket */
(() => {
  const { el, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-fruitveg{--qh:clamp(56px,11vmin,96px);--ch:calc(100% - var(--top) - var(--bot) - var(--qh))}
.g-fruitveg .fv-awn{position:absolute;left:0;right:0;top:0;height:calc(var(--top) * .72);background:repeating-linear-gradient(90deg,#ff6b6b 0 7vmin,#fff 7vmin 14vmin);-webkit-mask:radial-gradient(circle at 50% 0,#000 70%,transparent 71%) 0 100%/7vmin 3.5vmin repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 3.4vmin) no-repeat;mask:radial-gradient(circle at 50% 0,#000 70%,transparent 71%) 0 100%/7vmin 3.5vmin repeat-x,linear-gradient(#000,#000) 0 0/100% calc(100% - 3.4vmin) no-repeat;opacity:.9}
.g-fruitveg .fv-table{position:absolute;left:0;right:0;bottom:0;top:60%;background:repeating-conic-gradient(#7fd66e 0 25%,#effbe9 0 50%) 0 0/9vmin 9vmin;box-shadow:inset 0 1.4vmin 0 rgba(255,255,255,.5),0 -1vmin 3vmin rgba(42,34,87,.1)}
.g-fruitveg .fv-spot{position:absolute;left:var(--side);right:var(--side);top:calc(var(--top) + var(--qh));height:calc(var(--ch) * .4);display:flex;align-items:center;justify-content:center}
.g-fruitveg .fv-row{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc(var(--ch) * .58);display:flex;align-items:flex-end;justify-content:space-around}
.g-fruitveg .fv-it{position:relative;z-index:0;width:var(--is);height:var(--is);display:grid;place-items:center;font-size:calc(var(--is) * .66);line-height:1;touch-action:none;cursor:grab}
.g-fruitveg .fv-it::before{content:"";position:absolute;left:8%;right:8%;bottom:0;height:26%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#fff 0 55%,#f1e6d4 56%);box-shadow:0 .6vmin 0 rgba(42,34,87,.14);z-index:-1;transition:opacity .25s}
.g-fruitveg .fv-it.dragging::before,.g-fruitveg .fv-it.placed::before{opacity:0}
.g-fruitveg .fv-it .v{display:block;animation:fv-bob 2.4s ease-in-out infinite;filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.15))}
.g-fruitveg .fv-it.dragging .v,.g-fruitveg .fv-it.placed .v{animation:none}
.g-fruitveg .fv-it.hint .v{animation:pulse .8s ease-in-out infinite}
.g-fruitveg .fv-bk{position:relative;width:var(--bw);height:calc(var(--bw) * .85);cursor:pointer}
.g-fruitveg .fv-bx{position:absolute;inset:0;transform-origin:50% 100%}
.g-fruitveg .fv-bx>svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
.g-fruitveg .fv-bx>svg.front{filter:drop-shadow(0 1vmin 0 rgba(42,34,87,.14))}
.g-fruitveg .fv-pile{position:absolute;inset:0;pointer-events:none}
.g-fruitveg .fv-pile span{position:absolute;width:0;height:0}
.g-fruitveg .fv-pile b{position:absolute;font-weight:400;font-size:calc(var(--bw) * .24);line-height:1;width:1.2em;height:1.2em;left:-.6em;top:-.6em;display:grid;place-items:center;rotate:var(--r,0deg)}
.g-fruitveg .fv-lbl{position:absolute;left:50%;top:70%;transform:translate(-50%,-50%);display:flex;align-items:center;gap:.25em;white-space:nowrap;background:#fff;border-radius:999px;padding:.08em .6em .08em .45em;font-weight:800;font-size:calc(var(--bw) * .11);box-shadow:0 .5vmin 0 rgba(42,34,87,.15);pointer-events:none}
.g-fruitveg .fv-lbl i{font-style:normal;font-size:1.35em;line-height:1}
.g-fruitveg .k-fruit .fv-lbl{color:#d6334a;box-shadow:0 0 0 .5vmin #ffc2cb,0 .5vmin 0 .5vmin rgba(42,34,87,.12)}
.g-fruitveg .k-veg .fv-lbl{color:#2c8c3a;box-shadow:0 0 0 .5vmin #bdeec4,0 .5vmin 0 .5vmin rgba(42,34,87,.12)}
.g-fruitveg .fv-bk.yay .fv-bx{animation:fv-yay .6s ease-out}
.g-fruitveg .fv-bk.hint .fv-bx{animation:pulse .9s ease-in-out infinite}
@keyframes fv-bob{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7%) rotate(5deg)}}
@keyframes fv-yay{0%,100%{transform:scale(1)}30%{transform:scale(1.08,.9)}60%{transform:scale(.97,1.05)}}
`);

  const BACK = `<svg class="back" viewBox="0 0 120 100" aria-hidden="true"><path d="M18 36 Q60 -22 102 36" stroke="#a8743c" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M18 36 Q60 -22 102 36" stroke="#c99256" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<ellipse cx="60" cy="38" rx="56" ry="13" fill="#7a4a22"/><path d="M4 38 Q60 22 116 38" stroke="#b07a3c" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  const FRONT = `<svg class="front" viewBox="0 0 120 100" aria-hidden="true"><path d="M4 38 Q60 58 116 38 L104 92 Q101 98 93 98 H27 Q19 98 16 92 Z" fill="#d9a066"/>
<path d="M8 54 Q60 72 112 54 M11 68 Q60 86 109 68 M14 82 Q60 98 106 82" stroke="#b9854c" stroke-width="3" fill="none"/>
<path d="M30 47 L34 97 M50 50 L52 98 M70 50 L68 98 M90 47 L86 97" stroke="#c4904f" stroke-width="2.4"/>
<path d="M4 38 Q60 58 116 38" stroke="#b07a3c" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`;

  const FRUITS = [
    { e: '🍎', n: 'تفاحة', d: 'التفاحة' }, { e: '🍌', n: 'موزة', d: 'الموزة' }, { e: '🍇', n: 'عنب', d: 'العنب' },
    { e: '🍓', n: 'فراولة', d: 'الفراولة' }, { e: '🍉', n: 'بطيخة', d: 'البطيخة' }, { e: '🍑', n: 'خوخة', d: 'الخوخة' },
    { e: '🍐', n: 'إجاصة', d: 'الإجاصة' }, { e: '🍊', n: 'برتقالة', d: 'البرتقالة' }, { e: '🍒', n: 'كرز', d: 'الكرز' },
    { e: '🥝', n: 'كيوي', d: 'الكيوي' }, { e: '🍍', n: 'أناناس', d: 'الأناناس' }, { e: '🥭', n: 'مانجو', d: 'المانجو' },
  ].map((o) => Object.assign(o, { k: 'fruit' }));
  const VEG = [
    { e: '🥕', n: 'جزرة', d: 'الجزرة' }, { e: '🥦', n: 'بروكلي', d: 'البروكلي' }, { e: '🥒', n: 'خيارة', d: 'الخيارة' },
    { e: '🍆', n: 'باذنجانة', d: 'الباذنجانة' }, { e: '🌽', n: 'ذرة', d: 'الذرة' }, { e: '🥔', n: 'بطاطا', d: 'البطاطا' },
    { e: '🧅', n: 'بصلة', d: 'البصلة' }, { e: '🫑', n: 'فلفل', d: 'الفلفل' }, { e: '🥬', n: 'خس', d: 'الخس' },
  ].map((o) => Object.assign(o, { k: 'veg' }));
  const what = (it) => (it.k === 'fruit' ? `${it.d} فاكهة!` : `${it.d} من الخضار!`);

  App.register({
    id: 'fruitveg',
    name: 'فواكه وخضار',
    emoji: '🥦',
    cat: 'nature',
    colors: ['#ffd36b', '#ffb020', '#c47a00'],
    bg: 'linear-gradient(180deg,#fff7df 0%,#ffeec2 100%)',
    start(g) {
      const SET = 6;
      const L = App.Learn.start(g, { set: 'kind', key: (x) => x.e, name: what, board: true });
      let queue = [], cur = null, piece = null, done = 0, wrong = 0, slips = 0, busy = true, downC = null;

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">فاكهة أم خضار؟</span>');
      const spot = el('div', 'fv-spot');
      const row = el('div', 'fv-row');
      const baskets = [
        { k: 'fruit', ic: '🍎', n: 'فواكه', say: 'سلة الفواكه' },
        { k: 'veg', ic: '🥕', n: 'خضار', say: 'سلة الخضار' },
      ].map((b) => {
        const bk = el('div', 'fv-bk k-' + b.k);
        const bx = el('div', 'fv-bx', BACK + '<div class="fv-pile"></div>' + FRONT + `<div class="fv-lbl"><i>${b.ic}</i>${b.n}</div>`);
        bk.append(bx);
        bk.setAttribute('aria-label', b.say);
        row.append(bk);
        const o = Object.assign(b, { el: bk, bx, pile: bx.querySelector('.fv-pile') });
        bk.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!g.alive) return;
          poke();
          Sound.tap();
          App.anim(bk, 'yay', 600);
          g.say(b.say);
        });
        return o;
      });
      const table = el('div', 'fv-table');
      g.root.append(el('div', 'fv-awn'), table, row, spot, q);

      function layout() {
        const rw = row.clientWidth, rh = row.clientHeight;
        if (!rw) return;
        const bw = Math.max(110, Math.min(rw * 0.46, (rh / 0.85) * 0.74, 380));
        g.root.style.setProperty('--bw', bw + 'px');
        // the item gets all the room between the question and the baskets
        const R = g.root.getBoundingClientRect(), rr = row.getBoundingClientRect();
        const bTop = rr.bottom - bw * 0.85 - R.top;
        const sTop = spot.getBoundingClientRect().top - R.top;
        const sh = Math.max(90, bTop - sTop - Math.min(R.width, R.height) * 0.03);
        spot.style.height = sh + 'px';
        table.style.top = bTop + bw * 0.85 * 0.3 + 'px';
        const is = Math.max(80, Math.min(sh * 0.8, 240, rw * 0.55));
        g.root.style.setProperty('--is', is + 'px');
      }
      g.onResize(layout);

      function newSet() {
        done = 0; slips = 0;
        baskets.forEach((b) => { b.pile.innerHTML = ''; });
        g.progress(0, SET);
        let list = shuffle(L.some(FRUITS, 3).concat(L.some(VEG, 3)));
        for (let k = 0; k < 20 && list.some((it, i) => i > 1 && it.k === list[i - 1].k && it.k === list[i - 2].k); k++) list = shuffle(list);
        queue = list;
        nextItem();
      }

      const ask = () => g.say(`${cur.n}! فاكهة أم خضار؟`);

      function nextItem() {
        busy = false; wrong = 0;
        baskets.forEach((b) => b.el.classList.remove('hint'));
        cur = queue.shift();
        L.ask(cur);
        spot.innerHTML = '';
        piece = el('div', 'fv-it', `<span class="v">${cur.e}</span>`);
        piece.setAttribute('aria-label', cur.n);
        spot.append(piece);
        App.popIn(piece.firstChild, 100);
        Sound.whoosh();
        const me = piece, item = cur;
        App.draggable(g, me, {
          lift: 1.15,
          onStart: () => {
            poke();
            me.classList.remove('hint');
            const r = me.getBoundingClientRect();
            downC = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            Sound.tap();
          },
          onDrop: (pt, st) => drop(item, me, pt, st),
        });
        g.timeout(ask, 450);
      }

      function drop(item, me, pt, st) {
        if (busy || item !== cur) return false;
        const hit = baskets.find((b) => {
          const r = b.el.getBoundingClientRect(), pad = r.width * 0.12;
          return pt.x > r.left - pad && pt.x < r.right + pad && pt.y > r.top - pad * 2 && pt.y < r.bottom + pad;
        });
        if (!hit) {
          if (downC && App.dist(pt, downC) < 16) ask();
          return false;
        }
        if (hit.k !== item.k) {
          wrong++; slips++;
          L.bad();
          Sound.oops();
          App.anim(hit.bx, 'shake', 550);
          g.say(`لا! ${what(item)}`);
          if (wrong >= 2) showHint();
          return false;
        }
        busy = true;
        const r = hit.bx.getBoundingClientRect();
        const px = rand(24, 76), py = rand(24, 34);
        st.snapTo({ x: r.left + (r.width * px) / 100, y: r.top + (r.height * py) / 100 }, 0.38, 380);
        st.lock();
        me.classList.add('placed');
        Sound.drop();
        g.timeout(() => {
          me.remove();
          const s = el('span', '', `<b>${item.e}</b>`);
          s.style.left = px + '%';
          s.style.top = py + '%';
          s.firstChild.style.setProperty('--r', rand(-28, 28) + 'deg');
          hit.pile.append(s);
          App.popIn(s.firstChild);
          App.anim(hit.el, 'yay', 600);
          Sound.good();
          const c = App.center(r);
          FX.burst(c.x, r.top + r.height * 0.3, { count: 24 });
          FX.burst(c.x, r.top + r.height * 0.3, { emojis: [item.e, '✨'], count: 5, speed: 360, g: 500 });
        }, 380);
        g.say(what(item));
        if (!wrong) L.good();
        done++;
        g.progress(done, SET);
        if (done >= SET) g.timeout(() => g.celebrate({ prize: L.board(slips), emoji: '🧺', say: `${g.cheer()} رتبت كل الفواكه والخضار!`, then: newSet }), 2000);
        else g.timeout(nextItem, 2000);
        return true;
      }

      function showHint() {
        const b = baskets.find((x) => x.k === cur.k);
        b.el.classList.add('hint');
        if (piece) { piece.classList.add('hint'); App.handHint(g, piece, b.el); }
      }

      const poke = g.idle(9000, () => {
        if (busy || !cur) return;
        ask();
        showHint();
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (cur && !busy) ask(); });
      layout();
      newSet();
    },
  });
})();
