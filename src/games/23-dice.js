/* 23 — النرد والضفدع: roll a big die, count its dots, and the frog hops that many lily pads to the flower */
(() => {
  const { el, pick, rand, randi, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-dice .dc-pond{position:absolute;border-radius:6vmin;background:radial-gradient(ellipse 40% 30% at 25% 20%,rgba(255,255,255,.35),transparent 70%),radial-gradient(ellipse 30% 20% at 80% 85%,rgba(255,255,255,.18),transparent 70%),linear-gradient(160deg,#78d8ff,#34a2ec 60%,#2186d6);box-shadow:inset 0 0 0 1.1vmin rgba(255,255,255,.35),0 1.3vmin 0 #79c95a,0 2vmin 4vmin rgba(42,34,87,.16)}
.g-dice .dc-path{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.g-dice .dc-pad{position:absolute;width:var(--ps);height:var(--ps);margin:calc(var(--ps)*-.5) 0 0 calc(var(--ps)*-.5);pointer-events:none}
.g-dice .dc-pad i{position:absolute;inset:0;border-radius:50%;background:conic-gradient(from var(--a),transparent 0 34deg,#4fc96b 34deg 360deg);filter:drop-shadow(0 .5vmin 0 rgba(0,70,60,.3));transform-origin:50% 50%}
.g-dice .dc-pad i::after{content:"";position:absolute;inset:22%;border-radius:50%;background:radial-gradient(circle at 40% 35%,rgba(255,255,255,.35),transparent 70%)}
.g-dice .dc-pad.start i{background:radial-gradient(circle at 40% 32%,#eef0f7,#a9afc4 70%,#8a90a8);border-radius:46% 54% 50% 50%}
.g-dice .dc-pad.land i{animation:dice-bob .5s ease}
.g-dice .dc-pad .fl{position:absolute;left:50%;top:50%;font-size:calc(var(--ps)*.9);line-height:1;transform:translate(-50%,-62%);animation:dice-flower 2.4s ease-in-out infinite}
.g-dice .dc-tag{position:absolute;z-index:4;width:calc(var(--ps)*.5);height:calc(var(--ps)*.5);margin:calc(var(--ps)*-1.15) 0 0 calc(var(--ps)*-.25);border-radius:50%;background:#fff;color:#1f7fd0;display:grid;place-items:center;font-weight:800;font-size:calc(var(--ps)*.34);line-height:1;padding-top:.1em;box-shadow:0 .5vmin 0 rgba(42,34,87,.2);pointer-events:none;animation:dice-tag 1.4s ease-out forwards}
.g-dice .dc-frog{position:absolute;left:0;top:0;z-index:3;width:var(--fz);height:var(--fz);display:grid;place-items:center;font-size:calc(var(--fz)*.88);line-height:1;filter:drop-shadow(0 .8vmin .3vmin rgba(0,50,40,.35));pointer-events:none}
.g-dice .dc-frog.dance span{animation:dice-dance .5s ease-in-out infinite}
.g-dice .dc-frog span{display:block}
.g-dice .dc-die{position:absolute;width:var(--ds);height:var(--ds);perspective:calc(var(--ds)*5);-webkit-perspective:calc(var(--ds)*5);cursor:pointer;touch-action:none}
.g-dice .dc-die.ready{animation:dice-invite 1.6s ease-in-out infinite}
.g-dice .dc-shadow{position:absolute;left:8%;right:8%;bottom:-16%;height:18%;border-radius:50%;background:radial-gradient(rgba(42,34,87,.32),transparent 70%)}
.g-dice .dc-hop,.g-dice .dc-tilt,.g-dice .dc-cube{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d}
.g-dice .dc-tilt{transform:rotateX(-17deg) rotateY(-22deg)}
.g-dice .dc-cube{transition:transform 1.25s cubic-bezier(.2,.75,.25,1)}
.g-dice .dc-hop.roll{animation:dice-jump 1.25s ease-out}
.g-dice .dc-shadow.roll{animation:dice-shadow 1.25s ease-out}
.g-dice .dc-face{position:absolute;inset:0;border-radius:15%;background:radial-gradient(circle at 30% 25%,#fff 0 45%,#eceef8 100%);box-shadow:inset 0 0 0 calc(var(--ds)*.018) rgba(42,34,87,.1),inset 0 calc(var(--ds)*-.05) calc(var(--ds)*.08) rgba(42,34,87,.1);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:12%}
.g-dice .dc-face i{place-self:center;width:74%;height:74%;border-radius:50%;background:var(--pc);box-shadow:inset 0 calc(var(--ds)*-.016) 0 rgba(0,0,0,.22);transition:transform .3s cubic-bezier(.34,1.56,.64,1),background .2s,box-shadow .2s}
.g-dice .dc-face i.lit{transform:scale(1.32);background:#ffd23f;box-shadow:0 0 0 calc(var(--ds)*.018) #fff,0 0 calc(var(--ds)*.12) calc(var(--ds)*.03) rgba(255,190,0,.85)}
@keyframes dice-jump{0%{transform:translateY(0)}22%{transform:translateY(-55%)}48%{transform:translateY(0)}62%{transform:translateY(-16%)}76%{transform:translateY(0)}86%{transform:translateY(-4%)}100%{transform:translateY(0)}}
@keyframes dice-shadow{0%,48%,76%,100%{transform:scale(1);opacity:1}22%{transform:scale(.55);opacity:.4}62%{transform:scale(.85)}}
@keyframes dice-invite{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.06) rotate(-3deg)}}
@keyframes dice-bob{30%{transform:scale(.86)}65%{transform:scale(1.07)}}
@keyframes dice-flower{0%,100%{transform:translate(-50%,-62%) rotate(-6deg)}50%{transform:translate(-50%,-68%) rotate(6deg)}}
@keyframes dice-tag{0%{transform:scale(.2) translateY(30%);opacity:0}25%{transform:scale(1.15);opacity:1}70%{transform:scale(1) translateY(-10%);opacity:1}100%{transform:translateY(-60%);opacity:0}}
@keyframes dice-dance{0%,100%{transform:translateY(0) rotate(-10deg)}50%{transform:translateY(-25%) rotate(10deg)}}
`);

  // pip spots in a 3×3 grid (0..8, reading order) for each value
  const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
  const PIP_COL = { 1: '#ff4d5e', 2: '#ff8a00', 3: '#2fbf55', 4: '#2f86ff', 5: '#a64dff', 6: '#ff4fae' };
  const FACE_T = { 1: 'translateZ(var(--hz))', 6: 'rotateY(180deg) translateZ(var(--hz))', 3: 'rotateY(90deg) translateZ(var(--hz))', 4: 'rotateY(-90deg) translateZ(var(--hz))', 2: 'rotateX(90deg) translateZ(var(--hz))', 5: 'rotateX(-90deg) translateZ(var(--hz))' };
  // cube rotation [x, y] that brings each value to the front
  const SHOW = { 1: [0, 0], 6: [0, 180], 3: [0, -90], 4: [0, 90], 2: [-90, 0], 5: [90, 0] };
  const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880];

  App.register({
    id: 'dice',
    name: 'النرد والضفدع',
    emoji: '🎲',
    colors: ['#8fe38a', '#3fc35a', '#23893a'],
    bg: 'radial-gradient(circle at 85% 10%,#fff6c4 0 7%,transparent 8%),linear-gradient(180deg,#bdf0a8 0%,#e9fbd9 55%,#c6efa9 100%)',
    cat: 'numbers',
    start(g) {
      const M = App.Learn.start(g, { board: true });
      let level = M.step, P = 8, pos = 0, busy = true, crx = 0, cry = 0;
      let ps = 80, fz = 70, ds = 160, pw = 300, ph = 300;
      let pts = [], jit = [];

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">اضغط على النرد</span><span>🎲</span>');
      const pond = el('div', 'dc-pond');
      const svgNS = 'http://www.w3.org/2000/svg';
      const path = document.createElementNS(svgNS, 'svg');
      path.setAttribute('class', 'dc-path');
      const line = document.createElementNS(svgNS, 'polyline');
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', 'rgba(255,255,255,.75)');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('stroke-linejoin', 'round');
      path.append(line);
      const frog = el('div', 'dc-frog', '<span>🐸</span>');
      pond.append(path, frog);

      const die = el('div', 'dc-die ready', '<div class="dc-shadow"></div><div class="dc-hop"><div class="dc-tilt"><div class="dc-cube"></div></div></div>');
      die.setAttribute('role', 'button');
      die.setAttribute('aria-label', 'النرد');
      const hop = die.querySelector('.dc-hop'), shadow = die.querySelector('.dc-shadow'), cube = die.querySelector('.dc-cube');
      const faces = {};
      for (let v = 1; v <= 6; v++) {
        const f = el('div', 'dc-face');
        f.style.transform = FACE_T[v];
        f.style.setProperty('--pc', PIP_COL[v]);
        PIPS[v].forEach((s) => {
          const p = el('i');
          p.style.gridArea = `${Math.floor(s / 3) + 1} / ${(s % 3) + 1}`;
          f.append(p);
        });
        cube.append(f);
        faces[v] = f;
      }
      g.root.append(pond, die, q);

      const ask = () => g.say('اضغط على النرد!');
      const showFace = (v, ms) => {
        const [bx, by] = SHOW[v];
        cube.style.transition = ms === 0 ? 'none' : '';
        crx = bx; cry = by;
        cube.style.transform = `rotateX(${crx}deg) rotateY(${cry}deg)`;
      };

      // ---------- layout ----------
      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const ins = App.insets(), m = Math.min(W, H);
        const side = Math.max(16, m * 0.03, ins.left, ins.right);
        const top = q.offsetTop + q.offsetHeight + m * 0.025;
        const bot = H - ins.bottom - m * 0.035;
        const aw = W - side * 2, ah = Math.max(120, bot - top), gap = m * 0.03;
        let dz, pr;
        if (aw > ah * 1.1) {
          const zw = Math.min(aw * 0.3, ah * 0.75);
          dz = { x: W - side - zw, y: top, w: zw, h: ah };
          pr = { x: side, y: top, w: aw - zw - gap, h: ah };
        } else {
          const zh = Math.min(ah * 0.3, aw * 0.6);
          dz = { x: side, y: top, w: aw, h: zh };
          pr = { x: side, y: top + zh + gap, w: aw, h: ah - zh - gap };
        }
        ds = Math.max(80, Math.min(dz.w * 0.62, dz.h * 0.66, 230));
        die.style.setProperty('--ds', ds + 'px');
        die.style.setProperty('--hz', ds / 2 + 'px');
        die.style.left = dz.x + (dz.w - ds) / 2 + 'px';
        die.style.top = dz.y + (dz.h - ds) / 2 - ds * 0.04 + 'px';
        pw = pr.w; ph = pr.h;
        Object.assign(pond.style, { left: pr.x + 'px', top: pr.y + 'px', width: pw + 'px', height: ph + 'px' });
        placePads();
      }

      // pads snake through the pond: right→left, then left→right, … (in English the other way round)
      function placePads() {
        const M = P + 1;
        const iw = pw * 0.9, ih = ph * 0.86;
        const f = App.fitGrid(M, iw, ih, 0, 1);
        const cw = iw / f.cols, ch = ih / f.rows;
        const ox = (pw - iw) / 2, oy = (ph - ih) / 2;
        ps = Math.min(cw, ch) * 0.74;
        fz = ps * 0.92;
        pts = [];
        for (let j = 0; j < M; j++) {
          const r = Math.floor(j / f.cols), c = j % f.cols;
          const x = (r % 2 === 0) === (App.lang !== 'en') ? pw - ox - (c + 0.5) * cw : ox + (c + 0.5) * cw;
          const y = oy + (r + 0.5) * ch;
          const jj = jit[j] || [0, 0];
          pts.push({ x: x + jj[0] * cw * 0.1, y: y + jj[1] * ch * 0.1 });
        }
        pond.style.setProperty('--ps', ps + 'px');
        pond.style.setProperty('--fz', fz + 'px');
        path.setAttribute('width', pw);
        path.setAttribute('height', ph);
        path.setAttribute('viewBox', `0 0 ${pw} ${ph}`);
        line.setAttribute('points', pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
        line.setAttribute('stroke-width', Math.max(4, ps * 0.1));
        line.setAttribute('stroke-dasharray', `0 ${Math.max(10, ps * 0.26)}`);
        pond.querySelectorAll('.dc-pad').forEach((n, j) => { n.style.left = pts[j].x + 'px'; n.style.top = pts[j].y + 'px'; });
        placeFrog();
      }

      function frogAt(j) {
        const p = pts[j];
        return `translate(${p.x - fz / 2}px,${p.y - fz * 0.78}px)`;
      }
      function placeFrog() { if (pts[pos]) frog.style.transform = frogAt(pos); }

      function buildPath() {
        P = level === 0 ? 8 : 12;
        pos = 0;
        pond.querySelectorAll('.dc-pad,.dc-tag').forEach((n) => n.remove());
        jit = [];
        for (let j = 0; j <= P; j++) {
          jit.push([rand(-1, 1), rand(-1, 1)]);
          const cls = j === 0 ? 'dc-pad start' : j === P ? 'dc-pad end' : 'dc-pad';
          const n = el('div', cls, `<i style="--a:${randi(0, 359)}deg"></i>${j === P ? '<span class="fl">🪷</span>' : ''}`);
          pond.insertBefore(n, frog);
          App.popIn(n, 80 + j * 50);
        }
        layout();
        frog.classList.remove('dance');
        App.popIn(frog.firstChild, 200);
      }

      // ---------- sounds ----------
      function rattle() {
        for (let i = 0; i < 12; i++) {
          const d = i * 0.085 + rand(0, 0.03);
          Sound.noise({ dur: 0.035, vol: Math.max(0.08, 0.3 - i * 0.018), freq: rand(2000, 4200), q: 5, delay: d });
          Sound.tone({ freq: rand(700, 1300), dur: 0.04, vol: 0.05, type: 'triangle', delay: d });
        }
      }
      const thud = () => { Sound.tone({ freq: 160, slide: 80, dur: 0.22, vol: 0.35 }); Sound.noise({ dur: 0.12, vol: 0.25, freq: 400, type: 'lowpass' }); };
      const boing = () => Sound.tone({ freq: 260, slide: 640, dur: 0.22, vol: 0.22 });
      const plop = () => { Sound.tone({ freq: 440, slide: 170, dur: 0.14, vol: 0.25 }); Sound.noise({ dur: 0.1, vol: 0.14, freq: 900 }); };

      // ---------- play ----------
      const unlight = () => Object.values(faces).forEach((f) => f.querySelectorAll('i').forEach((p) => p.classList.remove('lit')));

      function roll() {
        if (busy) return;
        busy = true;
        poke();
        die.classList.remove('ready');
        unlight();
        const v = randi(1, level === 0 ? 3 : 6);
        const [bx, by] = SHOW[v];
        const next = (cur, base, spins) => {
          const min = cur + spins * 360;
          return Math.ceil((min - base) / 360) * 360 + base;
        };
        crx = next(crx, bx, randi(1, 2) + 0.5);
        cry = next(cry, by, randi(1, 2));
        cube.style.transition = '';
        cube.style.transform = `rotateX(${crx}deg) rotateY(${cry}deg)`;
        hop.classList.remove('roll'); shadow.classList.remove('roll');
        void hop.offsetWidth;
        hop.classList.add('roll'); shadow.classList.add('roll');
        rattle();
        g.timeout(() => landed(v), 1300);
      }

      function landed(v) {
        thud();
        const r = die.getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.bottom, { colors: ['#ffffff', '#ffd23f'], count: 10, speed: 260, g: 600, kinds: ['circle', 'star'] });
        const pips = [...faces[v].querySelectorAll('i')];
        const STEP = 650;
        pips.forEach((p, i) => g.timeout(() => {
          p.classList.add('lit');
          Sound.note(SCALE[i], 0.28);
          g.say(NUMS[i + 1], { rate: 0.95 });
          const c = App.center(p.getBoundingClientRect());
          FX.sparkle(c.x, c.y, '#ffd23f');
          FX.sparkle(c.x, c.y);
        }, 350 + i * STEP));
        const t0 = 350 + v * STEP + 250;
        const steps = Math.min(v, P - pos);
        for (let k = 1; k <= steps; k++) g.timeout(() => hopTo(pos + 1, k), t0 + (k - 1) * 640);
        g.timeout(() => {
          unlight();
          if (pos >= P) win();
          else {
            busy = false;
            die.classList.add('ready');
            g.say(pick(['اضغط على النرد مرة أخرى!', 'مرة أخرى! اضغط على النرد']));
          }
        }, t0 + steps * 640 + 250);
      }

      function hopTo(j, k) {
        const from = frogAt(pos), to = frogAt(j);
        const a = pts[pos], b = pts[j];
        pos = j;
        boing();
        try {
          const lift = Math.max(40, ps * 0.8);
          frog.animate(
            [
              { transform: `${from} scale(1,1)` },
              { transform: `${from} scale(1.12,.86)`, offset: 0.12 },
              { transform: `translate(${(a.x + b.x) / 2 - fz / 2}px,${(a.y + b.y) / 2 - fz * 0.78 - lift}px) scale(.94,1.1)`, offset: 0.55 },
              { transform: `${to} scale(1.1,.9)`, offset: 0.88 },
              { transform: `${to} scale(1,1)` },
            ],
            { duration: 520, easing: 'ease-in-out' }
          );
        } catch (e) {}
        frog.style.transform = to;
        g.timeout(() => {
          plop();
          const pad = pond.querySelectorAll('.dc-pad')[j];
          if (pad) { pad.classList.remove('land'); void pad.offsetWidth; pad.classList.add('land'); }
          const tag = el('div', 'dc-tag', arNum(k));
          tag.style.left = b.x + 'px';
          tag.style.top = b.y + 'px';
          pond.append(tag);
          g.timeout(() => tag.remove(), 1500);
          g.say(NUMS[k], { rate: 1 });
          const rr = pond.getBoundingClientRect();
          FX.burst(rr.left + b.x, rr.top + b.y, { colors: ['#ffffff', '#bfe9ff'], kinds: ['circle'], count: 8, speed: 200, g: 500, size: [5, 9], life: [0.4, 0.7] });
        }, 470);
      }

      function win() {
        frog.classList.add('dance');
        Sound.good();
        const rr = pond.getBoundingClientRect();
        const b = pts[P];
        FX.burst(rr.left + b.x, rr.top + b.y, { emojis: ['💖', '🌸', '✨'], count: 12, speed: 420, g: 300 });
        FX.burst(rr.left + b.x, rr.top + b.y, { count: 30 });
        g.say('وصل الضفدع إلى الزهرة!');
        g.timeout(() => g.celebrate({
          emoji: '🐸',
          text: 'وصل الضفدع!',
          say: `${g.cheer()} وصل الضفدع!`,
          then: () => {
            M.setStep(++level);
            buildPath();
            g.timeout(() => { busy = false; die.classList.add('ready'); ask(); }, 700);
          },
        }), 1500);
      }

      die.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        if (busy) { App.anim(die, 'shake', 400); return; }
        roll();
      });

      const poke = g.idle(8000, () => {
        if (busy) return;
        ask();
        App.handHint(g, q, die);
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.onResize(layout);
      showFace(1, 0);
      buildPath();
      g.timeout(() => { busy = false; ask(); }, 600);
    },
  });
})();
