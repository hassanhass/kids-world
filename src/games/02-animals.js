/* 2 — أين الحيوان؟ : hear an animal's name, find it among the cards */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-animals .an-row{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:calc(var(--bot) + 2vmin);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-animals .an-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-animals .an-card{width:var(--cs);aspect-ratio:1;border-radius:22%;background:#fffaf0;box-shadow:0 1.2vmin 0 #e4d6bd,0 2.5vmin 4vmin rgba(42,34,87,.18);display:grid;place-items:center;font-size:calc(var(--cs)*.62);line-height:1;transition:opacity .35s,transform .35s}
.g-animals .an-card span{display:block;transform-origin:50% 85%}
.g-animals .an-card.right{box-shadow:0 0 0 1.2vmin #ffd23f,0 1.2vmin 0 1.2vmin #e0a800,0 2.5vmin 5vmin rgba(42,34,87,.25)}
.g-animals .an-card.right span{animation:an-dance .9s ease-in-out 2}
.g-animals .an-card.fade{opacity:.25;transform:scale(.86)}
@keyframes an-dance{0%,100%{transform:translateY(0) rotate(0) scale(1)}25%{transform:translateY(-12%) rotate(-12deg) scale(1.15)}50%{transform:translateY(0) rotate(0) scale(1.05)}75%{transform:translateY(-12%) rotate(12deg) scale(1.15)}}
`);

  // x: its own recording (App.SFX). An animal without one only gets its name: the tiger and the bear must not borrow the lion's roar.
  const ANIMALS = [
    { e: '🐱', n: 'القطة', x: 'cat', f: 1, s: 'مياو مياو' },
    { e: '🐶', n: 'الكلب', x: 'dog', s: 'هاو هاو' },
    { e: '🐮', n: 'البقرة', x: 'cow', f: 1, s: 'مووو' },
    { e: '🦁', n: 'الأسد', x: 'lion', s: 'غرررر' },
    { e: '🐑', n: 'الخروف', x: 'sheep', s: 'مااااء' },
    { e: '🦆', n: 'البطة', x: 'duck', f: 1, s: 'كواك كواك' },
    { e: '🐔', n: 'الدجاجة', x: 'hen', f: 1, s: 'كاك كاك' },
    { e: '🐸', n: 'الضفدع', x: 'frog', s: 'نق نق' },
    { e: '🐘', n: 'الفيل', x: 'elephant', s: 'بووووو' },
    { e: '🐴', n: 'الحصان', x: 'horse', s: 'هيهيهي' },
    { e: '🐵', n: 'القرد', x: 'monkey', s: 'أو أو آ آ' },
    { e: '🐝', n: 'النحلة', x: 'bee', f: 1, s: 'بززززز' },
    { e: '🦉', n: 'البومة', x: 'owl', f: 1, s: 'هوو هوو' },
    { e: '🐯', n: 'النمر' },
    { e: '🐰', n: 'الأرنب' },
    { e: '🦒', n: 'الزرافة', f: 1 },
    { e: '🐧', n: 'البطريق' },
    { e: '🐢', n: 'السلحفاة', f: 1 },
    { e: '🐟', n: 'السمكة', f: 1, s: 'بلب بلب' },
    { e: '🐪', n: 'الجمل' },
    { e: '🐻', n: 'الدب' },
    { e: '🦓', n: 'الحمار الوحشي' },
    { e: '🐊', n: 'التمساح' },
    { e: '🦋', n: 'الفراشة', f: 1 },
  ];

  App.register({
    id: 'animals',
    name: 'أين الحيوان؟',
    emoji: '🦁',
    colors: ['#ffb35c', '#ff8a00', '#c76300'],
    bg: 'linear-gradient(180deg,#86d3ff 0%,#d6f4ff 52%,#a6e58a 52.2%,#6cc95a 100%)',
    cat: 'nature',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g, { set: 'pic', key: (a) => a.e, name: (a) => a.n });
      let streak = 0, target = null, busy = false, cards = [], askT = null;

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const row = el('div', 'an-row');
      const wrap = el('div', 'an-wrap');
      row.append(wrap);
      g.root.append(row, q);

      const nOpts = () => (L.step < 3 ? 2 : L.step < 8 ? 3 : 4);
      const ask = () => g.say(`أين ${target.n}؟`);
      L.repeat = ask;

      function layout() {
        const W = row.clientWidth, H = row.clientHeight, n = cards.length;
        if (!n || !W) return;
        const gap = Math.min(W, H) * 0.05;
        const f = App.fitGrid(n, W, H, gap, 1);
        const cs = Math.min(f.w * 0.94, Math.min(W, H) * 0.7, 320);
        wrap.style.setProperty('--cs', cs + 'px');
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
      }
      g.onResize(layout);

      function next() {
        busy = false;
        target = L.next(ANIMALS);
        const opts = shuffle([target, ...L.others(ANIMALS, nOpts() - 1)]);
        wrap.innerHTML = '';
        cards = opts.map((a, i) => {
          const c = el('button', 'an-card', `<span>${a.e}</span>`);
          c.setAttribute('aria-label', a.n);
          c.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(a, c); });
          wrap.append(c);
          App.popIn(c, i * 90);
          return { a, c };
        });
        layout();
        q.querySelector('.t').textContent = `أين ${target.n}؟`;
        g.timeout(ask, 350);
      }

      function choose(a, c) {
        if (busy) return;
        poke();
        if (askT) g.clear(askT);
        if (a === target) {
          busy = true; if (L.good()) streak++;
          c.classList.add('right');
          cards.forEach((o) => { if (o.c !== c) o.c.classList.add('fade'); });
          const p = App.center(c.getBoundingClientRect());
          Sound.good();
          FX.burst(p.x, p.y, { count: 30 });
          // the animal's real cry first, then its name
          const d = g.sound(a.x, () => g.say(App.SFX.has(a.x) || !a.s ? `نعم! ${a.n}! ${g.cheer()}` : `${a.s}! نعم، ${a.n}!`));
          g.progress(streak, SET);
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: a.e, then: () => { g.progress(0, SET); next(); } }), 1600 + d * 1000);
          } else {
            g.timeout(next, 2300 + d * 1000);
          }
        } else {
          const wrong = L.bad(a);
          App.anim(c, 'shake', 550);
          Sound.oops();
          const w = a.f ? 'هذه' : 'هذا';
          const d = g.sound(a.x, () => g.say(App.SFX.has(a.x) || !a.s ? `${w} ${a.n}` : `${w} ${a.n}، ${a.s}`));
          askT = g.timeout(ask, 1900 + d * 1000);
          if (wrong >= 2) {
            const t = cards.find((o) => o.a === target);
            if (t) t.c.classList.add('pulse');
          }
        }
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        ask();
        const t = cards.find((o) => o.a === target);
        if (t) t.c.classList.add('pulse');
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.progress(0, SET);
      next();
    },
  });
})();
