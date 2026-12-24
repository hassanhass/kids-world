/* 88 — الكرة بيننا: two players, one on each side. They throw something to each other and count to ten together;
   at ten there is a surprise. Nobody can drop it and nobody loses. */
(() => {
  const { pick, rand, Sound, Voice, SFX, FX, Girls: G } = App;
  const { TAU, clamp, lerp, star } = App.Doll.util, { lg, rr, PAINT: P, Puffs, GUESTS } = G;
  const N = 10;

  const THINGS = [
    { k: 'ball', say: 'ارميا الكرة، ونعدّ معاً إلى عشرة!', T: 1.05, up: 0.62, emoji: '⚽', cheer: 'عشر رميات! أنتما فريق رائع!' },
    { k: 'egg', say: 'بيضة! ارمياها بلطف، فقد يخرج منها أحد!', T: 1.25, up: 0.5, emoji: '🐥', cheer: 'خرج كتكوت صغير!' },
    { k: 'balloon', say: 'بالون! يكبر مع كل رمية!', T: 1.7, up: 0.44, emoji: '🎈', cheer: 'بوم! كل هذه المفاجآت لكما!' },
    { k: 'gift', say: 'هدية! ماذا في داخلها؟ نعدّ إلى عشرة لنفتحها!', T: 1.2, up: 0.56, emoji: '🎁', cheer: 'مفاجأة! هدية لكما!' },
  ];
  const PAIRS = [['bear', 'bunny'], ['fox', 'cat'], ['panda', 'koala']];
  const NAMES = { bear: 'الدب', bunny: 'الأرنب', fox: 'الثعلب', cat: 'القطة', panda: 'الباندا', koala: 'الكوالا' };
  const LINE = '#5b2a5e';

  // ---------- what flies; radius about 60, n = how many throws it has had ----------
  const DRAW = {
    ball(c, n) {
      const cs = ['#ff5f6d', '#fff', '#3fa0ff', '#fff', '#ffcf3a', '#fff'];
      cs.forEach((k, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 58, (i * TAU) / 6, ((i + 1) * TAU) / 6); c.closePath(); c.fillStyle = n >= N ? (i % 2 ? '#fff3b0' : '#ffc42e') : k; c.fill(); });
      c.beginPath(); c.arc(0, 0, 58, 0, TAU); c.lineWidth = 6; c.strokeStyle = LINE; c.stroke(); c.beginPath(); c.arc(0, 0, 11, 0, TAU); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-22, -30, 15, 8, -0.7, 0, TAU); c.fill();
    },
    egg(c, n, half) { // half: -1 = the top part only, 1 = the bottom part only (after hatching)
      const edge = () => { c.moveTo(-52, 8); for (let i = 1; i < 8; i++) c.lineTo(-52 + i * 13, i % 2 ? -8 : 12); c.lineTo(52, 8); };
      c.save(); if (half) { c.beginPath(); edge(); c.lineTo(80, half * 100); c.lineTo(-80, half * 100); c.closePath(); c.clip(); }
      c.beginPath(); c.moveTo(0, -72); c.bezierCurveTo(40, -72, 56, -14, 52, 14); c.bezierCurveTo(48, 52, 24, 62, 0, 62); c.bezierCurveTo(-24, 62, -48, 52, -52, 14); c.bezierCurveTo(-56, -14, -40, -72, 0, -72); c.closePath();
      c.fillStyle = lg(c, -40, -60, 40, 60, '#fffdf4', '#ffe9c4', '#ffd59a'); c.fill(); c.save(); c.clip(); c.fillStyle = '#ffb86b'; for (const [x, y, r] of [[-24, -30, 9], [22, -44, 7], [30, 4, 10], [-32, 24, 8], [2, 38, 9], [4, -8, 6]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore();
      c.lineWidth = 6; c.strokeStyle = '#9a6530'; c.stroke();
      if (half) { c.beginPath(); edge(); c.stroke(); } else if (n >= 3) { c.lineWidth = 4.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-14, -34); c.lineTo(-4, -20); c.lineTo(-14, -8); if (n >= 6) { c.lineTo(0, 4); c.lineTo(-8, 18); c.moveTo(-4, -20); c.lineTo(12, -26); c.lineTo(22, -14); } if (n >= 8) { c.moveTo(0, 4); c.lineTo(18, 8); c.lineTo(26, 24); c.lineTo(40, 20); } c.stroke(); }
      c.restore();
    },
    balloon(c, n) {
      const k = 0.72 + n * 0.075; c.save(); c.scale(k, k);
      c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 66); c.quadraticCurveTo(14, 84, 0, 104); c.stroke();
      c.beginPath(); c.moveTo(0, 62); c.lineTo(-11, 78); c.lineTo(11, 78); c.closePath(); c.fillStyle = '#e8386f'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#a81f4c'; c.lineJoin = 'round'; c.stroke();
      c.beginPath(); c.moveTo(0, 66); c.bezierCurveTo(-34, 48, -58, 10, -54, -18); c.bezierCurveTo(-48, -84, 48, -84, 54, -18); c.bezierCurveTo(58, 10, 34, 48, 0, 66); c.closePath();
      const q = c.createRadialGradient(-20, -36, 4, 0, -10, 78); q.addColorStop(0, '#fff'); q.addColorStop(0.22, '#ff9cc4'); q.addColorStop(1, '#f0427f'); c.fillStyle = q; c.fill(); c.stroke();
      c.fillStyle = '#7a1238'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 15, -14, 4.6, n > 7 ? 8 : 6, 0, 0, TAU); c.fill(); } c.lineWidth = 4; c.lineCap = 'round'; c.strokeStyle = '#7a1238'; c.beginPath(); if (n > 7) c.ellipse(0, 10, 6, 7, 0, 0, TAU); else c.arc(0, 0, 9, 0.3, 2.84); c.stroke();
      c.restore();
    },
    gift(c, n, half) {
      if (half !== -1) { rr(c, -46, -20, 92, 74, 9); c.fillStyle = lg(c, -46, 0, 46, 0, '#7c5cff', '#a48bff', '#6a49ee'); c.fill(); c.lineWidth = 6; c.strokeStyle = '#3f2a94'; c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(-11, -18, 22, 70); c.lineWidth = 4; c.strokeStyle = '#c98a10'; c.beginPath(); c.moveTo(-11, -18); c.lineTo(-11, 52); c.moveTo(11, -18); c.lineTo(11, 52); c.stroke(); }
      if (half !== 1) { rr(c, -54, -42, 108, 28, 8); c.fillStyle = lg(c, -54, 0, 54, 0, '#8f73ff', '#b9a5ff', '#7a58f6'); c.fill(); c.lineWidth = 6; c.strokeStyle = '#3f2a94'; c.stroke(); c.fillStyle = '#ffd23f'; c.fillRect(-13, -40, 26, 24); c.lineWidth = 5; c.strokeStyle = '#c98a10'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -44); c.bezierCurveTo(s * 14, -78, s * 50, -78, s * 40, -54); c.bezierCurveTo(s * 34, -42, s * 12, -42, 0, -44); c.closePath(); c.fill(); c.stroke(); } }
    },
  };

  App.register({
    id: 'ball', name: 'الكرة بيننا', emoji: '⚽', colors: ['#bdf0ff', '#53b8f5', '#2473c9'], bg: '#bfeaff', cat: 'together', rank: 1,
    start(g) {
      const tip = App.el('button', 'q-bubble', '<span class="t"></span>'), words = tip.firstChild; g.root.append(tip);
      let round = Math.floor(Math.random() * THINGS.length), T = THINGS[round], n = 0, side = 0, u = -1, end = -1, spin = 0, hint = 0, wait = 0;
      const puffs = new Puffs(200), stars = Array(N).fill(0);
      let who = [];
      const cast = () => { const [a, b] = PAIRS[round % PAIRS.length]; who = [a, b].map((k, i) => ({ o: GUESTS.find((x) => x.k === k), i, tilt: 0, lx: i ? -0.6 : 0.6, ly: 0, mouth: 0, happy: 0, aL: 0.5, aR: 0.5, y: 0, v: 0, sq: 0, up: 0 })); };
      const title = () => { words.textContent = T.say.split('!')[0] + '!'; };

      const S = G.stage(g, {
        layout(S) {
          S.gy = S.H - S.bot - S.min * 0.1;
          S.k = Math.min((S.H * 0.5) / 440, (S.W * 0.34) / 270);
          S.px = [Math.max(S.W * 0.17, 146 * S.k), S.W - Math.max(S.W * 0.17, 146 * S.k)];
          S.py = S.gy - 338 * S.k;
          const low = Math.min(S.top + S.min * 0.3, S.py - 60 * S.k), r = low < S.py - 230 * S.k ? S.W * 0.42 : Math.max(S.W * 0.2, (S.px[1] - S.px[0]) / 2 - 112 * S.k); // ten stars on a bow between the two
          S.star = stars.map((_, i) => { const e = (i / (N - 1)) * 2 - 1; return [S.W / 2 + e * r, low - (1 - e * e) * S.min * (S.land ? 0.13 : 0.08)]; });
          S.sr = Math.min(S.min * 0.042, (r * 2) / N / 2.25);
        },
        back(c, S) {
          const { W, H } = S, y = S.gy;
          P.sky(c, W, H, '#8fdcff', '#d8f5ff', '#fdf7dc');
          const q = c.createRadialGradient(W * 0.5, S.top, 0, W * 0.5, S.top, S.min * 0.7); q.addColorStop(0, 'rgba(255,250,205,.95)'); q.addColorStop(1, 'rgba(255,250,205,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
          for (const [x, h, r] of [[0.14, 0.3, 0.05], [0.84, 0.24, 0.06], [0.62, 0.42, 0.035], [0.32, 0.45, 0.03]]) P.cloud(c, W * x, H * h, S.min * r, 'rgba(255,255,255,.85)');
          P.hill(c, W, H, (y - S.min * 0.16) / H, 0.05, '#a6e59a'); P.hill(c, W, H, (y - S.min * 0.08) / H, -0.04, '#7fd37c');
          c.fillStyle = lg(c, 0, y - S.min * 0.06, 0, H, '#74cc70', '#4fae5b'); c.fillRect(0, y - S.min * 0.04, W, H);
          for (let i = 0; i < 34; i++) { const x = P.rnd(i) * W, yy = y + P.rnd(i + 90) * (H - y), s = S.min * 0.008 * (1 + P.rnd(i + 40)); c.fillStyle = ['#fff', '#ffe27a', '#ffb3d1'][i % 3]; for (let j = 0; j < 5; j++) { c.beginPath(); c.arc(x + Math.cos(j * 1.257) * s, yy + Math.sin(j * 1.257) * s, s * 0.7, 0, TAU); c.fill(); } c.fillStyle = '#f0a020'; c.beginPath(); c.arc(x, yy, s * 0.6, 0, TAU); c.fill(); }
          [['#5aa9ff', '#cfe6ff'], ['#ff7fb0', '#ffd9e8']].forEach(([a, b], i) => { for (const [r, col] of [[1, a], [0.84, b], [0.68, a], [0.5, b]]) { c.fillStyle = col; c.beginPath(); c.ellipse(S.px[i], y, 165 * S.k * r, 42 * S.k * r, 0, 0, TAU); c.fill(); } });
        },
        down(p) {
          if (end >= 0 || !who.length) return;
          const s = p.x < S.W / 2 ? 0 : 1, a = who[s];
          a.v = 420; hint = 0; wait = 0;
          if (u < 0 && side === s) toss();
          else if (u > 0.62 && side !== s) { land(); if (end < 0) toss(); } // straight back, before it has landed
          else { Sound.blip(s ? 620 : 520, 0.1); a.happy = 0.6; }
        },
        tick(dt) {
          spin += dt * (u >= 0 ? (side ? -7 : 7) : 0) * (T.k === 'balloon' || T.k === 'egg' ? 0.12 : T.k === 'gift' ? 0.35 : 1);
          if (u < 0 && T.k !== 'ball') spin *= 1 - Math.min(1, dt * 6);
          if (u >= 0) { u += dt / T.T; if (u >= 1) land(); }
          else if (end < 0) { wait += dt; if (wait > 5.5) { wait = -4; hint = 4; g.say(`الدور لك! المس ${NAMES[who[side ? 1 : 0].o.k]}!`); } }
          hint = Math.max(0, hint - dt);
          for (const a of who) {
            const has = u < 0 && side === a.i && end < 0, coming = u >= 0 && side !== a.i, want = has ? 0.95 : coming ? 1.9 : end >= 0 ? 2.5 : a.up > 0 ? 2.6 : 0.5;
            a.up = Math.max(0, a.up - dt); a.aL += (want - a.aL) * Math.min(1, dt * 11); a.aR = a.aL; a.happy = Math.max(0, a.happy - dt); a.sq += (0 - a.sq) * Math.min(1, dt * 8);
            a.mouth += ((coming || end >= 0 ? 0.8 : has ? 0.3 : 0) - a.mouth) * Math.min(1, dt * 9);
            const b = where(); a.lx = clamp((b.x - S.px[a.i]) / (S.W * 0.4), -1, 1); a.ly = clamp((b.y - S.py) / (S.H * 0.3), -1, 1);
            a.v -= 2400 * dt; a.y += a.v * dt; if (a.y < 0) { a.y = 0; a.v = end >= 0 ? 380 + a.i * 60 : Math.max(0, -a.v * 0.25 - 60); }
          }
          stars.forEach((v, i) => { stars[i] = lerp(v, i < n ? 1 : 0, Math.min(1, dt * 7)); });
          if (end >= 0) { const was = end; end += dt; if (was < 1 && end >= 1) burst(); }
          puffs.step(dt);
        },
        draw(c) {
          stars.forEach((v, i) => { // the bow of stars counts the throws
            const [x, y] = S.star[i], r = S.sr * (1 + 0.35 * Math.sin(Math.min(1, v) * Math.PI) + (i === n - 1 ? 0.12 : 0));
            star(c, x, y, r * 1.25, 0.56); c.lineJoin = 'round'; c.lineWidth = r * 0.36; c.strokeStyle = v > 0.5 ? '#e39212' : 'rgba(90,130,170,.55)'; c.stroke(); c.fillStyle = v > 0.5 ? '#ffd84a' : 'rgba(255,255,255,.85)'; c.fill();
            c.fillStyle = v > 0.5 ? '#7a4a10' : 'rgba(70,100,140,.75)'; c.font = `800 ${r * 1.02}px "Baloo Bhaijaan 2", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(App.arNum(i + 1), x, y + r * 0.1);
          });
          for (const a of who) {
            const x = S.px[a.i], y = S.py - a.y * S.k * 0.35;
            c.fillStyle = 'rgba(30,70,40,.22)'; c.beginPath(); c.ellipse(x, S.gy + 6 * S.k, (92 - Math.min(40, a.y * 0.12)) * S.k, 17 * S.k, 0, 0, TAU); c.fill();
            c.save(); c.translate(x, y + 338 * S.k); c.scale(S.k * (1 + a.sq * 0.1), S.k * (1 - a.sq * 0.1)); c.translate(0, -338); G.plush(c, a, S.t); c.restore();
          }
          const b = where();
          if (end < 0 || end < 1) {
            const k = S.k * (end >= 0 ? 1.15 + end * 0.5 : 1), sh = end >= 0 ? Math.sin(end * 60) * 5 * end : 0;
            if (u >= 0) { c.fillStyle = 'rgba(30,70,40,.16)'; c.beginPath(); c.ellipse(b.x, S.gy + 8 * S.k, 48 * S.k * (1 - b.h * 0.45), 11 * S.k, 0, 0, TAU); c.fill(); }
            c.save(); c.translate(b.x + sh * S.k, b.y); c.scale(k, k); c.rotate(spin); DRAW[T.k](c, n); c.restore();
            if (u < 0 && end < 0) { const a = who[side]; c.save(); c.translate(S.px[side], S.py - a.y * S.k * 0.35); c.scale(S.k, S.k); for (const s of [-1, 1]) G.paw(c, s * (T.k === 'balloon' ? 40 + n * 4 : 54), 196, a); c.restore(); }
          } else after(c, b);
          if (hint > 0) G.hand(c, S.t, S.min * 0.13, S.px[side], S.py + 120 * S.k);
          puffs.draw(c);
        },
      });

      // where the thing is now: in somebody's paws, in the air, or in the middle at the end
      function where() {
        const hold = S.py + 178 * S.k, mid = S.H * 0.52;
        if (end >= 0) { const e = Math.min(1, end * 1.8), q = e * e * (3 - 2 * e); return { x: lerp(S.px[side], S.W / 2, q), y: lerp(hold, mid, q), h: 0 }; }
        if (u < 0) return { x: S.px[side], y: hold - who[side].y * S.k * 0.35, h: 0 };
        const h = 4 * u * (1 - u), wob = T.k === 'balloon' ? Math.sin(u * 14) * 9 * S.k : 0;
        return { x: lerp(S.px[side], S.px[1 - side], u), y: hold - h * Math.min(S.H * T.up * 0.62, hold - S.top - S.min * 0.24) + wob, h };
      }
      function toss() {
        const a = who[side]; u = 0; a.up = 0.35; a.v = 520; a.happy = 0.5;
        Sound.tone({ freq: 330, slide: 760, dur: 0.22, vol: 0.13 }); if (T.k === 'balloon') Sound.noise({ dur: 0.4, vol: 0.05, freq: 900, q: 0.6 });
      }
      function land() {
        side = 1 - side; u = -1; n++; wait = 0;
        const a = who[side], b = where(); a.sq = 1; a.happy = 1;
        if (T.k === 'ball') { Sound.tone({ freq: 190, slide: 110, dur: 0.16, vol: 0.3 }); } else if (T.k === 'egg') Sound.tone({ freq: 700, slide: 900, dur: 0.07, vol: 0.12, type: 'triangle' }); else if (T.k === 'balloon') Sound.tone({ freq: 260 + n * 24, slide: 330 + n * 30, dur: 0.18, vol: 0.14 }); else Sound.noise({ dur: 0.12, vol: 0.16, freq: 2400, q: 1.4 });
        if (T.k === 'egg' && (n === 3 || n === 6 || n === 8)) Sound.noise({ dur: 0.06, vol: 0.3, freq: 3600, q: 1.2, delay: 0.1 });
        G.chime([60, 62, 64, 65, 67, 69, 71, 72, 74, 76][n - 1], 0.16, 0.03);
        for (let i = 0; i < 8; i++) puffs.add({ kind: 'star', x: b.x, y: b.y, vx: rand(-190, 190), vy: rand(-220, 40), g: 420, r: rand(5, 11) * S.k * 1.4, col: pick(['#ffe27a', '#fff', '#ff9ccb', '#9fd8ff']), life: rand(0.5, 0.9), vr: rand(-5, 5) });
        g.say(App.NUMS[n]);
        if (n >= N) { end = 0; g.timeout(() => Sound.tone({ freq: 220, slide: 880, dur: 0.9, vol: 0.12 }), 100); }
      }
      // ten: the surprise in the middle
      function burst() {
        const x = S.W / 2, y = S.H * 0.52, r = g.root.getBoundingClientRect();
        G.sparks(puffs, x, y, 40, S.k * 1.6, 420);
        if (T.k === 'balloon') { Sound.noise({ dur: 0.16, vol: 0.5, freq: 1400, q: 0.5 }); Sound.tone({ freq: 160, slide: 60, dur: 0.2, vol: 0.4 }); } else if (T.k === 'egg') { Sound.noise({ dur: 0.1, vol: 0.4, freq: 3200, q: 1 }); g.timeout(() => { if (!SFX.play('chick', { vol: 0.9 })) Sound.blip(1500, 0.2); }, 350); } else Sound.sparkle();
        const em = { ball: ['⭐', '🏆', '🎉'], egg: ['🌼', '💛', '✨'], balloon: ['🍬', '🍭', '⭐', '🎉'], gift: ['🧸', '🚗', '🪁', '🎺', '🎨'] }[T.k];
        FX.burst(r.left + x, r.top + y, { emojis: em, count: 16, speed: 620, g: 620 }); FX.confetti(70); if (T.k === 'ball') FX.fireworks(3);
        const my = T;
        g.timeout(() => g.celebrate({ emoji: my.emoji, text: 'فريق رائع!', say: my.cheer, then: next }), 1500);
      }
      function after(c, b) {
        const e = end - 1, k = S.k * 1.65, hop = Math.abs(Math.sin(e * 5)) * 26 * S.k;
        if (T.k === 'egg') {
          for (const h of [-1, 1]) { c.save(); c.translate(b.x + h * 26 * k * Math.min(1, e * 2), b.y + (h < 0 ? -Math.min(1, e * 1.4) * 150 : 40) * k * 0.6); c.scale(k, k); c.rotate(h < 0 ? -e * 2.2 : 0.06); if (h > 0 || e < 1.1) DRAW.egg(c, 9, h); c.restore(); }
          const s = 118 * k * Math.min(1, e * 3); c.drawImage(FX.emojiImg('🐥'), b.x - s / 2, b.y - s * 0.62 - hop, s, s);
        } else if (T.k === 'gift') {
          c.save(); c.translate(b.x, b.y + 30 * k); c.scale(k, k); DRAW.gift(c, 9, 1); c.restore(); if (e < 1.2) { c.save(); c.translate(b.x + e * 160 * k, b.y - Math.sin(Math.min(1, e) * 2.4) * 190 * k); c.rotate(e * 4); c.scale(k, k); DRAW.gift(c, 9, -1); c.restore(); }
          const s = 110 * k * Math.min(1, e * 3); c.drawImage(FX.emojiImg('🧸'), b.x - s / 2, b.y - s * 0.75 - hop, s, s);
        } else if (T.k === 'ball') { c.save(); c.translate(b.x, b.y - hop); c.scale(k, k); c.rotate(e * 3); DRAW.ball(c, N); c.restore(); }
      }
      function next() { round++; T = THINGS[round % THINGS.length]; n = 0; end = -1; u = -1; spin = 0; wait = 0; side = round % 2; cast(); title(); App.anim(tip, 'pulse', 500); g.say(T.say); }

      cast(); title(); side = round % 2;
      tip.addEventListener('click', () => { Sound.tap(); g.say(T.say); });
      App.popIn(tip);
      g.timeout(() => { if (!n) g.say(T.say); }, 400);
      S.size(); S.run();
    },
  });
})();
