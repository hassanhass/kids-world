/* 1 — بالونات الألوان: pop the balloons of the colour that is asked for */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-balloons .bl-banner{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.45em;white-space:nowrap;background:#fff;border-radius:999px;padding:.2em .8em .2em .5em;font-weight:800;font-size:clamp(22px,5.2vmin,46px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-balloons .bl-banner:active{transform:translateX(-50%) scale(.96)}
.g-balloons .bl-dot{width:1.4em;aspect-ratio:.84;border-radius:50% 50% 47% 47%/56% 56% 44% 44%;background:radial-gradient(ellipse 24% 18% at 32% 28%,rgba(255,255,255,.9),rgba(255,255,255,0)),var(--c,#ccc);box-shadow:inset -.12em -.16em .25em rgba(0,0,0,.2);animation:bl-wig 1.2s ease-in-out infinite}
.g-balloons .bl-banner .spk{font-size:.75em}
.g-balloons .balloon{position:absolute;left:0;top:0;width:var(--s);will-change:transform;cursor:pointer}
.g-balloons .bd{width:100%;aspect-ratio:.84;border-radius:50% 50% 47% 47%/56% 56% 44% 44%;background:radial-gradient(ellipse 22% 16% at 32% 26%,rgba(255,255,255,.92),rgba(255,255,255,0)),radial-gradient(circle at 40% 36%,var(--c) 0 42%,var(--d) 100%);box-shadow:inset calc(var(--s)*-.06) calc(var(--s)*-.08) calc(var(--s)*.14) rgba(0,0,0,.16)}
.g-balloons .kn{width:16%;aspect-ratio:1.2;margin:-4% auto 0;background:var(--d);clip-path:polygon(50% 0,100% 100%,0 100%)}
.g-balloons .balloon svg{display:block;width:24%;height:calc(var(--s)*.85);margin:0 auto;overflow:visible}
.g-balloons .balloon.hint .bd{animation:bl-glow .7s ease-in-out infinite alternate}
@keyframes bl-wig{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes bl-glow{to{box-shadow:0 0 0 calc(var(--s)*.06) #fff,0 0 calc(var(--s)*.4) calc(var(--s)*.12) var(--c)}}
`);

  const COLORS = [
    { n: 'الأحمر', s: 'أحمر', c: '#ff3b4e', d: '#c2122a' },
    { n: 'الأزرق', s: 'أزرق', c: '#3b8cff', d: '#1550c0' },
    { n: 'الأصفر', s: 'أصفر', c: '#ffd23a', d: '#e0a100' },
    { n: 'الأخضر', s: 'أخضر', c: '#3fd16a', d: '#1b8c3c' },
    { n: 'البرتقالي', s: 'برتقالي', c: '#ff9a2e', d: '#d4600a' },
    { n: 'البنفسجي', s: 'بنفسجي', c: '#a66bff', d: '#6a2fd0' },
    { n: 'الوردي', s: 'وردي', c: '#ff6fbf', d: '#d0308a' },
  ];

  App.register({
    id: 'balloons',
    name: 'بالونات الألوان',
    emoji: '🎈',
    colors: ['#ff7a86', '#ff3d55', '#c21d3a'],
    bg: 'linear-gradient(180deg,#6fc6ff 0%,#bfeaff 60%,#fff3cf 100%)',
    cat: 'colors',
    start(g) {
      const NEED = 5;
      const L = App.Learn.start(g, { set: 'color', key: (c) => c.s, board: true });
      let target = null, got = 0, slips = 0, busy = false;
      let W = 0, H = 0, size = 100;
      const live = new Set();

      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>');
      const field = el('div');
      field.style.cssText = 'position:absolute;inset:0';
      const banner = el('button', 'bl-banner', '<span class="bl-dot"></span><span class="bl-txt"></span><span class="spk">🔊</span>');
      g.root.append(field, banner);

      const measure = () => {
        W = g.root.clientWidth; H = g.root.clientHeight;
        size = Math.max(74, Math.min(150, Math.min(W, H) * 0.17));
      };
      measure();
      g.onResize(measure);

      const pool = () => COLORS.slice(0, Math.min(COLORS.length, 4 + Math.floor(L.step / 2)));
      const ask = () => g.say(`فرقع البالون ${target.n}!`);

      function newRound() {
        target = L.next(pool());
        got = 0; slips = 0; busy = false;
        banner.querySelector('.bl-dot').style.setProperty('--c', target.c);
        banner.querySelector('.bl-txt').textContent = `البالون ${target.n}`;
        g.progress(0, NEED);
        ask();
        g.timeout(() => spawn(true), 250);
        g.timeout(() => spawn(true), 900);
      }

      function spawn(forceTarget) {
        if (live.size >= 8 || !target) return;
        const isT = forceTarget || Math.random() < 0.45;
        const others = pool().filter((c) => c !== target);
        const col = isT ? target : pick(others);
        const s = size * rand(0.88, 1.12);
        const b = el('div', 'balloon');
        b.style.setProperty('--s', s + 'px');
        b.style.setProperty('--c', col.c);
        b.style.setProperty('--d', col.d);
        b.innerHTML = '<div class="bd"></div><div class="kn"></div><svg viewBox="0 0 20 100" preserveAspectRatio="none"><path d="M10 0 C 2 20, 18 40, 10 60 S 4 90, 10 100" fill="none" stroke="rgba(42,34,87,.35)" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>';
        const o = {
          node: b, col, s,
          x: rand(0, Math.max(0, W - s)), y: H + rand(10, 80),
          vy: H * rand(0.085, 0.12) * (1 + Math.min(L.step, 8) * 0.04),
          ph: rand(0, 6), amp: rand(8, 24), f: rand(0.8, 1.6), t: 0,
        };
        live.add(o);
        field.append(b);
        place(o);
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) popIt(o); });
      }

      function place(o) {
        const w = Math.sin(o.t * o.f + o.ph);
        o.node.style.transform = `translate(${o.x + w * o.amp}px,${o.y}px) rotate(${w * 6}deg)`;
      }

      g.loop((dt) => {
        for (const o of live) {
          o.t += dt;
          o.y -= o.vy * dt;
          place(o);
          if (o.y < -o.s * 2.6) { o.node.remove(); live.delete(o); }
        }
      });
      g.interval(() => {
        const hasTarget = [...live].some((o) => o.col === target && o.y > 0);
        spawn(!hasTarget && !busy);
      }, 850);

      function popIt(o) {
        if (!live.has(o)) return;
        live.delete(o);
        const r = o.node.querySelector('.bd').getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        o.node.remove();
        Sound.pop();
        FX.burst(cx, cy, { colors: [o.col.c, o.col.d, '#ffffff'], count: 22, speed: 480, kinds: ['circle', 'rect'] });
        FX.ring(cx, cy, o.col.c, o.s * 0.8);
        poke();
        if (busy) return;
        if (o.col === target) {
          got++;
          g.progress(got, NEED);
          g.timeout(() => Sound.ding(), 80);
          if (got >= NEED) {
            busy = true;
            if (!slips) L.good();
            L.board(slips);
            g.celebrate({ emoji: '🎈', then: newRound });
          } else {
            g.say(pick([`${target.s}!`, 'أحسنت!', 'نعم!', `${target.s}! رائع`]));
          }
        } else {
          // another colour: nothing bursts into stars, and one of the dots goes out again
          if (!slips++) L.bad(o.col);
          if (got) g.progress(--got, NEED);
          Sound.oops();
          g.say(`هذا ${o.col.s}`);
        }
      }

      const poke = g.idle(7000, () => {
        if (busy) return;
        ask();
        const t = [...live].find((o) => o.col === target && o.y > 0 && o.y < H * 0.8);
        if (t) t.node.classList.add('hint');
        else spawn(true);
      });

      banner.addEventListener('click', () => { Sound.tap(); ask(); });
      newRound();
    },
  });
})();
