/* 43 — ابحث وجد: a busy themed scene; find the thing shown in the magnifying glass (3 per scene) */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-ispy{--qh:clamp(64px,12.5vmin,112px)}
.g-ispy .is-scene{position:absolute;inset:0;z-index:0;transition:opacity .5s}
.g-ispy .is-scene.park{background:radial-gradient(ellipse 18% 9% at 80% 74%,#8fdcff 0 62%,#5ab8ef 64% 98%,transparent 100%),radial-gradient(circle at 8% 19%,#fff6c0 0 2.6%,#ffd23f 2.8% 4.2%,transparent 4.6%),repeating-linear-gradient(100deg,rgba(255,255,255,.09) 0 5vmin,transparent 5vmin 10vmin),linear-gradient(180deg,#9fdcff 0 26%,#c4f19a 26% 27.5%,#8fdc6e 27.5% 100%)}
.g-ispy .is-scene.beach{background:radial-gradient(circle at 8% 16%,#fff6c0 0 2.6%,#ffd23f 2.8% 4.2%,transparent 4.6%),radial-gradient(rgba(214,160,70,.28) 1.5px,transparent 2px) 0 0/22px 22px,linear-gradient(180deg,#a8e2ff 0 20%,#56c8f5 20% 36%,#ffffff 36% 37.5%,#ffe6ad 37.5% 100%)}
.g-ispy .is-scene.kitchen{background:linear-gradient(180deg,transparent 0 34%,#c98d55 34% 37%,transparent 37%),repeating-conic-gradient(#fffaf2 0 25%,#ffe7ee 0 50%) 0 0/9vmin 9vmin,#fff}
.g-ispy .is-scene.kitchen::after{content:"";position:absolute;left:0;right:0;bottom:0;top:37%;background:repeating-linear-gradient(90deg,rgba(0,0,0,.05) 0 2px,transparent 2px 14vmin),linear-gradient(180deg,#f6d6a8,#ebc48e)}
.g-ispy .is-scene.space{background:radial-gradient(circle,rgba(255,255,255,.95) 0 1px,transparent 1.6px) 0 0/53px 61px,radial-gradient(circle,rgba(255,255,255,.7) 0 1px,transparent 1.6px) 17px 29px/89px 83px,radial-gradient(circle at 80% 25%,rgba(170,120,255,.45) 0 6%,transparent 26%),radial-gradient(circle at 15% 80%,rgba(80,170,255,.35) 0 6%,transparent 28%),linear-gradient(180deg,#0f1440 0%,#2b1b5e 60%,#432272 100%)}
.g-ispy .is-ask{position:absolute;z-index:6;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .8em .12em .25em;font-weight:800;font-size:clamp(22px,5.2vmin,46px);box-shadow:0 .9vmin 0 rgba(42,34,87,.16),0 2vmin 4vmin rgba(42,34,87,.16)}
.g-ispy .is-ask:active{transform:translateX(-50%) scale(.96)}
.g-ispy .is-ask .spk{font-size:.72em}
.g-ispy .is-lens{position:relative;width:1.9em;height:1.9em;flex:none;margin:.1em 0}
.g-ispy .is-lens::before{content:"";position:absolute;z-index:0;width:.34em;height:.95em;right:-.16em;bottom:-.48em;border-radius:.2em;background:linear-gradient(90deg,#8a4b1f,#c67a3c);transform:rotate(-45deg);transform-origin:50% 0}
.g-ispy .is-glass{position:absolute;z-index:1;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#eaf7ff 60%,#cfeaff 100%);box-shadow:inset 0 0 0 .14em #4a4f6a,inset 0 0 0 .2em #9aa3c6,0 .08em .2em rgba(0,0,0,.2);display:grid;place-items:center;overflow:hidden}
.g-ispy .is-glass span{display:block;font-size:1.15em;line-height:1}
.g-ispy .is-glass span.pop{animation:ispy-pop .5s cubic-bezier(.34,1.56,.64,1)}
.g-ispy .is-glass::after{content:"";position:absolute;left:18%;top:14%;width:26%;height:16%;border-radius:50%;background:rgba(255,255,255,.75);transform:rotate(-30deg)}
.g-ispy .is-lens.found .is-glass{box-shadow:inset 0 0 0 .14em #2fbf55,inset 0 0 0 .2em #9ff0b4,0 0 .5em #3ddc84}
.g-ispy .is-play{position:absolute;z-index:2;top:calc(var(--top) + var(--qh));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-ispy .is-it{position:absolute;display:grid;place-items:center;line-height:1;cursor:pointer;border-radius:50%}
.g-ispy .is-it .v{position:relative;z-index:1;display:block;transform:rotate(var(--r,0deg));filter:drop-shadow(0 .5vmin 0 rgba(42,34,87,.18));transition:transform .3s}
.g-ispy .is-it.wig .v{animation:ispy-wig .55s ease}
.g-ispy .is-it.found{z-index:3}
.g-ispy .is-it.found::before{content:"";position:absolute;inset:-12%;border-radius:50%;background:radial-gradient(circle,rgba(255,240,150,.95) 0 45%,rgba(255,210,63,.55) 62%,transparent 72%);animation:ispy-halo 1.6s ease-in-out infinite alternate}
.g-ispy .is-it.found .v{animation:ispy-found .8s cubic-bezier(.34,1.56,.64,1) both}
.g-ispy .is-it.hint::before{content:"";position:absolute;inset:-18%;border-radius:50%;border:.7vmin solid #fff;box-shadow:0 0 3vmin 1vmin rgba(255,255,255,.8);animation:ispy-ping 1s ease-out infinite}
.g-ispy .is-it.hint .v{animation:pulse .8s ease-in-out infinite}
.g-ispy .is-play.out .is-it{opacity:0;transform:scale(.4);transition:opacity .35s,transform .35s}
@keyframes ispy-pop{from{transform:scale(0) rotate(-30deg)}to{transform:none}}
@keyframes ispy-wig{0%,100%{transform:rotate(var(--r,0deg))}20%{transform:rotate(calc(var(--r,0deg) - 16deg))}40%{transform:rotate(calc(var(--r,0deg) + 14deg))}60%{transform:rotate(calc(var(--r,0deg) - 10deg))}80%{transform:rotate(calc(var(--r,0deg) + 6deg))}}
@keyframes ispy-found{0%{transform:rotate(var(--r,0deg)) scale(1)}40%{transform:rotate(-10deg) scale(1.45)}100%{transform:rotate(0) scale(1.18)}}
@keyframes ispy-halo{from{transform:scale(.92);opacity:.8}to{transform:scale(1.08);opacity:1}}
@keyframes ispy-ping{from{transform:scale(.8);opacity:1}to{transform:scale(1.35);opacity:0}}
`);

  // [emoji, definite name, feminine]
  const SCENES = [
    { id: 'park', e: '🌳', items: [
      ['🦆', 'البطة', 1], ['🐿️', 'السنجاب', 0], ['🐶', 'الكلب', 0], ['🦋', 'الفراشة', 1], ['🌳', 'الشجرة', 1], ['🌷', 'الزهرة', 1],
      ['🐝', 'النحلة', 1], ['🐞', 'الدعسوقة', 1], ['⚽', 'الكرة', 1], ['🎈', 'البالون', 0], ['🐦', 'العصفور', 0], ['🍄', 'الفطر', 0],
      ['🐌', 'الحلزون', 0], ['🚲', 'الدراجة', 1], ['🐰', 'الأرنب', 0], ['🐢', 'السلحفاة', 1], ['🍦', 'الآيس كريم', 0], ['🐱', 'القطة', 1],
      ['🪁', 'الطائرة الورقية', 1], ['🌻', 'زهرة الشمس', 1], ['🐛', 'الدودة', 1], ['🧺', 'السلة', 1] ] },
    { id: 'beach', e: '🏖️', items: [
      ['🦀', 'السلطعون', 0], ['🐚', 'الصدفة', 1], ['⛱️', 'المظلة', 1], ['🐠', 'السمكة', 1], ['🐬', 'الدلفين', 0], ['🐙', 'الأخطبوط', 0],
      ['🌴', 'النخلة', 1], ['⛵', 'القارب', 0], ['🐢', 'السلحفاة', 1], ['🐳', 'الحوت', 0], ['🏐', 'الكرة', 1], ['🪣', 'الدلو', 0],
      ['🍉', 'البطيخة', 1], ['🕶️', 'النظارة', 1], ['🦭', 'الفقمة', 1], ['🦩', 'طائر الفلامنغو', 0], ['☀️', 'الشمس', 1], ['🍦', 'الآيس كريم', 0],
      ['🧢', 'القبعة', 1], ['🐧', 'البطريق', 0], ['⭐', 'النجمة', 1] ] },
    { id: 'kitchen', e: '🍳', items: [
      ['🍎', 'التفاحة', 1], ['🍌', 'الموزة', 1], ['🥕', 'الجزرة', 1], ['🧀', 'الجبنة', 1], ['🥚', 'البيضة', 1], ['🍞', 'الخبز', 0],
      ['🥛', 'الحليب', 0], ['🍳', 'المقلاة', 1], ['🥄', 'الملعقة', 1], ['🍇', 'العنب', 0], ['🍓', 'الفراولة', 1], ['🥦', 'البروكلي', 0],
      ['🍅', 'الطماطم', 1], ['🍪', 'البسكويت', 0], ['🧁', 'الكعكة', 1], ['🫖', 'الإبريق', 0], ['🍯', 'العسل', 0], ['🥒', 'الخيار', 0],
      ['🍋', 'الليمونة', 1], ['🍊', 'البرتقالة', 1], ['🌽', 'الذرة', 1], ['🍐', 'الكمثرى', 1], ['🥐', 'الكرواسون', 0], ['🍉', 'البطيخة', 1] ] },
    { id: 'space', e: '🚀', items: [
      ['🚀', 'الصاروخ', 0], ['🌙', 'الهلال', 0], ['⭐', 'النجمة', 1], ['🪐', 'الكوكب', 0], ['🛸', 'الصحن الطائر', 0], ['🌍', 'الأرض', 1], ['☀️', 'الشمس', 1], ['🛰️', 'القمر الصناعي', 0], ['👨‍🚀', 'رائد الفضاء', 0], ['🔭', 'التلسكوب', 0], ['🌕', 'القمر', 0],
      ['🤖', 'الروبوت', 0], ['🌠', 'الشهاب', 0], ['🧭', 'البوصلة', 1], ['🪨', 'الصخرة', 1], ['💎', 'الجوهرة', 1] ] },
  ];
  const ind = (n) => n.replace(/(^|\s)ال/g, '$1');

  App.register({
    id: 'ispy',
    name: 'ابحث وجد',
    emoji: '🔍',
    colors: ['#ffd36b', '#ffb703', '#c98400'],
    bg: '#9fdcff',
    cat: 'logic',
    start(g) {
      const L = App.Learn.start(g, { set: 'pic', key: (it) => it.e, name: (it) => it.n });
      let slips = 0, order = [], scene = null, items = [], targets = [], tIdx = 0, target = null;
      let busy = true, idleN = 0, askT = null, lastScene = null;
      const sceneEl = el('div', 'is-scene');
      const play = el('div', 'is-play');
      const ask = el('button', 'is-ask', '<span class="is-lens"><span class="is-glass"><span></span></span></span><span class="t"></span><span class="spk">🔊</span>');
      g.root.append(sceneEl, play, ask);
      const lens = ask.querySelector('.is-lens');
      const glassE = ask.querySelector('.is-glass span');
      const askText = ask.querySelector('.t');

      const sayAsk = (L.repeat = () => { if (target) g.say(`أين ${target.n}؟`); });

      // place items at random spots, keeping them apart (shrinks a little if it can't fit them all)
      function scatter() {
        const W = play.clientWidth, H = play.clientHeight;
        if (!W || !H) return;
        let s = Math.max(50, Math.min(124, Math.sqrt((W * H) / items.length) * 0.56));
        for (let attempt = 0; attempt < 8; attempt++) {
          const pts = [];
          let ok = true;
          for (const it of items) {
            const sz = s * it.k;
            let best = null, bestGap = -1e9;
            for (let t = 0; t < 220; t++) {
              const x = rand(sz / 2, W - sz / 2), y = rand(sz / 2, H - sz / 2);
              let gm = 1e9;
              for (const p of pts) gm = Math.min(gm, Math.hypot(p.x - x, p.y - y) - (p.sz + sz) / 2);
              if (gm > bestGap) { bestGap = gm; best = { x, y, sz }; }
              if (gm > s * 0.12) break;
            }
            if (bestGap < s * 0.02) { ok = false; break; }
            pts.push(best);
          }
          if (ok || attempt === 7) {
            items.forEach((it, i) => {
              const p = pts[i] || { x: rand(s / 2, W - s / 2), y: rand(s / 2, H - s / 2), sz: s * it.k };
              it.node.style.width = it.node.style.height = p.sz + 'px';
              it.node.style.fontSize = p.sz * 0.82 + 'px';
              it.node.style.left = p.x - p.sz / 2 + 'px';
              it.node.style.top = p.y - p.sz / 2 + 'px';
            });
            return;
          }
          s *= 0.9;
        }
      }

      function newScene() {
        busy = true; tIdx = 0; slips = 0;
        if (!order.length) order = shuffle(SCENES.filter((s) => s !== lastScene));
        scene = order.shift();
        lastScene = scene;
        const n = Math.min(scene.items.length, 10 + Math.floor(L.step / 3) * 2, 20);
        sceneEl.className = 'is-scene ' + scene.id;
        play.classList.remove('out');
        play.innerHTML = '';
        items = shuffle(scene.items).slice(0, n).map(([e, name, f], i) => {
          const node = el('button', 'is-it', `<span class="v">${e}</span>`);
          node.setAttribute('aria-label', name);
          node.style.setProperty('--r', rand(-16, 16).toFixed(0) + 'deg');
          const it = { e, n: name, f, node, k: rand(0.88, 1.1), found: false };
          node.addEventListener('pointerdown', (ev) => { ev.preventDefault(); if (g.alive) tapIt(it); });
          play.append(node);
          return it;
        });
        scatter();
        items.forEach((it, i) => App.popIn(it.node.firstChild, i * 45));
        targets = L.some(items, 3);
        g.progress(0, 3);
        Sound.whoosh();
        g.timeout(nextTarget, 400 + items.length * 45);
      }

      function nextTarget() {
        target = targets[tIdx];
        L.ask(target);
        idleN = 0;
        lens.classList.remove('found');
        glassE.textContent = target.e;
        glassE.classList.remove('pop'); void glassE.offsetWidth; glassE.classList.add('pop');
        askText.textContent = `أين ${target.n}؟`;
        Sound.tone({ freq: 660, slide: 990, dur: 0.18, vol: 0.14, type: 'triangle' });
        busy = false;
        sayAsk();
        poke();
      }

      function tapIt(it) {
        if (busy) return;
        poke();
        if (askT) g.clear(askT);
        const p = App.center(it.node.getBoundingClientRect());
        if (it === target) {
          busy = true;
          L.good();
          it.found = true;
          it.node.classList.remove('hint');
          it.node.classList.add('found');
          lens.classList.add('found');
          Sound.sparkle();
          g.timeout(() => Sound.good(), 150);
          FX.burst(p.x, p.y, { count: 26, colors: ['#ffd23f', '#ffffff', '#ff8fd1', '#4dabff'] });
          FX.ring(p.x, p.y, '#fff', it.node.offsetWidth * 1.6);
          for (let i = 0; i < 6; i++) g.timeout(() => FX.sparkle(p.x + rand(-30, 30), p.y + rand(-30, 30), '#ffd23f'), i * 70);
          g.say(`${ind(it.n)}! ${g.cheer()}`);
          tIdx++;
          g.progress(tIdx, 3);
          if (tIdx >= 3) {
            g.timeout(() => g.celebrate({ prize: slips < 4, emoji: scene.e, then: () => { play.classList.add('out'); g.timeout(newScene, 400); } }), 1500);
          } else {
            g.timeout(nextTarget, 1900);
          }
          return;
        }
        if (it.found) { Sound.tap(); g.say(ind(it.n)); return; }
        const wrong = L.bad(it);
        slips++;
        it.node.classList.remove('wig'); void it.node.offsetWidth; it.node.classList.add('wig');
        g.timeout(() => it.node.classList.remove('wig'), 600);
        Sound.tone({ freq: 300, slide: 460, dur: 0.18, vol: 0.16, type: 'triangle' });
        g.say(`${it.f ? 'هذه' : 'هذا'} ${ind(it.n)}`);
        askT = g.timeout(sayAsk, 1600);
        if (wrong >= 3) target.node.classList.add('hint');
      }

      const poke = g.idle(10000, () => {
        if (busy || !target) return;
        idleN++;
        sayAsk();
        App.anim(lens, 'shake', 500);
        if (idleN >= 2) target.node.classList.add('hint');
      });

      ask.addEventListener('click', () => { Sound.tap(); sayAsk(); });
      g.onResize(scatter);
      g.timeout(newScene, 50);
    },
  });
})();
