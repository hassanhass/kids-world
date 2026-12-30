/* 96 — مغسلة السيارات: muddy vehicles with faces come in; the hose washes the mud off, the sponge makes foam, the hose rinses it,
   the towel makes everything shine, and the clean car honks and drives on. Every tool always works, in any order; the next useful one is offered. */
(() => {
  const { rand, pick, shuffle, Sound, FX, SFX, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, ease } = App.Doll.util, { lg, rr, PAINT: P } = G, { Layer, VEH, foam, oval, dot, ink } = K;

  const COME = { car: 'جاءت السيارة الحمراء!', bus: 'جاءت الحافلة!', fire: 'جاءت سيارة الإطفاء!', police: 'جاءت سيارة الشرطة!', ambulance: 'جاءت سيارة الإسعاف!', tractor: 'جاء الجرّار!' };
  const STEP = {
    mud: { tool: 'hose', say: 'رشّ الماء على الطين!' }, film: { tool: 'sponge', say: 'افرك بالإسفنجة والصابون!' },
    suds: { tool: 'hose', say: 'اشطف الرغوة بالماء!' }, wet: { tool: 'towel', say: 'والآن جفّف بالمنشفة!' },
  };
  const NEXT = { mud: 'film', film: 'suds', suds: 'wet' }, FOAMS = ['#ffffff', '#ffd3e8', '#cdedff', '#e6d9ff'], BROWN = ['#7d5533', '#8f653c', '#6d4728'];

  App.register({
    id: 'carwash', name: 'مغسلة السيارات', emoji: '🚗', colors: ['#c9f0ff', '#4cb8f0', '#1d78b8'], bg: '#c4ecff', cat: 'clean', rank: 1,
    start(g) {
      g.root.classList.add('kb');
      const N = 3, puffs = new G.Puffs(320), water = K.hum(g, { freq: 1700, q: 0.45, vol: 0.2 }), rubbing = K.hum(g, { freq: 760, q: 1.1, vol: 0.14 }), motor = K.hum(g, { kind: 'motor', freq: 62, cut: 300, vol: 0.09 });
      let order = [], no = 0, k = 'car', V = {}, M, L = {}, step = '', tool = 'hose', mode = 'in', x = 0, tm = 0, col = '#fff', shine = -1, busy = true, hint = 0, tick = 0, giggle = 0, fades = [], roll = 0, wetness = 0, brown = 0, work = 0, first = true;

      const T = G.tray(g, [{ k: 'hose', n: 'الماء', draw: K.TOOL.hose }, { k: 'sponge', n: 'الإسفنجة', draw: (c) => K.TOOL.sponge(c, { wet: true }) }, { k: 'towel', n: 'المنشفة', draw: K.TOOL.towel }], (it) => { hold(it.k); Sound.tap(); poke(); });
      const hold = (t) => { tool = t; T.select(t); T.hint(null); };

      const S = G.stage(g, {
        layout(S) {
          T.layout(S, S.land ? Math.min(118, S.H * 0.21) : 104, S.land); const x0 = S.land ? T.w : 0, w = S.W - x0, h = S.land ? S.H - S.top - S.bot : T.top - S.top;
          S.k = Math.min((w * 0.94) / 466, (h * 0.9) / 292, 2.6); S.cx = x0 + w / 2; S.gy = S.land ? S.H - S.bot - Math.max(14, (h - 276 * S.k) * 0.34) : S.top + h * 0.5 + 150 * S.k; S.wall = S.gy - 46 * S.k;
        },
        alone: () => (mode === 'wash' && !busy ? { r: (tool === 'hose' ? 18 : 36) * S.k, s: 0.6 } : 0),
        back, tick: step_, draw, down(p) { first = false; hint = 0; poke(); const [ux, uy] = at(p); p.ux = ux; p.uy = uy; }, move() { poke(); },
      });
      const at = (p) => [(p.x - S.cx) / S.k - x, (p.y - S.gy) / S.k];

      // ---------- a dirty vehicle comes in ----------
      function begin() { order = shuffle(VEH.order).slice(0, N); if (!order.includes('car') && Math.random() < 0.5) order[0] = 'car'; no = 0; g.progress(0, N); come(); }
      function come() {
        k = order[no]; const [bx, by, bw, bh] = VEH[k].box, res = clamp(S.k * S.dpr * 0.7, 1.6, 2.6), pad = 26; M = K.mask(k); col = pick(FOAMS);
        const box = () => new Layer(bx, by, bw, bh, res), sd = rand(1, 900) | 0;
        L.mud = box().paint((c) => { for (let i = 0; i < 13; i++) { const u = i < 7 ? (i + 0.5) / 7 : P.rnd(sd + i), v = i < 7 ? 0.62 + 0.3 * P.rnd(sd + i * 3) : 0.15 + 0.5 * P.rnd(sd + i * 5); K.blot(c, bx + bw * u, by + bh * v, i < 7 ? rand(34, 48) : rand(18, 34), BROWN[i % 3], sd + i); } }).within(M);
        L.film = box().paint((c) => { c.fillStyle = 'rgba(146,116,84,.5)'; c.fillRect(bx, by, bw, bh); for (let i = 0; i < 90; i++) { c.fillStyle = i % 3 ? 'rgba(110,82,54,.4)' : 'rgba(190,164,128,.4)'; oval(c, bx + bw * P.rnd(sd + i), by + bh * P.rnd(sd + i + 200), rand(2, 9), rand(2, 6)); c.fill(); } }).within(M);
        L.suds = new Layer(bx - pad, by - pad, bw + pad * 2, bh + pad * 2, res); L.wet = null; fades = []; wetness = brown = work = 0;
        V = { m: 'sad', b: 1, lx: -0.6, ly: 0, spin: 0, bounce: 0, lamp: false }; mode = 'in'; tm = 0; x = 1; busy = true; step = 'mud'; shine = -1; hold('hose'); T.hint(null);
        g.say(COME[k]);
      }
      const from = () => (S.W - S.cx) / S.k + 260, to = () => S.cx / S.k + 260;
      function arrived() { mode = 'wash'; x = 0; busy = false; hint = first ? 60 : 0; g.quiet(() => { if (mode === 'wash') g.say(STEP[step].say); }, 250, 2600); poke(); }

      // one part of the work is done: what is left of it disappears, and the next tool comes into the hand
      function done() {
        const was = step; busy = true; work = 0; Sound.good(); V.m = 'laugh'; g.timeout(() => { if (mode === 'wash') V.m = 'smile'; }, 1100); fades.push([was, 0]); hint = 0;
        if (NEXT[was]) g.timeout(() => {
          step = NEXT[was]; busy = false; if (step === 'suds') L.suds.full = Math.max(1, L.suds.sum); if (step === 'wet') drops(); hold(STEP[step].tool); g.say(STEP[step].say); if (no === 0) hint = 3.4; poke();
        }, 620); else g.timeout(clean, 500);
      }
      function drops() { const [bx, by, bw, bh] = VEH[k].box; L.wet = new Layer(bx, by, bw, bh, clamp(S.k * S.dpr * 0.8, 1.8, 3)).paint((c) => { let n = 0; for (let i = 0; i < 900 && n < 74; i++) { const a = bx + bw * Math.random(), b = by + bh * Math.random(); if (M.at(a, b) < 0.9 || b > -30) continue; n++; const r = rand(4, 9); oval(c, a, b, r * 0.8, r); c.fillStyle = 'rgba(120,200,250,.6)'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = 'rgba(60,140,210,.65)'; c.stroke(); oval(c, a - r * 0.25, b - r * 0.35, r * 0.2, r * 0.3); c.fillStyle = 'rgba(255,255,255,.95)'; c.fill(); } }); }
      function clean() {
        mode = 'shine'; shine = 0; V.m = 'laugh'; V.lamp = true; Sound.sparkle(); const [bx, by, bw, bh] = VEH[k].box; for (let i = 0; i < 9; i++) g.timeout(() => { K.gleam(puffs, S.cx + (bx + bw * rand(0.1, 0.9)) * S.k, S.gy + (by + bh * rand(0.1, 0.7)) * S.k, rand(18, 34) * S.k); Sound.blip(rand(1500, 2600), 0.05); }, i * 110);
        g.say(k === 'tractor' ? 'صار نظيفاً ولامعاً!' : 'صارت نظيفة ولامعة!');
        g.quiet(() => { const d = SFX.play(VEH[k].sfx, { vol: 0.8 }); if (!d) { Sound.tone({ freq: 392, type: 'square', dur: 0.2, vol: 0.12 }); Sound.tone({ freq: 392, type: 'square', dur: 0.35, vol: 0.12, delay: 0.26 }); } g.timeout(() => { mode = 'out'; tm = 0; }, 700); }, 1200, 2800);
      }
      function gone() { no++; g.progress(no, N); if (no < N) { come(); return; } mode = 'end'; g.celebrate({ emoji: '🚗', text: 'بطل النظافة!', say: 'كل السيارات نظيفة! أنت بطل النظافة!', then: begin }); }

      // ---------- every frame ----------
      function step_(dt) {
        V.t = S.t; V.b = K.blinks(S.t, no); giggle = Math.max(0, giggle - dt); hint = Math.max(0, hint - dt); tick += dt;
        if (mode === 'in' || mode === 'out') {
          tm += dt / (mode === 'in' ? 1.9 : 1.7); const q = clamp(tm, 0, 1), e = mode === 'in' ? 1 - Math.pow(1 - q, 2.4) : q * q, nx = mode === 'in' ? lerp(from(), 0, e) : lerp(0, -to(), e), v = (x === 1 ? 0 : nx - x); V.spin += v / 38; x = nx; V.bounce = Math.sin(S.t * 26) * clamp(Math.abs(v) * 0.3, 0, 2.4); motor.set(clamp(0.35 + Math.abs(v) * 0.08, 0, 1), 56 + Math.abs(v) * 3); roll += Math.abs(v) * 0.02;
          if (mode === 'out' && tick > 0.07) { tick = 0; const w = VEH[k].box; puffs.add({ x: S.cx + (x + w[0] + w[2]) * S.k, y: S.gy - 26 * S.k, vx: 40 * S.k, vy: -30 * S.k, r: 7 * S.k, r1: 22 * S.k, col: '#ffffff', al: 0.6, life: 0.7 }); }
          if (q >= 1) { if (mode === 'in') arrived(); else { mode = 'gone'; gone(); } }
        } else V.bounce = giggle > 0 ? Math.sin(S.t * 40) * 1.6 : Math.sin(S.t * 2) * 0.4;
        if (shine >= 0) { shine += dt * 0.9; if (shine > 1.4) shine = -1; }
        let wet = 0, scrub = 0, look = null;
        if (mode === 'wash') for (const p of S.ptr.values()) { const [ux, uy] = at(p); look = p; if (tool === 'hose') { wet = 1; hose(p, ux, uy, dt); } else scrub = Math.max(scrub, rubAt(p, ux, uy, dt)); p.ux = ux; p.uy = uy; }
        water.set(wet, 1500 + Math.sin(S.t * 9) * 250); rubbing.set(scrub, tool === 'towel' ? 1500 : 760);
        if (look) { V.lx = clamp((look.x - S.cx) / (240 * S.k), -1, 1); V.ly = clamp((look.y - S.gy + 70 * S.k) / (150 * S.k), -1, 1); } else { V.lx = K.near(V.lx, -0.3, dt * 3); V.ly = K.near(V.ly, 0, dt * 3); }
        if (giggle > 0 && mode === 'wash') V.m = 'laugh'; else if (mode === 'wash' && !busy) V.m = step === 'mud' ? 'sad' : 'smile';
        fades = fades.filter((f) => { f[1] += dt * 2.6; const l = L[f[0]]; if (f[1] >= 1) { if (l) { l.clear(); } return false; } return true; });
        if (!busy && mode === 'wash') { const l = L[step]; if (wet || scrub) work += dt; if (l && l.left < (step === 'film' ? 0.13 : step === 'wet' ? 0.12 : 0.06) + clamp((work - 7) * 0.025, 0, 0.22)) done(); } // who has worked for a while need not find the last spot
        brown = K.near(brown, 0, dt * 0.25); wetness = K.near(wetness, wet ? 1 : 0, dt * 0.6); puffs.step(dt);
      }
      const hit = (x, y) => M.at(x, y) > 0.12;
      function hose(p, x, y, dt) {
        const k1 = S.k; if (!hit(x, y)) { if (tick > 0.05) { tick = 0; K.spray(puffs, p.x, p.y, 2, k1 * 0.8); } return; }
        const c1 = 1 - Math.exp(-dt * 9), a = L.mud.along(p.ux, p.uy, x, y, 16, (u, v) => L.mud.rub(u, v, 40, c1)), b = L.suds.along(p.ux, p.uy, x, y, 18, (u, v) => L.suds.rub(u, v, 50, 1 - Math.exp(-dt * 12)));
        if (K.VEH[k].at && Math.hypot(x - VEH[k].at[0], y - VEH[k].at[1]) < 60) giggle = Math.max(giggle, 0.25);
        if (tick > 0.035) { tick = 0; const mud = a > 0.04, f = b > 0.04; K.spray(puffs, p.x, p.y, 3, k1, mud ? pick(BROWN) : '#a9ddff', 230); if (mud) brown = 1; if (f) puffs.add({ kind: 'bubble', x: p.x + rand(-20, 20) * k1, y: p.y, vx: rand(-40, 40) * k1, vy: rand(20, 90) * k1, g: 240 * k1, r: rand(4, 11) * k1, life: 0.8, al: 0.95 }); }
      }
      function rubAt(p, x, y, dt) {
        const d = Math.hypot(x - p.ux, y - p.uy); if (d < 1.2 || !hit(x, y)) return 0;
        if (tool === 'sponge') {
          const cut = L.film.along(p.ux, p.uy, x, y, 14, (u, v) => { L.mud.rub(u, v, 34, 0.12); const q = L.film.rub(u, v, 46, 0.7); if (hit(u, v) && L.suds.at(u, v) < 0.95) L.suds.put(foam(col), u + rand(-12, 12), v + rand(-12, 12), rand(20, 30), rand(0, 6)); return q; });
          if (cut > 0.05 && Math.random() < 0.35) puffs.add({ kind: 'bubble', x: p.x + rand(-30, 30) * S.k, y: p.y - 20 * S.k, vx: rand(-30, 30), vy: rand(-90, -40) * S.k, r: rand(4, 13) * S.k, life: rand(0.9, 1.6), al: 1 });
          if (Math.hypot(x - VEH[k].at[0], y - VEH[k].at[1]) < 64) { if (giggle <= 0) [0, 0.09, 0.18].forEach((q, i) => Sound.tone({ freq: 720 + i * 120, slide: 980 + i * 120, dur: 0.1, vol: 0.09, delay: q })); giggle = 0.5; }
        } else if (tool === 'towel' && L.wet) { const q = L.wet.along(p.ux, p.uy, x, y, 18, (u, v) => L.wet.rub(u, v, 52, 0.85)); L.suds.rub(x, y, 40, 0.2); if (q > 0.12) { if (Math.random() < 0.3) K.gleam(puffs, p.x + rand(-40, 40) * S.k, p.y + rand(-40, 40) * S.k, rand(9, 18) * S.k); if (Math.random() < 0.2) Sound.tone({ freq: rand(1300, 1700), slide: rand(1900, 2400), dur: 0.09, vol: 0.035 }); } }
        return clamp(d / 14, 0.25, 1);
      }

      // ---------- the picture ----------
      function back(c, S) {
        const { W, H, k, wall } = S, m = S.min; K.tiles(c, 0, 0, W, wall, Math.max(34, m * 0.09), '#e3f8ff', '#a8dcf5'); const z = Math.max(34, m * 0.09); for (let i = 0; i * z < W; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.7)' : 'rgba(76,184,240,.55)'; const y = Math.floor((wall * 0.98) / z) * z - z; c.fillRect(i * z + 2, y + 2, z - 3, z - 3); }
        for (let i = 0; i < 16; i++) { const r = m * (0.015 + 0.05 * P.rnd(i + 4)); dot(c, W * P.rnd(i + 40), wall * (0.1 + 0.8 * P.rnd(i + 80)), r); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.6)'; c.stroke(); }
        // the water pipe with its shower heads
        const y = S.top + m * 0.02, w = Math.max(9, m * 0.022); c.lineCap = 'round'; for (const [q, s] of [[w + 7, '#5b2a5e'], [w, '#ffb347']]) { c.beginPath(); c.moveTo(-10, y); c.lineTo(W + 10, y); c.lineWidth = q; c.strokeStyle = s; c.stroke(); } const n = Math.max(3, Math.round(W / 220)); for (let i = 0; i < n; i++) { const X = ((i + 0.5) * W) / n; G.body(c, () => { c.beginPath(); c.moveTo(X - w * 0.8, y + w * 0.4); c.lineTo(X + w * 0.8, y + w * 0.4); c.lineTo(X + w * 1.7, y + w * 2); c.lineTo(X - w * 1.7, y + w * 2); c.closePath(); }, '#cfe3f7', 4); }
        // the wet floor
        c.fillStyle = lg(c, 0, wall, 0, H, '#93b4d6', '#6c8cb8'); c.fillRect(0, wall, W, H - wall); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(0, wall, W, Math.max(4, m * 0.009)); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 3; for (let i = -10; i <= 10; i++) { c.beginPath(); c.moveTo(S.cx + i * 74 * k, wall); c.lineTo(S.cx + i * 150 * k, H); c.stroke(); } for (let i = 1; i < 4; i++) { const Y = wall + (H - wall) * (i / 4) ** 1.3; c.beginPath(); c.moveTo(0, Y); c.lineTo(W, Y); c.stroke(); }
        for (const [a, b, r] of [[-0.8, 0.45, 0.5], [0.7, 0.3, 0.4], [0.2, 0.8, 0.6]]) { oval(c, S.cx + a * 200 * k, S.gy + b * 60 * k, r * 150 * k, r * 26 * k); c.fillStyle = 'rgba(190,232,255,.38)'; c.fill(); }
      }
      function roller(c, x, y0, y1, w, a, col) { rr(c, x - w / 2, y0, w, y1 - y0, w * 0.5); c.fillStyle = '#fff'; c.fill(); c.save(); c.clip(); c.lineWidth = w * 0.42; c.strokeStyle = col; const d = w * 0.95; for (let y = y0 - d * 2 + ((a * d) % d); y < y1 + d; y += d) { c.beginPath(); c.moveTo(x - w, y + w * 0.5); c.lineTo(x + w, y - w * 0.5); c.stroke(); } c.fillStyle = lg(c, x - w / 2, 0, x + w / 2, 0, 'rgba(60,20,90,.28)', 'rgba(255,255,255,.25)', 'rgba(60,20,90,.3)'); c.fillRect(x - w, y0, w * 2, y1 - y0); c.restore(); rr(c, x - w / 2, y0, w, y1 - y0, w * 0.5); ink(c, 5); }
      function body(c) { if (L.film) { const f = (n) => { const q = fades.find((z) => z[0] === n); return q ? 1 - q[1] : 1; }; L.film.draw(c, f('film')); L.mud.draw(c, f('mud')); if (L.wet) L.wet.draw(c, f('wet')); } }
      function front(c) { if (!L.suds) return; const q = fades.find((z) => z[0] === 'suds'); L.suds.draw(c, q ? 1 - q[1] : 1);
        if (shine >= 0) { const [bx, by, bw, bh] = VEH[k].box; if (!M.shine) { M.shine = K.canvas(bw, bh); } const s = M.shine.getContext('2d'), X = lerp(-120, bw + 120, shine / 1.4); s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, bw, bh); s.save(); s.transform(1, 0, -0.45, 1, 0, 0); s.fillStyle = lg(s, X, 0, X + 90, 0, 'rgba(255,255,255,0)', 'rgba(255,255,255,.85)', 'rgba(255,255,255,0)'); s.fillRect(X, 0, 90, bh); s.restore(); s.globalCompositeOperation = 'destination-in'; s.drawImage(M.cv, 0, 0, bw, bh); c.drawImage(M.shine, bx, by, bw, bh); } }
      function draw(c) {
        const { W, k: s } = S, top = S.top + S.min * 0.07, w = clamp(S.min * 0.075, 26, 74); if (S.W > 560 || !S.land) { const a = Math.max(S.land ? T.w + w * 0.55 : w * 0.75, S.cx - 262 * s - w), b = Math.min(W - w * 0.75, S.cx + 262 * s + w); roller(c, a, top, S.wall + 12 * s, w, roll, '#ff6f9f'); roller(c, b, top, S.wall + 12 * s, w, -roll, '#4aa8ff'); }
        // the brown water runs away
        if (brown > 0.02) { c.globalAlpha = brown * 0.5; oval(c, S.cx, S.gy + 16 * s, 210 * s, 22 * s); c.fillStyle = '#8f653c'; c.fill(); c.globalAlpha = 1; }
        if (mode === 'end' || mode === 'gone') { puffs.draw(c); return; }
        c.save(); c.translate(S.cx + x * s, S.gy); c.scale(s, s); c.save(); c.globalAlpha = 0.13; c.translate(0, 6); c.scale(1, -0.55); K.vehicle(c, k, { ...V, shadow: false, face: false }); c.restore(); K.vehicle(c, k, { ...V, over: body, front }); c.restore();
        puffs.draw(c);
        if (mode === 'wash') for (const p of S.ptr.values()) {
          if (tool === 'hose') { const hx = p.x + 128 * s * (p.x > W * 0.72 ? -1 : 1), dir = Math.sign(hx - p.x), hy = Math.min(S.H - 30, p.y + 120 * s); if (step === 'suds') P.rainbowArc(c, p.x, p.y + 30 * s, 92 * s, 6 * s, 0.3); K.jet(c, S.t, hx, hy, p.x, p.y, 15 * s); c.save(); c.translate(hx + dir * 40 * s, hy + 26 * s); c.scale(dir * s, s); c.strokeStyle = '#5b2a5e'; c.lineCap = 'round'; for (const [q, z] of [[24, '#5b2a5e'], [15, '#3fae6a']]) { c.beginPath(); c.moveTo(14, 48); c.bezierCurveTo(-30, 90, 60, 160, 10, 420); c.lineWidth = q; c.strokeStyle = z; c.stroke(); } K.TOOL.hose(c); c.restore(); }
          else { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(S.t * 12) * 0.08); c.scale(s * 1.15, s * 1.15); K.TOOL[tool](c, { wet: true }); c.restore(); }
        }
        if (hint > 0 && mode === 'wash' && !busy && !S.ptr.size) { const l = L[step] && L[step].full ? L[step] : L.mud, [u, v] = l.most(), X = S.cx + u * s, Y = S.gy + v * s; if (step === 'mud') { K.jet(c, S.t, X + 110 * s, Y + 120 * s, X, Y, 9 * s); G.hand(c, S.t, S.min * 0.13, X, Y); } else G.hand(c, S.t, S.min * 0.13, X - 60 * s, Y, X + 60 * s, Y); }
      }
      const poke = g.idle(6500, () => { if (mode !== 'wash' || busy || S.ptr.size) return; hint = 4.5; if (tool !== STEP[step].tool) T.hint(STEP[step].tool); g.say(STEP[step].say); });
      g.bot = () => { if (mode !== 'wash' || busy || !L[step]) return null; const [u, v] = L[step].most(); return { rub: [S.cx + u * S.k, S.gy + v * S.k, 70 * S.k] }; };
      S.size(); begin(); S.run();
    },
  });
})();
