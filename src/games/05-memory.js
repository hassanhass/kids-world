/* 5 — لعبة الذاكرة: peek at the cards, then flip two at a time to find pairs */
(() => {
  const { el, shuffle, Sound, FX } = App;

  App.style(`
.g-memory .mm-area{position:absolute;top:var(--top);bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-memory .mm-grid{display:grid;gap:var(--gap);grid-template-columns:repeat(var(--cols),var(--cs))}
.g-memory .mm-card{width:var(--cs);height:calc(var(--cs)*1.18);perspective:900px;-webkit-perspective:900px}
.g-memory .mm-in{position:relative;width:100%;height:100%;transition:transform .5s cubic-bezier(.4,1.5,.6,1);transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.g-memory .mm-card.up .mm-in{transform:rotateY(180deg)}
.g-memory .mm-f,.g-memory .mm-b{position:absolute;inset:0;border-radius:16%/14%;-webkit-backface-visibility:hidden;backface-visibility:hidden;display:grid;place-items:center}
.g-memory .mm-b{background:radial-gradient(rgba(255,255,255,.22) 14%,transparent 15%) 0 0/24% 20%,linear-gradient(145deg,#ff9ad0,#a66bff);box-shadow:0 1vmin 0 #7a3fd0,0 2vmin 3vmin rgba(42,34,87,.2);color:#fff;font-weight:800;font-size:calc(var(--cs)*.5);text-shadow:0 .6vmin 0 rgba(0,0,0,.18)}
.g-memory .mm-f{background:#fffaf0;transform:rotateY(180deg);box-shadow:0 1vmin 0 #e4d6bd,0 2vmin 3vmin rgba(42,34,87,.2);font-size:calc(var(--cs)*.6);line-height:1}
.g-memory .mm-card.match .mm-f{box-shadow:0 0 0 .9vmin #ffd23f,0 1vmin 0 .9vmin #e0a800,0 0 5vmin 1vmin rgba(255,210,63,.8)}
.g-memory .mm-card.match .mm-f span{animation:mm-jump .7s ease}
@keyframes mm-jump{40%{transform:scale(1.3) rotate(-10deg)}70%{transform:scale(.95) rotate(6deg)}}
`);

  const ITEMS = [
    ['🍎', 'تفاحة'], ['🍌', 'موزة'], ['🍇', 'عنب'], ['🍓', 'فراولة'], ['🍉', 'بطيخ'], ['🐶', 'كلب'],
    ['🐱', 'قطة'], ['🐠', 'سمكة'], ['🦋', 'فراشة'], ['🐥', 'صوص'], ['🚗', 'سيارة'], ['🚀', 'صاروخ'],
    ['⭐', 'نجمة'], ['🌈', 'قوس قزح'], ['🎈', 'بالون'], ['🌸', 'زهرة'], ['🐢', 'سلحفاة'], ['🍦', 'آيس كريم'], ['⚽', 'كرة'],
  ];
  const PAIRS = [2, 2, 3, 3, 4, 4, 6];

  App.register({
    id: 'memory',
    name: 'لعبة الذاكرة',
    emoji: '🃏',
    colors: ['#4fe0d4', '#12b3a6', '#0b7f76'],
    bg: 'radial-gradient(circle at 20% 20%,rgba(255,255,255,.5) 0 10%,transparent 30%),linear-gradient(160deg,#c9f7f1 0%,#b9e6ff 100%)',
    cat: 'logic',
    start(g) {
      const L = App.Learn.start(g, { board: true });
      let slips = 0, seen = new Set(), cards = [], open = [], lock = true, found = 0, pairs = 2;
      const area = el('div', 'mm-area');
      const grid = el('div', 'mm-grid');
      area.append(grid);
      g.root.append(area);

      function layout() {
        const W = area.clientWidth, H = area.clientHeight, n = cards.length;
        if (!n || !W) return;
        const gap = Math.min(W, H) * 0.03;
        const f = App.fitGrid(n, W, H, gap, 1.18);
        const cs = Math.min(f.w * 0.96, 230);
        grid.style.setProperty('--cs', cs + 'px');
        grid.style.setProperty('--gap', gap + 'px');
        grid.style.setProperty('--cols', f.cols);
      }
      g.onResize(layout);

      function deal() {
        pairs = PAIRS[Math.min(Math.floor(L.step / 1.5), PAIRS.length - 1)];
        found = 0; open = []; lock = true; slips = 0; seen = new Set();
        grid.innerHTML = '';
        const chosen = shuffle(ITEMS).slice(0, pairs);
        cards = shuffle([...chosen, ...chosen]).map(([e, name], i) => {
          const c = el('button', 'mm-card', `<div class="mm-in"><div class="mm-b">؟</div><div class="mm-f"><span>${e}</span></div></div>`);
          c.setAttribute('aria-label', 'بطاقة');
          const card = { e, name, c, up: false, done: false };
          c.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (g.alive) flip(card); });
          grid.append(c);
          App.popIn(c, i * 60);
          return card;
        });
        layout();
        g.progress(0, pairs);
        g.say('انظر جيداً إلى الصور!');
        // peek: show every card for a moment, then hide them
        const peek = 1400 + pairs * 250;
        g.timeout(() => { cards.forEach((k) => k.c.classList.add('up')); Sound.flip(); }, 500 + cards.length * 60);
        g.timeout(() => {
          cards.forEach((k) => k.c.classList.remove('up'));
          Sound.flip();
          lock = false;
          g.say('أين الصور المتشابهة؟');
          poke();
        }, 500 + cards.length * 60 + peek);
      }

      function flip(card) {
        if (lock || card.up || card.done) return;
        poke();
        card.up = true;
        card.c.classList.add('up');
        Sound.flip();
        g.say(card.name);
        open.push(card);
        if (open.length < 2) return;
        lock = true;
        const [a, b] = open;
        open = [];
        if (a.e === b.e) {
          g.timeout(() => {
            a.done = b.done = true;
            a.c.classList.add('match');
            b.c.classList.add('match');
            Sound.good();
            [a, b].forEach((k) => { const p = App.center(k.c.getBoundingClientRect()); FX.burst(p.x, p.y, { count: 22 }); });
            found++;
            g.progress(found, pairs);
            if (found === pairs) {
              const prize = L.board(slips, Math.floor(pairs / 2), pairs * 2);
              g.timeout(() => g.celebrate({ prize, emoji: '🧠', then: deal }), 700);
            } else {
              g.say(g.cheer());
              lock = false;
            }
          }, 450);
        } else {
          if (seen.has(a) && seen.has(b)) slips++; // both were known already
          seen.add(a); seen.add(b);
          g.timeout(() => {
            a.up = b.up = false;
            a.c.classList.remove('up');
            b.c.classList.remove('up');
            Sound.flip();
            lock = false;
          }, 1200);
        }
      }

      const poke = g.idle(10000, () => {
        if (lock) return;
        g.say('اقلب بطاقتين!');
      });

      deal();
    },
  });
})();
