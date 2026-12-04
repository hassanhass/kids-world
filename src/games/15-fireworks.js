/* 15 — ألعاب نارية: tap the night sky; a rocket whistles up to the finger and bursts into a circle, heart or star */
(() => {
  const { el, pick, rand, Sound } = App;

  App.style(`
.g-fireworks .fw-star{position:absolute;z-index:0;width:.55vmin;height:.55vmin;min-width:2px;min-height:2px;border-radius:50%;background:#fff;opacity:.75;animation:fireworks-tw 2.6s ease-in-out infinite;pointer-events:none}
.g-fireworks .fw-moon{position:absolute;z-index:0;top:calc(var(--top) + 1vmin);left:calc(var(--side) + 4vmin);width:12vmin;height:12vmin;border-radius:50%;box-shadow:2.6vmin 1.2vmin 0 0 #fff2bd;filter:drop-shadow(0 0 2.2vmin rgba(255,238,170,.6));transform:rotate(-20deg);pointer-events:none}
.g-fireworks .fw-cv{position:absolute;inset:0;z-index:1;width:100%;height:100%;pointer-events:none}
.g-fireworks .fw-city{position:absolute;z-index:2;left:0;right:0;bottom:0;height:22%;pointer-events:none}
.g-fireworks .fw-city svg{display:block;width:100%;height:100%}
.g-fireworks .fw-city .lt{fill:#ffd86b}
.g-fireworks .fw-city .lt.fl{animation:fireworks-fl 3.2s ease-in-out infinite}
.g-fireworks .fw-glow{position:absolute;z-index:2;left:0;right:0;bottom:0;height:40%;pointer-events:none;opacity:0;background:radial-gradient(ellipse 70% 100% at 50% 100%,var(--gc,#fff),transparent 70%);mix-blend-mode:screen}
.g-fireworks .fw-glow.on{animation:fireworks-glow .9s ease-out}
@keyframes fireworks-tw{50%{opacity:.15;transform:scale(.5)}}
@keyframes fireworks-fl{50%{opacity:.3}}
@keyframes fireworks-glow{0%{opacity:.28}100%{opacity:0}}
`);

  const COLS = [
    { m: 'أحمر', f: 'حمراء', c: [255, 70, 90] },
    { m: 'أصفر', f: 'صفراء', c: [255, 215, 60] },
    { m: 'أخضر', f: 'خضراء', c: [80, 235, 120] },
    { m: 'أزرق', f: 'زرقاء', c: [80, 160, 255] },
    { m: 'بنفسجي', f: 'بنفسجية', c: [185, 115, 255] },
    { m: 'وردي', f: 'وردية', c: [255, 120, 205] },
    { m: 'برتقالي', f: 'برتقالية', c: [255, 150, 50] },
  ];
  const GOAL = 12;

  function shapePts(shape) {
    const out = [];
    if (shape === 'heart') {
      const H = (n, s) => {
        for (let i = 0; i < n; i++) {
          const t = (i / n) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          out.push({ x: (hx / 15) * s, y: ((hy - 2.5) / 15) * s });
        }
      };
      H(64, 1);
      H(26, 0.5);
    } else if (shape === 'star') {
      const V = [];
      for (let j = 0; j < 10; j++) {
        const a = -Math.PI / 2 + (j * Math.PI) / 5, r = j % 2 ? 0.42 : 1;
        V.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
      }
      for (let j = 0; j < 10; j++) {
        const A = V[j], B = V[(j + 1) % 10];
        for (let m = 0; m < 8; m++) { const u = m / 8; out.push({ x: A.x + (B.x - A.x) * u, y: A.y + (B.y - A.y) * u }); }
      }
      for (let i = 0; i < 10; i++) { const a = rand(0, 6.283), r = rand(0, 0.3); out.push({ x: Math.cos(a) * r, y: Math.sin(a) * r }); }
    } else {
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; out.push({ x: Math.cos(a), y: Math.sin(a) }); }
      for (let i = 0; i < 30; i++) { const a = ((i + 0.5) / 30) * Math.PI * 2; out.push({ x: Math.cos(a) * 0.55, y: Math.sin(a) * 0.55 }); }
    }
    return out;
  }

  function cityHTML() {
    const Wv = 1600, Hv = 220, mid = 800, base = Hv - 70;
    let far = '', near = '', lights = '';
    const R = (v) => Math.round(v);
    let x = -10;
    while (x < Wv) {
      const w = rand(60, 120), h = rand(80, 160);
      far += `<rect x="${R(x)}" y="${R(Hv - h)}" width="${R(w + 2)}" height="${R(h)}" rx="3"/>`;
      x += w;
    }
    const block = (x0, x1) => {
      let bx = x0;
      while (bx < x1 - 30) {
        const w = Math.min(rand(55, 105), x1 - bx), h = rand(50, 120), y = Hv - h;
        near += `<rect x="${R(bx)}" y="${R(y)}" width="${R(w + 1)}" height="${R(h)}"/>`;
        if (Math.random() < 0.3) near += `<rect x="${R(bx + w * 0.45)}" y="${R(y - 16)}" width="3" height="16"/>`;
        for (let wy = y + 12; wy < Hv - 14; wy += 18) {
          for (let wx = bx + 9; wx < bx + w - 12; wx += 16) {
            if (Math.random() < 0.35) lights += `<rect class="lt${Math.random() < 0.12 ? ' fl' : ''}" x="${R(wx)}" y="${R(wy)}" width="7" height="9" rx="1.5" style="animation-delay:${(-rand(0, 3)).toFixed(2)}s"/>`;
          }
        }
        bx += w + rand(0, 8);
      }
    };
    block(0, mid - 185);
    block(mid + 185, Wv);
    // a mosque in the middle of the town
    near += `<rect x="${mid - 140}" y="${base}" width="280" height="70"/>`;
    near += `<path d="M${mid - 72} ${base} C${mid - 78} ${base - 66} ${mid - 22} ${base - 94} ${mid} ${base - 110} C${mid + 22} ${base - 94} ${mid + 78} ${base - 66} ${mid + 72} ${base} Z"/>`;
    for (const s of [-1, 1]) {
      const c = mid + s * 100;
      near += `<path d="M${c - 30} ${base} Q${c - 30} ${base - 38} ${c} ${base - 44} Q${c + 30} ${base - 38} ${c + 30} ${base} Z"/>`;
      const mx = mid + s * 162;
      near += `<rect x="${mx - 11}" y="${Hv - 186}" width="22" height="186"/><rect x="${mx - 17}" y="${Hv - 148}" width="34" height="8" rx="2"/><path d="M${mx - 13} ${Hv - 186} L${mx} ${Hv - 214} L${mx + 13} ${Hv - 186} Z"/>`;
      lights += `<rect class="lt" x="${mx - 3}" y="${Hv - 176}" width="6" height="12" rx="3"/><rect class="lt" x="${mx - 3}" y="${Hv - 128}" width="6" height="12" rx="3"/>`;
    }
    for (let i = 0; i < 5; i++) {
      const wx = mid - 107 + i * 50;
      lights += `<path class="lt" d="M${wx} ${Hv - 10} V${base + 28} Q${wx + 7} ${base + 14} ${wx + 14} ${base + 28} V${Hv - 10} Z"/>`;
    }
    const cy = base - 122;
    const crescent = `<rect x="${mid - 1.5}" y="${base - 114}" width="3" height="8" fill="#ffd86b"/><path d="M${mid + 3} ${cy - 7} A7 7 0 1 0 ${mid + 3} ${cy + 7} A5.2 5.2 0 1 1 ${mid + 3} ${cy - 7} Z" fill="#ffd86b"/>`;
    return `<svg viewBox="0 0 ${Wv} ${Hv}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><g fill="#2b2470">${far}</g><g fill="#141038">${near}</g>${lights}${crescent}</svg>`;
  }

  App.register({
    id: 'fireworks',
    name: 'ألعاب نارية',
    emoji: '🎆',
    colors: ['#8f8cff', '#4b47d6', '#2c2a9a'],
    bg: 'radial-gradient(ellipse 120% 60% at 50% 100%,#4b3a96 0,rgba(75,58,150,0) 70%),linear-gradient(180deg,#060926 0%,#121754 50%,#2a2a7a 100%)',
    cat: 'colors',
    start(g) {
      let W = 0, H = 0, dpr = 1, topY = 80, count = 0, quiet = 0, dirty = false, lastCol = null, celebrating = false;
      const rockets = [], parts = [], flashes = [];

      for (let i = 0; i < 40; i++) {
        const s = el('div', 'fw-star');
        s.style.cssText = `left:${rand(1, 99)}%;top:${rand(3, 72)}%;animation-delay:${rand(-3, 0).toFixed(2)}s;animation-duration:${rand(1.8, 3.6).toFixed(2)}s`;
        g.root.append(s);
      }
      g.root.append(el('div', 'fw-moon'));
      const cv = el('canvas', 'fw-cv');
      const city = el('div', 'fw-city', cityHTML());
      const glow = el('div', 'fw-glow');
      g.root.append(cv, city, glow);
      const ctx = cv.getContext('2d');

      function setup() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        cv.width = Math.max(1, Math.round(W * dpr));
        cv.height = Math.max(1, Math.round(H * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        topY = App.topSpace() - g.root.getBoundingClientRect().top;
        city.style.height = (W > H ? 24 : 19) + '%';
      }
      setup();
      g.onResize(setup);

      function launch(tx, ty, user) {
        if (rockets.length >= 8) return;
        let col;
        do { col = pick(COLS); } while (col === lastCol);
        lastCol = col;
        const roll = Math.random();
        const shape = roll < 0.42 ? 'circle' : roll < 0.72 ? 'heart' : 'star';
        const y1 = Math.max(topY + 30, Math.min(ty, H * 0.72));
        const x1 = Math.max(20, Math.min(W - 20, tx));
        const x0 = Math.max(10, Math.min(W - 10, x1 + rand(-0.06, 0.06) * W));
        const T = 0.55 + 0.5 * ((H + 10 - y1) / H);
        rockets.push({ x0, y0: H + 10, x1, y1, px: x0, py: H + 10, t: 0, T, col, shape, user });
        Sound.noise({ dur: 0.18, vol: 0.16, freq: 300, q: 0.7, type: 'lowpass' });
        Sound.tone({ freq: 700, slide: 1900, dur: T, vol: 0.05 });
        Sound.noise({ dur: T, vol: 0.035, freq: 3000, sweep: 6000, q: 2 });
      }

      function explode(r) {
        const x = r.x1, y = r.y1;
        const R = Math.min(W, H) * rand(0.15, 0.21);
        const k = 2.4, V = R * k;
        const c = r.col.c.join(',');
        for (const q of shapePts(r.shape)) {
          parts.push({ x, y, vx: q.x * V * rand(0.97, 1.03), vy: q.y * V * rand(0.97, 1.03), t: 0, life: rand(1.6, 2.2), c, s: rand(2.4, 3.4), k, g: 45, tw: Math.random() < 0.3, ph: rand(0, 6) });
        }
        for (let i = 0; i < 26; i++) {
          const a = rand(0, 6.283), v = V * rand(0.08, 0.45);
          parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, life: rand(0.8, 1.4), c: '255,250,230', s: rand(1.4, 2.2), k: 3, g: 80, tw: true, ph: rand(0, 6) });
        }
        if (parts.length > 2200) parts.splice(0, parts.length - 2200);
        flashes.push({ x, y, r: R * 1.5, t: 0, life: 0.4, c });
        glow.style.setProperty('--gc', `rgb(${c})`);
        glow.classList.remove('on'); void glow.offsetWidth; glow.classList.add('on');
        Sound.noise({ dur: 1.0, vol: 0.3, freq: 700, sweep: 90, q: 0.6, type: 'lowpass' });
        Sound.tone({ freq: 120, slide: 45, dur: 0.5, vol: 0.2 });
        for (let i = 0; i < 7; i++) Sound.noise({ dur: 0.035, vol: 0.06, freq: rand(2500, 6500), q: 4, delay: rand(0.35, 1.3) });
        const col = r.col;
        g.say(r.shape === 'heart' ? `قلب ${col.m}!` : r.shape === 'star' ? `نجمة ${col.f}!` : `${col.m}!`);
        if (r.user) {
          count++;
          g.progress(count % GOAL || GOAL, GOAL);
          if (count % GOAL === 0 && !celebrating) {
            celebrating = true;
            g.timeout(() => g.celebrate({ emoji: '🎆', text: 'ما أجملها!', say: 'واو! ما أجملها!', then: () => { celebrating = false; g.progress(count % GOAL, GOAL); } }), 1200);
          }
        }
      }

      const fade = (dt) => (1 - Math.pow(0.8, dt * 60)).toFixed(3);
      g.loop((dt) => {
        if (!rockets.length && !parts.length && !flashes.length) {
          if (dirty && ++quiet > 40) { ctx.clearRect(0, 0, W, H); dirty = false; }
          return;
        }
        quiet = 0; dirty = true;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = `rgba(0,0,0,${fade(dt)})`;
        ctx.fillRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        ctx.lineCap = 'round';
        // flashes
        for (let i = flashes.length - 1; i >= 0; i--) {
          const f = flashes[i];
          f.t += dt;
          const k = 1 - f.t / f.life;
          if (k <= 0) { flashes.splice(i, 1); continue; }
          const gr = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
          gr.addColorStop(0, `rgba(${f.c},${(0.22 * k).toFixed(3)})`);
          gr.addColorStop(1, `rgba(${f.c},0)`);
          ctx.fillStyle = gr;
          ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2);
        }
        // rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.t += dt;
          const u = Math.min(1, r.t / r.T), e = 1 - (1 - u) * (1 - u);
          const x = r.x0 + (r.x1 - r.x0) * e + Math.sin(u * 14) * 2 * (1 - u), y = r.y0 + (r.y1 - r.y0) * e;
          ctx.strokeStyle = 'rgba(255,214,150,.9)';
          ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(r.px, r.py); ctx.lineTo(x, y); ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(x, y, 3.4, 0, 6.283); ctx.fill();
          if (Math.random() < 0.85) parts.push({ x, y, vx: rand(-35, 35), vy: rand(20, 90), t: 0, life: rand(0.25, 0.5), c: '255,190,110', s: rand(1.2, 2.2), k: 2, g: 200, tw: false, ph: 0 });
          r.px = x; r.py = y;
          if (u >= 1) { rockets.splice(i, 1); explode(r); }
        }
        // sparks
        let j = 0;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i];
          p.t += dt;
          if (p.t >= p.life) continue;
          const dr = Math.exp(-p.k * dt);
          p.vx *= dr;
          p.vy = p.vy * dr + p.g * dt;
          const ox = p.x, oy = p.y;
          p.x += p.vx * dt; p.y += p.vy * dt;
          const k = 1 - p.t / p.life;
          let a = k < 0.35 ? k / 0.35 : 1;
          if (p.tw) a *= 0.55 + 0.45 * Math.sin(p.t * 38 + p.ph);
          ctx.strokeStyle = `rgba(${p.c},${a.toFixed(3)})`;
          ctx.lineWidth = p.s;
          ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(p.x + 0.01, p.y); ctx.stroke();
          parts[j++] = p;
        }
        parts.length = j;
        ctx.globalCompositeOperation = 'source-over';
      });

      g.on(g.root, 'pointerdown', (e) => {
        if (e.target.closest && e.target.closest('button')) return;
        e.preventDefault();
        poke();
        const rr = g.root.getBoundingClientRect();
        launch(e.clientX - rr.left, e.clientY - rr.top, true);
      });

      const poke = g.idle(9000, () => {
        g.say('المس السماء!');
        launch(rand(W * 0.2, W * 0.8), rand(topY + H * 0.1, H * 0.5), false);
      });

      g.progress(0, GOAL);
      g.timeout(() => g.say('المس السماء لتطلق الألعاب النارية!'), 300);
      g.timeout(() => launch(W / 2, topY + (H - topY) * 0.3, false), 1600);
    },
  });
})();
