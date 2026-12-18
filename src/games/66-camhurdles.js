/* 66 — اقفز فوق الحواجز: logs, balls and pumpkins roll along the floor towards the children — jump over them!
   From the second round birds and bees fly in at head height — duck! It speeds up while they clear them and
   slows down after misses, so it is never too hard, and nobody is ever "out". Several children can play side
   by side: the same obstacle passes each of them in turn, and each has their own stars. Without a camera a
   little runner jumps when the screen is tapped. */
(() => {
  const { el, rand, pick, Sound, FX, arNum } = App;
  const GROUND = [
    { e: '🪵', roll: 0, s: 1.05 }, { e: '⚽', roll: 1, s: 0.75 }, { e: '🎃', roll: 1, s: 0.9 }, { e: '🪨', roll: 0, s: 0.85 },
    { e: '🦔', roll: 0, s: 0.8 }, { e: '🐢', roll: 0, s: 0.9 }, { e: '🏀', roll: 1, s: 0.75 }, { e: '📦', roll: 0, s: 0.85 },
  ];
  const FLY = [{ e: '🐦', s: 0.8 }, { e: '🐝', s: 0.7 }, { e: '🦋', s: 0.75 }, { e: '🛸', s: 0.95 }, { e: '🎈', s: 0.85 }];
  const PER_ROUND = 10;

  App.register({
    id: 'camhurdles',
    name: 'اقفز فوق الحواجز',
    emoji: '🏃',
    colors: ['#ffe9a8', '#ffc53d', '#e07b00'],
    bg: 'linear-gradient(180deg,#3aa0ff,#9be15d)',
    cat: 'camera',
    rank: 0.5,
    start(g) {
      let side = 0, obs = [], spawnT = 2.2, level = 0, round = 1, clears = 0, combo = 0, missRun = 0, assist = false, groundY = 0, cued = 0;
      let busy = false, beat = 0, beatT = 0, stripe = 0, said = {}, runner = null;
      const stars = new Map(), noseBase = new Map(), lastAir = new Map();
      const clouds = [0, 1, 2].map((i) => ({ x: rand(0, 1), y: rand(0.06, 0.2), s: rand(0.7, 1.2), v: rand(0.01, 0.025) }));
      const ask = el('button', 'mo-ask', '<span class="ic">🏃</span><span class="t">اقفز فوق الحواجز!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); g.say(cam.mode === 'touch' ? 'المس الشاشة لتقفز!' : 'اقفز عندما يقترب منك!'); });
      const at = (x, y) => { const r = cam.wrap.getBoundingClientRect(); return [r.left + x, r.top + y]; };

      // the children in front of the camera (or the little runner without a camera)
      function players(S) {
        if (S.mode === 'touch') return runner ? [runner] : [];
        return S.people.filter((P) => P.ok && P.sh && P.sh.mid);
      }
      const px = (P) => (P.hip ? P.hip.mid.x : P.sh.mid.x);
      const sw = (P) => P.scale || 120;
      function feetY(P, S) {
        if (P.feet != null) return P.feet;
        if (P.ankles && P.ankles.length) return Math.max(...P.ankles.map((a) => a.y)) + sw(P) * 0.12;
        if (P.knees && P.knees.length && P.hip) { const k = Math.max(...P.knees.map((a) => a.y)); return k + (k - P.hip.mid.y) * 0.95; }
        return S.H * 0.94;
      }
      function headY(P) {
        const b = noseBase.get(P.pid);
        return (b != null ? b : P.nose ? P.nose.y : P.sh.mid.y - sw(P) * 0.7) - sw(P) * 0.15;
      }
      // standing height of each child's nose, to see a duck (it follows them while they stand normally)
      function track(S, ps, t) {
        ps.forEach((P) => {
          if (P.virtual) return;
          if (P.is.air || P.events.jump) lastAir.set(P.pid, t);
          if (assist && P.energy > 0.45) lastAir.set(P.pid, t);
          if (!P.nose || P.is.air) return;
          const b = noseBase.get(P.pid), y = P.nose.y;
          if (b == null) noseBase.set(P.pid, y);
          else if (y < b) noseBase.set(P.pid, b + (y - b) * Math.min(1, S.dt * 3));
          else if (y - b < sw(P) * 0.2) noseBase.set(P.pid, b + (y - b) * Math.min(1, S.dt * 0.5));
        });
      }
      // a small child needs time: a jump counts from WINDOW s before the obstacle reaches them until it has passed
      const WINDOW = 1.3;
      const jumped = (P, from) => (lastAir.get(P.pid) ?? -9) >= from;
      function ducked(P) {
        if (P.virtual) return false;
        if (P.is.crouch || (assist && P.energy > 0.45)) return true;
        const b = noseBase.get(P.pid);
        return !!(P.nose && b != null && P.nose.y - b > sw(P) * 0.4);
      }

      function spawn(S, ps) {
        const fly = round >= 2 && cam.mode !== 'touch' && Math.random() < 0.35;
        const d = fly ? pick(FLY) : pick(GROUND);
        const ref = ps.length ? ps.reduce((a, P) => a + sw(P), 0) / ps.length : S.H * 0.16;
        const size = Math.max(S.H * 0.08, Math.min(S.H * 0.2, ref * 0.95 * d.s));
        const xs = ps.map(px), minX = xs.length ? Math.min(...xs) : S.W * 0.3, maxX = xs.length ? Math.max(...xs) : S.W * 0.3;
        // from the side with more room; it only changes when the way is clear, so obstacles never cross
        if (!side || (!obs.length && (side > 0 ? minX > S.W - maxX + S.W * 0.2 : S.W - maxX > minX + S.W * 0.2))) side = S.W - maxX >= minX ? 1 : -1;
        const fromRight = side > 0;
        const x = fromRight ? S.W + size : -size, dir = fromRight ? -1 : 1;
        const first = fromRight ? maxX : minX;
        const T = 2.7 - 1.4 * level; // seconds until it reaches the first child
        const speed = Math.max(S.W * 0.12, Math.abs(first - x) / T);
        const y = fly ? (ps.length ? Math.min(...ps.map(headY)) : S.H * 0.3) : groundY - size * 0.42;
        obs.push({ kind: fly ? 'fly' : 'ground', e: d.e, roll: d.roll, size, x, y, dir, speed, spin: 0, hop: 0, st: new Map(), cued: false, t: 0 });
        Sound.tone({ freq: fly ? 900 : 500, slide: fly ? 1300 : 800, dur: 0.14, vol: 0.1, type: 'triangle' });
      }

      function result(o, P, ok, S) {
        const x = px(P), y = o.kind === 'fly' ? o.y : groundY;
        const [sx, sy] = at(x, y);
        if (ok) {
          clears++; combo++; missRun = 0;
          stars.set(P.pid, (stars.get(P.pid) || 0) + 1);
          level = Math.min(1, level + 0.06);
          FX.burst(sx, sy, { count: 18, colors: [P.color || '#ffd23f', '#ffffff', '#ffe066'], speed: 420 });
          FX.floatUp(sx, sy - 30, ['⭐'], 1);
          Sound.tone({ freq: 520 + Math.min(combo, 10) * 70, slide: 1100 + Math.min(combo, 10) * 80, dur: 0.18, vol: 0.18, type: 'triangle' });
          if (combo === 3 || combo === 6 || combo % 10 === 0) g.say(g.cheer());
          g.progress(Math.min(PER_ROUND, clears), PER_ROUND);
          if (clears >= PER_ROUND && !busy) roundDone();
        } else {
          combo = 0; missRun++;
          level = Math.max(0, level - 0.1);
          o.hop = 1;
          Sound.tone({ freq: 170, slide: 380, dur: 0.22, vol: 0.14, type: 'square' });
          FX.burst(sx, sy, { count: 8, colors: ['#ffffff', '#c9c9c9'], speed: 200 });
          if (missRun === 2 && !said.miss) { said.miss = 1; g.say(o.kind === 'fly' ? 'انزل للأسفل!' : 'اقفز عالياً!'); }
          if (missRun >= 4 && !assist) { assist = true; g.say(o.kind === 'fly' ? 'انزل للأسفل!' : 'اقفز عندما يقترب منك!'); }
        }
      }
      function roundDone() {
        busy = true;
        obs = [];
        g.timeout(() => g.celebrate({
          emoji: '🏅', text: 'بطل القفز!', say: 'أنت بطل القفز!',
          then: () => {
            round++; clears = 0; busy = false; spawnT = 2.5; g.progress(0, PER_ROUND);
            if (round === 2 && cam.mode !== 'touch') { g.say('الآن تأتي الطيور… انزل للأسفل!'); spawnT = 3.5; }
            else g.say('هيا مرة أخرى… أسرع!');
          },
        }), 700);
      }
      // with several children: each one's stars above their head, in their colour
      function drawBadges(S, ctx, ps) {
        if (ps.length < 2) return;
        ps.forEach((P) => {
          if (P.virtual || !P.head) return;
          const fs = Math.round(Math.max(18, Math.min(40, P.head.r * 0.55))), txt = arNum(stars.get(P.pid) || 0);
          const x = P.head.x, y = Math.max(fs * 1.2, P.head.y - P.head.r * 1.5 - fs);
          ctx.font = `800 ${fs}px "Baloo Bhaijaan 2", sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const w = ctx.measureText(txt).width + fs * 1.8, h = fs * 1.45;
          ctx.fillStyle = P.color;
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8, h); else ctx.rect(x - w / 2 - 4, y - h / 2 - 4, w + 8, h + 8); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.95)';
          ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else ctx.rect(x - w / 2, y - h / 2, w, h); ctx.fill();
          ctx.drawImage(FX.emojiImg('⭐'), x - w / 2 + fs * 0.25, y - fs / 2, fs, fs);
          ctx.fillStyle = '#2a2257'; ctx.fillText(txt, x + fs * 0.45, y + 1);
        });
      }

      // a happy running beat, faster as the game speeds up
      function playBeat() {
        const b = beat % 8;
        if (b % 2 === 0) Sound.tone({ freq: 110, slide: 55, dur: 0.1, vol: 0.26 });
        else Sound.noise({ dur: 0.05, vol: 0.08, freq: 7000, type: 'highpass' });
        if (b === 0 || b === 3 || b === 6) Sound.tone({ freq: [392, 440, 523.25, 587.33][(beat >> 3) % 4], type: 'triangle', dur: 0.14, vol: 0.07 });
        beat++;
      }

      function drawScene(S, ctx, dt, now) {
        // sky clouds
        clouds.forEach((c) => {
          c.x -= c.v * dt * (0.6 + level);
          if (c.x < -0.2) c.x = 1.2;
          const x = c.x * S.W, y = c.y * S.H, r = S.H * 0.05 * c.s;
          ctx.fillStyle = 'rgba(255,255,255,.55)';
          ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x + r, y - r * 0.4, r * 1.1, 0, 7); ctx.arc(x + r * 2, y, r * 0.9, 0, 7); ctx.fill();
        });
        // the floor the obstacles roll on, with stripes that run
        const gy = groundY;
        const gr = ctx.createLinearGradient(0, gy, 0, S.H);
        gr.addColorStop(0, 'rgba(110,210,90,.55)');
        gr.addColorStop(1, 'rgba(60,150,60,.7)');
        ctx.fillStyle = gr;
        ctx.fillRect(0, gy, S.W, S.H - gy);
        stripe = (stripe + dt * (S.W * (0.25 + level * 0.5))) % 80;
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        for (let x = -80 + stripe; x < S.W; x += 80) ctx.fillRect(x, gy + 4, 36, 6);
        ctx.fillStyle = 'rgba(255,255,255,.7)';
        ctx.fillRect(0, gy - 2, S.W, 4);
      }

      function drawObstacle(o, ctx) {
        const hopY = o.hop > 0 ? -Math.sin(o.hop * Math.PI) * o.size * 0.9 : 0;
        if (o.kind === 'ground') {
          ctx.fillStyle = 'rgba(0,0,0,.18)';
          ctx.beginPath(); ctx.ellipse(o.x, groundY + 2, o.size * 0.45, o.size * 0.1, 0, 0, 7); ctx.fill();
        }
        ctx.save();
        ctx.translate(o.x, o.y + hopY + (o.kind === 'fly' ? Math.sin(o.t * 9) * o.size * 0.08 : 0));
        if (o.roll) ctx.rotate(o.spin);
        if (o.dir > 0 && !o.roll) ctx.scale(-1, 1);
        ctx.drawImage(FX.emojiImg(o.e), -o.size / 2, -o.size / 2, o.size, o.size);
        ctx.restore();
      }

      const cam = App.Motion.start(g, {
        body: true,
        needPose: true,
        onReady(mode) {
          g.progress(0, PER_ROUND);
          if (mode === 'touch') { runner = { pid: 'touch', virtual: true, x: 0, y: 0, vy: 0, h: 0, sh: { mid: { x: 0, y: 0 } }, scale: 120, color: '#ff4fa0' }; g.say('المس الشاشة لتقفز فوق الحواجز!'); }
          else g.say('اقفز فوق الحواجز!');
        },
        onFrame(dt, S, ctx, now) {
          const t = now / 1000;
          S.dt = dt;
          // the little runner (no camera): tap to jump
          if (runner) {
            runner.x = S.W * 0.28;
            const base = S.H * 0.86;
            if (S.taps.length && runner.h <= 0) { runner.vy = S.H * 1.6; Sound.tone({ freq: 330, slide: 700, dur: 0.15, vol: 0.15, type: 'triangle' }); }
            runner.vy -= S.H * 4.2 * dt;
            runner.h = Math.max(0, runner.h + runner.vy * dt);
            if (runner.h <= 0) runner.vy = Math.max(0, runner.vy);
            if (runner.h > S.H * 0.05) lastAir.set('touch', t);
            runner.sh.mid.x = runner.x; runner.feet = base; runner.scale = S.H * 0.16;
            runner.hip = { mid: { x: runner.x, y: base - S.H * 0.1 } };
          }
          const ps = players(S);
          track(S, ps, t);
          // the floor: under the lowest feet, followed gently
          const fy = ps.length ? Math.max(...ps.map((P) => feetY(P, S))) : S.H * 0.92;
          const target = Math.max(S.H * 0.55, Math.min(S.H * 0.96, fy));
          groundY = groundY ? groundY + (target - groundY) * Math.min(1, dt * 2) : target;
          drawScene(S, ctx, dt, now);
          if (runner) {
            const s = S.H * 0.2;
            ctx.drawImage(FX.emojiImg('🧒'), runner.x - s / 2, S.H * 0.86 - runner.h - s * 0.95, s, s);
          }
          if (busy) return;
          // music
          beatT -= dt;
          if (beatT <= 0) { playBeat(); beatT += 60 / (104 + level * 60) / 2; }
          // new obstacles while children are there
          spawnT -= dt;
          if (spawnT <= 0 && ps.length) {
            spawn(S, ps);
            spawnT = 2.6 - 1.2 * level + rand(0, 0.6);
            if (round >= 3 && Math.random() < 0.3) g.timeout(() => { if (!busy) spawn(S, players(S)); }, 700);
          }
          obs.forEach((o) => {
            o.t += dt;
            o.x += o.dir * o.speed * dt;
            if (o.roll) o.spin += (o.dir * o.speed * dt) / (o.size * 0.5);
            if (o.hop > 0) o.hop = Math.max(0, o.hop - dt * 2.2);
            if (o.kind === 'ground') o.y = groundY - o.size * 0.42;
            // the cue, a moment before it reaches the first child
            if (!o.cued) {
              const ahead = ps.map((P) => (px(P) - o.x) * o.dir).filter((d) => d > 0);
              if (ahead.length && Math.min(...ahead) / o.speed < 1.2) {
                o.cued = true;
                cued++;
                if (cued <= 5 || cued % 4 === 0 || o.kind === 'fly') g.say(o.kind === 'fly' ? 'انزل!' : 'اقفز!');
                else Sound.tone({ freq: 700, slide: 1000, dur: 0.1, vol: 0.12, type: 'triangle' });
              }
            }
            // each child, as it passes them
            ps.forEach((P) => {
              const zone = Math.max(o.size * 0.45, sw(P) * 0.35);
              const d = (o.x - px(P)) * o.dir;
              let st = o.st.get(P.pid);
              if (!st) { st = { done: d > 0, ok: false, from: t }; o.st.set(P.pid, st); }
              if (st.done) return;
              if (-d / o.speed > WINDOW) { st.from = t; return; }
              if (o.kind === 'ground' ? jumped(P, st.from) : ducked(P)) st.ok = true;
              // a smaller child whose head is well below the flyer is safe anyway
              if (o.kind === 'fly' && headY(P) - o.y > sw(P) * 0.5) st.ok = true;
              // judged just after it passes the middle of the child (a late jump still counts until then)
              if (d > zone * 0.5) { st.done = true; result(o, P, st.ok, S); }
            });
            drawObstacle(o, ctx);
          });
          obs = obs.filter((o) => o.x > -o.size * 2 && o.x < S.W + o.size * 2);
          // a glowing ring at the feet (or above the head) of each child when something is close
          ps.forEach((P) => {
            const near = obs.find((o) => { const d = (px(P) - o.x) * o.dir; return d > 0 && d / o.speed < WINDOW; });
            if (!near) return;
            const x = px(P), y = near.kind === 'fly' ? headY(P) : groundY, r = sw(P) * 0.7;
            ctx.strokeStyle = near.kind === 'fly' ? 'rgba(120,200,255,.9)' : 'rgba(255,220,60,.95)';
            ctx.lineWidth = 6;
            ctx.beginPath(); ctx.ellipse(x, y, r * (1 + 0.1 * Math.sin(now / 70)), r * 0.28, 0, 0, 7); ctx.stroke();
          });
          drawBadges(S, ctx, ps);
        },
      });
    },
  });
})();
