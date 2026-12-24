/* 22 — اجمع الفاكهة: put exactly the number on the sign into the basket (too many? one hops back out) */
(() => {
  const { el, pick, rand, randi, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-pick .pk-trunk{position:absolute;z-index:0;border-radius:2vmin 2vmin 1.2vmin 1.2vmin;background:linear-gradient(90deg,#7d4a2a,#b8743f 45%,#7d4a2a);pointer-events:none}
.g-pick .pk-trunk::after{content:"";position:absolute;left:-40%;right:-40%;bottom:-1vmin;height:2.4vmin;border-radius:50%;background:rgba(60,120,40,.35)}
.g-pick .pk-canopy{position:absolute;z-index:1}
.g-pick .pk-canopy i{position:absolute;border-radius:50%;background:radial-gradient(circle at 35% 30%,#9be98a 0,#55c24f 55%,#3aa241 100%);box-shadow:inset 0 -1.4vmin 2vmin rgba(0,70,0,.14)}
.g-pick .pk-fruit{position:absolute;left:0;top:0;width:var(--fs);height:var(--fs);z-index:2;touch-action:none;cursor:grab;display:grid;place-items:center}
.g-pick .pk-fruit .v{display:block;font-size:calc(var(--fs)*.88);line-height:1;filter:drop-shadow(0 .7vmin 0 rgba(42,34,87,.18));transform-origin:50% 8%;animation:pick-sway 2.6s ease-in-out infinite;animation-delay:var(--d)}
.g-pick .pk-fruit.in .v,.g-pick .pk-fruit.dragging .v{animation:none}
.g-pick .pk-fruit.hop{pointer-events:none}
.g-pick .pk-fruit.hint .v{animation:pulse .8s ease-in-out infinite}
.g-pick .pk-handle{position:absolute;z-index:1;box-sizing:border-box;border:calc(var(--bw)*.045) solid #b9773a;border-bottom:0;border-radius:50% 50% 0 0/100% 100% 0 0;pointer-events:none}
.g-pick .pk-back{position:absolute;z-index:1;border-radius:50%;background:radial-gradient(ellipse at 50% 70%,#5c3313,#8a5428 80%);pointer-events:none}
.g-pick .pk-front{position:absolute;z-index:4;border-radius:4% 4% 26% 26%/8% 8% 46% 46%;background:repeating-linear-gradient(90deg,rgba(90,45,10,.16) 0 calc(var(--bw)*.018),transparent 0 calc(var(--bw)*.075)),repeating-linear-gradient(0deg,#d99c57 0 calc(var(--bw)*.045),#c4823f 0 calc(var(--bw)*.09));box-shadow:inset 0 calc(var(--bw)*.035) 0 #ecbb7f,0 1.2vmin 0 rgba(42,34,87,.18);display:grid;place-items:center;transform-origin:50% 100%;cursor:pointer}
.g-pick .pk-front.squash{animation:pick-squash .32s ease}
.g-pick .pk-front.yay{animation:pick-yay .45s ease-in-out 3}
.g-pick .pk-count{width:calc(var(--bh)*.56);height:calc(var(--bh)*.56);margin-top:calc(var(--bh)*.08);border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--bh)*.42);line-height:1;padding-top:.1em;color:#2a2257;box-shadow:0 .6vmin 0 rgba(42,34,87,.25);transition:background .25s,color .25s,transform .25s cubic-bezier(.34,1.56,.64,1)}
.g-pick .pk-count.full{background:#ffd23f;transform:scale(1.15)}
.g-pick .pk-count.over{background:#ff6b81;color:#fff;transform:scale(1.15)}
.g-pick .pk-sign{position:absolute;z-index:2;display:flex;flex-direction:column;align-items:center;cursor:pointer}
.g-pick .pk-board{position:relative;width:100%;border-radius:2.2vmin;background:linear-gradient(#e9ad6a,#c9853f);box-shadow:inset 0 .6vmin 0 rgba(255,255,255,.3),0 1vmin 0 #8a5428,0 2vmin 3vmin rgba(42,34,87,.2);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:5% 4% 7%;gap:2%;transform-origin:50% 100%}
.g-pick .pk-board .n{font-weight:800;font-size:calc(var(--sw)*.4);line-height:1;color:#fff;text-shadow:0 .5vmin 0 #8a5428,0 0 .2em rgba(138,84,40,.5);padding-top:.08em}
.g-pick .pk-dots{display:flex;flex-wrap:wrap;justify-content:center;width:calc(var(--sw)*.66);gap:calc(var(--sw)*.02)}
.g-pick .pk-dots i{font-style:normal;font-size:calc(var(--sw)*.15);line-height:1.1;opacity:.35;filter:grayscale(.7);transition:opacity .25s,filter .25s,transform .3s cubic-bezier(.34,1.56,.64,1)}
.g-pick .pk-dots i.on{opacity:1;filter:none;transform:scale(1.18)}
.g-pick .pk-post{width:calc(var(--sw)*.11);flex:1;min-height:2vmin;margin-top:-1vmin;background:linear-gradient(90deg,#7d4a2a,#b8743f,#7d4a2a);border-radius:0 0 1vmin 1vmin}
.g-pick .pk-sign.glow .pk-board{animation:pick-yay .45s ease-in-out 3}
@keyframes pick-sway{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg)}}
@keyframes pick-squash{40%{transform:scale(1.07,.9)}75%{transform:scale(.97,1.04)}}
@keyframes pick-yay{0%,100%{transform:rotate(0) scale(1)}30%{transform:rotate(-5deg) scale(1.06)}70%{transform:rotate(5deg) scale(1.06)}}
`);

  const FRUITS = ['🍎', '🍊', '🍋', '🍑', '🍐', '🍏', '🥭'];
  const LEAVES = [[50, 46, 46], [24, 56, 30], [76, 56, 30], [34, 26, 28], [66, 26, 28], [50, 72, 30], [14, 38, 20], [86, 38, 20]];
  // where fruits sit in the basket: [fraction of basket width, layer]
  const SLOTS = [[0.2, 0], [0.4, 0], [0.6, 0], [0.8, 0], [0.3, 1], [0.5, 1], [0.7, 1], [0.4, 2], [0.6, 2], [0.5, 3]];
  const acc = (n) => (n === 1 ? 'واحداً' : n === 2 ? 'اثنين' : NUMS[n]);

  App.register({
    id: 'pick',
    name: 'اجمع الفاكهة',
    emoji: '🍓',
    colors: ['#ff8fa0', '#ff4d6d', '#c42245'],
    bg: 'radial-gradient(ellipse 120% 34% at 50% 100%,#a6e08a 0 70%,transparent 71%),linear-gradient(180deg,#a9e2ff 0%,#e6f8ff 60%,#d9f5c6 100%)',
    cat: 'numbers',
    start(g) {
      const SET = 3;
      const L = App.Learn.start(g, { set: 'count' });
      let done = 0, target = 2, fruit = '🍎', busy = true, settleT = null, askT = null;
      let fs = 80, bw = 200, bh = 100, bx = 0, by = 0;
      let canopyR = { x: 0, y: 0, w: 1, h: 1 };
      let items = [], inB = [];

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const trunk = el('div', 'pk-trunk');
      const canopy = el('div', 'pk-canopy');
      LEAVES.forEach(([x, y, r]) => {
        const i = el('i');
        i.style.cssText = `left:${x - r}%;top:${y - r}%;width:${r * 2}%;height:${r * 2}%`;
        canopy.append(i);
      });
      const handle = el('div', 'pk-handle');
      const back = el('div', 'pk-back');
      const front = el('div', 'pk-front', '<b class="pk-count">٠</b>');
      const counter = front.firstChild;
      const sign = el('div', 'pk-sign', '<div class="pk-board"><div class="n"></div><div class="pk-dots"></div></div><div class="pk-post"></div>');
      sign.setAttribute('role', 'button');
      g.root.append(trunk, canopy, handle, back, front, sign, q);

      const ask = (L.repeat = () => g.say(`ضع ${acc(target)} في السلة`));

      // ---------- layout ----------
      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const ins = App.insets();
        const m = Math.min(W, H);
        const side = Math.max(16, m * 0.03, ins.left, ins.right);
        const top = q.offsetTop + q.offsetHeight + m * 0.02;
        const bot = H - ins.bottom - m * 0.025;
        const aw = W - side * 2, ah = Math.max(100, bot - top);
        let tree, bask, sg;
        if (aw > ah * 1.15) {
          const tw = aw * 0.58;
          tree = { x: W - side - tw, y: top, w: tw, h: ah };
          const rw = aw - tw - aw * 0.03;
          sg = { x: side + rw * 0.18, y: top, w: rw * 0.64, h: ah * 0.4 };
          bask = { x: side, y: top + ah * 0.46, w: rw, h: ah * 0.54 };
        } else {
          tree = { x: side, y: top, w: aw, h: ah * 0.58 };
          sg = { x: side + aw * 0.66, y: top + ah * 0.62, w: aw * 0.34, h: ah * 0.38 };
          bask = { x: side, y: top + ah * 0.6, w: aw * 0.64, h: ah * 0.4 };
        }
        // tree
        const cw = Math.min(tree.w * 0.96, tree.h * 1.25), ch = Math.min(tree.h * 0.8, cw * 0.82);
        // keep fruit size in proportion when the screen rotates
        if (canopyR.w > 1 && items.length + inB.length) fs = Math.max(48, Math.min(128, fs * Math.sqrt((cw * ch) / (canopyR.w * canopyR.h))));
        canopyR = { x: tree.x + (tree.w - cw) / 2, y: tree.y, w: cw, h: ch };
        Object.assign(canopy.style, { left: canopyR.x + 'px', top: canopyR.y + 'px', width: cw + 'px', height: ch + 'px' });
        const tkw = cw * 0.13;
        Object.assign(trunk.style, { left: tree.x + tree.w / 2 - tkw / 2 + 'px', top: tree.y + ch * 0.6 + 'px', width: tkw + 'px', height: Math.max(20, tree.h - ch * 0.6) + 'px' });
        // basket (sits on the bottom of its box)
        bw = Math.min(bask.w * 0.92, (bask.h / 1.25) * 2);
        bh = bw * 0.5;
        bx = bask.x + (bask.w - bw) / 2;
        by = bask.y + bask.h - bh;
        g.root.style.setProperty('--bw', bw + 'px');
        g.root.style.setProperty('--bh', bh + 'px');
        Object.assign(front.style, { left: bx + 'px', top: by + 'px', width: bw + 'px', height: bh + 'px' });
        Object.assign(back.style, { left: bx + bw * 0.02 + 'px', top: by - bh * 0.14 + 'px', width: bw * 0.96 + 'px', height: bh * 0.3 + 'px' });
        Object.assign(handle.style, { left: bx + bw * 0.14 + 'px', top: by - bh * 0.72 + 'px', width: bw * 0.72 + 'px', height: bh * 0.8 + 'px' });
        // sign
        const sw = Math.min(sg.w, sg.h * 0.9);
        sign.style.setProperty('--sw', sw + 'px');
        Object.assign(sign.style, { left: sg.x + (sg.w - sw) / 2 + 'px', top: sg.y + 'px', width: sw + 'px', height: sg.h + 'px' });
        // fruits
        g.root.style.setProperty('--fs', fs + 'px');
        items.forEach(placeHome);
        inB.forEach((it) => { if (it.landed && it.st) it.st.snapTo(slotPt(it.slot), slotScale(), 0); });
      }

      function placeHome(it) {
        it.node.style.left = canopyR.x + it.u * canopyR.w - fs / 2 + 'px';
        it.node.style.top = canopyR.y + it.v * canopyR.h - fs / 2 + 'px';
      }

      // spots on the canopy, kept as fractions so they survive rotation
      function spots(n) {
        const A = Math.PI * (canopyR.w * 0.42) * (canopyR.h * 0.38);
        fs = Math.max(56, Math.min(128, Math.sqrt(A / (n * 1.5)), canopyR.w * 0.24));
        for (let attempt = 0; attempt < 14; attempt++) {
          const pts = [];
          for (let i = 0; i < n; i++) {
            let ok = false;
            for (let k = 0; k < 400 && !ok; k++) {
              const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random());
              const x = canopyR.w * (0.5 + Math.cos(a) * r * 0.42), y = canopyR.h * (0.47 + Math.sin(a) * r * 0.38);
              if (pts.every((p) => Math.hypot(p.x - x, p.y - y) > fs * 1.06)) { pts.push({ x, y }); ok = true; }
            }
            if (!ok) break;
          }
          if (pts.length === n) return pts.map((p) => ({ u: p.x / canopyR.w, v: p.y / canopyR.h }));
          fs *= 0.92;
        }
        return Array.from({ length: n }, (_, i) => ({ u: 0.2 + 0.6 * ((i % 3) / 2), v: 0.25 + 0.25 * Math.floor(i / 3) }));
      }

      const slotScale = () => (bw * 0.26) / fs;
      function slotPt(i) {
        const rr = g.root.getBoundingClientRect();
        const [u, layer] = SLOTS[Math.min(i, SLOTS.length - 1)];
        return { x: rr.left + bx + bw * u, y: rr.top + by - bh * 0.02 - layer * bw * 0.1 };
      }

      // ---------- fruits ----------
      function makeFruit(u, v, i) {
        const node = el('div', 'pk-fruit', `<span class="v">${fruit}</span>`);
        node.style.setProperty('--d', -rand(0, 2.6) + 's');
        g.root.insertBefore(node, handle);
        const it = { node, u, v, start: null, st: null, landed: false, slot: 0 };
        placeHome(it);
        App.draggable(g, node, {
          lift: 1.15,
          onStart: () => {
            poke();
            node.classList.remove('hint');
            it.start = App.center(node.getBoundingClientRect());
          },
          onDrop: (pt, st) => drop(it, pt, st),
        });
        items.push(it);
        return it;
      }

      function drop(it, pt, st) {
        if (busy) return false;
        const tap = it.start && App.dist(pt, it.start) < 16;
        const rr = g.root.getBoundingClientRect();
        const x = pt.x - rr.left, y = pt.y - rr.top, pad = bw * 0.18;
        const inBasket = x > bx - pad && x < bx + bw + pad && y > by - bh * 1.1 && y < by + bh + pad;
        if (!tap && !inBasket) return false;
        it.slot = inB.length;
        st.snapTo(slotPt(it.slot), slotScale(), 520);
        st.lock();
        it.st = st;
        it.node.classList.add('in');
        items = items.filter((o) => o !== it);
        inB.push(it);
        if (settleT) { g.clear(settleT); settleT = null; }
        Sound.tone({ freq: 700, slide: 1100, dur: 0.18, type: 'triangle', vol: 0.12 });
        g.timeout(() => land(it), 520);
        return true;
      }

      function land(it) {
        if (!inB.includes(it)) return;
        it.landed = true;
        it.node.style.zIndex = '3';
        const k = inB.indexOf(it) + 1;
        App.anim(front, 'squash', 330);
        Sound.drop();
        if (k > target) {
          counter.textContent = arNum(k);
          counter.className = 'pk-count over';
          g.timeout(() => hopOut(it), 350);
          return;
        }
        counter.textContent = arNum(k);
        counter.className = 'pk-count' + (k === target ? ' full' : '');
        const dot = sign.querySelectorAll('.pk-dots i')[k - 1];
        if (dot) dot.classList.add('on');
        Sound.note([523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77][(k - 1) % 7], 0.26);
        g.say(NUMS[k], { rate: 0.95 });
        const p = slotPt(it.slot);
        FX.burst(p.x, p.y, { count: 10, speed: 260, g: 400, life: [0.5, 0.8] });
        if (k === target) settle();
      }

      function settle() {
        if (settleT) g.clear(settleT);
        settleT = g.timeout(() => { settleT = null; success(); }, 1400);
      }

      // one too many: the newest fruit bounces back up onto the tree
      function hopOut(it) {
        inB = inB.filter((o) => o !== it);
        if (settleT) { g.clear(settleT); settleT = null; }
        const from = App.center(it.node.getBoundingClientRect());
        it.node.remove();
        const fresh = makeFruit(it.u, it.v);
        fresh.node.classList.add('hop');
        const to = App.center(fresh.node.getBoundingClientRect());
        const dx = from.x - to.x, dy = from.y - to.y, k = slotScale();
        Sound.tone({ freq: 260, slide: 820, dur: 0.3, type: 'sine', vol: 0.3 });
        if (!L.tries) L.bad(); // one too many: this basket earns no dot any more
        g.say(`كثير! نحتاج ${acc(target)} فقط`);
        try {
          const a = fresh.node.animate(
            [
              { transform: `translate(${dx}px,${dy}px) scale(${k})` },
              { transform: `translate(${dx * 0.5}px,${dy * 0.5 - Math.max(120, Math.abs(dy) * 0.5)}px) scale(1.15) rotate(200deg)`, offset: 0.5 },
              { transform: 'translate(0,0) scale(1) rotate(360deg)' },
            ],
            { duration: 850, easing: 'ease-in-out' }
          );
          a.onfinish = () => fresh.node.classList.remove('hop');
        } catch (e) {
          fresh.node.classList.remove('hop');
        }
        g.timeout(() => {
          const n = inB.filter((o) => o.landed).length;
          counter.textContent = arNum(n);
          counter.className = 'pk-count' + (n === target ? ' full' : '');
          if (n === target && inB.length === target) settle();
        }, 500);
      }

      function success() {
        if (busy || inB.length !== target || inB.some((o) => !o.landed)) return;
        busy = true;
        if (L.good()) done++;
        front.classList.remove('yay'); void front.offsetWidth; front.classList.add('yay');
        sign.classList.add('glow');
        Sound.good();
        const c = App.center(front.getBoundingClientRect());
        FX.burst(c.x, c.y - bh * 0.4, { count: 34 });
        FX.floatUp(c.x, c.y - bh * 0.5, ['💖', '⭐', fruit], 4);
        g.say(`${NUMS[target]}! ${g.cheer()}`);
        g.progress(done, SET);
        if (done >= SET) {
          g.timeout(() => g.celebrate({ emoji: fruit, then: () => { done = 0; g.progress(0, SET); next(); } }), 1600);
        } else {
          g.timeout(next, 2400);
        }
      }

      function next() {
        busy = true;
        if (settleT) { g.clear(settleT); settleT = null; }
        items.concat(inB).forEach((o) => o.node.remove());
        items = []; inB = [];
        front.classList.remove('yay');
        sign.classList.remove('glow');
        const s = L.step, lo = s < 3 ? 1 : s < 6 ? 2 : 3, hi = s < 3 ? 3 : s < 6 ? 4 : 6;
        target = L.next(Array.from({ length: hi - lo + 1 }, (_, i) => lo + i));
        fruit = pick(FRUITS.filter((f) => f !== fruit));
        const total = Math.min(9, Math.max(4, target + randi(2, 3)));
        layout();
        const pts = spots(total);
        g.root.style.setProperty('--fs', fs + 'px');
        pts.forEach((p, i) => {
          const it = makeFruit(p.u, p.v);
          App.popIn(it.node.firstChild, 200 + i * 80);
        });
        counter.textContent = arNum(0);
        counter.className = 'pk-count';
        sign.querySelector('.n').textContent = arNum(target);
        const dots = sign.querySelector('.pk-dots');
        dots.innerHTML = '';
        for (let i = 0; i < target; i++) dots.append(el('i', '', fruit));
        App.popIn(sign.firstChild, 100);
        q.querySelector('.t').textContent = `ضع ${arNum(target)} في السلة`;
        g.timeout(() => { busy = false; ask(); }, 500);
      }

      // a shake of the leaves when the tree itself is tapped
      canopy.addEventListener('pointerdown', (e) => {
        if (!g.alive) return;
        e.preventDefault();
        poke();
        Sound.noise({ dur: 0.25, vol: 0.18, freq: 2400, q: 0.8 });
        FX.burst(e.clientX, e.clientY, { emojis: ['🍃'], count: 4, speed: 260, g: 500, size: [8, 12] });
      });
      sign.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        Sound.tap();
        App.anim(sign.firstChild, 'shake', 500);
        poke();
        ask();
      });
      front.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        poke();
        const n = inB.filter((o) => o.landed).length;
        g.say(n ? `في السلة ${NUMS[Math.min(10, n)]}` : 'السلة فارغة');
        App.anim(front, 'squash', 330);
      });

      const poke = g.idle(8000, () => {
        if (busy) return;
        ask();
        const it = items[0];
        const have = inB.length;
        if (it && have < target) { it.node.classList.add('hint'); App.handHint(g, it.node, front); }
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.onResize(layout);
      g.progress(0, SET);
      next();
    },
  });
})();
