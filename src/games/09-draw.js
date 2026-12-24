/* 9 — الرسم السحري: glowing neon finger-painting that sings, with sparkles and stickers */
(() => {
  const { el, rand, pick, Sound, FX } = App;

  App.style(`
.g-draw .dr-canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;transition:opacity .45s}
.g-draw .dr-canvas.fade{opacity:0}
.g-draw .dr-twinkle{position:absolute;width:.6vmin;height:.6vmin;border-radius:50%;background:#fff;opacity:.6;animation:dr-tw 2.4s ease-in-out infinite;pointer-events:none}
@keyframes dr-tw{50%{opacity:.1;transform:scale(.5)}}
.g-draw .dr-bar{position:absolute;z-index:6;left:var(--side);right:var(--side);bottom:var(--bot);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.2vmin}
.g-draw .dr-tools{display:flex;flex-wrap:wrap;justify-content:center;gap:1.2vmin;padding:1.2vmin 1.6vmin;border-radius:999px;background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 .3vmin rgba(255,255,255,.18)}
.g-draw .dr-t{width:clamp(40px,7.6vmin,68px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(20px,4.2vmin,36px);line-height:1;background:var(--c,#fff);box-shadow:0 .6vmin 0 rgba(0,0,0,.35);transition:transform .15s}
.g-draw .dr-t.rainbow{background:conic-gradient(#ff4d6d,#ffb703,#ffe14d,#3ddc84,#4dabff,#b06bff,#ff4d6d)}
.g-draw .dr-t.on{transform:scale(1.18) translateY(-.8vmin);box-shadow:0 0 0 .55vmin #fff,0 0 3vmin .6vmin var(--g,#fff)}
.g-draw .dr-t:active{transform:scale(.9)}
.g-draw .dr-broom{position:absolute;z-index:7;top:40%;left:0;font-size:24vmin;line-height:1;pointer-events:none;animation:dr-sweep .9s ease-in-out forwards}
@keyframes dr-sweep{from{transform:translateX(110vw) rotate(-20deg)}50%{transform:translateX(40vw) rotate(15deg)}to{transform:translateX(-40vw) rotate(-20deg)}}
`);

  const COLORS = ['#ff4d6d', '#ffe14d', '#3ddc84', '#4dabff', '#ff8fd1', '#ffffff'];
  const STAMPS = ['⭐', '💖', '🦋', '🌸'];
  const PENTA = [1760, 1568, 1318.5, 1174.7, 1046.5, 880, 784, 659.3, 587.3, 523.3];

  App.register({
    id: 'draw',
    name: 'الرسم السحري',
    emoji: '🎨',
    colors: ['#ff94d1', '#ff4fb0', '#c42682'],
    bg: 'radial-gradient(ellipse at 50% 120%,#5b2a86 0,transparent 60%),linear-gradient(180deg,#120f3a 0%,#22185a 60%,#341d6b 100%)',
    cat: 'colors',
    start(g) {
      let tool = { kind: 'rainbow' }, W = 0, H = 0, dpr = 1, ink = 0, sheet = 0, lastNote = 0;
      const cv = el('canvas', 'dr-canvas');
      g.root.append(cv);
      for (let i = 0; i < 26; i++) {
        const s = el('div', 'dr-twinkle');
        s.style.cssText = `left:${rand(2, 98)}%;top:${rand(4, 80)}%;animation-delay:${rand(-3, 0)}s`;
        g.root.append(s);
      }
      const ctx = cv.getContext('2d');

      function setup() {
        const snap = W ? (() => { const k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; k.getContext('2d').drawImage(cv, 0, 0); return k; })() : null;
        W = g.root.clientWidth; H = g.root.clientHeight;
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (snap) ctx.drawImage(snap, 0, 0, W, H);
      }
      setup();
      g.onResize(setup);
      // the finished picture for the album: the night sky and the glowing lines
      const work = g.work(() => {
        const k = document.createElement('canvas'), c = k.getContext('2d'), sky = c.createLinearGradient(0, 0, 0, cv.height);
        k.width = cv.width; k.height = cv.height;
        [[0, '#120f3a'], [0.6, '#22185a'], [1, '#341d6b']].forEach(([a, b]) => sky.addColorStop(a, b));
        c.fillStyle = sky; c.fillRect(0, 0, k.width, k.height);
        c.fillStyle = 'rgba(255,255,255,.75)';
        for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(App.rand(0, k.width), App.rand(0, k.height), App.rand(0.8, 2.6) * dpr, 0, 7); c.fill(); }
        c.drawImage(cv, 0, 0);
        return k;
      });
      const drawn = (n) => { ink += n; sheet += n; if (sheet > 60) work.touch(); };

      // tool bar
      const bar = el('div', 'dr-bar');
      const tools = el('div', 'dr-tools');
      const actions = el('div', 'dr-tools');
      bar.append(tools, actions);
      g.root.append(bar);
      const all = [];
      function addTool(cls, label, t, style = '') {
        const b = el('button', 'dr-t ' + cls, label);
        if (style) b.style.cssText = style;
        b.addEventListener('click', () => {
          tool = t;
          all.forEach((x) => x.classList.toggle('on', x === b));
          Sound.tap();
        });
        tools.append(b);
        all.push(b);
        return b;
      }
      addTool('rainbow on', '', { kind: 'rainbow' }).setAttribute('aria-label', 'قوس قزح');
      COLORS.forEach((c) => addTool('', '', { kind: 'color', color: c }, `--c:${c};--g:${c}`).setAttribute('aria-label', 'لون'));
      addTool('', '✨', { kind: 'sparkle' }, '--c:#2b2160;--g:#ffe14d').setAttribute('aria-label', 'نجوم لامعة');
      STAMPS.forEach((s) => addTool('', s, { kind: 'stamp', emoji: s }, '--c:#2b2160;--g:#ff8fd1').setAttribute('aria-label', 'ملصق'));
      const broom = el('button', 'dr-t', '🧹');
      broom.style.cssText = '--c:#ffe9a8';
      broom.setAttribute('aria-label', 'امسح الرسم');
      const clap = el('button', 'dr-t', '👏');
      clap.style.cssText = '--c:#b8ffcf';
      clap.setAttribute('aria-label', 'انتهيت');
      actions.append(broom, clap);

      // drawing
      const ptrs = new Map();
      const local = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
      const lw = () => Math.max(10, Math.min(W, H) * 0.022);

      function stamp(p) {
        const s = Math.min(W, H) * rand(0.09, 0.13);
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.translate(p.x, p.y);
        ctx.rotate(rand(-0.4, 0.4));
        ctx.drawImage(FX.emojiImg(tool.emoji), -s / 2, -s / 2, s, s);
        ctx.restore();
        const r = cv.getBoundingClientRect();
        FX.ring(r.left + p.x, r.top + p.y, '#fff', s * 0.7);
        Sound.pop();
        drawn(40);
      }
      function sparkles(p, n = 3) {
        for (let i = 0; i < n; i++) {
          const x = p.x + rand(-26, 26), y = p.y + rand(-26, 26), r = rand(3, 9);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rand(0, 6));
          ctx.fillStyle = pick(COLORS);
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = r * 2;
          ctx.beginPath();
          for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (k * Math.PI) / 5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        const rr = cv.getBoundingClientRect();
        FX.sparkle(rr.left + p.x, rr.top + p.y);
        drawn(4);
      }
      function line(st, p) {
        const mid = { x: (st.p.x + p.x) / 2, y: (st.p.y + p.y) / 2 };
        st.hue = (st.hue + 5) % 360;
        const col = tool.kind === 'rainbow' ? `hsl(${st.hue | 0},100%,62%)` : tool.color;
        const w = lw();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.m.x, st.m.y);
        ctx.quadraticCurveTo(st.p.x, st.p.y, mid.x, mid.y);
        ctx.shadowColor = col; ctx.shadowBlur = w * 1.3;
        ctx.strokeStyle = col; ctx.lineWidth = w;
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = w * 0.32;
        ctx.stroke();
        drawn(App.dist(st.p, p) * 0.1);
        st.m = mid; st.p = p;
      }
      function music(y) {
        const now = performance.now();
        if (now - lastNote < 95) return;
        lastNote = now;
        const i = Math.max(0, Math.min(PENTA.length - 1, Math.floor((y / H) * PENTA.length)));
        Sound.blip(PENTA[i], 0.06);
      }

      g.on(cv, 'pointerdown', (e) => {
        e.preventDefault();
        try { cv.setPointerCapture(e.pointerId); } catch (_) {}
        const p = local(e);
        const st = { p, m: p, hue: rand(0, 360), lastStamp: p };
        ptrs.set(e.pointerId, st);
        if (tool.kind === 'stamp') stamp(p);
        else if (tool.kind === 'sparkle') { sparkles(p, 4); Sound.sparkle(); }
        else line(st, { x: p.x + 0.1, y: p.y + 0.1 });
        music(p.y);
        poke();
      });
      g.on(cv, 'pointermove', (e) => {
        const st = ptrs.get(e.pointerId);
        if (!st) return;
        const p = local(e);
        if (tool.kind === 'stamp') {
          if (App.dist(p, st.lastStamp) > Math.min(W, H) * 0.1) { st.lastStamp = p; stamp(p); }
        } else if (tool.kind === 'sparkle') {
          if (App.dist(p, st.p) > 10) { sparkles(p, 2); st.p = p; }
        } else line(st, p);
        music(p.y);
        poke();
      });
      const up = (e) => ptrs.delete(e.pointerId);
      g.on(cv, 'pointerup', up);
      g.on(cv, 'pointercancel', up);

      broom.addEventListener('click', () => {
        const old = work.next(); // the old sheet goes into the album
        if (old) App.toAlbum(old);
        const b = el('div', 'dr-broom', '🧹');
        g.root.append(b);
        Sound.whoosh();
        cv.classList.add('fade');
        g.timeout(() => { ctx.clearRect(0, 0, W, H); cv.classList.remove('fade'); ink = sheet = 0; }, 480);
        g.timeout(() => b.remove(), 950);
        g.say('لوحة جديدة!');
      });
      clap.addEventListener('click', () => {
        if (ink < 60) { Sound.tap(); g.say('ارسم شيئاً جميلاً أولاً!'); return; }
        ink = 0;
        g.celebrate({ work, emoji: '🖼️', text: 'رسمة رائعة!', say: 'واو! رسمة رائعة!' });
      });

      const poke = g.idle(15000, () => g.say('ارسم بإصبعك! جرّب الألوان والنجوم'));
      g.timeout(() => g.say('ارسم بإصبعك! الألوان تلمع وتغنّي'), 300);
    },
  });
})();
