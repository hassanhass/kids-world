/* 67 — سباق الجري: run on the spot and your animal runs along its lane to the finish line! One child races a
   friendly slow animal (that likes a nap just before the end, so a child who keeps running wins); two or three
   children each get their own lane and race each other. From the second race every lane has a hurdle: the
   runner waits at it until its child jumps. Without a camera: tap quickly to run. */
(() => {
  const { el, rand, Sound, FX, NUMS } = App;
  // each child's runner, by their colour (the same colours as their glowing hands)
  const MINE = [
    { e: '🐇', n: 'الأرنب', win: 'فاز الأرنب!' }, { e: '🐕', n: 'الكلب', win: 'فاز الكلب!' }, { e: '🐈', n: 'القط', win: 'فاز القط!' },
  ];
  const RIVALS = [
    { e: '🐢', n: 'السلحفاة', win: 'فازت السلحفاة!' }, { e: '🐌', n: 'الحلزون', win: 'فاز الحلزون!' }, { e: '🦆', n: 'البطة', win: 'فازت البطة!' },
    { e: '🐘', n: 'الفيل', win: 'فاز الفيل!' }, { e: '🐄', n: 'البقرة', win: 'فازت البقرة!' }, { e: '🦔', n: 'القنفذ', win: 'فاز القنفذ!' },
  ];
  const VMAX = 1 / 8; // the whole track in 8 s of good running
  const MEDALS = ['🥇', '🥈', '🥉'];

  App.register({
    id: 'camrace',
    name: 'سباق الجري',
    emoji: '🏁',
    colors: ['#d7f7c2', '#7ed957', '#2f9e44'],
    bg: 'linear-gradient(180deg,#ff9a3d,#ffd23f)',
    cat: 'camera',
    rank: 0.6,
    start(g) {
      let phase = 'wait', lanes = [], race = 0, places = 0, countT = 0, countN = 0, finishT = 0, stillT = 0, said = {}, rivalIdx = 0;
      let stepT = 0, waitT = 0;
      const ask = el('button', 'mo-ask', '<span class="ic">🏁</span><span class="t">اركض في مكانك!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); g.say(cam.mode === 'touch' ? 'المس الشاشة بسرعة لتركض!' : 'اركض في مكانك… بسرعة!'); });
      const setAsk = (ic, t) => { ask.querySelector('.ic').textContent = ic; ask.querySelector('.t').textContent = t; };
      const at = (x, y) => { const r = cam.wrap.getBoundingClientRect(); return [r.left + x, r.top + y]; };

      function people(S) {
        if (S.mode === 'touch') return [{ pid: 'touch', slot: 0, color: '#ff4fa0', energy: 0, events: {}, is: {}, virtual: true }];
        return S.people.filter((P) => P.ok && P.sh && P.sh.mid).sort((a, b) => a.sh.mid.x - b.sh.mid.x);
      }

      function newRace(S) {
        race++;
        const ps = people(S).slice(0, 3);
        lanes = ps.map((P) => ({ who: P.pid, mine: MINE[P.slot % 3], color: P.color, p: 0, v: 0, run: 0, done: false, place: 0, over: false, leap: 0, wait: 0 }));
        if (lanes.length === 1) {
          const R = RIVALS[rivalIdx++ % RIVALS.length];
          lanes.push({ who: 'ai', mine: R, color: '#9aa5b1', p: 0, v: 0, run: 0, done: false, place: 0, over: false, leap: 0, nap: false });
        }
        const hurdle = race >= 2;
        lanes.forEach((L) => { L.hurdle = hurdle ? 0.5 : null; });
        places = 0; stillT = 0; said = {}; finishT = 0; waitT = 0;
        phase = 'count'; countT = race === 1 ? 2.6 : 0.6; countN = 4;
        setAsk('🏁', 'استعد…');
        g.progress(0, 0);
      }

      // the track panel at the bottom
      function geo(S) {
        const n = Math.max(2, lanes.length), lh = Math.min(S.H * 0.11, (S.H * 0.36) / n), top = S.H - lh * n - S.H * 0.03;
        return { n, lh, top, x0: S.W * 0.9, x1: S.W * 0.1 };
      }
      function drawTrack(S, ctx, now) {
        const G = geo(S);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(S.W * 0.03, G.top - G.lh * 0.2, S.W * 0.94, G.lh * (lanes.length + 0.4), 18) : ctx.rect(S.W * 0.03, G.top - G.lh * 0.2, S.W * 0.94, G.lh * (lanes.length + 0.4)); ctx.fill();
        lanes.forEach((L, i) => {
          const y = G.top + G.lh * i, cy = y + G.lh / 2;
          ctx.fillStyle = i % 2 ? 'rgba(214,120,70,.85)' : 'rgba(230,140,85,.85)';
          ctx.fillRect(G.x1, y + G.lh * 0.12, G.x0 - G.x1, G.lh * 0.76);
          ctx.fillStyle = L.color;
          ctx.fillRect(G.x0, y + G.lh * 0.12, S.W * 0.02, G.lh * 0.76);
          // finish line (chequered)
          const cs = G.lh * 0.19;
          for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) { ctx.fillStyle = (r + c) % 2 ? '#222' : '#fff'; ctx.fillRect(G.x1 - cs * (c + 1), y + G.lh * 0.12 + r * cs, cs, cs); }
          // hurdle
          if (L.hurdle != null) {
            const hx = G.x0 - (G.x0 - G.x1) * L.hurdle, s = G.lh * 0.7;
            ctx.globalAlpha = L.over ? 0.45 : 1;
            ctx.drawImage(FX.emojiImg('🚧'), hx - s / 2, cy - s / 2, s, s);
            ctx.globalAlpha = 1;
          }
          // the runner
          const x = G.x0 - (G.x0 - G.x1) * Math.min(1, L.p), s = G.lh * 0.95;
          const bob = L.v > 0.01 ? Math.abs(Math.sin(now / 90 + i)) * G.lh * 0.12 : 0;
          const leap = L.leap > 0 ? Math.sin(L.leap * Math.PI) * G.lh * 0.8 : 0;
          ctx.fillStyle = L.color;
          ctx.globalAlpha = 0.35;
          ctx.beginPath(); ctx.ellipse(x, cy + s * 0.38, s * 0.42, s * 0.12, 0, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
          ctx.drawImage(FX.emojiImg(L.mine.e), x - s / 2, cy - s / 2 - bob - leap, s, s);
          if (L.nap) { const z = s * 0.5; ctx.drawImage(FX.emojiImg('💤'), x + s * 0.2, cy - s * 0.9 + Math.sin(now / 300) * 4, z, z); }
          if (L.place) { const m = s * 0.7; ctx.drawImage(FX.emojiImg(MEDALS[L.place - 1] || '🏅'), G.x1 + m * 0.2, cy - m / 2, m, m); }
          if (L.v > VMAX * 0.6 && Math.random() < 0.3) {
            const [sx, sy] = at(x + s * 0.4, cy + s * 0.3);
            FX.burst(sx, sy, { count: 2, colors: ['#e8c9a0', '#ffffff'], speed: 120, g: 200 });
          }
        });
      }
      // who is who: the runner of each child floats above their head
      function drawBadges(S, ctx) {
        if (S.mode !== 'pose') return;
        lanes.forEach((L) => {
          const P = S.people.find((q) => q.pid === L.who);
          if (!P || !P.head) return;
          const r = Math.max(22, P.head.r * 0.55), x = P.head.x, y = Math.max(r * 1.3, P.head.y - P.head.r * 1.55 - r);
          ctx.fillStyle = L.color;
          ctx.beginPath(); ctx.arc(x, y, r * 1.15, 0, 7); ctx.fill();
          ctx.drawImage(FX.emojiImg(L.mine.e), x - r, y - r, r * 2, r * 2);
        });
      }
      function bigText(S, ctx, txt, k) {
        const m = Math.min(S.W, S.H);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - k * 0.8);
        ctx.font = `800 ${Math.round(m * (0.22 + k * 0.06))}px "Baloo Bhaijaan 2", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = m * 0.02; ctx.strokeStyle = '#2a2257'; ctx.fillStyle = '#fff';
        ctx.strokeText(txt, S.W / 2, S.H * 0.36); ctx.fillText(txt, S.W / 2, S.H * 0.36);
        ctx.restore();
      }

      function finish(L) {
        L.done = true; L.p = 1; L.v = 0;
        L.place = ++places;
        if (places === 1) {
          finishT = 0;
          Sound.good();
          g.say(L.mine.win);
          setAsk(L.mine.e, L.mine.win);
          const r = cam.wrap.getBoundingClientRect();
          FX.burst(r.left + r.width * 0.1, r.top + r.height * 0.75, { count: 40 });
        } else Sound.ding();
      }
      function endRace() {
        phase = 'end';
        const first = lanes.find((L) => L.place === 1), humanWon = !!first && first.who !== 'ai';
        g.timeout(() => g.celebrate({
          emoji: humanWon ? '🏆' : first ? first.mine.e : '🐢', text: humanWon ? 'بطل السباق!' : 'لنحاول مرة أخرى!', say: humanWon ? 'أنت بطل السباق!' : 'هيا نحاول مرة أخرى!',
          then: () => { phase = 'wait'; g.timeout(() => { if (phase === 'wait') newRaceSoon = true; }, 300); },
        }), 1500);
      }
      let newRaceSoon = false;

      const cam = App.Motion.start(g, {
        body: true,
        needPose: true,
        onReady(mode) { g.say(mode === 'touch' ? 'المس الشاشة بسرعة لتركض!' : 'اركض في مكانك ليركض حيوانك!'); newRaceSoon = true; },
        onFrame(dt, S, ctx, now) {
          const ps = people(S);
          if (phase === 'wait') {
            if (newRaceSoon && ps.length) { newRaceSoon = false; newRace(S); }
            else if (!ps.length) setAsk('🏁', 'قف أمام الكاميرا!');
            return;
          }
          // touch: each new tap is a step
          if (S.mode === 'touch') {
            const taps = S.taps.length;
            const L = lanes.find((q) => q.who === 'touch');
            if (L) L.tapRun = Math.max(0, (L.tapRun || 0) - dt * 1.2) + taps * 0.3;
          }
          drawTrack(S, ctx, now);
          drawBadges(S, ctx);
          if (phase === 'count') {
            countT -= dt;
            if (countT <= 0) {
              countN--;
              countT = 0.95;
              if (countN > 0) { g.say(NUMS[countN]); Sound.tone({ freq: 440, dur: 0.15, vol: 0.2, type: 'triangle' }); }
              else { phase = 'run'; g.say('انطلق!'); Sound.tone({ freq: 880, dur: 0.35, vol: 0.25, type: 'triangle' }); setAsk('🏃', 'اركض في مكانك!'); }
            }
            if (countN > 0 && countN < 4) bigText(S, ctx, App.arNum(countN), 1 - countT / 0.95);
            return;
          }
          if (phase === 'run' && countT > 0) { countT -= dt; bigText(S, ctx, 'انطلق!', 1 - countT / 0.95); }
          if (phase !== 'run') return;
          const human = lanes.filter((L) => L.who !== 'ai');
          let anyMoving = false, leaderV = 0;
          lanes.forEach((L) => {
            if (L.done) return;
            if (L.leap > 0) { L.leap = Math.max(0, L.leap - dt * 2); }
            let target;
            if (L.who === 'ai') {
              const me = human[0];
              target = VMAX * 0.42;
              if (me && L.p - me.p > 0.08) target = VMAX * 0.22;
              if (me && me.p - L.p > 0.12) target = VMAX * 0.7;
              // a nap just before the finish while the child is behind (and still trying)
              L.nap = !!(me && L.p >= 0.82 && me.p < L.p && stillT < 25);
              if (L.nap) target = 0;
              if (L.hurdle != null && !L.over && L.p >= L.hurdle - 0.02) { L.over = true; L.leap = 1; }
            } else {
              const P = S.mode === 'touch' ? null : S.people.find((q) => q.pid === L.who);
              const e = S.mode === 'touch' ? Math.min(1, L.tapRun || 0) : P ? P.energy : 0;
              L.run += (e - L.run) * Math.min(1, dt * 4);
              target = VMAX * Math.max(0, Math.min(1, (L.run - 0.08) / 0.42));
              if (target > VMAX * 0.15) anyMoving = true;
              // the hurdle: wait there for a jump
              if (L.hurdle != null && !L.over && L.p >= L.hurdle - 0.03) {
                L.p = L.hurdle - 0.03; target = 0;
                L.wait = (L.wait || 0) + dt;
                if (!L.cued) { L.cued = true; g.say('اقفز!'); setAsk('🚧', 'اقفز فوق الحاجز!'); }
                const jumpedNow = S.mode === 'touch' ? (L.tapRun || 0) > 0.25 : !!(P && (P.events.jump || P.is.air || (L.wait > 4 && P.energy > 0.45)));
                if (jumpedNow) { L.over = true; L.leap = 1; L.wait = 0; Sound.tone({ freq: 330, slide: 800, dur: 0.2, vol: 0.18, type: 'triangle' }); setAsk('🏃', 'اركض في مكانك!'); }
              }
            }
            L.v += (target - L.v) * Math.min(1, dt * 3);
            L.p += L.v * dt;
            if (L.who !== 'ai') leaderV = Math.max(leaderV, L.v);
            if (L.p >= 1) finish(L);
          });
          // footsteps, quicker with speed
          stepT -= dt * (leaderV / VMAX) * 7;
          if (stepT <= 0) { stepT = 1; Sound.noise({ dur: 0.05, vol: 0.12, freq: 500, type: 'lowpass' }); }
          stillT = anyMoving ? 0 : stillT + dt;
          if (stillT > 3 && !said.still) { said.still = 1; g.say(S.mode === 'touch' ? 'المس الشاشة بسرعة!' : 'اركض في مكانك… هيا!'); g.timeout(() => { said.still = 0; }, 8000); }
          if (!said.fast && human.some((L) => L.p > 0.78 && !L.done)) { said.fast = 1; g.say('أسرع! أسرع!'); }
          const best = Math.max(...human.map((L) => L.p));
          g.progress(Math.min(10, Math.round(best * 10)), 10);
          // a child who stands still for a long time lets the friendly animal win; with several children the
          // race ends when everybody is in, or a few seconds after the winner
          if (lanes.find((L) => L.who === 'ai' && !L.done) && stillT > 25) { const L = lanes.find((q) => q.who === 'ai'); L.nap = false; }
          if (places) {
            finishT += dt;
            if (human.every((L) => L.done) || finishT > 6 || (lanes.length === 2 && lanes.some((L) => L.who === 'ai'))) endRace();
          }
        },
      });
    },
  });
})();
