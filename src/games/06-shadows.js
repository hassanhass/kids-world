/* 6 — الظلال: drag each picture onto its matching shadow */
(() => {
  const { el, shuffle, Sound, FX } = App;

  App.style(`
.g-shadows .sd-wall{position:absolute;left:var(--side);right:var(--side);top:var(--top);height:calc((100% - var(--top) - var(--bot)) * .46);border-radius:4vmin;background:radial-gradient(ellipse 60% 70% at 50% 40%,#fffdf3 0,#fff3d6 60%,#ffe2b0 100%);box-shadow:inset 0 0 0 1vmin rgba(255,255,255,.6),0 1.4vmin 0 #e8b77a,0 2.4vmin 4vmin rgba(42,34,87,.22);display:flex;align-items:center;justify-content:space-evenly}
.g-shadows .sd-floor{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - var(--bot)) * .46);display:flex;align-items:center;justify-content:space-evenly}
.g-shadows .sd-slot,.g-shadows .sd-piece{width:var(--s);height:var(--s);flex:none;display:grid;place-items:center;font-size:calc(var(--s)*.8);line-height:1}
.g-shadows .sd-slot span{display:block;filter:brightness(0);opacity:.3;transition:filter .6s,opacity .6s,transform .6s}
.g-shadows .sd-slot.lit span{filter:none;opacity:1;transform:scale(1.08)}
.g-shadows .sd-slot.lit{border-radius:50%;box-shadow:0 0 0 .8vmin rgba(255,210,63,.6),0 0 6vmin 2vmin rgba(255,210,63,.55)}
.g-shadows .sd-piece{position:relative;touch-action:none;cursor:grab}
.g-shadows .sd-piece .vis{display:block;filter:drop-shadow(0 1vmin 0 rgba(42,34,87,.2));animation:sd-idle 2.8s ease-in-out infinite;animation-delay:var(--d)}
.g-shadows .sd-piece.dragging .vis{animation:none}
.g-shadows .sd-piece.placed{opacity:0;transition:opacity .4s .25s}
.g-shadows .sd-piece.hint .vis{animation:pulse .8s ease-in-out infinite}
@keyframes sd-idle{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-1.2vmin) rotate(4deg)}}
`);

  const THINGS = [
    ['🦒', 'زرافة'], ['🐘', 'فيل'], ['🦋', 'فراشة'], ['🐢', 'سلحفاة'], ['🦀', 'سلطعون'], ['🐙', 'أخطبوط'],
    ['🚲', 'دراجة'], ['✈️', 'طائرة'], ['🎸', 'جيتار'], ['🐌', 'حلزون'], ['🦕', 'ديناصور'], ['🐇', 'أرنب'],
    ['☂️', 'مظلة'], ['🐳', 'حوت'], ['🦔', 'قنفذ'], ['🐓', 'ديك'], ['🌵', 'صبار'], ['⛵', 'قارب'],
    ['🚁', 'طائرة مروحية'], ['🦜', 'ببغاء'], ['🍄', 'فطر'], ['🐪', 'جمل'], ['🦩', 'طائر الفلامنغو'], ['🚂', 'قطار'],
    ['🍐', 'كمثرى'], ['🔑', 'مفتاح'], ['🎺', 'بوق'], ['🐬', 'دلفين'],
  ];

  App.register({
    id: 'shadows',
    name: 'الظلال',
    emoji: '🦒',
    colors: ['#6db3ff', '#2f86ff', '#1957bd'],
    bg: 'radial-gradient(circle at 50% 0%,rgba(255,255,255,.6) 0 20%,transparent 55%),linear-gradient(180deg,#ffc89a 0%,#ff9fb0 55%,#c7a6ff 100%)',
    cat: 'logic',
    start(g) {
      const L = App.Learn.start(g, { board: true });
      let slips = 0, placed = 0, n = 2, busy = false, pieces = [], slots = [];
      const wall = el('div', 'sd-wall');
      const floor = el('div', 'sd-floor');
      g.root.append(wall, floor);

      function sizeIt() {
        const s = Math.max(60, Math.min((wall.clientWidth / n) * 0.72, wall.clientHeight * 0.8, 220));
        g.root.style.setProperty('--s', s + 'px');
      }

      function round() {
        busy = false; placed = 0; slips = 0;
        n = Math.min(5, 2 + Math.floor(L.step / 2));
        L.ask();
        wall.innerHTML = ''; floor.innerHTML = '';
        const set = shuffle(THINGS).slice(0, n);
        sizeIt();
        slots = shuffle(set).map((t) => {
          const s = el('div', 'sd-slot', `<span>${t[0]}</span>`);
          wall.append(s);
          return { t, s };
        });
        pieces = shuffle(set).map((t, i) => {
          const p = el('div', 'sd-piece', `<span class="vis">${t[0]}</span>`);
          p.style.setProperty('--d', -i * 0.5 + 's');
          floor.append(p);
          App.popIn(p.firstChild, 200 + i * 120);
          const item = { t, p, done: false };
          App.draggable(g, p, {
            onStart: () => { poke(); p.classList.remove('hint'); g.say(t[1]); },
            onDrop: (pt, st) => drop(item, pt, st),
          });
          return item;
        });
        g.progress(0, n);
        g.timeout(() => g.say('ضع كل صورة على ظلها!'), 300);
      }

      function drop(item, pt, st) {
        const s = wall.querySelector('.sd-slot').offsetWidth;
        const mine = slots.find((o) => o.t === item.t);
        const mc = App.center(mine.s.getBoundingClientRect());
        if (App.dist(pt, mc) < s * 0.62) {
          st.snapTo(mc, 1);
          st.lock();
          item.done = true;
          item.p.classList.add('placed');
          mine.s.classList.add('lit');
          Sound.drop();
          g.timeout(() => Sound.sparkle(), 150);
          FX.burst(mc.x, mc.y, { count: 26 });
          placed++;
          g.progress(placed, n);
          if (placed === n) {
            busy = true;
            const prize = L.board(slips, 1, Math.max(2, n));
            g.timeout(() => g.celebrate({ prize, emoji: '🔦', then: round }), 800);
          } else {
            g.say(`${item.t[1]}! ${g.cheer()}`);
          }
          return true;
        }
        const other = slots.find((o) => o.t !== item.t && App.dist(pt, App.center(o.s.getBoundingClientRect())) < s * 0.62);
        if (other) {
          slips++;
          L.bad();
          Sound.oops();
          g.say('ليس هذا الظل. حاول مرة ثانية');
        }
        return false;
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        const it = pieces.find((x) => !x.done);
        if (!it) return;
        it.p.classList.add('hint');
        App.handHint(g, it.p, slots.find((o) => o.t === it.t).s);
        g.say(`أين ظل ${it.t[1]}؟`);
      });

      g.onResize(() => { if (!busy && placed === 0) sizeIt(); });
      round();
    },
  });
})();
