/* 62 — اقفز مع الضفدع: every time the child jumps, the frog jumps to the next lily pad, and we count.
   Reach the flower to win; each round has one more pad (3 → 6). Tap the frog to jump without a camera. */
(() => {
  const { el, Sound, FX, NUMS } = App;

  App.register({
    id: 'camfrog',
    name: 'اقفز مع الضفدع',
    emoji: '🐸',
    colors: ['#b8f5a8', '#4fd15f', '#2a9a3c'],
    bg: 'linear-gradient(180deg,#1f6f5c,#7fd0a8)',
    cat: 'camera',
    rank: 5,
    start(g) {
      // noJump: seconds of trying without a jump the camera could see; after a while any lively move hops
      let N = 3, at = 0, hop = null, busy = false, rounds = 0, bigNum = null, noJump = 0, easy = false, hinted = false, lastHelp = 0;
      const ask = el('button', 'mo-ask', '<span class="ic">🐸</span><span class="t">اقفز!</span>');
      g.root.append(ask);
      const say = () => g.say(cam.mode === 'touch' ? 'المس الضفدع ليقفز!' : 'اقفز ليقفز الضفدع!');
      ask.addEventListener('click', () => { Sound.tap(); say(); });

      function padPos(S, i) {
        const y0 = S.H * 0.86, x0 = S.W * 0.12, x1 = S.W * 0.88;
        return { x: x0 + ((x1 - x0) * i) / N, y: y0 - Math.sin((i / N) * Math.PI) * S.H * 0.03 };
      }
      function jump(S) {
        if (busy || hop) return;
        hop = { from: at, to: at + 1, t: 0 };
        Sound.tone({ freq: 300, slide: 700, dur: 0.18, vol: 0.18, type: 'triangle' });
        poke();
      }
      function landed(S) {
        at = hop.to;
        hop = null;
        const p = padPos(S, at), r = g.root.getBoundingClientRect();
        Sound.noise({ dur: 0.25, vol: 0.18, freq: 900, type: 'lowpass', sweep: 300 });
        FX.burst(r.left + p.x, r.top + p.y, { colors: ['#bfe9ff', '#ffffff', '#7fd0ff'], count: 16, speed: 300, g: 600 });
        bigNum = { n: at, t: 0 };
        g.say(NUMS[at], { rate: 0.95 });
        g.progress(at, N);
        if (at >= N) {
          busy = true;
          rounds++;
          g.timeout(() => { App.SFX.play('frog') || Sound.tone({ freq: 160, slide: 110, dur: 0.2, vol: 0.2, type: 'square' }); }, 400);
          g.timeout(() => g.celebrate({ emoji: '🐸', text: 'وصل الضفدع!', say: 'رائع! وصل الضفدع إلى الزهرة', then: newRound }), 1100);
        }
      }
      function newRound() {
        N = 3 + (rounds % 4);
        at = 0; busy = false; hop = null;
        g.progress(0, N);
        say();
      }

      const cam = App.Motion.start(g, {
        body: true,
        needPose: true,
        onReady() { newRound(); },
        onFrame(dt, S, ctx, now) {
          if (S.events.jump) { noJump = 0; jump(S); }
          else if (S.mode === 'pose' && S.ok && !busy && !hop) {
            noJump += dt;
            if (noJump > 7 && !hinted) { hinted = true; g.say('اقفز بقدميك… هوب، هوب!'); }
            if (noJump > 14) easy = true;
            if (easy && S.energy > 0.4 && now - lastHelp > 900) { lastHelp = now; jump(S); }
          }
          if (S.mode === 'touch' && S.touches.length && !hop) {
            const f = padPos(S, at);
            if (S.touches.some((t) => Math.hypot(t.x - f.x, t.y - f.y) < Math.min(S.W, S.H) * 0.18)) jump(S);
          }
          const m = Math.min(S.W, S.H);
          // pond
          const py = S.H * 0.78;
          const pond = ctx.createLinearGradient(0, py, 0, S.H);
          pond.addColorStop(0, 'rgba(90,190,230,.75)');
          pond.addColorStop(1, 'rgba(40,120,200,.85)');
          ctx.fillStyle = pond;
          ctx.beginPath();
          ctx.moveTo(0, py);
          for (let x = 0; x <= S.W; x += 20) ctx.lineTo(x, py + Math.sin(x / 40 + now / 500) * 5);
          ctx.lineTo(S.W, S.H); ctx.lineTo(0, S.H); ctx.closePath(); ctx.fill();
          // pads and the flower at the end
          for (let i = 0; i <= N; i++) {
            const p = padPos(S, i), r = m * 0.075;
            ctx.fillStyle = i <= at ? '#3fbf55' : '#5fd36f';
            ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.25, r * 0.55, 0, 0.25, Math.PI * 2 - 0.25); ctx.lineTo(p.x, p.y); ctx.closePath(); ctx.fill();
            if (i === N) { const s = m * 0.12; ctx.drawImage(FX.emojiImg('🪷'), p.x - s / 2, p.y - s * 0.85, s, s); }
          }
          // the frog
          let fx, fy;
          const s = m * 0.14;
          if (hop) {
            hop.t += dt / 0.5;
            const a = padPos(S, hop.from), b = padPos(S, hop.to), k = Math.min(1, hop.t);
            fx = a.x + (b.x - a.x) * k;
            fy = a.y + (b.y - a.y) * k - Math.sin(k * Math.PI) * m * 0.22;
            if (hop.t >= 1) landed(S);
          } else {
            const p = padPos(S, at);
            fx = p.x; fy = p.y + Math.sin(now / 300) * 2;
          }
          ctx.save();
          ctx.translate(fx, fy - s * 0.45);
          if (hop) ctx.scale(0.92, 1.12);
          ctx.drawImage(FX.emojiImg('🐸'), -s / 2, -s / 2, s, s);
          ctx.restore();
          // springs under the child's feet when they jump
          if (S.is.air) S.ankles.forEach((a) => { ctx.fillStyle = 'rgba(255,230,120,.8)'; ctx.beginPath(); ctx.arc(a.x, a.y + 10, 14, 0, Math.PI * 2); ctx.fill(); });
          // the count, big
          if (bigNum) {
            bigNum.t += dt;
            const k = bigNum.t / 1.1;
            if (k >= 1) bigNum = null;
            else {
              ctx.save();
              ctx.globalAlpha = 1 - k;
              ctx.font = `800 ${Math.round(m * (0.22 + k * 0.05))}px "Baloo Bhaijaan 2", sans-serif`;
              ctx.textAlign = 'center';
              ctx.lineWidth = m * 0.02; ctx.strokeStyle = '#2a2257'; ctx.fillStyle = '#fff';
              ctx.strokeText(App.arNum(bigNum.n), S.W / 2, S.H * 0.42 - k * m * 0.08);
              ctx.fillText(App.arNum(bigNum.n), S.W / 2, S.H * 0.42 - k * m * 0.08);
              ctx.restore();
            }
          }
        },
      });
      const poke = g.idle(9000, () => { if (cam.mode !== 'start' && !busy) say(); });
    },
  });
})();
