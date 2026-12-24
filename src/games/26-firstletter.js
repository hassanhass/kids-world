/* 26 — بأي حرف تبدأ؟ : see a picture, hear its word, pick the letter it starts with; the letter flies next to the word */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-firstletter .fs-area{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;flex-direction:column;align-items:center;justify-content:space-evenly}
.g-firstletter .fs-card{position:relative;flex:none;width:var(--cw);height:var(--ch);border-radius:calc(var(--ch)*.12);background:#fff;box-shadow:0 1.2vmin 0 #f1d9c6,0 2.6vmin 5vmin rgba(42,34,87,.16);display:flex;flex-direction:column;align-items:center;justify-content:center;cursor:pointer;touch-action:none}
.g-firstletter .fs-card::before{content:"";position:absolute;inset:calc(var(--ch)*.035);border-radius:calc(var(--ch)*.09);border:calc(var(--ch)*.012) dashed #ffd9b8;pointer-events:none}
.g-firstletter .fs-pic{flex:none;height:calc(var(--ch)*.6);display:flex;align-items:center;justify-content:center;font-size:calc(var(--ch)*.46);line-height:1}
.g-firstletter .fs-pic .e{display:block;transform-origin:50% 85%;filter:drop-shadow(0 .05em 0 rgba(42,34,87,.12));animation:firstletter-bob 2.8s ease-in-out infinite}
.g-firstletter .fs-pic .e.yay{animation:firstletter-yay .9s ease-in-out 2}
.g-firstletter .fs-pic .e.wig{animation:firstletter-wig .6s ease-in-out}
.g-firstletter .fs-row{flex:none;height:calc(var(--ch)*.26);display:flex;align-items:center;justify-content:center;gap:calc(var(--ch)*.06)}
.g-firstletter .fs-badge{flex:none;width:calc(var(--ch)*.22);height:calc(var(--ch)*.22);border-radius:24%;display:grid;place-items:center;font-weight:800;line-height:1;font-size:calc(var(--ch)*.15);color:#2a2257;border:calc(var(--ch)*.01) dashed #c9b6ef;background:#f7f2ff}
.g-firstletter .fs-badge.full{border:0;background:linear-gradient(160deg,rgba(255,255,255,.55),rgba(255,255,255,0) 55%),var(--c);box-shadow:0 calc(var(--ch)*.018) 0 var(--k);text-shadow:0 .05em 0 rgba(255,255,255,.7)}
.g-firstletter .fs-word{font-weight:800;line-height:1.2;font-size:calc(var(--ch)*.15);color:#2a2257;opacity:0;transform:scale(.5);transition:opacity .4s .25s,transform .5s .25s cubic-bezier(.34,1.56,.64,1)}
.g-firstletter .fs-word:empty{display:none}
.g-firstletter .fs-row.show .fs-word{opacity:1;transform:none}
.g-firstletter .fs-tiles{flex:none;display:flex;align-items:center;justify-content:center;gap:var(--tg)}
.g-firstletter .fs-tile{position:relative;flex:none;width:var(--ts);height:var(--ts);border-radius:24%;background:linear-gradient(160deg,rgba(255,255,255,.6),rgba(255,255,255,0) 55%),var(--c);box-shadow:0 calc(var(--ts)*.07) 0 var(--k),0 calc(var(--ts)*.12) calc(var(--ts)*.2) rgba(42,34,87,.2);display:grid;place-items:center;font-weight:800;font-size:calc(var(--ts)*.6);line-height:1;color:#2a2257;text-shadow:0 .05em 0 rgba(255,255,255,.7);transition:opacity .35s,transform .35s;touch-action:none}
.g-firstletter .fs-tile span{display:block;padding-bottom:.08em}
.g-firstletter .fs-tile:active{transform:translateY(calc(var(--ts)*.04)) scale(.97)}
.g-firstletter .fs-tile.fade{opacity:.25;transform:scale(.85)}
.g-firstletter .fs-tile.gone{visibility:hidden}
@keyframes firstletter-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-5%) rotate(3deg)}}
@keyframes firstletter-yay{0%,100%{transform:translateY(0) rotate(0) scale(1)}25%{transform:translateY(-12%) rotate(-12deg) scale(1.12)}50%{transform:translateY(0) scale(1.04)}75%{transform:translateY(-12%) rotate(12deg) scale(1.12)}}
@keyframes firstletter-wig{25%{transform:rotate(-10deg) scale(1.08)}75%{transform:rotate(10deg) scale(1.08)}}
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
  // more everyday words, so the game does not repeat too soon: [letter, word, emoji]
  const AR_EXTRA = [
    ['أ', 'أسد', '🦁'], ['أ', 'أناناس', '🍍'],
    ['ب', 'بيت', '🏠'], ['ب', 'بقرة', '🐄'], ['ب', 'باب', '🚪'], ['ب', 'بيضة', '🥚'], ['ب', 'برتقالة', '🍊'],
    ['ت', 'تمساح', '🐊'], ['ت', 'تاج', '👑'],
    ['ث', 'ثوم', '🧄'],
    ['ج', 'جزر', '🥕'], ['ج', 'جبنة', '🧀'], ['ج', 'جرس', '🔔'],
    ['ح', 'حوت', '🐋'], ['ح', 'حليب', '🥛'], ['ح', 'حذاء', '👟'], ['ح', 'حلزون', '🐌'],
    ['خ', 'خيار', '🥒'], ['خ', 'خبز', '🍞'], ['خ', 'خيمة', '⛺'],
    ['د', 'دجاجة', '🐔'], ['د', 'دلفين', '🐬'], ['د', 'دراجة', '🚲'],
    ['ز', 'زهرة', '🌸'], ['ز', 'زيتون', '🫒'],
    ['س', 'سيارة', '🚗'], ['س', 'سلحفاة', '🐢'], ['س', 'ساعة', '⏰'],
    ['ش', 'شجرة', '🌳'], ['ش', 'شمعة', '🕯️'],
    ['ص', 'صندوق', '📦'],
    ['ط', 'طاووس', '🦚'], ['ط', 'طبل', '🥁'], ['ط', 'طماطم', '🍅'],
    ['ع', 'عصفور', '🐦'], ['ع', 'عسل', '🍯'],
    ['ف', 'فراشة', '🦋'], ['ف', 'فراولة', '🍓'], ['ف', 'فأر', '🐭'],
    ['ق', 'قمر', '🌙'], ['ق', 'قرد', '🐵'], ['ق', 'قلم', '✏️'], ['ق', 'قارب', '⛵'],
    ['ك', 'كلب', '🐶'], ['ك', 'كعكة', '🎂'], ['ك', 'كتاب', '📖'],
    ['م', 'مفتاح', '🔑'], ['م', 'مظلة', '☂️'], ['م', 'ملعقة', '🥄'],
    ['ن', 'نمر', '🐯'], ['ن', 'نجمة', '⭐'], ['ن', 'نملة', '🐜'],
    ['ه', 'هاتف', '📱'],
    ['و', 'ولد', '👦'],
  ];
  const AR_ALIKE = [['ب', 'ت', 'ث', 'ن'], ['ج', 'ح', 'خ'], ['د', 'ذ'], ['ر', 'ز'], ['س', 'ش'], ['ص', 'ض'], ['ط', 'ظ'], ['ع', 'غ'], ['ف', 'ق'], ['أ', 'ل']];
  const al = (L) => 'ال' + L[1];
  const snd = (L) => `${L[0]}َ، ${L[0]}َ،`; // its sound, twice

  // colour the first letter but keep the Arabic letters joined (ZWJ on both sides of the split)
  const NOLEFT = 'اأإآدذرزوؤةى';
  const wordHTML = (w, color) => {
    const j = NOLEFT.includes(w[0]) ? '' : '‍';
    return `<span style="color:${color}">${w[0]}${j}</span>${j}${w.slice(1)}`;
  };

  const TILES = [
    { c: '#ff9ab8', k: '#d9577f' }, { c: '#86d6ff', k: '#3a9fd6' }, { c: '#ffd166', k: '#d9a21b' },
    { c: '#98e58f', k: '#45ad4c' }, { c: '#c8adff', k: '#8a63e0' }, { c: '#ffb380', k: '#dd7a3a' },
  ];

  App.register({
    id: 'firstletter',
    name: 'بأي حرف تبدأ؟',
    emoji: '📝',
    colors: ['#ffd27a', '#ffa62b', '#c97a0a'],
    bg: 'radial-gradient(rgba(255,255,255,.75) 1.5px,transparent 2px) 0 0/28px 28px,linear-gradient(160deg,#fff1d2 0%,#ffe1ec 100%)',
    cat: 'words',
    start(g) {
      const en = App.lang === 'en', ABC = App.ABC.say;
      const LETTERS = en ? App.ABC.LETTERS : AR, ALIKE = en ? App.ABC.ALIKE : AR_ALIKE;
      const WORDS = LETTERS.map((L) => ({ L, w: L[2], e: L[3] }))
        .concat((en ? App.ABC.EXTRA : AR_EXTRA).map(([ch, w, e]) => ({ L: LETTERS.find((L) => L[0] === ch), w, e })));
      const alike = (a, b) => { const gr = ALIKE.find((x) => x.includes(a)); return !!gr && gr.includes(b); };
      const SET = 5;
      let round = 0, streak = 0, wrong = 0, busy = true, cur = null, tiles = [], askT = null;
      const recent = [];

      const q = el('button', 'q-bubble', `<span class="spk">🔊</span><span class="t">${en ? 'What letter does it start with?' : 'بأيّ حرف تبدأ؟'}</span>`);
      const area = el('div', 'fs-area');
      const card = el('div', 'fs-card', '<div class="fs-pic"><span class="e"></span></div><div class="fs-row"><div class="fs-badge"></div><div class="fs-word"></div></div>');
      const tray = el('div', 'fs-tiles');
      area.append(card, tray);
      g.root.append(area, q);
      const picE = card.querySelector('.e');
      const row = card.querySelector('.fs-row');
      const badge = card.querySelector('.fs-badge');
      const word = card.querySelector('.fs-word');

      const ask = () => { if (cur) g.say(en ? ABC.first(cur.w) : `${cur.w}، ${cur.w}! بأيّ حرف تبدأ؟`); };

      function layout() {
        const W = area.clientWidth, H = area.clientHeight;
        if (!W || !H) return;
        const ch = Math.max(150, Math.min(H * 0.54, (W * 0.95) / 1.15, 380));
        const cw = Math.min(W * 0.96, ch * 1.3);
        const n = tiles.length || 3;
        const tg = Math.min(W, H) * 0.05;
        const ts = Math.max(70, Math.min(H * 0.34, ((W - (n - 1) * tg) / n) * 0.92, 200));
        area.style.setProperty('--ch', ch + 'px');
        area.style.setProperty('--cw', cw + 'px');
        area.style.setProperty('--ts', ts + 'px');
        area.style.setProperty('--tg', tg + 'px');
      }
      g.onResize(layout);

      function next() {
        busy = false; wrong = 0;
        const n = round < 4 ? 2 : 3;
        let pool = WORDS.filter((w) => !recent.includes(w.L[0]) && w !== cur);
        if (!pool.length) pool = WORDS.filter((w) => w !== cur);
        cur = pick(pool);
        recent.push(cur.L[0]);
        if (recent.length > 6) recent.shift();
        const set = [cur.L];
        for (const L of shuffle(LETTERS)) {
          if (set.length >= n) break;
          if (set.includes(L) || set.some((o) => alike(o[0], L[0]))) continue;
          set.push(L);
        }
        // picture + empty letter slot
        picE.textContent = cur.e;
        picE.className = 'e';
        App.popIn(picE, 0);
        row.classList.remove('show');
        badge.className = 'fs-badge';
        badge.textContent = '';
        word.innerHTML = '';
        // letter tiles
        const cols = shuffle(TILES);
        tray.innerHTML = '';
        tiles = shuffle(set).map((L, i) => {
          const c = cols[i];
          const b = el('button', 'fs-tile', `<span>${L[0]}</span>`);
          b.style.setProperty('--c', c.c);
          b.style.setProperty('--k', c.k);
          b.setAttribute('aria-label', (en ? 'Letter ' : 'حرف ') + L[1]);
          tray.append(b);
          App.popIn(b, 250 + i * 120);
          const t = { L, b, c };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(t); });
          return t;
        });
        layout();
        Sound.flip();
        g.timeout(ask, 450);
      }

      function fly(from, to) {
        const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
        const dx = a.left + a.width / 2 - (b.left + b.width / 2);
        const dy = a.top + a.height / 2 - (b.top + b.height / 2);
        const k = a.width / Math.max(1, b.width);
        try {
          to.animate(
            [
              { transform: `translate(${dx}px,${dy}px) scale(${k})` },
              { transform: 'translate(0,0) scale(1.2)', offset: 0.78 },
              { transform: 'none' },
            ],
            { duration: 720, easing: 'cubic-bezier(.3,.9,.4,1)' }
          );
        } catch (e) {}
      }

      function choose(t) {
        if (busy) return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        if (t.L === cur.L) {
          busy = true; round++; streak++;
          const p = App.center(t.b.getBoundingClientRect());
          Sound.good();
          FX.burst(p.x, p.y, { colors: [t.c.c, t.c.k, '#ffffff', '#ffd23f'], count: 26 });
          tiles.forEach((o) => { if (o !== t) o.b.classList.add('fade'); });
          // the letter flies up beside the word
          badge.textContent = cur.L[0];
          badge.style.setProperty('--c', t.c.c);
          badge.style.setProperty('--k', t.c.k);
          badge.classList.add('full');
          word.innerHTML = en ? `<span style="color:${t.c.k}">${cur.L[0]}</span>${cur.w.slice(1)}` : wordHTML(cur.w, t.c.k);
          void word.offsetWidth; // let the hidden word render once so it can fade/scale in
          row.classList.add('show');
          fly(t.b, badge);
          t.b.classList.remove('pulse');
          t.b.classList.add('gone');
          g.timeout(() => {
            const bp = App.center(badge.getBoundingClientRect());
            Sound.sparkle();
            FX.burst(bp.x, bp.y, { colors: [t.c.c, '#ffffff', '#ffd23f'], count: 18, speed: 380 });
            picE.className = 'e yay';
            const pp = App.center(picE.getBoundingClientRect());
            FX.floatUp(pp.x, pp.y, ['✨', '⭐', '💖'], 3);
          }, 650);
          g.say(en ? ABC.starts(cur.w, cur.L) : `${cur.w} تبدأ بحرف ${al(cur.L)}! ${snd(cur.L)} ${cur.w}`);
          g.progress(streak, SET);
          const W0 = cur;
          g.quiet(() => {
            if (streak >= SET) {
              streak = 0;
              g.celebrate({ emoji: W0.e, then: () => { g.progress(0, SET); next(); } });
            } else {
              next();
            }
          }, 3000, 5600);
        } else {
          wrong++;
          App.anim(t.b, 'shake', 550);
          Sound.oops();
          g.say(en ? ABC.wrong(t.L) : `هذا حرف ${al(t.L)}`);
          askT = g.timeout(() => { askT = null; g.say(en ? ABC.first(cur.w) : `${cur.w}، بأيّ حرف تبدأ؟`); }, 1900);
          if (wrong >= 2) {
            const r = tiles.find((o) => o.L === cur.L);
            if (r) r.b.classList.add('pulse');
          }
        }
      }

      // tap the picture: hear the word again, slowly
      card.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive || !cur) return;
        poke();
        Sound.tone({ freq: rand(380, 460), type: 'triangle', dur: 0.22, vol: 0.18, slide: 760 });
        if (!busy) {
          picE.className = 'e';
          void picE.offsetWidth;
          picE.className = 'e wig';
          g.say(en ? ABC.pic(cur.w) : cur.w, { rate: 0.7 });
        }
      });

      const poke = g.idle(9000, () => {
        if (busy) return;
        ask();
        if (wrong >= 1) {
          const r = tiles.find((o) => o.L === cur.L);
          if (r) r.b.classList.add('pulse');
        }
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (!busy) ask(); });
      g.progress(0, SET);
      next();
    },
  });
})();
