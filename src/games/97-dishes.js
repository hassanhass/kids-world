/* 97 — غسل الصحون: a pile of dirty dishes. The sponge rubs the sauce off and makes foam, the tap rinses it away,
   and a picture that lay under the dirt says hello. The clean dish goes into the rack and is counted; at the end the dishes play a song. */
(() => {
  const { rand, pick, shuffle, Sound, NUMS, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light, dark, star, heart, flower } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { Layer, foam, oval, dot, ink } = K;

  // each dish is drawn around 0,0 in a box of about 300 × 300; pic = where the picture lies; note = its sound when it is struck
  const rimmed = (c, col, r = 146) => { dot(c, 0, 0, r); c.fillStyle = lg(c, -r, -r, r, r, '#ffffff', css(light(col, 0.72))); c.fill(); ink(c, 7); dot(c, 0, 0, r - 13); c.lineWidth = 13; c.strokeStyle = col; c.stroke(); dot(c, 0, 0, r * 0.64); c.fillStyle = lg(c, 0, -90, 0, 90, css(light(col, 0.82)), '#ffffff'); c.fill(); c.lineWidth = 3; c.strokeStyle = css(dark(col, 0.12), 0.45); c.stroke(); };
  const DISH = {
    plate: { box: [-152, -152, 304, 304], pic: [0, 4, 0.72], k: 0.5, draw(c, col) { rimmed(c, col); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; dot(c, Math.cos(a) * 133, Math.sin(a) * 133, 4.6); c.fillStyle = '#fff'; c.fill(); } } },
    cup: { box: [-128, -124, 288, 252], pic: [-18, 8, 0.72], k: 0.5, draw(c, col) {
      c.lineCap = 'round'; for (const [w, s] of [[42, LN], [28, col]]) { c.beginPath(); c.moveTo(84, -44); c.bezierCurveTo(158, -56, 156, 58, 78, 50); c.lineWidth = w; c.strokeStyle = s; c.stroke(); }
      body(c, () => { c.beginPath(); c.moveTo(-118, -104); c.lineTo(84, -104); c.quadraticCurveTo(90, 60, 62, 104); c.quadraticCurveTo(54, 118, 36, 118); c.lineTo(-70, 118); c.quadraticCurveTo(-88, 118, -96, 104); c.quadraticCurveTo(-124, 60, -118, -104); c.closePath(); }, lg(c, -118, 0, 84, 0, css(light(col, 0.55)), css(light(col, 0.2)), col), 7);
      oval(c, -17, -104, 101, 18); c.fillStyle = css(light(col, 0.8)); c.fill(); ink(c, 6);
    } },
    bowl: { box: [-152, -92, 304, 190], pic: [0, 6, 0.62], k: 0.5, draw(c, col) {
      body(c, () => { c.beginPath(); c.moveTo(-146, -58); c.bezierCurveTo(-140, 30, -90, 92, 0, 92); c.bezierCurveTo(90, 92, 140, 30, 146, -58); c.closePath(); }, lg(c, 0, -58, 0, 92, css(light(col, 0.35)), col), 7);
      oval(c, 0, -58, 146, 28); c.fillStyle = css(light(col, 0.82)); c.fill(); ink(c, 7); c.save(); c.beginPath(); c.moveTo(-146, -58); c.bezierCurveTo(-140, 30, -90, 92, 0, 92); c.bezierCurveTo(90, 92, 140, 30, 146, -58); c.closePath(); c.clip(); c.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 12; i++) { dot(c, -140 + i * 25.5, 74 - 46 * Math.abs(i / 5.5 - 1) ** 2.4, 5.4); c.fill(); } c.restore();
    } },
    pot: { box: [-158, -116, 316, 232], pic: [0, 26, 0.68], k: 0.5, draw(c, col) {
      for (const s of [-1, 1]) body(c, () => rr(c, s * 134 - 24, -44, 48, 28, 13), '#5b4a78', 6); body(c, () => { c.beginPath(); c.moveTo(-122, -66); c.lineTo(122, -66); c.lineTo(114, 84); c.quadraticCurveTo(110, 108, 84, 108); c.lineTo(-84, 108); c.quadraticCurveTo(-110, 108, -114, 84); c.closePath(); }, lg(c, -122, 0, 122, 0, css(light(col, 0.45)), col, css(dark(col, 0.14))), 7);
      oval(c, 0, -66, 124, 24); c.fillStyle = css(light(col, 0.75)); c.fill(); ink(c, 7); rr(c, -122, -58, 244, 14, 7); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
    } },
    glass: { box: [-92, -132, 184, 264], pic: [0, 22, 0.56], k: 0.5, draw(c, col) {
      const p = () => { c.beginPath(); c.moveTo(-84, -116); c.lineTo(84, -116); c.lineTo(66, 104); c.quadraticCurveTo(64, 124, 44, 124); c.lineTo(-44, 124); c.quadraticCurveTo(-64, 124, -66, 104); c.closePath(); }; body(c, p, lg(c, -84, 0, 84, 0, css(light(col, 0.75), 0.92), css(light(col, 0.88), 0.86), css(light(col, 0.5), 0.92)), 7); c.save(); p(); c.clip(); c.fillStyle = css(col, 0.55); c.fillRect(-90, 66, 180, 70); c.restore(); p(); ink(c, 7); oval(c, 0, -116, 84, 15); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); ink(c, 6); c.lineWidth = 9; c.strokeStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.moveTo(-62, -84); c.lineTo(-54, 10); c.stroke();
    } },
  };
  const COL = ['#ff7fae', '#5fb8f5', '#ffb53d', '#5fcf96', '#b48bf2', '#ff7a6b'], FRIENDS = Object.keys(K.THE), SAUCE = [['#e8402c', '#c92f22'], ['#7a4326', '#5f3119'], ['#f5b820', '#dd9c12'], ['#6faa34', '#588a27']], SCALE = [72, 74, 76, 79, 81, 84];
  const STEP = { dirt: 'افرك الصحن بالإسفنجة!', foam: 'افتح الماء!' };

  App.register({
    id: 'dishes', name: 'غسل الصحون', emoji: '🍽️', colors: ['#d4f7ff', '#3cc3e0', '#12819f'], bg: '#d8f6ff', cat: 'clean', rank: 2,
    start(g) {
      g.root.classList.add('kb');
      const N = 5, puffs = new G.Puffs(300), rubbing = K.hum(g, { freq: 760, q: 1.1, vol: 0.14 }), water = K.hum(g, { freq: 1500, q: 0.4, vol: 0.2 });
      let set = [], no = 0, D = null, dirt, suds, step = '', busy = true, hint = 0, first = true, tick = 0, tap = 0, flow = 0, songs = 0, gone = [], playing = false, sinkFoam = 0;

      const S = G.stage(g, {
        layout(S) {
          const { W, H, land, min } = S; S.k = land ? Math.min((H - S.top - S.bot) / 486, W / 1060) : Math.min(W / 372, (H - S.top - S.bot) / 760);
          S.k = Math.min(S.k, 1.85); const k = S.k;
          if (land) { S.rack = { x: W - S.ins.right - Math.min(W * 0.17, 200 * k), y: S.top + (H - S.top - S.bot) * 0.5, col: true }; S.cx = (W - 370 * k) * 0.53 + S.ins.left * 0.5; S.cy = H - S.bot - 212 * k; }
          else { S.rack = { x: W / 2, y: S.top + 78 * k, col: false }; S.cx = W / 2; S.cy = S.top + 150 * k + 262 * k + Math.max(0, H - S.top - S.bot - 760 * k) * 0.45; }
          S.sink = S.cy + 150 * k; S.tap = [S.cx, S.cy - 206 * k]; S.pile = land ? [Math.max(S.ins.left + 96 * k, S.cx - 330 * k), S.sink + 10 * k] : [W * 0.17, H - S.bot - 20 * k];
        },
        back, tick: step_, draw, alone: () => (step === 'dirt' && !busy && !playing ? { r: 36 * S.k, s: 0.6 } : 0),
        down(p) { poke(); first = false; hint = 0; const [x, y] = at(p); p.ux = x; p.uy = y; if (playing) { strike(p); return; } if (Math.hypot(p.x - S.tap[0] - 60 * S.k, p.y - S.tap[1] + 14 * S.k) < 110 * S.k || (step === 'foam' && !busy)) openTap(); },
        move() { poke(); if (playing) S.ptr.forEach((p) => strike(p)); },
      });
      const at = (p) => [(p.x - S.cx - (D ? D.x : 0)) / S.k, (p.y - S.cy - (D ? D.y : 0)) / S.k];
      const slot = (i) => { const r = S.rack, k = S.k, w = r.col ? 0 : Math.min(76 * k, (S.W - 24) / 5); if (r.col) { const h = Math.min(112 * k, (S.H - S.top - S.bot - 20 * k) / 5); return [r.x + (i % 2 ? 58 : -58) * k, r.y + (i - 2) * h * 0.92, 0.4 * k * Math.min(1, h / (100 * k))]; } return [r.x + (i - 2) * w, r.y, (w / 300) * 0.92]; };

      function begin() {
        const kinds = shuffle(['plate', 'cup', 'bowl', 'pot', 'glass']), cols = shuffle(COL), fr = shuffle(FRIENDS); if (kinds[0] !== 'plate') { const i = kinds.indexOf('plate'); [kinds[0], kinds[i]] = [kinds[i], kinds[0]]; }
        set = kinds.map((k, i) => ({ k, col: cols[i], q: K.friend(fr[i], i), i })); no = 0; gone = []; playing = false; g.progress(0, N); next(true);
      }
      function next(start) {
        D = set[no]; const [bx, by, bw, bh] = DISH[D.k].box, res = clamp(S.k * S.dpr * 0.9, 1.4, 2.6), sd = rand(1, 900) | 0, M = new Layer(bx, by, bw, bh, 1, 13).paint((c) => DISH[D.k].draw(c, D.col)); D.M = M; D.x = -(S.cx + 300 * S.k); D.y = 0; D.rot = -0.3; D.in = 0; D.wob = 0;
        dirt = new Layer(bx, by, bw, bh, res, 12).paint((c) => {
          const [a, b] = SAUCE[(no + (sd % 4)) % 4], [e, f] = SAUCE[(no + 1 + (sd % 4)) % 4]; c.fillStyle = 'rgba(150,110,60,.3)'; c.fillRect(bx, by, bw, bh);
          for (let i = 0; i < 9; i++) K.blot(c, bx + bw * (0.16 + 0.68 * P.rnd(sd + i)), by + bh * (0.2 + 0.62 * P.rnd(sd + i * 7)), rand(26, 46) * (bw / 300), i % 3 ? a : b, sd + i); const [px, py, ps] = DISH[D.k].pic; K.blot(c, px, py, 74 * ps * 1.5, a, sd + 40); K.blot(c, px + 24, py + 22, 44 * ps, b, sd + 41);
          for (let i = 0; i < 4; i++) K.blot(c, bx + bw * P.rnd(sd + 60 + i), by + bh * P.rnd(sd + 90 + i), 20, i % 2 ? e : f, sd + 50 + i);
          if (sd % 2) { c.lineCap = 'round'; for (let i = 0; i < 6; i++) { const x = bx + bw * (0.25 + 0.5 * P.rnd(sd + i * 11)), y = by + bh * (0.3 + 0.4 * P.rnd(sd + i * 13)); const w = () => { c.beginPath(); c.moveTo(x - 50, y); c.bezierCurveTo(x - 20, y - 44, x + 14, y + 40, x + 56, y - 6 + i * 4); }; w(); c.lineWidth = 11; c.strokeStyle = '#c98f2c'; c.stroke(); w(); c.lineWidth = 7; c.strokeStyle = '#ffdf8a'; c.stroke(); } }
        }).within(M);
        suds = new Layer(bx - 24, by - 24, bw + 48, bh + 48, res, 14); step = 'dirt'; busy = true; tap = 0; flow = 0;
        Sound.whoosh(0.4, false); g.timeout(() => { busy = false; if (first) hint = 9; if (start) g.quiet(() => { if (step === 'dirt') g.say(STEP.dirt); }, 200, 2200); poke(); }, 620);
      }
      function openTap() { // the water runs for a while; it takes the foam and what is left of the dirt with it
        if (tap > 0.4) return; tap = 2.6; Sound.tone({ freq: 340, slide: 520, dur: 0.14, vol: 0.12 }); Sound.noise({ dur: 0.1, vol: 0.2, freq: 900, q: 1 });
      }
      function rubbed() { step = 'foam'; Sound.good(); D.q.joy = 0.8; hint = 0; g.quiet(() => { if (step === 'foam') { g.say(STEP.foam); hint = 6; } }, 250, 1600); poke(); }
      function clean() {
        step = 'clean'; busy = true; K.cheerUp(D.q, 2.2); Sound.tone({ freq: 2093, dur: 0.9, vol: 0.2, attack: 0.003 }); Sound.tone({ freq: 3136, dur: 0.7, vol: 0.1, attack: 0.003, delay: 0.05 }); const [bx, by, bw, bh] = DISH[D.k].box;
        for (let i = 0; i < 6; i++) g.timeout(() => K.gleam(puffs, S.cx + (bx + bw * rand(0.15, 0.85)) * S.k, S.cy + (by + bh * rand(0.15, 0.8)) * S.k, rand(18, 32) * S.k), i * 90);
        g.timeout(() => { D.fly = 0; D.from = [D.x, D.y]; Sound.whoosh(0.35, true); }, 900);
      }
      function landed() {
        const d = D; gone.push(d); D = null; no++; g.progress(no, N); G.chime(SCALE[no - 1], 0.26); g.say(NUMS[no]); const [x, y] = slot(d.i); for (let i = 0; i < 5; i++) K.gleam(puffs, x + rand(-40, 40) * S.k, y + rand(-40, 40) * S.k, rand(10, 18) * S.k); d.wob = 1;
        if (no < N) g.timeout(() => next(false), 520); else g.timeout(concert, 1100);
      }
      // the clean dishes are bells: they play by themselves, then the child may strike them
      function concert() {
        playing = true; songs = 0; g.say('هيا نعزف على الصحون!'); const tune = [0, 1, 2, 3, 4, 3, 2, 1, 0]; g.quiet(() => { tune.forEach((n, i) => g.timeout(() => ring(n), i * 230)); g.timeout(() => { if (songs === 0) hint = 5; g.timeout(end, 5200); }, tune.length * 230 + 300); }, 200, 2400);
      }
      function ring(i) { const d = gone[i]; if (!d) return; d.wob = 1; d.q.joy = 0.7; G.chime(SCALE[i], 0.26, 0, 1.3); const [x, y] = slot(d.i); puffs.add({ kind: 'note', x, y: y - 20 * S.k, vx: rand(-24, 24), vy: -90 * S.k, r: 15 * S.k, col: d.col, al: 1, life: 1.1, ch: pick(['♪', '♫']) }); }
      function strike(p) { let b = -1, bd = 74 * S.k; gone.forEach((d, i) => { const [x, y] = slot(d.i), q = Math.hypot(p.x - x, p.y - y); if (q < bd) { bd = q; b = i; } }); if (b < 0) { p.on = -1; return; } if (p.on !== b) { p.on = b; songs++; ring(b); } }
      function end() { if (!playing) return; playing = false; g.celebrate({ emoji: '🍽️', text: 'كل الصحون نظيفة!', say: 'كل الصحون نظيفة! شكراً لك يا بطل!', then: begin }); }

      function step_(dt) {
        tick += dt; hint = Math.max(0, hint - dt); for (const d of set) { K.live(d.q, dt, S.t); d.wob = Math.max(0, d.wob - dt * 1.1); }
        flow = K.near(flow, tap > 0 ? 1 : 0, dt * 7); tap = Math.max(0, tap - dt); water.set(flow > 0.1 ? flow : 0, 1300 + Math.sin(S.t * 9) * 200); let scrub = 0;
        if (D) {
          if (D.fly != null) { D.fly = Math.min(1, D.fly + dt * 1.7); if (D.fly >= 1) { D.fly = null; landed(); return; } } else { D.x = K.near(D.x, 0, dt * 8); D.rot = K.near(D.rot, 0, dt * 6); }
          if (!busy) {
            for (const p of S.ptr.values()) { const [x, y] = at(p); scrub = Math.max(scrub, rub(p, x, y)); p.ux = x; p.uy = y; D.q.lx = clamp(x / 120, -1, 1); D.q.ly = clamp(y / 120, -1, 1); }
            if (flow > 0.5) { // rinse: the water runs over the dish from top to bottom
              const [bx, by, bw, bh] = DISH[D.k].box; for (let i = 0; i < 3; i++) { const y = by - 20 + (bh + 40) * ((2.6 - tap) / 1.7) * rand(0.5, 1.05); suds.rub(rand(bx, bx + bw), y, 66, 0.55); if (step === 'foam') dirt.rub(rand(bx, bx + bw), y, 60, 0.5); } if (step === 'dirt') dirt.rub(rand(-60, 60), rand(by, 0), 40, 0.05); if (tick > 0.05) { tick = 0; K.spray(puffs, S.cx + rand(-50, 50) * S.k, S.cy + (by + 20) * S.k, 2, S.k * 0.9); if (step === 'foam') { sinkFoam = Math.min(1, sinkFoam + 0.05); puffs.add({ kind: 'bubble', x: S.cx + rand(bx, bx + bw) * S.k, y: S.cy + bh * 0.4 * S.k, vx: rand(-20, 20), vy: 60 * S.k, r: rand(5, 12) * S.k, life: 0.7, al: 1 }); } }
              if (step === 'foam' && tap < 0.7) { suds.clear(); dirt.clear(); tap = Math.min(tap, 0.25); clean(); }
            }
            if (step === 'dirt' && dirt.left < 0.1) rubbed();
          }
        }
        sinkFoam = Math.max(0, sinkFoam - dt * 0.12); rubbing.set(scrub, 760); puffs.step(dt);
      }
      function rub(p, x, y) {
        const d = Math.hypot(x - p.ux, y - p.uy); if (d < 1.2 || D.M.at(x, y) < 0.12) return 0;
        const cut = dirt.along(p.ux, p.uy, x, y, 13, (u, v) => { const q = dirt.rub(u, v, 44, 0.62); if (D.M.at(u, v) > 0.12 && suds.at(u, v) < 0.8) suds.put(foam('#ffffff'), u + rand(-12, 12), v + rand(-12, 12), rand(22, 34), rand(0, 6)); return q; });
        if (cut > 0.05 && Math.random() < 0.3) puffs.add({ kind: 'bubble', x: p.x + rand(-24, 24) * S.k, y: p.y - 20 * S.k, vx: rand(-30, 30), vy: rand(-90, -40) * S.k, r: rand(4, 12) * S.k, life: rand(0.9, 1.6), al: 1 });
        const [px, py] = DISH[D.k].pic; if (step === 'dirt' && dirt.at(px, py) < 0.35 && !D.hi) { D.hi = 1; D.q.joy = 1; [0, 0.09, 0.18].forEach((t, i) => Sound.tone({ freq: 760 + i * 130, slide: 1040 + i * 130, dur: 0.1, vol: 0.1, delay: t })); } return clamp(d / 14, 0.25, 1);
      }

      // ---------- the kitchen ----------
      function back(c, S) {
        const { W, H, k, min, sink } = S, z = Math.max(36, min * 0.1); K.tiles(c, 0, 0, W, sink + 10, z, '#eefcff', '#c4ecf6'); for (let j = 0; j * z < sink; j++) for (let i = 0; i * z < W; i++) if (P.rnd(i * 7 + j * 31) > 0.9) { const x = (i + 0.5) * z, y = (j + 0.5) * z; flower(c, x, y, z * 0.24, ['#ffb7d3', '#ffd98a', '#a9dcff'][(i + j) % 3], '#fff', 5, i); }
        // the window over the sink
        const ww = (S.land ? 230 : 128) * k, wh = (S.land ? 170 : 118) * k, wx = S.land ? Math.max(S.ins.left + 14, S.cx - 330 * k) : S.cx - 180 * k, wy = S.land ? S.top + 6 * k : S.tap[1] - 66 * k; { body(c, () => rr(c, wx, wy, ww, wh, 16 * k), '#fff', 5); c.save(); rr(c, wx + 12 * k, wy + 12 * k, ww - 24 * k, wh - 24 * k, 9 * k); c.clip(); c.fillStyle = lg(c, 0, wy, 0, wy + wh, '#9fdcff', '#e6f8ff'); c.fillRect(wx, wy, ww, wh); dot(c, wx + ww * 0.8, wy + wh * 0.3, wh * 0.15); c.fillStyle = '#ffd94a'; c.fill(); P.cloud(c, wx + ww * 0.32, wy + wh * 0.38, wh * 0.13, '#fff'); c.fillStyle = '#8fdc8a'; oval(c, wx + ww * 0.3, wy + wh * 1.1, ww * 0.5, wh * 0.36); c.fill(); c.fillStyle = '#7accA0'; oval(c, wx + ww * 0.85, wy + wh * 1.12, ww * 0.44, wh * 0.36); c.fill(); c.restore(); rr(c, wx + 12 * k, wy + 12 * k, ww - 24 * k, wh - 24 * k, 9 * k); ink(c, 4); }
        // the counter and the sink
        K.table(c, S, sink, '#8fd9e6', '#5bb9cd'); const dw = 210 * k, d0 = S.cx - Math.ceil((S.cx + dw) / dw) * dw; for (let x = d0, i = 0; x < W + dw; x += dw, i++) { body(c, () => rr(c, x + 9 * k, sink + 44 * k, dw - 18 * k, H - sink + 40, 16 * k), lg(c, 0, sink, 0, H, '#aee7f0', '#7ecfde'), 4); heart(c, x + (i % 2 ? 34 : 176) * k, sink + 92 * k, 13 * k); c.fillStyle = '#ffd23f'; c.fill(); ink(c, 3.6); }
        rr(c, -20, sink + 4, W + 40, 22 * k, 6); c.fillStyle = lg(c, 0, sink, 0, sink + 26 * k, '#fff', '#dbe7f2'); c.fill(); ink(c, 4); body(c, () => { c.beginPath(); c.moveTo(S.cx - 224 * k, sink + 8 * k); c.lineTo(S.cx + 224 * k, sink + 8 * k); c.quadraticCurveTo(S.cx + 214 * k, sink + 78 * k, S.cx + 168 * k, sink + 80 * k); c.lineTo(S.cx - 168 * k, sink + 80 * k); c.quadraticCurveTo(S.cx - 214 * k, sink + 78 * k, S.cx - 224 * k, sink + 8 * k); c.closePath(); }, lg(c, 0, sink, 0, sink + 80 * k, '#ffffff', '#c8d8ea'), 5); body(c, () => rr(c, S.cx - 246 * k, sink - 14 * k, 492 * k, 32 * k, 15 * k), lg(c, 0, sink - 14 * k, 0, sink + 18 * k, '#ffffff', '#d5e2f0'), 5); if (!S.land) { const [a, b] = S.pile; body(c, () => rr(c, a - 78 * k, b + 6 * k, 156 * k, 60 * k, 10 * k), '#ffcf96', 5); }
        // the rack
        const r = S.rack; if (r.col) { const a = slot(0), b = slot(4), h0 = a[1] - 70 * k, h1 = b[1] + 66 * k; body(c, () => rr(c, r.x - 142 * k, h0 - 8 * k, 284 * k, h1 - h0 + 16 * k, 28 * k), lg(c, 0, h0, 0, h1, '#ffd79f', '#eeb069'), 5); body(c, () => rr(c, r.x - 126 * k, h0 + 8 * k, 252 * k, h1 - h0 - 16 * k, 16 * k), '#fff8ec', 4); } else { const a = slot(0), b = slot(4), w = b[0] - a[0] + 78 * k; body(c, () => rr(c, r.x - w / 2, r.y - 56 * k, w, 112 * k, 26 * k), lg(c, 0, r.y - 56 * k, 0, r.y + 56 * k, '#ffd79f', '#eeb069'), 5); body(c, () => rr(c, r.x - w / 2 + 9 * k, r.y - 46 * k, w - 18 * k, 92 * k, 17 * k), '#fff8ec', 4); }
        for (let i = 0; i < 5; i++) { const [x, y, s] = slot(i); oval(c, x, y, 112 * s, 112 * s); c.setLineDash([9 * k, 8 * k]); c.lineWidth = 3.4 * k; c.strokeStyle = 'rgba(60,150,190,.4)'; c.stroke(); c.setLineDash([]); }
      }
      function faucet(c) {
        const k = S.k, [x, y] = S.tap; c.save(); c.translate(x, y); c.scale(k, k); if (flow > 0.05) { const w = 26 * flow, y1 = 150 + 8 * Math.sin(S.t * 20); c.fillStyle = 'rgba(140,212,255,.8)'; c.beginPath(); c.moveTo(-w * 0.6, 48); c.bezierCurveTo(-w * 0.9, 80, -w * 1.2, 110, -w * 1.5, y1); c.lineTo(w * 1.5, y1); c.bezierCurveTo(w * 1.2, 110, w * 0.9, 80, w * 0.6, 48); c.fill(); c.lineCap = 'round'; c.setLineDash([26, 16]); c.lineDashOffset = -S.t * 520; c.lineWidth = 6; c.strokeStyle = 'rgba(255,255,255,.9)'; for (const q of [-0.4, 0.45]) { c.beginPath(); c.moveTo(w * q, 52); c.lineTo(w * q * 2.2, y1 - 8); c.stroke(); } c.setLineDash([]); }
        c.lineCap = 'round'; c.lineJoin = 'round'; body(c, () => rr(c, 104, -44, 26, 88, 11), '#b7c6dc', 5); const p = () => { c.beginPath(); c.moveTo(112, 0); c.lineTo(34, 0); c.quadraticCurveTo(0, 0, 0, 32); }; p(); c.lineWidth = 42; c.strokeStyle = LN; c.stroke(); p(); c.lineWidth = 29; c.strokeStyle = '#cdd9ea'; c.stroke(); c.save(); c.translate(0, -7); p(); c.lineWidth = 7; c.strokeStyle = 'rgba(255,255,255,.85)'; c.stroke(); c.restore(); body(c, () => rr(c, -26, 28, 52, 22, 8), '#b7c6dc', 5); body(c, () => rr(c, 60, -34, 20, 30, 6), '#cdd9ea', 5);
        c.save(); c.translate(70, -40); c.rotate(flow * 1.2 - 0.1); const q = step === 'foam' && !busy ? 1 + 0.09 * Math.sin(S.t * 7) : 1; c.scale(q, q); for (let i = 0; i < 4; i++) { c.rotate(TAU / 4); body(c, () => rr(c, 8, -10, 34, 20, 10), '#ff6f8f', 4.6); } dot(c, 0, 0, 16); c.fillStyle = '#ffd23f'; c.fill(); ink(c, 4.6); c.restore(); c.restore();
      }
      function dish(c, d, x, y, s, r = 0, over) { const [px, py, ps] = DISH[d.k].pic; c.save(); c.translate(x, y); c.rotate(r + (d.wob > 0 ? Math.sin(S.t * 26) * 0.12 * d.wob : 0)); c.scale(s, s); DISH[d.k].draw(c, d.col); c.save(); c.translate(px, py); c.scale(ps, ps); G.toyHead(c, d.q, S.t); c.restore(); if (over) over(); c.restore(); }
      function draw(c) {
        const k = S.k; for (const d of gone) { const [x, y, s] = slot(d.i); dish(c, d, x, y, s); }
        // the dishes that are still waiting
        const [px, py] = S.pile, wait = set.slice(D && D.fly == null ? no + 1 : no); wait.slice(0, 4).reverse().forEach((d, i, a) => { if (d === D) return; c.save(); c.globalAlpha = 1; const s = 0.3 * k, y = py - i * 26 * k; c.translate(px, y); c.scale(1, 0.42); c.rotate((i % 2 ? 1 : -1) * 0.06); dot(c, 0, 0, 120 * s * 1.5); c.fillStyle = css(light(d.col, 0.3)); c.fill(); ink(c, 5); dot(c, 0, 0, 84 * s * 1.5); c.fillStyle = css(light(d.col, 0.75)); c.fill(); if (i === a.length - 1) { K.blot(c, 4, 0, 44 * s * 1.5, '#8a4a2a', i + 3); } c.restore(); });
        faucet(c);
        if (D) {
          let x = S.cx + D.x, y = S.cy + D.y + Math.sin(S.t * 2) * 3 * k, s = k, r = D.rot; if (D.fly != null) { const [tx, ty, ts] = slot(D.i), e = D.fly * D.fly * (3 - 2 * D.fly); x = lerp(x, tx, e); y = lerp(y, ty, e) - Math.sin(e * Math.PI) * 90 * k; s = lerp(k, ts, e); r = e * TAU; }
          if (D.fly == null) { c.fillStyle = 'rgba(40,60,110,.16)'; oval(c, x, S.sink + 2 * k, 120 * k, 13 * k); c.fill(); } dish(c, D, x, y, s, r, () => { dirt.draw(c); suds.draw(c); });
        }
        // foam that lies in the sink, and its front edge
        if (sinkFoam > 0.02) { c.save(); c.globalAlpha = Math.min(1, sinkFoam * 2); for (let i = 0; i < 24; i++) { const z = (62 + 40 * P.rnd(i + 9)) * k; c.drawImage(K.foam.at('#ffffff', i), S.cx + (-218 + (i % 12) * 34 + (i > 11 ? 16 : 0)) * k, S.sink + (i > 11 ? 8 : -8) * k - z * (0.42 + 0.3 * sinkFoam * P.rnd(i)), z, z); } c.restore(); }
        puffs.draw(c);
        if (D && !busy && !playing) for (const p of S.ptr.values()) { c.save(); c.translate(p.x, p.y); c.rotate(Math.sin(S.t * 13) * 0.1); c.scale(k * 1.15, k * 1.15); K.TOOL.sponge(c, { wet: true }); c.restore(); }
        if (hint > 0 && !S.ptr.size) { if (playing) { const [x, y] = slot(gone[Math.floor(S.t * 1.2) % N].i); G.hand(c, S.t, S.min * 0.13, x, y); } else if (D && !busy) { if (step === 'foam') G.hand(c, S.t, S.min * 0.14, S.tap[0] + 70 * k, S.tap[1] - 40 * k); else { const [u, v] = dirt.most(); c.save(); c.translate(S.cx + (u + Math.sin(S.t * 5) * 46) * k, S.cy + v * k); c.scale(k, k); K.TOOL.sponge(c, { wet: true }); c.restore(); G.hand(c, S.t, S.min * 0.13, S.cx + (u - 46) * k, S.cy + v * k, S.cx + (u + 46) * k, S.cy + v * k); } } }
      }
      const poke = g.idle(6500, () => { if (busy || S.ptr.size) return; if (playing) { hint = 3; return; } if (!D) return; hint = 4.5; g.say(STEP[step] || STEP.dirt); });
      g.bot = () => { if (playing) { const [x, y] = slot(gone[songs % gone.length].i); return { tap: [x, y] }; } if (busy || !D) return null; if (step === 'foam') return tap > 0 ? null : { tap: [S.tap[0] + 70 * S.k, S.tap[1] - 40 * S.k] }; const [u, v] = dirt.most(); return { rub: [S.cx + u * S.k, S.cy + v * S.k, 60 * S.k] }; };
      S.size(); begin(); S.run();
    },
  });
})();
