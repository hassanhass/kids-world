/* 58 — فقاعات سحرية: bubbles float over the child's mirror image; pop them with your hands.
   After some free popping it asks for a colour («فرقع الفقاعات الزرقاء!»). */
(() => {
  const { el, rand, pick, Sound, FX } = App;
  const COLORS = [
    { n: 'الحمراء', c: '255,70,95' }, { n: 'الزرقاء', c: '60,140,255' }, { n: 'الصفراء', c: '255,205,40' },
    { n: 'الخضراء', c: '50,200,100' }, { n: 'البنفسجية', c: '165,105,255' }, { n: 'البرتقالية', c: '255,145,40' },
  ];

  function drawBubble(ctx, b, glow) {
    const { x, y, r } = b, c = b.col.c;
    const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.4)');
    gr.addColorStop(0.55, `rgba(${c},.16)`);
    gr.addColorStop(0.9, `rgba(${c},.6)`);
    gr.addColorStop(1, `rgba(${c},.08)`);
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = Math.max(2, r * 0.06);
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x, y, r * 0.7, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath(); ctx.arc(x + r * 0.42, y + r * 0.38, r * 0.07, 0, Math.PI * 2); ctx.fill();
    if (glow) {
      ctx.strokeStyle = `rgba(${c},.95)`;
      ctx.lineWidth = 4 + 2.5 * Math.sin(b.t * 7);
      ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.stroke();
    }
  }

  App.register({
    id: 'cambubbles',
    name: 'فقاعات سحرية',
    emoji: '✨',
    colors: ['#a8e7ff', '#4fb8ff', '#2276c9'],
    bg: 'linear-gradient(180deg,#3a2a7a,#7d4fc4)',
    cat: 'camera',
    rank: 1,
    start(g) {
      const GOAL = 6;
      let bubbles = [], target = null, last = null, got = 0, pops = 0, spawnT = 0, busy = false;
      const ask = el('button', 'mo-ask', '<span class="dot" hidden></span><span class="t">فرقع الفقاعات بيديك!</span>');
      g.root.append(ask);
      const say = () => g.say(target ? `فرقع الفقاعات ${target.n}!` : 'فرقع الفقاعات بيديك!');
      ask.addEventListener('click', () => { Sound.tap(); say(); });

      function newTarget() {
        target = pick(COLORS.filter((c) => c !== last));
        last = target;
        got = 0;
        busy = false;
        const dot = ask.querySelector('.dot');
        dot.hidden = false;
        dot.style.setProperty('--c', `rgb(${target.c})`);
        ask.querySelector('.t').textContent = `الفقاعات ${target.n}`;
        g.progress(0, GOAL);
        say();
      }
      function spawn(S) {
        const m = Math.min(S.W, S.H), r = m * rand(0.065, 0.1);
        const col = target && Math.random() < 0.5 ? target : pick(COLORS);
        bubbles.push({ x: rand(r * 1.2, S.W - r * 1.2), y: S.H + r, r, vx: rand(-18, 18), vy: -rand(45, 75) * (m / 700), col, t: rand(0, 6) });
      }
      function popIt(b) {
        b.pop = true;
        pops++;
        poke();
        Sound.pop();
        Sound.tone({ freq: 1400 - b.r * 6, slide: 500, dur: 0.08, vol: 0.12 });
        FX.burst(b.x + rect.left, b.y + rect.top, { colors: [`rgb(${b.col.c})`, '#ffffff'], count: 18, speed: 420 });
        FX.ring(b.x + rect.left, b.y + rect.top, `rgb(${b.col.c})`, b.r * 1.4);
        if (!target) {
          if (pops === 8) g.timeout(newTarget, 600);
          return;
        }
        if (b.col === target && !busy) {
          got++;
          g.progress(got, GOAL);
          Sound.ding();
          if (got >= GOAL) {
            busy = true;
            g.timeout(() => g.celebrate({ emoji: '🫧', then: newTarget }), 500);
          } else if (got % 2 === 0) g.say(g.cheer());
        }
      }

      let rect = { left: 0, top: 0 };
      const cam = App.Motion.start(g, {
        onReady() { say(); },
        onFrame(dt, S, ctx) {
          rect = g.root.getBoundingClientRect();
          spawnT -= dt;
          if (spawnT <= 0 && bubbles.length < 9) { spawn(S); spawnT = rand(0.45, 0.85); }
          for (const b of bubbles) {
            b.t += dt;
            b.x += (b.vx + Math.sin(b.t * 1.7) * 22) * dt;
            b.y += b.vy * dt;
            if (b.pop) continue;
            for (const p of S.pokers) {
              if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + Math.max(18, S.scale * 0.14)) { popIt(b); break; }
            }
          }
          bubbles = bubbles.filter((b) => !b.pop && b.y > -b.r * 2);
          bubbles.forEach((b) => drawBubble(ctx, b, target && b.col === target));
        },
      });
      const poke = g.idle(9000, () => { if (cam.mode !== 'start') say(); });
    },
  });
})();
