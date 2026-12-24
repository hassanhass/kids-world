/* 27 — بطاقات الكلمات: pick a theme, flip through big picture cards (swipe or arrows), then a tiny «أين…؟» quiz */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-words .wd-menu,.g-words .wd-deck,.g-words .wd-quiz{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-words .wd-menu,.g-words .wd-quiz{display:flex;align-items:center;justify-content:center}
.g-words .wd-mgrid{display:grid;gap:var(--gap);grid-template-columns:repeat(var(--cols),var(--s))}
.g-words .wd-theme{position:relative;width:var(--s);height:var(--s);border-radius:18%;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 calc(var(--s)*.05) 0 var(--c3),0 calc(var(--s)*.09) calc(var(--s)*.14) rgba(42,34,87,.22);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5%;transition:transform .12s,box-shadow .12s}
.g-words .wd-theme::before{content:"";position:absolute;left:9%;right:9%;top:5%;height:30%;border-radius:999px;background:linear-gradient(rgba(255,255,255,.32),rgba(255,255,255,0));pointer-events:none}
.g-words .wd-theme:active{transform:translateY(calc(var(--s)*.04)) scale(.97);box-shadow:0 calc(var(--s)*.01) 0 var(--c3),0 calc(var(--s)*.05) calc(var(--s)*.1) rgba(42,34,87,.2)}
.g-words .wd-theme .emo{display:block;font-size:calc(var(--s)*.44);line-height:1;filter:drop-shadow(0 calc(var(--s)*.025) 0 rgba(0,0,0,.16));animation:words-bob 3.2s ease-in-out infinite;animation-delay:calc(var(--i) * -.45s)}
.g-words .wd-theme .lbl{position:relative;background:rgba(255,255,255,.94);color:#2a2257;font-weight:800;font-size:calc(var(--s)*.12);padding:.08em .7em;border-radius:999px;white-space:nowrap}
.g-words .wd-theme .star{position:absolute;top:5%;left:6%;font-size:calc(var(--s)*.17);line-height:1;filter:drop-shadow(0 .05em 0 rgba(0,0,0,.2))}
.g-words .wd-back{position:absolute;z-index:6;top:var(--top);left:var(--side);width:clamp(48px,9vmin,76px);aspect-ratio:1;border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 .8vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.15)}
.g-words .wd-back:active{transform:scale(.92)}
.g-words .wd-back svg{width:52%;height:52%}
.g-words .wd-stack{position:absolute;top:0;bottom:0;left:calc(var(--nav) + var(--ngap));right:calc(var(--nav) + var(--ngap));touch-action:none}
.g-words .wd-deck.pt .wd-stack{left:0;right:0;bottom:calc(var(--nav) + var(--ngap))}
.g-words .wd-card,.g-words .wd-ghost{position:absolute;left:50%;top:50%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);border-radius:calc(var(--ch)*.08)}
.g-words .wd-ghost{background:var(--tl);box-shadow:0 calc(var(--ch)*.02) 0 rgba(42,34,87,.1)}
.g-words .wd-ghost.g1{transform:rotate(-6deg) translate(-3%,1%)}
.g-words .wd-ghost.g2{transform:rotate(5deg) translate(3%,2%);background:var(--tc);opacity:.55}
.g-words .wd-card{background:#fff;overflow:hidden;display:flex;flex-direction:column;align-items:center;box-shadow:0 calc(var(--ch)*.022) 0 var(--td),0 calc(var(--ch)*.05) calc(var(--ch)*.09) rgba(42,34,87,.22);cursor:pointer}
.g-words .wd-band{flex:none;width:100%;height:calc(var(--ch)*.06);background:repeating-linear-gradient(-45deg,var(--tc) 0 14px,var(--tl) 14px 28px)}
.g-words .wd-pic{flex:1;width:100%;min-height:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--ch)*.42);line-height:1;background:radial-gradient(circle at 50% 50%,var(--tl) 0 36%,rgba(255,255,255,0) 37%)}
.g-words .wd-pic .e{display:block;transform-origin:50% 85%;filter:drop-shadow(0 .05em 0 rgba(42,34,87,.14));animation:words-bob 3s ease-in-out infinite}
.g-words .wd-pic .e.dance{animation:words-dance 1s ease-in-out}
.g-words .wd-word{flex:none;height:calc(var(--ch)*.24);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:calc(var(--ch)*.12);color:var(--td);white-space:nowrap}
.g-words .wd-nav{position:absolute;z-index:5;top:50%;width:var(--nav);height:var(--nav);margin-top:calc(var(--nav) / -2);border-radius:50%;background:#fff;box-shadow:0 .8vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.15);display:grid;place-items:center}
.g-words .wd-nav:active{transform:scale(.92)}
.g-words .wd-nav svg{width:48%;height:48%;fill:none;stroke:var(--td);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.g-words .wd-nav.prev{inset-inline-start:0}
.g-words .wd-nav.next{inset-inline-end:0}
[dir=ltr] .g-words .wd-nav svg{transform:scaleX(-1)}
.g-words .wd-deck.pt .wd-nav{top:auto;bottom:0;margin-top:0}
.g-words .wd-deck.pt .wd-nav.prev{inset-inline-start:14%}
.g-words .wd-deck.pt .wd-nav.next{inset-inline-end:14%}
.g-words .wd-qwrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-words .wd-choice{width:var(--cs);aspect-ratio:1;border-radius:22%;background:#fff;box-shadow:0 1.2vmin 0 var(--tl),0 2.5vmin 4vmin rgba(42,34,87,.18);display:grid;place-items:center;font-size:calc(var(--cs)*.6);line-height:1;transition:opacity .35s,transform .35s}
.g-words .wd-choice span{display:block;transform-origin:50% 85%}
.g-words .wd-choice.right{box-shadow:0 0 0 1.2vmin #ffd23f,0 1.2vmin 0 1.2vmin #e0a800,0 2.5vmin 5vmin rgba(42,34,87,.25)}
.g-words .wd-choice.right span{animation:words-dance .9s ease-in-out 2}
.g-words .wd-choice.fade{opacity:.25;transform:scale(.86)}
@keyframes words-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4%) rotate(3deg)}}
@keyframes words-dance{0%,100%{transform:translateY(0) rotate(0) scale(1)}20%{transform:translateY(-14%) rotate(-14deg) scale(1.15)}40%{transform:translateY(0) rotate(0) scale(1.05,.95)}60%{transform:translateY(-14%) rotate(14deg) scale(1.15)}80%{transform:translateY(0) scale(1.05,.95)}}
`);

  // [emoji, word, feminine?, definite form (only when not simply «ال» + word)]
  const RAW = [
    { n: 'الفواكه', e: '🍓', c: ['#ffc2c2', '#ff6b6b', '#c23b3b'], items: [
      ['🍎', 'تفاحة'], ['🍌', 'موز'], ['🍇', 'عنب'], ['🍓', 'فراولة'], ['🍉', 'بطيخ'], ['🍊', 'برتقال'],
      ['🍍', 'أناناس'], ['🍒', 'كرز'], ['🍑', 'خوخ'], ['🍋', 'ليمون'], ['🍐', 'إجاص'], ['🥝', 'كيوي'],
    ] },
    { n: 'الخضار', e: '🥕', c: ['#c4f2b0', '#5cc64a', '#348c28'], items: [
      ['🥕', 'جزر'], ['🍅', 'طماطم', 1], ['🥒', 'خيار'], ['🌽', 'ذرة'], ['🥔', 'بطاطا', 1], ['🥦', 'بروكلي'],
      ['🍆', 'باذنجان'], ['🫑', 'فلفل'], ['🧅', 'بصل'], ['🧄', 'ثوم'], ['🥬', 'خس'],
    ] },
    { n: 'المركبات', e: '🚗', c: ['#b8e0ff', '#4a9dff', '#2461c2'], items: [
      ['🚗', 'سيارة'], ['🚌', 'حافلة'], ['🚚', 'شاحنة'], ['🚲', 'دراجة'], ['🚂', 'قطار'], ['✈️', 'طائرة'],
      ['🚢', 'سفينة'], ['⛵', 'قارب'], ['🚁', 'مروحية'], ['🚜', 'جرار'], ['🚒', 'سيارة إطفاء', 1, 'سيارة الإطفاء'],
      ['🚑', 'سيارة إسعاف', 1, 'سيارة الإسعاف'], ['🚀', 'صاروخ'],
    ] },
    { n: 'الملابس', e: '👕', c: ['#e8d0ff', '#b07aff', '#7744cc'], items: [
      ['👕', 'قميص'], ['👖', 'بنطال'], ['👗', 'فستان'], ['👟', 'حذاء'], ['🧢', 'قبعة'], ['🧦', 'جوارب', 1],
      ['🧤', 'قفازات', 1], ['🧣', 'وشاح'], ['🧥', 'معطف'], ['👓', 'نظارة'], ['🎒', 'حقيبة'],
    ] },
    { n: 'في البيت', e: '🏠', c: ['#ffdcb5', '#ff9f4a', '#c9661a'], items: [
      ['🪑', 'كرسي'], ['🛏️', 'سرير'], ['🚪', 'باب'], ['🪟', 'نافذة'], ['⏰', 'ساعة'], ['💡', 'مصباح'],
      ['🔑', 'مفتاح'], ['📺', 'تلفاز'], ['☎️', 'هاتف'], ['🛋️', 'كنبة'], ['🪞', 'مرآة'], ['🧹', 'مكنسة'], ['🧼', 'صابون'],
    ] },
    { n: 'الطعام', e: '🍞', c: ['#fff1a8', '#ffcc33', '#c29200'], items: [
      ['🍞', 'خبز'], ['🧀', 'جبن'], ['🥚', 'بيضة'], ['🥛', 'حليب'], ['🍚', 'أرز'], ['🍯', 'عسل'], ['🍕', 'بيتزا', 1],
      ['🎂', 'كعكة'], ['🍪', 'بسكويت'], ['🍦', 'آيس كريم'], ['🍝', 'معكرونة'], ['🧃', 'عصير'], ['🥗', 'سلطة'], ['🍲', 'حساء'],
    ] },
  ];
  const THEMES = RAW.map((t) => ({
    n: t.n, e: t.e, c: t.c,
    items: t.items.map(([e, n, f, d]) => ({ e, n, f: !!f || /ة$/.test(n), d: d || 'ال' + n })),
  }));
  const dem = (it) => (it.f ? 'هذه' : 'هذا');

  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const GRID = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="2.5" width="8.5" height="8.5" rx="2.6" fill="#ff6b6b"/><rect x="13" y="2.5" width="8.5" height="8.5" rx="2.6" fill="#ffc933"/><rect x="2.5" y="13" width="8.5" height="8.5" rx="2.6" fill="#4a9dff"/><rect x="13" y="13" width="8.5" height="8.5" rx="2.6" fill="#3fcf6a"/></svg>';

  App.register({
    id: 'words',
    name: 'بطاقات الكلمات',
    emoji: '📚',
    colors: ['#7ee6c4', '#22b38a', '#13805f'],
    bg: 'radial-gradient(circle at 15% 20%,rgba(255,255,255,.6) 0 8%,transparent 22%),linear-gradient(160deg,#e4fff4 0%,#dcefff 100%)',
    cat: 'words',
    start(g) {
      const DECK = 6, QUIZ = 3;
      const side = App.lang === 'en' ? -1 : 1; // cards travel with the reading direction
      let mode = 'menu', theme = null, deck = [], idx = 0, card = null, tok = 0, busy = false, lock = false;
      const M = App.Learn.start(g, { set: 'pic', key: (it) => it.e, name: (it) => it.d });
      let qn = 0, target = null, asked = [], choices = [], askT = null, drag = null, tiles = [];
      const done = new Set(App.store.get('words_done', []));

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const back = el('button', 'wd-back', GRID);
      back.setAttribute('aria-label', 'المجموعات');
      const menu = el('div', 'wd-menu');
      const mgrid = el('div', 'wd-mgrid');
      menu.append(mgrid);
      const deckEl = el('div', 'wd-deck');
      const stack = el('div', 'wd-stack', '<div class="wd-ghost g1"></div><div class="wd-ghost g2"></div>');
      const prevB = el('button', 'wd-nav prev', CHEV('M9 5l7 7-7 7'));
      const nextB = el('button', 'wd-nav next', CHEV('M15 5l-7 7 7 7'));
      prevB.setAttribute('aria-label', 'السابق');
      nextB.setAttribute('aria-label', 'التالي');
      deckEl.append(stack, prevB, nextB);
      const quiz = el('div', 'wd-quiz');
      const qwrap = el('div', 'wd-qwrap');
      quiz.append(qwrap);
      g.root.append(menu, deckEl, quiz, q, back);

      const setQ = (t) => { q.querySelector('.t').textContent = t; };
      const show = (m) => { menu.hidden = m !== 'menu'; deckEl.hidden = m !== 'cards'; quiz.hidden = m !== 'quiz'; back.hidden = m === 'menu'; };
      const later = (fn, ms) => { const my = tok; return g.timeout(() => { if (my === tok) fn(); }, ms); };

      // ---------- theme chooser ----------
      function layoutMenu() {
        const W = menu.clientWidth, H = menu.clientHeight;
        if (!W || !H) return;
        const gap = Math.min(W, H) * 0.045;
        const f = App.fitGrid(THEMES.length, W, H - gap, gap, 1);
        const s = Math.max(80, Math.min(f.w, 250));
        mgrid.style.setProperty('--cols', f.cols);
        mgrid.style.setProperty('--s', s + 'px');
        mgrid.style.setProperty('--gap', gap + 'px');
      }

      function showMenu() {
        tok++; mode = 'menu'; busy = false; drag = null;
        if (askT) { g.clear(askT); askT = null; }
        show('menu');
        g.progress(0, 0);
        setQ('اختر صورة 👆');
        mgrid.innerHTML = '';
        tiles = THEMES.map((t, i) => {
          const b = el('button', 'wd-theme', `<span class="emo">${t.e}</span><span class="lbl">${t.n}</span>${done.has(t.n) ? '<span class="star">⭐</span>' : ''}`);
          b.style.cssText = `--c1:${t.c[0]};--c2:${t.c[1]};--c3:${t.c[2]};--i:${i}`;
          b.setAttribute('aria-label', t.n);
          b.addEventListener('click', () => { if (g.alive) chooseTheme(t, b); });
          mgrid.append(b);
          App.popIn(b, i * 80);
          return b;
        });
        layoutMenu();
        later(() => g.say('ماذا نتعلّم اليوم؟ اختر صورة!'), 350);
      }

      function chooseTheme(t, b) {
        if (mode !== 'menu') return;
        mode = 'opening';
        poke();
        Sound.tap();
        App.anim(b.querySelector('.emo'), 'shake', 500);
        const p = App.center(b.getBoundingClientRect());
        FX.burst(p.x, p.y, { colors: [t.c[0], t.c[1], '#ffffff'], count: 18, speed: 380 });
        g.say(t.n);
        later(() => startDeck(t), 650);
      }

      // ---------- flash cards ----------
      function layoutDeck() {
        const W = deckEl.clientWidth, H = deckEl.clientHeight;
        if (!W || !H) return;
        const nav = Math.max(56, Math.min(Math.min(innerWidth, innerHeight) * 0.11, 96));
        const gap = Math.min(W, H) * 0.03;
        const pt = W < H * 0.95;
        const aw = pt ? W : W - 2 * (nav + gap);
        const ah = pt ? H - nav - gap : H;
        const ch = Math.max(160, Math.min(ah * 0.93, (aw * 0.93) / 0.8, 560));
        deckEl.classList.toggle('pt', pt);
        deckEl.style.setProperty('--nav', nav + 'px');
        deckEl.style.setProperty('--ngap', gap + 'px');
        deckEl.style.setProperty('--ch', ch + 'px');
        deckEl.style.setProperty('--cw', ch * 0.8 + 'px');
      }

      function startDeck(t) {
        tok++; mode = 'cards'; theme = t; lock = false; drag = null;
        deck = M.some(t.items, DECK);
        idx = 0;
        show('cards');
        g.root.style.setProperty('--tl', t.c[0]);
        g.root.style.setProperty('--tc', t.c[1]);
        g.root.style.setProperty('--td', t.c[2]);
        setQ(`${t.e} ${t.n}`);
        stack.querySelectorAll('.wd-card').forEach((c) => c.remove());
        card = null;
        layoutDeck();
        showCard(1);
      }

      function showCard(dir) {
        const it = deck[idx];
        const c = el('div', 'wd-card', `<div class="wd-band"></div><div class="wd-pic"><span class="e">${it.e}</span></div><div class="wd-word">${it.n}</div>`);
        stack.append(c);
        card = c;
        const W = deckEl.clientWidth || 400;
        try {
          c.animate(
            [{ transform: `translateX(${-dir * side * W * 0.7}px) rotate(${-dir * side * 16}deg) scale(.85)`, opacity: 0 }, { transform: 'none', opacity: 1 }],
            { duration: 560, easing: 'cubic-bezier(.34,1.25,.64,1)' }
          );
        } catch (e) {}
        App.popIn(c.querySelector('.e'), 300);
        g.progress(idx + 1, DECK);
        Sound.flip();
        later(() => { if (card === c) g.say(it.n); }, 400);
      }

      function leaveCard(c, dir) {
        if (!c) return;
        const from = c.style.transform || 'none';
        const W = deckEl.clientWidth || 400;
        c.style.pointerEvents = 'none';
        try {
          c.animate([{ transform: from, opacity: 1 }, { transform: `translateX(${dir * side * W}px) rotate(${dir * side * 20}deg)`, opacity: 0 }], { duration: 420, easing: 'ease-in', fill: 'forwards' });
        } catch (e) {}
        g.timeout(() => c.remove(), 450);
      }

      function springBack() {
        if (!card) return;
        card.style.transition = 'transform .4s cubic-bezier(.34,1.56,.64,1)';
        card.style.transform = '';
      }

      function go(dir) {
        if (mode !== 'cards' || lock || !card) return;
        poke();
        nextB.classList.remove('pulse');
        if (dir < 0 && idx <= 0) {
          springBack();
          App.anim(card, 'shake', 500);
          Sound.tap();
          return;
        }
        lock = true;
        g.timeout(() => { lock = false; }, 320);
        const old = card;
        leaveCard(old, dir);
        if (dir > 0 && idx >= deck.length - 1) {
          card = null;
          startQuiz();
          return;
        }
        idx += dir;
        showCard(dir);
      }

      function tapCard() {
        const it = deck[idx];
        if (!it || !card) return;
        const e = card.querySelector('.e');
        App.anim(e, 'dance', 1000);
        Sound.tone({ freq: rand(300, 360), type: 'triangle', dur: 0.28, vol: 0.2, slide: 780 });
        g.timeout(() => Sound.tone({ freq: 700, type: 'sine', dur: 0.18, vol: 0.12, slide: 1100 }), 160);
        const p = App.center(e.getBoundingClientRect());
        FX.floatUp(p.x, p.y - 20, ['✨', '💖', '⭐'], 3);
        g.say(`${dem(it)} ${it.n}!`);
      }

      stack.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive || mode !== 'cards' || !card || drag || lock) return;
        try { stack.setPointerCapture(e.pointerId); } catch (_) {}
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, moved: false, c: card };
        card.style.transition = 'none';
        poke();
      });
      stack.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.dx = e.clientX - drag.x;
        if (Math.abs(drag.dx) > 12 || Math.abs(e.clientY - drag.y) > 12) drag.moved = true;
        if (drag.moved && drag.c === card) card.style.transform = `translateX(${drag.dx}px) rotate(${drag.dx * 0.035}deg)`;
      });
      const up = (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag;
        drag = null;
        if (!g.alive || d.c !== card || mode !== 'cards') return;
        const lim = Math.min(90, card.offsetWidth * 0.22);
        if (Math.abs(d.dx) > lim) { go(d.dx * side > 0 ? 1 : -1); return; }
        springBack();
        if (!d.moved) tapCard();
      };
      stack.addEventListener('pointerup', up);
      stack.addEventListener('pointercancel', up);
      prevB.addEventListener('click', () => { if (g.alive) go(-1); });
      nextB.addEventListener('click', () => { if (g.alive) go(1); });

      // ---------- mini quiz ----------
      function layoutQuiz() {
        const W = quiz.clientWidth, H = quiz.clientHeight, n = choices.length;
        if (!n || !W || !H) return;
        const gap = Math.min(W, H) * 0.05;
        const f = App.fitGrid(n, W, H, gap, 1);
        const cs = Math.min(f.w * 0.94, Math.min(W, H) * 0.7, 300);
        qwrap.style.setProperty('--cs', cs + 'px');
        qwrap.style.setProperty('--gap', gap + 'px');
        qwrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
      }

      const askQ = (M.repeat = () => { if (target && mode === 'quiz') g.say(`أين ${target.d}؟`); });

      function startQuiz() {
        tok++; mode = 'quiz'; qn = 0; asked = []; target = null; busy = true;
        g.progress(0, QUIZ);
        later(() => {
          show('quiz');
          setQ('هيا نلعب! 🎲');
          g.say('هيا نلعب!');
          Sound.sparkle();
          later(nextQ, 1200);
        }, 380);
      }

      function nextQ() {
        busy = false;
        target = M.next(deck.filter((x) => !asked.includes(x)));
        asked.push(target);
        const opts = shuffle([target, ...M.others(deck, 2)]);
        qwrap.innerHTML = '';
        choices = opts.map((it, i) => {
          const b = el('button', 'wd-choice', `<span>${it.e}</span>`);
          b.setAttribute('aria-label', it.n);
          qwrap.append(b);
          App.popIn(b, i * 90);
          const o = { it, b };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) answer(o); });
          return o;
        });
        layoutQuiz();
        setQ(`أين ${target.d}؟`);
        askT = later(() => { askT = null; askQ(); }, 350);
      }

      function answer(o) {
        if (busy || mode !== 'quiz') return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        if (o.it === target) {
          busy = true; if (M.good()) qn++;
          o.b.classList.remove('pulse');
          o.b.classList.add('right');
          choices.forEach((x) => { if (x !== o) x.b.classList.add('fade'); });
          const p = App.center(o.b.getBoundingClientRect());
          Sound.good();
          FX.burst(p.x, p.y, { count: 30 });
          g.say(`نعم! ${dem(target)} ${target.d}!`);
          g.progress(qn, QUIZ);
          if (qn >= QUIZ || asked.length >= deck.length) {
            done.add(theme.n);
            App.store.set('words_done', [...done]);
            const t = theme;
            later(() => g.celebrate({ emoji: t.e, then: () => { if (mode === 'quiz') showMenu(); } }), 1500);
          } else {
            later(nextQ, 2100);
          }
        } else {
          const wrong = M.bad(o.it);
          App.anim(o.b, 'shake', 550);
          Sound.oops();
          g.say(`${dem(o.it)} ${o.it.n}`);
          askT = later(() => { askT = null; askQ(); }, 1800);
          if (wrong >= 2) {
            const t = choices.find((x) => x.it === target);
            if (t) t.b.classList.add('pulse');
          }
        }
      }

      // ---------- shared ----------
      const poke = g.idle(8000, () => {
        if (mode === 'menu') {
          g.say('اختر صورة!');
          const b = pick(tiles);
          if (b) App.anim(b, 'pulse', 1800);
        } else if (mode === 'cards') {
          nextB.classList.add('pulse');
          App.handHint(g, nextB, nextB);
          g.say('هيا إلى الصورة التالية!');
        } else if (mode === 'quiz' && !busy) {
          askQ();
          const t = choices.find((x) => x.it === target);
          if (t) t.b.classList.add('pulse');
        }
      });

      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        if (mode === 'menu') g.say('اختر صورة!');
        else if (mode === 'cards' && theme) g.say(theme.n);
        else if (mode === 'quiz' && !busy) askQ();
      });
      back.addEventListener('click', () => { if (!g.alive) return; Sound.tap(); showMenu(); });
      g.onResize(() => {
        if (mode === 'menu' || mode === 'opening') layoutMenu();
        else if (mode === 'cards') layoutDeck();
        else if (mode === 'quiz') layoutQuiz();
      });
      showMenu();
    },
  });
})();
