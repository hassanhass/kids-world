/* 16 — الرسم المرآة: kaleidoscope drawing — every glowing rainbow stroke is mirrored around the centre into a mandala */
(() => {
  const { el, rand, Sound, FX } = App;

  App.style(`
.g-mirror .mr-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.g-mirror .mr-guide{pointer-events:none}
.g-mirror .mr-art{transition:transform .85s cubic-bezier(.55,0,.75,.4),opacity .85s}
.g-mirror .mr-art.sweep{transform:rotate(540deg) scale(0);opacity:0}
.g-mirror .mr-art.reset{transition:none}
.g-mirror .mr-tw{position:absolute;width:.6vmin;height:.6vmin;min-width:2px;min-height:2px;border-radius:50%;background:#fff;opacity:.5;animation:mirror-tw 2.6s ease-in-out infinite;pointer-events:none}
.g-mirror .mr-bar{position:absolute;z-index:6;left:var(--side);right:var(--side);bottom:var(--bot);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.4vmin}
.g-mirror .mr-grp{display:flex;gap:1.4vmin;padding:1.2vmin 1.6vmin;border-radius:999px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 .3vmin rgba(255,255,255,.16)}
.g-mirror .mr-b{width:clamp(54px,9.4vmin,82px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:#2c2366;box-shadow:0 .6vmin 0 rgba(0,0,0,.35);font-size:clamp(26px,4.8vmin,42px);line-height:1;transition:transform .15s,box-shadow .15s}
.g-mirror .mr-b svg{width:78%;height:78%;display:block;overflow:visible}
.g-mirror .mr-b.on{transform:scale(1.16) translateY(-.8vmin);box-shadow:0 0 0 .55vmin #fff,0 0 3vmin .8vmin rgba(255,255,255,.55)}
.g-mirror .mr-b:active{transform:scale(.9)}
.g-mirror .mr-b.act{background:#fff3c4}
.g-mirror .mr-b.act.clap{background:#c3ffd6}
.g-mirror .mr-b.wig{animation:shake .5s ease}
@keyframes mirror-tw{50%{opacity:.12;transform:scale(.5)}}
`);

  const PENTA = [1568, 1318.5, 1174.7, 1046.5, 880, 784, 659.3, 587.3, 523.3, 440];
  const NS = [2, 4, 6, 8];
  const icon = (n) => {
    let s = '';
    for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="-10" rx="${(16 / n + 1.6).toFixed(1)}" ry="8.5" fill="hsl(${Math.round((i * 360) / n)},95%,64%)" transform="rotate(${(i * 360) / n})"/>`;
    return `<svg viewBox="-21 -21 42 42" aria-hidden="true">${s}<circle r="3.6" fill="#fff"/></svg>`;
  };

  App.register({
    id: 'mirror',
    name: 'الرسم المرآة',
    emoji: '🪞',
    colors: ['#ffa6cf', '#ff5c9d', '#c42d6c'],
    bg: 'radial-gradient(circle at 50% 46%,#33257a 0,#1a1350 50%,#0b0828 100%)',
    cat: 'colors',
    start(g) {
      let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, N = 6, ink = 0, sheet = 0, lastNote = 0, sweeping = false, demo = null;
      const ptrs = new Map();

      for (let i = 0; i < 30; i++) {
        const s = el('div', 'mr-tw');
        s.style.cssText = `left:${rand(2, 98)}%;top:${rand(4, 90)}%;animation-delay:${rand(-3, 0).toFixed(2)}s`;
        g.root.append(s);
      }
      const guide = el('canvas', 'mr-cv mr-guide');
      const art = el('canvas', 'mr-cv mr-art');
      g.root.append(guide, art);
      const gctx = guide.getContext('2d'), ctx = art.getContext('2d');

      // tool bar
      const bar = el('div', 'mr-bar');
      const grpN = el('div', 'mr-grp'), grpA = el('div', 'mr-grp');
      bar.append(grpN, grpA);
      g.root.append(bar);
      const nBtns = NS.map((n) => {
        const b = el('button', 'mr-b', icon(n));
        b.setAttribute('aria-label', App.NUMS[n]);
        b.addEventListener('click', () => setN(n, true));
        grpN.append(b);
        return { n, b };
      });
      const broom = el('button', 'mr-b act', '🧹');
      broom.setAttribute('aria-label', 'امسح');
      const clap = el('button', 'mr-b act clap', '👏');
      clap.setAttribute('aria-label', 'انتهيت');
      grpA.append(broom, clap);

      const lw = () => Math.max(6, Math.min(W, H) * 0.013);

      function drawGuide() {
        gctx.clearRect(0, 0, W, H);
        const R = Math.hypot(W, H);
        gctx.save();
        gctx.translate(cx, cy);
        gctx.strokeStyle = 'rgba(255,255,255,.07)';
        gctx.lineWidth = 2;
        for (let k = 0; k < N; k++) {
          const a = (k * Math.PI) / N;
          gctx.beginPath();
          gctx.moveTo(-Math.cos(a) * R, -Math.sin(a) * R);
          gctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
          gctx.stroke();
        }
        const rg = gctx.createRadialGradient(0, 0, 0, 0, 0, lw() * 3);
        rg.addColorStop(0, 'rgba(255,255,255,.9)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        gctx.fillStyle = rg;
        gctx.beginPath(); gctx.arc(0, 0, lw() * 3, 0, Math.PI * 2); gctx.fill();
        gctx.restore();
      }

      function setup() {
        const oldW = W, oldH = H, ocx = cx, ocy = cy;
        let snap = null;
        if (oldW) {
          snap = document.createElement('canvas');
          snap.width = art.width; snap.height = art.height;
          snap.getContext('2d').drawImage(art, 0, 0);
        }
        W = g.root.clientWidth; H = g.root.clientHeight;
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        for (const c of [guide, art]) { c.width = Math.max(1, Math.round(W * dpr)); c.height = Math.max(1, Math.round(H * dpr)); }
        gctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const rr = g.root.getBoundingClientRect();
        const top = App.topSpace() - rr.top;
        const barTop = bar.getBoundingClientRect().top - rr.top;
        cx = W / 2;
        cy = (top + barTop) / 2;
        art.style.transformOrigin = `${cx}px ${cy}px`;
        if (snap) ctx.drawImage(snap, cx - ocx, cy - ocy, oldW, oldH);
        drawGuide();
      }

      // the finished picture for the album
      const work = g.work(() => {
        const k = document.createElement('canvas'), c = k.getContext('2d');
        k.width = art.width; k.height = art.height;
        const sky = c.createRadialGradient(cx * dpr, cy * dpr, 0, cx * dpr, cy * dpr, Math.hypot(k.width, k.height) / 2);
        [[0, '#33257a'], [0.5, '#1a1350'], [1, '#0b0828']].forEach(([a, b]) => sky.addColorStop(a, b));
        c.fillStyle = sky; c.fillRect(0, 0, k.width, k.height);
        c.drawImage(art, 0, 0);
        return k;
      });

      // draw one smoothed piece of stroke in all 2N mirrored copies
      function stroke(st, pts) {
        if (!pts.length) return;
        const segs = [];
        for (const p of pts) {
          const mid = { x: (st.p.x + p.x) / 2, y: (st.p.y + p.y) / 2 };
          segs.push([st.m.x - cx, st.m.y - cy, st.p.x - cx, st.p.y - cy, mid.x - cx, mid.y - cy]);
          if (!st.demo) { ink += App.dist(st.p, p); sheet += App.dist(st.p, p); if (sheet > 260) work.touch(); }
          st.hue = (st.hue + App.dist(st.p, p) * 0.35) % 360;
          st.m = mid; st.p = p;
        }
        ctx.beginPath();
        for (let k = 0; k < N; k++) {
          const a = (k * 2 * Math.PI) / N, c = Math.cos(a), s = Math.sin(a);
          for (let m = 0; m < 2; m++) {
            const f = m ? -1 : 1;
            const T = (x, y) => [x * c - y * f * s, x * s + y * f * c];
            for (const q of segs) {
              const [ax, ay] = T(q[0], q[1]), [bx, by] = T(q[2], q[3]), [ex, ey] = T(q[4], q[5]);
              ctx.moveTo(cx + ax, cy + ay);
              ctx.quadraticCurveTo(cx + bx, cy + by, cx + ex, cy + ey);
            }
          }
        }
        const w = lw(), h = st.hue | 0;
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
        ctx.strokeStyle = `hsla(${h},100%,60%,.22)`;
        ctx.lineWidth = w * 2.8;
        ctx.stroke();
        ctx.globalCompositeOperation = 'source-over';
        ctx.lineCap = 'round';
        ctx.strokeStyle = `hsl(${h},100%,62%)`;
        ctx.lineWidth = w;
        ctx.stroke();
        ctx.strokeStyle = `hsl(${h},100%,92%)`;
        ctx.lineWidth = w * 0.32;
        ctx.stroke();
      }

      function music(p) {
        const now = performance.now();
        if (now - lastNote < 110) return;
        lastNote = now;
        const r = Math.min(1, App.dist(p, { x: cx, y: cy }) / (Math.min(W, H) * 0.5));
        Sound.blip(PENTA[Math.min(PENTA.length - 1, Math.floor(r * PENTA.length))], 0.055);
      }

      const local = (e) => { const r = art.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };

      g.on(art, 'pointerdown', (e) => {
        e.preventDefault();
        if (sweeping) return;
        try { art.setPointerCapture(e.pointerId); } catch (_) {}
        const p = local(e);
        const st = { p, m: p, hue: rand(0, 360), q: [] };
        ptrs.set(e.pointerId, st);
        st.q.push({ x: p.x + 0.1, y: p.y + 0.1 });
        music(p);
        poke();
      });
      g.on(art, 'pointermove', (e) => {
        const st = ptrs.get(e.pointerId);
        if (!st || sweeping) return;
        const p = local(e);
        st.q.push(p);
        music(p);
        poke();
      });
      const up = (e) => {
        const st = ptrs.get(e.pointerId);
        if (st && st.q.length) stroke(st, st.q.splice(0));
        ptrs.delete(e.pointerId);
      };
      g.on(art, 'pointerup', up);
      g.on(art, 'pointercancel', up);

      let sparkT = 0;
      g.loop((dt) => {
        sparkT += dt;
        for (const st of ptrs.values()) {
          if (!st.q.length) continue;
          stroke(st, st.q.splice(0));
          if (sparkT > 0.08) {
            const r = art.getBoundingClientRect();
            FX.sparkle(r.left + st.p.x, r.top + st.p.y, `hsl(${st.hue | 0},100%,70%)`);
          }
        }
        if (sparkT > 0.08) sparkT = 0;
        if (demo) {
          demo.t += dt;
          const u = Math.min(1, demo.t / 1.4);
          const R = Math.min(W, H) * 0.36;
          const rad = R * (0.12 + 0.78 * u), ang = -Math.PI / 2 + 0.25 + 0.7 * Math.sin(u * Math.PI);
          stroke(demo.st, [{ x: cx + Math.cos(ang) * rad, y: cy + Math.sin(ang) * rad }]);
          if (u >= 1) demo = null;
        }
      });

      function setN(n, user) {
        N = n;
        nBtns.forEach((o) => o.b.classList.toggle('on', o.n === n));
        drawGuide();
        if (user) {
          poke();
          Sound.tap();
          Sound.blip(PENTA[9 - n], 0.08);
          g.say(App.NUMS[n]);
        }
      }

      broom.addEventListener('click', () => {
        if (sweeping) return;
        poke();
        sweeping = true;
        const old = work.next();
        if (old) App.toAlbum(old);
        ptrs.clear();
        demo = null;
        Sound.whoosh();
        art.classList.add('sweep');
        g.say('لوحة جديدة!');
        g.timeout(() => {
          ctx.clearRect(0, 0, W, H);
          ink = sheet = 0;
          art.classList.add('reset');
          art.classList.remove('sweep');
          void art.offsetWidth;
          art.classList.remove('reset');
          sweeping = false;
          FX.ring(art.getBoundingClientRect().left + cx, art.getBoundingClientRect().top + cy, '#ffffff', 160);
        }, 880);
      });
      clap.addEventListener('click', () => {
        poke();
        if (ink < Math.min(W, H) * 1.6) {
          App.anim(clap, 'wig', 520);
          Sound.tap();
          g.say('ارسم أكثر قليلاً!');
          return;
        }
        ink = 0;
        g.celebrate({ work, emoji: '❄️', text: 'لوحة سحرية!', say: 'واو! لوحة سحرية!' });
      });

      const poke = g.idle(15000, () => g.say('ارسم بإصبعك، وشاهد المرآة السحرية!'));

      g.onResize(setup);
      setup();
      setN(6, false);
      g.timeout(() => g.say('ارسم بإصبعك، والمرآة ترسم معك!'), 300);
      g.timeout(() => { if (!ptrs.size) demo = { t: 0, st: { p: { x: cx, y: cy - Math.min(W, H) * 0.04 }, m: { x: cx, y: cy - Math.min(W, H) * 0.04 }, hue: rand(0, 360), demo: true } }; }, 900);
    },
  });
})();
