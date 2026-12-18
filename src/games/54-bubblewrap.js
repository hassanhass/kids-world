/* 54 — افتح الهدية: a present wrapped in bubble wrap. Pop every bubble (tap or slide), the wrap flies off,
   the box opens and a toy jumps out. */
(() => {
  const { el, rand, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-bubblewrap .bw-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(22px,5.2vmin,46px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-bubblewrap .bw-ask:active{transform:translateX(-50%) scale(.96)}
.g-bubblewrap .bw-ask .spk{font-size:.7em}
.g-bubblewrap .bw-stage{position:absolute;top:calc(var(--top) + clamp(58px,11vmin,98px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-bubblewrap .bw-gift{position:relative;width:var(--gw);height:var(--gh)}
.g-bubblewrap .bw-box{position:absolute;left:4%;right:4%;bottom:0;height:78%;border-radius:3vmin;background:linear-gradient(90deg,transparent 43%,var(--rb) 43% 57%,transparent 57%),linear-gradient(180deg,var(--c1),var(--c2));box-shadow:inset 0 -1.4vmin 0 rgba(0,0,0,.12),0 1.6vmin 3vmin rgba(42,34,87,.25)}
.g-bubblewrap .bw-lid{position:absolute;left:0;right:0;top:12%;height:20%;border-radius:2.4vmin;background:linear-gradient(90deg,transparent 42%,var(--rb) 42% 58%,transparent 58%),linear-gradient(180deg,var(--c1),var(--c2));box-shadow:0 1vmin 0 rgba(0,0,0,.15);transform-origin:8% 100%;transition:transform .7s cubic-bezier(.34,1.56,.64,1)}
.g-bubblewrap .bw-bow{position:absolute;left:50%;top:-9%;width:34%;height:26%;transform:translateX(-50%);font-size:calc(var(--gw) * .2);line-height:1;text-align:center}
.g-bubblewrap .bw-toy{position:absolute;left:50%;top:40%;font-size:calc(var(--gw) * .46);line-height:1;transform:translate(-50%,0) scale(0);opacity:0;z-index:2;filter:drop-shadow(0 1.4vmin 1vmin rgba(42,34,87,.3))}
.g-bubblewrap .bw-gift.open .bw-lid{transform:translate(-8%,-30%) rotate(-58deg)}
.g-bubblewrap .bw-gift.open .bw-toy{animation:bubblewrap-toy 1.1s .25s cubic-bezier(.34,1.56,.64,1) forwards}
@keyframes bubblewrap-toy{0%{transform:translate(-50%,0) scale(.2);opacity:0}55%{transform:translate(-50%,-95%) scale(1.15);opacity:1}75%{transform:translate(-50%,-70%) scale(.95)}100%{transform:translate(-50%,-78%) scale(1);opacity:1}}
.g-bubblewrap .bw-wrap{position:absolute;inset:-4%;z-index:3;border-radius:3.4vmin;background:rgba(235,248,255,.5);box-shadow:inset 0 0 0 .5vmin rgba(255,255,255,.75),0 1vmin 2vmin rgba(42,34,87,.12);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px);touch-action:none;transition:transform .8s ease-in,opacity .8s ease-in}
.g-bubblewrap .bw-wrap.gone{transform:translateY(-130%) rotate(-12deg) scale(.9);opacity:0}
.g-bubblewrap .bw-b{position:absolute;width:var(--bd);height:var(--bd);margin:calc(var(--bd) / -2) 0 0 calc(var(--bd) / -2);border-radius:50%;background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.95) 0 10%,rgba(255,255,255,.25) 28%,rgba(190,225,255,.25) 70%,rgba(150,200,240,.55) 100%);box-shadow:inset 0 calc(var(--bd) * -.06) calc(var(--bd) * .1) rgba(80,140,200,.35),0 calc(var(--bd) * .05) calc(var(--bd) * .08) rgba(42,34,87,.15)}
.g-bubblewrap .bw-b.pop{background:radial-gradient(circle,rgba(255,255,255,.18) 0 60%,rgba(170,200,230,.35) 61% 100%);box-shadow:none;transform:scale(.92)}
.g-bubblewrap .bw-b.pop::before,.g-bubblewrap .bw-b.pop::after{content:"";position:absolute;left:22%;right:22%;top:48%;height:2px;background:rgba(120,160,200,.55);transform:rotate(28deg);border-radius:2px}
.g-bubblewrap .bw-b.pop::after{transform:rotate(-34deg)}
.g-bubblewrap .bw-b.hint{animation:pulse .9s ease-in-out infinite}
`);

  const TOYS = [
    { e: '🧸', n: 'دبدوب' }, { e: '🚂', n: 'قطار' }, { e: '⚽', n: 'كرة' }, { e: '🚀', n: 'صاروخ' }, { e: '🦖', n: 'ديناصور' },
    { e: '🚗', n: 'سيارة' }, { e: '🦆', n: 'بطة' }, { e: '🐰', n: 'أرنب' }, { e: '🪁', n: 'طائرة ورقية' }, { e: '🎈', n: 'بالون' },
    { e: '🦄', n: 'حصان سحري' }, { e: '🐳', n: 'حوت' },
  ];
  const WRAPS = [['#ff8fb3', '#ff4f8b', '#ffe14d'], ['#7cc0ff', '#2f7bff', '#ff6f8a'], ['#9ff08a', '#2fbf4f', '#ffd23f'], ['#d1a6ff', '#8a4dff', '#7fe0ff'], ['#ffd08a', '#ff8a1f', '#6fd0ff']];
  const COUNTS = [12, 15, 18, 22, 26, 30];

  App.register({
    id: 'bubblewrap',
    name: 'افتح الهدية',
    emoji: '🎁',
    colors: ['#9fe3ff', '#38b6ff', '#1a7fc4'],
    bg: 'radial-gradient(circle at 50% 50%,#fff 0,rgba(255,255,255,0) 60%),linear-gradient(180deg,#fff2d9 0%,#ffe1ec 100%)',
    cat: 'squishy',
    start(g) {
      let round = 0, toys = shuffle(TOYS), bubbles = [], popped = 0, busy = false, lastSnd = 0, toy = null;
      const ask = el('button', 'bw-ask', '<span class="spk">🔊</span><span class="t">ماذا في الهدية؟</span>');
      const stage = el('div', 'bw-stage');
      g.root.append(stage, ask);
      let gift, wrap;

      function size() {
        const r = stage.getBoundingClientRect();
        const gw = Math.max(170, Math.min(r.width * 0.84, r.height * 0.86 / 1.0, 600));
        g.root.style.setProperty('--gw', gw + 'px');
        g.root.style.setProperty('--gh', gw * 0.92 + 'px');
        return gw;
      }

      function build() {
        busy = false; popped = 0;
        const W = WRAPS[round % WRAPS.length];
        toy = toys[round % toys.length];
        stage.innerHTML = '';
        gift = el('div', 'bw-gift', `<div class="bw-toy">${toy.e}</div><div class="bw-box"></div><div class="bw-lid"><div class="bw-bow">🎀</div></div><div class="bw-wrap"></div>`);
        gift.style.cssText = `--c1:${W[0]};--c2:${W[1]};--rb:${W[2]}`;
        stage.append(gift);
        wrap = gift.querySelector('.bw-wrap');
        const gw = size(), gh = gw * 0.92;
        // hex grid of bubbles over the wrap: choose the spacing that gives about COUNT bubbles
        const target = COUNTS[Math.min(round, COUNTS.length - 1)];
        const ww = gw * 1.08, wh = gh * 1.08;
        let pts = [], d = Math.min(ww, wh) / 2;
        for (; d > 20; d *= 0.96) {
          pts = [];
          const dy = d * 0.87, rows = Math.floor((wh - d * 0.4) / dy), cols = Math.floor((ww - d * 0.4) / d);
          const offY = (wh - (rows - 1) * dy) / 2;
          for (let rI = 0; rI < rows; rI++) {
            const n = rI % 2 ? cols - 1 : cols, offX = (ww - (n - 1) * d) / 2;
            for (let c = 0; c < n; c++) pts.push({ x: offX + c * d, y: offY + rI * dy });
          }
          if (pts.length >= target) break;
        }
        wrap.style.setProperty('--bd', d * 0.86 + 'px');
        bubbles = pts.map((p) => {
          const b = el('div', 'bw-b');
          b.style.left = (p.x / ww) * 100 + '%';
          b.style.top = (p.y / wh) * 100 + '%';
          const o = { el: b, pop: false };
          b._o = o;
          wrap.append(b);
          return o;
        });
        g.progress(0, bubbles.length);
        App.popIn(gift);
        g.say(round ? 'هدية جديدة! افقع الفقاعات' : 'هدية! افقع كل الفقاعات لتفتحها');
      }

      function snd() {
        const now = performance.now();
        if (now - lastSnd < 25) return;
        lastSnd = now;
        if (App.SFX.play('bubblewrap', { rate: rand(0.85, 1.25), vol: 0.9 })) return;
        Sound.noise({ dur: 0.045, vol: 0.55, freq: rand(2200, 4200), q: 0.9, type: 'highpass' });
        Sound.tone({ freq: rand(160, 240), slide: 90, dur: 0.05, vol: 0.18 });
      }

      function popOne(o, x, y) {
        if (!o || o.pop || busy) return;
        o.pop = true;
        o.el.classList.remove('hint');
        o.el.classList.add('pop');
        snd();
        popped++;
        g.progress(popped, bubbles.length);
        poke();
        if (x != null && Math.random() < 0.5) FX.sparkle(x, y, '#ffffff');
        if (popped === Math.ceil(bubbles.length / 2)) g.say(pick(['نصف الطريق! أكمل', 'رائع! أكمل']));
        if (popped === bubbles.length) open();
      }

      function open() {
        busy = true;
        g.timeout(() => {
          Sound.whoosh();
          wrap.classList.add('gone');
        }, 250);
        g.timeout(() => {
          gift.classList.add('open');
          Sound.win();
          const r = gift.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height * 0.3, { count: 50, speed: 650 });
          FX.confetti(80);
        }, 950);
        g.timeout(() => g.say(`${toy.n}! ${g.cheer()}`), 1500);
        g.timeout(() => {
          round++;
          if (round % toys.length === 0) toys = shuffle(TOYS);
          g.celebrate({ emoji: toy.e, then: build });
        }, 3300);
      }

      const held = new Set();
      const hitAt = (x, y) => { const t = document.elementFromPoint(x, y); return t && t._o ? t._o : null; };
      g.on(stage, 'pointerdown', (e) => {
        if (busy) return;
        e.preventDefault();
        held.add(e.pointerId);
        popOne(hitAt(e.clientX, e.clientY), e.clientX, e.clientY);
      });
      g.on(stage, 'pointermove', (e) => { if (held.has(e.pointerId)) popOne(hitAt(e.clientX, e.clientY), e.clientX, e.clientY); });
      const up = (e) => held.delete(e.pointerId);
      g.on(stage, 'pointerup', up);
      g.on(stage, 'pointercancel', up);
      g.on(stage, 'pointerleave', up);

      const poke = g.idle(8000, () => {
        if (busy) return;
        bubbles.filter((o) => !o.pop).slice(0, 4).forEach((o) => o.el.classList.add('hint'));
        g.say(popped ? 'بقيت فقاعات! افقعها' : 'افقع الفقاعات لتفتح الهدية!');
      });
      ask.addEventListener('click', () => { Sound.tap(); g.say('ماذا في الهدية؟ افقع الفقاعات!'); });

      g.onResize(() => { if (!busy && popped === 0) build(); else size(); });
      build();
    },
  });
})();
