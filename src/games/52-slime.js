/* 52 — السلايم: a glossy soft-body blob to poke, pull and stretch; drop in paint to mix colours, add glitter and charms. */
(() => {
  const { el, rand, pick, Sound, FX } = App;

  App.style(`
.g-slime .sl-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.g-slime .sl-bar{position:absolute;z-index:6;left:var(--side);right:var(--side);bottom:var(--bot);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:clamp(8px,1.8vmin,18px)}
.g-slime .sl-group{display:flex;gap:clamp(6px,1.4vmin,14px);padding:1.1vmin 1.4vmin;border-radius:999px;background:rgba(255,255,255,.55);box-shadow:0 .6vmin 0 rgba(42,34,87,.1)}
.g-slime .sl-b{width:clamp(48px,8.4vmin,78px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(24px,4.4vmin,40px);line-height:1;background:#fff;box-shadow:0 .6vmin 0 rgba(42,34,87,.2);transition:transform .15s}
.g-slime .sl-b:active{transform:scale(.88)}
.g-slime .sl-drop{background:radial-gradient(circle at 35% 30%,rgba(255,255,255,.85) 0 12%,var(--c) 30%,var(--d) 100%);border-radius:50% 50% 50% 50%/60% 60% 40% 40%}
.g-slime .sl-tag{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .9em .12em .6em;font-weight:800;font-size:clamp(22px,5vmin,44px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14)}
.g-slime .sl-tag i{width:1.1em;height:1.1em;border-radius:50%;background:var(--c);box-shadow:inset 0 -.15em .2em rgba(0,0,0,.2)}
`);

  const COLORS = {
    red: { n: 'أحمر', rgb: [235, 45, 70] },
    yellow: { n: 'أصفر', rgb: [255, 210, 40] },
    blue: { n: 'أزرق', rgb: [45, 120, 245] },
    white: { n: 'أبيض', rgb: [248, 248, 252] },
    orange: { n: 'برتقالي', rgb: [255, 140, 30] },
    green: { n: 'أخضر', rgb: [60, 195, 90] },
    purple: { n: 'بنفسجي', rgb: [150, 75, 225] },
    pink: { n: 'وردي', rgb: [255, 135, 190] },
    sky: { n: 'سماوي', rgb: [120, 205, 255] },
    lilac: { n: 'بنفسجي فاتح', rgb: [200, 160, 250] },
    mint: { n: 'أخضر فاتح', rgb: [150, 235, 170] },
    peach: { n: 'برتقالي فاتح', rgb: [255, 195, 140] },
    lemon: { n: 'أصفر فاتح', rgb: [255, 240, 150] },
    brown: { n: 'بني', rgb: [140, 90, 50] },
  };
  // what two colours make (order does not matter)
  const MIX = {
    'red+yellow': 'orange', 'blue+yellow': 'green', 'blue+red': 'purple', 'red+white': 'pink', 'blue+white': 'sky',
    'purple+white': 'lilac', 'green+white': 'mint', 'orange+white': 'peach', 'white+yellow': 'lemon',
    'pink+white': 'pink', 'sky+white': 'sky', 'orange+yellow': 'orange', 'green+yellow': 'green', 'blue+green': 'green',
    'purple+red': 'purple', 'blue+purple': 'purple', 'orange+red': 'orange', 'pink+red': 'red', 'blue+sky': 'blue',
  };
  const DROPS = ['red', 'yellow', 'blue', 'white'];
  const CHARMS = ['⭐', '💖', '🌸', '🐥', '🦋', '🍓', '🌈', '🐠'];
  const START = ['pink', 'green', 'sky', 'purple', 'mint', 'lilac'];

  App.register({
    id: 'slime',
    name: 'السلايم',
    emoji: '🫠',
    colors: ['#a6f5c6', '#3fd17f', '#1f9a58'],
    bg: 'radial-gradient(circle at 50% 45%,#ffffff 0,rgba(255,255,255,0) 60%),linear-gradient(180deg,#e9fff3 0%,#e3f0ff 100%)',
    cat: 'squishy',
    start(g) {
      const N = 80, GOAL = 20;
      const r = new Float32Array(N), rv = new Float32Array(N), want = new Float32Array(N);
      let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, R = 100, top = 0, barH = 0;
      let col = pick(START), rgb = COLORS[col].rgb.slice(), from = null, mixT = 1, swirl = null;
      let glitter = [], charms = [], dimples = [], grabs = new Map(), pokes = 0, busy = false, lastSquelch = 0;

      const cv = el('canvas', 'sl-cv');
      const tag = el('div', 'sl-tag', '<i></i><span></span>');
      tag.dataset.tap = '';
      const bar = el('div', 'sl-bar');
      g.root.append(cv, tag, bar);
      const ctx = cv.getContext('2d');

      // ---------- toolbar ----------
      const paints = el('div', 'sl-group'), extras = el('div', 'sl-group');
      bar.append(paints, extras);
      DROPS.forEach((k) => {
        const C = COLORS[k], b = el('button', 'sl-b sl-drop');
        const dk = C.rgb.map((v) => Math.round(v * 0.72));
        b.style.cssText = `--c:rgb(${C.rgb});--d:rgb(${dk})`;
        b.setAttribute('aria-label', C.n);
        b.addEventListener('click', () => { if (g.alive) addPaint(k); });
        paints.append(b);
      });
      const glitBtn = el('button', 'sl-b', '✨'), charmBtn = el('button', 'sl-b', '⭐'), newBtn = el('button', 'sl-b', '🔄');
      glitBtn.setAttribute('aria-label', 'لمعة');
      charmBtn.setAttribute('aria-label', 'زينة');
      newBtn.setAttribute('aria-label', 'سلايم جديد');
      extras.append(glitBtn, charmBtn, newBtn);
      glitBtn.addEventListener('click', () => {
        Sound.sparkle();
        for (let i = 0; i < 40; i++) glitter.push({ a: rand(0, 6.283), f: Math.sqrt(Math.random()) * 0.88, s: rand(1.5, 3.8), ph: rand(0, 6), c: pick(['#fff', '#ffe066', '#ffb3ec', '#b3f0ff']) });
        if (glitter.length > 260) glitter.splice(0, glitter.length - 260);
        g.say('لمعة!');
      });
      charmBtn.addEventListener('click', () => {
        Sound.pop();
        charms.push({ e: pick(CHARMS), a: rand(0, 6.283), f: rand(0.15, 0.7), rot: rand(-0.4, 0.4), s: rand(0.16, 0.22) });
        if (charms.length > 12) charms.shift();
      });
      newBtn.addEventListener('click', () => {
        Sound.whoosh();
        glitter = []; charms = []; dimples = [];
        setColor(pick(START.filter((k) => k !== col)), true);
        for (let i = 0; i < N; i++) { r[i] = -R * 0.4; rv[i] = 0; }
        g.say('سلايم جديد!');
      });

      function setColor(k, instant) {
        from = instant ? null : rgb.slice();
        col = k; mixT = instant ? 1 : 0;
        if (instant) rgb = COLORS[k].rgb.slice();
        tag.querySelector('i').style.setProperty('--c', `rgb(${COLORS[k].rgb})`);
        tag.querySelector('span').textContent = COLORS[k].n;
      }
      function addPaint(k) {
        if (busy) return;
        poke();
        const key = [col, k].sort().join('+');
        const next = col === k ? k : MIX[key] || nearest(COLORS[col].rgb.map((v, i) => (v + COLORS[k].rgb[i]) / 2));
        swirl = { rgb: COLORS[k].rgb, t: 0 };
        Sound.drop();
        g.timeout(() => Sound.blip(660, 0.08), 200);
        g.say(COLORS[k].n);
        const before = col;
        g.timeout(() => {
          setColor(next);
          if (next !== before) g.say(`صار ${COLORS[next].n}!`);
          const p = { x: cx, y: cy };
          FX.burst(p.x, p.y, { colors: [`rgb(${COLORS[next].rgb})`, '#fff'], count: 18, speed: 380 });
        }, 900);
        for (let i = 0; i < N; i++) rv[i] += rand(-60, 160);
      }
      function nearest(c) {
        let best = 'brown', bd = 1e9;
        for (const [k, v] of Object.entries(COLORS)) {
          const d = (v.rgb[0] - c[0]) ** 2 + (v.rgb[1] - c[1]) ** 2 + (v.rgb[2] - c[2]) ** 2;
          if (d < bd) { bd = d; best = k; }
        }
        return best;
      }

      // ---------- layout ----------
      function setup() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        top = App.topSpace() + 50;
        barH = bar.offsetHeight + App.insets().bottom + 24;
        const ah = Math.max(120, H - top - barH);
        cx = W / 2; cy = top + ah / 2;
        R = Math.max(70, Math.min(W * 0.33, ah * 0.36, 300));
      }

      // ---------- touch ----------
      const polar = (x, y) => { const dx = x - cx, dy = y - cy; return { a: Math.atan2(dy, dx), d: Math.hypot(dx, dy) }; };
      const radiusAt = (a) => { const t = ((a / 6.2832) % 1 + 1) % 1 * N, i = Math.floor(t) % N, j = (i + 1) % N, f = t - Math.floor(t); return R + r[i] * (1 - f) + r[j] * f; };
      function squelch(force) {
        const now = performance.now();
        if (now - lastSquelch < 110) return;
        lastSquelch = now;
        if (App.SFX.play('slime', { rate: rand(0.85, 1.2), vol: Math.min(1, 0.4 + force) })) return;
        Sound.noise({ dur: rand(0.08, 0.16), vol: 0.12 + force * 0.25, freq: rand(300, 700), q: 1.5, type: 'lowpass', sweep: rand(120, 260) });
        Sound.tone({ freq: rand(140, 260), slide: rand(70, 120), dur: 0.1, vol: 0.06 + force * 0.08, type: 'sine' });
      }
      const local = (e) => { const b = cv.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
      g.on(cv, 'pointerdown', (e) => {
        const p = local(e), q = polar(p.x, p.y);
        if (q.d > radiusAt(q.a) + 30) return;
        e.preventDefault();
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        grabs.set(e.pointerId, { a: q.a, d: q.d, x: p.x, y: p.y, moved: 0 });
        dimples.push({ x: p.x - cx, y: p.y - cy, life: 1, r: R * rand(0.28, 0.36), hold: e.pointerId });
        for (let i = 0; i < N; i++) rv[i] += 70;        // pressed in: the edge bulges a little
        squelch(0.6);
        poke();
      });
      g.on(cv, 'pointermove', (e) => {
        const gr = grabs.get(e.pointerId);
        if (!gr) return;
        const p = local(e), q = polar(p.x, p.y);
        gr.moved += Math.hypot(p.x - gr.x, p.y - gr.y);
        gr.a = q.a; gr.d = q.d; gr.x = p.x; gr.y = p.y;
        const dm = dimples.find((d) => d.hold === e.pointerId);
        if (dm) { dm.x = p.x - cx; dm.y = p.y - cy; }
        squelch(Math.min(1, gr.moved / 400));
        if (gr.moved > 30) FX.sparkle(e.clientX, e.clientY, `rgb(${rgb.map((v) => Math.min(255, v + 60))})`);
      });
      const up = (e) => {
        const gr = grabs.get(e.pointerId);
        if (!gr) return;
        grabs.delete(e.pointerId);
        dimples.forEach((d) => { if (d.hold === e.pointerId) d.hold = null; });
        squelch(0.8);
        pokes++;
        g.progress(pokes, GOAL);
        if (pokes >= GOAL && !busy) {
          busy = true;
          g.celebrate({ emoji: '🫠', text: 'سلايم رائع!', say: 'واو! سلايم رائع!', then: () => { busy = false; pokes = 0; g.progress(0, GOAL); } });
        }
      };
      g.on(cv, 'pointerup', up);
      g.on(cv, 'pointercancel', up);

      // ---------- physics + drawing ----------
      function step(dt) {
        want.fill(0);
        let grabbed = false;
        for (const gr of grabs.values()) {
          const pull = Math.max(-R * 0.3, Math.min(R * 1.4, gr.d - R));
          if (gr.d < R * 0.55) continue;                // pressing in the middle only makes a dimple
          grabbed = true;
          for (let i = 0; i < N; i++) {
            let da = Math.abs((i / N) * 6.2832 - ((gr.a + 6.2832) % 6.2832));
            if (da > Math.PI) da = 6.2832 - da;
            const w = Math.exp(-(da * da) / (2 * 0.22 * 0.22));
            want[i] = Math.max(want[i], pull * w);
          }
        }
        // keep the area roughly constant: pulling one side draws the rest in a little
        let mean = 0;
        for (let i = 0; i < N; i++) mean += want[i];
        mean /= N;
        const k = grabbed ? 140 : 55, damp = grabbed ? 12 : 4.5, cpl = 900;
        for (let i = 0; i < N; i++) {
          const target = want[i] - mean * 0.9;
          const nb = r[(i + N - 1) % N] + r[(i + 1) % N] - 2 * r[i];
          rv[i] += (k * (target - r[i]) + cpl * nb * 0.02 - damp * rv[i]) * dt;
        }
        for (let i = 0; i < N; i++) r[i] += rv[i] * dt;
        dimples.forEach((d) => { if (d.hold == null) d.life -= dt * 1.4; });
        dimples = dimples.filter((d) => d.life > 0);
        if (mixT < 1) {
          mixT = Math.min(1, mixT + dt * 1.1);
          const to = COLORS[col].rgb, f = from || to;
          rgb = f.map((v, i) => v + (to[i] - v) * mixT);
        }
        if (swirl) { swirl.t += dt; if (swirl.t > 1.6) swirl = null; }
      }

      function pathBlob() {
        const pts = [];
        for (let i = 0; i < N; i++) {
          const a = (i / N) * 6.2832, rr = Math.max(R * 0.35, R + r[i]);
          pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86]);
        }
        ctx.beginPath();
        const m0 = [(pts[N - 1][0] + pts[0][0]) / 2, (pts[N - 1][1] + pts[0][1]) / 2];
        ctx.moveTo(m0[0], m0[1]);
        for (let i = 0; i < N; i++) {
          const p = pts[i], q = pts[(i + 1) % N];
          ctx.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
        }
        ctx.closePath();
      }
      const shade = (f, a = 1) => `rgba(${rgb.map((v) => Math.round(Math.max(0, Math.min(255, v * f))))},${a})`;

      function draw(t) {
        ctx.clearRect(0, 0, W, H);
        // shadow
        ctx.save();
        ctx.fillStyle = 'rgba(42,34,87,.12)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + R * 0.95, R * 1.05, R * 0.16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        // body
        pathBlob();
        const gr = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.45, R * 0.1, cx, cy, R * 1.35);
        gr.addColorStop(0, shade(1.35));
        gr.addColorStop(0.45, shade(1));
        gr.addColorStop(1, shade(0.72));
        ctx.fillStyle = gr;
        ctx.fill();
        ctx.save();
        ctx.clip();
        // swirl of the paint being mixed in
        if (swirl) {
          const a0 = swirl.t * 4, alpha = Math.max(0, 1 - swirl.t / 1.6);
          ctx.strokeStyle = `rgba(${swirl.rgb},${alpha})`;
          ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            ctx.lineWidth = R * (0.14 - k * 0.03);
            ctx.beginPath();
            for (let s = 0; s <= 40; s++) {
              const u = s / 40, a = a0 + k * 2.1 + u * 5, rr = R * (0.15 + u * 0.7);
              const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.8;
              s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            }
            ctx.stroke();
          }
        }
        // dimples where fingers press
        dimples.forEach((d) => {
          const x = cx + d.x, y = cy + d.y, dg = ctx.createRadialGradient(x, y, 0, x, y, d.r);
          dg.addColorStop(0, shade(0.6, 0.55 * d.life));
          dg.addColorStop(0.6, shade(0.8, 0.25 * d.life));
          dg.addColorStop(1, shade(1, 0));
          ctx.fillStyle = dg;
          ctx.beginPath(); ctx.arc(x, y, d.r, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = `rgba(255,255,255,${0.35 * d.life})`;
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x - d.r * 0.15, y - d.r * 0.15, d.r * 0.7, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
        });
        // glitter and charms ride along with the blob
        glitter.forEach((p) => {
          const rr = radiusAt(p.a) * p.f, x = cx + Math.cos(p.a) * rr, y = cy + Math.sin(p.a) * rr * 0.86;
          const tw = 0.5 + 0.5 * Math.sin(t * 0.004 + p.ph);
          ctx.fillStyle = p.c;
          ctx.globalAlpha = 0.35 + tw * 0.65;
          ctx.beginPath(); ctx.arc(x, y, p.s * (0.7 + tw * 0.5), 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        charms.forEach((c) => {
          const rr = radiusAt(c.a) * c.f, x = cx + Math.cos(c.a) * rr, y = cy + Math.sin(c.a) * rr * 0.86, s = R * c.s * 2;
          ctx.save(); ctx.translate(x, y); ctx.rotate(c.rot); ctx.globalAlpha = 0.92;
          ctx.drawImage(FX.emojiImg(c.e), -s / 2, -s / 2, s, s);
          ctx.restore();
        });
        // gloss
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.ellipse(cx - R * 0.38, cy - R * 0.42, R * 0.26, R * 0.12, -0.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.beginPath(); ctx.arc(cx - R * 0.12, cy - R * 0.55, R * 0.05, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        pathBlob();
        ctx.strokeStyle = shade(0.6, 0.6);
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      g.loop((dt, t) => { step(dt); draw(t); });

      const poke = g.idle(10000, () => g.say(pick(['اضغط على السلايم واسحبه!', 'جرّب لوناً جديداً!'])));
      tag.addEventListener('click', () => { Sound.tap(); g.say(COLORS[col].n); });

      setup();
      setColor(col, true);
      for (let i = 0; i < N; i++) { r[i] = -R * 0.6; rv[i] = 0; }   // plops in
      g.onResize(setup);
      g.timeout(() => g.say('سلايم! اضغطه واسحبه'), 300);
    },
  });
})();
