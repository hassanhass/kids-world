/* 25 — أين الحرف؟ : letters ride on floating balloons (by day) and stars (by night); hear a letter's name and tap it */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-letterfind .lf-night{position:absolute;inset:0;opacity:0;transition:opacity 1.4s ease;pointer-events:none;background:radial-gradient(circle,rgba(255,255,255,.95) 0 1.2px,transparent 2px) 0 0/97px 83px,radial-gradient(circle,rgba(255,255,255,.7) 0 1px,transparent 1.8px) 31px 47px/61px 71px,linear-gradient(180deg,#1c1d5c 0%,#35288a 55%,#6a4fbf 100%)}
.g-letterfind.lf-dark .lf-night{opacity:1}
.g-letterfind .lf-moon{position:absolute;top:calc(var(--top) + 1vmin);left:var(--side);font-size:clamp(40px,10vmin,96px);line-height:1;filter:drop-shadow(0 0 3vmin rgba(255,240,160,.8));animation:letterfind-moon 5s ease-in-out infinite}
.g-letterfind .lf-field{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-letterfind .lf-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-letterfind .lf-slot{position:relative;width:var(--cs);height:calc(var(--cs)*1.35)}
.g-letterfind .lf-slot.in-bal{animation:letterfind-rise 1.2s cubic-bezier(.2,.8,.3,1.04) both;animation-delay:var(--in,0s)}
.g-letterfind .lf-slot.in-star{animation:letterfind-twin-in .85s cubic-bezier(.34,1.56,.64,1) both;animation-delay:var(--in,0s)}
.g-letterfind .lf-slot.away-bal{animation:letterfind-away 1.5s ease-in forwards}
.g-letterfind .lf-slot.away-star{animation:letterfind-twin-out .7s ease-in forwards}
.g-letterfind .lf-slot.popped .lf-item{visibility:hidden}
.g-letterfind .lf-item{position:absolute;inset:0;display:block;width:100%;height:100%;touch-action:none;cursor:pointer}
.g-letterfind .lf-bob{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;animation:letterfind-bob 3.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.g-letterfind .lf-bal{position:relative;width:86%;aspect-ratio:.84;flex:none;border-radius:50% 50% 47% 47%/56% 56% 44% 44%;background:radial-gradient(ellipse 22% 16% at 30% 24%,rgba(255,255,255,.92),rgba(255,255,255,0)),radial-gradient(circle at 40% 36%,var(--c) 0 45%,var(--k) 100%);box-shadow:inset calc(var(--cs)*-.05) calc(var(--cs)*-.07) calc(var(--cs)*.12) rgba(0,0,0,.16),0 calc(var(--cs)*.04) calc(var(--cs)*.08) rgba(42,34,87,.18);display:grid;place-items:center}
.g-letterfind .lf-knot{width:12%;aspect-ratio:1.2;flex:none;margin-top:-2%;background:var(--k);clip-path:polygon(50% 0,100% 100%,0 100%)}
.g-letterfind .lf-str{display:block;flex:none;width:20%;height:calc(var(--cs)*.3);overflow:visible}
.g-letterfind .lf-star{position:relative;width:100%;aspect-ratio:1;flex:none;margin-top:14%;display:grid;place-items:center}
.g-letterfind .lf-star svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 0 calc(var(--cs)*.06) rgba(255,240,170,.7))}
.g-letterfind .lf-star .base{fill:var(--k);stroke:var(--k)}
.g-letterfind .lf-star .top{fill:var(--c);stroke:var(--c)}
.g-letterfind .ch{position:relative;font-weight:800;line-height:1;color:#fff;font-size:calc(var(--cs)*.5);padding-bottom:.08em;text-shadow:var(--outline),0 .08em 0 rgba(42,34,87,.35)}
.g-letterfind .lf-star .ch{font-size:calc(var(--cs)*.38);margin-top:6%}
.g-letterfind .lf-item.pulse .lf-bal,.g-letterfind .lf-item.pulse .lf-star svg{filter:drop-shadow(0 0 calc(var(--cs)*.1) #fff)}
.g-letterfind .lf-reveal{position:absolute;z-index:8;left:50%;top:50%;display:flex;align-items:center;gap:.35em;padding:.25em .7em;background:#fff;border-radius:.7em;font-size:clamp(34px,8.5vmin,84px);font-weight:800;white-space:nowrap;box-shadow:0 .1em 0 rgba(42,34,87,.14),0 .3em .7em rgba(42,34,87,.22);transform:translate(-50%,-50%) scale(0);transition:transform .45s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g-letterfind .lf-reveal.show{transform:translate(-50%,-50%) scale(1)}
.g-letterfind .lf-reveal .rl{font-size:1.8em;line-height:1;color:var(--k);text-shadow:0 .05em 0 rgba(42,34,87,.15)}
.g-letterfind .lf-reveal .rd{color:#c9bde8;letter-spacing:.05em}
.g-letterfind .lf-reveal .rp{display:flex;flex-direction:column;align-items:center;line-height:1.15}
.g-letterfind .lf-reveal .re{display:block;font-size:1.6em;line-height:1;transform-origin:50% 85%;animation:letterfind-dance 1s ease-in-out infinite}
.g-letterfind .lf-reveal .rw{font-size:.85em;color:#2a2257}
@keyframes letterfind-rise{from{transform:translateY(80vh)}to{transform:none}}
@keyframes letterfind-away{to{transform:translateY(-115vh) rotate(8deg)}}
@keyframes letterfind-twin-in{from{transform:scale(0) rotate(-200deg);opacity:0}to{transform:none;opacity:1}}
@keyframes letterfind-twin-out{to{transform:scale(0) rotate(220deg);opacity:0}}
@keyframes letterfind-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4%) rotate(3deg)}}
@keyframes letterfind-dance{0%,100%{transform:rotate(0) scale(1)}25%{transform:rotate(-12deg) scale(1.12)}75%{transform:rotate(12deg) scale(1.12)}}
@keyframes letterfind-moon{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg) scale(1.05)}}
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
  // letters a small child easily confuses
  const AR_ALIKE = [['ب', 'ت', 'ث', 'ن'], ['ج', 'ح', 'خ'], ['د', 'ذ'], ['ر', 'ز'], ['س', 'ش'], ['ص', 'ض'], ['ط', 'ظ'], ['ع', 'غ'], ['ف', 'ق'], ['أ', 'ل']];
  const al = (L) => 'ال' + L[1];
  const snd = (L) => `${L[0]}َ، ${L[0]}َ،`; // its sound, twice

  const COLS = [
    { c: '#ff4d6d', k: '#c2183c' }, { c: '#3b8cff', k: '#1550c0' }, { c: '#ffb81f', k: '#d07f00' },
    { c: '#2fc76a', k: '#178a43' }, { c: '#a66bff', k: '#6a2fd0' }, { c: '#ff8a3d', k: '#cc560f' },
    { c: '#ff6fbf', k: '#cc308a' }, { c: '#1fc2c2', k: '#0f8585' },
  ];

  function starD(R = 44, r = 25) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr + 3).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  const STAR = starD();
  const STR = '<svg class="lf-str" viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M10 0 C 3 22, 17 42, 10 62 S 5 88, 10 100" fill="none" stroke="rgba(42,34,87,.35)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
  const balHTML = (ch) => `<div class="lf-bal"><span class="ch">${ch}</span></div><div class="lf-knot"></div>${STR}`;
  const starHTML = (ch) =>
    `<div class="lf-star"><svg viewBox="-50 -50 100 100"><path class="base" d="${STAR}" transform="translate(0 5)" stroke-width="10" stroke-linejoin="round"/><path class="top" d="${STAR}" stroke-width="10" stroke-linejoin="round"/><ellipse cx="-13" cy="-15" rx="9" ry="5" fill="#fff" opacity=".45" transform="rotate(-35 -13 -15)"/></svg><span class="ch">${ch}</span></div>`;

  App.register({
    id: 'letterfind',
    name: 'أين الحرف؟',
    emoji: '🔤',
    colors: ['#8fd8ff', '#3aa8f0', '#1f6fb0'],
    bg: 'linear-gradient(180deg,#72c8ff 0%,#c4ecff 62%,#fff4d6 100%)',
    cat: 'words',
    start(g) {
      const en = App.lang === 'en', ABC = App.ABC.say;
      const LETTERS = en ? App.ABC.LETTERS : AR, ALIKE = en ? App.ABC.ALIKE : AR_ALIKE;
      const groupOf = (ch) => ALIKE.find((gr) => gr.includes(ch));
      const alike = (a, b) => { const gr = groupOf(a); return !!gr && gr.includes(b); };
      const question = (L) => (en ? ABC.find(L) : `أين حرف ${al(L)}؟`);
      const SET = 5;
      let round = 0, setNo = 0, streak = 0, wrong = 0, busy = true, target = null, items = [], askT = null, kind = 'bal';
      const recent = [];

      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>');
      const night = el('div', 'lf-night', '<span class="lf-moon">🌙</span>');
      const field = el('div', 'lf-field');
      const wrap = el('div', 'lf-wrap');
      const reveal = el('div', 'lf-reveal', '<span class="rl"></span><span class="rd">…</span><span class="rp"><span class="re"></span><span class="rw"></span></span>');
      field.append(wrap, reveal);
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      g.root.append(night, field, q);

      const ask = () => { if (target) g.say(en ? ABC.ask(target) : `أين حرف ${al(target)}؟ ${snd(target)}`); };

      function layout() {
        const W = field.clientWidth, H = field.clientHeight, n = items.length;
        if (!n || !W || !H) return;
        const gap = Math.min(W, H) * 0.06;
        const f = App.fitGrid(n, W, H, gap, 1.35);
        const cs = Math.max(60, Math.min(f.w, 250));
        wrap.style.setProperty('--cs', cs + 'px');
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
      }
      g.onResize(layout);

      function pickSet() {
        const n = round < 3 ? 2 : round < 11 ? 3 : 4;
        const tricky = round >= 7;
        let pool = LETTERS.filter((L) => !recent.includes(L[0]));
        if (tricky && Math.random() < 0.8) {
          const p2 = pool.filter((L) => groupOf(L[0]));
          if (p2.length) pool = p2;
        }
        const T = pick(pool);
        recent.push(T[0]);
        if (recent.length > 10) recent.shift();
        const set = [T];
        if (tricky) {
          const k = round >= 11 ? 2 : 1;
          shuffle(LETTERS.filter((L) => L !== T && alike(T[0], L[0]))).slice(0, Math.min(k, n - 1)).forEach((L) => set.push(L));
        }
        for (const L of shuffle(LETTERS)) {
          if (set.length >= n) break;
          if (set.includes(L) || set.some((o) => alike(o[0], L[0]))) continue;
          set.push(L);
        }
        return set;
      }

      function next() {
        busy = false; wrong = 0;
        kind = setNo % 2 ? 'star' : 'bal';
        g.root.classList.toggle('lf-dark', kind === 'star');
        const set = pickSet();
        target = set[0];
        const cols = shuffle(COLS);
        wrap.innerHTML = '';
        items = shuffle(set).map((L, i) => {
          const c = cols[i % cols.length];
          const slot = el('div', 'lf-slot in-' + kind);
          slot.style.setProperty('--in', i * 0.18 + 's');
          slot.style.setProperty('--d', -rand(0, 3.4).toFixed(2) + 's');
          slot.style.setProperty('--c', c.c);
          slot.style.setProperty('--k', c.k);
          const b = el('button', 'lf-item', `<div class="lf-bob">${kind === 'bal' ? balHTML(L[0]) : starHTML(L[0])}</div>`);
          b.setAttribute('aria-label', (en ? 'Letter ' : 'حرف ') + L[1]);
          slot.append(b);
          wrap.append(slot);
          const it = { L, slot, b, c };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(it); });
          return it;
        });
        layout();
        q.querySelector('.t').textContent = question(target);
        if (kind === 'bal') Sound.whoosh();
        else g.timeout(() => Sound.sparkle(), 200);
        g.timeout(ask, 650);
      }

      function hint() {
        const t = items.find((o) => o.L === target);
        if (t) t.b.classList.add('pulse');
      }

      function choose(it) {
        if (busy) return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        if (it.L === target) {
          busy = true; round++; streak++;
          const vis = it.b.querySelector(kind === 'bal' ? '.lf-bal' : '.lf-star');
          const r = vis.getBoundingClientRect();
          const p = App.center(r);
          it.b.classList.remove('pulse');
          it.slot.classList.add('popped');
          if (kind === 'bal') {
            Sound.pop();
            FX.burst(p.x, p.y, { colors: [it.c.c, it.c.k, '#ffffff'], count: 30, speed: 520, kinds: ['circle', 'rect'] });
            FX.ring(p.x, p.y, it.c.c, r.width * 0.9);
          } else {
            Sound.sparkle();
            FX.burst(p.x, p.y, { colors: ['#ffd23f', '#ffffff', '#ffe98a', it.c.c], count: 34, speed: 480, kinds: ['star', 'circle'] });
            FX.ring(p.x, p.y, '#ffe98a', r.width);
          }
          g.timeout(() => Sound.good(), 160);
          items.forEach((o) => {
            if (o === it) return;
            o.slot.classList.remove('in-' + kind);
            o.slot.classList.add('away-' + kind);
          });
          reveal.style.setProperty('--k', it.c.k);
          reveal.querySelector('.rl').textContent = it.L[0];
          reveal.querySelector('.re').textContent = it.L[3];
          reveal.querySelector('.rw').textContent = en ? App.ABC.cap(it.L[2]) : it.L[2];
          g.timeout(() => reveal.classList.add('show'), 200);
          g.say(en ? ABC.yes(it.L) : `نعم! ${snd(it.L)} ${it.L[2]}!`);
          g.progress(streak, SET);
          const T = it.L;
          g.quiet(() => {
            reveal.classList.remove('show');
            if (streak >= SET) {
              streak = 0; setNo++;
              g.celebrate({ emoji: T[3], then: () => { g.progress(0, SET); next(); } });
            } else {
              next();
            }
          }, 2400, 4000);
        } else {
          wrong++;
          App.anim(it.b, 'shake', 550);
          Sound.oops();
          g.say(en ? ABC.wrong(it.L) : `هذا حرف ${al(it.L)}`);
          askT = g.timeout(() => { askT = null; ask(); }, 1900);
          if (wrong >= 2) hint();
        }
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        ask();
        hint();
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); ask(); });
      g.progress(0, SET);
      next();
    },
  });
})();
