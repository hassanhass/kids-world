/* 69 — التقط الفواكه: fruit wobbles on the tree tops and falls — catch it in the basket on your head, or grab it
   with your hands and it jumps into your basket! Each fruit says its name. A golden star brings a rain of fruit.
   Every child in front of the camera gets their own basket in their own colour, and the baskets fill together
   towards a full harvest. Nothing is ever lost: a missed fruit just rolls away. Without a camera: drag the basket
   at the bottom and touch the fruit. */
(() => {
  const { el, rand, pick, Sound, FX, arNum } = App;
  const FRUITS = [
    { e: '🍎', n: 'تفاحة!' }, { e: '🍌', n: 'موزة!' }, { e: '🍇', n: 'عنب!' }, { e: '🍓', n: 'فراولة!' },
    { e: '🍊', n: 'برتقالة!' }, { e: '🍉', n: 'بطيخة!' }, { e: '🍐', n: 'كمثرى!' }, { e: '🍒', n: 'كرز!' },
    { e: '🥭', n: 'مانجو!' }, { e: '🍍', n: 'أناناس!' }, { e: '🍑', n: 'خوخة!' }, { e: '🥝', n: 'كيوي!' },
  ];
  const GOAL = 12;
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

  App.register({
    id: 'camfruit',
    name: 'التقط الفواكه',
    emoji: '🧺',
    colors: ['#ffe1e1', '#ff8a8a', '#d94848'],
    bg: 'linear-gradient(180deg,#8fd16a,#2f9e44)',
    cat: 'camera',
    rank: 0.8,
    start(g) {
      let fruits = [], round = 1, total = 0, spawnT = 1.5, rainT = 0, goldT = 20, lastName = -9, lastCatch = 0, combo = 0;
      let busy = false, said = {}, clock = 0, started = false;
      const baskets = new Map(); // pid -> basket
      const ask = el('button', 'mo-ask', '<span class="ic">🧺</span><span class="t">التقط الفواكه!</span>');
      g.root.append(ask);
      const askText = () => (cam.mode === 'touch' ? 'المس الفواكه لتلتقطها!' : 'التقط الفواكه بالسلة أو بيديك!');
      ask.addEventListener('click', () => { Sound.tap(); g.say(askText()); });
      const at = (x, y) => { const r = cam.wrap.getBoundingClientRect(); return [r.left + x, r.top + y]; };

      // a basket on each child's head (or, without a camera, one at the bottom that follows the finger)
      function sync(S, dt) {
        if (S.mode === 'touch') {
          let b = baskets.get('touch');
          const w = Math.max(90, Math.min(220, S.H * 0.2));
          if (!b) { b = { pid: 'touch', color: '#ff4fa0', x: S.W / 2, y: S.H * 0.84, w, n: 0, items: [], bump: 0, seen: clock }; baskets.set('touch', b); }
          b.w = w; b.y = S.H - w * 0.62; b.seen = clock;
          if (S.touches.length) b.x += (S.touches[0].x - b.x) * Math.min(1, dt * 14);
          return;
        }
        S.people.forEach((P) => {
          if (!P.ok || !P.sh) return;
          const sw = P.scale || 120, w = Math.max(80, Math.min(220, sw * 1.1));
          const tx = P.head ? P.head.x : P.sh.mid.x;
          const ty = Math.max(S.H * 0.03 + w * 0.32, (P.head ? P.head.y - P.head.r * 1.2 : P.sh.mid.y - sw * 1.2) - w * 0.3);
          let b = baskets.get(P.pid);
          if (!b) { b = { pid: P.pid, color: P.color, x: tx, y: ty, w, n: 0, items: [], bump: 0 }; baskets.set(P.pid, b); }
          b.x += (tx - b.x) * Math.min(1, dt * 12);
          b.y += (ty - b.y) * Math.min(1, dt * 12);
          b.w = w; b.seen = clock; b.color = P.color;
        });
        baskets.forEach((b, pid) => { if (clock - b.seen > 2) baskets.delete(pid); });
      }

      function spawn(S, gold) {
        const B = [...baskets.values()];
        const sz = Math.max(48, Math.min(120, S.H * 0.1));
        let x = rand(S.W * 0.1, S.W * 0.9);
        if (B.length && Math.random() < 0.8) {
          const b = pick(B), spread = clock - lastCatch > 10 ? 0.6 : 1.4;
          x = b.x + rand(-spread, spread) * b.w;
        }
        x = Math.max(S.W * 0.07, Math.min(S.W * 0.93, x));
        // without a camera the basket waits at the bottom: the fruit falls a little faster to reach it
        const slow = (clock - lastCatch > 10 ? 0.75 : 1) * (S.mode === 'touch' ? 1.4 : 1);
        const f = gold ? { e: '🌟', n: '' } : pick(FRUITS);
        fruits.push({ f, gold, x, y: S.H * 0.07, size: gold ? sz * 1.25 : sz, vy: S.H * (0.15 + 0.025 * Math.min(round, 6)) * slow * rand(0.9, 1.15), hang: rainT > 0 ? 0.1 : 0.7, rot: 0, vr: rand(-1.5, 1.5), grab: null, gone: 0 });
      }

      function caught(fr, b, S) {
        fr.dead = true;
        lastCatch = clock;
        const [sx, sy] = at(b.x, b.y);
        if (fr.gold) {
          rainT = 4.5;
          g.say('مطر الفواكه!');
          Sound.win();
          FX.confetti(40);
          FX.burst(sx, sy, { count: 40, colors: ['#ffd23f', '#fff3b0', '#ffffff'], speed: 520 });
          return;
        }
        combo++;
        b.n++; total++; b.bump = 1;
        b.items.push(fr.f.e);
        if (b.items.length > 4) b.items.shift();
        Sound.tone({ freq: 480 + (combo % 8) * 60, slide: 900 + (combo % 8) * 60, dur: 0.15, vol: 0.2, type: 'triangle' });
        FX.burst(sx, sy, { count: 14, colors: ['#ffffff', '#ffe066', b.color], speed: 340 });
        if (clock - lastName > 1.1) { lastName = clock; g.say(fr.f.n); }
        else if (combo % 6 === 0) g.say(g.cheer());
        g.progress(Math.min(total, GOAL), GOAL);
        if (total >= GOAL && !busy) roundDone();
      }
      function roundDone() {
        busy = true;
        fruits.forEach((fr) => { if (!fr.grab) fr.gone = 0.01; });
        g.timeout(() => g.celebrate({
          emoji: '🧺', text: 'سلة مليئة!', say: 'سلة مليئة بالفواكه!', confetti: true,
          then: () => {
            round++; total = 0; busy = false; spawnT = 1.2; combo = 0;
            baskets.forEach((b) => { b.n = 0; b.items = []; });
            g.progress(0, GOAL);
            g.say('هيا نقطف المزيد!');
          },
        }), 600);
      }

      function drawCanopy(S, ctx, now) {
        const r = S.H * 0.11, n = Math.ceil(S.W / (r * 1.5)) + 1;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) * (S.W / n), y = -r * 0.3 + (i % 2) * r * 0.28 + Math.sin(now / 900 + i) * 3;
          ctx.fillStyle = i % 2 ? 'rgba(46,160,67,.95)' : 'rgba(86,196,96,.95)';
          ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
        }
      }
      function drawBasket(S, ctx, b) {
        b.bump = Math.max(0, b.bump - 0.06);
        const w = b.w * (1 + 0.14 * Math.sin(b.bump * Math.PI)), x = b.x, y = b.y;
        ctx.fillStyle = rgba(b.color, 0.55);
        ctx.beginPath(); ctx.ellipse(x, y + w * 0.32, w * 0.46, w * 0.09, 0, 0, 7); ctx.fill();
        const s = w * 0.3;
        b.items.forEach((e, i) => {
          const ix = x + (i - (b.items.length - 1) / 2) * s * 0.62;
          ctx.drawImage(FX.emojiImg(e), ix - s / 2, y - w * 0.12 - s / 2 + (i % 2) * s * 0.14, s, s);
        });
        ctx.drawImage(FX.emojiImg('🧺'), x - w / 2, y - w / 2, w, w);
        if (b.n) {
          const fs = Math.round(Math.max(18, w * 0.2)), txt = arNum(b.n);
          ctx.font = `800 ${fs}px "Baloo Bhaijaan 2", sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const bx = x + w * 0.5, by = y + w * 0.1, rr = Math.max(fs * 0.75, ctx.measureText(txt).width * 0.7);
          ctx.fillStyle = b.color; ctx.beginPath(); ctx.arc(bx, by, rr, 0, 7); ctx.fill();
          ctx.fillStyle = '#ffffff'; ctx.fillText(txt, bx, by + 1);
        }
      }

      const cam = App.Motion.start(g, {
        needPose: true,
        onReady(mode) {
          started = true;
          g.progress(0, GOAL);
          ask.querySelector('.t').textContent = askText();
          g.say('التقط الفواكه!' + ' ' + askText());
        },
        onFrame(dt, S, ctx, now) {
          if (!started) return;
          clock += dt;
          sync(S, dt);
          const B = [...baskets.values()];
          drawCanopy(S, ctx, now);
          if (!busy && B.length) {
            if (!lastCatch) lastCatch = clock;
            spawnT -= dt; goldT -= dt; rainT = Math.max(0, rainT - dt);
            if (spawnT <= 0) {
              spawn(S, false);
              spawnT = rainT > 0 ? 0.2 : Math.max(0.55, rand(1.0, 1.5) - 0.08 * round);
            }
            if (goldT <= 0) { goldT = rand(20, 28); spawn(S, true); }
            if (clock - lastCatch > 10 && !said.help && S.mode !== 'touch') { said.help = 1; g.say('المس الفاكهة بيدك!'); }
          }
          fruits.forEach((fr) => {
            if (fr.grab) {
              // grabbed by a hand: it jumps into its basket
              const k = Math.min(1, (fr.grab.t += dt) / 0.35), b = fr.grab.b;
              fr.x = fr.grab.x0 + (b.x - fr.grab.x0) * k;
              fr.y = fr.grab.y0 + (b.y - b.w * 0.1 - fr.grab.y0) * k - Math.sin(k * Math.PI) * b.w * 0.6;
              if (k >= 1) caught(fr, b, S);
            } else if (fr.gone) {
              fr.gone += dt; fr.y += fr.vy * dt * 0.5; fr.rot += dt * 3;
              if (fr.gone > 0.6) fr.dead = true;
            } else if (fr.hang > 0) {
              fr.hang -= dt; fr.rot = Math.sin(clock * 22) * 0.18;
            } else {
              fr.y += fr.vy * dt; fr.rot += fr.vr * dt;
              // into a basket
              const b = B.find((q) => fr.y > q.y - q.w * 0.34 && fr.y < q.y + q.w * 0.1 && Math.abs(fr.x - q.x) < q.w * 0.46);
              if (b && !busy) { caught(fr, b, S); return; }
              // or a hand / finger grabs it
              const h = S.pokers.find((q) => Math.hypot(q.x - fr.x, q.y - fr.y) < fr.size * 0.6 + 26);
              if (h && !busy && B.length) {
                let tb = h.pid != null ? baskets.get(h.pid) : null;
                if (!tb) tb = B.reduce((a, q) => (Math.abs(q.x - fr.x) < Math.abs(a.x - fr.x) ? q : a));
                fr.grab = { b: tb, t: 0, x0: fr.x, y0: fr.y };
                Sound.pick();
              }
              if (fr.y > S.H + fr.size) fr.dead = true;
            }
            if (fr.dead) return;
            ctx.save(); ctx.translate(fr.x, fr.y); ctx.rotate(fr.rot);
            if (fr.gold) { ctx.fillStyle = 'rgba(255,230,120,.45)'; ctx.beginPath(); ctx.arc(0, 0, fr.size * 0.75, 0, 7); ctx.fill(); }
            ctx.globalAlpha = fr.gone ? Math.max(0, 1 - fr.gone / 0.6) : 1;
            ctx.drawImage(FX.emojiImg(fr.f.e), -fr.size / 2, -fr.size / 2, fr.size, fr.size);
            ctx.restore();
          });
          fruits = fruits.filter((fr) => !fr.dead);
          B.forEach((b) => drawBasket(S, ctx, b));
          if (!B.length && S.mode === 'pose') ask.querySelector('.t').textContent = 'قف أمام الكاميرا!';
          else if (ask.querySelector('.t').textContent !== askText()) ask.querySelector('.t').textContent = askText();
        },
      });
    },
  });
})();
