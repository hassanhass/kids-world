/* 33 — من المختبئ؟: an animal hides behind a bush, box, curtain or barn door — listen and find it */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-peekaboo{--qh:clamp(56px,11vmin,96px)}
.g-peekaboo .pk-deco{position:absolute;line-height:1;pointer-events:none;opacity:.9}
.g-peekaboo .pk-field{position:absolute;top:calc(var(--top) + var(--qh));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-peekaboo .pk-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap,3vmin)}
.g-peekaboo .pk-spot{position:relative;width:var(--ss);height:var(--ss);cursor:pointer;touch-action:none}
.g-peekaboo .pk-spot>div{position:absolute}
.g-peekaboo .pk-back,.g-peekaboo .pk-cov{inset:0}
.g-peekaboo .pk-cov{z-index:2;pointer-events:none;transform-origin:50% 100%}
.g-peekaboo .pk-cov>div{position:absolute}
.g-peekaboo .pk-spot svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.g-peekaboo .pk-hid{z-index:1;display:grid;place-items:center;transition:transform .5s cubic-bezier(.34,1.56,.64,1)}
.g-peekaboo .pk-c{display:block;font-size:calc(var(--ss) * var(--k,.46));line-height:1;transform-origin:50% 90%}
.g-peekaboo .t-bush{--k:.46}
.g-peekaboo .t-bush .pk-hid{left:22%;top:38%;width:56%;height:56%}
.g-peekaboo .t-bush.open .pk-hid{transform:translateY(-62%)}
.g-peekaboo .t-bush.open .pk-cov{animation:pk-rustle .55s ease-out}
.g-peekaboo .t-box{--k:.44}
.g-peekaboo .t-box .pk-hid{left:23%;top:42%;width:54%;height:54%}
.g-peekaboo .t-box.open .pk-hid{transform:translateY(-58%)}
.g-peekaboo .t-box .fl{top:40%;height:8%;width:42%;background:#c98d4b;border-radius:1vmin;box-shadow:inset 0 -.5vmin 0 rgba(0,0,0,.12);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.g-peekaboo .t-box .fl.l{left:8%;transform-origin:0 50%}
.g-peekaboo .t-box .fl.r{right:8%;transform-origin:100% 50%}
.g-peekaboo .t-box.open .fl.l{transform:rotate(-115deg)}
.g-peekaboo .t-box.open .fl.r{transform:rotate(115deg)}
.g-peekaboo .t-cur{--k:.42}
.g-peekaboo .t-cur .pk-hid{left:22%;top:25%;width:56%;height:56%;transform:scale(.7)}
.g-peekaboo .t-cur.open .pk-hid{transform:none}
.g-peekaboo .t-cur .cu{top:16%;height:70%;width:36.5%;background:linear-gradient(90deg,#d8343f,#f0525c 16%,#c22c37 32%,#ef4f5a 50%,#c22c37 68%,#f0525c 84%,#d8343f);border-radius:0 0 1vmin 1vmin;transition:transform .55s cubic-bezier(.5,1.4,.6,1)}
.g-peekaboo .t-cur .cu.l{left:13.5%;transform-origin:0 50%}
.g-peekaboo .t-cur .cu.r{right:13.5%;transform-origin:100% 50%}
.g-peekaboo .t-cur.open .cu{transform:scaleX(.22)}
.g-peekaboo .t-barn{--k:.38}
.g-peekaboo .t-barn .pk-hid{left:27%;top:49%;width:46%;height:46%}
.g-peekaboo .t-barn .pk-cov{perspective:600px}
.g-peekaboo .t-barn .dr{top:49%;height:47%;width:25%;transition:transform .55s cubic-bezier(.4,1.3,.6,1)}
.g-peekaboo .t-barn .dr.l{left:25%;transform-origin:0 50%}
.g-peekaboo .t-barn .dr.r{right:25%;transform-origin:100% 50%}
.g-peekaboo .t-barn.open .dr.l{transform:rotateY(-78deg)}
.g-peekaboo .t-barn.open .dr.r{transform:rotateY(78deg)}
.g-peekaboo .pk-spot.found .pk-c{animation:pk-dance .9s ease-in-out 3}
.g-peekaboo .pk-spot.wig .pk-cov,.g-peekaboo .pk-spot.wig .pk-back{animation:pk-wig .32s ease-in-out 3}
.g-peekaboo .pk-spot.hint{animation:pulse .9s ease-in-out infinite}
.g-peekaboo .pk-c.fly{animation:pk-fly 1.7s ease-in forwards}
.g-peekaboo .pk-c.float{animation:pk-float 2s ease-in forwards}
.g-peekaboo .pk-c.bounce{animation:pk-bounce 1.2s ease-out}
.g-peekaboo .pk-c.puff{animation:pk-puff 1s ease-out forwards}
.g-peekaboo .pk-c.wob{animation:pk-wob 1s ease-in-out}
@keyframes pk-dance{0%,100%{transform:translateY(0) rotate(0) scale(1)}25%{transform:translateY(-14%) rotate(-12deg) scale(1.15)}50%{transform:translateY(0) rotate(0) scale(1.05)}75%{transform:translateY(-14%) rotate(12deg) scale(1.15)}}
@keyframes pk-fly{0%{transform:translate(0,0)}20%{transform:translate(-30%,-80%) rotate(-15deg)}45%{transform:translate(40%,-160%) rotate(15deg)}70%{transform:translate(-20%,-260%) rotate(-10deg);opacity:1}100%{transform:translate(120%,-420%) rotate(20deg);opacity:0}}
@keyframes pk-float{0%{transform:translateY(0)}70%{opacity:1}100%{transform:translate(20%,-520%) rotate(8deg);opacity:0}}
@keyframes pk-bounce{0%,100%{transform:translateY(0)}25%{transform:translateY(-90%) rotate(-30deg)}50%{transform:translateY(0) scale(1.1,.85)}70%{transform:translateY(-35%) rotate(20deg)}85%{transform:translateY(0)}}
@keyframes pk-puff{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.8);opacity:0}}
@keyframes pk-wob{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg)}50%{transform:rotate(12deg)}75%{transform:rotate(-8deg)}}
@keyframes pk-rustle{0%,100%{transform:rotate(0)}20%{transform:rotate(-4deg) scale(1.04)}40%{transform:rotate(4deg)}60%{transform:rotate(-3deg)}80%{transform:rotate(2deg)}}
@keyframes pk-wig{0%,100%{transform:rotate(0)}25%{transform:rotate(-3deg)}75%{transform:rotate(3deg)}}
`);

  // ---------- hiding-spot artwork (viewBox 0 0 100 100) ----------
  const SVG = (s) => `<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  const BUSH = SVG(`<ellipse cx="50" cy="95" rx="45" ry="4.5" fill="rgba(42,34,87,.16)"/>
<circle cx="24" cy="66" r="22" fill="#2f9a3c"/><circle cx="76" cy="66" r="22" fill="#2f9a3c"/>
<circle cx="37" cy="46" r="20" fill="#3fae4b"/><circle cx="63" cy="46" r="20" fill="#3fae4b"/>
<circle cx="50" cy="39" r="16" fill="#4cbb55"/>
<rect x="6" y="62" width="88" height="32" rx="14" fill="#2f9a3c"/>
<circle cx="50" cy="68" r="25" fill="#3aa646"/>
<circle cx="33" cy="39" r="6" fill="#7ad884" opacity=".6"/><circle cx="57" cy="32" r="5" fill="#7ad884" opacity=".6"/><circle cx="18" cy="58" r="5" fill="#5cc866" opacity=".6"/>
<circle cx="29" cy="57" r="3.4" fill="#ff8fd1"/><circle cx="29" cy="57" r="1.3" fill="#fff"/>
<circle cx="68" cy="50" r="3.4" fill="#fff"/><circle cx="68" cy="50" r="1.3" fill="#ffd23f"/>
<circle cx="74" cy="76" r="3.4" fill="#ffd23f"/><circle cx="74" cy="76" r="1.3" fill="#fff"/>
<circle cx="42" cy="80" r="3.4" fill="#ff8fd1"/><circle cx="42" cy="80" r="1.3" fill="#fff"/>`);
  const BOX = SVG(`<ellipse cx="50" cy="96.5" rx="44" ry="3.5" fill="rgba(42,34,87,.16)"/>
<rect x="10" y="46" width="80" height="50" rx="2.5" fill="#dfa76a"/>
<rect x="10" y="46" width="80" height="7" fill="#c98d4b"/>
<rect x="45" y="46" width="10" height="50" fill="#f2dcae" opacity=".85"/>
<path d="M64 70 l4 -6 l4 6 M68 64 v12 M75 70 l4 -6 l4 6 M79 64 v12" stroke="#9a6a36" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M18 84 h16 M18 89 h10" stroke="#b9854c" stroke-width="2.4" stroke-linecap="round"/>`);
  const FRAME = SVG(`<ellipse cx="50" cy="97" rx="46" ry="3" fill="rgba(42,34,87,.14)"/>
<rect x="8" y="10" width="84" height="80" rx="5" fill="#9a6a3a"/>
<rect x="14" y="16" width="72" height="70" rx="2" fill="#2e2a66"/>
<circle cx="30" cy="30" r="1.4" fill="#fff" opacity=".7"/><circle cx="70" cy="26" r="1.2" fill="#fff" opacity=".7"/><circle cx="58" cy="44" r="1" fill="#fff" opacity=".6"/>
<rect x="4" y="86" width="92" height="9" rx="3" fill="#7a4f28"/>`);
  const VALANCE = (() => {
    let d = 'M10 10 H90 V19';
    for (let x = 90; x > 10.1; x -= 8) d += ` Q${x - 4} 27 ${x - 8} 19`;
    return SVG(`<path d="${d} Z" fill="#b8232f"/><path d="M10 10 H90 V13 H10 Z" fill="#ffd23f"/>`);
  })();
  const BARN = SVG(`<ellipse cx="50" cy="97" rx="46" ry="3" fill="rgba(42,34,87,.16)"/>
<path d="M10 96 V42 L50 12 L90 42 V96 Z" fill="#e5483b"/>
<path d="M10 62 H90 M10 80 H90" stroke="#c8392f" stroke-width="1.4"/>
<path d="M3 46 L50 8 L97 46 L91 51 L50 18 L9 51 Z" fill="#fff"/>
<rect x="41" y="25" width="18" height="13" rx="1.5" fill="#fff"/><rect x="43.5" y="27.5" width="13" height="8" fill="#5b2a1c"/>
<rect x="22" y="46" width="56" height="50" fill="#fff"/>
<rect x="25" y="49" width="50" height="47" fill="#3a1c12"/>
<path d="M27 96 Q30 88 36 92 Q40 86 44 94 L46 96 Z" fill="#ffd23f"/>`);
  const DOOR = '<svg viewBox="0 0 50 94" preserveAspectRatio="none" aria-hidden="true"><rect width="50" height="94" fill="#d63a30"/><rect x="3" y="3" width="44" height="88" fill="none" stroke="#fff" stroke-width="5"/><path d="M6 6 L44 88 M44 6 L6 88" stroke="#fff" stroke-width="5"/></svg>';

  // ---------- who hides ----------
  const CRY = {
    cat() { Sound.tone({ freq: 520, slide: 880, dur: 0.18, vol: 0.14, type: 'triangle' }); Sound.tone({ freq: 880, slide: 480, dur: 0.35, vol: 0.14, type: 'triangle', delay: 0.17 }); },
    dog() {
      for (let i = 0; i < 2; i++) {
        Sound.tone({ freq: 430, type: 'square', dur: 0.11, vol: 0.06, slide: 230, delay: i * 0.22 });
        Sound.noise({ dur: 0.09, vol: 0.18, freq: 800, type: 'lowpass', delay: i * 0.22 });
      }
    },
    cow() { Sound.tone({ freq: 190, type: 'sawtooth', dur: 0.9, vol: 0.07, slide: 140, attack: 0.12 }); },
    sheep() { for (let i = 0; i < 6; i++) Sound.tone({ freq: i % 2 ? 470 : 430, type: 'triangle', dur: 0.09, vol: 0.12, delay: i * 0.08 }); },
    duck() { for (let i = 0; i < 2; i++) Sound.tone({ freq: 560, type: 'square', dur: 0.13, vol: 0.05, slide: 420, delay: i * 0.2 }); },
    hen() { [0, 0.12, 0.24, 0.42].forEach((d, i) => Sound.tone({ freq: i === 3 ? 1100 : 820, type: 'triangle', dur: 0.09, vol: 0.12, slide: 650, delay: d })); },
    frog() { for (let i = 0; i < 2; i++) Sound.tone({ freq: 150, type: 'square', dur: 0.12, vol: 0.07, slide: 120, delay: i * 0.25 }); },
    monkey() { [0, 0.16, 0.32].forEach((d, i) => Sound.tone({ freq: 500 + i * 90, type: 'triangle', slide: 950 + i * 90, dur: 0.13, vol: 0.15, delay: d })); },
    chick() { for (let i = 0; i < 3; i++) Sound.tone({ freq: 2600, slide: 2000, dur: 0.08, vol: 0.12, delay: i * 0.14 }); },
    owl() { Sound.tone({ freq: 420, slide: 380, dur: 0.35, vol: 0.18, attack: 0.05 }); Sound.tone({ freq: 400, slide: 340, dur: 0.45, vol: 0.18, attack: 0.05, delay: 0.42 }); },
    horse() { for (let i = 0; i < 6; i++) Sound.tone({ freq: 1000 - i * 90, type: 'triangle', dur: 0.08, vol: 0.12, delay: i * 0.07 }); },
    bee() { Sound.tone({ freq: 210, type: 'sawtooth', dur: 0.7, vol: 0.045, slide: 250 }); Sound.tone({ freq: 217, type: 'sawtooth', dur: 0.7, vol: 0.035, slide: 240 }); },
  };
  // the real recorded cry when there is one, otherwise the synthesised one; returns its length
  const cry = (c) => App.SFX.play(c) || (CRY[c](), 0);
  const ANIMALS = [
    { e: '🐱', n: 'القطة', s: 'مياو مياو', c: 'cat' },
    { e: '🐶', n: 'الكلب', s: 'هاو هاو', c: 'dog' },
    { e: '🐮', n: 'البقرة', s: 'مووو', c: 'cow' },
    { e: '🐑', n: 'الخروف', s: 'مااااء', c: 'sheep' },
    { e: '🦆', n: 'البطة', s: 'كواك كواك', c: 'duck' },
    { e: '🐔', n: 'الدجاجة', s: 'كاك كاك', c: 'hen' },
    { e: '🐸', n: 'الضفدع', s: 'نق نق', c: 'frog' },
    { e: '🐵', n: 'القرد', s: 'أو أو آ آ', c: 'monkey' },
    { e: '🐥', n: 'الكتكوت', s: 'صو صو', c: 'chick' },
    { e: '🦉', n: 'البومة', s: 'هوو هوو', c: 'owl' },
    { e: '🐴', n: 'الحصان', s: 'هيهيهي', c: 'horse' },
    { e: '🐝', n: 'النحلة', s: 'بززززز', c: 'bee' },
  ];
  // what an empty spot reveals
  const FUNNY = [
    { e: '🦋', a: 'fly', s: 'فراشة! لا شيء هنا' },
    { e: '🎈', a: 'float', s: 'بالون! ليس هنا' },
    { e: '⚽', a: 'bounce', s: 'كرة! ليس هنا' },
    { e: '💨', a: 'puff', s: 'لا شيء هنا!' },
    { e: '🧦', a: 'wob', s: 'جورب! ليس هنا' },
    { e: '🍂', a: 'puff', s: 'أوراق! لا شيء هنا' },
  ];
  const funnySound = (a) => {
    if (a === 'fly') Sound.sparkle();
    else if (a === 'float') Sound.tone({ freq: 400, slide: 900, dur: 0.5, vol: 0.12, type: 'triangle' });
    else if (a === 'bounce') { Sound.drop(); Sound.tone({ freq: 500, type: 'triangle', dur: 0.12, vol: 0.18, slide: 260, delay: 0.6 }); }
    else if (a === 'puff') Sound.noise({ dur: 0.35, vol: 0.25, freq: 1200, q: 0.5 });
    else Sound.tone({ freq: 220, type: 'triangle', slide: 520, dur: 0.25, vol: 0.2 });
  };
  const openSound = (t) => {
    if (t === 'bush') Sound.noise({ dur: 0.35, vol: 0.3, freq: 2400, q: 0.6 });
    else if (t === 'box') Sound.flip();
    else if (t === 'cur') Sound.noise({ dur: 0.4, vol: 0.2, freq: 1500, q: 0.8, sweep: 3200 });
    else { Sound.tone({ freq: 240, type: 'sawtooth', dur: 0.35, vol: 0.035, slide: 170 }); Sound.flip(); }
  };

  App.register({
    id: 'peekaboo',
    name: 'من المختبئ؟',
    emoji: '🙈',
    cat: 'nature',
    colors: ['#ffc46b', '#ff9a2e', '#c46a0a'],
    bg: 'linear-gradient(180deg,#8fd8ff 0%,#cfefff 20%,#a8e48e 20.2%,#78cf63 100%)',
    start(g) {
      const SET = 4;
      const L = App.Learn.start(g);
      let setFinds = 0, spots = [], animal = null, lastAnimal = null, times = 0;
      let hideAt = null, lastHide = -1, busy = true, misses = 0;

      for (let i = 0; i < 9; i++) {
        const d = el('div', 'pk-deco', pick(['🌼', '🌷', '🌱', '🌸', '🍄']));
        d.style.cssText = `left:${rand(2, 94)}%;top:${rand(24, 94)}%;font-size:${rand(3.5, 6)}vmin;transform:rotate(${rand(-15, 15)}deg)`;
        g.root.append(d);
      }
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">من يختبئ؟</span>');
      const field = el('div', 'pk-field'), wrap = el('div', 'pk-wrap');
      field.append(wrap);
      g.root.append(field, q);
      const setQ = (t) => { q.querySelector('.t').textContent = t; };

      function layout() {
        const W = field.clientWidth, H = field.clientHeight, n = spots.length;
        if (!n || !W) return;
        const gap = Math.min(W, H) * 0.06;
        const f = App.fitGrid(n, W, H, gap, 1);
        const ss = Math.max(80, Math.min(f.w * 0.92, 340));
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.width = f.cols * ss + (f.cols - 1) * gap + 2 + 'px';
        g.root.style.setProperty('--ss', ss + 'px');
      }
      g.onResize(layout);

      function makeSpot(type) {
        const s = el('div', 'pk-spot t-' + type);
        const back = el('div', 'pk-back'), hid = el('div', 'pk-hid', '<span class="pk-c"></span>'), cov = el('div', 'pk-cov');
        if (type === 'bush') cov.innerHTML = BUSH;
        else if (type === 'box') cov.innerHTML = BOX + '<div class="fl l"></div><div class="fl r"></div>';
        else if (type === 'cur') { back.innerHTML = FRAME; cov.innerHTML = '<div class="cu l"></div><div class="cu r"></div>' + VALANCE; }
        else { back.innerHTML = BARN; cov.innerHTML = `<div class="dr l">${DOOR}</div><div class="dr r">${DOOR}</div>`; }
        s.append(back, hid, cov);
        return s;
      }

      function newScene() {
        const n = Math.min(6, 3 + Math.floor(L.step / 4));
        wrap.innerHTML = '';
        const T = shuffle(['bush', 'box', 'cur', 'barn']);
        const types = [];
        for (let i = 0; i < n; i++) types.push(T[i % 4]);
        spots = shuffle(types).map((t, i) => {
          const s = makeSpot(t);
          wrap.append(s);
          App.popIn(s, i * 90);
          const o = { el: s, t, idx: i, open: false, c: s.querySelector('.pk-c'), item: null };
          s.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tap(o); });
          return o;
        });
        lastHide = -1;
        layout();
        g.timeout(hide, 700);
      }

      function newAnimal() {
        animal = pick(ANIMALS.filter((a) => a !== lastAnimal));
        lastAnimal = animal;
        times = 0;
      }

      function closeAll() {
        spots.forEach((o) => { o.el.classList.remove('open', 'found', 'hint'); o.open = false; });
        Sound.whoosh();
      }

      function hide() {
        misses = 0;
        hideAt = pick(spots.filter((o) => o.idx !== lastHide));
        lastHide = hideAt.idx;
        const fun = shuffle(FUNNY);
        spots.forEach((o, i) => {
          o.el.classList.remove('open', 'found', 'hint');
          o.open = false;
          o.item = o === hideAt ? null : fun[i % fun.length];
          o.c.className = 'pk-c';
          o.c.textContent = o === hideAt ? animal.e : o.item.e;
        });
        busy = false;
        L.ask();
        ask();
        g.timeout(() => wiggle(hideAt), 1900); // who looks and listens finds it at once
      }

      function ask() {
        const first = times === 0;
        setQ(first ? 'من يختبئ؟' : `أين ${animal.n}؟`);
        const d = cry(animal.c);
        if (d) g.timeout(() => g.say(first ? 'من يختبئ؟' : `أين ${animal.n}؟`), d * 1000 + 100);
        else g.timeout(() => g.say(first ? `${animal.s}! من يختبئ؟` : `${animal.s}! أين ${animal.n}؟`), 500);
      }

      function wiggle(o) {
        if (!o || o.open || busy) return;
        App.anim(o.el, 'wig', 1100);
        Sound.noise({ dur: 0.25, vol: 0.14, freq: 2200, q: 0.7 });
      }

      function tap(o) {
        poke();
        if (busy) return;
        if (o.open) {
          if (o === hideAt) cry(animal.c);
          else Sound.tap();
          return;
        }
        o.open = true;
        o.el.classList.add('open');
        o.el.classList.remove('hint');
        openSound(o.t);
        if (o === hideAt) found(o);
        else empty(o);
      }

      function found(o) {
        busy = true;
        times++;
        if (L.good()) setFinds++;
        o.el.classList.add('found');
        const r = o.el.getBoundingClientRect();
        const c = { x: r.left + r.width / 2, y: r.top + r.height * 0.32 };
        g.timeout(() => {
          Sound.good();
          cry(animal.c);
          FX.burst(c.x, c.y, { count: 30 });
          FX.burst(c.x, c.y, { emojis: ['💖', '✨', '⭐'], count: 8, speed: 400, g: 300 });
        }, 250);
        setQ('وجدتني!');
        g.say(`وجدتني! أنا ${animal.n}!`);
        g.progress(setFinds, SET);
        if (setFinds >= SET) {
          g.timeout(() => g.celebrate({
            emoji: animal.e,
            say: `${g.cheer()} وجدت كل الحيوانات!`,
            then: () => { setFinds = 0; g.progress(0, SET); newAnimal(); newScene(); },
          }), 2400);
        } else {
          g.timeout(() => {
            if (times >= 2) newAnimal(); // each animal hides twice, then a new friend comes
            else g.say('سأختبئ مرة أخرى!');
            closeAll();
            g.timeout(hide, 900);
          }, 2600);
        }
      }

      function empty(o) {
        misses++;
        L.bad();
        const f = o.item;
        g.timeout(() => { if (o.open) { o.c.classList.add(f.a); funnySound(f.a); } }, 280);
        g.say(f.s);
        if (misses >= 2) g.timeout(() => { wiggle(hideAt); cry(animal.c); }, 1500);
        if (misses >= 3 && hideAt) hideAt.el.classList.add('hint');
      }

      const poke = g.idle(8000, () => {
        if (busy || !hideAt) return;
        ask();
        g.timeout(() => wiggle(hideAt), 900);
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (!busy) ask(); });
      g.progress(0, SET);
      newAnimal();
      newScene();
    },
  });
})();
