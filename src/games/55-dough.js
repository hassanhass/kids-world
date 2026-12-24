/* 55 — عجين الصلصال: pick a cutter, press it into soft play-dough, and collect the shapes on a plate.
   Each round asks for a shape and a number («اصنع ثلاث نجوم!»). */
(() => {
  const { el, rand, pick, shuffle, Sound, FX, NUMS } = App;

  App.style(`
.g-dough .dg-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.35em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(22px,5vmin,44px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-dough .dg-ask:active{transform:translateX(-50%) scale(.96)}
.g-dough .dg-ask .spk{font-size:.7em}
.g-dough .dg-ask svg{width:1.2em;height:1.2em}
.g-dough .dg-main{position:absolute;top:calc(var(--top) + clamp(58px,11vmin,98px));bottom:calc(var(--bot) + var(--th) + 2vmin);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center;gap:3vmin}
.g-dough .dg-sheet{position:relative;flex:1 1 auto;height:100%;max-width:760px;border-radius:6vmin;background:radial-gradient(circle at 30% 25%,rgba(255,255,255,.4),rgba(255,255,255,0) 45%),radial-gradient(rgba(0,0,0,.05) 1px,transparent 1.6px) 0 0/9px 9px,var(--dc);box-shadow:inset 0 -1.4vmin 2vmin rgba(0,0,0,.12),inset 0 1vmin 1.4vmin rgba(255,255,255,.35),0 1.6vmin 0 var(--dk),0 2.6vmin 3vmin rgba(42,34,87,.2);touch-action:none;overflow:hidden}
.g-dough .dg-hole{position:absolute;width:var(--cs);height:var(--cs);margin:calc(var(--cs) / -2) 0 0 calc(var(--cs) / -2);pointer-events:none}
.g-dough .dg-hole svg{width:100%;height:100%;overflow:visible}
.g-dough .dg-press{position:absolute;z-index:4;width:var(--cs);height:var(--cs);margin:calc(var(--cs) / -2) 0 0 calc(var(--cs) / -2);pointer-events:none;animation:dough-press .45s ease-in-out forwards}
.g-dough .dg-press svg{width:100%;height:100%;overflow:visible}
@keyframes dough-press{0%{transform:translateY(-40%) scale(1.15);opacity:0}35%{transform:translateY(0) scale(1.05);opacity:1}60%{transform:translateY(0) scale(.94)}100%{transform:translateY(-30%) scale(1.1);opacity:0}}
.g-dough .dg-piece{position:fixed;z-index:20;width:var(--cs);height:var(--cs);margin:calc(var(--cs) / -2) 0 0 calc(var(--cs) / -2);pointer-events:none;transition:transform .7s cubic-bezier(.5,-0.3,.5,1.2)}
.g-dough .dg-piece svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 .8vmin 0 rgba(0,0,0,.18))}
.g-dough .dg-plate{position:relative;flex:0 0 auto;width:var(--pw);aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#fff 0 58%,#eef2ff 59% 70%,#fff 71%);box-shadow:0 1.2vmin 0 #d7dcf2,0 2vmin 3vmin rgba(42,34,87,.18);display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:calc(var(--pw) * .02);padding:calc(var(--pw) * .16)}
.g-dough .dg-plate .it{width:30%;aspect-ratio:1;animation:dough-land .45s cubic-bezier(.34,1.56,.64,1)}
.g-dough .dg-plate .it svg{width:100%;height:100%;filter:drop-shadow(0 .5vmin 0 rgba(0,0,0,.15))}
@keyframes dough-land{from{transform:scale(1.6);opacity:.4}}
.g-dough .dg-count{position:absolute;top:-8%;right:-8%;width:34%;aspect-ratio:1;border-radius:50%;background:#ffd23f;color:#2a2257;display:grid;place-items:center;font-weight:800;font-size:calc(var(--pw) * .2);box-shadow:0 .6vmin 0 #d9a300;padding-top:.1em}
.g-dough .dg-tray{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--th);display:flex;justify-content:center;align-items:center;gap:clamp(8px,2.2vmin,22px)}
.g-dough .dg-cut{height:100%;aspect-ratio:1;border-radius:24%;background:#fff;box-shadow:0 .7vmin 0 rgba(42,34,87,.18);display:grid;place-items:center;padding:calc(var(--th) * .14);transition:transform .2s}
.g-dough .dg-cut svg{width:100%;height:100%;overflow:visible}
.g-dough .dg-cut.on{transform:translateY(-1.4vmin) scale(1.1);box-shadow:0 0 0 .6vmin #ffd23f,0 .7vmin 0 .6vmin rgba(42,34,87,.18)}
.g-dough .dg-cut.hint{animation:pulse .9s ease-in-out infinite}
@media (orientation:portrait){.g-dough .dg-main{flex-direction:column}.g-dough .dg-sheet{width:100%;flex:1 1 auto}}
`);

  const STAR = (() => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 20 : 47; d += (i ? 'L' : 'M') + (50 + Math.cos(a) * r).toFixed(1) + ' ' + (54 + Math.sin(a) * r).toFixed(1) + ' '; } return d + 'Z'; })();
  // shape: name, what to say when picked by mistake, and the round's mission for 2–5 pieces
  const SHAPES = [
    { k: 'star', n: 'نجمة', no: 'هذه نجمة!', d: STAR, m: { 2: 'اصنع نجمتين!', 3: 'اصنع ثلاث نجوم!', 4: 'اصنع أربع نجوم!', 5: 'اصنع خمس نجوم!' } },
    { k: 'heart', n: 'قلب', no: 'هذا قلب!', d: 'M50 92 C24 74 6 56 6 34 C6 18 18 8 31 8 C40 8 46 13 50 21 C54 13 60 8 69 8 C82 8 94 18 94 34 C94 56 76 74 50 92 Z', m: { 2: 'اصنع قلبين!', 3: 'اصنع ثلاثة قلوب!', 4: 'اصنع أربعة قلوب!', 5: 'اصنع خمسة قلوب!' } },
    { k: 'circle', n: 'دائرة', no: 'هذه دائرة!', d: 'M50 6 A44 44 0 1 1 49.9 6 Z', m: { 2: 'اصنع دائرتين!', 3: 'اصنع ثلاث دوائر!', 4: 'اصنع أربع دوائر!', 5: 'اصنع خمس دوائر!' } },
    { k: 'moon', n: 'هلال', no: 'هذا هلال!', d: 'M53.72 6.16 A44 44 0 1 0 91.04 65.86 A36 36 0 1 1 53.72 6.16 Z', m: { 2: 'اصنع هلالين!', 3: 'اصنع ثلاثة أهلّة!', 4: 'اصنع أربعة أهلّة!', 5: 'اصنع خمسة أهلّة!' } },
    { k: 'tri', n: 'مثلث', no: 'هذا مثلث!', d: 'M50 8 Q53 8 55 12 L92 84 Q94 90 87 90 H13 Q6 90 8 84 L45 12 Q47 8 50 8 Z', m: { 2: 'اصنع مثلثين!', 3: 'اصنع ثلاثة مثلثات!', 4: 'اصنع أربعة مثلثات!', 5: 'اصنع خمسة مثلثات!' } },
    { k: 'square', n: 'مربع', no: 'هذا مربع!', d: 'M20 10 H80 Q90 10 90 20 V80 Q90 90 80 90 H20 Q10 90 10 80 V20 Q10 10 20 10 Z', m: { 2: 'اصنع مربعين!', 3: 'اصنع ثلاثة مربعات!', 4: 'اصنع أربعة مربعات!', 5: 'اصنع خمسة مربعات!' } },
  ];
  const DOUGH = [
    { n: 'عجينة حمراء!', c: '#ff6b78', k: '#c9404d' }, { n: 'عجينة صفراء!', c: '#ffd85a', k: '#d6a91d' }, { n: 'عجينة زرقاء!', c: '#6fb2ff', k: '#3878cc' },
    { n: 'عجينة خضراء!', c: '#7fdc85', k: '#3f9e4a' }, { n: 'عجينة وردية!', c: '#ff9fcf', k: '#d0629b' }, { n: 'عجينة بنفسجية!', c: '#b98cff', k: '#7c4fd0' },
    { n: 'عجينة برتقالية!', c: '#ffad5c', k: '#d07422' },
  ];
  const shapeSVG = (S, fill, stroke, sw = 4) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${S.d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/></svg>`;
  const cutterSVG = (S) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${S.d}" fill="rgba(255,255,255,.25)" stroke="#9aa6c8" stroke-width="9" stroke-linejoin="round"/><path d="${S.d}" fill="none" stroke="#e8edf8" stroke-width="4" stroke-linejoin="round"/></svg>`;
  const pieceSVG = (S, D) => `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="${S.d}" fill="${D.c}" stroke="${D.k}" stroke-width="3" stroke-linejoin="round"/><path d="${S.d}" fill="url(#dg-gloss)" /></svg>`;

  App.register({
    id: 'dough',
    name: 'عجين الصلصال',
    emoji: '🍪',
    colors: ['#ffd08a', '#ff9a2e', '#cc6a10'],
    bg: 'repeating-linear-gradient(90deg,#f3d3a6 0 9vmin,#ecc694 9vmin 18vmin)',
    cat: 'squishy',
    start(g) {
      const M = App.Learn.start(g, { set: 'shape', key: (S) => S.n, board: true });
      let round = M.step, D = null, T = null, need = 2, made = 0, cur = null, busy = false, wrongs = 0;
      const ask = el('button', 'dg-ask', '<span class="spk">🔊</span><span class="ic"></span><span class="t"></span>');
      const main = el('div', 'dg-main');
      const sheet = el('div', 'dg-sheet');
      const plate = el('div', 'dg-plate', '<div class="dg-count">٠</div>');
      main.append(sheet, plate);
      const tray = el('div', 'dg-tray');
      g.root.append(main, tray, ask);
      g.root.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><defs><radialGradient id="dg-gloss" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></radialGradient></defs></svg>');

      const cutters = SHAPES.map((S) => {
        const b = el('button', 'dg-cut', cutterSVG(S));
        b.setAttribute('aria-label', S.n);
        b.addEventListener('click', () => { if (!g.alive) return; choose(S); });
        tray.append(b);
        return { S, b };
      });

      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        const gap = Math.max(8, Math.min(W, H) * 0.022), n = SHAPES.length;
        const th = Math.max(44, Math.min(116, Math.min(W, H) * 0.14, (W - 40 - gap * (n - 1)) / n));
        g.root.style.setProperty('--th', th + 'px');
        const r = main.getBoundingClientRect();
        const land = W > H;
        const pw = land ? Math.min(r.height * 0.7, r.width * 0.26, 260) : Math.min(r.width * 0.42, r.height * 0.3, 220);
        g.root.style.setProperty('--pw', pw + 'px');
        // offset sizes ignore the pop-in scale animation
        g.root.style.setProperty('--cs', Math.max(70, Math.min(sheet.offsetWidth, sheet.offsetHeight) * 0.32, 0) + 'px');
      }

      function choose(S) {
        if (busy) return;
        cur = S;
        cutters.forEach((c) => c.b.classList.toggle('on', c.S === S));
        cutters.forEach((c) => c.b.classList.remove('hint'));
        Sound.pick();
        g.say(S.n);
        poke();
      }

      function newRound() {
        busy = false; made = 0; wrongs = 0;
        D = DOUGH[round % DOUGH.length];
        T = pick(SHAPES.filter((s) => s !== T));
        need = Math.min(5, 2 + Math.floor(round / 2));
        sheet.innerHTML = '';
        sheet.style.setProperty('--dc', D.c);
        sheet.style.setProperty('--dk', D.k);
        plate.querySelectorAll('.it').forEach((n) => n.remove());
        plate.querySelector('.dg-count').textContent = App.arNum(0);
        ask.querySelector('.ic').innerHTML = shapeSVG(T, D.c, D.k, 5);
        ask.querySelector('.t').textContent = App.arNum(need);
        g.progress(0, need);
        App.popIn(sheet);
        g.say(`${D.n} ${T.m[need]}`);
        if (cur !== T) g.timeout(() => { if (!made && cur !== T) cutters.find((c) => c.S === T).b.classList.add('hint'); }, 3500);
      }

      g.on(sheet, 'pointerdown', (e) => {
        if (busy) return;
        e.preventDefault();
        poke();
        if (!cur) {
          Sound.oops();
          g.say('اختر قالباً من الأسفل!');
          cutters.find((c) => c.S === T).b.classList.add('hint');
          return;
        }
        const S = cur, b = sheet.getBoundingClientRect();
        const cs = parseFloat(getComputedStyle(g.root).getPropertyValue('--cs')) || 100;
        const x = Math.max(cs * 0.45, Math.min(b.width - cs * 0.45, e.clientX - b.left));
        const y = Math.max(cs * 0.45, Math.min(b.height - cs * 0.45, e.clientY - b.top));
        // the cutter comes down…
        const pr = el('div', 'dg-press', cutterSVG(S));
        pr.style.left = x + 'px'; pr.style.top = y + 'px';
        sheet.append(pr);
        g.timeout(() => pr.remove(), 480);
        busy = true;
        g.timeout(() => {
          // …squish, a hole stays in the dough, and the piece jumps to the plate
          if (!App.SFX.play('dough', { rate: rand(0.9, 1.1) })) {
            Sound.noise({ dur: 0.28, vol: 0.4, freq: 900, type: 'lowpass', sweep: 180 });
            Sound.tone({ freq: 140, slide: 80, dur: 0.2, vol: 0.25 });
          }
          const hole = el('div', 'dg-hole', shapeSVG(S, 'rgba(0,0,0,.26)', 'rgba(255,255,255,.35)', 3));
          hole.style.left = x + 'px'; hole.style.top = y + 'px';
          sheet.append(hole);
          const piece = el('div', 'dg-piece', pieceSVG(S, D));
          piece.style.left = b.left + x + 'px'; piece.style.top = b.top + y + 'px';
          g.root.append(piece);
          g.extra.push(piece);
          FX.burst(b.left + x, b.top + y, { colors: [D.c, '#fff'], count: 10, speed: 260, g: 500 });
          const good = S === T;
          const pRect = plate.getBoundingClientRect();
          const tx = pRect.left + pRect.width / 2 - (b.left + x), ty = pRect.top + pRect.height / 2 - (b.top + y);
          requestAnimationFrame(() => requestAnimationFrame(() => {
            piece.style.transform = good ? `translate(${tx}px,${ty}px) scale(.3) rotate(360deg)` : 'translateY(-40px) scale(1.1)';
          }));
          if (good) {
            g.timeout(() => {
              piece.remove();
              made++;
              const it = el('div', 'it', pieceSVG(S, D));
              plate.append(it);
              plate.querySelector('.dg-count').textContent = App.arNum(made);
              g.progress(made, need);
              Sound.ding();
              g.say(NUMS[made]);
              if (made >= need) {
                g.timeout(() => {
                  M.setStep(++round);
                  g.celebrate({ emoji: '🍪', then: newRound });
                }, 700);
              } else busy = false;
            }, 720);
          } else {
            wrongs++;
            g.timeout(() => { piece.style.transition = 'opacity .4s'; piece.style.opacity = '0'; }, 500);
            g.timeout(() => { piece.remove(); busy = false; }, 950);
            Sound.oops();
            g.say(`${S.no} ${T.m[need]}`);
            if (wrongs >= 1) cutters.find((c) => c.S === T).b.classList.add('hint');
          }
        }, 260);
      });

      const poke = g.idle(9000, () => {
        if (busy) return;
        g.say(T.m[need]);
        const c = cutters.find((c) => c.S === T);
        if (cur !== T) c.b.classList.add('hint');
      });
      ask.addEventListener('click', () => { Sound.tap(); g.say(T.m[need]); });

      layout();
      g.onResize(layout);
      g.timeout(layout, 50);
      newRound();
    },
  });
})();
