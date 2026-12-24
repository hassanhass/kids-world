/* 21 — قطار الأرقام: drag the numbered wagons into their places behind the engine, then off it goes */
(() => {
  const { el, pick, rand, shuffle, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-train .tr-area{position:absolute;top:calc(var(--top) + clamp(60px,11.5vmin,104px));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-train .tr-rail{position:absolute;left:calc(var(--side) * -1);right:calc(var(--side) * -1);height:calc(var(--w)*.13);background:linear-gradient(#6f7690,#9aa1b8) 0 0/100% 34% no-repeat,repeating-linear-gradient(90deg,#a0612e 0 calc(var(--w)*.08),transparent calc(var(--w)*.08) calc(var(--w)*.21)) 0 100%/100% 66% no-repeat;pointer-events:none}
.g-train .tr-train{position:absolute;left:0;top:0;width:100%;height:0;will-change:transform}
.g-train .tr-eng{position:absolute;width:var(--ew);height:var(--h);pointer-events:none}
.g-train .tr-eng svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.g-train .tr-eng .drv{position:absolute;left:10%;top:28%;width:24.5%;height:24%;overflow:hidden;border-radius:12%;display:flex;align-items:flex-end;justify-content:center;font-size:calc(var(--w)*.27);line-height:1}
[dir=ltr] .g-train .tr-eng{transform:scaleX(-1)}
.g-train .tr-slot{position:absolute;width:var(--w);height:var(--h)}
.g-train .tr-ghost{position:absolute;inset:0;transition:opacity .3s}
.g-train .tr-ghost svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.g-train .tr-ghost b{position:absolute;left:0;right:0;top:40%;text-align:center;font-weight:800;font-size:calc(var(--w)*.36);line-height:1;color:rgba(42,34,87,.4)}
.g-train .tr-slot.hint .tr-ghost{animation:pulse .8s ease-in-out infinite}
.g-train .tr-slot.full .tr-ghost{opacity:0}
.g-train .tr-wag{position:absolute;left:0;top:0;width:var(--w);height:var(--h);touch-action:none;cursor:grab}
.g-train .tr-wag .v{position:absolute;inset:0;transform-origin:50% 100%;animation:train-idle 2.6s ease-in-out infinite;animation-delay:var(--d)}
.g-train .tr-wag.placed .v,.g-train .tr-wag.dragging .v{animation:none}
.g-train .tr-wag.hint .v{animation:pulse .8s ease-in-out infinite}
.g-train .tr-wag .pax{position:absolute;left:0;right:0;top:-7%;text-align:center;font-size:calc(var(--w)*.47);line-height:1}
.g-train .tr-wag svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.g-train .tr-wag .num{position:absolute;left:50%;top:58%;width:calc(var(--w)*.4);height:calc(var(--w)*.4);margin:calc(var(--w)*-.2) 0 0 calc(var(--w)*-.2);border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--w)*.3);line-height:1;padding-top:.1em;color:var(--c);box-shadow:inset 0 calc(var(--w)*-.02) 0 rgba(0,0,0,.08)}
.g-train .wh{transform-box:fill-box;transform-origin:50% 50%}
.g-train .go .wh{animation:train-spin .45s linear infinite}
.g-train .go .tr-eng svg{animation:train-chug .32s ease-in-out infinite}
.g-train .yay .pax{animation:train-yay .4s ease-in-out infinite alternate}
.g-train .yay .tr-slot:nth-child(odd) .pax{animation-delay:-.2s}
@keyframes train-idle{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg) translateY(-4%)}}
@keyframes train-spin{to{transform:rotate(360deg)}}
@keyframes train-chug{0%,100%{transform:translateY(0)}50%{transform:translateY(-3%)}}
@keyframes train-yay{from{transform:translateY(0) rotate(-6deg)}to{transform:translateY(-22%) rotate(6deg)}}
`);

  const COLORS = ['#ff4d5e', '#ff9a2e', '#f5c400', '#3fd16a', '#22c3c3', '#3b8cff', '#a66bff', '#ff6fbf'];
  const PAX = ['🐻', '🐰', '🐼', '🐵', '🐯', '🐸', '🐶', '🐱', '🦁', '🐨', '🐮', '🐥', '🦊'];
  const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const SEQ = [3, 4, 5, 7];

  const wheel = (cx, cy, r, hub) => `<g class="wh"><circle cx="${cx}" cy="${cy}" r="${r}" fill="#2a2257"/><circle cx="${cx}" cy="${cy}" r="${r * 0.72}" fill="none" stroke="#4b437f" stroke-width="1.5"/><rect x="${cx - 1.3}" y="${cy - r + 2}" width="2.6" height="${r * 2 - 4}" rx="1" fill="${hub}"/><rect x="${cx - r + 2}" y="${cy - 1.3}" width="${r * 2 - 4}" height="2.6" rx="1" fill="${hub}"/><circle cx="${cx}" cy="${cy}" r="${r * 0.36}" fill="${hub}"/></g>`;
  const ENGINE = `<svg viewBox="0 0 140 95" aria-hidden="true">
<rect x="97" y="12" width="16" height="26" rx="3" fill="#2a2257"/><rect x="92" y="5" width="26" height="10" rx="4" fill="#4b437f"/>
<rect x="46" y="34" width="82" height="34" rx="15" fill="#ff4d5e"/><rect x="52" y="37" width="70" height="8" rx="4" fill="rgba(255,255,255,.38)"/>
<rect x="66" y="34" width="5" height="34" fill="rgba(0,0,0,.1)"/><rect x="92" y="34" width="5" height="34" fill="rgba(0,0,0,.1)"/>
<circle cx="80" cy="31" r="7" fill="#ffd23a"/><circle cx="126" cy="51" r="6" fill="#fff6b0" stroke="#e0a100" stroke-width="2.4"/>
<rect x="6" y="18" width="50" height="52" rx="7" fill="#3b8cff"/><rect x="0" y="10" width="62" height="12" rx="6" fill="#ffd23a"/>
<rect x="14" y="27" width="34" height="22" rx="5" fill="#d8f3ff"/>
<rect x="2" y="65" width="128" height="10" rx="4" fill="#2a2257"/><path d="M126 65 L140 82 L118 82 Z" fill="#ffd23a" stroke="#e0a100" stroke-width="1.5" stroke-linejoin="round"/>
<rect x="-5" y="62" width="9" height="6" rx="2" fill="#4a4a5e"/>
${wheel(30, 80, 14, '#ffd23a')}${wheel(78, 84, 10, '#ffd23a')}${wheel(105, 84, 10, '#ffd23a')}
</svg>`;
  const WAGON = (c) => `<svg viewBox="0 0 100 95" aria-hidden="true">
<rect x="2" y="33" width="96" height="44" rx="9" fill="${c}"/><rect x="2" y="33" width="96" height="9" rx="4.5" fill="rgba(255,255,255,.4)"/><rect x="2" y="68" width="96" height="9" rx="4" fill="rgba(0,0,0,.16)"/>
<rect x="96" y="62" width="8" height="6" rx="2" fill="#4a4a5e"/><rect x="-4" y="62" width="8" height="6" rx="2" fill="#4a4a5e"/>
${wheel(25, 82, 11, '#e8ebf7')}${wheel(75, 82, 11, '#e8ebf7')}
</svg>`;
  const GHOST = `<svg viewBox="0 0 100 95" aria-hidden="true"><rect x="3.5" y="34.5" width="93" height="41" rx="9" fill="rgba(255,255,255,.45)" stroke="rgba(42,34,87,.38)" stroke-width="3" stroke-dasharray="7 5"/><circle cx="25" cy="82" r="10" fill="rgba(42,34,87,.14)"/><circle cx="75" cy="82" r="10" fill="rgba(42,34,87,.14)"/></svg>`;

  App.register({
    id: 'train',
    name: 'قطار الأرقام',
    emoji: '🚂',
    colors: ['#8fd0ff', '#3b8cff', '#1957bd'],
    bg: 'linear-gradient(180deg,#9fdcff 0%,#e2f7ff 42%,#d6f3c2 62%,#a6e08a 100%)',
    cat: 'numbers',
    start(g) {
      const LTR = App.lang === 'en';
      const L = App.Learn.start(g, { board: true });
      let N = 3, placed = 0, wrong = 0, busy = true, moving = false;
      let w = 100, h = 95, ew = 140, gw = 8, R = 0, span = 0;
      let slots = [], wagons = [], rows = 1, k1 = 3;

      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c1"></div><div class="cloud c3"></div>');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">رتّب العربات</span><span>🚂</span>');
      const area = el('div', 'tr-area');
      const rails = el('div');
      const train = el('div', 'tr-train');
      const engine = el('div', 'tr-eng', `${ENGINE}<div class="drv"><span>${pick(['🐻', '🐵', '🐼'])}</span></div>`);
      area.append(rails, train);
      g.root.append(area, q);

      const instr = () => g.say(`رتّب العربات من واحد إلى ${NUMS[N]}!`);

      // ---------- layout: one line of wagons, or two lines on narrow screens ----------
      function plan() {
        const W = area.clientWidth, H = area.clientHeight;
        const G = 0.08, EW = 1.4;
        const opts = [];
        for (const nr of N >= 4 ? [1, 2] : [1]) {
          let kk = N;
          if (nr === 2) {
            // balance the two lines, but let the engine's line carry more wagons when it costs little
            const U = (k) => Math.max(EW + G + k * (1 + G), (N - k) * (1 + G));
            let bu = 1e9;
            for (let k = 1; k < N; k++) bu = Math.min(bu, U(k));
            for (let k = N - 1; k >= 1; k--) if (U(k) <= bu * 1.15) { kk = k; break; }
          }
          const units = nr === 1 ? EW + G + N * (1 + G) : Math.max(EW + G + kk * (1 + G), (N - kk) * (1 + G));
          let ww = Math.min(W / (units + 0.1), 150);
          for (let it = 0; it < 40; it++) {
            const hh = ww * 0.95, rowH = hh + ww * 0.16;
            const trainH = nr * rowH + (nr - 1) * ww * 0.22;
            const per = Math.max(1, Math.floor(W / (ww * 1.2)));
            const looseH = Math.ceil(N / per) * hh * 1.25;
            if (trainH + ww * 0.3 + looseH <= H || ww < 40) break;
            ww *= 0.95;
          }
          opts.push({ nr, kk, ww });
        }
        const one = opts[0];
        const two = opts[1];
        // prefer a single straight train unless its wagons would be too small to grab
        return !two || one.ww >= Math.min(two.ww * 0.9, 76) ? one : two;
      }

      function scatter(W, top, H, n) {
        for (let attempt = 0; attempt < 12; attempt++) {
          const pts = [];
          let ok = true;
          for (let i = 0; i < n && ok; i++) {
            let found = false;
            for (let k = 0; k < 300; k++) {
              const x = rand(0, Math.max(0, W - w)), y = top + rand(0, Math.max(0, H - h));
              if (pts.every((p) => Math.abs(p.x - x) > w * 1.1 || Math.abs(p.y - y) > h * 1.08)) { pts.push({ x, y }); found = true; break; }
            }
            ok = found;
          }
          if (ok) return pts;
        }
        const f = App.fitGrid(n, W, H, 6, h / w);
        const pts = [];
        for (let i = 0; i < n; i++) pts.push({ x: ((i % f.cols) + 0.5) * (W / f.cols) - w / 2, y: top + (Math.floor(i / f.cols) + 0.5) * (H / f.rows) - h / 2 });
        return pts;
      }

      function layout() {
        const W = area.clientWidth, H = area.clientHeight;
        if (!W || !H) return;
        const P = plan();
        rows = P.nr; k1 = P.kk; w = P.ww;
        h = w * 0.95; ew = w * 1.4; gw = w * 0.08;
        const s = area.style;
        s.setProperty('--w', w + 'px'); s.setProperty('--h', h + 'px'); s.setProperty('--ew', ew + 'px');
        const rowH = h + w * 0.16;
        const rowY = [0, rowH + w * 0.22];
        const r1 = ew + k1 * (w + gw), r2 = (N - k1) * (w + gw);
        span = Math.max(r1, r2);
        R = (W + span) / 2;
        const at = (x, ww) => (LTR ? W - x - ww : x) + 'px';
        engine.style.left = at(R - ew, ew);
        engine.style.top = rowY[0] + 'px';
        slots.forEach((sl, i) => {
          const x = i < k1 ? R - ew - gw - w - i * (w + gw) : R - w - (i - k1) * (w + gw);
          sl.el.style.left = at(x, w);
          sl.el.style.top = (i < k1 ? rowY[0] : rowY[1]) + 'px';
        });
        rails.innerHTML = '';
        for (let r = 0; r < rows; r++) {
          const rl = el('div', 'tr-rail');
          rl.style.top = rowY[r] + h - w * 0.06 + 'px';
          rails.append(rl);
        }
        const looseTop = rowY[rows - 1] + rowH + w * 0.3;
        const loose = wagons.filter((o) => !o.done);
        const pts = scatter(W, looseTop, Math.max(h, H - looseTop), loose.length);
        loose.forEach((o, i) => { o.node.style.left = pts[i].x + 'px'; o.node.style.top = pts[i].y + 'px'; });
      }

      // ---------- sounds ----------
      function chuff(v) {
        Sound.noise({ dur: 0.12, vol: v, freq: 1700, q: 0.6 });
        Sound.noise({ dur: 0.09, vol: v * 0.9, freq: 320, type: 'lowpass' });
      }
      function whistle(long) {
        if (long && App.SFX.play('train', { vol: 0.8 })) return; // the real steam whistle when the train leaves
        const parts = long ? [[0, 0.32], [0.45, 0.75]] : [[0, 0.3]];
        parts.forEach(([dl, d]) => {
          [740, 932, 1109].forEach((f) => Sound.tone({ freq: f, dur: d, vol: 0.08, attack: 0.04, delay: dl, slide: f * 1.02 }));
          Sound.noise({ dur: d, vol: 0.05, freq: 2600, q: 3, delay: dl });
        });
      }
      function puff() {
        const r = engine.getBoundingClientRect();
        if (r.right < -40 || r.left > innerWidth + 40) return;
        FX.floatUp(r.left + r.width * (LTR ? 0.25 : 0.75), r.top + r.height * 0.02, ['☁️'], 1);
      }
      // chuffs whose spacing eases from `a` ms to `b` ms over `total` ms
      function chugs(a, b, total) {
        let t = 0, i = 0;
        while (t < total) {
          const at = t, k = t / total;
          g.timeout(() => { chuff(0.32 + 0.1 * (i++ % 2)); if (Math.random() < 0.7) puff(); }, at);
          t += a + (b - a) * k;
        }
      }

      // ---------- a round ----------
      function build() {
        N = L.step < SEQ.length ? SEQ[L.step] : pick([5, 7]);
        L.ask();
        placed = 0; wrong = 0;
        wagons.forEach((o) => o.node.remove());
        train.innerHTML = '';
        train.classList.remove('yay', 'go');
        train.append(engine);
        slots = [];
        for (let i = 0; i < N; i++) {
          const sl = el('div', 'tr-slot', `<div class="tr-ghost">${GHOST}<b>${arNum(i + 1)}</b></div>`);
          train.append(sl);
          slots.push({ el: sl, n: i + 1 });
        }
        const pax = shuffle(PAX);
        wagons = shuffle(slots.map((s) => s.n)).map((n, i) => {
          const c = COLORS[(n - 1) % COLORS.length];
          const node = el('div', 'tr-wag', `<div class="v"><span class="pax">${pax[i % pax.length]}</span>${WAGON(c)}<b class="num">${arNum(n)}</b></div>`);
          node.style.setProperty('--c', c);
          node.style.setProperty('--d', -i * 0.37 + 's');
          node.style.visibility = 'hidden';
          area.append(node);
          const o = { node, n, c, done: false };
          App.draggable(g, node, {
            onStart: () => { poke(); node.classList.remove('hint'); g.say(NUMS[n]); },
            onDrop: (pt, st) => drop(o, pt, st),
          });
          return o;
        });
        layout();
        g.progress(0, N);
      }

      function arrive(then) {
        moving = true;
        train.style.transition = 'none';
        train.style.transform = `translateX(${LTR ? R + 90 : -(R + 90)}px)`;
        void train.offsetWidth;
        train.classList.add('go');
        train.style.transition = 'transform 2.5s cubic-bezier(.2,.7,.3,1)';
        train.style.transform = 'translateX(0)';
        chugs(150, 420, 2300);
        g.timeout(() => {
          train.classList.remove('go');
          moving = false;
          whistle(false);
          Sound.noise({ dur: 0.6, vol: 0.12, freq: 4000, q: 0.5, sweep: 1500 });
          then();
        }, 2550);
      }

      function showWagons() {
        wagons.forEach((o, i) => {
          o.node.style.visibility = '';
          App.popIn(o.node.firstChild, i * 110);
        });
        g.timeout(() => { busy = false; instr(); }, 250);
      }

      function round() {
        busy = true;
        build();
        arrive(showWagons);
      }

      function drop(o, pt, st) {
        if (busy || moving) return false;
        const sl = slots[o.n - 1];
        const rad = Math.max(50, w * 0.75);
        const c = App.center(sl.el.getBoundingClientRect());
        if (App.dist(pt, c) < rad) {
          st.snapTo(c, 1);
          st.lock();
          o.done = true;
          o.node.classList.add('placed');
          o.node.classList.remove('hint');
          sl.el.classList.remove('hint');
          Sound.drop();
          g.timeout(() => Sound.note(SCALE[(o.n - 1) % SCALE.length], 0.3), 120);
          FX.burst(c.x, c.y, { colors: [o.c, '#ffffff', '#ffd23f'], count: 24 });
          placed++;
          g.progress(placed, N);
          g.say(`${NUMS[o.n]}!`);
          // hook the wagon onto the train so it travels with it
          g.timeout(() => {
            o.node.style.transition = 'none';
            o.node.style.transform = '';
            o.node.style.left = o.node.style.top = '0px';
            o.node.style.zIndex = '';
            sl.el.append(o.node);
            sl.el.classList.add('full');
          }, 420);
          if (placed === N) { busy = true; g.timeout(depart, 900); }
          return true;
        }
        const other = slots.find((s) => s.n !== o.n && !s.el.classList.contains('full') && App.dist(pt, App.center(s.el.getBoundingClientRect())) < rad);
        if (other) {
          wrong++;
          L.bad();
          Sound.oops();
          g.say(`هذا مكان رقم ${NUMS[other.n]}`);
          if (wrong >= 2) sl.el.classList.add('hint');
        }
        return false;
      }

      function depart() {
        moving = true;
        train.classList.add('yay');
        whistle(true);
        g.say('توت توت! هيا بنا!');
        const r = engine.getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 30 });
        g.timeout(() => {
          train.classList.add('go');
          const W = area.clientWidth;
          train.style.transition = 'transform 2.8s cubic-bezier(.55,0,.8,.45)';
          train.style.transform = `translateX(${(LTR ? -1 : 1) * (W - (R - span) + 120)}px)`;
          chugs(430, 120, 2700);
        }, 1100);
        g.timeout(() => {
          moving = false;
          const prize = L.board(wrong, 1, N);
          g.celebrate({ prize, emoji: '🚂', text: 'قطار رائع!', say: `${g.cheer()} قطار رائع!`, then: round });
        }, 1100 + 2800);
      }

      const poke = g.idle(9000, () => {
        if (busy || moving) return;
        const o = wagons.filter((x) => !x.done).sort((a, b) => a.n - b.n)[0];
        if (!o) return;
        o.node.classList.add('hint');
        App.handHint(g, o.node, slots[o.n - 1].el);
        g.say(`ضع العربة رقم ${NUMS[o.n]} في مكانها`);
      });

      q.addEventListener('click', () => { Sound.tap(); instr(); });
      g.onResize(() => { if (!moving) layout(); });
      round();
    },
  });
})();
