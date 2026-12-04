/* 19 — صيد الأرقام: hear a number, tap the fish wearing it, and reel it up out of the pond */
(() => {
  const { el, pick, rand, shuffle, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-fishing .fi-sun{position:absolute;top:calc(var(--top) - 2vmin);left:calc(var(--side) + 2vmin);width:16vmin;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 38% 35%,#fff7c2 0,#ffd23f 55%,#ffb703 100%);box-shadow:0 0 5vmin 1vmin rgba(255,210,63,.6);pointer-events:none}
.g-fishing .fi-water{position:absolute;left:0;right:0;bottom:0;top:var(--wt,40%);background:linear-gradient(180deg,#5fd0ff 0%,#2a9df4 38%,#1a6fd1 75%,#14509e 100%);overflow:hidden}
.g-fishing .fi-water::before{content:"";position:absolute;left:-20vmin;right:-20vmin;top:0;height:2.4vmin;background:radial-gradient(ellipse 50% 100% at 50% 0,rgba(255,255,255,.75) 0 45%,transparent 50%) 0 0/10vmin 2.4vmin repeat-x;animation:fishing-wave 5s linear infinite}
.g-fishing .fi-water::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 30% 6% at 25% 30%,rgba(255,255,255,.18),transparent),radial-gradient(ellipse 26% 5% at 70% 55%,rgba(255,255,255,.14),transparent),radial-gradient(ellipse 22% 5% at 40% 78%,rgba(255,255,255,.1),transparent);pointer-events:none}
.g-fishing .fi-bub{position:absolute;bottom:-4vmin;width:var(--b);height:var(--b);border-radius:50%;border:.3vmin solid rgba(255,255,255,.7);background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.8) 0 18%,rgba(255,255,255,.12) 22%);animation:fishing-rise var(--t) linear infinite;animation-delay:var(--dl);pointer-events:none}
.g-fishing .fi-deco{position:absolute;bottom:-1vmin;font-size:var(--z);line-height:1;transform-origin:50% 100%;animation:fishing-sway 3.4s ease-in-out infinite;animation-delay:var(--dl);pointer-events:none;opacity:.95}
.g-fishing .fi-fish{position:absolute;left:0;top:0;width:var(--fs);height:var(--fs);z-index:3;cursor:pointer;touch-action:none;will-change:transform}
.g-fishing .fi-fish .e{position:absolute;inset:0;transition:transform .22s}
.g-fishing .fi-fish .e.r{transform:scaleX(-1)}
.g-fishing .fi-fish .s{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--fs)*.88);line-height:1;filter:drop-shadow(0 .8vmin .4vmin rgba(0,30,80,.3));animation:fishing-swim 1.1s ease-in-out infinite;animation-delay:var(--dl)}
.g-fishing .fi-fish.dart .s{animation-duration:.25s}
.g-fishing .fi-fish.hooked{z-index:6}
.g-fishing .fi-fish.hooked .s{animation:fishing-flap .18s ease-in-out infinite}
.g-fishing .fi-fish.hooked .e{transform:rotate(80deg)}
.g-fishing .fi-fish.hooked .e.r{transform:scaleX(-1) rotate(80deg)}
.g-fishing .fi-fish .b{position:absolute;left:50%;top:56%;width:44%;height:44%;margin:-22% 0 0 -22%;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--fs)*.33);line-height:1;padding-top:.1em;color:var(--c);box-shadow:0 0 0 calc(var(--fs)*.035) var(--c),0 calc(var(--fs)*.04) 0 calc(var(--fs)*.035) rgba(0,0,0,.2)}
.g-fishing .fi-fish.flying{z-index:40;transition:transform .65s cubic-bezier(.5,-0.3,.7,1),opacity .65s}
.g-fishing .fi-line{position:absolute;left:0;top:0;width:0;height:0;z-index:4;pointer-events:none}
.g-fishing .fi-line i{position:absolute;left:-1px;top:0;width:2.5px;height:var(--h,0px);background:linear-gradient(90deg,rgba(255,255,255,.5),rgba(42,34,87,.75))}
.g-fishing .fi-line svg{position:absolute;left:calc(var(--hk) * -.58);top:calc(var(--h,0px) - 1px);width:var(--hk);height:calc(var(--hk) * 1.35);overflow:visible}
@keyframes fishing-wave{to{transform:translateX(10vmin)}}
@keyframes fishing-rise{0%{transform:translate(0,0);opacity:0}10%{opacity:1}50%{transform:translate(2vmin,-45vh)}100%{transform:translate(-1vmin,-90vh);opacity:.2}}
@keyframes fishing-sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes fishing-swim{0%,100%{transform:rotate(-5deg) translateY(0)}50%{transform:rotate(5deg) translateY(-4%)}}
@keyframes fishing-flap{0%,100%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}}
`);

  const FISH = ['🐟', '🐠', '🐡'];
  const BADGE = ['#ff3b55', '#ff8a00', '#2fbf55', '#2f86ff', '#a64dff', '#ff4fae', '#00a99d'];
  const HOOK = '<svg viewBox="0 0 24 32" aria-hidden="true"><circle cx="14" cy="3" r="2.4" fill="none" stroke="#5b6078" stroke-width="2.2"/><path d="M14 5 V21 A6 6 0 0 1 2 21 V16 L5.5 19" fill="none" stroke="#7b8199" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  App.register({
    id: 'fishing',
    name: 'صيد الأرقام',
    emoji: '🎣',
    colors: ['#6fd6ff', '#1fa2f2', '#0f6fb5'],
    bg: 'linear-gradient(180deg,#9fe0ff 0%,#d9f5ff 100%)',
    cat: 'numbers',
    start(g) {
      const SET = 5;
      let level = 0, caught = 0, wrong = 0, busy = false, target = null, lastN = 0, askT = null;
      let W = 0, H = 0, wt = 0, fsz = 100, lanes = [];
      let fish = [];
      const hook = { st: 'idle', x: 0, y: 0, f: null, t: 0, splashed: false };

      const sun = el('div', 'fi-sun');
      const water = el('div', 'fi-water');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">اصطد السمكة</span><span class="nb" style="color:#1a6fd1;font-size:1.25em;line-height:1"></span>');
      const line = el('div', 'fi-line', `<i></i>${HOOK}`);
      g.root.append(sun, water, line, q);
      line.style.display = 'none';

      // decorations: rising bubbles and swaying plants
      for (let i = 0; i < 9; i++) {
        const b = el('div', 'fi-bub');
        b.style.cssText = `left:${rand(3, 95)}%;--b:${rand(1.2, 3.2)}vmin;--t:${rand(7, 13)}s;--dl:${-rand(0, 12)}s`;
        water.append(b);
      }
      ['🌿', '🪸', '🐚', '🌿', '🪨', '🌿'].forEach((e, i) => {
        const d = el('div', 'fi-deco', e);
        d.style.cssText = `left:${4 + i * 17 + rand(-3, 3)}%;--z:${e === '🌿' ? rand(9, 13) : rand(6, 8)}vmin;--dl:${-i * 0.7}s`;
        water.append(d);
      });

      const pool = () => (level === 0 ? 5 : level === 1 ? 7 : 9);
      const nFish = () => (level === 0 ? 3 : 4);
      const ask = () => { if (target) g.say(`اصطد السمكة رقم ${NUMS[target.n]}!`); };

      function measure() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        wt = q.offsetTop + q.offsetHeight + Math.max(10, Math.min(W, H) * 0.025);
        g.root.style.setProperty('--wt', wt + 'px');
        const ins = App.insets();
        const bot = ins.bottom + Math.min(W, H) * 0.06;
        const n = nFish();
        const top = wt + Math.min(W, H) * 0.03;
        const laneH = Math.max(40, (H - bot - top) / n);
        fsz = Math.max(56, Math.min(laneH * 0.9, W * 0.27, 180));
        g.root.style.setProperty('--fs', fsz + 'px');
        lanes = [];
        for (let i = 0; i < n; i++) lanes.push(top + laneH * (i + 0.5));
        fish.forEach((f) => { if (f.lane < lanes.length) f.laneY = lanes[f.lane]; });
      }

      function face(f, d) {
        f.dir = d;
        // Apple's fish emoji face left: mirror them when swimming right
        f.e.classList.toggle('r', d > 0);
      }

      function makeFish(lane, n, enter) {
        const node = el('div', 'fi-fish', `<div class="e"><div class="s">${pick(FISH)}</div></div><div class="b">${arNum(n)}</div>`);
        node.style.setProperty('--c', pick(BADGE));
        node.querySelector('.s').style.setProperty('--dl', -rand(0, 1) + 's');
        g.root.insertBefore(node, line);
        const f = {
          node, n, lane, e: node.querySelector('.e'), b: node.querySelector('.b'),
          laneY: lanes[lane], y: lanes[lane], x: 0, dir: 1, st: 'swim', boost: 1,
          speed: W * rand(0.06, 0.09) * (1 + Math.min(level, 4) * 0.08), ph: rand(0, 6), bf: rand(1.2, 2), amp: Math.min(10, fsz * 0.07),
        };
        if (enter) {
          const fromLeft = Math.random() < 0.5;
          f.x = fromLeft ? -fsz : W + fsz;
          face(f, fromLeft ? 1 : -1);
        } else {
          f.x = rand(fsz * 0.7, Math.max(fsz * 0.8, W - fsz * 0.7));
          face(f, Math.random() < 0.5 ? 1 : -1);
          App.popIn(node.firstChild, lane * 120);
        }
        node.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tapFish(f); });
        place(f);
        fish.push(f);
        return f;
      }

      function place(f) {
        f.node.style.transform = `translate(${f.x - fsz / 2}px,${f.y - fsz / 2}px)`;
      }

      function freshNumber() {
        const have = fish.map((f) => f.n);
        const opts = [];
        for (let i = 1; i <= pool(); i++) if (!have.includes(i)) opts.push(i);
        return pick(opts);
      }

      function newSchool() {
        fish.forEach((f) => f.node.remove());
        fish = [];
        measure();
        const nums = shuffle(Array.from({ length: pool() }, (_, i) => i + 1)).slice(0, nFish());
        nums.forEach((n, i) => makeFish(i, n, false));
      }

      function newTarget() {
        const free = fish.filter((f) => f.st === 'swim' || f.st === 'dart');
        const onScreen = free.filter((f) => f.x > fsz * 0.3 && f.x < W - fsz * 0.3);
        const list = onScreen.length ? onScreen : free;
        if (!list.length) { g.timeout(newTarget, 500); return; }
        const prefer = list.filter((f) => f.n !== lastN);
        target = pick(prefer.length ? prefer : list);
        lastN = target.n;
        wrong = 0;
        busy = false;
        fish.forEach((f) => f.b.classList.remove('pulse'));
        q.querySelector('.nb').textContent = arNum(target.n);
        App.anim(q.querySelector('.nb'), 'pulse', 900);
        ask();
      }

      function tapFish(f) {
        poke();
        if (busy || !target || f.st === 'hooked' || f.st === 'gone') return;
        if (askT) { g.clear(askT); askT = null; }
        if (f === target) {
          busy = true;
          cast(f);
          return;
        }
        // wrong fish: it says its number and darts away
        wrong++;
        Sound.oops();
        g.say(`هذه السمكة رقم ${NUMS[f.n]}`);
        const r = f.node.getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, { colors: ['#ffffff', '#bfe9ff'], kinds: ['circle'], count: 12, speed: 260, g: -200, size: [5, 10] });
        face(f, -f.dir);
        f.st = 'dart'; f.boost = 6;
        f.node.classList.add('dart');
        askT = g.timeout(ask, 2000);
        if (wrong >= 2) target.b.classList.add('pulse');
      }

      // ---------- the hook: drop from the top, bite, reel up through the surface ----------
      function cast(f) {
        f.st = 'hold';
        f.b.classList.remove('pulse');
        hook.st = 'drop'; hook.f = f; hook.x = f.x; hook.y = 0; hook.splashed = false;
        line.style.display = '';
        line.style.setProperty('--hk', Math.max(18, fsz * 0.24) + 'px');
        Sound.tone({ freq: 1500, slide: 420, dur: 0.38, type: 'triangle', vol: 0.12 });
        g.say(g.cheer());
      }
      function hookTip() { return hook.y + Math.max(18, fsz * 0.24) * 1.2; }
      function drawLine() {
        line.style.transform = `translate(${hook.x}px,0)`;
        line.style.setProperty('--h', Math.max(0, hook.y) + 'px');
      }
      function bite(f) {
        hook.st = 'reel';
        f.st = 'hooked';
        f.node.classList.add('hooked');
        Sound.tone({ freq: 900, slide: 300, dur: 0.12, vol: 0.3 });
        for (let i = 0; i < 9; i++) Sound.noise({ dur: 0.03, vol: 0.18, freq: 3200, q: 3, delay: 0.15 + i * 0.08 });
        const r = f.node.getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, { colors: ['#ffffff', '#bfe9ff'], kinds: ['circle'], count: 14, speed: 240, g: -220, size: [5, 11] });
      }
      function splash(x) {
        const rr = g.root.getBoundingClientRect();
        const sx = rr.left + x, sy = rr.top + wt;
        Sound.noise({ dur: 0.5, vol: 0.4, freq: 1400, sweep: 300, q: 0.7, type: 'lowpass' });
        Sound.noise({ dur: 0.25, vol: 0.2, freq: 3000, q: 1 });
        FX.burst(sx, sy, { colors: ['#ffffff', '#bfe9ff', '#7fd3ff'], kinds: ['circle'], count: 30, speed: 520, g: 1300, size: [6, 13] });
        FX.ring(sx, sy, '#ffffff', fsz * 1.2);
      }
      function landed(f) {
        hook.st = 'hang';
        const rr = g.root.getBoundingClientRect();
        const c = App.center(f.node.getBoundingClientRect());
        FX.burst(c.x, c.y, { count: 28 });
        FX.floatUp(c.x, c.y, ['💖', '⭐', '✨'], 3);
        Sound.good();
        g.say(`${g.cheer()} رقم ${NUMS[f.n]}!`);
        // fly into the next progress star
        const pr = App.$('#progress');
        const slot = pr && pr.children[caught];
        const t = slot ? App.center(slot.getBoundingClientRect()) : { x: rr.left + W / 2, y: rr.top + 20 };
        g.timeout(() => {
          hook.st = 'up';
          f.node.classList.add('flying');
          f.node.style.transform = `translate(${t.x - rr.left - fsz / 2}px,${t.y - rr.top - fsz / 2}px) scale(.25)`;
          f.node.style.opacity = '0.3';
        }, 650);
        g.timeout(() => {
          f.node.remove();
          fish = fish.filter((o) => o !== f);
          caught++;
          g.progress(caught, SET);
          if (caught >= SET) {
            g.timeout(() => g.celebrate({
              emoji: '🎣',
              text: 'صياد ماهر!',
              say: 'صياد ماهر! أحسنت!',
              then: () => { level++; caught = 0; g.progress(0, SET); newSchool(); g.timeout(newTarget, 900); },
            }), 300);
          } else {
            makeFish(f.lane, freshNumber(), true);
            g.timeout(newTarget, 900);
          }
        }, 1350);
      }

      g.loop((dt, t) => {
        const ts = t / 1000;
        const minX = fsz * 0.55, maxX = W - fsz * 0.55;
        for (const f of fish) {
          if (f.st === 'swim' || f.st === 'dart') {
            if (f.st === 'dart') {
              f.boost = Math.max(1, f.boost - dt * 5);
              if (f.boost <= 1.02) { f.st = 'swim'; f.node.classList.remove('dart'); }
            }
            f.x += f.dir * f.speed * f.boost * dt;
            if (f.x > maxX && f.dir > 0) face(f, -1);
            else if (f.x < minX && f.dir < 0) face(f, 1);
            f.y = f.laneY + Math.sin(ts * f.bf + f.ph) * f.amp;
          }
          if (f.st !== 'gone' && !f.node.classList.contains('flying')) place(f);
        }
        if (hook.st === 'drop') {
          const f = hook.f;
          const goal = f.y - fsz * 0.42;
          hook.y = Math.min(goal, hook.y + Math.max(900, H * 1.8) * dt);
          if (hook.y >= goal) bite(f);
          drawLine();
        } else if (hook.st === 'reel') {
          const f = hook.f;
          // the fish ends up dangling just above the surface
          const endY = Math.max(fsz * 0.6, wt - fsz * 0.38);
          hook.y -= Math.max(420, H * 0.75) * dt;
          f.y = hook.y + fsz * 0.42;
          f.x += (hook.x - f.x) * Math.min(1, dt * 8);
          if (!hook.splashed && f.y < wt + fsz * 0.1) { hook.splashed = true; splash(f.x); }
          if (f.y <= endY) { f.y = endY; hook.y = endY - fsz * 0.42; landed(f); }
          drawLine();
        } else if (hook.st === 'up') {
          hook.y -= Math.max(900, H * 1.6) * dt;
          drawLine();
          if (hook.y <= -20) { hook.st = 'idle'; line.style.display = 'none'; }
        }
      });

      // tapping the water makes little bubbles
      water.addEventListener('pointerdown', (e) => {
        if (!g.alive) return;
        e.preventDefault();
        poke();
        Sound.tone({ freq: rand(500, 800), slide: rand(900, 1300), dur: 0.12, vol: 0.12 });
        FX.burst(e.clientX, e.clientY, { colors: ['#ffffff', '#bfe9ff'], kinds: ['circle'], count: 8, speed: 180, g: -260, size: [5, 10], life: [0.5, 0.9] });
      });

      const poke = g.idle(8000, () => {
        if (busy || !target) return;
        ask();
        target.b.classList.add('pulse');
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.onResize(() => {
        const oldW = W;
        measure();
        if (oldW) fish.forEach((f) => { f.x = (f.x / oldW) * W; f.speed = (f.speed / oldW) * W; });
      });
      g.progress(0, SET);
      newSchool();
      g.timeout(newTarget, 700);
    },
  });
})();
