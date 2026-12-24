/* 7 — الحروف السحرية: colour in a big Arabic letter with a rainbow finger, then meet its word */
(() => {
  const { el, rand, pick, Sound, FX } = App;

  App.style(`
.g-letters{--nav:clamp(52px,10vmin,90px)}
.g-letters .lt-chip{position:absolute;z-index:5;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.35em;white-space:nowrap;background:#fff;border-radius:999px;padding:.1em .9em .1em .6em;font-weight:800;font-size:clamp(24px,5.6vmin,50px);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.12)}
.g-letters .lt-chip:active{transform:translateX(-50%) scale(.96)}
.g-letters .lt-chip .e{font-size:1.2em;line-height:1;display:inline-block;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.g-letters .lt-chip.big .e{transform:scale(1.5) rotate(-10deg)}
.g-letters .lt-chip .spk{font-size:.7em}
.g-letters .lt-box{position:absolute;top:calc(var(--top) + clamp(60px,11.5vmin,104px));bottom:var(--bot);left:calc(var(--side) + var(--nav) + 1vmin);right:calc(var(--side) + var(--nav) + 1vmin);touch-action:none}
.g-letters .lt-box canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.g-letters .lt-nav{position:absolute;z-index:5;top:55%;width:var(--nav);aspect-ratio:1;margin-top:calc(var(--nav) / -2);border-radius:50%;background:#fff;box-shadow:0 .8vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.15);display:grid;place-items:center}
.g-letters .lt-nav:active{transform:scale(.92)}
.g-letters .lt-nav svg{width:48%;height:48%;fill:none;stroke:#7a5cff;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.g-letters .lt-nav.prev{inset-inline-start:var(--side)}
.g-letters .lt-nav.next{inset-inline-end:var(--side)}
[dir=ltr] .g-letters .lt-nav svg{transform:scaleX(-1)}
`);

  const AR = [
    ['أ', 'ألف', 'أرنب', '🐰'], ['ب', 'باء', 'بطة', '🦆'], ['ت', 'تاء', 'تفاحة', '🍎'], ['ث', 'ثاء', 'ثعلب', '🦊'],
    ['ج', 'جيم', 'جمل', '🐪'], ['ح', 'حاء', 'حصان', '🐴'], ['خ', 'خاء', 'خروف', '🐑'], ['د', 'دال', 'دب', '🐻'],
    ['ذ', 'ذال', 'ذرة', '🌽'], ['ر', 'راء', 'ريشة', '🪶'], ['ز', 'زاي', 'زرافة', '🦒'], ['س', 'سين', 'سمكة', '🐟'],
    ['ش', 'شين', 'شمس', '☀️'], ['ص', 'صاد', 'صاروخ', '🚀'], ['ض', 'ضاد', 'ضفدع', '🐸'], ['ط', 'طاء', 'طائرة', '✈️'],
    ['ظ', 'ظاء', 'ظرف', '✉️'], ['ع', 'عين', 'عنب', '🍇'], ['غ', 'غين', 'غيمة', '☁️'], ['ف', 'فاء', 'فيل', '🐘'],
    ['ق', 'قاف', 'قطة', '🐱'], ['ك', 'كاف', 'كرة', '⚽'], ['ل', 'لام', 'ليمون', '🍋'], ['م', 'ميم', 'موز', '🍌'],
    ['ن', 'نون', 'نحلة', '🐝'], ['ه', 'هاء', 'هدية', '🎁'], ['و', 'واو', 'وردة', '🌹'], ['ي', 'ياء', 'يد', '✋'],
  ];
  // the sound of a letter, twice, as in the nursery: «بَ، بَ، بطة» (its name is said once, before that)
  const snd = (L) => `${L[0]}َ، ${L[0]}َ،`;
  const FONT = '"Baloo Bhaijaan 2","Geeza Pro","Arial",sans-serif';
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  App.register({
    id: 'letters',
    name: 'الحروف السحرية',
    emoji: '🖍️',
    colors: ['#a08fff', '#6f57ff', '#4a33c7'],
    bg: 'radial-gradient(rgba(255,255,255,.7) 1.5px,transparent 2px) 0 0/26px 26px,linear-gradient(160deg,#f1e6ff 0%,#dcecff 100%)',
    cat: 'words',
    start(g) {
      const en = App.lang === 'en', ABC = App.ABC.say;
      const LETTERS = en ? App.ABC.LETTERS : AR;
      const KEY = en ? 'letter_en' : 'letter';
      let idx = App.store.get(KEY, 0) % LETTERS.length;
      let W = 0, H = 0, dpr = 1, fs = 100, gx = 0, gy = 0, total = 1, done = false, ready = false;
      let hue = rand(0, 360), lastCheck = 0, lastNote = 0, sparkTick = 0;
      const CS = 0.25;
      const ptrs = new Map();

      const chip = el('button', 'lt-chip', '<span class="e"></span><span class="w"></span><span class="spk">🔊</span>');
      const box = el('div', 'lt-box');
      const bg = el('canvas'), pc = el('canvas');
      box.append(bg, pc);
      const prev = el('button', 'lt-nav prev', CHEV('M9 5l7 7-7 7'));
      const next = el('button', 'lt-nav next', CHEV('M15 5l-7 7 7 7'));
      prev.setAttribute('aria-label', 'الحرف السابق');
      next.setAttribute('aria-label', 'الحرف التالي');
      g.root.append(box, chip, prev, next);
      const bctx = bg.getContext('2d'), ctx = pc.getContext('2d');
      const cov = document.createElement('canvas');
      const cctx = cov.getContext('2d', { willReadFrequently: true });

      const cur = () => LETTERS[idx];

      function setup() {
        const r = box.getBoundingClientRect();
        W = Math.max(1, r.width); H = Math.max(1, r.height);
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
        const m = ctx.measureText(cur()[0]);
        const asc = m.actualBoundingBoxAscent || 70, desc = m.actualBoundingBoxDescent || 10;
        const l = m.actualBoundingBoxLeft || 30, r = m.actualBoundingBoxRight || 30;
        const k = Math.min((H * 0.76) / (asc + desc), (W * 0.66) / (l + r));
        fs = 100 * k;
        gx = W / 2 + ((l - r) * k) / 2;
        gy = H / 2 + ((asc - desc) * k) / 2;
      }
      function glyph(c, lw) {
        c.font = `800 ${fs}px ${FONT}`;
        c.textAlign = 'center';
        c.textBaseline = 'alphabetic';
        c.lineJoin = 'round';
        c.fillText(cur()[0], gx, gy);
        if (lw > 0) { c.lineWidth = lw; c.strokeText(cur()[0], gx, gy); }
      }

      function render() {
        done = false; ptrs.clear();
        setup(); metrics();
        const lw = fs * 0.022;
        // sticker shadow + white border
        bctx.clearRect(0, 0, W, H);
        bctx.save();
        bctx.translate(0, fs * 0.035);
        bctx.fillStyle = bctx.strokeStyle = 'rgba(42,34,87,.2)';
        glyph(bctx, lw + fs * 0.045);
        bctx.restore();
        bctx.fillStyle = bctx.strokeStyle = '#fff';
        glyph(bctx, lw + fs * 0.045);
        // pale letter with dots, ready to be coloured
        ctx.globalCompositeOperation = 'source-over';
        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = ctx.strokeStyle = '#efe6ff';
        glyph(ctx, lw);
        ctx.globalCompositeOperation = 'source-atop';
        ctx.fillStyle = 'rgba(140,90,255,.25)';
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
        const L = cur();
        chip.querySelector('.e').textContent = L[3];
        chip.querySelector('.w').textContent = en ? App.ABC.cap(L[2]) : L[2];
        chip.classList.remove('big');
        App.store.set(KEY, idx);
      }

      function intro() {
        const L = cur();
        g.say(en ? ABC.color(L) : `حرف ${L[1]}. ${snd(L)} ${L[2]}. لوّن الحرف!`);
      }

      function local(e) {
        const r = pc.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      }
      function seg(a, b) {
        const lw = fs * 0.15;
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
        const L = cur();
        const grad = ctx.createLinearGradient(gx - fs * 0.5, gy - fs, gx + fs * 0.5, gy);
        ['#ff4d6d', '#ffb703', '#3ddc84', '#4dabff', '#b06bff'].forEach((c, i) => grad.addColorStop(i / 4, c));
        let k = 0;
        const step = () => {
          if (!g.alive || cur() !== L) return;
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
        for (let i = 0; i < 4; i++) g.timeout(() => FX.burst(r.left + gx + rand(-fs * 0.3, fs * 0.3), r.top + gy - fs * rand(0.2, 0.6), { count: 20 }), i * 120);
        chip.classList.add('big');
        g.timeout(() => g.celebrate({ emoji: L[3], text: en ? App.ABC.cap(L[2]) : L[2], say: `${en ? ABC.done(L) : `${snd(L)} ${L[2]}!`} ${g.cheer()}`, then: () => go(1) }), 900);
      }

      function go(d) {
        idx = (idx + d + LETTERS.length) % LETTERS.length;
        Sound.whoosh();
        render();
        App.popIn(box);
        intro();
      }

      const poke = g.idle(9000, () => { if (!done) g.say('لوّن الحرف بإصبعك!'); });

      chip.addEventListener('click', () => {
        const L = cur();
        Sound.tap();
        App.anim(chip.querySelector('.e'), 'shake', 500);
        g.say(en ? ABC.word(L) : `${snd(L)} ${L[2]}`);
      });
      prev.addEventListener('click', () => go(-1));
      next.addEventListener('click', () => go(1));
      g.onResize(() => { if (!done) render(); });

      // wait briefly for the rounded font so the letter shape is right
      const fontReady = document.fonts && document.fonts.load
        ? Promise.race([document.fonts.load(`800 100px "Baloo Bhaijaan 2"`, en ? 'ABC' : 'أبت'), new Promise((r) => setTimeout(r, 1500))])
        : Promise.resolve();
      fontReady.catch(() => {}).then(() => {
        if (!g.alive) return;
        ready = true;
        render();
        App.popIn(box);
        intro();
      });
    },
  });
})();
