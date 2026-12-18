/* 51 — اضغط السكويشي: squeeze soft characters; they squash, squeak and rise back (some slowly, some bouncy). Counts each squeeze. */
(() => {
  const { el, rand, Sound, FX, NUMS } = App;

  App.style(`
.g-squishy .sq-ask{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(22px,5.2vmin,46px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-squishy .sq-ask:active{transform:translateX(-50%) scale(.96)}
.g-squishy .sq-ask .spk{font-size:.7em}
.g-squishy .sq-stage{position:absolute;top:calc(var(--top) + clamp(58px,11vmin,98px));bottom:calc(var(--bot) + var(--th) + 2vmin);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-squishy .sq-pad{position:relative;width:var(--sz);height:var(--sz);touch-action:none;cursor:pointer}
.g-squishy .sq-body{position:absolute;inset:0;transform-origin:50% 94%;will-change:transform}
.g-squishy .sq-body svg{width:100%;height:100%;display:block;overflow:visible}
.g-squishy .sq-shadow{position:absolute;left:14%;right:14%;bottom:1%;height:8%;border-radius:50%;background:rgba(42,34,87,.2);filter:blur(5px)}
.g-squishy .shut,.g-squishy .mo{display:none}
.g-squishy .sq-pad.press .open,.g-squishy .sq-pad.press .smile{display:none}
.g-squishy .sq-pad.press .shut,.g-squishy .sq-pad.press .mo{display:inline}
.g-squishy .sq-num{position:absolute;z-index:4;left:50%;top:6%;font-weight:800;font-size:calc(var(--sz) * .22);line-height:1;color:#fff;text-shadow:var(--outline),0 .08em 0 rgba(42,34,87,.25);pointer-events:none;animation:squishy-num 1s ease-out forwards}
@keyframes squishy-num{0%{transform:translate(-50%,10%) scale(.3);opacity:0}25%{transform:translate(-50%,-30%) scale(1.15);opacity:1}100%{transform:translate(-50%,-120%) scale(.9);opacity:0}}
.g-squishy .sq-tray{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--th);display:flex;justify-content:center;align-items:center;gap:clamp(6px,2vmin,20px)}
.g-squishy .sq-pick{height:100%;aspect-ratio:1;border-radius:50%;background:rgba(255,255,255,.65);box-shadow:0 .7vmin 0 rgba(42,34,87,.15);display:grid;place-items:center;padding:calc(var(--th) * .1);transition:transform .2s,background .2s}
.g-squishy .sq-pick svg{width:100%;height:100%;overflow:visible}
.g-squishy .sq-pick.on{background:#fff;transform:scale(1.12);box-shadow:0 0 0 .6vmin #ffd23f,0 .7vmin 0 .6vmin rgba(42,34,87,.15)}
.g-squishy .sq-pick:active{transform:scale(.92)}
.g-squishy .sq-pad.hint .sq-body svg{animation:squishy-hint 1s ease-in-out infinite}
@keyframes squishy-hint{50%{transform:scale(1.06)}}
`);

  // ---------- characters (viewBox 0 0 200 200, feet at y≈188) ----------
  const BLOB = 'M100 34 C158 34 186 78 186 122 C186 166 150 188 100 188 C50 188 14 166 14 122 C14 78 42 34 100 34 Z';
  const CHARS = [
    {
      n: 'فراولة', hi: 'هذه فراولة حمراء!', c1: '#ff8a8a', c2: '#e8293b', k: 14, d: 8, pitch: 1.1,
      body: 'M100 44 C162 30 192 72 182 112 C172 160 130 188 100 188 C70 188 28 160 18 112 C8 72 38 30 100 44 Z',
      back: '', front: (() => {
        let s = '';
        [[62, 92], [138, 92], [80, 150], [120, 150], [100, 70], [44, 128], [156, 128], [100, 168]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="3.6" ry="5" fill="#ffe07a"/>`; });
        return s + '<path d="M100 46 C88 22 62 24 56 34 C72 36 82 42 92 50 C78 44 58 50 54 62 C72 56 88 56 100 54 C112 56 128 56 146 62 C142 50 122 44 108 50 C118 42 128 36 144 34 C138 24 112 22 100 46 Z" fill="#3cbf55"/>';
      })(),
      eyes: 108, mouth: 136,
    },
    {
      n: 'قطة', hi: 'هذه قطة صفراء!', c1: '#ffe680', c2: '#f5b800', k: 170, d: 7, pitch: 1.3,
      body: BLOB,
      back: '<path d="M38 82 L46 20 L92 46 Z" fill="#f5c21b"/><path d="M162 82 L154 20 L108 46 Z" fill="#f5c21b"/><path d="M50 66 L54 36 L78 50 Z" fill="#ff9fb3"/><path d="M150 66 L146 36 L122 50 Z" fill="#ff9fb3"/>',
      front: '<g stroke="#8a6a00" stroke-width="3" stroke-linecap="round" opacity=".5"><path d="M30 128 L60 132"/><path d="M30 144 L60 140"/><path d="M170 128 L140 132"/><path d="M170 144 L140 140"/></g>',
      eyes: 112, mouth: 140,
    },
    {
      n: 'ضفدع', hi: 'هذا ضفدع أخضر!', c1: '#9ff08a', c2: '#2fbf4f', k: 16, d: 9, pitch: 0.8,
      body: 'M100 62 C166 62 194 100 192 138 C190 174 152 188 100 188 C48 188 10 174 8 138 C6 100 34 62 100 62 Z',
      back: '<circle cx="62" cy="66" r="30" fill="#5fd86e"/><circle cx="138" cy="66" r="30" fill="#5fd86e"/>',
      front: '', eyes: 66, eyeX: 38, eyeR: 1.35, mouth: 132, wide: 1,
    },
    {
      n: 'غيمة', hi: 'هذه غيمة زرقاء!', c1: '#d7f0ff', c2: '#6cc0ff', k: 12, d: 7, pitch: 1.2,
      body: 'M48 188 C16 188 6 152 24 132 C4 106 28 70 62 82 C68 44 122 34 136 70 C168 54 198 86 182 122 C202 142 192 188 152 188 Z',
      back: '', front: '', eyes: 124, mouth: 152,
    },
    {
      n: 'عنبة', hi: 'هذه عنبة بنفسجية!', c1: '#d6a6ff', c2: '#8a3fe0', k: 190, d: 6, pitch: 1.5,
      body: BLOB,
      back: '<path d="M100 38 C100 24 104 14 112 8" stroke="#6b4a2a" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M108 24 C128 6 156 12 160 24 C140 30 122 30 108 24 Z" fill="#3cbf55"/>',
      front: '', eyes: 112, mouth: 140,
    },
    {
      n: 'خوخة', hi: 'هذه خوخة وردية!', c1: '#ffd0dc', c2: '#ff7fa6', k: 13, d: 8, pitch: 1,
      body: 'M100 40 C62 18 14 54 16 112 C18 162 58 188 100 188 C142 188 182 162 184 112 C186 54 138 18 100 40 Z',
      back: '<path d="M100 42 C110 22 132 12 150 18 C142 34 122 42 100 42 Z" fill="#3cbf55"/>',
      front: '<path d="M100 44 C92 80 94 110 104 140" stroke="#e8557f" stroke-width="3" fill="none" opacity=".35" stroke-linecap="round"/>',
      eyes: 112, mouth: 140,
    },
  ];

  function face(C) {
    const ex = C.eyeX || 30, ey = C.eyes, my = C.mouth, r = C.eyeR || 1, w = C.wide ? 1.5 : 1;
    const eye = (x) => `<g class="open"><ellipse cx="${x}" cy="${ey}" rx="${9 * r}" ry="${12 * r}" fill="#2a2257"/><circle cx="${x + 3 * r}" cy="${ey - 4 * r}" r="${3.6 * r}" fill="#fff"/></g>` +
      `<path class="shut" d="M${x - 10 * r} ${ey - 7 * r} L${x + 4 * r} ${ey} L${x - 10 * r} ${ey + 7 * r}" transform="${x > 100 ? `translate(${2 * x},0) scale(-1,1)` : ''}" fill="none" stroke="#2a2257" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return eye(100 - ex) + eye(100 + ex) +
      `<ellipse cx="${100 - ex - 14}" cy="${ey + 20}" rx="12" ry="7" fill="#ff6f9a" opacity=".45"/><ellipse cx="${100 + ex + 14}" cy="${ey + 20}" rx="12" ry="7" fill="#ff6f9a" opacity=".45"/>` +
      `<path class="smile" d="M${100 - 12 * w} ${my} Q100 ${my + 14} ${100 + 12 * w} ${my}" fill="none" stroke="#2a2257" stroke-width="5" stroke-linecap="round"/>` +
      `<ellipse class="mo" cx="100" cy="${my + 4}" rx="${9 * w}" ry="11" fill="#2a2257"/>`;
  }
  function svg(C, i, small) {
    const id = `sq${small ? 's' : 'b'}${i}`;
    return `<svg viewBox="0 0 200 200" aria-hidden="true"><defs><radialGradient id="${id}" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".18" stop-color="${C.c1}"/><stop offset="1" stop-color="${C.c2}"/></radialGradient></defs>` +
      `${C.back}<path d="${C.body}" fill="url(#${id})" stroke="rgba(42,34,87,.18)" stroke-width="3"/>` +
      `<ellipse cx="68" cy="${C.wide ? 92 : 70}" rx="22" ry="12" fill="#fff" opacity=".45" transform="rotate(-25 68 70)"/>${C.front}${small ? face(C).replace(/class="(shut|mo)"/g, 'class="$1" display="none"') : face(C)}</svg>`;
  }

  App.register({
    id: 'squishy',
    name: 'اضغط السكويشي',
    emoji: '🍑',
    colors: ['#ffc2d6', '#ff7fa6', '#d94f7c'],
    bg: 'radial-gradient(circle at 50% 60%,#fff 0,rgba(255,255,255,0) 55%),linear-gradient(180deg,#ffe7f1 0%,#e6f4ff 100%)',
    cat: 'squishy',
    start(g) {
      const GOAL = 10;
      let idx = App.store.get('squishy', 0) % CHARS.length, count = 0, busy = false, sz = 300;
      let s = 0, v = 0, ox = 0, oy = 0, vx = 0, vy = 0, press = null;

      const ask = el('button', 'sq-ask', '<span class="spk">🔊</span><span class="t">اضغطني!</span>');
      const stage = el('div', 'sq-stage');
      const pad = el('div', 'sq-pad', '<div class="sq-shadow"></div><div class="sq-body"></div>');
      stage.append(pad);
      const tray = el('div', 'sq-tray');
      g.root.append(stage, tray, ask);
      const body = pad.querySelector('.sq-body'), shadow = pad.querySelector('.sq-shadow');

      const picks = CHARS.map((C, i) => {
        const b = el('button', 'sq-pick', svg(C, i, true));
        b.setAttribute('aria-label', C.n);
        b.addEventListener('click', () => { if (g.alive && i !== idx && !busy) { Sound.tap(); show(i); } });
        tray.append(b);
        return b;
      });

      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        const gap = Math.max(6, Math.min(W, H) * 0.02), n = CHARS.length;
        const th = Math.max(44, Math.min(124, Math.min(W, H) * 0.14, (W - 40 - gap * (n - 1)) / n));
        g.root.style.setProperty('--th', th + 'px');
        const r = stage.getBoundingClientRect();
        sz = Math.max(140, Math.min(r.width * 0.82, r.height * 0.96, 560));
        g.root.style.setProperty('--sz', sz + 'px');
      }

      function show(i) {
        idx = i; count = 0; s = v = ox = oy = vx = vy = 0; press = null;
        App.store.set('squishy', idx);
        const C = CHARS[idx];
        body.innerHTML = svg(C, idx);
        pad.classList.remove('press', 'hint');
        picks.forEach((b, k) => b.classList.toggle('on', k === idx));
        g.progress(0, GOAL);
        App.popIn(pad);
        Sound.whoosh();
        g.say(C.hi);
      }

      // soft-body spring: s = how squashed (0..0.6); ox/oy = stretch toward the finger
      g.loop((dt) => {
        const C = CHARS[idx];
        let target = 0, k = C.k, d = C.d;
        if (press) {
          const held = (performance.now() - press.t0) / 1000;
          target = Math.min(0.58, 0.28 + held * 0.6);
          k = 320; d = 24;
        }
        v += (k * (target - s) - d * v) * dt;
        s += v * dt;
        const tx = press ? press.dx * 0.45 : 0, ty = press ? Math.max(-sz * 0.5, Math.min(0, press.dy)) * 0.6 : 0;
        const ks = press ? 220 : Math.max(60, C.k), ds = press ? 22 : Math.max(8, C.d);
        vx += (ks * (tx - ox) - ds * vx) * dt; ox += vx * dt;
        vy += (ks * (ty - oy) - ds * vy) * dt; oy += vy * dt;
        const st = Math.max(0, -oy / sz);                     // stretched upwards
        const sy = (1 - s * 0.55) * (1 + st * 1.1);
        const sx = (1 + s * 0.45) * (1 - st * 0.35);
        const skew = Math.max(-25, Math.min(25, (-ox / sz) * 40));
        body.style.transform = `translateX(${ox * 0.35}px) skewX(${skew}deg) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
        shadow.style.transform = `scaleX(${(sx * (1 - st * 0.3)).toFixed(3)})`;
      });

      function squeak(down) {
        const C = CHARS[idx];
        if (App.SFX.play('squeak', { rate: C.pitch * (down ? 1 : 1.25), vol: 0.8 })) return;
        if (down) {
          Sound.tone({ freq: 760 * C.pitch, slide: 420 * C.pitch, dur: 0.22, vol: 0.22, type: 'sine' });
          Sound.noise({ dur: 0.18, vol: 0.18, freq: 500, type: 'lowpass', sweep: 200 });
        } else {
          Sound.tone({ freq: 420 * C.pitch, slide: 980 * C.pitch, dur: 0.18, vol: 0.2, type: 'triangle' });
        }
      }

      g.on(pad, 'pointerdown', (e) => {
        if (press || busy) return;
        e.preventDefault();
        try { pad.setPointerCapture(e.pointerId); } catch (_) {}
        press = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, t0: performance.now() };
        pad.classList.add('press');
        pad.classList.remove('hint');
        squeak(true);
        poke();
      });
      g.on(pad, 'pointermove', (e) => {
        if (!press || e.pointerId !== press.id) return;
        press.dx = e.clientX - press.x0; press.dy = e.clientY - press.y0;
      });
      const up = (e) => {
        if (!press || e.pointerId !== press.id) return;
        const held = performance.now() - press.t0;
        press = null;
        pad.classList.remove('press');
        squeak(false);
        const r = pad.getBoundingClientRect();
        FX.floatUp(r.left + r.width / 2, r.top + r.height * 0.3, ['💖', '✨', '💕'], 2);
        if (held < 40) return;
        count++;
        g.progress(count, GOAL);
        const n = el('div', 'sq-num', App.arNum(count));
        pad.append(n);
        g.timeout(() => n.remove(), 1000);
        g.say(NUMS[count], { rate: 0.95 });
        if (count >= GOAL) {
          busy = true;
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 40 });
          g.timeout(() => g.celebrate({ emoji: '🍡', then: () => { busy = false; show((idx + 1) % CHARS.length); } }), 900);
        }
      };
      g.on(pad, 'pointerup', up);
      g.on(pad, 'pointercancel', up);

      const poke = g.idle(8000, () => {
        if (busy) return;
        pad.classList.add('hint');
        g.say('اضغطني!');
      });
      ask.addEventListener('click', () => { Sound.tap(); g.say(CHARS[idx].hi); });

      layout();
      g.onResize(layout);
      show(idx);
    },
  });
})();
