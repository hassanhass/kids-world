/* 65 — المس رأسك: a glowing ring appears on the child's own body — head, nose, ear, shoulder, tummy, knee —
   and the voice asks «المس رأسك!». Touch it with a hand; sometimes it asks to raise both hands or clap. */
(() => {
  const { el, pick, Sound, FX } = App;
  // where each part is on the tracked body; r: how close the hand must come (in shoulder widths)
  const PARTS = [
    { k: 'head', say: 'المس رأسك!', name: 'رأسك', r: 0.55, at: (S) => S.head && { x: S.head.x, y: S.head.y - S.head.r * 0.85 } },
    { k: 'nose', say: 'المس أنفك!', name: 'أنفك', r: 0.32, at: (S) => S.nose && { x: S.nose.x, y: S.nose.y } },
    { k: 'ear', say: 'المس أذنك!', name: 'أذنك', r: 0.34, at: (S, side) => S.lm[side ? 8 : 7] },
    { k: 'shoulder', say: 'المس كتفك!', name: 'كتفك', r: 0.36, at: (S, side) => S.lm[side ? 12 : 11] },
    { k: 'tummy', say: 'المس بطنك!', name: 'بطنك', r: 0.5, at: (S) => S.sh && S.hip && { x: S.sh.mid.x + (S.hip.mid.x - S.sh.mid.x) * 0.72, y: S.sh.mid.y + (S.hip.mid.y - S.sh.mid.y) * 0.72 } },
    { k: 'knee', say: 'المس ركبتك!', name: 'ركبتك', r: 0.42, full: true, at: (S, side) => S.lm[side ? 26 : 25] },
    { k: 'up', say: 'ارفع يديك!', act: 'up' },
    { k: 'clap', say: 'صفّق!', act: 'clap' },
  ];

  App.register({
    id: 'cambody',
    name: 'المس رأسك',
    emoji: '🙋',
    colors: ['#ffd1e0', '#ff8fb3', '#d9467a'],
    bg: 'linear-gradient(180deg,#3a2a7a,#ff8fb3)',
    cat: 'camera',
    rank: 8,
    start(g) {
      let T = null, last = null, side = 0, done = 0, busy = false, pulse = 0;
      const holds = new Map(); // each child's own touch
      const ask = el('button', 'mo-ask', '<span class="ic">👆</span><span class="t"></span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); if (T) g.say(T.say); });

      function next(S) {
        const ok = PARTS.filter((p) => p !== last && (!p.full || S.full) && (p.act || p.at(S, 0)));
        T = pick(ok.length ? ok : PARTS.filter((p) => p.k === 'head' || p.act));
        last = T;
        side = Math.random() < 0.5 ? 0 : 1;
        holds.clear(); busy = false;
        ask.querySelector('.ic').textContent = T.act === 'up' ? '🙌' : T.act === 'clap' ? '👏' : '👆';
        ask.querySelector('.t').textContent = T.say;
        g.say(T.say);
      }
      function win(S, x, y) {
        busy = true;
        done++;
        Sound.good();
        const r = g.root.getBoundingClientRect();
        FX.burst(r.left + x, r.top + y, { count: 34 });
        FX.ring(r.left + x, r.top + y, '#ffffff', 120);
        g.say(g.cheer());
        g.progress(done % 6 || 6, 6);
        if (done % 6 === 0) g.timeout(() => g.celebrate({ emoji: '🙋', then: () => { g.progress(0, 6); next(cam.S); } }), 1200);
        else g.timeout(() => next(cam.S), 1800);
      }

      const cam = App.Motion.start(g, {
        body: false,
        needPose: true,
        touch: false,
        onReady() { g.progress(0, 6); },
        onFrame(dt, S, ctx, now) {
          if (!S.ok || S.mode !== 'pose') return;
          if (!T) next(S);
          if (busy) return;
          pulse += dt;
          if (T.act) {
            if ((T.act === 'up' && S.is.up) || (T.act === 'clap' && S.events.clap)) win(S, S.W / 2, S.H * 0.35);
            return;
          }
          let won = null;
          S.people.forEach((P) => {
          if (won || !P.ok) return;
          const p = T.at(P, side);
          if (!p) return;
          const R = P.scale * T.r;
          const near = P.hands.some((h) => Math.hypot(h.x - p.x, h.y - p.y) < R * 1.1);
          const hold = near ? (holds.get(P.pid) || 0) + dt : Math.max(0, (holds.get(P.pid) || 0) - dt * 2);
          holds.set(P.pid, hold);
          // the glowing target on the child's body
          const s = R * (1 + 0.12 * Math.sin(pulse * 6));
          ctx.save();
          ctx.lineWidth = Math.max(5, P.scale * 0.05);
          ctx.strokeStyle = near ? 'rgba(255,230,90,.95)' : 'rgba(255,255,255,.95)';
          ctx.shadowColor = near ? '#ffd23f' : '#ff8fd1';
          ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.stroke();
          if (hold > 0) {
            ctx.strokeStyle = '#ffd23f';
            ctx.beginPath(); ctx.arc(p.x, p.y, s + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, hold / 0.3)); ctx.stroke();
          }
          ctx.restore();
          if (hold >= 0.3) won = p;
          });
          if (won) win(S, won.x, won.y);
        },
      });
      const poke = g.idle(9000, () => { if (T && !busy && cam.mode === 'pose') g.say(T.say); });
    },
  });
})();
