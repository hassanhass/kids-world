/* 18 — لوّن الأرقام: colour in a big digit with a rainbow finger, then count that many friends popping in */
(() => {
  const { el, rand, pick, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-numtrace{--nav:clamp(52px,10vmin,90px)}
.g-numtrace .nt-chip{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.35em;white-space:nowrap;background:#fff;border-radius:999px;padding:.1em .9em .1em .6em;font-weight:800;font-size:clamp(24px,5.6vmin,50px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-numtrace .nt-chip:active{transform:translateX(-50%) scale(.96)}
.g-numtrace .nt-chip .e{font-size:1.2em;line-height:1;display:inline-block;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.g-numtrace .nt-chip.big .e{transform:scale(1.5) rotate(-10deg)}
.g-numtrace .nt-chip .d{color:#ff7a1a;font-size:1.15em;line-height:1;padding-top:.08em}
.g-numtrace .nt-chip .spk{font-size:.7em}
.g-numtrace .nt-box{position:absolute;top:calc(var(--top) + clamp(60px,11.5vmin,104px));bottom:var(--bot);left:calc(var(--side) + var(--nav) + 1vmin);right:calc(var(--side) + var(--nav) + 1vmin);touch-action:none;transform-origin:50% 0;transition:transform .7s cubic-bezier(.34,1.3,.64,1)}
.g-numtrace .nt-box.counting{transform:scale(.54)}
.g-numtrace .nt-box canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.g-numtrace .nt-nav{position:absolute;z-index:5;top:55%;width:var(--nav);aspect-ratio:1;margin-top:calc(var(--nav) / -2);border-radius:50%;background:#fff;box-shadow:0 .8vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.15);display:grid;place-items:center}
.g-numtrace .nt-nav:active{transform:scale(.92)}
.g-numtrace .nt-nav svg{width:48%;height:48%;fill:none;stroke:#ff8a2e;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.g-numtrace .nt-nav.prev{inset-inline-start:var(--side)}
.g-numtrace .nt-nav.next{inset-inline-end:var(--side)}
[dir=ltr] .g-numtrace .nt-nav svg{transform:scaleX(-1)}
.g-numtrace .nt-objs{position:absolute;z-index:4;left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center;pointer-events:none}
.g-numtrace .nt-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-numtrace .nt-obj{position:relative;width:var(--os);height:var(--os);display:grid;place-items:center;font-size:calc(var(--os)*.74);line-height:1}
.g-numtrace .nt-obj .v{display:block;filter:drop-shadow(0 .7vmin 0 rgba(42,34,87,.16));animation:nt-bob 2.2s ease-in-out infinite;animation-delay:var(--d)}
.g-numtrace .nt-obj b{position:absolute;left:50%;bottom:-6%;transform:translateX(-50%);min-width:42%;padding:.06em .3em 0;border-radius:999px;background:#fff;color:#ff7a1a;font-size:calc(var(--os)*.27);line-height:1.15;text-align:center;box-shadow:0 .4vmin 0 rgba(42,34,87,.15)}
@keyframes nt-bob{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-8%) rotate(5deg)}}
`);

  const OBJS = ['🍎', '🍓', '⭐', '🐥', '🎈', '🦋', '🐟', '🌸', '🍪', '🚗', '🐞', '🍊', '🧁', '🐢', '🍩', '🐝', '🍌', '🐠'];
  const FONT = '"Baloo Bhaijaan 2","Geeza Pro","Arial",sans-serif';
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51];
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const MAX = 10;

  App.register({
    id: 'numtrace',
    name: 'لوّن الأرقام',
    emoji: '✏️',
    colors: ['#ffc46b', '#ff9a2e', '#c96a0a'],
    bg: 'radial-gradient(rgba(255,255,255,.7) 1.5px,transparent 2px) 0 0/26px 26px,linear-gradient(160deg,#fff1d6 0%,#ffe0ec 100%)',
    cat: 'numbers',
    start(g) {
      let idx = (App.store.get('numtrace', 0) | 0) % MAX;
      if (idx < 0) idx = 0;
      let W = 0, H = 0, dpr = 1, fs = 100, gx = 0, gy = 0, total = 1, done = false, ready = false, gen = 0;
      let hue = rand(0, 360), lastCheck = 0, lastNote = 0, sparkTick = 0, obj = '🍎', counted = 0;
      const CS = 0.25;
      const ptrs = new Map();

      const chip = el('button', 'nt-chip', '<span class="e"></span><span class="d"></span><span class="w"></span><span class="spk">🔊</span>');
      const box = el('div', 'nt-box');
      const bg = el('canvas'), pc = el('canvas');
      box.append(bg, pc);
      const objs = el('div', 'nt-objs');
      const wrap = el('div', 'nt-wrap');
      objs.append(wrap);
      const prev = el('button', 'nt-nav prev', CHEV('M9 5l7 7-7 7'));
      const next = el('button', 'nt-nav next', CHEV('M15 5l-7 7 7 7'));
      prev.setAttribute('aria-label', 'الرقم السابق');
      next.setAttribute('aria-label', 'الرقم التالي');
      g.root.append(box, objs, chip, prev, next);
      const bctx = bg.getContext('2d'), ctx = pc.getContext('2d');
      const cov = document.createElement('canvas');
      const cctx = cov.getContext('2d', { willReadFrequently: true });

      const num = () => idx + 1;
      const txt = () => arNum(idx + 1);

      function setup() {
        // clientWidth/Height ignore the "counting" shrink transform
        W = Math.max(1, box.clientWidth); H = Math.max(1, box.clientHeight);
        dpr = Math.min(2, window.devicePixelRatio || 1);
        for (const c of [bg, pc]) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); }
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        cov.width = Math.max(1, Math.round(W * CS)); cov.height = Math.max(1, Math.round(H * CS));
        cctx.setTransform(CS, 0, 0, CS, 0, 0);
      }
      function metrics() {
        ctx.font = `800 100px ${FONT}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'alphabetic';
        const m = ctx.measureText(txt());
        const asc = m.actualBoundingBoxAscent || 70, desc = m.actualBoundingBoxDescent || 5;
        const l = m.actualBoundingBoxLeft || 25, r = m.actualBoundingBoxRight || 25;
        const k = Math.min((H * 0.78) / (asc + desc), (W * 0.7) / (l + r));
        fs = 100 * k;
        gx = W / 2 + ((l - r) * k) / 2;
        gy = H / 2 + ((asc - desc) * k) / 2;
      }
      function glyph(c, lw) {
        c.font = `800 ${fs}px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        c.lineJoin = 'round';
        c.fillText(txt(), gx, gy);
        if (lw > 0) { c.lineWidth = lw; c.strokeText(txt(), gx, gy); }
      }

      function render() {
        done = false; ptrs.clear(); gen++; counted = 0;
        box.style.transition = 'none';
        box.classList.remove('counting');
        void box.offsetWidth;
        box.style.transition = '';
        wrap.innerHTML = '';
        setup(); metrics();
        const lw = fs * 0.03;
        // sticker shadow + white border
        bctx.clearRect(0, 0, W, H);
        bctx.save();
        bctx.translate(0, fs * 0.035);
        bctx.fillStyle = bctx.strokeStyle = 'rgba(42,34,87,.2)';
        glyph(bctx, lw + fs * 0.05);
        bctx.restore();
        bctx.fillStyle = bctx.strokeStyle = '#fff';
        glyph(bctx, lw + fs * 0.05);
        // pale digit with dots, ready to be coloured
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = ctx.strokeStyle = '#ffeedd';
        glyph(ctx, lw);
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(255,130,40,.26)';
        const step = Math.max(14, fs * 0.055);
        for (let row = 0, y = 0; y < H; row++, y += step) {
          for (let x = (row % 2) * (step / 2); x < W; x += step) { ctx.beginPath(); ctx.arc(x, y, step * 0.14, 0, Math.PI * 2); ctx.fill(); }
        }
        ctx.globalCompositeOperation = 'source-over';
        // hidden mask for measuring how much is coloured
        cctx.globalCompositeOperation = 'source-over';
        cctx.clearRect(0, 0, W, H);
        cctx.fillStyle = cctx.strokeStyle = '#000';
        glyph(cctx, lw);
        const d = cctx.getImageData(0, 0, cov.width, cov.height).data;
        total = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 128) total++;
        total = Math.max(1, total);
        chip.querySelector('.e').textContent = obj;
        chip.querySelector('.d').textContent = txt();
        chip.querySelector('.w').textContent = NUMS[num()];
        chip.classList.remove('big');
        App.store.set('numtrace', idx);
      }

      function newObj() {
        obj = pick(OBJS.filter((o) => o !== obj));
      }

      function intro() {
        g.say(`رقم ${NUMS[num()]}. لوّن الرقم!`);
      }

      function local(e) {
        // scale-aware, in case the box is still easing back from the shrink
        const r = pc.getBoundingClientRect();
        return { x: ((e.clientX - r.left) * W) / Math.max(1, r.width), y: ((e.clientY - r.top) * H) / Math.max(1, r.height) };
      }
      function seg(a, b) {
        const lw = Math.min(fs * 0.15, Math.max(W, H) * 0.14);
        hue = (hue + App.dist(a, b) * 0.5) % 360;
        ctx.globalCompositeOperation = 'source-atop';
        ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = lw;
        ctx.strokeStyle = `hsl(${hue | 0},95%,58%)`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        if (Math.random() < 0.6) {
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath();
          ctx.arc(b.x + rand(-lw * 0.35, lw * 0.35), b.y + rand(-lw * 0.35, lw * 0.35), rand(1.5, 3.5), 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
        cctx.globalCompositeOperation = 'source-atop';
        cctx.lineCap = 'round'; cctx.lineWidth = lw; cctx.strokeStyle = '#fff';
        cctx.beginPath(); cctx.moveTo(a.x, a.y); cctx.lineTo(b.x, b.y); cctx.stroke();
        cctx.globalCompositeOperation = 'source-over';
      }
      function coverage() {
        const d = cctx.getImageData(0, 0, cov.width, cov.height).data;
        let w = 0;
        for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128 && d[i] > 128) w++;
        return w / total;
      }
      function check() {
        if (done) return;
        if (coverage() >= 0.58) complete();
      }

      g.on(pc, 'pointerdown', (e) => {
        if (done || !ready) return;
        e.preventDefault();
        try { pc.setPointerCapture(e.pointerId); } catch (_) {}
        const p = local(e);
        ptrs.set(e.pointerId, p);
        seg(p, { x: p.x + 0.1, y: p.y });
        Sound.blip(pick(PENTA), 0.05);
        poke();
      });
      g.on(pc, 'pointermove', (e) => {
        const last = ptrs.get(e.pointerId);
        if (!last || done) return;
        const p = local(e);
        seg(last, p);
        ptrs.set(e.pointerId, p);
        if (++sparkTick % 2 === 0) FX.sparkle(e.clientX, e.clientY);
        const now = performance.now();
        if (now - lastNote > 150) { lastNote = now; Sound.blip(pick(PENTA), 0.05); }
        if (now - lastCheck > 300) { lastCheck = now; check(); }
        poke();
      });
      const up = (e) => { if (ptrs.delete(e.pointerId)) check(); };
      g.on(pc, 'pointerup', up);
      g.on(pc, 'pointercancel', up);

      function complete() {
        done = true; ptrs.clear();
        const my = gen;
        const grad = ctx.createLinearGradient(gx - fs * 0.5, gy - fs, gx + fs * 0.5, gy);
        ['#ff4d6d', '#ffb703', '#3ddc84', '#4dabff', '#b06bff'].forEach((c, i) => grad.addColorStop(i / 4, c));
        let k = 0;
        const step = () => {
          if (!g.alive || my !== gen) return;
          ctx.globalCompositeOperation = 'source-atop';
          ctx.globalAlpha = 0.14;
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, W, H);
          ctx.globalAlpha = 1;
          ctx.globalCompositeOperation = 'source-over';
          if (++k < 30) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        Sound.sparkle();
        const r = box.getBoundingClientRect();
        for (let i = 0; i < 4; i++) g.timeout(() => FX.burst(r.left + gx + rand(-fs * 0.25, fs * 0.25), r.top + gy - fs * rand(0.2, 0.6), { count: 20 }), i * 120);
        g.say(`${NUMS[num()]}! ${g.cheer()}`);
        g.timeout(() => { if (my === gen) startCount(); }, 1300);
      }

      // the digit shrinks up and that many friends pop in underneath, counted aloud
      function layoutObjs() {
        const N = num();
        const bh = box.clientHeight, top = box.offsetTop + bh * 0.56;
        const h = Math.max(60, box.offsetTop + bh - top);
        const w = objs.clientWidth || g.root.clientWidth;
        objs.style.top = top + 'px';
        objs.style.height = h + 'px';
        const gap = Math.min(w, h) * 0.04;
        const f = App.fitGrid(N, w, h, gap, 1);
        const os = Math.max(36, Math.min(f.w * 0.9, 140));
        objs.style.setProperty('--os', os + 'px');
        objs.style.setProperty('--gap', gap + 'px');
        objs.style.setProperty('--ww', f.cols * os + (f.cols - 1) * gap + 2 + 'px');
      }

      function startCount() {
        const my = gen, N = num();
        box.classList.add('counting');
        chip.classList.add('big');
        layoutObjs();
        Sound.whoosh();
        const STEP = 760;
        for (let i = 0; i < N; i++) {
          g.timeout(() => {
            if (my !== gen) return;
            const o = el('div', 'nt-obj', `<span class="v">${obj}</span><b>${arNum(i + 1)}</b>`);
            o.style.setProperty('--d', -i * 0.27 + 's');
            wrap.append(o);
            counted = i + 1;
            App.popIn(o);
            Sound.note(SCALE[i % SCALE.length], 0.3);
            g.say(NUMS[i + 1], { rate: 0.95 });
            const c = App.center(o.getBoundingClientRect());
            FX.burst(c.x, c.y, { count: 10, speed: 280, g: 300, life: [0.5, 0.9] });
          }, 750 + i * STEP);
        }
        g.timeout(() => {
          if (my !== gen) return;
          g.celebrate({
            emoji: txt(),
            text: `${obj} ${g.cheer()}`,
            say: `${NUMS[N]}! ${g.cheer()}`,
            then: () => { if (my === gen) go(1); },
          });
        }, 750 + N * STEP + 500);
      }

      function go(d) {
        idx = (idx + d + MAX) % MAX;
        Sound.whoosh();
        newObj();
        render();
        App.popIn(box);
        intro();
      }

      const poke = g.idle(9000, () => { if (!done) g.say('لوّن الرقم بإصبعك!'); });

      chip.addEventListener('click', () => {
        if (!g.alive) return;
        Sound.tap();
        App.anim(chip.querySelector('.e'), 'shake', 500);
        g.say(`رقم ${NUMS[num()]}`);
      });
      prev.addEventListener('click', () => { if (g.alive && ready) go(-1); });
      next.addEventListener('click', () => { if (g.alive && ready) go(1); });
      g.onResize(() => {
        if (!ready) return;
        if (!done) render();
        else if (counted || box.classList.contains('counting')) layoutObjs();
      });

      // wait briefly for the rounded font so the digit shape is right
      const fontReady = document.fonts && document.fonts.load
        ? Promise.race([document.fonts.load(`800 100px "Baloo Bhaijaan 2"`, App.lang === 'en' ? '12345' : '١٢٣٤٥'), new Promise((r) => setTimeout(r, 1500))])
        : Promise.resolve();
      fontReady.catch(() => {}).then(() => {
        if (!g.alive) return;
        ready = true;
        newObj();
        render();
        App.popIn(box);
        intro();
      });
    },
  });
})();
