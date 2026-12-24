/* 29 — الأضداد: two little scenes (big/small, full/empty…); hear «أين الكبير؟», tap it, then both words are explained */
(() => {
  const { el, pick, shuffle, randi, Sound, FX } = App;

  App.style(`
.g-opposites .op-row{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-opposites .op-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-opposites .op-card{position:relative;flex:none;width:var(--cs);height:var(--cs);font-size:var(--cs);border-radius:.12em;background:#fff;padding:.035em;box-shadow:0 .03em 0 #e3d4f0,0 .06em .1em rgba(42,34,87,.18);transition:transform .4s cubic-bezier(.34,1.56,.64,1),box-shadow .35s;touch-action:none}
.g-opposites .op-card.lit{transform:scale(1.05);box-shadow:0 0 0 .03em #ffd23f,0 .035em 0 .03em #e0a800,0 .05em .16em rgba(255,190,40,.6)}
.g-opposites .op-sc{position:relative;width:100%;height:100%;border-radius:.09em;overflow:hidden;pointer-events:none}
.g-opposites .op-lbl{position:absolute;z-index:3;left:50%;bottom:.06em;padding:0 .45em;border-radius:999px;background:#fff;color:#2a2257;font-size:.12em;font-weight:800;line-height:1.35;white-space:nowrap;box-shadow:0 .08em 0 rgba(42,34,87,.18);transform:translateX(-50%) scale(0);transition:transform .45s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g-opposites .op-card.named .op-lbl{transform:translateX(-50%) scale(1)}
.g-opposites .op-e{position:absolute;left:0;right:0;bottom:15%;text-align:center;line-height:1;display:block;transform-origin:50% 100%;animation:opposites-sway 2.6s ease-in-out infinite}
.g-opposites .sk-grass{background:linear-gradient(#bfe9ff 0 80%,#8fdc6e 80%)}
.g-opposites .sk-paper{background:repeating-linear-gradient(#fffaf0 0 .085em,#e4eefb .085em .092em) 0 0/100% 86% no-repeat,linear-gradient(#fffaf0 0 86%,#e2b98b 86%)}
.g-opposites .op-pencil{position:absolute;left:50%;bottom:14%;width:.15em;margin-left:-.075em;display:flex;flex-direction:column;filter:drop-shadow(.015em .02em 0 rgba(42,34,87,.18));transform-origin:50% 100%;animation:opposites-sway 2.8s ease-in-out infinite}
.g-opposites .op-pencil i{display:block;flex:none}
.g-opposites .op-pencil .tip{height:.15em;background:linear-gradient(#3a2a20 0 26%,#f7d4a6 26%);clip-path:polygon(50% 0,100% 100%,0 100%)}
.g-opposites .op-pencil .bd{flex:1 1 auto;min-height:.06em;position:relative;background:linear-gradient(90deg,#ffb703 0 33%,#ffcf4a 33% 66%,#f0a000 66%)}
.g-opposites .op-pencil .bd::before,.g-opposites .op-pencil .bd::after{content:"";position:absolute;top:.018em;width:.026em;height:.026em;border-radius:50%;background:#2a2257}
.g-opposites .op-pencil .bd::before{left:22%}
.g-opposites .op-pencil .bd::after{right:22%}
.g-opposites .op-pencil .band{height:.035em;background:repeating-linear-gradient(90deg,#b8bfcc 0 .02em,#e3e7ee .02em .04em)}
.g-opposites .op-pencil .er{height:.05em;background:#ff8fab;border-radius:0 0 .03em .03em}
.g-opposites .sk-room{background:linear-gradient(#ffe9d6 0 84%,#e0b58a 84%)}
.g-opposites .op-table{position:absolute;left:17%;right:17%;bottom:14%;height:38%}
.g-opposites .op-table .top{position:absolute;left:-5%;right:-5%;top:0;height:.06em;border-radius:.02em;background:#cf8b4d;box-shadow:0 .02em 0 #8e5a2b}
.g-opposites .op-table .leg{position:absolute;top:.05em;bottom:0;width:.05em;background:#a86b35;border-radius:0 0 .015em .015em}
.g-opposites .op-table .leg.l{left:4%}
.g-opposites .op-table .leg.r{right:4%}
.g-opposites .op-cat{position:absolute;left:0;right:0;text-align:center;font-size:.26em;line-height:1;transform-origin:50% 100%;animation:opposites-sway 2.4s ease-in-out infinite}
.g-opposites .op-cat.over{bottom:calc(52% + .04em)}
.g-opposites .op-cat.under{bottom:15%}
.g-opposites .sk-hot{background:radial-gradient(circle at 25% 22%,#fff3a8 0 12%,rgba(255,243,168,0) 40%),linear-gradient(#ffb347,#ff6b3d)}
.g-opposites .sk-cold{background:linear-gradient(#e9f7ff,#9fd7ff 75%,#ffffff 75%)}
.g-opposites .op-sun{position:absolute;top:6%;left:6%;font-size:.3em;line-height:1;animation:opposites-spin 12s linear infinite}
.g-opposites .op-mid{position:absolute;left:0;right:0;bottom:16%;text-align:center;font-size:.42em;line-height:1;transform-origin:50% 100%;animation:opposites-sway 2.2s ease-in-out infinite}
.g-opposites .op-heat{position:absolute;right:8%;bottom:30%;width:.26em;height:.3em;animation:opposites-heat 1.6s ease-in infinite}
.g-opposites .op-heat path{fill:none;stroke:rgba(255,255,255,.85);stroke-width:4;stroke-linecap:round}
.g-opposites .op-flake{position:absolute;top:-12%;font-size:.09em;line-height:1;font-style:normal;animation:opposites-snow 3.2s linear infinite}
.g-opposites .op-side{position:absolute;right:6%;bottom:22%;font-size:.2em;line-height:1}
.g-opposites .sk-day{background:linear-gradient(#5ec2ff,#cdf0ff)}
.g-opposites .sk-night{background:linear-gradient(#141a4a,#3c2f8a)}
.g-opposites .op-hill{position:absolute;left:-15%;right:-15%;bottom:-32%;height:58%;border-radius:50%;background:#7fd66e}
.g-opposites .sk-night .op-hill{background:#2d6a4f}
.g-opposites .op-sky{position:absolute;top:7%;right:9%;font-size:.28em;line-height:1}
.g-opposites .op-cloud{position:absolute;top:16%;left:8%;font-size:.2em;line-height:1;animation:opposites-drift 4s ease-in-out infinite alternate}
.g-opposites .op-house{position:absolute;left:0;right:0;bottom:16%;text-align:center;font-size:.26em;line-height:1}
.g-opposites .sk-night .op-house{filter:brightness(.7)}
.g-opposites .op-tw{position:absolute;font-size:.08em;line-height:1;font-style:normal;animation:opposites-tw 1.6s ease-in-out infinite}
.g-opposites .sk-happy{background:radial-gradient(circle,#fff6c2 0 45%,#ffd86b 100%)}
.g-opposites .sk-sad{background:radial-gradient(circle,#eef5ff 0 45%,#a9c8ef 100%)}
.g-opposites .op-face{position:absolute;left:0;right:0;top:50%;margin-top:-.5em;text-align:center;font-size:.56em;line-height:1}
.g-opposites .op-face.up{animation:opposites-bounce 1.1s ease-in-out infinite}
.g-opposites .op-face.down{animation:opposites-droop 3s ease-in-out infinite}
.g-opposites .sk-wall{background:radial-gradient(rgba(255,255,255,.55) 0 .012em,transparent .016em) 0 0/.08em .08em,linear-gradient(#cfe8ff 0 86%,#b98a5e 86%)}
.g-opposites .op-door{position:absolute;left:50%;bottom:14%;width:.4em;height:.64em;margin-left:-.2em;border:.025em solid #8e5a2b;border-bottom:0;border-radius:.03em .03em 0 0;background:linear-gradient(#fff6c4,#ffd36b);-webkit-perspective:1.4em;perspective:1.4em}
.g-opposites .op-door .in{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;overflow:hidden}
.g-opposites .op-door .in span{font-size:.22em;line-height:1;margin-bottom:.03em}
.g-opposites .op-door .panel{position:absolute;inset:0;background:linear-gradient(90deg,#d99a5e,#c07a3f);transform-origin:100% 50%;box-shadow:inset 0 0 0 .01em rgba(0,0,0,.12)}
.g-opposites .op-door .panel::before,.g-opposites .op-door .panel::after{content:"";position:absolute;left:16%;right:16%;border-radius:.015em;box-shadow:inset 0 0 0 .01em rgba(0,0,0,.2)}
.g-opposites .op-door .panel::before{top:8%;height:36%}
.g-opposites .op-door .panel::after{bottom:8%;height:40%}
.g-opposites .op-door .knob{position:absolute;left:9%;top:52%;width:.045em;height:.045em;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff6c4,#e0a800)}
.g-opposites .op-door.open .panel{transform:rotateY(-72deg)}
.g-opposites .sk-kitchen{background:linear-gradient(#e2f6ec 0 76%,#f2c38b 76%)}
.g-opposites .op-cup{position:absolute;left:50%;bottom:16%;width:.34em;height:.5em;margin-left:-.17em}
.g-opposites .op-cup .straw{position:absolute;left:50%;bottom:22%;width:.035em;height:.56em;border-radius:.02em;background:repeating-linear-gradient(#ff4d6d 0 .05em,#fff .05em .1em);transform:rotate(14deg);transform-origin:50% 100%}
.g-opposites .op-cup .glass{position:absolute;inset:0;border:.02em solid rgba(255,255,255,.95);border-top-width:.012em;border-radius:.02em .02em .08em .08em;background:rgba(200,235,255,.45);overflow:hidden;box-shadow:0 0 0 .006em rgba(42,34,87,.22),0 .03em .05em rgba(42,34,87,.15)}
.g-opposites .op-cup .juice{position:absolute;left:0;right:0;bottom:0;height:80%;background:radial-gradient(circle,rgba(255,255,255,.7) 0 .01em,transparent .014em) 0 0/.07em .09em,linear-gradient(#ffc24a,#ff9019)}
.g-opposites .op-cup .juice::before{content:"";position:absolute;left:0;right:0;top:-.02em;height:.04em;border-radius:50%;background:#ffd77a}
.g-opposites .sk-road{background:linear-gradient(#c9f0ff 0 70%,#8fdc6e 70% 75%,#ead3a6 75%)}
.g-opposites .op-run{position:absolute;left:0;bottom:12%;width:.4em;height:.34em;animation:opposites-run 1.3s linear infinite}
.g-opposites .op-run.slow{animation-duration:8s}
.g-opposites .op-run span{position:absolute;left:.03em;bottom:0;font-size:.33em;line-height:1;display:block}
.g-opposites .op-run.fast span{animation:opposites-hop .32s ease-in-out infinite}
.g-opposites .op-run.slow span{animation:opposites-crawl 1.6s ease-in-out infinite}
.g-opposites .op-run .lines{position:absolute;left:.35em;top:22%;width:.16em;height:50%;background:repeating-linear-gradient(transparent 0 .025em,rgba(255,255,255,.95) .025em .045em);border-radius:.02em}
@keyframes opposites-sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
@keyframes opposites-spin{to{transform:rotate(360deg)}}
@keyframes opposites-heat{from{transform:translateY(30%);opacity:0}30%{opacity:1}to{transform:translateY(-60%);opacity:0}}
@keyframes opposites-snow{from{transform:translateY(0) rotate(0)}to{transform:translateY(1300%) rotate(200deg)}}
@keyframes opposites-drift{from{transform:translateX(0)}to{transform:translateX(30%)}}
@keyframes opposites-tw{0%,100%{opacity:.3;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}
@keyframes opposites-bounce{0%,100%{transform:translateY(0) rotate(0)}30%{transform:translateY(-10%) rotate(-6deg)}60%{transform:translateY(0) rotate(4deg)}}
@keyframes opposites-droop{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(5%) rotate(2deg)}}
@keyframes opposites-run{from{transform:translateX(1em)}to{transform:translateX(-.5em)}}
@keyframes opposites-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-28%)}}
@keyframes opposites-crawl{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-4%) rotate(-3deg)}}
`);

  const HEAT = '<svg class="op-heat" viewBox="0 0 60 70"><path d="M12 68 C4 58 20 48 12 36 C4 24 20 14 12 2"/><path d="M30 68 C22 58 38 48 30 36 C22 24 38 14 30 2"/><path d="M48 68 C40 58 56 48 48 36 C40 24 56 14 48 2"/></svg>';
  const flakes = () => [8, 30, 55, 78].map((x, i) => `<i class="op-flake" style="left:${x}%;animation-delay:${-i * 0.8}s">❄️</i>`).join('');
  const twinkles = () => [[12, 14], [34, 8], [58, 22], [22, 34], [48, 40]].map(([x, y], i) => `<i class="op-tw" style="left:${x}%;top:${y}%;animation-delay:${-i * 0.35}s">⭐</i>`).join('');

  // each pair: two words, how to ask, how to describe one side, and a little scene per side (0 / 1)
  const PAIRS = [
    { w: ['كبير', 'صغير'], v: () => pick(['🐘', '🐻', '🎈', '🐶', '🦁']),
      sc: (i, v) => `<div class="op-sc sk-grass"><span class="op-e" style="font-size:${i ? 0.24 : 0.6}em">${v}</span></div>` },
    { w: ['طويل', 'قصير'], q: ['أين القلم الطويل؟', 'أين القلم القصير؟'],
      sc: (i) => `<div class="op-sc sk-paper"><div class="op-pencil" style="height:${i ? 32 : 76}%"><i class="tip"></i><i class="bd"></i><i class="band"></i><i class="er"></i></div></div>` },
    { w: ['فوق', 'تحت'], q: ['أين القطة فوق الطاولة؟', 'أين القطة تحت الطاولة؟'], is: (j) => (j ? 'هذه تحت' : 'هذه فوق'),
      sc: (i) => `<div class="op-sc sk-room"><div class="op-table"><i class="top"></i><i class="leg l"></i><i class="leg r"></i></div><span class="op-cat ${i ? 'under' : 'over'}">🐱</span></div>` },
    { w: ['حار', 'بارد'],
      sc: (i) => (i
        ? `<div class="op-sc sk-cold">${flakes()}<span class="op-side">⛄</span><span class="op-mid">🥶</span></div>`
        : `<div class="op-sc sk-hot"><span class="op-sun">☀️</span>${HEAT}<span class="op-mid">🥵</span></div>`) },
    { w: ['نهار', 'ليل'],
      sc: (i) => (i
        ? `<div class="op-sc sk-night">${twinkles()}<span class="op-sky">🌙</span><div class="op-hill"></div><span class="op-house">🏠</span></div>`
        : `<div class="op-sc sk-day"><span class="op-sky">☀️</span><span class="op-cloud">☁️</span><div class="op-hill"></div><span class="op-house">🏠</span></div>`) },
    { w: ['سعيد', 'حزين'],
      sc: (i) => (i
        ? '<div class="op-sc sk-sad"><span class="op-face down">😢</span></div>'
        : '<div class="op-sc sk-happy"><span class="op-face up">😄</span></div>') },
    { w: ['مفتوح', 'مغلق'], q: ['أين الباب المفتوح؟', 'أين الباب المغلق؟'],
      sc: (i) => `<div class="op-sc sk-wall"><div class="op-door${i ? '' : ' open'}"><div class="in"><span>🧸</span></div><div class="panel"><i class="knob"></i></div></div></div>` },
    { w: ['ممتلئ', 'فارغ'], q: ['أين الكوب الممتلئ؟', 'أين الكوب الفارغ؟'],
      sc: (i) => `<div class="op-sc sk-kitchen"><div class="op-cup"><i class="straw"></i><div class="glass">${i ? '' : '<i class="juice"></i>'}</div></div></div>` },
    { w: ['سريع', 'بطيء'], is: (j) => (j ? 'السلحفاة بطيئة' : 'الأرنب سريع'),
      sc: (i) => (i
        ? '<div class="op-sc sk-road"><div class="op-run slow"><span>🐢</span></div></div>'
        : '<div class="op-sc sk-road"><div class="op-run fast"><span>🐇</span><i class="lines"></i></div></div>') },
  ];
  const Q = (p, i) => (p.q ? p.q[i] : `أين ال${p.w[i]}؟`);
  const IS = (p, j) => (p.is ? p.is(j) : `هذا ${p.w[j]}`);
  const EX = (p, i) => `${IS(p, i)}، و${IS(p, 1 - i)}`;

  App.register({
    id: 'opposites',
    name: 'الأضداد',
    emoji: '↔️',
    colors: ['#bcaaff', '#7a5cff', '#4f35c4'],
    bg: 'linear-gradient(135deg,#fff3c4 0%,#ffe0f0 50%,#d8ecff 100%)',
    cat: 'words',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g, { set: 'opp', key: (a) => a.w });
      const ASKS = PAIRS.flatMap((p) => p.w.map((w, i) => ({ p, i, w })));
      let streak = 0, busy = true, pair = null, askI = 0, cards = [], askT = null;

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const row = el('div', 'op-row');
      const wrap = el('div', 'op-wrap');
      row.append(wrap);
      g.root.append(row, q);

      const ask = (L.repeat = () => { if (pair) g.say(Q(pair, askI)); });

      function layout() {
        const W = row.clientWidth, H = row.clientHeight;
        if (!W || !H) return;
        const gap = Math.min(W, H) * 0.06;
        const f = App.fitGrid(2, W, H, gap, 1);
        const cs = Math.max(120, Math.min(f.w * 0.96, 400));
        wrap.style.setProperty('--cs', cs + 'px');
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--ww', f.cols * cs + (f.cols - 1) * gap + 2 + 'px');
      }
      g.onResize(layout);

      function next() {
        busy = false;
        const a = L.next(ASKS.filter((x) => x.p !== pair));
        pair = a.p;
        askI = a.i;
        const v = pair.v ? pair.v() : null;
        wrap.innerHTML = '';
        cards = shuffle([0, 1]).map((i, n) => {
          const b = el('button', 'op-card', pair.sc(i, v) + `<span class="op-lbl">${pair.w[i]}</span>`);
          b.setAttribute('aria-label', pair.w[i]);
          wrap.append(b);
          App.popIn(b, n * 120);
          const o = { i, b };
          b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(o); });
          return o;
        });
        layout();
        q.querySelector('.t').textContent = Q(pair, askI);
        Sound.flip();
        askT = g.timeout(() => { askT = null; ask(); }, 450);
      }

      function choose(o) {
        if (busy) return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        if (o.i === askI) {
          busy = true; if (L.good()) streak++;
          const other = cards.find((c) => c !== o);
          o.b.classList.remove('pulse');
          o.b.classList.add('lit', 'named');
          const p = App.center(o.b.getBoundingClientRect());
          Sound.good();
          FX.burst(p.x, p.y, { count: 28 });
          g.say(EX(pair, askI));
          g.timeout(() => {
            o.b.classList.remove('lit');
            other.b.classList.add('lit', 'named');
            Sound.ding();
          }, 1400);
          g.timeout(() => other.b.classList.remove('lit'), 2800);
          g.progress(streak, SET);
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ then: () => { g.progress(0, SET); next(); } }), 3300);
          } else {
            g.timeout(next, 3700);
          }
        } else {
          const wrong = L.bad({ w: pair.w[o.i] });
          App.anim(o.b, 'shake', 550);
          o.b.classList.add('named');
          Sound.oops();
          g.say(IS(pair, o.i));
          askT = g.timeout(() => { askT = null; ask(); }, 1900);
          if (wrong >= 2) {
            const t = cards.find((c) => c.i === askI);
            if (t) t.b.classList.add('pulse');
          }
        }
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        ask();
        const t = cards.find((c) => c.i === askI);
        if (t) t.b.classList.add('pulse');
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (!busy) ask(); });
      g.progress(0, SET);
      next();
    },
  });
})();
