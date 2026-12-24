/* 45 — أين الصوص؟ : the chick hides under one of three cups; watch the slow shuffle, then lift a cup */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-cups{--qh:clamp(56px,11vmin,96px)}
.g-cups .cp-table{position:absolute;left:0;right:0;bottom:0;background:repeating-conic-gradient(#ff8f8f 0 25%,#fff6f0 0 50%) 0 0/9vmin 9vmin;box-shadow:inset 0 1.2vmin 0 rgba(255,255,255,.55),0 -1vmin 3vmin rgba(42,34,87,.12)}
.g-cups .cp-table::before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,0) 40%,rgba(42,34,87,.06))}
.g-cups .cp-stage{position:absolute;top:calc(var(--top) + var(--qh));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-cups .cp-cup{position:absolute;left:0;top:0;width:var(--cw);height:var(--ch);cursor:pointer;touch-action:none}
.g-cups .cp-shadow{position:absolute;left:2%;right:2%;bottom:-6%;height:16%;border-radius:50%;background:rgba(42,34,87,.22);transition:transform .5s,opacity .5s}
.g-cups .cp-cup.up .cp-shadow{transform:scale(.72);opacity:.55}
.g-cups .cp-chick{position:absolute;z-index:0;left:0;right:0;bottom:3%;text-align:center;font-size:calc(var(--cw)*.5);line-height:1}
.g-cups .cp-chick span{display:inline-block;transform-origin:50% 100%;filter:drop-shadow(0 .6vmin 0 rgba(42,34,87,.18))}
.g-cups .cp-chick.hop span{animation:cups-hop .6s ease-out}
.g-cups .cp-chick.jump{z-index:3}
.g-cups .cp-chick.jump span{animation:cups-jump 1.1s ease-out}
.g-cups .cp-body{position:absolute;inset:0;z-index:1;transition:transform .55s cubic-bezier(.34,1.35,.64,1)}
.g-cups .cp-body svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 1vmin 0 rgba(42,34,87,.16))}
.g-cups .cp-cup.up .cp-body{transform:translateY(-66%) rotate(-7deg)}
.g-cups .cp-cup.up.wig .cp-body{animation:cups-wig .5s ease}
.g-cups .cp-cup.peek .cp-body{animation:cups-peek .9s ease-in-out}
.g-cups .cp-cup.ready .cp-body{animation:cups-ready 2.4s ease-in-out infinite;animation-delay:var(--d)}
@keyframes cups-hop{0%{transform:scale(.3) translateY(30%)}60%{transform:scale(1.15,.9)}100%{transform:none}}
@keyframes cups-jump{0%{transform:none}30%{transform:translateY(-95%) scale(1.25) rotate(-10deg)}55%{transform:translateY(0) scale(1.2,.85)}72%{transform:translateY(-30%) scale(1.1) rotate(8deg)}100%{transform:none}}
@keyframes cups-wig{0%,100%{transform:translateY(-66%) rotate(-7deg)}25%{transform:translateY(-66%) rotate(-15deg)}75%{transform:translateY(-66%) rotate(2deg)}}
@keyframes cups-peek{0%,100%{transform:none}40%,60%{transform:translateY(-16%) rotate(-3deg)}}
@keyframes cups-ready{0%,100%{transform:none}50%{transform:translateY(-2.5%) scale(1.02)}}
`);

  const CUP = 'M25 10 Q25 6 31 6 H69 Q75 6 75 10 L92 97 Q93 103 86 103 H14 Q7 103 8 97 Z';
  const DOTS = [[38, 26, 5], [60, 22, 4], [50, 44, 6], [30, 56, 5], [70, 52, 5.5], [42, 74, 6], [64, 80, 5], [22, 84, 4.5], [82, 86, 4.5], [55, 64, 3.5]];
  const CUPS = [
    { l: '#ff9aa6', c: '#ff4d6d', d: '#c2183f' },
    { l: '#9cc8ff', c: '#3b8cff', d: '#1c56c0' },
    { l: '#9ff0b4', c: '#2fc45f', d: '#178a3c' },
  ];
  const cupSVG = (k, i) =>
    `<svg viewBox="0 0 100 110" aria-hidden="true"><defs><linearGradient id="cpg${i}" x1="0" x2="1"><stop offset="0" stop-color="${k.l}"/><stop offset=".5" stop-color="${k.c}"/><stop offset="1" stop-color="${k.d}"/></linearGradient><clipPath id="cpc${i}"><path d="${CUP}"/></clipPath></defs>` +
    `<path d="${CUP}" fill="url(#cpg${i})"/><g clip-path="url(#cpc${i})" fill="#fff" opacity=".8">${DOTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>` +
    `<path d="M9 92 Q50 100 91 92 L93 99 Q93 105 86 105 H14 Q7 105 7 99 Z" fill="${k.d}"/><ellipse cx="50" cy="8" rx="24" ry="4.5" fill="${k.l}"/>` +
    `<path d="M31 16 L22 86" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".35"/></svg>`;
  const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  App.register({
    id: 'cups',
    name: 'أين الصوص؟',
    emoji: '🥤',
    colors: ['#ffe26b', '#ffc21a', '#c99000'],
    bg: 'radial-gradient(circle at 8% 25%,#fff6c0 0 2.6%,rgba(255,210,63,.55) 3% 4.6%,transparent 5.2%),linear-gradient(180deg,#a6e1ff 0%,#e2f7ff 60%,#fff 100%)',
    cat: 'logic',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g);
      let streak = 0, rounds = 0, busy = true, idleN = 0, cw = 100, ch = 110, baseY = 0;
      let slotX = [0, 0, 0], chickCup = null, watching = false, lastNag = 0;
      const table = el('div', 'cp-table');
      const stage = el('div', 'cp-stage');
      const q = el('button', 'q-bubble', '<span>🐥</span><span class="t">أين الصوص؟</span><span class="spk">🔊</span>');
      g.root.append(table, stage, q);
      const chick = el('div', 'cp-chick', '<span>🐥</span>');

      const cups = CUPS.map((k, i) => {
        const node = el('div', 'cp-cup up', `<div class="cp-shadow"></div><div class="cp-body">${cupSVG(k, i)}</div>`);
        node.style.setProperty('--d', -i * 0.8 + 's');
        stage.append(node);
        const cup = { i, node, slot: i, body: node.querySelector('.cp-body') };
        node.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(cup); });
        return cup;
      });

      const chirp = (n = 3) => { if (App.SFX.play('chick', { vol: 0.8 })) return; for (let i = 0; i < n; i++) Sound.tone({ freq: 2300 + i * 140, slide: 3200 + i * 90, dur: 0.07, vol: 0.13, delay: i * 0.12 }); };
      const thump = () => { Sound.tone({ freq: 190, slide: 90, type: 'triangle', dur: 0.16, vol: 0.32 }); Sound.noise({ dur: 0.08, vol: 0.18, freq: 500, q: 0.8, type: 'lowpass' }); };
      const liftSnd = () => Sound.tone({ freq: 420, slide: 760, dur: 0.22, type: 'triangle', vol: 0.15 });
      const setPos = (cup) => { cup.node.style.transform = `translate(${slotX[cup.slot]}px,${baseY}px)`; };

      function sizeIt() {
        const W = stage.clientWidth, H = stage.clientHeight;
        if (!W || !H) return;
        cw = Math.max(80, Math.min((W / 3) * (W < H ? 0.88 : 0.8), H * 0.46, 240));
        ch = cw * 1.1;
        stage.style.setProperty('--cw', cw + 'px');
        stage.style.setProperty('--ch', ch + 'px');
        slotX = [0, 1, 2].map((i) => (W * (i + 0.5)) / 3 - cw / 2);
        baseY = Math.min(H - ch * 1.08, H * 0.66 - ch / 2);
        cups.forEach(setPos);
        const sr = stage.getBoundingClientRect(), rr = g.root.getBoundingClientRect();
        table.style.top = sr.top - rr.top + baseY + ch * 0.78 + 'px';
      }

      function setUp(cup, up) { cup.node.classList.toggle('up', up); }

      function newRound() {
        busy = true; idleN = 0;
        L.ask();
        cups.forEach((c) => c.node.classList.remove('ready', 'wig', 'peek'));
        const anyUp = cups.some((c) => c.node.classList.contains('up'));
        let t = 0;
        if (anyUp && rounds > 0) {
          cups.forEach((c) => setUp(c, false));
          g.timeout(thump, 300);
          t = 650;
        }
        g.timeout(() => {
          chickCup = pick(cups);
          chick.classList.remove('jump', 'hop');
          chickCup.node.insertBefore(chick, chickCup.body);
          cups.forEach((c) => setUp(c, true));
          liftSnd();
          g.timeout(() => {
            chick.classList.add('hop');
            chirp();
            g.say(rounds === 0 ? 'هذا الصوص! سيختبئ تحت الكوب' : 'هذا الصوص!');
          }, 300);
        }, t);
        const swaps = Math.min(4, 1 + Math.floor(L.step / 2));
        const dur = 1250 - (swaps - 1) * 100;
        const hold = rounds === 0 ? 2600 : 1700;
        g.timeout(() => {
          watching = true;
          cups.forEach((c) => setUp(c, false));
          g.timeout(thump, 330);
          g.say('راقب جيداً!');
        }, t + hold);
        let s = t + hold + 1100;
        for (let k = 0; k < swaps; k++) {
          g.timeout(swap.bind(null, dur), s);
          s += dur + 260;
        }
        g.timeout(() => {
          busy = false;
          watching = false;
          cups.forEach((c) => c.node.classList.add('ready'));
          g.say('أين الصوص؟');
          poke();
        }, s + 100);
      }

      // two cups trade places: one passes in front (lower, bigger), the other behind (higher, smaller)
      function swap(dur) {
        const [a, b] = shuffle(cups).slice(0, 2);
        const sa = a.slot, sb = b.slot;
        Sound.whoosh();
        move(a, sb, ch * 0.16, 1.07, dur, 4);
        move(b, sa, -ch * 0.2, 0.93, dur, 2);
      }
      function move(cup, to, lift, sc, dur, z) {
        const x0 = slotX[cup.slot], x1 = slotX[to];
        const frames = [];
        for (let i = 0; i <= 16; i++) {
          const t = i / 16, e = ease(t), s = Math.sin(Math.PI * t);
          frames.push({ transform: `translate(${x0 + (x1 - x0) * e}px,${baseY + lift * s}px) scale(${1 + (sc - 1) * s})` });
        }
        cup.slot = to;
        cup.node.style.zIndex = z;
        setPos(cup);
        try {
          const an = cup.node.animate(frames, { duration: dur, easing: 'linear' });
          an.onfinish = () => { cup.node.style.zIndex = ''; };
        } catch (e) { cup.node.style.zIndex = ''; }
      }

      function choose(cup) {
        if (busy) {
          const now = performance.now();
          if (watching && now - lastNag > 2500) { lastNag = now; g.say('راقب الكوب!'); }
          return;
        }
        busy = true;
        poke();
        cups.forEach((c) => c.node.classList.remove('ready', 'peek'));
        setUp(cup, true);
        liftSnd();
        const right = cup === chickCup;
        g.timeout(() => {
          const r = cup.node.getBoundingClientRect();
          const p = { x: r.left + r.width / 2, y: r.top + r.height * 0.75 };
          if (right) {
            chick.classList.remove('hop'); void chick.offsetWidth; chick.classList.add('jump');
            chirp(4);
            g.timeout(() => chirp(2), 600);
            Sound.good();
            FX.burst(p.x, p.y, { count: 30, colors: ['#ffd23f', '#fff3a0', '#ffffff', '#ff9f43'] });
            FX.floatUp(p.x, p.y, ['💛', '✨', '🐥'], 3);
            g.say(`وجدت الصوص! ${g.cheer()}`);
            if (L.good()) streak++;
            rounds++;
            g.progress(streak, SET);
            if (streak >= SET) {
              streak = 0;
              g.timeout(() => g.celebrate({ emoji: '🐥', then: () => { g.progress(0, SET); newRound(); } }), 1800);
            } else {
              g.timeout(newRound, 2400);
            }
          } else {
            Sound.tone({ freq: 330, slide: 290, dur: 0.3, type: 'triangle', vol: 0.15 });
            App.anim(cup.node, 'wig', 520);
            g.say('فارغ!');
            L.bad();
            L.setStep(L.step - 1);
            rounds++;
            g.timeout(() => {
              setUp(chickCup, true);
              liftSnd();
              g.timeout(() => {
                chick.classList.remove('hop'); void chick.offsetWidth; chick.classList.add('hop');
                chirp();
                g.say('الصوص هنا!');
              }, 350);
            }, 1100);
            g.timeout(newRound, 3600);
          }
        }, 380);
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        idleN++;
        g.say('أين الصوص؟ اضغط على كوب');
        if (idleN >= 2 && chickCup) {
          chickCup.node.classList.remove('ready');
          App.anim(chickCup.node, 'peek', 950);
          g.timeout(() => chirp(2), 250);
        }
      });

      q.addEventListener('click', () => { Sound.tap(); g.say(busy ? 'راقب الصوص!' : 'أين الصوص؟'); });
      g.onResize(sizeIt);
      g.progress(0, SET);
      g.timeout(() => { sizeIt(); newRound(); }, 50);
    },
  });
})();
