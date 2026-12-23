/* 68 — صاروخ الفضاء: squat down again and again to fill your rocket with fuel, count down together — ٣، ٢، ١ —
   and JUMP to launch! Then fly through space catching stars with your hands (or by steering the rocket with your
   body) all the way to the Moon, Mars, Saturn and the stars. Every child in front of the camera has their own
   rocket with their own fuel gauge; a jump by anyone launches them all. Without a camera: tap to fill the fuel,
   tap to launch, and touch the stars. */
(() => {
  const { el, rand, Sound, FX, NUMS, arNum } = App;
  const TRIPS = [
    { go: 'هيا نطير إلى القمر!', at: 'وصلنا إلى القمر!', planet: 'moon' },
    { go: 'هيا نطير إلى المريخ!', at: 'وصلنا إلى المريخ!', planet: 'mars' },
    { go: 'هيا نطير إلى زحل!', at: 'وصلنا إلى زحل!', planet: 'saturn' },
    { go: 'هيا نطير إلى النجوم!', at: 'وصلنا إلى النجوم!', planet: 'stars' },
  ];
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
  const ease = (k) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, Math.min(r, w / 2, h / 2)); else ctx.rect(x, y, w, h);
  }

  App.register({
    id: 'camrocket',
    name: 'صاروخ الفضاء',
    emoji: '🚀',
    colors: ['#d9d2ff', '#8f7bff', '#4b3bbf'],
    bg: 'linear-gradient(180deg,#0b1340,#3a2a8c)',
    cat: 'camera',
    rank: 0.7,
    start(g) {
      let phase = 'wait', trip = 0, phaseT = 0, flyT = 0, FLY = 13, dark = 0, speed = 0, spawnT = 0, combo = 0;
      let firstFullT = 0, allFullT = 0, said = {}, partyDone = false, pumpT = 0, lastNum = 0;
      const rockets = new Map(); // pid -> rocket
      let stars = [];
      const field = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: rand(0.3, 1) }));
      const ask = el('button', 'mo-ask', '<span class="ic">🚀</span><span class="t">انزل للأسفل لتملأ الوقود!</span>');
      g.root.append(ask);
      let askSay = '', askShown = '';
      const setAsk = (ic, t, sayIt) => {
        askSay = t;
        if (askShown !== t) { askShown = t; ask.querySelector('.ic').textContent = ic; ask.querySelector('.t').textContent = t; }
        if (sayIt) g.say(t);
      };
      ask.addEventListener('click', () => { Sound.tap(); g.say(askSay); });
      const at = (x, y) => { const r = cam.wrap.getBoundingClientRect(); return [r.left + x, r.top + y]; };
      const touch = () => cam.mode === 'touch';
      const trp = () => TRIPS[trip % TRIPS.length];

      function players(S) {
        if (S.mode === 'touch') return [{ pid: 'touch', color: '#ff4fa0', virtual: true }];
        return S.people.filter((P) => P.ok && P.sh && P.sh.mid);
      }
      const size = (S) => Math.max(80, Math.min(270, S.H * 0.27));
      const padY = (S) => S.H - size(S) * 0.62;
      const flyY = (S) => S.H * 0.64;

      // one rocket per child, beside them
      function sync(S, ps, t, dt) {
        ps.forEach((P) => {
          let r = rockets.get(P.pid);
          if (!r) {
            const s = size(S);
            const flying = phase === 'lift' || phase === 'fly' || phase === 'arrive' || phase === 'party';
            r = { pid: P.pid, color: P.color || '#ff4fa0', x: P.virtual ? S.W / 2 : P.sh.mid.x, y: flying ? flyY(S) : padY(S), s, k: 1, fuel: flying ? 1 : 0, crouch: false, stars: 0, seen: t, shake: 0, flame: flying ? 1 : 0, full: flying };
            rockets.set(P.pid, r);
          }
          r.seen = t;
          r.P = P;
          let tx = r.x;
          if (P.virtual) { if (S.touches.length && (phase === 'fly' || phase === 'lift')) tx = S.touches[0].x; else if (phase !== 'fly') tx = S.W / 2; }
          else tx = P.sh.mid.x;
          if (phase !== 'arrive' && phase !== 'party') r.x += (tx - r.x) * Math.min(1, dt * 5);
        });
        rockets.forEach((r, pid) => { if (pid !== 'touch' && t - r.seen > 3) rockets.delete(pid); });
      }

      // ---- drawing
      function drawSpace(S, ctx, dt) {
        if (dark <= 0.01) return;
        ctx.fillStyle = `rgba(10,8,40,${dark})`;
        ctx.fillRect(0, 0, S.W, S.H);
        ctx.fillStyle = '#ffffff';
        field.forEach((f) => {
          f.y += dt * speed * f.z * 0.9;
          if (f.y > 1) { f.y -= 1; f.x = Math.random(); }
          ctx.globalAlpha = Math.min(1, dark * 1.4) * (0.45 + 0.55 * f.z);
          ctx.fillRect(f.x * S.W, f.y * S.H, 1.5 + f.z * 2, 1.5 + f.z * 2 + speed * f.z * 26);
        });
        ctx.globalAlpha = 1;
      }
      function drawPlanet(ctx, kind, x, y, r, now) {
        if (kind === 'mars') {
          const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
          gr.addColorStop(0, '#ffb38a'); gr.addColorStop(0.6, '#e0552b'); gr.addColorStop(1, '#8f2a10');
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
          ctx.fillStyle = 'rgba(120,30,10,.35)';
          [[-0.3, 0.2, 0.18], [0.35, -0.1, 0.12], [0.05, 0.45, 0.1], [-0.1, -0.45, 0.08]].forEach(([a, b, c]) => { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, c * r, 0, 7); ctx.fill(); });
          return;
        }
        const gl = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 1.4);
        gl.addColorStop(0, 'rgba(255,250,210,.5)'); gl.addColorStop(1, 'rgba(255,250,210,0)');
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, r * 1.4, 0, 7); ctx.fill();
        if (kind === 'stars') {
          ctx.drawImage(FX.emojiImg('🌟'), x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7);
          for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2 + now / 1800, s = r * 0.38;
            ctx.drawImage(FX.emojiImg('✨'), x + Math.cos(a) * r * 1.1 - s / 2, y + Math.sin(a) * r * 1.1 - s / 2, s, s);
          }
          return;
        }
        ctx.drawImage(FX.emojiImg(kind === 'moon' ? '🌕' : '🪐'), x - r, y - r, r * 2, r * 2);
      }
      function drawFlame(ctx, x, y, s, p, now) {
        if (p <= 0.02) return;
        const L = s * (0.35 + 0.75 * p) * (1 + 0.16 * Math.sin(now / 33) + 0.09 * Math.sin(now / 11));
        const w = s * 0.11 * (0.7 + 0.3 * p);
        const gr = ctx.createLinearGradient(x, y, x, y + L);
        gr.addColorStop(0, 'rgba(255,255,230,.95)'); gr.addColorStop(0.35, 'rgba(255,190,40,.9)'); gr.addColorStop(1, 'rgba(255,60,0,0)');
        ctx.fillStyle = gr;
        ctx.beginPath();
        ctx.moveTo(x - w, y);
        ctx.bezierCurveTo(x - w * 1.2, y + L * 0.45, x - w * 0.3, y + L * 0.8, x, y + L);
        ctx.bezierCurveTo(x + w * 0.3, y + L * 0.8, x + w * 1.2, y + L * 0.45, x + w, y);
        ctx.closePath(); ctx.fill();
      }
      function drawRocket(S, ctx, r, now) {
        const s = r.s * r.k, x = r.x + (r.shake ? (Math.random() - 0.5) * r.shake * s : 0), y = r.y;
        const gl = ctx.createRadialGradient(x, y, s * 0.1, x, y, s * 0.8);
        gl.addColorStop(0, rgba(r.color, 0.5)); gl.addColorStop(1, rgba(r.color, 0));
        ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, 7); ctx.fill();
        if (phase === 'fuel' || phase === 'count' || phase === 'jump' || phase === 'wait') {
          // the launch pad
          ctx.fillStyle = 'rgba(70,80,100,.8)';
          rrect(ctx, x - s * 0.5, y + s * 0.5, s, s * 0.14, s * 0.05); ctx.fill();
          ctx.fillStyle = '#ffd23f';
          for (let i = 0; i < 4; i++) { rrect(ctx, x - s * 0.44 + i * s * 0.24, y + s * 0.53, s * 0.12, s * 0.07, 2); ctx.fill(); }
        }
        drawFlame(ctx, x, y + s * 0.3, s, r.flame, now);
        ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI / 4);
        ctx.drawImage(FX.emojiImg('🚀'), -s / 2, -s / 2, s, s);
        ctx.restore();
      }
      function drawGauge(ctx, r, now) {
        const s = r.s, gw = Math.max(14, s * 0.14), gh = s * 0.8, gx = r.x + s * 0.48, gy = r.y - gh * 0.45;
        ctx.fillStyle = 'rgba(255,255,255,.9)'; rrect(ctx, gx - 4, gy - 4, gw + 8, gh + 8, gw); ctx.fill();
        ctx.fillStyle = 'rgba(40,30,90,.3)'; rrect(ctx, gx, gy, gw, gh, gw / 2); ctx.fill();
        const fh = gh * Math.min(1, r.fuel);
        if (fh > 1) {
          ctx.fillStyle = r.fuel >= 1 ? (Math.sin(now / 110) > 0 ? '#2fd07a' : '#9dffc8') : r.color;
          rrect(ctx, gx, gy + gh - fh, gw, fh, gw / 2); ctx.fill();
        }
        const e = s * 0.24;
        ctx.drawImage(FX.emojiImg('⛽'), gx + gw / 2 - e / 2, gy - e - 6, e, e);
      }
      function drawCount(S, ctx, r) {
        if (!r.stars) return;
        const s = r.s * r.k, fs = Math.round(Math.max(18, s * 0.22));
        const txt = arNum(r.stars), x = r.x, y = r.y - s * 0.78; // above the nose (the hands glow at the sides)
        ctx.font = `800 ${fs}px "Baloo Bhaijaan 2", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(txt).width + fs * 1.6;
        ctx.fillStyle = 'rgba(255,255,255,.92)'; rrect(ctx, x - w / 2, y - fs * 0.7, w, fs * 1.4, fs * 0.7); ctx.fill();
        ctx.drawImage(FX.emojiImg('⭐'), x - w / 2 + fs * 0.2, y - fs * 0.5, fs, fs);
        ctx.fillStyle = '#2a2257'; ctx.fillText(txt, x + fs * 0.45, y + 1);
      }
      function bigText(S, ctx, txt, k) {
        const m = Math.min(S.W, S.H);
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - k * 0.8);
        ctx.font = `800 ${Math.round(m * (0.24 + k * 0.08))}px "Baloo Bhaijaan 2", sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = m * 0.02; ctx.strokeStyle = '#2a2257'; ctx.fillStyle = '#fff';
        ctx.strokeText(txt, S.W / 2, S.H * 0.36); ctx.fillText(txt, S.W / 2, S.H * 0.36);
        ctx.restore();
      }

      // ---- the trip
      function startTrip() {
        phase = 'fuel'; phaseT = 0; firstFullT = 0; allFullT = 0; said = {}; partyDone = false; flyT = 0; stars = []; combo = 0;
        FLY = Math.min(18, 13 + trip);
        rockets.forEach((r) => { r.fuel = 0; r.full = false; r.stars = 0; r.k = 1; r.flame = 0; r.shake = 0; });
        g.progress(0, 10);
        setAsk('⛽', touch() ? 'المس الشاشة لتملأ الوقود!' : 'انزل للأسفل لتملأ الوقود!');
        g.say(trp().go + ' ' + askSay);
      }
      function addFuel(r, d, S) {
        if (r.full) return;
        r.fuel = Math.min(1, r.fuel + d);
        if (r.fuel >= 1) {
          r.full = true;
          if (!firstFullT) firstFullT = phaseT;
          Sound.good();
          const [x, y] = at(r.x + r.s * 0.55, r.y - r.s * 0.3);
          FX.burst(x, y, { count: 24, colors: ['#2fd07a', '#ffffff', '#ffe066', r.color], speed: 380 });
          if (!said.full) { said.full = 1; g.say('الوقود ممتلئ!'); }
        }
      }
      function launch(S) {
        phase = 'lift'; phaseT = 0;
        g.say('انطلق!');
        Sound.noise({ dur: 1.8, vol: 0.4, freq: 380, type: 'lowpass', attack: 0.05 });
        Sound.tone({ freq: 80, slide: 320, dur: 1.6, vol: 0.18, type: 'sawtooth' });
        rockets.forEach((r) => {
          r.y0 = r.y; r.shake = 0; r.flame = 1;
          const [x, y] = at(r.x, r.y + r.s * 0.6);
          FX.burst(x, y, { count: 34, colors: ['#ffffff', '#e6e6e6', '#c8c8c8', '#ffd27a'], speed: 420 });
        });
        setAsk('🚀', touch() ? 'المس النجوم!' : 'اجمع النجوم بيديك!');
      }
      function collect(st, pid, S) {
        st.dead = true;
        let r = pid != null ? rockets.get(pid) : null;
        if (!r) {
          let best = Infinity;
          rockets.forEach((q) => { const d = Math.abs(q.x - st.x); if (d < best) { best = d; r = q; } });
        }
        if (r) r.stars += st.pts;
        combo++;
        Sound.tone({ freq: 700 + (combo % 8) * 90, slide: 1400 + (combo % 8) * 90, dur: 0.16, vol: 0.16, type: 'triangle' });
        const [x, y] = at(st.x, st.y);
        FX.burst(x, y, { count: st.pts > 1 ? 28 : 12, colors: ['#ffd23f', '#fff6a8', '#ffffff', r ? r.color : '#ffd23f'], speed: 380 });
        if (st.pts > 1) { FX.floatUp(x, y, ['⭐'], 3); Sound.sparkle(); }
        if (combo === 5 || combo % 12 === 0) g.say(g.cheer());
      }

      const cam = App.Motion.start(g, {
        body: () => phase === 'fuel' || phase === 'count' || phase === 'jump',
        needPose: true,
        onReady() { startTrip(); },
        onFrame(dt, S, ctx, now) {
          if (phase === 'wait') return;
          const t = now / 1000;
          const ps = players(S);
          sync(S, ps, t, dt);
          const R = [...rockets.values()];
          const s = size(S);
          R.forEach((r) => { r.s = s; });
          phaseT += dt;

          if (phase === 'fuel') {
            dark = Math.max(0, dark - dt * 0.8); speed = Math.max(0, speed - dt);
            if (!ps.length) { setAsk('🧍', 'قف أمام الكاميرا!'); phaseT -= dt; }
            else setAsk('⛽', touch() ? 'المس الشاشة لتملأ الوقود!' : 'انزل للأسفل لتملأ الوقود!');
            R.forEach((r) => {
              r.y = padY(S); r.flame = 0; r.shake = 0;
              const P = r.P;
              if (!P || t - r.seen > 0.2) return;
              if (P.virtual) { if (S.taps.length) { addFuel(r, 0.2, S); Sound.tone({ freq: 300 + r.fuel * 500, slide: 450 + r.fuel * 600, dur: 0.12, vol: 0.16, type: 'triangle' }); } return; }
              const before = r.fuel;
              if (P.is.crouch && !r.crouch) { addFuel(r, 0.22, S); Sound.tone({ freq: 300 + r.fuel * 500, slide: 450 + r.fuel * 600, dur: 0.14, vol: 0.18, type: 'triangle' }); }
              if (P.is.crouch) addFuel(r, dt * 0.25, S);
              if (P.events.jump) addFuel(r, 0.12, S);
              if (phaseT > 16 && P.energy > 0.25) addFuel(r, dt * 0.1, S);
              r.crouch = !!P.is.crouch;
              if (r.fuel > before && !r.full) {
                pumpT -= dt;
                if (pumpT <= 0) { pumpT = 0.16; Sound.tone({ freq: 220 + r.fuel * 400, dur: 0.06, vol: 0.08, type: 'sine' }); }
              }
            });
            if (!touch() && ps.length) {
              if (phaseT > 8 && !said.h1 && R.some((r) => !r.full)) { said.h1 = 1; g.say('انزل للأسفل واجلس صغيراً!'); }
              if (phaseT > 17 && !said.h2 && R.some((r) => !r.full)) { said.h2 = 1; g.say('هيا… تحرّك، أنت تستطيع!'); }
            }
            const allFull = R.length && R.every((r) => r.full);
            if (!allFull) allFullT = 0; else if (!allFullT) allFullT = phaseT;
            if ((allFull && phaseT - allFullT > 1.4) || (firstFullT && phaseT - firstFullT > 6)) {
              R.forEach((r) => { if (!r.full) { r.fuel = 1; r.full = true; } });
              phase = 'count'; phaseT = 0; lastNum = 0;
              setAsk('🚀', 'استعد للانطلاق!', true);
            }
          } else if (phase === 'count') {
            // استعد للانطلاق! … ثلاثة، اثنان، واحد
            const n = phaseT < 1.6 ? 0 : 3 - Math.floor(phaseT - 1.6);
            if (n !== lastNum && n >= 1 && n <= 3) { lastNum = n; g.say(NUMS[n]); Sound.tone({ freq: 440, dur: 0.15, vol: 0.2, type: 'triangle' }); }
            R.forEach((r) => { r.y = padY(S); r.shake = 0.01 + 0.012 * Math.max(0, 3 - n); r.flame = 0.12 + 0.05 * Math.max(0, 3 - n); });
            if (phaseT >= 4.6) {
              phase = 'jump'; phaseT = 0;
              Sound.tone({ freq: 880, dur: 0.3, vol: 0.22, type: 'triangle' });
              setAsk('⬆️', touch() ? 'المس الشاشة لتنطلق!' : 'اقفز!', true);
            }
          } else if (phase === 'jump') {
            R.forEach((r) => { r.y = padY(S); r.shake = 0.05; r.flame = 0.3 + 0.1 * Math.sin(now / 60); });
            const go = touch() ? S.taps.length > 0
              : !!(S.events.jump || S.is.air || (phaseT > 8 && (S.energy > 0.45 || S.is.up)));
            if (go) launch(S);
            else if (phaseT > 4 && !said.j1 && !touch()) { said.j1 = 1; g.say('اقفز عالياً!'); }
            else if (phaseT > 12 && !said.j2) { said.j2 = 1; g.say(askSay); }
          } else if (phase === 'lift') {
            const k = Math.min(1, phaseT / 1.5);
            dark = Math.max(dark, 0.62 * k); speed = 0.7 * k;
            R.forEach((r) => { r.y = (r.y0 != null ? r.y0 : padY(S)) + (flyY(S) - (r.y0 != null ? r.y0 : padY(S))) * ease(k); r.flame = 1; });
            if (k >= 1) { phase = 'fly'; phaseT = 0; spawnT = 0.3; }
          } else if (phase === 'fly') {
            flyT += dt;
            speed += (1 - speed) * Math.min(1, dt);
            R.forEach((r, i) => { r.y = flyY(S) + Math.sin(t * 2.2 + i) * r.s * 0.05; r.flame = 0.85 + 0.15 * Math.sin(now / 50); });
            if (phaseT > 1.2 && !said.f1) { said.f1 = 1; g.say(askSay); }
            spawnT -= dt;
            if (spawnT <= 0 && flyT < FLY - 1.2) {
              spawnT = rand(0.42, 0.75);
              const sz = Math.max(42, Math.min(110, S.H * 0.09));
              let x = rand(S.W * 0.08, S.W * 0.92);
              if (R.length && Math.random() < 0.65) { const r = R[Math.floor(Math.random() * R.length)]; x = Math.max(S.W * 0.08, Math.min(S.W * 0.92, r.x + rand(-1.3, 1.3) * r.s)); }
              const gold = Math.random() < 0.14;
              stars.push({ x, y: -sz, vy: S.H * rand(0.2, 0.3) * (1 + trip * 0.06), size: gold ? sz * 1.3 : sz, pts: gold ? 3 : 1, e: gold ? '🌟' : '⭐', spin: rand(0, 6) });
            }
            g.progress(Math.min(10, Math.floor((flyT / FLY) * 10)), 10);
            if (flyT >= FLY) {
              phase = 'arrive'; phaseT = 0;
              R.forEach((r) => { r.x0 = r.x; r.y0 = r.y; });
              Sound.tone({ freq: 520, slide: 1040, dur: 0.6, vol: 0.18, type: 'triangle' });
            }
          } else if (phase === 'arrive' || phase === 'party') {
            speed = Math.max(0.05, speed - dt * 0.8);
          }

          // the scene
          drawSpace(S, ctx, dt);
          if (phase === 'fly' || phase === 'arrive' || phase === 'party') {
            const prog = phase === 'fly' ? Math.min(1, flyT / FLY) : 1;
            const pr = S.H * (0.05 + 0.2 * prog * prog), px = S.W / 2, py = S.H * 0.04 + pr * 1.05;
            drawPlanet(ctx, trp().planet, px, py, pr, now);
            if (phase === 'arrive') {
              const k = Math.min(1, phaseT / 1.8), n = R.length;
              R.forEach((r, i) => {
                if (r.x0 == null) { r.x0 = r.x; r.y0 = r.y; }
                const tx = px + (i - (n - 1) / 2) * r.s * 0.6, ty = py + pr * 0.95;
                r.x = r.x0 + (tx - r.x0) * ease(k); r.y = r.y0 + (ty - r.y0) * ease(k); r.k = 1 - 0.45 * ease(k); r.flame = 1 - 0.7 * k;
              });
              if (k >= 1 && !partyDone) {
                partyDone = true; phase = 'party';
                g.celebrate({ emoji: '🧑‍🚀', text: trp().at, say: trp().at, fireworks: true, then: () => { trip++; startTrip(); } });
              }
            }
          }
          // stars to catch
          stars.forEach((st) => {
            st.y += st.vy * dt * (0.6 + 0.4 * speed);
            st.spin += dt * 2;
            if (phase === 'fly' || phase === 'arrive') {
              const hit = S.pokers.find((h) => Math.hypot(h.x - st.x, h.y - st.y) < st.size * 0.6 + 24);
              if (hit) collect(st, hit.pid != null ? hit.pid : null, S);
              else { const r = R.find((q) => Math.hypot(q.x - st.x, q.y - st.y) < q.s * q.k * 0.42 + st.size * 0.35); if (r) collect(st, r.pid, S); }
            }
            if (st.dead) return;
            ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(Math.sin(st.spin) * 0.3);
            ctx.drawImage(FX.emojiImg(st.e), -st.size / 2, -st.size / 2, st.size, st.size);
            ctx.restore();
          });
          stars = stars.filter((st) => !st.dead && st.y < S.H + st.size);
          R.forEach((r) => {
            drawRocket(S, ctx, r, now);
            if (phase === 'fuel' || phase === 'count' || phase === 'jump') drawGauge(ctx, r, now);
            if (phase === 'fly' || phase === 'arrive' || phase === 'party') drawCount(S, ctx, r);
          });
          if (phase === 'count' && phaseT >= 1.6) { const n = 3 - Math.floor(phaseT - 1.6); if (n >= 1) bigText(S, ctx, arNum(n), (phaseT - 1.6) % 1); }
          if (phase === 'lift' && phaseT < 1) bigText(S, ctx, 'انطلق!', phaseT);
        },
      });
    },
  });
})();
