/* 38 — حوض السمك: a calm aquarium sandbox — tap fish, blow bubbles, sprinkle food, add fish and count them */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-aquarium{--sand:calc(var(--bot) + clamp(78px,16vmin,140px))}
.g-aquarium .aq-rays{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(100deg,rgba(255,255,255,.09) 0 5%,transparent 5% 13%);-webkit-mask-image:linear-gradient(#000,transparent 75%);mask-image:linear-gradient(#000,transparent 75%);animation:aq-shimmer 9s ease-in-out infinite alternate}
.g-aquarium .aq-sand{position:absolute;left:-5%;right:-5%;bottom:0;height:var(--sand);background:radial-gradient(circle,rgba(200,150,80,.35) 1px,transparent 1.5px) 0 0/2.6vmin 2.6vmin,linear-gradient(180deg,#f6dea6 0%,#e9c27c 100%);border-radius:50% 50% 0 0/4vmin 4vmin 0 0}
.g-aquarium .aq-deco{position:absolute;pointer-events:none;line-height:1}
.g-aquarium .aq-weed{position:absolute;bottom:calc(var(--sand) - 3vmin);transform-origin:50% 100%;animation:aq-sway var(--d,4s) ease-in-out infinite alternate;pointer-events:none}
.g-aquarium .aq-weed svg{width:100%;height:100%;display:block;overflow:visible}
.g-aquarium canvas.aq-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.g-aquarium .aq-fish{position:absolute;left:0;top:0;width:1em;height:1em;line-height:1;pointer-events:none;will-change:transform}
.g-aquarium .aq-fish .fl{width:100%;height:100%;transition:transform .35s ease-in-out}
.g-aquarium .aq-fish .fe{display:grid;place-items:center;width:100%;height:100%;animation:aq-wig 2.2s ease-in-out infinite;animation-delay:var(--dl,0s)}
.g-aquarium .aq-fish .fe.boing{animation:aq-boing .7s ease-out}
.g-aquarium .aq-fish .fe.puff{animation:aq-puff 1.4s ease-in-out}
.g-aquarium .aq-fish .fe.chomp{animation:aq-chomp .45s ease-in-out}
.g-aquarium .aq-fish .fe.glow{animation:aq-boing .7s ease-out;filter:drop-shadow(0 0 1.4vmin #fff)}
.g-aquarium .aq-crab{position:absolute;z-index:2;font-size:clamp(40px,8vmin,72px);line-height:1;cursor:pointer;touch-action:none}
.g-aquarium .aq-num{position:absolute;z-index:6;left:0;top:0;width:2.2em;height:2.2em;margin:-1.1em 0 0 -1.1em;border-radius:50%;background:#fff;color:#2a7fd6;display:grid;place-items:center;font-weight:800;font-size:clamp(20px,4.4vmin,40px);box-shadow:0 .6vmin 0 rgba(42,34,87,.2);pointer-events:none;animation:aq-num 1.3s ease-out forwards}
.g-aquarium .aq-shaker{position:absolute;z-index:6;left:0;top:0;width:clamp(50px,10vmin,90px);height:clamp(66px,13vmin,120px);pointer-events:none}
.g-aquarium .aq-shaker svg{width:100%;height:100%;display:block}
.g-aquarium .aq-bar{position:absolute;z-index:5;left:var(--side);right:var(--side);bottom:var(--bot);display:flex;justify-content:space-between;align-items:center;gap:3vmin;pointer-events:none}
.g-aquarium .aq-btn{pointer-events:auto;display:flex;align-items:center;gap:.35em;height:clamp(66px,12.5vmin,108px);padding:0 .9em 0 .6em;border-radius:999px;background:#fff;font-weight:800;font-size:clamp(16px,3.4vmin,30px);white-space:nowrap;box-shadow:0 .9vmin 0 rgba(42,34,87,.2),0 1.6vmin 3vmin rgba(42,34,87,.18);transition:transform .12s,opacity .3s}
.g-aquarium .aq-btn:active{transform:scale(.94)}
.g-aquarium .aq-btn .ic{display:grid;place-items:center;width:1.9em;height:1.9em;font-size:1.25em;line-height:1}
.g-aquarium .aq-btn .ic svg{width:100%;height:100%;display:block}
.g-aquarium .aq-btn.hint{animation:pulse .9s ease-in-out infinite}
.g-aquarium .aq-btn.full{opacity:.6}
@keyframes aq-shimmer{from{transform:translateX(-4%)}to{transform:translateX(4%)}}
@keyframes aq-sway{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes aq-wig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg) translateY(-3%)}}
@keyframes aq-boing{0%,100%{transform:scale(1)}30%{transform:scale(1.3,.8) translateY(-10%)}60%{transform:scale(.9,1.15)}}
@keyframes aq-puff{0%,100%{transform:scale(1)}20%,75%{transform:scale(1.6)}}
@keyframes aq-chomp{0%,100%{transform:scale(1)}25%,75%{transform:scale(1.18,.86)}50%{transform:scale(.94,1.08)}}
@keyframes aq-num{0%{transform:scale(0) translateY(0);opacity:0}25%{transform:scale(1.15) translateY(-20%);opacity:1}75%{opacity:1}100%{transform:scale(1) translateY(-90%);opacity:0}}
`);

  const KINDS = [
    { e: '🐠', n: 'سمكة ملوّنة', k: 1 },
    { e: '🐟', n: 'سمكة زرقاء', k: 1 },
    { e: '🐡', n: 'سمكة منتفخة', k: 1, puff: 1 },
    { e: '🐬', n: 'دلفين', k: 1.25 },
    { e: '🐙', n: 'أخطبوط', k: 1, noflip: 1 },
    { e: '🐢', n: 'سلحفاة', k: 1.1 },
    { e: '🐳', n: 'حوت صغير', k: 1.3 },
    { e: '🦐', n: 'روبيان', k: 0.85 },
    { e: '🦑', n: 'حبّار', k: 1, noflip: 1 },
  ];
  const FLAKE_C = ['#ff7a3d', '#ffb020', '#ff4d6d', '#ffd23f'];
  const WEED = (c1, c2) => `<svg viewBox="0 0 40 120" preserveAspectRatio="none" aria-hidden="true"><path d="M20 120 C6 100 34 84 20 64 S8 28 22 4" stroke="${c1}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M20 120 C30 104 10 92 22 76 S32 50 26 34" stroke="${c2}" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  const SHAKER = '<svg viewBox="0 0 60 80" aria-hidden="true"><rect x="10" y="20" width="40" height="56" rx="8" fill="#ff9a2e"/><rect x="8" y="8" width="44" height="16" rx="5" fill="#e0e6ee"/><circle cx="20" cy="16" r="2.2" fill="#8a96a3"/><circle cx="30" cy="16" r="2.2" fill="#8a96a3"/><circle cx="40" cy="16" r="2.2" fill="#8a96a3"/><rect x="15" y="36" width="30" height="26" rx="6" fill="#fff"/><path d="M20 49 Q27 41 35 49 Q27 57 20 49 Z M35 49 L41 44 L41 54 Z" fill="#3fb6ff"/><circle cx="25" cy="48" r="1.3" fill="#2a2257"/></svg>';

  App.register({
    id: 'aquarium',
    name: 'حوض السمك',
    emoji: '🐠',
    cat: 'nature',
    colors: ['#7fe0ff', '#2fb0e8', '#1a72a8'],
    bg: 'linear-gradient(180deg,#5fd4ff 0%,#2aa6e6 45%,#1878c2 100%)',
    start(g) {
      const MAX = 10;
      let W = 0, H = 0, top = 80, sandY = 0, bs = 80, dpr = 1, counting = false, celebrating = false, lastFeed = 0, time = 0, ambient = 0;
      const fishes = [], flakes = [], bubbles = [];

      g.root.append(el('div', 'aq-rays'), el('div', 'aq-sand'));
      const weeds = [[4, 30, '#2fbf71', '#27a862', 3.4], [14, 22, '#3fd18a', '#2fbf71', 4.2], [84, 34, '#2fbf71', '#1f9a58', 3.8], [93, 24, '#56d68f', '#2fbf71', 4.6], [62, 18, '#3fd18a', '#27a862', 5]];
      weeds.forEach(([x, h, c1, c2, d]) => {
        const w = el('div', 'aq-weed', WEED(c1, c2));
        w.style.cssText = `left:${x}%;height:${h}vmin;width:${h * 0.34}vmin;--d:${d}s;margin-left:${-h * 0.17}vmin`;
        g.root.append(w);
      });
      [['🪸', 22, 7], ['🐚', 46, 5], ['🪨', 74, 6], ['🪸', 70, 6.5]].forEach(([e, x, s]) => {
        const d = el('div', 'aq-deco', e);
        d.style.cssText = `left:${x}%;bottom:calc(var(--sand) - ${s * 0.55}vmin);font-size:${s}vmin`;
        g.root.append(d);
      });
      const cv = el('canvas', 'aq-cv');
      const layer = el('div');
      layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
      const crab = el('div', 'aq-crab', '🦀');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">أطعم السمك!</span>');
      const bar = el('div', 'aq-bar');
      const feedBtn = el('button', 'aq-btn', `<span class="ic">${SHAKER}</span><span>أطعم السمك</span>`);
      const addBtn = el('button', 'aq-btn', '<span class="ic">🐠</span><span>أضف سمكة</span>');
      bar.append(feedBtn, addBtn);
      g.root.append(cv, layer, crab, bar, q);
      const ctx = cv.getContext('2d');
      const setQ = (t) => { q.querySelector('.t').textContent = t; };

      function measure() {
        const R = g.root.getBoundingClientRect();
        W = R.width; H = R.height;
        top = App.topSpace() - R.top;
        const sand = g.root.querySelector('.aq-sand');
        sandY = H - sand.offsetHeight + sand.offsetHeight * 0.12;
        bs = Math.max(52, Math.min(Math.min(W, H) * 0.12, 120));
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        crab.style.left = W * 0.5 - crab.offsetWidth * 0.5 + 'px';
        crab.style.top = sandY - crab.offsetHeight * 0.2 + 'px';
        fishes.forEach((f) => { f.size = bs * f.kind.k; f.el.style.fontSize = f.size + 'px'; clampFish(f); pickTarget(f); });
      }
      const yMin = (f) => top + f.size * 0.6;
      const yMax = (f) => sandY - f.size * 0.4;
      function clampFish(f) {
        f.y = Math.max(yMin(f), Math.min(yMax(f), f.y));
        if (!f.entering) f.x = Math.max(f.size * 0.5, Math.min(W - f.size * 0.5, f.x));
      }
      function pickTarget(f) {
        f.tx = rand(f.size * 0.6, W - f.size * 0.6);
        f.ty = rand(yMin(f), yMax(f));
      }
      function setDir(f, d) {
        f.dir = d;
        if (!f.kind.noflip) f.flip.style.transform = d > 0 ? 'scaleX(-1)' : 'scaleX(1)'; // emoji art faces left
      }

      // ---------- fish ----------
      function addFish(kind, enter) {
        const node = el('div', 'aq-fish');
        const flip = el('div', 'fl');
        const emo = el('span', 'fe', kind.e);
        emo.style.setProperty('--dl', rand(-2, 0) + 's');
        flip.append(emo);
        node.append(flip);
        layer.append(node);
        const f = { kind, el: node, flip, emo, size: bs * kind.k, vx: 0, vy: 0, dir: -1, sp: bs * rand(0.55, 0.85), ph: rand(0, 6), ate: false, target: null, re: 0, entering: false };
        node.style.fontSize = f.size + 'px';
        if (enter) {
          const left = Math.random() < 0.5;
          f.x = left ? -f.size : W + f.size;
          f.y = rand(top + H * 0.15, sandY - H * 0.2);
          f.entering = true;
          setDir(f, left ? 1 : -1);
          f.vx = (left ? 1 : -1) * f.sp * 1.5;
          f.tx = left ? rand(W * 0.25, W * 0.5) : rand(W * 0.5, W * 0.75);
          f.ty = f.y;
        } else {
          f.x = rand(f.size, W - f.size);
          f.y = rand(top + f.size, sandY - f.size);
          setDir(f, Math.random() < 0.5 ? 1 : -1);
          pickTarget(f);
        }
        fishes.push(f);
        return f;
      }

      function update(dt) {
        const T = time;
        const hungry = fishes.filter((f) => !f.ate).length;
        const free = flakes.filter((p) => !p.eaten);
        fishes.forEach((f) => {
          f.re -= dt;
          if (f.re <= 0) {
            f.re = 0.35;
            f.target = null;
            if (free.length && (!f.ate || free.length > hungry)) {
              let best = null, bd = Infinity;
              free.forEach((p) => { const d = Math.hypot(p.x - f.x, p.y - f.y); if (d < bd) { bd = d; best = p; } });
              f.target = best;
            }
          }
          const fl = f.target && !f.target.eaten ? f.target : null;
          let tx = f.tx, ty = f.ty, sp = f.sp;
          if (fl) { tx = fl.x; ty = fl.y; sp = f.sp * 2.3; }
          const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1;
          if (!fl && d < f.size * 0.7) { f.entering = false; pickTarget(f); }
          const k = Math.min(1, dt * (fl ? 3 : 1.1));
          f.vx += ((dx / d) * sp - f.vx) * k;
          f.vy += ((dy / d) * sp * 0.7 - f.vy) * k;
          f.x += f.vx * dt;
          f.y += f.vy * dt;
          if (f.entering && f.x > f.size * 0.5 && f.x < W - f.size * 0.5) f.entering = false;
          clampFish(f);
          if (f.vx > sp * 0.18 && f.dir < 0) setDir(f, 1);
          else if (f.vx < -sp * 0.18 && f.dir > 0) setDir(f, -1);
          if (fl && Math.hypot(fl.x - f.x, fl.y - f.y) < f.size * 0.45) eat(f, fl);
          const by = Math.sin(T * 1.6 + f.ph) * f.size * 0.06;
          f.el.style.transform = `translate(${f.x - f.size / 2}px,${f.y - f.size / 2 + by}px)`;
          if (Math.random() < dt * 0.08) spawnBubbles(f.x + f.dir * f.size * 0.4, f.y - f.size * 0.1, 1);
        });
        // food sinks slowly, rests on the sand, then fades away
        for (let i = flakes.length - 1; i >= 0; i--) {
          const p = flakes[i];
          if (p.eaten) { flakes.splice(i, 1); continue; }
          if (p.y < sandY - p.r) { p.y += p.vy * dt; p.x += Math.sin(T * 2 + p.ph) * 14 * dt; }
          else { p.rest += dt; if (p.rest > 9) { flakes.splice(i, 1); continue; } }
        }
        for (let i = bubbles.length - 1; i >= 0; i--) {
          const b = bubbles[i];
          b.y -= b.vy * dt;
          b.x += Math.sin(T * 3 + b.ph) * 18 * dt;
          if (b.y < top - 20) bubbles.splice(i, 1);
        }
        ambient -= dt;
        if (ambient <= 0) { ambient = 0.5; spawnBubbles(W * 0.62 + rand(-8, 8), sandY - 6, 1); }
      }

      function draw() {
        ctx.clearRect(0, 0, W, H);
        flakes.forEach((p) => {
          ctx.globalAlpha = p.rest > 7 ? Math.max(0, (9 - p.rest) / 2) : 1;
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, p.ph, 0, 7);
          ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.lineWidth = 1.5;
        bubbles.forEach((b) => {
          ctx.strokeStyle = 'rgba(255,255,255,.8)';
          ctx.fillStyle = 'rgba(255,255,255,.14)';
          ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fill(); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath(); ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.22, 0, 7); ctx.fill();
        });
      }

      g.loop((dt) => {
        time += dt;
        if (!W) return;
        update(dt);
        draw();
      });

      function spawnBubbles(x, y, n) {
        for (let i = 0; i < n; i++) bubbles.push({ x: x + rand(-10, 10), y: y + rand(-6, 6), r: rand(4, 11), vy: rand(60, 120), ph: rand(0, 6) });
        if (bubbles.length > 160) bubbles.splice(0, bubbles.length - 160);
      }

      function fedCount() { return fishes.filter((f) => f.ate).length; }
      function eat(f, p) {
        p.eaten = true;
        f.target = null;
        App.anim(f.emo, 'chomp', 460);
        Sound.tone({ freq: 380, slide: 160, dur: 0.1, vol: 0.2 });
        Sound.noise({ dur: 0.06, vol: 0.18, freq: 600, type: 'lowpass' });
        if (!f.ate) {
          f.ate = true;
          FX.floatUp(f.x, f.y - f.size * 0.3, ['💖'], 1);
          g.progress(fedCount(), fishes.length);
          if (!celebrating && fishes.every((x) => x.ate)) {
            celebrating = true;
            g.timeout(() => g.celebrate({
              emoji: '🐠', text: 'شبعنا!', say: 'كل السمك أكل! شكراً',
              then: () => {
                fishes.forEach((x) => { x.ate = false; });
                celebrating = false;
                g.progress(0, fishes.length);
                setQ(fishes.length < MAX ? 'أضف سمكة!' : 'أطعم السمك!');
              },
            }), 1400);
          }
        }
      }

      function feed() {
        const now = performance.now();
        if (now - lastFeed < 1300) return;
        lastFeed = now;
        const hungry = fishes.filter((f) => !f.ate).length;
        const n = Math.min(16, Math.max(7, hungry + 4));
        const x0 = rand(W * 0.28, W * 0.72);
        const sh = el('div', 'aq-shaker', SHAKER);
        g.root.append(sh);
        const sw = sh.offsetWidth || 70, shh = sh.offsetHeight || 90;
        sh.style.transform = `translate(${x0 - sw / 2}px,${top - shh * 0.2}px) rotate(180deg)`;
        try {
          sh.animate([
            { transform: `translate(${x0 - sw / 2}px,${top - shh}px) rotate(180deg)`, opacity: 0 },
            { transform: `translate(${x0 - sw / 2}px,${top - shh * 0.2}px) rotate(170deg)`, opacity: 1, offset: 0.2 },
            { transform: `translate(${x0 - sw / 2 - 10}px,${top - shh * 0.2}px) rotate(195deg)`, offset: 0.4 },
            { transform: `translate(${x0 - sw / 2 + 10}px,${top - shh * 0.2}px) rotate(165deg)`, offset: 0.6 },
            { transform: `translate(${x0 - sw / 2}px,${top - shh * 0.2}px) rotate(185deg)`, opacity: 1, offset: 0.8 },
            { transform: `translate(${x0 - sw / 2}px,${top - shh}px) rotate(180deg)`, opacity: 0 },
          ], { duration: 1400, easing: 'ease-in-out', fill: 'forwards' });
        } catch (e) {}
        g.timeout(() => sh.remove(), 1500);
        for (let i = 0; i < 4; i++) Sound.noise({ dur: 0.07, vol: 0.25, freq: 3200, q: 1.5, delay: 0.25 + i * 0.16 });
        for (let i = 0; i < n; i++) {
          g.timeout(() => flakes.push({ x: x0 + rand(-W * 0.14, W * 0.14), y: top + shh * 0.5, vy: rand(H * 0.035, H * 0.06), ph: rand(0, 6), c: pick(FLAKE_C), r: rand(4, 7), rest: 0, eaten: false }), 250 + i * 55);
        }
        g.say('وقت الطعام!');
      }

      function addOne() {
        if (counting) return;
        if (fishes.length >= MAX) {
          Sound.tap();
          g.say('الحوض ممتلئ! عشر سمكات');
          return;
        }
        const have = new Set(fishes.map((f) => f.kind));
        const fresh = KINDS.filter((k) => !have.has(k));
        const f = addFish(fresh.length ? fresh[0] : pick(KINDS), true);
        Sound.pop();
        Sound.whoosh();
        spawnBubbles(f.x < 0 ? 20 : W - 20, f.y, 8);
        g.progress(fedCount(), fishes.length);
        counting = true;
        addBtn.classList.add('full');
        g.say(`أهلاً ${f.kind.n}!`);
        g.timeout(countAll, 1500);
      }

      function countAll() {
        const list = fishes.slice();
        list.forEach((f, i) => g.timeout(() => {
          const b = el('div', 'aq-num', App.arNum(i + 1));
          b.style.left = f.x + 'px';
          b.style.top = f.y - f.size * 0.75 + 'px';
          g.root.append(b);
          g.timeout(() => b.remove(), 1350);
          App.anim(f.emo, 'glow', 700);
          Sound.blip(520 + i * 70, 0.1);
          g.say(App.NUMS[i + 1]);
        }, i * 750));
        g.timeout(() => {
          counting = false;
          addBtn.classList.toggle('full', fishes.length >= MAX);
          if (fishes.length >= MAX) g.say('عشر سمكات! الحوض ممتلئ');
        }, list.length * 750 + 300);
      }

      function tapFish(f) {
        if (f.kind.noflip) f.tx = f.x < W / 2 ? rand(W * 0.6, W - f.size) : rand(f.size, W * 0.4);
        else f.tx = f.dir > 0 ? rand(f.size * 0.6, Math.max(f.size, f.x - f.size * 2)) : rand(Math.min(W - f.size, f.x + f.size * 2), W - f.size * 0.6);
        f.vx = -f.vx;
        if (!f.kind.noflip) setDir(f, -f.dir);
        App.anim(f.emo, f.kind.puff ? 'puff' : 'boing', f.kind.puff ? 1400 : 700);
        Sound.tone({ freq: 300, slide: 700, dur: 0.14, vol: 0.22 });
        Sound.tone({ freq: 500, slide: 1000, dur: 0.1, vol: 0.15, delay: 0.12 });
        spawnBubbles(f.x, f.y - f.size * 0.2, 3);
        g.say(`أنا ${f.kind.n}!`);
      }

      g.on(g.root, 'pointerdown', (e) => {
        if (e.target.closest && e.target.closest('button, .aq-crab')) return;
        e.preventDefault();
        poke();
        const R = g.root.getBoundingClientRect();
        const x = e.clientX - R.left, y = e.clientY - R.top;
        let best = null, bd = Infinity;
        fishes.forEach((f) => { const d = Math.hypot(f.x - x, f.y - y); if (d < f.size * 0.75 && d < bd) { bd = d; best = f; } });
        if (best) { tapFish(best); return; }
        spawnBubbles(x, y, 7);
        Sound.tone({ freq: rand(240, 320), slide: rand(600, 800), dur: 0.12, vol: 0.18 });
        Sound.tone({ freq: rand(380, 460), slide: rand(900, 1100), dur: 0.1, vol: 0.12, delay: 0.1 });
      });
      crab.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        poke();
        const dx = (crab.offsetLeft < W / 2 ? 1 : -1) * W * 0.12;
        try { crab.animate([{ transform: 'translate(0,0)' }, { transform: `translate(${dx}px,-10px) rotate(8deg)`, offset: 0.5 }, { transform: 'translate(0,0)' }], { duration: 1000, easing: 'ease-in-out' }); } catch (_) {}
        for (let i = 0; i < 5; i++) Sound.tone({ freq: 1400, type: 'square', dur: 0.03, vol: 0.04, delay: i * 0.1 });
        g.say('أنا سلطعون!');
      });
      feedBtn.addEventListener('click', () => { if (!g.alive) return; poke(); feedBtn.classList.remove('hint'); feed(); });
      addBtn.addEventListener('click', () => { if (!g.alive) return; poke(); addBtn.classList.remove('hint'); addOne(); });
      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        if (fishes.some((f) => !f.ate)) g.say('أطعم السمك! اضغط على زر الطعام');
        else g.say('أضف سمكة جديدة!');
      });

      const poke = g.idle(15000, () => {
        if (counting || celebrating) return;
        if (fishes.some((f) => !f.ate)) {
          g.say('السمك جائع! أطعم السمك');
          App.anim(feedBtn, 'hint', 2700);
        } else if (fishes.length < MAX) {
          g.say('أضف سمكة جديدة!');
          App.anim(addBtn, 'hint', 2700);
        }
      });

      measure();
      g.onResize(measure);
      KINDS.slice(0, 3).forEach((k) => addFish(k, false));
      g.progress(0, fishes.length);
      g.timeout(() => g.say('مرحباً! هذا حوض السمك. أطعم السمك!'), 400);
    },
  });
})();
