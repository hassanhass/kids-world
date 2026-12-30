/* 35 — حمّام الجرو: scrub the mud off with the sponge, rinse the foam with the shower, dry with the towel */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-bath{--qh:clamp(56px,11vmin,96px);--bh:clamp(70px,14vmin,118px)}
.g-bath .bt-floor{position:absolute;left:0;right:0;bottom:0;height:calc(var(--bot) + var(--bh) + 4vmin);background:repeating-linear-gradient(90deg,#f6d7b0 0 8vmin,#efc898 8vmin 16vmin);box-shadow:inset 0 1vmin 0 rgba(255,255,255,.35)}
.g-bath .bt-area{position:absolute;top:calc(var(--top) + var(--qh));bottom:calc(var(--bot) + var(--bh) + 2vmin);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center;touch-action:none}
.g-bath .bt-stack{position:relative;flex:none;width:var(--S);height:var(--S);margin-bottom:calc(var(--S) * .13);touch-action:none}
.g-bath .bt-inner{position:absolute;inset:0;transform-origin:50% 75%}
.g-bath .bt-inner canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
.g-bath .bt-inner canvas.fade{transition:opacity .7s;opacity:0}
.g-bath .bt-inner.happy{animation:bt-happy .8s ease-in-out 3}
.g-bath .bt-tub{position:absolute;left:-14%;width:128%;top:67%;height:44.8%;pointer-events:none;filter:drop-shadow(0 1vmin 0 rgba(42,34,87,.12))}
.g-bath .bt-tub svg{width:100%;height:100%;display:block;overflow:visible}
.g-bath .bt-bub{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 18%,rgba(255,255,255,.35) 30%,rgba(160,215,255,.25) 70%);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.8);pointer-events:none;animation:bt-rise linear infinite}
.g-bath .bt-bar{position:absolute;z-index:5;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--bh);display:flex;align-items:center;justify-content:center;gap:clamp(14px,4vmin,40px)}
.g-bath .bt-tool{position:relative;width:var(--bh);height:var(--bh);border-radius:50%;background:#fff;box-shadow:0 .9vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.14);display:grid;place-items:center;font-size:calc(var(--bh) * .52);line-height:1;transition:opacity .3s,filter .3s,transform .15s}
.g-bath .bt-tool:active{transform:scale(.93)}
.g-bath .bt-tool .ic{display:grid;place-items:center;width:72%;height:72%}
.g-bath .bt-tool svg{width:100%;height:100%;display:block;overflow:visible}
.g-bath .bt-tool.off{opacity:.5;filter:saturate(.35)}
.g-bath .bt-tool.on{box-shadow:0 0 0 .8vmin #4dabff,0 .9vmin 0 .8vmin rgba(42,34,87,.18),0 0 4vmin 1vmin rgba(77,171,255,.6)}
.g-bath .bt-tool.on .ic{animation:pulse .9s ease-in-out infinite}
.g-bath .bt-tool.done::after{content:"✓";position:absolute;top:-6%;right:-6%;width:34%;height:34%;border-radius:50%;background:#3fd16a;color:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--bh) * .2);box-shadow:0 .4vmin 0 #1b8c3c}
.g-bath .bt-cur{position:absolute;z-index:8;left:0;top:0;width:var(--cs);height:var(--cs);margin:calc(var(--cs) * -.5) 0 0 calc(var(--cs) * -.5);font-size:calc(var(--cs) * .9);line-height:1;display:grid;place-items:center;pointer-events:none;filter:drop-shadow(0 1vmin 1vmin rgba(42,34,87,.3))}
.g-bath .bt-cur .w{display:grid;place-items:center;width:100%;height:100%;animation:bt-scrub .25s ease-in-out infinite alternate}
.g-bath .bt-cur svg{width:100%;height:100%;display:block}
@keyframes bt-happy{0%,100%{transform:rotate(0) translateY(0)}25%{transform:rotate(-6deg) translateY(-4%)}75%{transform:rotate(6deg) translateY(-4%)}}
@keyframes bt-scrub{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
@keyframes bt-rise{from{transform:translateY(0);opacity:0}15%{opacity:1}to{transform:translateY(-34vmin);opacity:0}}
`);

  const TOWEL = '<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="12" y="20" width="76" height="64" rx="10" fill="#ff8fb8"/><rect x="12" y="20" width="76" height="22" rx="9" fill="#ffb3cf"/><path d="M12 66 H88 M12 73 H88" stroke="#fff" stroke-width="4"/><path d="M18 42 Q50 50 82 42" stroke="#e86a9a" stroke-width="3" fill="none"/></svg>';
  const TUB = `<svg viewBox="0 0 200 70" aria-hidden="true">
<path d="M38 58 Q36 70 26 70 H46 Q48 64 48 58 Z" fill="#ffc21a"/><path d="M162 58 Q164 70 174 70 H154 Q152 64 152 58 Z" fill="#ffc21a"/>
<path d="M6 10 H194 Q198 10 196 16 L184 52 Q180 62 168 62 H32 Q20 62 16 52 L4 16 Q2 10 6 10 Z" fill="#fff"/>
<path d="M9 26 H191 L188 34 H12 Z" fill="#7cc8ff" opacity=".75"/>
<path d="M20 38 Q24 50 34 54" stroke="#dff1ff" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M2 8 H198 Q200 8 200 12 V15 Q200 18 196 18 H4 Q0 18 0 14 V12 Q0 8 2 8 Z" fill="#e3f2ff"/>
<g fill="#fff" stroke="#bfe3ff" stroke-width="1.2">${[14, 30, 50, 72, 96, 120, 142, 164, 184].map((x, i) => `<circle cx="${x}" cy="${7 - (i % 2) * 2}" r="${6 + (i % 3) * 2}"/>`).join('')}</g></svg>`;
  const ANIMALS = [
    { e: '🐶', n: 'الجرو' },
    { e: '🐱', n: 'القطة', f: 1 },
    { e: '🐑', n: 'الخروف' },
    { e: '🐘', n: 'الفيل' },
  ];
  const TOOLS = [
    { k: 'sponge', ic: '🧽', q: 'افرك بالإسفنجة 🧽', say: 'افرك الطين بالإسفنجة!' },
    { k: 'shower', ic: '🚿', q: 'اشطف بالماء 🚿', say: 'اشطف الرغوة بالماء!' },
    { k: 'towel', ic: TOWEL, q: 'جفّف بالمنشفة', say: 'جفّف بالمنشفة!' },
  ];
  const TUBY = 0.69; // fraction of S where the tub front starts (nothing to clean below it)
  const DONE = 0.68; // fraction removed that finishes a stage
  const EMOJI_FONT = '"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';

  App.register({
    id: 'bath',
    name: 'حمّام الجرو',
    emoji: '🛁',
    cat: 'nature', also: { clean: 7 },
    colors: ['#8fd6ff', '#3fa9ff', '#1f72c9'],
    bg: 'linear-gradient(rgba(255,255,255,.55) 2px,transparent 2px) 0 0/11vmin 11vmin,linear-gradient(90deg,rgba(255,255,255,.55) 2px,transparent 2px) 0 0/11vmin 11vmin,linear-gradient(180deg,#bfe9ff 0%,#a8def8 100%)',
    start(g) {
      let S = 0, dpr = 1, stage = 0, aIdx = 0, animal = ANIMALS[0], total0 = 1, prog = 0, said = false, busy = true;
      let lastCheck = 0, lastSnd = 0, lastFx = 0, maskData = null;
      const MK = 100, CC = 90;
      const ptrs = new Map();

      const floor = el('div', 'bt-floor');
      const area = el('div', 'bt-area');
      const stack = el('div', 'bt-stack');
      const inner = el('div', 'bt-inner');
      const base = el('canvas'), mud = el('canvas'), foam = el('canvas'), wet = el('canvas');
      inner.append(base, mud, foam, wet);
      const tub = el('div', 'bt-tub', TUB);
      stack.append(inner, tub);
      area.append(stack);
      for (let i = 0; i < 7; i++) {
        const b = el('div', 'bt-bub');
        const s = rand(2.5, 5.5);
        b.style.cssText = `width:${s}vmin;height:${s}vmin;left:${rand(-8, 100)}%;top:${rand(66, 78)}%;animation-duration:${rand(3, 6)}s;animation-delay:${rand(-6, 0)}s`;
        stack.insertBefore(b, tub);
      }
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const bar = el('div', 'bt-bar');
      const cur = el('div', 'bt-cur', '<span class="w"></span>');
      cur.hidden = true;
      const tb = TOOLS.map((t, i) => {
        const b = el('button', 'bt-tool off', `<span class="ic">${t.ic}</span>`);
        b.setAttribute('aria-label', t.say);
        b.addEventListener('click', () => {
          if (!g.alive) return;
          poke();
          Sound.tap();
          if (i !== stage) App.anim(b, 'shake', 500);
          instruct();
        });
        bar.append(b);
        return b;
      });
      g.root.append(floor, area, bar, q, cur);
      const bctx = base.getContext('2d'), mctx = mud.getContext('2d'), fctx = foam.getContext('2d'), wctx = wet.getContext('2d');
      const mk = el('canvas'), mkx = mk.getContext('2d', { willReadFrequently: true });
      mk.width = mk.height = MK;
      const cnt = el('canvas'), cnx = cnt.getContext('2d', { willReadFrequently: true });
      cnt.width = cnt.height = CC;
      const setQ = (t) => { q.querySelector('.t').textContent = t; };
      const instruct = () => { if (stage < 3) g.say(TOOLS[stage].say); };

      // ---------- canvas helpers ----------
      const blank = () => { const c = el('canvas'); c.width = base.width; c.height = base.height; const x = c.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); return [c, x]; };
      function drawAnimal() {
        bctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        bctx.clearRect(0, 0, S, S);
        bctx.font = `${S * 0.74}px ${EMOJI_FONT}`;
        bctx.textAlign = 'center';
        bctx.textBaseline = 'middle';
        bctx.fillText(animal.e, S / 2, S * 0.46);
        mkx.clearRect(0, 0, MK, MK);
        mkx.drawImage(base, 0, 0, MK, MK);
        maskData = mkx.getImageData(0, 0, MK, MK).data;
      }
      const onAnimal = (x, y) => {
        if (!maskData || y > S * TUBY) return false;
        const ix = Math.floor((x / S) * MK), iy = Math.floor((y / S) * MK);
        if (ix < 0 || iy < 0 || ix >= MK || iy >= MK) return false;
        return maskData[(iy * MK + ix) * 4 + 3] > 90;
      };
      function count(c) {
        cnx.clearRect(0, 0, CC, CC);
        cnx.drawImage(c, 0, 0, CC, CC);
        const d = cnx.getImageData(0, 0, CC, CC).data;
        let k = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] > 40) k++;
        return k;
      }
      // paint `fn` only inside the animal's silhouette, onto ctx
      function clipped(ctx, fn) {
        const [t, tx] = blank();
        tx.drawImage(base, 0, 0, S, S);
        tx.globalCompositeOperation = 'source-in';
        const [t2, t2x] = blank();
        fn(t2x);
        tx.drawImage(t2, 0, 0, S, S);
        ctx.drawImage(t, 0, 0, S, S);
        ctx.clearRect(0, S * TUBY, S, S);
      }
      function bubble(c, x, y, r) {
        c.fillStyle = 'rgba(255,255,255,.9)';
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.strokeStyle = 'rgba(140,195,255,.85)';
        c.lineWidth = Math.max(1, r * 0.12);
        c.stroke();
        c.fillStyle = '#fff';
        c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, 7); c.fill();
      }
      function erase(c, x, y, r) {
        c.globalCompositeOperation = 'destination-out';
        c.fillStyle = '#000';
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
        c.globalCompositeOperation = 'source-over';
      }
      function samplePoint(maxTries = 200) {
        for (let i = 0; i < maxTries; i++) {
          const x = rand(0.08, 0.92) * S, y = rand(0.06, TUBY - 0.04) * S;
          if (onAnimal(x, y)) return { x, y };
        }
        return { x: S / 2, y: S * 0.4 };
      }

      function makeMud() {
        const cols = ['#7a4a22', '#8b5a2b', '#6b3e1a', '#94632f'];
        clipped(mctx, (tc) => {
          for (let b = 0; b < 10; b++) {
            const { x, y } = samplePoint();
            const r = S * rand(0.07, 0.115);
            tc.fillStyle = pick(cols);
            for (let k = 0; k < 6; k++) { tc.beginPath(); tc.arc(x + rand(-0.6, 0.6) * r, y + rand(-0.5, 0.5) * r, r * rand(0.45, 0.85), 0, 7); tc.fill(); }
            for (let k = 0; k < 5; k++) { const a = rand(0, 7), d = r * rand(1.1, 1.7); tc.beginPath(); tc.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * rand(0.1, 0.2), 0, 7); tc.fill(); }
            if (Math.random() < 0.5) { tc.fillRect(x - r * 0.12, y, r * 0.24, r * 1.2); tc.beginPath(); tc.arc(x, y + r * 1.2, r * 0.17, 0, 7); tc.fill(); }
            tc.fillStyle = 'rgba(255,225,180,.28)';
            tc.beginPath(); tc.ellipse(x - r * 0.25, y - r * 0.3, r * 0.3, r * 0.14, -0.5, 0, 7); tc.fill();
          }
        });
      }
      function fillFoam(n) {
        clipped(fctx, (tc) => { for (let i = 0; i < n; i++) bubble(tc, rand(0, S), rand(0, S * TUBY), S * rand(0.025, 0.06)); });
      }
      function makeWet() {
        clipped(wctx, (tc) => {
          tc.fillStyle = 'rgba(110,190,255,.3)';
          tc.fillRect(0, 0, S, S);
          for (let i = 0; i < 34; i++) {
            const { x, y } = samplePoint(60);
            const r = S * rand(0.012, 0.03);
            tc.fillStyle = 'rgba(215,242,255,.95)';
            tc.beginPath(); tc.ellipse(x, y, r * 0.8, r, 0, 0, 7); tc.fill();
            tc.strokeStyle = 'rgba(80,160,225,.7)'; tc.lineWidth = Math.max(1, r * 0.15); tc.stroke();
            tc.fillStyle = '#fff';
            tc.beginPath(); tc.arc(x - r * 0.25, y - r * 0.35, r * 0.22, 0, 7); tc.fill();
          }
        });
      }
      const layerOf = () => [mud, foam, wet][stage];

      // ---------- layout (keeps paint when the screen rotates) ----------
      function layout() {
        const aw = area.clientWidth, ah = area.clientHeight;
        if (!aw || !ah) return;
        const nS = Math.round(Math.max(140, Math.min(aw * 0.8, ah / 1.14, 560)));
        if (nS === S) return;
        const old = S ? [mud, foam, wet].map((c) => { const k = el('canvas'); k.width = c.width; k.height = c.height; k.getContext('2d').drawImage(c, 0, 0); return k; }) : null;
        S = nS;
        dpr = Math.min(2, window.devicePixelRatio || 1);
        g.root.style.setProperty('--S', S + 'px');
        g.root.style.setProperty('--cs', Math.round(Math.max(56, S * 0.24)) + 'px');
        [base, mud, foam, wet].forEach((c) => { c.width = Math.round(S * dpr); c.height = Math.round(S * dpr); });
        [mctx, fctx, wctx].forEach((x) => x.setTransform(dpr, 0, 0, dpr, 0, 0));
        drawAnimal();
        if (old) [mctx, fctx, wctx].forEach((x, i) => x.drawImage(old[i], 0, 0, S, S));
      }

      function setTool(i) {
        tb.forEach((b, k) => {
          b.classList.toggle('on', k === i);
          b.classList.toggle('done', k < i);
          b.classList.toggle('off', k > i);
        });
        if (i < 3) {
          setQ(TOOLS[i].q);
          const ic = TOOLS[i].ic;
          cur.firstChild.innerHTML = ic;
        }
      }

      function newAnimal() {
        animal = ANIMALS[aIdx % ANIMALS.length];
        stage = 0; prog = 0; said = false; busy = false;
        ptrs.clear();
        inner.classList.remove('happy');
        [mud, foam, wet].forEach((c) => c.classList.remove('fade'));
        [mctx, fctx, wctx].forEach((x) => x.clearRect(0, 0, S, S));
        drawAnimal();
        makeMud();
        total0 = Math.max(1, count(mud));
        setTool(0);
        App.popIn(inner);
        g.progress(0, 300);
        Sound.whoosh();
        g.timeout(() => g.say(`أوه! ${animal.n} ${animal.f ? 'لعبت' : 'لعب'} في الطين! هيا ${animal.f ? 'نحمّمها' : 'نحمّمه'}. ${TOOLS[0].say}`), 400);
      }

      function nextStage() {
        busy = true;
        const old = layerOf();
        const done = stage;
        stage++;
        const r = stack.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
        if (done === 0) {
          old.classList.add('fade');
          g.timeout(() => { mctx.clearRect(0, 0, S, S); old.classList.remove('fade'); }, 750);
          Sound.sparkle();
          for (let i = 0; i < 3; i++) g.timeout(() => { fillFoam(55); Sound.blip(rand(1200, 2200), 0.06); }, i * 220);
          FX.burst(cx, cy, { emojis: ['🫧', '✨'], count: 8, speed: 380, g: 200 });
          g.say(`رغوة كثيرة! ${TOOLS[1].say}`);
        } else if (done === 1) {
          old.classList.add('fade');
          g.timeout(() => { fctx.clearRect(0, 0, S, S); old.classList.remove('fade'); }, 750);
          makeWet();
          Sound.good();
          g.say(`ما أجمل الماء! ${TOOLS[2].say}`);
        } else {
          old.classList.add('fade');
          g.timeout(() => { wctx.clearRect(0, 0, S, S); old.classList.remove('fade'); }, 750);
          finish(cx, cy);
          return;
        }
        prog = 0; said = false;
        setTool(stage);
        App.anim(tb[stage], 'pulse', 900);
        g.timeout(() => {
          total0 = Math.max(1, count(layerOf()));
          busy = false;
        }, 800);
        g.progress(stage * 100, 300);
      }

      function finish(cx, cy) {
        setTool(3);
        ptrs.clear();
        cur.hidden = true;
        tb.forEach((b) => b.classList.add('done'));
        g.progress(300, 300);
        inner.classList.add('happy');
        Sound.sparkle();
        g.timeout(() => Sound.good(), 250);
        const r = stack.getBoundingClientRect();
        for (let i = 0; i < 4; i++) g.timeout(() => FX.burst(r.left + r.width * rand(0.2, 0.8), r.top + r.height * rand(0.1, 0.6), { colors: ['#ffffff', '#ffd23f', '#bfeaff'], kinds: ['star'], count: 16, speed: 360 }), i * 160);
        FX.floatUp(cx, cy, ['✨', '💖', '⭐'], 5);
        setQ('النظافة حلوة! ✨');
        g.say(`${animal.n} ${animal.f ? 'نظيفة' : 'نظيف'}! النظافة حلوة!`);
        g.timeout(() => g.celebrate({ emoji: animal.e, text: 'النظافة حلوة!', then: () => { aIdx++; newAnimal(); } }), 2200);
      }

      // ---------- scrubbing ----------
      function local(e) {
        const r = stack.getBoundingClientRect();
        return { x: ((e.clientX - r.left) / r.width) * S, y: ((e.clientY - r.top) / r.height) * S };
      }
      function stamp(p) {
        if (stage === 0) {
          erase(mctx, p.x, p.y, S * 0.085);
          if (onAnimal(p.x, p.y) && Math.random() < 0.6) bubble(fctx, p.x + rand(-1, 1) * S * 0.04, p.y + rand(-1, 1) * S * 0.04, S * rand(0.018, 0.042));
        } else if (stage === 1) erase(fctx, p.x, p.y, S * 0.1);
        else if (stage === 2) erase(wctx, p.x, p.y, S * 0.11);
      }
      function seg(a, b) {
        const d = App.dist(a, b), step = S * 0.03, n = Math.max(1, Math.ceil(d / step));
        for (let i = 1; i <= n; i++) stamp({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n });
      }
      function feedback(e) {
        const now = performance.now();
        if (now - lastSnd > 120) {
          lastSnd = now;
          if (stage === 0) { Sound.noise({ dur: 0.12, vol: 0.2, freq: rand(700, 1300), q: 1.2 }); if (Math.random() < 0.4) Sound.blip(rand(1300, 2200), 0.04); }
          else if (stage === 1) Sound.noise({ dur: 0.22, vol: 0.12, freq: 4200, q: 0.4, type: 'highpass' });
          else Sound.noise({ dur: 0.14, vol: 0.12, freq: 900, q: 0.5, type: 'lowpass' });
        }
        if (now - lastFx > 45) {
          lastFx = now;
          if (stage === 1) FX.burst(e.clientX, e.clientY + 10, { colors: ['#7fd3ff', '#bfeaff', '#ffffff'], count: 4, speed: 170, g: 1600, kinds: ['circle'], size: [5, 9], life: [0.35, 0.6] });
          else if (stage === 2 && Math.random() < 0.5) FX.sparkle(e.clientX, e.clientY, pick(['#ffffff', '#ffd23f', '#bfeaff']));
        }
        if (now - lastCheck > 260) { lastCheck = now; check(); }
      }
      function check() {
        if (busy || stage > 2) return;
        const left = count(layerOf()) / total0;
        prog = Math.max(prog, Math.min(1, (1 - left) / DONE));
        g.progress(Math.round((stage + prog) * 100), 300);
        if (!said && prog > 0.5) { said = true; g.say(pick(['رائع! استمر', 'أحسنت! أكثر', 'يا سلام!'])); }
        if (prog >= 1) nextStage();
      }
      function moveCur(e) {
        const r = g.root.getBoundingClientRect();
        cur.style.transform = `translate(${e.clientX - r.left}px,${e.clientY - r.top}px)`;
      }

      g.on(area, 'pointerdown', (e) => {
        e.preventDefault();
        poke();
        if (busy || stage > 2) return;
        try { area.setPointerCapture(e.pointerId); } catch (_) {}
        const p = local(e);
        ptrs.set(e.pointerId, p);
        stamp(p);
        cur.hidden = false;
        moveCur(e);
        feedback(e);
      });
      g.on(area, 'pointermove', (e) => {
        const last = ptrs.get(e.pointerId);
        if (!last) return;
        moveCur(e);
        const p = local(e);
        if (busy) { ptrs.set(e.pointerId, p); return; }
        seg(last, p);
        ptrs.set(e.pointerId, p);
        feedback(e);
        poke();
      });
      const up = (e) => {
        if (!ptrs.delete(e.pointerId)) return;
        if (!ptrs.size) cur.hidden = true;
        check();
      };
      g.on(area, 'pointerup', up);
      g.on(area, 'pointercancel', up);

      const poke = g.idle(8000, () => {
        if (busy || stage > 2) return;
        instruct();
        App.handHint(g, tb[stage], stack);
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (stage < 3) instruct(); else g.say('النظافة حلوة!'); });
      g.onResize(layout);
      layout();
      newAnimal();
    },
  });
})();
