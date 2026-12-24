/* 50 — وصّل الخطوط: drag a rainbow line from each picture to the thing that goes with it */
(() => {
  const { el, shuffle, Sound, FX } = App;

  App.style(`
.g-connect .cn-area{position:absolute;top:calc(var(--top) + clamp(58px,11.5vmin,100px));bottom:var(--bot);left:var(--side);right:var(--side)}
.g-connect .cn-svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.g-connect .cn-it{position:absolute;z-index:1;width:var(--sz);height:var(--sz);border-radius:50%;background:radial-gradient(circle at 38% 30%,#ffffff 0 52%,#efe9ff 100%);box-shadow:0 calc(var(--sz)*.06) 0 #d4c9f2,0 calc(var(--sz)*.1) calc(var(--sz)*.16) rgba(42,34,87,.18);display:grid;place-items:center;font-size:calc(var(--sz)*.58);line-height:1;touch-action:none;cursor:grab;transition:transform .2s cubic-bezier(.34,1.56,.64,1),box-shadow .2s}
.g-connect .cn-it.L{background:radial-gradient(circle at 38% 30%,#ffffff 0 52%,#fff1d1 100%);box-shadow:0 calc(var(--sz)*.06) 0 #f1d9a4,0 calc(var(--sz)*.1) calc(var(--sz)*.16) rgba(42,34,87,.18)}
.g-connect .cn-it .v{display:block}
.g-connect .cn-it.active{transform:scale(1.08);box-shadow:0 0 0 calc(var(--sz)*.06) #fff,0 0 calc(var(--sz)*.3) calc(var(--sz)*.08) #ffd23f}
.g-connect .cn-it.over{transform:scale(1.16);box-shadow:0 0 0 calc(var(--sz)*.06) #ffd23f,0 0 calc(var(--sz)*.3) calc(var(--sz)*.08) #fff}
.g-connect .cn-it.done{cursor:default;box-shadow:0 0 0 calc(var(--sz)*.05) #ffd23f,0 calc(var(--sz)*.06) 0 calc(var(--sz)*.05) #e0a800,0 calc(var(--sz)*.1) calc(var(--sz)*.16) rgba(42,34,87,.2)}
.g-connect .cn-it.done .v{animation:connect-yay .8s ease-in-out 2}
.g-connect .cn-it.hint .v{animation:pulse .8s ease-in-out infinite}
.g-connect .cn-it.wig .v{animation:connect-wig .5s ease-in-out}
@keyframes connect-yay{0%,100%{transform:none}30%{transform:translateY(-16%) scale(1.2) rotate(-10deg)}60%{transform:scale(1.05) rotate(8deg)}}
@keyframes connect-wig{20%{transform:rotate(-14deg) scale(1.1)}50%{transform:rotate(12deg) scale(1.1)}80%{transform:rotate(-6deg)}}
`);

  const PAIRS = [
    { a: '🐶', an: 'كلب', b: '🦴', bn: 'عظمة', say: 'الكلب والعظمة!' },
    { a: '🐝', an: 'نحلة', b: '🌻', bn: 'زهرة', say: 'النحلة والزهرة!' },
    { a: '🔑', an: 'مفتاح', b: '🔒', bn: 'قفل', say: 'المفتاح والقفل!' },
    { a: '🐔', an: 'دجاجة', b: '🥚', bn: 'بيضة', say: 'الدجاجة والبيضة!' },
    { a: '☂️', an: 'مظلة', b: '🌧️', bn: 'مطر', say: 'المظلة والمطر!' },
    { a: '🪥', an: 'فرشاة الأسنان', b: '🦷', bn: 'سن', say: 'الفرشاة والأسنان!' },
    { a: '🧦', an: 'جورب', b: '🧦', bn: 'جورب', say: 'جورب وجورب! زوج جوارب!' },
    { a: '⚽', an: 'كرة', b: '🥅', bn: 'مرمى', say: 'الكرة والمرمى!' },
    { a: '🐒', an: 'قرد', b: '🍌', bn: 'موز', say: 'القرد والموز!' },
  ];
  const RAINBOW = ['#ff4d6d', '#ff9f43', '#ffd23f', '#3ddc84', '#4dabff', '#b06bff'];
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };

  App.register({
    id: 'connect',
    name: 'وصّل الخطوط',
    emoji: '🔗',
    colors: ['#8ee6c9', '#2fc49a', '#1d8a6b'],
    bg: 'radial-gradient(rgba(255,255,255,.75) 1.5px,rgba(255,255,255,0) 2px) 0 0/28px 28px,linear-gradient(160deg,#e3fff5 0%,#d6ecff 55%,#f1e3ff 100%)',
    cat: 'music',
    start(g) {
      const M = App.Learn.start(g, { board: true });
      let told = false, n = 2, doneN = 0, wrong = 0, busy = false, gid = 0, recent = [];
      let items = [], doneLines = [], drag = null, sz = 100, lw = 10;

      const poke = g.idle(9000, () => {
        if (busy || drag) return;
        g.say('وصّل كل صورة بصاحبتها!');
        showHint();
      });

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span>🌈</span><span class="t">وصّل كل صورة بصاحبتها</span>');
      const area = el('div', 'cn-area');
      const svg = svgEl('svg', { class: 'cn-svg' });
      const defs = svgEl('defs', {});
      svg.append(defs);
      area.append(svg);
      g.root.append(area, q);

      // ----- rainbow lines -----
      function mkLine() {
        const id = 'cn-gr-' + ++gid;
        const grad = svgEl('linearGradient', { id, gradientUnits: 'userSpaceOnUse' });
        RAINBOW.forEach((c, i) => grad.append(svgEl('stop', { offset: (i / (RAINBOW.length - 1)).toFixed(3), 'stop-color': c })));
        defs.append(grad);
        const grp = svgEl('g', {});
        const under = svgEl('line', { stroke: '#ffffff', 'stroke-linecap': 'round', opacity: '0.95' });
        const main = svgEl('line', { stroke: `url(#${id})`, 'stroke-linecap': 'round' });
        const tip = svgEl('circle', { fill: '#ffffff', stroke: `url(#${id})` });
        grp.append(under, main, tip);
        svg.append(grp);
        const L = {
          x1: 0, y1: 0, x2: 0, y2: 0,
          set(x1, y1, x2, y2) {
            Object.assign(L, { x1, y1, x2, y2 });
            const w = lw;
            for (const ln of [under, main]) {
              ln.setAttribute('x1', x1); ln.setAttribute('y1', y1); ln.setAttribute('x2', x2); ln.setAttribute('y2', y2);
            }
            under.setAttribute('stroke-width', w + Math.max(5, w * 0.6));
            main.setAttribute('stroke-width', w);
            grad.setAttribute('x1', x1); grad.setAttribute('y1', y1);
            grad.setAttribute('x2', x2 === x1 && y2 === y1 ? x1 + 1 : x2); grad.setAttribute('y2', y2);
            tip.setAttribute('cx', x2); tip.setAttribute('cy', y2);
            tip.setAttribute('r', w * 0.85); tip.setAttribute('stroke-width', w * 0.45);
          },
          hideTip() { tip.remove(); },
          remove() { grp.remove(); grad.remove(); },
        };
        return L;
      }

      function snapBack(L, from) {
        const sx = L.x2, sy = L.y2, t0 = performance.now(), dur = 260;
        const step = (t) => {
          if (!g.alive) return;
          const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
          L.set(from.cx, from.cy, sx + (from.cx - sx) * e, sy + (from.cy - sy) * e);
          if (k < 1) requestAnimationFrame(step);
          else L.remove();
        };
        requestAnimationFrame(step);
      }

      // ----- layout -----
      function layout() {
        const W = area.clientWidth, H = area.clientHeight;
        if (!W || !H) return;
        // two columns (left → right); on very short wide screens (phone landscape) use two rows instead
        const rows = (H / n) * 0.74 < 72 && W > H * 1.3;
        if (!rows) {
          sz = Math.max(64, Math.min((H / n) * 0.74, W * 0.3, 170));
          const half = Math.max(sz * 0.6, Math.min(W * 0.34, 380, W / 2 - sz / 2 - 4));
          items.forEach((it) => {
            it.cx = it.side === 'L' ? W / 2 - half : W / 2 + half;
            it.cy = (H * (it.k + 0.5)) / n;
          });
        } else {
          sz = Math.max(60, Math.min((W / n) * 0.7, H * 0.36, 150));
          const half = Math.max(sz * 0.6, Math.min(H * 0.3, H / 2 - sz / 2 - 4));
          items.forEach((it) => {
            it.cx = (W * (it.k + 0.5)) / n;
            it.cy = it.side === 'L' ? H / 2 - half : H / 2 + half;
          });
        }
        lw = Math.max(8, sz * 0.11);
        area.style.setProperty('--sz', sz + 'px');
        items.forEach((it) => {
          it.node.style.left = it.cx - sz / 2 + 'px';
          it.node.style.top = it.cy - sz / 2 + 'px';
        });
        doneLines.forEach((d) => d.L.set(d.a.cx, d.a.cy, d.b.cx, d.b.cy));
      }
      g.onResize(layout);

      const local = (e) => {
        const r = area.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      const toView = (it) => {
        const r = area.getBoundingClientRect();
        return { x: r.left + it.cx, y: r.top + it.cy };
      };

      // ----- rounds -----
      function round() {
        busy = false; doneN = 0; wrong = 0; drag = null;
        M.ask();
        n = M.step < 2 ? 2 : M.step < 4 ? 3 : 4;
        items.forEach((it) => it.node.remove());
        doneLines.forEach((d) => d.L.remove());
        items = []; doneLines = [];
        const pool = shuffle(PAIRS.filter((p) => !recent.includes(p))).slice(0, n);
        recent = pool;
        const left = shuffle(pool);
        let right;
        do { right = shuffle(pool); } while (right.every((p, i) => p === left[i]));
        left.forEach((p, k) => addItem(p, 'L', k));
        right.forEach((p, k) => addItem(p, 'R', k));
        layout();
        items.forEach((it, i) => App.popIn(it.node, 120 + (it.side === 'L' ? 0 : 200) + it.k * 110));
        g.progress(0, n);
        g.timeout(() => g.say('وصّل كل صورة بصاحبتها!'), 350);
        if (!told) g.timeout(() => { if (!doneN && !drag) showHint(); }, 3000);
        told = true;
      }

      function addItem(pair, side, k) {
        const e = side === 'L' ? pair.a : pair.b;
        const node = el('div', 'cn-it ' + side, `<span class="v">${e}</span>`);
        const it = { pair, side, k, node, cx: 0, cy: 0, done: false, name: side === 'L' ? pair.an : pair.bn };
        area.append(node);
        items.push(it);
        node.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          if (!g.alive || busy || it.done || drag) return;
          try { node.setPointerCapture(ev.pointerId); } catch (_) {}
          poke();
          clearHints();
          const L = mkLine();
          const p = local(ev);
          drag = { id: ev.pointerId, from: it, L, over: null, moved: 0, sx: p.x, sy: p.y, spark: 0 };
          L.set(it.cx, it.cy, p.x, p.y);
          node.classList.add('active');
          Sound.pick();
          g.say(it.name);
        });
        node.addEventListener('pointermove', (ev) => {
          if (!drag || drag.from !== it || ev.pointerId !== drag.id) return;
          const p = local(ev);
          drag.moved = Math.max(drag.moved, Math.hypot(p.x - drag.sx, p.y - drag.sy));
          drag.L.set(it.cx, it.cy, p.x, p.y);
          const cand = candidateAt(p, it);
          if (cand !== drag.over) {
            if (drag.over) drag.over.node.classList.remove('over');
            drag.over = cand;
            if (cand) { cand.node.classList.add('over'); Sound.blip(880, 0.06); }
          }
          const now = performance.now();
          if (now - drag.spark > 70) { drag.spark = now; FX.sparkle(ev.clientX, ev.clientY); }
          poke();
        });
        const end = (ev) => {
          if (!drag || drag.from !== it || ev.pointerId !== drag.id) return;
          const d = drag;
          drag = null;
          it.node.classList.remove('active');
          if (d.over) d.over.node.classList.remove('over');
          const cand = d.over || candidateAt(local(ev), it);
          if (!cand) {
            if (d.moved < 14) {
              d.L.remove();
              App.anim(it.node, 'wig', 520);
            } else {
              Sound.drop();
              snapBack(d.L, it);
            }
            return;
          }
          if (cand.pair === it.pair) connect(it, cand, d.L);
          else miss(it, cand, d.L);
        };
        node.addEventListener('pointerup', end);
        node.addEventListener('pointercancel', end);
      }

      function candidateAt(p, from) {
        let best = null, bd = sz * 0.85;
        items.forEach((o) => {
          if (o.side === from.side || o.done) return;
          const d = Math.hypot(o.cx - p.x, o.cy - p.y);
          if (d < bd) { bd = d; best = o; }
        });
        return best;
      }

      function connect(a, b, L) {
        L.set(a.cx, a.cy, b.cx, b.cy);
        L.hideTip();
        a.done = b.done = true;
        a.node.classList.add('done');
        b.node.classList.add('done');
        doneLines.push({ L, a, b });
        doneN++;
        Sound.drop();
        g.timeout(() => Sound.good(), 120);
        const pa = toView(a), pb = toView(b);
        FX.burst(pa.x, pa.y, { count: 22 });
        FX.burst(pb.x, pb.y, { count: 22 });
        FX.floatUp((pa.x + pb.x) / 2, (pa.y + pb.y) / 2, ['💖', '✨', '🌈'], 3);
        g.say(a.pair.say);
        g.progress(doneN, n);
        if (doneN >= n) {
          busy = true;
          const prize = M.board(wrong, 1, Math.max(2, n));
          g.timeout(() => g.celebrate({ prize, emoji: '🌈', then: round }), 1500);
        }
      }

      function miss(from, cand, L) {
        wrong++;
        M.bad();
        Sound.oops();
        App.anim(cand.node, 'shake', 520);
        snapBack(L, from);
        g.say(`${cand.name}؟ حاول مرة ثانية!`);
        if (wrong >= 2) {
          const partner = items.find((o) => o.pair === from.pair && o !== from);
          if (partner) {
            from.node.classList.add('hint');
            partner.node.classList.add('hint');
            g.timeout(() => App.handHint(g, from.node, partner.node), 900);
          }
        }
      }

      function clearHints() { items.forEach((o) => o.node.classList.remove('hint')); }
      function showHint() {
        const a = items.find((o) => o.side === 'L' && !o.done);
        if (!a) return;
        const b = items.find((o) => o.pair === a.pair && o !== a);
        a.node.classList.add('hint');
        b.node.classList.add('hint');
        App.handHint(g, a.node, b.node);
      }

      q.addEventListener('click', () => { Sound.tap(); poke(); g.say('وصّل كل صورة بصاحبتها!'); });

      round();
    },
  });
})();
