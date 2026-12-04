/* 30 — المشاعر: find the happy / sad / … face; later, little situations «سقط الآيس كريم… كيف يشعر؟» for empathy */
(() => {
  const { el, pick, shuffle, rand, randi, Sound, FX } = App;

  App.style(`
.g-feelings .fe-area{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;flex-direction:column;align-items:center;justify-content:space-evenly}
.g-feelings .fe-scene{position:relative;flex:none;width:var(--sw);height:var(--sh);border-radius:calc(var(--sh)*.1);background:var(--sbg,linear-gradient(#fff7e8 0 72%,#ffe0b8 72%));box-shadow:0 1vmin 0 rgba(214,150,110,.35),0 2.4vmin 4vmin rgba(42,34,87,.14);overflow:hidden;cursor:pointer;touch-action:none}
.g-feelings .fe-it{position:absolute;line-height:1;transform:translate(-50%,-50%);pointer-events:none}
.g-feelings .fe-it b,.g-feelings .fe-it i{display:block;font-weight:normal;font-style:normal}
.g-feelings .fe-it i{transform-origin:50% 80%}
.g-feelings .an-fall{animation:feelings-fall .9s cubic-bezier(.5,0,.75,1) .5s both}
.g-feelings .an-jump{animation:feelings-jump 1s ease-in-out infinite}
.g-feelings .an-sway{animation:feelings-rock 3s ease-in-out infinite}
.g-feelings .an-tw{animation:feelings-tw 1.6s ease-in-out infinite}
.g-feelings .an-away{animation:feelings-away 2.4s ease-in-out infinite alternate}
.g-feelings .an-pop{animation:feelings-boom 1.6s ease-out infinite}
.g-feelings .an-tickle{animation:feelings-tickle .35s ease-in-out infinite}
.g-feelings .an-fly{animation:feelings-fly 3s ease-in-out infinite alternate}
.g-feelings .fe-mood{position:absolute;top:5%;width:calc(var(--sh)*.3);height:calc(var(--sh)*.3);margin-left:calc(var(--sh)*-.15);border-radius:50%;background:#fff;display:grid;place-items:center;font-size:calc(var(--sh)*.2);line-height:1;box-shadow:0 .6vmin 0 rgba(42,34,87,.12),0 1.2vmin 2.4vmin rgba(42,34,87,.15);transform:scale(0);transition:transform .5s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g-feelings .fe-mood.show{transform:scale(1)}
.g-feelings .fe-wrap{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-feelings .fe-card{flex:none;width:var(--cs);height:var(--cs);border-radius:50%;background:radial-gradient(circle at 50% 38%,var(--c1) 0 48%,var(--c2) 100%);box-shadow:inset 0 0 0 calc(var(--cs)*.035) rgba(255,255,255,.9),0 calc(var(--cs)*.045) 0 rgba(42,34,87,.12),0 calc(var(--cs)*.09) calc(var(--cs)*.16) rgba(42,34,87,.14);display:grid;place-items:center;font-size:calc(var(--cs)*.62);line-height:1;transition:opacity .4s,transform .4s;touch-action:none}
.g-feelings .fe-card span{display:block;transform-origin:50% 60%;animation:feelings-bob 3s ease-in-out infinite;animation-delay:var(--d,0s)}
.g-feelings .fe-card.right{box-shadow:inset 0 0 0 calc(var(--cs)*.035) #fff,0 0 0 calc(var(--cs)*.05) #ffd23f,0 calc(var(--cs)*.06) calc(var(--cs)*.2) rgba(255,190,40,.55)}
.g-feelings .fe-card.fade{opacity:.3;transform:scale(.85)}
.g-feelings .fe-card.right.k-happy span{animation:feelings-jump .6s ease-in-out 3}
.g-feelings .fe-card.right.k-sad span{animation:feelings-droop 1.6s ease-in-out 2}
.g-feelings .fe-card.right.k-angry span{animation:feelings-tremble .12s linear 8}
.g-feelings .fe-card.right.k-surprised span{animation:feelings-pop .7s cubic-bezier(.34,1.56,.64,1) 2}
.g-feelings .fe-card.right.k-sleepy span{animation:feelings-rock 1.4s ease-in-out 2}
.g-feelings .fe-card.right.k-laugh span{animation:feelings-tickle .25s ease-in-out 8}
@keyframes feelings-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-4%) rotate(3deg)}}
@keyframes feelings-jump{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-16%) scale(1.06,.96)}70%{transform:translateY(0) scale(1.05,.95)}}
@keyframes feelings-droop{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(6%) rotate(-6deg)}}
@keyframes feelings-tremble{0%,100%{transform:translateX(0)}25%{transform:translateX(-3%) rotate(-2deg)}75%{transform:translateX(3%) rotate(2deg)}}
@keyframes feelings-pop{0%,100%{transform:scale(1)}40%{transform:scale(1.3)}}
@keyframes feelings-rock{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes feelings-tickle{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
@keyframes feelings-fall{from{transform:translateY(-260%) rotate(-160deg)}80%{transform:translateY(0) rotate(0)}90%{transform:translateY(-10%)}to{transform:none}}
@keyframes feelings-tw{0%,100%{opacity:.35;transform:scale(.7)}50%{opacity:1;transform:scale(1.15)}}
@keyframes feelings-away{from{transform:translateX(0) rotate(0)}to{transform:translateX(45%) rotate(14deg)}}
@keyframes feelings-boom{0%{transform:scale(.2);opacity:0}25%{transform:scale(1.25);opacity:1}60%{transform:scale(1);opacity:1}100%{transform:scale(1.1);opacity:0}}
@keyframes feelings-fly{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-45%) rotate(6deg)}}
`);

  // gentle, warm faces; say = a kind word after the right answer
  const FACES = [
    { k: 'happy', e: '😀', n: 'سعيد', d: 'السعيد', c: ['#fff6c4', '#ffd36b'], say: 'يا سلام!' },
    { k: 'sad', e: '😢', n: 'حزين', d: 'الحزين', c: ['#e8f2ff', '#a9cdf5'], say: 'لا تحزن، نحن نحبك!' },
    { k: 'angry', e: '😠', n: 'غاضب', d: 'الغاضب', c: ['#ffe6dc', '#ffad94'], say: 'اهدأ، وخذ نفساً عميقاً.' },
    { k: 'surprised', e: '😲', n: 'متفاجئ', d: 'المتفاجئ', c: ['#f1e6ff', '#cbb0ff'], say: 'واو!' },
    { k: 'sleepy', e: '😴', n: 'نعسان', d: 'النعسان', c: ['#e6eaff', '#b9c2f5'], say: 'تصبح على خير!' },
    { k: 'laugh', e: '😂', n: 'يضحك', d: 'الضاحك', c: ['#ffe6f2', '#ffb5d8'], say: 'ها ها ها!' },
  ];
  const byK = (k) => FACES.find((f) => f.k === k);

  // short situations; a = the feeling, no = feelings that could also fit (never offered as wrong choices)
  // scene items: [emoji, x%, y%, size (× scene height), rotation, animation]
  const SITS = [
    { t: 'سقط الآيس كريم…', s: 'أوه! سقط الآيس كريم. كيف يشعر؟', a: 'sad', no: ['angry', 'surprised'],
      sc: [['🧒', 34, 52, 0.48], ['🍦', 72, 80, 0.2, 150, 'fall']] },
    { t: 'جاءته هدية!', s: 'جاءته هدية جميلة! كيف يشعر؟', a: 'happy', no: ['surprised', 'laugh'],
      sc: [['🧒', 32, 52, 0.48], ['🎁', 72, 68, 0.26, 0, 'jump']] },
    { t: 'حان وقت النوم…', s: 'حان وقت النوم. كيف يشعر؟', a: 'sleepy', no: [], bg: 'linear-gradient(#2c2f7a 0 70%,#4b3f9a 70%)',
      sc: [['🛏️', 50, 66, 0.5], ['🌙', 80, 22, 0.2, 0, 'sway'], ['⭐', 18, 18, 0.1, 0, 'tw'], ['⭐', 36, 10, 0.07, 0, 'tw']] },
    { t: 'أخذوا لعبته!', s: 'أخذ أحدهم لعبته! كيف يشعر؟', a: 'angry', no: ['sad', 'surprised'],
      sc: [['🧒', 32, 52, 0.48], ['🧸', 70, 62, 0.22, 0, 'away']] },
    { t: 'بوم! انفجر البالون!', s: 'بوم! انفجر البالون! كيف يشعر؟', a: 'surprised', no: ['sad', 'angry'],
      sc: [['🧒', 32, 56, 0.48], ['💥', 72, 32, 0.28, 0, 'pop']] },
    { t: 'دغدغة دغدغة!', s: 'دغدغة، دغدغة! كيف يشعر؟', a: 'laugh', no: ['happy', 'surprised'],
      sc: [['🧒', 38, 52, 0.48], ['🪶', 74, 50, 0.2, -30, 'tickle']] },
    { t: 'يلعب مع صديقه!', s: 'يلعب الكرة مع صديقه! كيف يشعر؟', a: 'happy', no: ['laugh', 'surprised'],
      sc: [['🧒', 22, 52, 0.4], ['⚽', 50, 80, 0.14, 0, 'jump'], ['👧', 78, 52, 0.4]] },
    { t: 'طار البالون بعيداً…', s: 'طار البالون بعيداً. كيف يشعر؟', a: 'sad', no: ['angry', 'surprised'],
      sc: [['🧒', 34, 58, 0.48], ['🎈', 72, 30, 0.2, 0, 'fly']] },
  ];

  function giggle(v = 1) {
    const base = rand(620, 760), n = randi(4, 6);
    for (let i = 0; i < n; i++) {
      const f = base * (1 - i * 0.045) * (i % 2 ? 1.06 : 1);
      Sound.tone({ freq: f, type: 'triangle', dur: 0.1, vol: 0.15 * v, attack: 0.012, slide: f * 0.72, delay: i * 0.11 });
      Sound.noise({ dur: 0.06, vol: 0.05 * v, freq: 3000, q: 1.2, delay: i * 0.11 });
    }
  }
  // a sound + little effect that acts out each feeling
  const ACT = {
    happy: (g, x, y) => { Sound.good(); FX.burst(x, y, { emojis: ['💛', '⭐', '✨'], count: 10, speed: 420, g: 300 }); },
    sad: (g, x, y) => {
      Sound.tone({ freq: 523, type: 'triangle', dur: 0.4, vol: 0.18, slide: 440 });
      Sound.tone({ freq: 440, type: 'triangle', dur: 0.6, vol: 0.18, slide: 349, delay: 0.35 });
      FX.burst(x, y, { emojis: ['💧'], count: 4, speed: 200, g: 700, size: [7, 10] });
      g.timeout(() => { FX.floatUp(x, y, ['💖', '💗', '🤗'], 4); Sound.ding(); }, 900);
    },
    angry: (g, x, y) => {
      Sound.noise({ dur: 0.5, vol: 0.28, freq: 220, type: 'lowpass', q: 2 });
      Sound.tone({ freq: 110, type: 'square', dur: 0.4, vol: 0.05, slide: 90 });
      FX.floatUp(x, y - 30, ['💨'], 2);
      g.timeout(() => { Sound.sparkle(); FX.floatUp(x, y, ['💙', '🌸'], 3); }, 1000);
    },
    surprised: (g, x, y) => { Sound.tone({ freq: 300, dur: 0.35, vol: 0.25, slide: 900 }); g.timeout(() => Sound.ding(), 300); FX.burst(x, y, { emojis: ['❗', '✨'], count: 6, speed: 380, g: 300 }); },
    sleepy: (g, x, y) => { Sound.tone({ freq: 480, dur: 0.9, vol: 0.18, slide: 220, attack: 0.15 }); FX.floatUp(x + 30, y - 20, ['💤'], 3); g.timeout(() => Sound.ding(), 900); },
    laugh: (g, x, y) => { giggle(); FX.burst(x, y, { emojis: ['😆', '✨', '💛'], count: 8, speed: 420, g: 300 }); },
  };

  App.register({
    id: 'feelings',
    name: 'المشاعر',
    emoji: '😊',
    colors: ['#ffd98a', '#ffb02e', '#cf7d00'],
    bg: 'radial-gradient(circle at 80% 12%,rgba(255,255,255,.7) 0 6%,transparent 22%),linear-gradient(180deg,#ffeedd 0%,#ffdce6 100%)',
    cat: 'words',
    start(g) {
      const SETS = { faces: 5, sits: 4 };
      let setNo = 0, mode = 'faces', faceRound = 0, streak = 0, wrong = 0, busy = true;
      let target = null, sit = null, cards = [], askT = null, sitBag = [];
      const recent = [];

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const area = el('div', 'fe-area');
      const scene = el('div', 'fe-scene');
      const wrap = el('div', 'fe-wrap');
      area.append(scene, wrap);
      g.root.append(area, q);

      const setQ = (t) => { q.querySelector('.t').textContent = t; };
      const ask = () => {
        if (!target) return;
        g.say(mode === 'faces' ? `أين الوجه ${target.d}؟` : sit.s);
      };

      function layout() {
        const W = area.clientWidth, H = area.clientHeight, n = cards.length || 2;
        if (!W || !H) return;
        const gap = Math.min(W, H) * 0.05;
        let cs;
        if (mode === 'faces') {
          const f = App.fitGrid(n, W, H, gap, 1);
          cs = Math.max(70, Math.min(f.w * 0.92, Math.min(W, H) * 0.7, 280));
          wrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
        } else {
          const sh = Math.max(140, Math.min(H * 0.5, (W * 0.96) / 1.4, 360));
          area.style.setProperty('--sh', sh + 'px');
          area.style.setProperty('--sw', Math.min(W, sh * 1.45) + 'px');
          const rowH = H - sh - gap * 1.5;
          cs = Math.max(70, Math.min(rowH * 0.9, ((W - (n - 1) * gap) / n) * 0.92, 220));
          wrap.style.setProperty('--ww', n * cs + (n - 1) * gap + 2 + 'px');
        }
        wrap.style.setProperty('--cs', cs + 'px');
        wrap.style.setProperty('--gap', gap + 'px');
      }
      g.onResize(layout);

      function buildCards(opts) {
        wrap.innerHTML = '';
        cards = opts.map((f, i) => {
          const b = el('button', 'fe-card', `<span>${f.e}</span>`);
          b.style.setProperty('--c1', f.c[0]);
          b.style.setProperty('--c2', f.c[1]);
          b.style.setProperty('--d', -i * 0.7 + 's');
          b.setAttribute('aria-label', f.n);
          wrap.append(b);
          App.popIn(b, 200 + i * 110);
          const o = { f, b };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(o); });
          return o;
        });
      }

      function buildScene() {
        scene.style.setProperty('--sbg', sit.bg || 'linear-gradient(#fff7e8 0 72%,#ffe0b8 72%)');
        scene.innerHTML = sit.sc.map(([e, x, y, s, r = 0, an = '']) =>
          `<span class="fe-it" style="left:${x}%;top:${y}%;font-size:calc(var(--sh)*${s})"><b style="transform:rotate(${r}deg)"><i class="${an ? 'an-' + an : ''}">${e}</i></b></span>`
        ).join('') + `<div class="fe-mood" style="left:${Math.min(80, sit.sc[0][1] + 20)}%"></div>`;
        App.popIn(scene, 0);
      }

      function nextRound() {
        busy = false; wrong = 0;
        if (askT) { g.clear(askT); askT = null; }
        mode = setNo % 2 ? 'sits' : 'faces';
        g.progress(streak, SETS[mode]);
        let opts;
        if (mode === 'faces') {
          const n = faceRound < 3 ? 2 : faceRound < 8 ? 3 : 4;
          target = pick(FACES.filter((f) => !recent.includes(f)));
          opts = shuffle([target, ...shuffle(FACES.filter((f) => f !== target)).slice(0, n - 1)]);
          scene.hidden = true;
          setQ(`أين الوجه ${target.d}؟`);
        } else {
          if (!sitBag.length) sitBag = shuffle(SITS.filter((s) => s !== sit));
          sit = sitBag.pop();
          target = byK(sit.a);
          opts = shuffle([target, ...shuffle(FACES.filter((f) => f.k !== sit.a && !sit.no.includes(f.k))).slice(0, 2)]);
          scene.hidden = false;
          buildScene();
          setQ(`${sit.t} كيف يشعر؟`);
        }
        recent.push(target);
        if (recent.length > 3) recent.shift();
        buildCards(opts);
        layout();
        Sound.flip();
        askT = g.timeout(() => { askT = null; ask(); }, mode === 'faces' ? 450 : 700);
      }

      function choose(o) {
        if (busy) return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        if (o.f === target) {
          busy = true; streak++;
          if (mode === 'faces') faceRound++;
          o.b.classList.remove('pulse');
          o.b.classList.add('right', 'k-' + target.k);
          cards.forEach((x) => { if (x !== o) x.b.classList.add('fade'); });
          const p = App.center(o.b.getBoundingClientRect());
          ACT[target.k](g, p.x, p.y);
          FX.burst(p.x, p.y, { count: 18, speed: 360, colors: ['#ffd23f', '#ff8fd1', '#ffffff', '#ffb3c7'] });
          if (mode === 'sits') {
            const m = scene.querySelector('.fe-mood');
            if (m) { m.textContent = target.e; m.classList.add('show'); }
            g.say(`نعم! هو ${target.n}. ${target.say}`);
          } else {
            g.say(`نعم! هذا الوجه ${target.n}. ${target.say}`);
          }
          const total = SETS[mode];
          g.progress(streak, total);
          if (streak >= total) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: mode === 'faces' ? '😊' : '🤗', then: () => { setNo++; nextRound(); } }), 2600);
          } else {
            g.timeout(nextRound, 3000);
          }
        } else {
          wrong++;
          App.anim(o.b, 'shake', 550);
          Sound.oops();
          g.say(`هذا الوجه ${o.f.n}`);
          askT = g.timeout(() => { askT = null; ask(); }, 1900);
          if (wrong >= 2) {
            const t = cards.find((x) => x.f === target);
            if (t) t.b.classList.add('pulse');
          }
        }
      }

      scene.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive || busy) return;
        poke();
        Sound.tap();
        ask();
      });

      const poke = g.idle(9000, () => {
        if (busy) return;
        ask();
        const t = cards.find((x) => x.f === target);
        if (t) t.b.classList.add('pulse');
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (!busy) ask(); });
      nextRound();
    },
  });
})();
