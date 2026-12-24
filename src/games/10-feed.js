/* 10 — أطعم الحيوان: work out what the hungry animal eats and drag it to its mouth */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-feed .fd-stage{position:absolute;left:var(--side);right:var(--side);top:var(--top);height:calc((100% - var(--top) - var(--bot)) * .56);display:flex;align-items:center;justify-content:center}
.g-feed .fd-animal{position:relative;z-index:0;font-size:var(--as);line-height:1;cursor:pointer}
.g-feed .fd-animal .a{display:block;transform-origin:50% 90%;filter:drop-shadow(0 1.4vmin 0 rgba(42,34,87,.15))}
.g-feed .fd-animal .a.idle{animation:fd-breathe 2.2s ease-in-out infinite}
.g-feed .fd-animal .a.chomp{animation:fd-chomp .5s ease-in-out 3}
.g-feed .fd-animal .a.nope{animation:fd-nope .6s ease-in-out}
.g-feed .fd-animal .a.enter{animation:fd-enter .7s cubic-bezier(.34,1.56,.64,1)}
.g-feed .fd-think{position:absolute;top:-4%;left:88%;width:calc(var(--as)*.62);aspect-ratio:1.15;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:calc(var(--as)*.3);font-weight:800;color:#a66bff;box-shadow:0 1vmin 2vmin rgba(42,34,87,.15)}
.g-feed .fd-think::before,.g-feed .fd-think::after{content:"";position:absolute;border-radius:50%;background:#fff}
.g-feed .fd-think::before{width:22%;height:20%;left:-6%;bottom:-6%}
.g-feed .fd-think::after{width:11%;height:10%;left:-16%;bottom:-18%}
.g-feed .fd-think .hint{opacity:.55}
.g-feed .fd-plate{position:absolute;left:50%;bottom:-6%;width:calc(var(--as)*1.2);height:calc(var(--as)*.22);margin-left:calc(var(--as)*-.6);border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#fff 0 55%,#e8e0f5 56% 100%);box-shadow:0 .8vmin 0 rgba(42,34,87,.12);z-index:-1}
.g-feed .fd-table{position:absolute;left:0;right:0;bottom:0;height:calc((100% - var(--top) - var(--bot)) * .44 + var(--bot));background:repeating-conic-gradient(#ff8a8a 0 25%,#fff4f4 0 50%) 0 0/9vmin 9vmin;box-shadow:inset 0 1.4vmin 0 rgba(255,255,255,.5),0 -1vmin 3vmin rgba(42,34,87,.12)}
.g-feed .fd-foods{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - var(--bot)) * .40);display:flex;align-items:center;justify-content:space-evenly}
.g-feed .fd-food{position:relative;z-index:0;width:var(--fs);height:var(--fs);display:grid;place-items:center;font-size:calc(var(--fs)*.72);line-height:1;touch-action:none;cursor:grab}
.g-feed .fd-food::before{content:"";position:absolute;left:4%;right:4%;bottom:2%;height:30%;border-radius:50%;background:radial-gradient(ellipse at 50% 40%,#fff 0 55%,#efe6ff 56%);box-shadow:0 .6vmin 0 rgba(42,34,87,.15);z-index:-1}
.g-feed .fd-food .v{display:block;filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.15))}
.g-feed .fd-food.hint .v{animation:pulse .8s ease-in-out infinite}
.g-feed .fd-food.eaten{opacity:0;transition:opacity .25s .3s}
@keyframes fd-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.97)}}
@keyframes fd-chomp{0%,100%{transform:scale(1,1)}50%{transform:scale(1.12,.88)}}
@keyframes fd-nope{20%{transform:rotate(-14deg)}40%{transform:rotate(14deg)}60%{transform:rotate(-10deg)}80%{transform:rotate(8deg)}}
@keyframes fd-enter{from{transform:translateY(40%) scale(.3);opacity:0}to{transform:none;opacity:1}}
`);

  const PAIRS = [
    { a: '🐰', n: 'الأرنب', food: '🥕', fn: 'الجزر', no: ['🌿'] },
    { a: '🐵', n: 'القرد', food: '🍌', fn: 'الموز', no: [] },
    { a: '🐶', n: 'الكلب', food: '🦴', fn: 'العظمة', no: [] },
    { a: '🐱', n: 'القطة', f: 1, food: '🐟', fn: 'السمك', no: [] },
    { a: '🐝', n: 'النحلة', f: 1, food: '🌻', fn: 'الزهور', no: ['🍯'] },
    { a: '🐭', n: 'الفأر', food: '🧀', fn: 'الجبن', no: ['🌽', '🌰'] },
    { a: '🐻', n: 'الدب', food: '🍯', fn: 'العسل', no: ['🐟'] },
    { a: '🐔', n: 'الدجاجة', f: 1, food: '🌽', fn: 'الذرة', no: [] },
    { a: '🐿️', n: 'السنجاب', food: '🌰', fn: 'البندق', no: ['🌽'] },
    { a: '🐮', n: 'البقرة', f: 1, food: '🌿', fn: 'العشب', no: ['🎋', '🌽'] },
    { a: '🐼', n: 'الباندا', food: '🎋', fn: 'الخيزران', no: ['🌿'] },
  ];
  const FOODS = PAIRS.map((p) => ({ e: p.food, n: p.fn }));

  const eat = (p) => (p.f ? 'تأكل' : 'يأكل');

  App.register({
    id: 'feed',
    name: 'أطعم الحيوان',
    emoji: '🥕',
    colors: ['#ffa07d', '#ff6a3d', '#c9431b'],
    bg: 'radial-gradient(circle at 80% 15%,#fff6c4 0 9%,transparent 10%),linear-gradient(180deg,#9fdcff 0%,#e3f7ff 60%,#fff 100%)',
    cat: 'nature',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g, { set: 'food', key: (p) => p.a, name: (p) => p.n });
      let streak = 0, busy = false, pair = null, foods = [];
      g.root.append(el('div', 'fd-table'));
      const stage = el('div', 'fd-stage');
      const animal = el('div', 'fd-animal', '<div class="fd-plate"></div><span class="a"></span><div class="fd-think"><span>؟</span></div>');
      animal.dataset.tap = '';
      stage.append(animal);
      const tray = el('div', 'fd-foods');
      g.root.append(stage, tray);
      const face = animal.querySelector('.a');
      const think = animal.querySelector('.fd-think span');

      function sizeIt() {
        const as = Math.max(80, Math.min(stage.clientHeight * 0.62, stage.clientWidth * 0.42, 330));
        const n = foods.length || 3;
        const fs = Math.max(64, Math.min(tray.clientHeight * 0.78, (tray.clientWidth / n) * 0.7, 190));
        g.root.style.setProperty('--as', as + 'px');
        g.root.style.setProperty('--fs', fs + 'px');
      }

      const ask = () => g.say(`${pair.n} ${pair.f ? 'جائعة' : 'جائع'}! ماذا ${eat(pair)} ${pair.n}؟`);
      L.repeat = ask;

      function round() {
        busy = false;
        pair = L.next(PAIRS);
        const n = L.step < 5 ? 3 : 4;
        const distract = shuffle(FOODS.filter((f) => f.e !== pair.food && !pair.no.includes(f.e))).slice(0, n - 1);
        const options = shuffle([{ e: pair.food, n: pair.fn }, ...distract]);
        face.textContent = pair.a;
        face.className = 'a enter';
        g.timeout(() => { face.className = 'a idle'; }, 750);
        think.textContent = '؟';
        think.classList.remove('hint');
        tray.innerHTML = '';
        foods = options.map((f, i) => {
          const b = el('div', 'fd-food', `<span class="v">${f.e}</span>`);
          tray.append(b);
          App.popIn(b.firstChild, 300 + i * 110);
          const item = { f, b };
          App.draggable(g, b, {
            lift: 1.18,
            onStart: () => { poke(); b.classList.remove('hint'); g.say(f.n.replace(/^ال/, '')); },
            onDrop: (pt, st) => drop(item, pt, st),
          });
          return item;
        });
        sizeIt();
        g.timeout(ask, 500);
      }

      function drop(item, pt, st) {
        const r = face.getBoundingClientRect();
        const pad = r.width * 0.25;
        const inside = pt.x > r.left - pad && pt.x < r.right + pad && pt.y > r.top - pad && pt.y < r.bottom + pad;
        if (!inside || busy) return false;
        if (item.f.e === pair.food) {
          busy = true;
          st.snapTo({ x: r.left + r.width / 2, y: r.top + r.height * 0.62 }, 0.35, 420);
          st.lock();
          item.b.classList.add('eaten');
          face.className = 'a chomp';
          think.textContent = '😋';
          Sound.chomp();
          g.timeout(() => Sound.good(), 500);
          const c = App.center(r);
          FX.burst(c.x, c.y, { emojis: ['💖', '✨', '💕'], count: 8, speed: 420, g: 300 });
          FX.burst(c.x, c.y, { count: 24 });
          g.say(`ممم! ${pair.n} ${pair.f ? 'تحب' : 'يحب'} ${pair.fn}!`);
          if (L.good()) streak++;
          g.progress(streak, SET);
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: pair.a, then: () => { g.progress(0, SET); round(); } }), 2000);
          } else {
            g.timeout(round, 2600);
          }
          return true;
        }
        const wrong = L.bad();
        face.className = 'a nope';
        g.timeout(() => { if (!busy) face.className = 'a idle'; }, 650);
        Sound.oops();
        g.say(`لا! ${pair.n} لا ${eat(pair)} ${item.f.n}`);
        if (wrong >= 2) showHint();
        return false;
      }

      function showHint() {
        think.textContent = pair.food;
        think.classList.add('hint');
        const it = foods.find((x) => x.f.e === pair.food);
        if (it) it.b.classList.add('hint');
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        ask();
        const it = foods.find((x) => x.f.e === pair.food);
        if (it) App.handHint(g, it.b, face);
      });

      animal.addEventListener('click', () => {
        if (busy) return;
        App.anim(face, 'nope', 600);
        g.say(pair.f ? 'أنا جائعة!' : 'أنا جائع!');
      });
      g.onResize(sizeIt);
      g.progress(0, SET);
      round();
    },
  });
})();
