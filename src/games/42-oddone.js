/* 42 — أيّها مختلف؟ : find the one that doesn't belong (other thing → other kind → other colour), then hear why */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-oddone .od-area{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:calc(var(--bot) + 1vmin);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-oddone .od-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-oddone .od-card{position:relative;width:var(--cs);aspect-ratio:1;border-radius:24%;background:#fff;box-shadow:0 1.2vmin 0 #d9d2f0,0 2.5vmin 4vmin rgba(42,34,87,.16);display:grid;place-items:center;font-size:calc(var(--cs)*.6);line-height:1;transition:opacity .35s,transform .35s,box-shadow .3s;cursor:pointer}
.g-oddone .od-card .v{display:block;transform-origin:50% 85%;animation:oddone-idle 3s ease-in-out infinite;animation-delay:var(--d)}
.g-oddone .od-card .v svg{display:block;width:1.12em;height:1.12em;overflow:visible}
.g-oddone .od-card .v.shake{animation:shake .5s ease}
.g-oddone .od-card.right{transform:scale(1.08);box-shadow:0 0 0 1.2vmin #ffd23f,0 1.2vmin 0 1.2vmin #e0a800,0 0 6vmin 2vmin rgba(255,210,63,.7)}
.g-oddone .od-card.right .v{animation:oddone-hop .8s ease-in-out 3}
.g-oddone .od-card.same{opacity:.75;transform:scale(.92)}
.g-oddone .od-card.same .v{animation:oddone-sway .8s ease-in-out 3}
.g-oddone .od-card.hint .v{animation:pulse .8s ease-in-out infinite}
.g-oddone .od-card.hint{box-shadow:0 0 0 .8vmin rgba(255,210,63,.75),0 1.2vmin 0 .8vmin #e0c060,0 2.5vmin 4vmin rgba(42,34,87,.16)}
.g-oddone .od-wrap.out .od-card{opacity:0;transform:scale(.6)}
@keyframes oddone-idle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-3%)}}
@keyframes oddone-hop{0%,100%{transform:translateY(0) scale(1)}30%{transform:translateY(-22%) scale(1.15) rotate(-8deg)}60%{transform:translateY(0) scale(1.05,.95)}80%{transform:translateY(-8%) rotate(6deg)}}
@keyframes oddone-sway{0%,100%{transform:rotate(0)}25%{transform:rotate(-10deg)}75%{transform:rotate(10deg)}}
`);

  // e, definite name, plural (for "the rest are …"), feminine, group
  const ITEMS = [
    ['🍎', 'التفاحة', 'تفاح', 1, 'fruit'], ['🍌', 'الموزة', 'موز', 1, 'fruit'], ['🍓', 'الفراولة', 'فراولة', 1, 'fruit'],
    ['🍊', 'البرتقالة', 'برتقال', 1, 'fruit'], ['🍉', 'البطيخة', 'بطيخ', 1, 'fruit'], ['🍇', 'العنب', 'عنب', 0, 'fruit'], ['🍐', 'الكمثرى', 'كمثرى', 1, 'fruit'],
    ['🐶', 'الكلب', 'كلاب', 0, 'animal'], ['🐱', 'القطة', 'قطط', 1, 'animal'], ['🐰', 'الأرنب', 'أرانب', 0, 'animal'], ['🐸', 'الضفدع', 'ضفادع', 0, 'animal'],
    ['🐥', 'الصوص', 'صيصان', 0, 'animal'], ['🦁', 'الأسد', 'أُسود', 0, 'animal'], ['🐮', 'البقرة', 'أبقار', 1, 'animal'], ['🐵', 'القرد', 'قرود', 0, 'animal'],
    ['🐘', 'الفيل', 'فيلة', 0, 'animal'], ['🐢', 'السلحفاة', 'سلاحف', 1, 'animal'],
    ['🚗', 'السيارة', 'سيارات', 1, 'vehicle'], ['🚌', 'الحافلة', 'حافلات', 1, 'vehicle'], ['✈️', 'الطائرة', 'طائرات', 1, 'vehicle'], ['🚂', 'القطار', 'قطارات', 0, 'vehicle'],
    ['🚲', 'الدراجة', 'دراجات', 1, 'vehicle'], ['🚀', 'الصاروخ', 'صواريخ', 0, 'vehicle'], ['⛵', 'القارب', 'قوارب', 0, 'vehicle'],
    ['⚽', 'الكرة', 'كرات', 1, 'toy'], ['🎈', 'البالون', 'بالونات', 0, 'toy'], ['🧸', 'الدبدوب', 'دباديب', 0, 'toy'], ].map(([e, n, pl, f, grp]) => ({ e, n, pl, f, grp, ind: n.replace(/^ال/, '') }));
  const GROUP_PL = { fruit: 'فواكه', animal: 'حيوانات', vehicle: 'مركبات', toy: 'ألعاب' };

  const COLORS = [
    { k: 'red', c: '#ff4d5e', d: '#c8233a', m: 'أحمر', f: 'حمراء', mD: 'الأحمر', fD: 'الحمراء' },
    { k: 'blue', c: '#3b8cff', d: '#1c5fd0', m: 'أزرق', f: 'زرقاء', mD: 'الأزرق', fD: 'الزرقاء' },
    { k: 'yellow', c: '#ffd23a', d: '#d99c00', m: 'أصفر', f: 'صفراء', mD: 'الأصفر', fD: 'الصفراء' },
    { k: 'green', c: '#3fd16a', d: '#1f9a45', m: 'أخضر', f: 'خضراء', mD: 'الأخضر', fD: 'الخضراء' },
    { k: 'purple', c: '#a66bff', d: '#6f3fd0', m: 'بنفسجي', f: 'بنفسجية', mD: 'البنفسجي', fD: 'البنفسجية' },
  ];
  const TOO_CLOSE = { red: ['purple'], purple: ['red', 'blue'], blue: ['purple'] };
  function starPath() {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 21 : 46;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * rr).toFixed(1) + ' ' + (54 + Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  const shine = '<ellipse cx="35" cy="31" rx="11" ry="6.5" fill="#fff" opacity=".5" transform="rotate(-30 35 31)"/>';
  const OBJS = [
    { n: 'الكرة', ind: 'كرة', pl: 'الكرات', f: 1, svg: (c) => `<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="42" fill="${c.c}" stroke="${c.d}" stroke-width="4"/><path d="M12 48 Q50 70 88 48" stroke="${c.d}" stroke-width="3.5" fill="none" opacity=".45"/><path d="M50 10 Q34 52 50 94" stroke="${c.d}" stroke-width="3.5" fill="none" opacity=".45"/>${shine}</svg>` },
    { n: 'القلب', ind: 'قلب', pl: 'القلوب', f: 0, svg: (c) => `<svg viewBox="0 0 100 100"><path d="M50 90 C22 70 5 52 5 31 C5 16 17 6 30 6 C39 6 46 11 50 19 C54 11 61 6 70 6 C83 6 95 16 95 31 C95 52 78 70 50 90 Z" fill="${c.c}" stroke="${c.d}" stroke-width="4" stroke-linejoin="round"/>${shine}</svg>` },
    { n: 'النجمة', ind: 'نجمة', pl: 'النجوم', f: 1, svg: (c) => `<svg viewBox="0 0 100 100"><path d="${starPath()}" fill="${c.c}" stroke="${c.d}" stroke-width="4" stroke-linejoin="round"/>${shine}</svg>` },
    { n: 'البالون', ind: 'بالون', pl: 'البالونات', f: 0, svg: (c) => `<svg viewBox="0 0 100 100"><path d="M50 74 Q46 84 52 90 Q58 96 50 100" stroke="#8a84a8" stroke-width="2.5" fill="none"/><path d="M46 78 L54 78 L50 72 Z" fill="${c.d}"/><ellipse cx="50" cy="40" rx="30" ry="35" fill="${c.c}" stroke="${c.d}" stroke-width="4"/>${shine}</svg>` },
  ];

  App.register({
    id: 'oddone',
    name: 'أيّها مختلف؟',
    emoji: '👀',
    colors: ['#7ee0c0', '#2fc497', '#1b8c6a'],
    bg: 'radial-gradient(circle at 12% 18%,rgba(255,255,255,.55) 0 7%,transparent 20%),radial-gradient(circle at 88% 82%,rgba(255,255,255,.5) 0 9%,transparent 24%),linear-gradient(160deg,#d8fff1 0%,#e6f1ff 55%,#fff2dc 100%)',
    cat: 'logic',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g);
      let streak = 0, busy = true, idleN = 0, round = null, cards = [], askT = null;
      const q = el('button', 'q-bubble', '<span>👀</span><span class="t">أيّها مختلف؟</span><span class="spk">🔊</span>');
      const area = el('div', 'od-area');
      const wrap = el('div', 'od-wrap');
      area.append(wrap);
      g.root.append(area, q);

      const ask = (L.repeat = () => g.say('أيّها مختلف؟'));
      const diff = (f) => (f ? 'مختلفة' : 'مختلف');

      function layout() {
        const W = area.clientWidth, H = area.clientHeight, n = cards.length;
        if (!n || !W) return;
        const gap = Math.min(W, H) * 0.05;
        const f = App.fitGrid(n, W, H, gap, 1);
        const cs = Math.min(f.w * 0.94, Math.min(W, H) * 0.62, 270);
        wrap.style.setProperty('--cs', cs + 'px');
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
      }
      g.onResize(layout);

      function makeRound() {
        const solved = L.step;
        const kind = solved < 5 ? 'same' : solved < 10 ? 'kind' : solved < 15 ? 'color' : pick(['same', 'kind', 'kind', 'color', 'color']);
        const n = solved < 15 && solved % 5 < 2 ? 3 : 4;
        if (kind === 'same') {
          const a = pick(ITEMS);
          const b = pick(ITEMS.filter((x) => x.grp === a.grp && x !== a));
          return {
            n, odd: { html: b.e, say: `${b.f ? 'هذه' : 'هذا'} ${b.ind}` },
            same: Array.from({ length: n - 1 }, () => ({ html: a.e, say: `${a.f ? 'هذه' : 'هذا'} ${a.ind}` })),
            why: `${b.n} ${diff(b.f)}، والباقي ${a.pl}`, emoji: b.e,
          };
        }
        if (kind === 'kind') {
          const grp = pick(Object.keys(GROUP_PL));
          const many = shuffle(ITEMS.filter((x) => x.grp === grp)).slice(0, n - 1);
          const b = pick(ITEMS.filter((x) => x.grp !== grp && !(grp === 'toy' && x.grp === 'vehicle') && !(grp === 'vehicle' && x.grp === 'toy')));
          return {
            n, odd: { html: b.e, say: `${b.f ? 'هذه' : 'هذا'} ${b.ind}` },
            same: many.map((a) => ({ html: a.e, say: `${a.f ? 'هذه' : 'هذا'} ${a.ind}` })),
            why: `${b.n} ${diff(b.f)}، والباقي ${GROUP_PL[grp]}`, emoji: b.e,
          };
        }
        const o = pick(OBJS);
        const x = pick(COLORS);
        const y = pick(COLORS.filter((c) => c !== x && !(TOO_CLOSE[x.k] || []).includes(c.k)));
        const adj = (c) => (o.f ? c.f : c.m);
        return {
          n, odd: { html: o.svg(y), say: `${o.f ? 'هذه' : 'هذا'} ${o.ind} ${adj(y)}` },
          same: Array.from({ length: n - 1 }, () => ({ html: o.svg(x), say: `${o.f ? 'هذه' : 'هذا'} ${o.ind} ${adj(x)}` })),
          why: `${o.n} ${o.f ? y.fD : y.mD} ${diff(o.f)}، و${o.pl} الأخرى ${x.f}`, emoji: '🎨',
        };
      }

      function next() {
        busy = false; idleN = 0;
        L.ask();
        round = makeRound();
        const list = shuffle([{ ...round.odd, odd: true }, ...round.same.map((s) => ({ ...s, odd: false }))]);
        wrap.classList.remove('out');
        wrap.innerHTML = '';
        cards = list.map((it, i) => {
          const c = el('button', 'od-card', `<span class="v">${it.html}</span>`);
          c.style.setProperty('--d', -i * 0.7 + 's');
          c.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(it, c); });
          wrap.append(c);
          App.popIn(c, i * 110);
          return { it, c };
        });
        layout();
        g.timeout(ask, 300 + cards.length * 110);
      }

      function choose(it, c) {
        if (busy) return;
        poke();
        if (askT) g.clear(askT);
        const v = c.querySelector('.v');
        if (it.odd) {
          busy = true;
          if (L.good()) streak++;
          c.classList.remove('hint');
          c.classList.add('right');
          cards.forEach((o) => { if (o.c !== c) o.c.classList.add('same'); });
          const p = App.center(c.getBoundingClientRect());
          Sound.good();
          FX.burst(p.x, p.y, { count: 30 });
          FX.ring(p.x, p.y, '#ffd23f', c.offsetWidth * 1.1);
          g.say(`${g.cheer()} ${round.why}`);
          g.progress(streak, SET);
          const after = () => {
            wrap.classList.add('out');
            g.timeout(next, 380);
          };
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: '👀', then: () => { g.progress(0, SET); after(); } }), 3400);
          } else {
            g.timeout(after, 3800);
          }
        } else {
          const wrong = L.bad();
          Sound.oops();
          App.anim(v, 'shake', 550);
          g.say(it.say);
          askT = g.timeout(ask, 1700);
          if (wrong >= 2) cards.forEach((o) => { if (o.it.odd) o.c.classList.add('hint'); });
        }
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        idleN++;
        ask();
        if (idleN >= 2) cards.forEach((o) => { if (o.it.odd) o.c.classList.add('hint'); });
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.progress(0, SET);
      g.timeout(next, 50);
    },
  });
})();
