/* 4 — الأشكال: drag each smiling shape into its hole on the wooden board */
(() => {
  const { el, shuffle, Sound, FX } = App;

  App.style(`
.g-shapes .sh-board{position:absolute;left:var(--side);right:var(--side);top:var(--top);height:calc((100% - var(--top) - var(--bot)) * .46);background:linear-gradient(#e9b57f,#cf8f55);border-radius:4vmin;box-shadow:inset 0 1vmin 0 rgba(255,255,255,.3),inset 0 -1vmin 0 rgba(0,0,0,.1),0 1.4vmin 0 #a86a35,0 2.4vmin 4vmin rgba(42,34,87,.2);display:flex;align-items:center;justify-content:space-evenly}
.g-shapes .sh-tray{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - var(--bot)) * .46);display:flex;align-items:center;justify-content:space-evenly}
.g-shapes .sh-hole,.g-shapes .sh-piece{width:var(--s);height:var(--s);flex:none}
.g-shapes svg{width:100%;height:100%;display:block;overflow:visible}
.g-shapes .sh-piece{position:relative;touch-action:none;cursor:grab}
.g-shapes .sh-piece .vis{width:100%;height:100%;filter:drop-shadow(0 1vmin 0 rgba(42,34,87,.2));animation:sh-idle 2.6s ease-in-out infinite;animation-delay:var(--d)}
.g-shapes .sh-piece.dragging .vis,.g-shapes .sh-piece.placed .vis{animation:none}
.g-shapes .sh-piece.hint .vis{animation:pulse .8s ease-in-out infinite}
.g-shapes .sh-hole.filled svg{filter:drop-shadow(0 0 2vmin #fff7b0)}
@keyframes sh-idle{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg) translateY(-1vmin)}}
`);

  function starPath(cx = 50, cy = 53, R = 47, r = 21) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  const SHAPES = [
    { n: 'دائرة', c: '#ff4d5e', d: 'M50 6 A44 44 0 1 1 49.9 6 Z', f: [50, 50, 1] },
    { n: 'مربع', c: '#3b8cff', d: 'M18 8 H82 Q92 8 92 18 V82 Q92 92 82 92 H18 Q8 92 8 82 V18 Q8 8 18 8 Z', f: [50, 50, 1] },
    { n: 'مثلث', c: '#2fbf55', d: 'M50 6 Q54 6 56 10 L94 84 Q96 91 89 91 H11 Q4 91 6 84 L44 10 Q46 6 50 6 Z', f: [50, 64, 0.85] },
    { n: 'نجمة', c: '#ffbf1a', d: starPath(), f: [50, 56, 0.7] },
    { n: 'قلب', c: '#ff5fb1', d: 'M50 90 C22 70 5 52 5 31 C5 16 17 6 30 6 C39 6 46 11 50 19 C54 11 61 6 70 6 C83 6 95 16 95 31 C95 52 78 70 50 90 Z', f: [50, 42, 1] },
    { n: 'هلال', c: '#a66bff', d: 'M53.72 6.16 A44 44 0 1 0 91.04 65.86 A36 36 0 1 1 53.72 6.16 Z', f: [25, 56, 0.62] },
    { n: 'معيّن', c: '#ff9a2e', d: 'M50 4 Q53 4 55 7 L92 47 Q95 50 92 53 L55 93 Q53 96 50 96 Q47 96 45 93 L8 53 Q5 50 8 47 L45 7 Q47 4 50 4 Z', f: [50, 50, 0.9] },
  ];
  const face = ([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="-9" cy="-4" rx="4" ry="5.5" fill="#2a2257"/><ellipse cx="9" cy="-4" rx="4" ry="5.5" fill="#2a2257"/><circle cx="-7.6" cy="-6" r="1.6" fill="#fff"/><circle cx="10.4" cy="-6" r="1.6" fill="#fff"/><path d="M-7 5 Q0 12 7 5" stroke="#2a2257" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-16" cy="4" rx="4.2" ry="2.6" fill="#fff" opacity=".35"/><ellipse cx="16" cy="4" rx="4.2" ry="2.6" fill="#fff" opacity=".35"/></g>`;
  const pieceSVG = (sh) => `<svg viewBox="0 0 100 100"><path d="${sh.d}" fill="${sh.c}" stroke="rgba(0,0,0,.12)" stroke-width="2"/><ellipse cx="${sh.f[0] - 12}" cy="${sh.f[1] - 18 * sh.f[2]}" rx="${9 * sh.f[2]}" ry="${5 * sh.f[2]}" fill="#fff" opacity=".35"/>${face(sh.f)}</svg>`;
  const holeSVG = (sh) => `<svg viewBox="0 0 100 100"><path d="${sh.d}" fill="rgba(80,40,10,.32)" stroke="rgba(255,255,255,.75)" stroke-width="2.5" stroke-dasharray="7 5" stroke-linejoin="round"/></svg>`;

  App.register({
    id: 'shapes',
    name: 'الأشكال',
    emoji: '🔷',
    colors: ['#7ee07a', '#3cbf4a', '#238a30'],
    bg: 'linear-gradient(180deg,#fff1d6 0%,#ffe2b8 100%)',
    cat: 'logic',
    start(g) {
      const L = App.Learn.start(g, { set: 'shape', key: (s) => s.n, board: true });
      let slips = 0, placed = 0, n = 2, busy = false, pieces = [], holes = [];
      const board = el('div', 'sh-board');
      const tray = el('div', 'sh-tray');
      g.root.append(board, tray);

      function sizeIt() {
        const bw = board.clientWidth, bh = board.clientHeight;
        const s = Math.max(60, Math.min((bw / n) * 0.7, bh * 0.8, 220));
        g.root.style.setProperty('--s', s + 'px');
        return s;
      }

      function round() {
        busy = false; placed = 0; slips = 0;
        n = Math.min(5, 2 + Math.floor(L.step / 2));
        L.ask();
        board.innerHTML = ''; tray.innerHTML = '';
        const set = L.some(SHAPES, n);
        sizeIt();
        holes = shuffle(set).map((sh) => {
          const h = el('div', 'sh-hole', holeSVG(sh));
          board.append(h);
          return { sh, h };
        });
        pieces = shuffle(set).map((sh, i) => {
          const p = el('div', 'sh-piece', `<div class="vis">${pieceSVG(sh)}</div>`);
          p.style.setProperty('--d', -i * 0.4 + 's');
          tray.append(p);
          App.popIn(p.firstChild, 200 + i * 120);
          const item = { sh, p, done: false };
          App.draggable(g, p, {
            onStart: () => { poke(); p.classList.remove('hint'); g.say(sh.n); },
            onDrop: (pt, st) => drop(item, pt, st),
          });
          return item;
        });
        g.progress(0, n);
        g.timeout(() => g.say('ضع كل شكل في مكانه!'), 300);
      }

      function drop(item, pt, st) {
        const s = board.querySelector('.sh-hole').offsetWidth;
        const mine = holes.find((o) => o.sh === item.sh);
        const mc = App.center(mine.h.getBoundingClientRect());
        if (App.dist(pt, mc) < s * 0.62) {
          st.snapTo(mc, 1);
          st.lock();
          item.done = true;
          L.good(item.sh);
          item.p.classList.add('placed');
          mine.h.classList.add('filled');
          Sound.drop();
          g.timeout(() => Sound.good(), 120);
          FX.burst(mc.x, mc.y, { colors: [item.sh.c, '#ffffff', '#ffd23f'], count: 26 });
          placed++;
          g.progress(placed, n);
          if (placed === n) {
            busy = true;
            const prize = L.board(slips, 1, Math.max(2, n));
            g.timeout(() => g.celebrate({ prize, emoji: '🧩', then: round }), 700);
          } else {
            g.say(`${item.sh.n}! ${g.cheer()}`);
          }
          return true;
        }
        const other = holes.find((o) => o.sh !== item.sh && App.dist(pt, App.center(o.h.getBoundingClientRect())) < s * 0.62);
        if (other) {
          slips++;
          L.bad(other.sh, item.sh);
          Sound.oops();
          g.say(`هذا مكان ${other.sh.n}. حاول مرة ثانية`);
        }
        return false;
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        const it = pieces.find((x) => !x.done);
        if (!it) return;
        it.p.classList.add('hint');
        App.handHint(g, it.p, holes.find((o) => o.sh === it.sh).h);
        g.say(`أين مكان ${it.sh.n}؟`);
      });

      g.onResize(() => { if (!busy && placed === 0) sizeIt(); });
      round();
    },
  });
})();
