/* 31 — طابق الحروف: drag each wooden letter block onto the carved slot of the same letter */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-lettermatch .lm-board{position:absolute;left:var(--side);right:var(--side);top:calc(var(--top) + clamp(56px,11vmin,96px));height:calc((100% - var(--top) - clamp(56px,11vmin,96px) - var(--bot)) * .5);border-radius:4vmin;background:repeating-linear-gradient(92deg,rgba(255,255,255,.07) 0 7px,rgba(0,0,0,.035) 7px 15px),linear-gradient(#e9b57f,#cf8f55);box-shadow:inset 0 1vmin 0 rgba(255,255,255,.3),inset 0 -1vmin 0 rgba(0,0,0,.1),0 1.4vmin 0 #a86a35,0 2.4vmin 4vmin rgba(42,34,87,.2);display:flex;align-items:center;justify-content:center}
.g-lettermatch .lm-tray{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - clamp(56px,11vmin,96px) - var(--bot)) * .44);display:flex;align-items:center;justify-content:center}
.g-lettermatch .lm-slots,.g-lettermatch .lm-blocks{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-lettermatch .lm-slots{width:var(--wb)}
.g-lettermatch .lm-slot{position:relative;flex:none;width:var(--s);height:var(--s);border-radius:22%;background:rgba(110,58,20,.2);box-shadow:inset 0 calc(var(--s)*.05) calc(var(--s)*.09) rgba(70,30,5,.42),0 calc(var(--s)*.015) 0 rgba(255,255,255,.4);display:grid;place-items:center;cursor:pointer;transition:background .3s,box-shadow .3s}
.g-lettermatch .lm-slot .ch{display:block;font-weight:800;line-height:1;font-size:calc(var(--s)*.66);padding-bottom:.08em;color:#8d532a;text-shadow:0 .03em 0 #fff,.03em 0 0 #fff,-.03em 0 0 #fff,0 -.03em 0 #fff,.021em .021em 0 #fff,-.021em .021em 0 #fff,.021em -.021em 0 #fff,-.021em -.021em 0 #fff,0 .07em .04em rgba(70,30,5,.25)}
.g-lettermatch .lm-slot.wig .ch{animation:lettermatch-wig .5s ease-in-out}
.g-lettermatch .lm-slot.filled{background:rgba(255,244,180,.4);box-shadow:0 0 0 calc(var(--s)*.03) #fff7b0,0 0 calc(var(--s)*.3) calc(var(--s)*.05) rgba(255,240,150,.85)}
.g-lettermatch .lm-block{position:relative;flex:none;width:var(--s);height:var(--s);touch-action:none;cursor:grab}
.g-lettermatch .lm-block .v{width:100%;height:100%;animation:lettermatch-idle 2.8s ease-in-out infinite;animation-delay:var(--d,0s)}
.g-lettermatch .lm-block.dragging .v{animation:none}
.g-lettermatch .lm-block.hint .v{animation:pulse .8s ease-in-out infinite}
.g-lettermatch .lm-block.placed .v{animation:lettermatch-yay .7s ease-in-out}
.g-lettermatch .lm-face{width:100%;height:100%;border-radius:22%;background:repeating-linear-gradient(100deg,rgba(150,90,30,0) 0 9%,rgba(150,90,30,.08) 9% 11%,rgba(150,90,30,0) 11% 23%),linear-gradient(160deg,#ffe6b8,#f2b96f);box-shadow:inset 0 calc(var(--s)*.04) 0 rgba(255,255,255,.5),inset 0 calc(var(--s)*-.05) 0 rgba(120,60,15,.18),0 calc(var(--s)*.06) 0 #b9773a,0 calc(var(--s)*.1) calc(var(--s)*.14) rgba(42,34,87,.22);display:grid;place-items:center}
.g-lettermatch .lm-face .ch{display:block;font-weight:800;line-height:1;font-size:calc(var(--s)*.66);padding-bottom:.08em;color:var(--c);text-shadow:0 .04em 0 rgba(255,255,255,.65),0 -.02em 0 rgba(0,0,0,.12)}
@keyframes lettermatch-idle{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-4%)}}
@keyframes lettermatch-yay{0%{transform:scale(1)}35%{transform:scale(1.18) rotate(-6deg)}70%{transform:scale(.96) rotate(4deg)}100%{transform:scale(1)}}
@keyframes lettermatch-wig{25%{transform:rotate(-10deg) scale(1.08)}75%{transform:rotate(10deg) scale(1.08)}}
`);

  // [letter, name, word, emoji] — same table as «الحروف السحرية»
  const AR = [
    ['أ', 'ألف', 'أرنب', '🐰'], ['ب', 'باء', 'بطة', '🦆'], ['ت', 'تاء', 'تفاحة', '🍎'], ['ث', 'ثاء', 'ثعلب', '🦊'],
    ['ج', 'جيم', 'جمل', '🐪'], ['ح', 'حاء', 'حصان', '🐴'], ['خ', 'خاء', 'خروف', '🐑'], ['د', 'دال', 'دب', '🐻'],
    ['ذ', 'ذال', 'ذرة', '🌽'], ['ر', 'راء', 'ريشة', '🪶'], ['ز', 'زاي', 'زرافة', '🦒'], ['س', 'سين', 'سمكة', '🐟'],
    ['ش', 'شين', 'شمس', '☀️'], ['ص', 'صاد', 'صاروخ', '🚀'], ['ض', 'ضاد', 'ضفدع', '🐸'], ['ط', 'طاء', 'طائرة', '✈️'],
    ['ظ', 'ظاء', 'ظرف', '✉️'], ['ع', 'عين', 'عنب', '🍇'], ['غ', 'غين', 'غيمة', '☁️'], ['ف', 'فاء', 'فيل', '🐘'],
    ['ق', 'قاف', 'قطة', '🐱'], ['ك', 'كاف', 'كرة', '⚽'], ['ل', 'لام', 'ليمون', '🍋'], ['م', 'ميم', 'موز', '🍌'],
    ['ن', 'نون', 'نحلة', '🐝'], ['ه', 'هاء', 'هدية', '🎁'], ['و', 'واو', 'وردة', '🌹'], ['ي', 'ياء', 'يد', '✋'],
  ];
  const AR_TRIPLES = [['ب', 'ت', 'ث'], ['ج', 'ح', 'خ']];
  const AR_PAIRS = [['د', 'ذ'], ['ر', 'ز'], ['س', 'ش'], ['ص', 'ض'], ['ط', 'ظ'], ['ع', 'غ'], ['ف', 'ق']];
  const AR_ALIKE = [['ب', 'ت', 'ث', 'ن'], ['ج', 'ح', 'خ'], ['د', 'ذ'], ['ر', 'ز'], ['س', 'ش'], ['ص', 'ض'], ['ط', 'ظ'], ['ع', 'غ'], ['ف', 'ق'], ['أ', 'ل']];
  const al = (L) => 'ال' + L[1];
  const snd = (L) => `${L[0]}َ، ${L[0]}َ،`; // its sound, twice
  const PAINT = ['#e63950', '#2f7de1', '#1f9a45', '#8a4fd8', '#e8730c', '#d6338a'];

  // 2 distinct → 3 distinct → a look-alike pair → ب ت ث / ج ح خ → 4 letters with look-alikes
  function pickSet(r) {
    const { LETTERS, ALIKE, PAIRS, TRIPLES } = App.lang === 'en' ? App.ABC : { LETTERS: AR, ALIKE: AR_ALIKE, PAIRS: AR_PAIRS, TRIPLES: AR_TRIPLES };
    const byChar = (ch) => LETTERS.find((L) => L[0] === ch);
    const alike = (a, b) => { const gr = ALIKE.find((x) => x.includes(a)); return !!gr && gr.includes(b); };
    const n = r < 2 ? 2 : r < 6 ? 3 : 4;
    let chars = [];
    if (r === 4) chars = pick(PAIRS);
    else if (r === 5) chars = pick(TRIPLES);
    else if (r >= 6) {
      if (Math.random() < 0.5) chars = pick(TRIPLES);
      else { const a = pick(PAIRS); chars = [...a, ...pick(PAIRS.filter((p) => p !== a))]; }
    }
    const set = chars.map(byChar);
    for (const L of shuffle(LETTERS)) {
      if (set.length >= n) break;
      if (set.includes(L) || set.some((o) => alike(o[0], L[0]))) continue;
      set.push(L);
    }
    return set.slice(0, n);
  }

  App.register({
    id: 'lettermatch',
    name: 'طابق الحروف',
    emoji: '🧲',
    colors: ['#f0be86', '#d18a4a', '#93582a'],
    bg: 'radial-gradient(circle at 85% 10%,rgba(255,255,255,.65) 0 7%,transparent 24%),linear-gradient(180deg,#e6f6ff 0%,#fff0dc 100%)',
    cat: 'words',
    start(g) {
      const en = App.lang === 'en', ABC = App.ABC.say;
      const M = App.Learn.start(g, { board: true });
      let slips = 0, placed = 0, n = 2, busy = true, slots = [], blocks = [], lastL = null;

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">ضع الحرف في مكانه</span>');
      const board = el('div', 'lm-board');
      const slotsEl = el('div', 'lm-slots');
      board.append(slotsEl);
      const tray = el('div', 'lm-tray');
      const blocksEl = el('div', 'lm-blocks');
      tray.append(blocksEl);
      g.root.append(board, tray, q);

      const intro = () => g.say('ضع كل حرف في مكانه!');

      function sizeIt() {
        const bw = board.clientWidth * 0.94, bh = board.clientHeight * 0.84;
        const tw = tray.clientWidth, th = tray.clientHeight * 0.88;
        if (!bw || !tw) return;
        const gap = Math.max(10, Math.min(bw, bh) * 0.06);
        const fb = App.fitGrid(n, bw, bh, gap, 1), ft = App.fitGrid(n, tw, th, gap, 1);
        const s = Math.max(64, Math.min(fb.w, ft.w, 210));
        g.root.style.setProperty('--s', s + 'px');
        g.root.style.setProperty('--gap', gap + 'px');
        slotsEl.style.setProperty('--wb', fb.cols * s + (fb.cols - 1) * gap + 2 + 'px');
        blocksEl.style.setProperty('--ww', ft.cols * s + (ft.cols - 1) * gap + 2 + 'px');
      }

      function round() {
        busy = false; placed = 0; slips = 0;
        M.ask();
        const set = pickSet(M.step);
        n = set.length;
        slotsEl.innerHTML = '';
        blocksEl.innerHTML = '';
        sizeIt();
        slots = shuffle(set).map((L, i) => {
          const s = el('div', 'lm-slot', `<span class="ch">${L[0]}</span>`);
          slotsEl.append(s);
          App.popIn(s, i * 90);
          const o = { L, el: s, filled: false };
          s.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (!g.alive || o.filled) return;
            poke();
            Sound.tap();
            s.classList.remove('wig');
            void s.offsetWidth;
            s.classList.add('wig');
            g.say(en ? ABC.name(o.L) : `${o.L[1]}، ${snd(o.L)}`);
          });
          return o;
        });
        const paint = shuffle(PAINT);
        blocks = shuffle(set).map((L, i) => {
          const b = el('div', 'lm-block', `<div class="v"><div class="lm-face"><span class="ch">${L[0]}</span></div></div>`);
          b.style.setProperty('--c', paint[i % paint.length]);
          b.style.setProperty('--d', -i * 0.45 + 's');
          blocksEl.append(b);
          App.popIn(b.firstChild, 300 + i * 120);
          const item = { L, b, c: paint[i % paint.length], done: false, miss: 0 };
          App.draggable(g, b, {
            onStart: () => { poke(); b.classList.remove('hint'); g.say(en ? ABC.name(L) : `${L[1]}، ${snd(L)}`); },
            onDrop: (pt, st) => drop(item, pt, st),
          });
          // a placed block still says its name when tapped
          b.addEventListener('pointerdown', () => {
            if (!g.alive || !item.done) return;
            b.classList.remove('placed');
            void b.offsetWidth;
            b.classList.add('placed');
            Sound.tap();
            g.say(en ? ABC.word(L) : `${snd(L)} ${L[2]}`);
          });
          return item;
        });
        g.progress(0, n);
        Sound.whoosh();
        g.timeout(intro, 350);
      }

      function drop(item, pt, st) {
        if (busy) return false;
        const s = item.b.offsetWidth;
        const mine = slots.find((o) => o.L === item.L);
        const mc = App.center(mine.el.getBoundingClientRect());
        if (!mine.filled && App.dist(pt, mc) < s * 0.7) {
          st.snapTo(mc, 1);
          st.lock();
          item.st = st;
          item.done = true;
          mine.filled = true;
          item.b.classList.add('placed');
          mine.el.classList.add('filled');
          Sound.drop();
          g.timeout(() => Sound.good(), 120);
          FX.burst(mc.x, mc.y, { colors: [item.c, '#ffffff', '#ffd23f'], count: 26 });
          placed++;
          lastL = item.L;
          g.progress(placed, n);
          const last = placed === n; // the celebration brings its own praise
          g.say(`${en ? ABC.done(item.L) : `${snd(item.L)} ${item.L[2]}!`} ${last ? '' : g.cheer()}`);
          if (last) {
            busy = true;
            const prize = M.board(slips, 1, Math.max(2, n));
            const L = lastL;
            g.quiet(() => g.celebrate({ prize, emoji: L[3], then: round }), 1300, 3200);
          }
          return true;
        }
        const other = slots.find((o) => o !== mine && App.dist(pt, App.center(o.el.getBoundingClientRect())) < s * 0.62);
        if (other) {
          item.miss++; slips++;
          M.bad();
          Sound.oops();
          other.el.classList.remove('wig');
          void other.el.offsetWidth;
          other.el.classList.add('wig');
          g.say(en ? ABC.wrong(other.L) : `هذا حرف ${al(other.L)}`);
          if (item.miss >= 2) {
            g.timeout(() => {
              if (item.done) return;
              item.b.classList.add('hint');
              App.handHint(g, item.b, mine.el);
            }, 700);
          }
        }
        return false;
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        const it = blocks.find((x) => !x.done);
        if (!it) return;
        it.b.classList.add('hint');
        const sl = slots.find((o) => o.L === it.L);
        App.handHint(g, it.b, sl.el);
        g.say(en ? ABC.place(it.L) : `أين مكان ${al(it.L)}؟`);
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); intro(); });
      g.onResize(() => {
        if (busy) return;
        sizeIt();
        // keep blocks that are already placed sitting in their (moved) slots
        blocks.forEach((it) => {
          if (!it.done || !it.st) return;
          const sl = slots.find((o) => o.L === it.L);
          if (sl) it.st.snapTo(App.center(sl.el.getBoundingClientRect()), 1, 0);
        });
      });
      round();
    },
  });
})();
