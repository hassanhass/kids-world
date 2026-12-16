/* 14 — الفقاعات: pop the floating soap bubbles (some carry a little friend); drag a finger on empty space to blow new ones */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-bubbles{--wh:14vh}
.g-bubbles .bb-field{position:absolute;inset:0;z-index:2;touch-action:none;overflow:hidden}
.g-bubbles .bb-bub{position:absolute;left:0;top:0;width:var(--s);height:var(--s);will-change:transform;cursor:pointer}
.g-bubbles .bb-bub .fm{position:absolute;inset:0;border-radius:50%;animation:bubbles-wob var(--wd,2.6s) ease-in-out infinite;background:radial-gradient(circle at 32% 27%,rgba(255,255,255,.95) 0 6%,rgba(255,255,255,0) 15%),radial-gradient(circle at 70% 76%,rgba(255,255,255,.55) 0 4%,rgba(255,255,255,0) 10%),radial-gradient(circle,rgba(255,255,255,.05) 0 56%,rgba(255,255,255,.32) 74%,rgba(255,255,255,.85) 98%);box-shadow:inset 0 0 calc(var(--s)*.06) rgba(255,255,255,.75),0 0 calc(var(--s)*.06) rgba(255,255,255,.4)}
.g-bubbles .bb-bub .fm::before{content:"";position:absolute;inset:0;border-radius:50%;background:conic-gradient(from var(--h,0deg),#ff7ad9,#ffd36b,#7dffb0,#6bc8ff,#b48cff,#ff7ad9);-webkit-mask:radial-gradient(circle,transparent 57%,#000 80%);mask:radial-gradient(circle,transparent 57%,#000 80%);opacity:.72;animation:spin 7s linear infinite}
.g-bubbles .bb-bub .in{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--s)*.46);line-height:1;animation:bubbles-float 3s ease-in-out infinite;animation-delay:var(--fd,0s)}
.g-bubbles .bb-bub.hint .fm{box-shadow:0 0 0 calc(var(--s)*.05) #fff,0 0 calc(var(--s)*.4) calc(var(--s)*.1) #fff;animation:pulse .8s ease-in-out infinite}
.g-bubbles .bb-thing{position:absolute;z-index:3;left:0;top:0;line-height:1;pointer-events:none;will-change:transform}
.g-bubbles .bb-water{position:absolute;z-index:1;left:0;right:0;bottom:0;height:var(--wh);background:linear-gradient(180deg,#8fdcff 0%,#59b9f2 60%,#3fa2e6 100%)}
.g-bubbles .bb-water::before{content:"";position:absolute;left:-12vmin;right:-12vmin;top:-2.4vmin;height:5vmin;background:radial-gradient(circle at 50% 100%,#8fdcff 0 66%,rgba(143,220,255,0) 68%) 0 0/10vmin 5vmin repeat-x;animation:bubbles-wave 4s linear infinite}
.g-bubbles .bb-water::after{content:"";position:absolute;left:0;right:0;top:22%;height:16%;background:repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 6vmin,transparent 6vmin 16vmin);border-radius:999px;opacity:.6;animation:bubbles-wave 6s linear infinite reverse}
.g-bubbles .bb-duck{position:absolute;z-index:4;bottom:calc(var(--wh) - 5vmin);font-size:clamp(46px,11vmin,104px);line-height:1;cursor:pointer;touch-action:none}
.g-bubbles .bb-duck span{display:block;transform-origin:50% 90%;animation:bubbles-bob 2.4s ease-in-out infinite;filter:drop-shadow(0 .6vmin 0 rgba(42,34,87,.15))}
.g-bubbles .bb-duck.quack span{animation:bubbles-quack .5s ease-in-out}
@keyframes bubbles-wob{0%,100%{transform:scale(1,1)}25%{transform:scale(1.05,.95)}50%{transform:scale(.97,1.03)}75%{transform:scale(1.03,.97)}}
@keyframes bubbles-float{0%,100%{transform:translateY(0) rotate(-8deg)}50%{transform:translateY(-6%) rotate(8deg)}}
@keyframes bubbles-wave{to{transform:translateX(10vmin)}}
@keyframes bubbles-bob{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-12%) rotate(5deg)}}
@keyframes bubbles-quack{30%{transform:scale(1.2,.85) rotate(-10deg)}60%{transform:scale(.9,1.15) rotate(8deg)}}
`);

  const THINGS = [
    { e: '🐥', n: 'صوص' }, { e: '🐸', n: 'ضفدع' }, { e: '🐟', n: 'سمكة' }, { e: '🐢', n: 'سلحفاة' },
    { e: '🐰', n: 'أرنب' }, { e: '🐱', n: 'قطة' }, { e: '🐶', n: 'كلب' }, { e: '🦋', n: 'فراشة' },
    { e: '🐞', n: 'دعسوقة' }, { e: '🐝', n: 'نحلة' }, { e: '🐧', n: 'بطريق' }, { e: '🐼', n: 'باندا' },
    { e: '🐨', n: 'كوالا' }, { e: '🦀', n: 'سلطعون' }, { e: '🐙', n: 'أخطبوط' },
    { e: '🍎', n: 'تفاحة' }, { e: '🍓', n: 'فراولة' }, { e: '🍌', n: 'موزة' }, { e: '🍇', n: 'عنب' },
    { e: '🍊', n: 'برتقالة' }, { e: '🍒', n: 'كرز' }, { e: '🍉', n: 'بطيخ' }, { e: '🍋', n: 'ليمونة' }, { e: '🥝', n: 'كيوي' },
  ];
  const DROPS = ['#ffffff', '#d6f3ff', '#e8dcff', '#ffe0f3', '#d9fff0'];
  const GOAL = 15;

  App.register({
    id: 'bubbles',
    name: 'الفقاعات',
    emoji: '🫧',
    colors: ['#a6e9ff', '#4cc9ff', '#1d8fc4'],
    bg: 'radial-gradient(circle at 18% 20%,rgba(255,255,255,.6) 0 3%,rgba(255,255,255,0) 22%),radial-gradient(circle at 85% 35%,rgba(255,255,255,.4) 0 2%,rgba(255,255,255,0) 16%),linear-gradient(180deg,#6cc4ff 0%,#a9a6ff 55%,#f2a6d6 100%)',
    cat: 'colors',
    start(g) {
      let W = 0, H = 0, vmin = 4, waterTop = 0, pops = 0, lastThing = null, lastBlow = 0, celebrating = false;
      const live = new Set();
      const blowers = new Map();

      const water = el('div', 'bb-water');
      const field = el('div', 'bb-field');
      const duck = el('div', 'bb-duck', '<span>🦆</span>');
      g.root.append(water, field, duck);

      function measure() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        vmin = Math.min(W, H) / 100;
        const ins = App.insets();
        const wh = Math.max(60, H * 0.12) + ins.bottom;
        g.root.style.setProperty('--wh', wh + 'px');
        waterTop = H - wh;
        duck.style.left = Math.max(16, ins.left) + W * 0.1 + 'px';
      }
      measure();
      g.onResize(measure);

      const naturals = () => { let n = 0; for (const b of live) if (!b.blown) n++; return n; };

      function nextThing() {
        let t;
        do { t = pick(THINGS); } while (t === lastThing);
        lastThing = t;
        return t;
      }

      function spawn(o) {
        if (live.size >= 40) return null;
        const s = o.s;
        const node = el('div', 'bb-bub', '<div class="fm"></div>');
        node.style.setProperty('--s', s + 'px');
        node.style.setProperty('--h', rand(0, 360) + 'deg');
        node.style.setProperty('--wd', rand(2.2, 3.2) + 's');
        const b = { node, s, x: o.x, y: o.y, vx: o.vx || 0, vy: o.vy || 0, rise: o.rise, t: 0, ph: rand(0, 6), amp: rand(6, 18), f: rand(0.7, 1.4), thing: o.thing || null, blown: !!o.blown };
        if (b.thing) {
          const i = el('span', 'in', b.thing.e);
          i.style.setProperty('--fd', rand(-3, 0) + 's');
          node.append(i);
        }
        node._b = b;
        live.add(b);
        field.append(node);
        place(b);
        return b;
      }

      function spawnNatural(y) {
        const s = Math.max(84, Math.min(210, rand(15, 22) * vmin));
        return spawn({
          s, x: rand(s * 0.6, W - s * 0.6), y: y != null ? y : waterTop + s * 0.3,
          rise: H * rand(0.06, 0.09), vy: 0, thing: Math.random() < 0.7 ? nextThing() : null,
        });
      }

      function spawnBlown(x, y, fvx, fvy) {
        const s = Math.max(44, Math.min(120, rand(7, 13) * vmin));
        return spawn({
          s, x, y, blown: true,
          vx: fvx * 0.35 + rand(-30, 30), vy: fvy * 0.35 - rand(40, 90),
          rise: rand(30, 60), thing: Math.random() < 0.15 ? nextThing() : null,
        });
      }

      function place(b) {
        const sx = Math.sin(b.t * b.f + b.ph) * b.amp;
        b.node.style.transform = `translate(${(b.x + sx - b.s / 2).toFixed(1)}px,${(b.y - b.s / 2).toFixed(1)}px)`;
      }

      g.loop((dt) => {
        const drag = Math.pow(0.35, dt);
        for (const b of live) {
          b.t += dt;
          b.vx *= drag;
          b.vy += (-b.rise - b.vy) * Math.min(1, dt * 1.4);
          b.x += b.vx * dt;
          b.y += b.vy * dt;
          place(b);
          if (b.y < -b.s || b.x < -b.s * 1.5 || b.x > W + b.s * 1.5) { b.node.remove(); live.delete(b); }
        }
      });
      g.interval(() => {
        if (naturals() < (W > H ? 7 : 5)) spawnNatural();
      }, 950);

      function popSnd(s) {
        const f = Math.max(480, 1500 - s * 4);
        Sound.tone({ freq: f, slide: f * 0.25, dur: 0.1, vol: 0.4 });
        Sound.noise({ dur: 0.05, vol: 0.3, freq: 3000, q: 0.8 });
      }

      function pop(b) {
        if (!live.has(b)) return;
        live.delete(b);
        const r = b.node.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        b.node.remove();
        popSnd(b.s);
        FX.burst(cx, cy, { colors: DROPS, count: Math.round(10 + b.s / 10), speed: 260 + b.s, size: [4, 9], kinds: ['circle'], g: 700, life: [0.4, 0.8] });
        FX.ring(cx, cy, '#ffffff', b.s * 0.7);
        if (b.thing) tumble(b.thing, cx, cy, b.s);
        pops++;
        g.progress(pops % GOAL || GOAL, GOAL);
        if (pops % GOAL === 0 && !celebrating) {
          celebrating = true;
          g.timeout(() => g.celebrate({ emoji: '🫧', text: 'فقاعات كثيرة!', say: `${g.cheer()} فقاعات كثيرة!`, then: () => { celebrating = false; g.progress(pops % GOAL, GOAL); } }), b.thing ? 1300 : 500);
        }
      }

      function tumble(th, cx, cy, s) {
        const rr = g.root.getBoundingClientRect();
        const fs = Math.max(44, s * 0.5);
        const n = el('div', 'bb-thing', th.e);
        n.style.fontSize = fs + 'px';
        g.root.append(n);
        const x = cx - rr.left - fs / 2, y = cy - rr.top - fs / 2;
        const floor = Math.max(y + fs * 0.4, waterTop - fs * 0.55);
        const dx = rand(-0.7, 0.7) * s, rot = pick([-360, 360]) + rand(-12, 12);
        const T = (a, b, sc, r) => `translate(${a.toFixed(1)}px,${b.toFixed(1)}px) scale(${sc}) rotate(${r.toFixed(1)}deg)`;
        const dur = 1900;
        try {
          const an = n.animate(
            [
              { transform: T(x, y, 0.8, 0), opacity: 1, easing: 'ease-out' },
              { transform: T(x + dx * 0.2, y - s * 0.3, 1.3, rot * 0.15), opacity: 1, offset: 0.14, easing: 'ease-in' },
              { transform: T(x + dx, floor, 1.15, rot), opacity: 1, offset: 0.55, easing: 'ease-out' },
              { transform: T(x + dx, floor - fs * 0.35, 1.1, rot), opacity: 1, offset: 0.66, easing: 'ease-in' },
              { transform: T(x + dx, floor, 1.05, rot), opacity: 1, offset: 0.78 },
              { transform: T(x + dx, floor + fs * 0.4, 0.85, rot), opacity: 0 },
            ],
            { duration: dur, fill: 'forwards' }
          );
          an.onfinish = () => n.remove();
        } catch (e) {}
        g.timeout(() => n.remove(), dur + 200);
        g.timeout(() => {
          const sx = rr.left + x + dx + fs / 2, sy = rr.top + floor + fs * 0.8;
          FX.burst(sx, sy, { colors: ['#ffffff', '#bfeaff', '#8fdcff'], count: 12, speed: 300, size: [4, 8], kinds: ['circle'], g: 900, life: [0.3, 0.6] });
          Sound.noise({ dur: 0.18, vol: 0.18, freq: 900, sweep: 300, q: 0.8, type: 'lowpass' });
        }, dur * 0.55);
        g.say(th.n + '!');
      }

      // pop on touch, or blow a stream when the finger lands on empty space
      g.on(field, 'pointerdown', (e) => {
        e.preventDefault();
        poke();
        const t = e.target && e.target.closest ? e.target.closest('.bb-bub') : null;
        if (t && t._b) { pop(t._b); return; }
        try { field.setPointerCapture(e.pointerId); } catch (_) {}
        const rr = g.root.getBoundingClientRect();
        const p = { x: e.clientX - rr.left, y: e.clientY - rr.top, t: performance.now(), acc: 0, vx: 0, vy: 0 };
        blowers.set(e.pointerId, p);
        spawnBlown(p.x, p.y, 0, 0);
        blowSnd(true);
      });
      g.on(field, 'pointermove', (e) => {
        const p = blowers.get(e.pointerId);
        if (!p) return;
        const rr = g.root.getBoundingClientRect();
        const x = e.clientX - rr.left, y = e.clientY - rr.top, now = performance.now();
        const dt = Math.max(0.008, (now - p.t) / 1000);
        const d = Math.hypot(x - p.x, y - p.y);
        p.vx = p.vx * 0.6 + ((x - p.x) / dt) * 0.4;
        p.vy = p.vy * 0.6 + ((y - p.y) / dt) * 0.4;
        p.acc += d;
        p.x = x; p.y = y; p.t = now;
        const gap = Math.max(26, 6 * vmin);
        if (p.acc > gap) {
          p.acc = 0;
          const vx = Math.max(-500, Math.min(500, p.vx)), vy = Math.max(-500, Math.min(500, p.vy));
          spawnBlown(x, y, vx, vy);
          blowSnd(false);
          poke();
        }
      });
      const up = (e) => blowers.delete(e.pointerId);
      g.on(field, 'pointerup', up);
      g.on(field, 'pointercancel', up);

      function blowSnd(force) {
        const now = performance.now();
        if (!force && now - lastBlow < 90) return;
        lastBlow = now;
        Sound.tone({ freq: rand(500, 900), slide: rand(1100, 1500), dur: 0.08, vol: 0.06 });
      }

      // the rubber duck quacks and blows a few bubbles
      g.on(duck, 'pointerdown', (e) => {
        e.preventDefault();
        poke();
        duck.classList.remove('quack'); void duck.offsetWidth; duck.classList.add('quack');
        // a real duck; the synthesised quack and spoken «كواك» only if the recording is missing
        if (!App.SFX.play('duck')) {
          Sound.tone({ freq: 520, type: 'square', dur: 0.12, vol: 0.07, slide: 360 });
          Sound.tone({ freq: 500, type: 'square', dur: 0.14, vol: 0.07, slide: 330, delay: 0.17 });
          g.say('كواك كواك!');
        }
        const rr = g.root.getBoundingClientRect(), r = duck.getBoundingClientRect();
        for (let i = 0; i < 4; i++) {
          g.timeout(() => spawnBlown(r.left - rr.left + r.width * 0.75, r.top - rr.top + r.height * 0.2, rand(60, 200), rand(-200, -80)), i * 120);
        }
      });

      const poke = g.idle(10000, () => {
        g.say('فرقع الفقاعات!');
        const b = spawnNatural(H * 0.62);
        if (b) b.node.classList.add('hint');
      });

      for (let i = 0; i < 4; i++) spawnNatural(rand(H * 0.3, waterTop));
      g.progress(0, GOAL);
      g.timeout(() => g.say('فرقع الفقاعات! وحرّك إصبعك لتصنع فقاعات جديدة'), 300);
    },
  });
})();
