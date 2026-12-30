/* b2 — محل الكيك: customers come and say which cake they would like: first only a colour, later also what shall be on it and how many.
   The child coats the cake, counts the decorations, hands the cake over and puts the coin into the jar. */
(() => {
  const { rand, randi, pick, shuffle, Sound, NUMS, Girls: G, Kit: K } = App;
  const { TAU, clamp, lerp, css, light, dark, star } = App.Doll.util, { lg, rr, body, LN, PAINT: P } = G, { oval, dot, ink, near, TOPS } = K;

  const CREAM = [['pink', '#ff9ccb', 'أريد كعكة وردية!'], ['blue', '#86cbff', 'أريد كعكة زرقاء!'], ['yellow', '#ffe06a', 'أريد كعكة صفراء!'], ['green', '#8fe39a', 'أريد كعكة خضراء!'], ['choc', '#8f583a', 'أريد كعكة بنّية!'], ['white', '#fffaf2', 'أريد كعكة بيضاء!'], ['violet', '#c3a0ff', 'أريد كعكة بنفسجية!'], ['red', '#ff7d7d', 'أريد كعكة حمراء!']];
  const WISH = {
    berry: ['ضع عليها فراولة واحدة!', 'ضع عليها فراولتين!', 'ضع عليها ثلاث فراولات!', 'ضع عليها أربع فراولات!', 'ضع عليها خمس فراولات!'], cherry: ['ضع عليها كرزة واحدة!', 'ضع عليها كرزتين!', 'ضع عليها ثلاث كرزات!', 'ضع عليها أربع كرزات!', 'ضع عليها خمس كرزات!'],
    star: ['ضع عليها نجمة واحدة!', 'ضع عليها نجمتين!', 'ضع عليها ثلاث نجمات!', 'ضع عليها أربع نجمات!', 'ضع عليها خمس نجمات!'], heart: ['ضع عليها قلباً واحداً!', 'ضع عليها قلبين!', 'ضع عليها ثلاثة قلوب!', 'ضع عليها أربعة قلوب!', 'ضع عليها خمسة قلوب!'], flower: ['ضع عليها زهرة واحدة!', 'ضع عليها زهرتين!', 'ضع عليها ثلاث زهور!', 'ضع عليها أربع زهور!', 'ضع عليها خمس زهور!'],
  };
  const THANKS = ['شكراً! ما ألذها!', 'هذه أطيب كعكة في العالم!', 'نم نم! شكراً لك!', 'شكراً! سآتي غداً أيضاً!'], N = 5, SPONGE = ['#ffd98a', '#ffb3cf', '#a9dcff', '#b9ecc0', '#ffc48a', '#8a5030'];
  const pot = (v) => (c) => { body(c, () => { c.beginPath(); c.moveTo(-36, -14); c.quadraticCurveTo(-36, 38, 0, 38); c.quadraticCurveTo(36, 38, 36, -14); c.closePath(); }, lg(c, -36, 0, 36, 0, '#ffffff', '#dfe8f5'), 5); c.save(); c.translate(0, -10); c.scale(1.02, 0.94); K.dollop(c, v); c.restore(); oval(c, 0, -13, 37, 9); c.save(); c.beginPath(); c.rect(-50, -13, 100, 20); c.clip(); oval(c, 0, -13, 37, 9); c.fillStyle = '#fff'; c.fill(); ink(c, 5); c.restore(); };
  const topAt = (i, n) => (n === 1 ? [0, 0] : [(i / n) * TAU + (n === 2 ? Math.PI / 2 : n === 4 ? Math.PI / 4 : 0), n < 4 ? 0.48 : 0.58]);
  const small = (cream, sp = '#ffd98a', deco = null, n = 0) => { const q = new K.Cake({ cream, layers: [sp], H: 104 }); for (let i = 0; i < n; i++) { const [a, r] = topAt(i, n); q.add({ a, r, s: 1.15, draw: TOPS[deco].draw }); } return q; };

  App.register({
    id: 'cakeshop', name: 'محل الكيك', emoji: '🧁', colors: ['#fff0df', '#ffb37a', '#e9724a'], bg: '#ffeedd', cat: 'cakes', rank: 4,
    pic(c) { const q = small('#ff9ccb', '#ffd98a', 'berry', 3); c.save(); c.translate(0, 34); c.scale(0.24, 0.24); K.cakeStand(c, 178, 0.33, 50); q.draw(c, 0); c.restore(); q.free(); c.save(); c.translate(0, -34); for (let i = 0; i < 6; i++) { body(c, () => { c.beginPath(); c.moveTo(-42 + i * 14, -14); c.lineTo(-28 + i * 14, -14); c.lineTo(-28 + i * 14, 2); c.arc(-35 + i * 14, 2, 7, 0, Math.PI); c.closePath(); }, i % 2 ? '#fff' : '#ff7a8a', 2.4); } c.restore(); },
    start(g) {
      g.root.classList.add('kw');
      const puffs = new G.Puffs(220), Sh = G.shelf(g), L = App.Learn.start(g, { board: true }), d = K.cook(), jobs = shuffle(['bear', 'bunny', 'cat', 'panda', 'fox', 'koala']);
      let who = null, want = null, cake = null, bare = null, coat = 0, coating = '', wish = null, step = 'wait', served = 0, slips = 0, tm = 0, hint = 0, cx = 0, cy = 0, give = 0, bites = 0, coin = null, coins = 0, drag = null, jarHop = 0, no = 0, first = true, ask = 0, done = 0, nod = 0, last = '';

      const S = G.stage(g, { thumb: true,
        layout(S) {
          const { W, H, land, ins } = S; S.k = land ? Math.min((H - S.top) / 560, W / 1080) : Math.min(W / 480, H / 960); const k = S.k, r = Sh.room(S, H - S.bot + 6, land ? 8 : 4); if (!land) r.h = (Sh.size + 8) * 2 + 16; const sh = land ? Math.max(Sh.w, Sh.size * 2.6) : 0;
          S.cy = land ? H - S.bot - 140 * k : H - r.h - 176 * k; S.x0 = land ? ins.left + 152 * k : W * 0.24; S.x1 = land ? (S.x0 + (W - sh - 120 * k)) / 2 : W / 2; S.x2 = land ? W - sh - 118 * k : W * 0.78; S.c0 = S.cy + (land ? 46 : 66) * k; S.ck = k * (land ? 0.8 : 0.74); S.hs = k * (land ? 0.86 : 0.76);
          S.hy = S.cy - (land ? 128 : 150) * S.hs; const top = S.top + 4; if (land) S.bub = [S.x1 + 4 * k, top + 92 * k, 300 * k, 168 * k]; else { const y1 = S.hy - 180 * S.hs; S.bub = [W / 2, Math.max(top + 84 * k, y1 - 74 * k), Math.min(W - 40, 330 * k), 168 * k]; } S.jar = land ? [S.x0 - 96 * k, H - S.bot - 2 * k, 0.78 * k] : [W * 0.13, S.c0 + 74 * k, 0.72 * k]; d.s = S.hs * 0.92; d.x = S.x2; d.y = S.cy - (land ? 138 : 156) * S.hs; if (!drag && !give) { cx = S.x1; cy = S.c0; } Sh.relayout();
        },
        back, tick, draw,
        down(p) {
          poke(); hint = 0; first = false; const k = S.k;
          if (coin && !coin.go && Math.hypot(p.x - coin.x, p.y - coin.y) < 90 * k) { putCoin(); return; } if (step === 'give' && Math.abs(p.x - cx) < 170 * S.ck && p.y > cy - 260 * S.ck && p.y < cy + 80 * S.ck) { drag = { id: p.id, dx: cx - p.x, dy: cy - p.y, x0: p.x, y0: p.y, far: 0 }; Sound.pick(); return; }
          if (who && Math.hypot(p.x - who.x, p.y - S.hy) < 110 * S.hs) { nod = 1; Sound.blip(520, 0.08); if (step === 'cream' || step === 'top') order(true); } else if (Math.hypot(p.x - d.x, p.y - d.y) < 110 * d.s) { d.jump(); Sound.blip(700, 0.08); }
        },
        move(p) { if (drag && drag.id === p.id) { cx = p.x + drag.dx; cy = p.y + drag.dy; drag.far = Math.max(drag.far, Math.hypot(p.x - drag.x0, p.y - drag.y0)); } },
        up(p) { if (drag && drag.id === p.id) { const near_ = Math.hypot(cx - who.x, (cy - S.cy) * 0.6) < 210 * S.k, tap = drag.far < 14; drag = null; if (near_ || tap) hand(); else Sound.drop(); } },
      });

      function enter() {
        const lv = L.step, k = jobs[served % 6]; if (cake) cake.free(); if (bare) bare.free(); if (wish) wish.free(); step = 'enter'; tm = 0; slips = 0; coat = 0; coating = ''; give = bites = 0; done = 0; cx = S.x1; cy = S.c0; coin = null;
        const nc = lv < 2 ? 3 : lv < 6 ? 4 : lv < 12 ? 6 : 8, pool = shuffle(CREAM).slice(0, nc), c0 = pool.find((q) => q[0] !== last) || pool[0]; last = c0[0]; const kinds = shuffle(Object.keys(WISH)), n = lv < 2 ? 0 : lv < 4 ? randi(1, 2) : lv < 8 ? randi(2, 3) : randi(2, 5), top = kinds[0];
        want = { c: c0, n, top, pool: shuffle(pool), kinds: shuffle(kinds.slice(0, lv < 4 ? 2 : lv < 8 ? 3 : 5)) }; const sp = pick(SPONGE); bare = new K.Cake({ layers: [sp, pick(SPONGE)], H: 104 }); cake = null; wish = small(c0[1], sp, top, n);
        who = { ...K.friend(k, served, { top: ['hat', 'flower', 'crown', 'bow'][served % 4] }), x: -160 * S.k, go: S.x0 }; Sound.tone({ freq: 1319, dur: 0.5, vol: 0.16 }); Sound.tone({ freq: 1047, dur: 0.7, vol: 0.16, delay: 0.28 }); g.timeout(() => { step = 'cream'; tm = 0; ask = 1; Sound.pop(); order(); g.timeout(() => { if (step === 'cream') { Sh.show(want.pool.map((q) => ({ k: q[0], v: q[1], n: '', draw: pot(q[1]) })), cream); S.size(); hint = served ? 0 : 6; } }, served ? 250 : 900); }, 1000); poke();
      }
      const order = (both) => { if (step !== 'top') g.say(want.c[2]); if (want.n && (both || step === 'top')) g.quiet(() => { if (step === 'cream' || step === 'top') g.say(WISH[want.top][want.n - 1]); }, 100, 1500); }; L.repeat = () => order(true);
      function wrong(k, b) { slips++; no = 1; Sound.oops(); if (b) { b.classList.remove('on'); App.anim(b, 'shake', 500); } L.still(700); g.timeout(() => order(), 350); if (slips > 1) Sh.hint(k); }
      function cream(q, b) {
        if (step !== 'cream' || coating) return; poke(); hint = 0; if (q.k !== want.c[0]) { wrong(want.c[0], b); return; }
        coating = q.v; coat = 0; cake = new K.Cake({ layers: bare.layers, H: 104, cream: q.v }); Sound.sparkle(); Sound.noise({ dur: 0.7, vol: 0.14, freq: 700, sweep: 500, q: 0.7 }); d.setPose('cheer', 0.8); Sh.hint(null); g.say(App.pick(['ممتاز!', 'رائع!', 'أحسنت!']));
        g.timeout(() => { Sh.hide(); if (want.n) { step = 'top'; tm = 0; g.quiet(() => { order(); }, 100, 900); Sh.show(want.kinds.map((x) => ({ k: x, n: '', draw: (c) => { c.save(); c.translate(0, 26); c.scale(1.35, 1.35); TOPS[x].draw(c, 1); c.restore(); } })), topping); S.size(); if (served < 3) hint = 5; } else ready(); }, 950);
      }
      function topping(q, b) {
        b.classList.remove('on'); if (step !== 'top' || done >= want.n) return; poke(); hint = 0; if (q.k !== want.top) { wrong(want.top, b); return; }
        const [a, r] = topAt(done, want.n); cake.add({ a, r, s: 1.15, pop: 0.01, drop: 1, draw: TOPS[q.k].draw }); done++; g.say(NUMS[done]); Sound.tone({ freq: 240, slide: 60, dur: 0.12, vol: 0.2, delay: 0.16 }); G.chime([72, 74, 76, 77, 79][done - 1], 0.18, 0.16); if (done === want.n) { step = 'set'; g.quiet(ready, 450, 1300); }
      }
      function ready() { step = 'give'; tm = 0; Sh.hide(); S.size(); Sound.tone({ freq: 2093, dur: 0.9, vol: 0.2 }); for (let i = 0; i < 5; i++) K.gleam(puffs, S.x1 + rand(-110, 110) * S.ck, S.c0 - rand(20, 130) * S.ck, 20 * S.k); hint = 6; if (served < 2) g.say('أعط الكعكة للزبون!'); poke(); }
      function hand() { if (step !== 'give') return; step = 'eat'; tm = 0; give = 0.001; hint = 0; who.chew = 1; Sound.whoosh(0.25); L.board(slips, 0, 3); g.timeout(eat, 480); }
      function eat() { for (let i = 0; i < 3; i++) g.timeout(() => { bites++; Sound.chomp(); for (let j = 0; j < 10; j++) puffs.add({ x: who.x + rand(-40, 60) * S.k, y: S.cy - rand(20, 90) * S.k, vx: rand(-130, 130) * S.k, vy: rand(-170, -20) * S.k, g: 620 * S.k, r: rand(3, 6) * S.k, col: pick([want.c[1], '#ffd98a', '#fff']), al: 1, life: 0.8 }); }, i * 330); g.timeout(() => { who.chew = 0; who.mouth = 0; K.cheerUp(who, 2.4); g.say(THANKS[served % 4]); d.setPose('wave', 1.6); d.mood('happy', 2); pay(); }, 1080); }
      function pay() { g.timeout(() => { coin = { x: who.x + 40 * S.k, y: S.cy - 40 * S.k, vx: 90 * S.k, vy: -420 * S.k, t: 0, spin: 0 }; Sound.tone({ freq: 1760, dur: 0.12, vol: 0.18 }); Sound.tone({ freq: 2349, dur: 0.4, vol: 0.18, delay: 0.08 }); step = 'pay'; tm = 0; g.timeout(() => putCoin(), 5200); }, 900); }
      function putCoin() { if (!coin || coin.go) return; coin.go = 0.001; coin.x0 = coin.x; coin.y0 = coin.y; Sound.pick(); hint = 0; g.timeout(() => { coins++; jarHop = 1; coin = null; Sound.tone({ freq: 2637, dur: 0.1, vol: 0.2 }); Sound.tone({ freq: 3136, dur: 0.5, vol: 0.2, delay: 0.06 }); g.say(NUMS[coins]); served++; g.progress(served, N); ask = 0; who.go = -200 * S.k; who.bye = 1; step = 'bye'; g.timeout(served < N ? enter : end, 1100); }, 520); }
      function end() { step = 'end'; for (let i = 0; i < 26; i++) g.timeout(() => puffs.add({ kind: 'star', x: S.jar[0], y: S.jar[1] - 120 * S.jar[2], vx: rand(-60, 260) * S.k, vy: rand(-620, -320) * S.k, g: 700 * S.k, r: rand(9, 16) * S.k, col: '#ffd23f', al: 1, life: 1.6, vr: 4 }), i * 40); g.celebrate({ emoji: '🍰', text: 'أمهر بائع كيك!', say: 'خمس كعكات لخمسة أصدقاء! أحسنت!', then: () => { served = 0; coins = 0; g.progress(0, N); enter(); } }); }

      function tick(dt) {
        const k = S.k; tm += dt; hint = Math.max(0, hint - dt); no = Math.max(0, no - dt * 1.3); nod = Math.max(0, nod - dt * 2); jarHop = Math.max(0, jarHop - dt * 2.4); if (coating && coat < 1) coat = Math.min(1, coat + dt * 1.35); if (give) give = Math.min(1, give + dt * 2.4);
        if (who) { if (!who.bye) who.go = S.x0; const v = near(who.x, who.go, dt * 3.4); if (Math.abs(v - who.x) > 14 * dt * k * 3 && Math.abs(who.go - who.x) > 6) { who.hop = Math.abs(Math.sin(S.t * 10)) * 26; } else if (who.joy <= 0) who.hop = near(who.hop, 0, dt * 9); who.x = v; who.tilt = Math.sin(S.t * 22) * 0.16 * no + Math.sin(S.t * 14) * 0.08 * nod; who.lx = near(who.lx, step === 'enter' || step === 'bye' ? 0.3 : 0.8, dt * 5); who.ly = near(who.ly, 0.3, dt * 5); if (who.chew) who.mouth = step === 'eat' && tm > 0.48 ? 0.5 + 0.5 * Math.sin(S.t * 24) : near(who.mouth, 1, dt * 12); K.live(who, dt, S.t); }
        if (cake) for (const q of cake.items) { if (q.pop < 1) q.pop = Math.min(1, q.pop + dt * 5); if (q.drop > 0) q.drop = Math.max(0, q.drop - dt * 4.4); }
        if (!drag && !give) { cx = near(cx, S.x1, dt * 9); cy = near(cy, S.c0, dt * 9); }
        if (coin) { coin.spin += dt * 9; if (coin.go) { coin.go = Math.min(1, coin.go + dt * 2.1); const e = coin.go; coin.x = lerp(coin.x0, S.jar[0], e); coin.y = lerp(coin.y0, S.jar[1] - 130 * S.jar[2], e) - Math.sin(e * Math.PI) * 130 * k; } else if (!coin.rest) { coin.vy += 1300 * k * dt; coin.x += coin.vx * dt; coin.y += coin.vy * dt; if (coin.y > S.cy + 40 * k) { coin.y = S.cy + 40 * k; coin.rest = 1; Sound.tone({ freq: 1568, dur: 0.15, vol: 0.12 }); } } else { coin.spin = near(coin.spin, Math.round(coin.spin / TAU) * TAU, dt * 8); } }
        const l = drag ? [cx, cy] : who ? [who.x, S.hy] : [S.x1, S.c0]; d.look(l[0], l[1]); d.update(dt); puffs.step(dt); if (step === 'pay' && coin && coin.rest && tm > 1.6) hint = Math.max(hint, 0.2);
      }

      // ---------- the shop ----------
      function back(c, S) {
        const { W, H, k, cy } = S; c.fillStyle = lg(c, 0, 0, 0, cy, '#e6faf4', '#bdeadd'); c.fillRect(0, 0, W, cy); const z = 58 * k; c.lineWidth = 3 * k; c.strokeStyle = 'rgba(255,255,255,.62)'; for (let y = cy, j = 0; y > S.top * 0.5; y -= z * 0.5, j++) for (let x = j % 2 ? 0 : -z / 2; x < W + z; x += z) { c.beginPath(); c.arc(x, y, z / 2, Math.PI, 0); c.stroke(); }
        // shelves with cakes that are ready
        const shelf = (x, y, w, n, i0) => { oval(c, x + w / 2, y + 20 * k, w * 0.47, 7 * k); c.fillStyle = 'rgba(30,90,80,.12)'; c.fill(); body(c, () => rr(c, x, y, w, 15 * k, 6 * k), '#ffc98d', 4.6 * k); for (let i = 0; i < n; i++) { const q = small(CREAM[(i0 + i) % 8][1], '#ffd98a', Object.keys(WISH)[(i0 + i) % 5], [1, 3, 5][(i0 + i) % 3]); q.rot = i; c.save(); c.translate(x + ((i + 0.5) * w) / n, y - 21 * k); c.scale(S.sk * k, S.sk * k); K.cakeStand(c, 178, 0.33, 40, ['#fff', '#ffd3e3', '#d3ecff'][i % 3]); q.draw(c, 0); c.restore(); q.free(); } };
        S.sk = 0.31; if (S.land) { const y = S.top + 122 * k, xl = S.ins.left + 14 * k, xr = S.bub[0] + S.bub[2] / 2 + 26 * k, w0 = S.bub[0] - S.bub[2] / 2 - 26 * k - xl, w1 = Math.max(130 * k, S.x2 + 112 * k - xr); if (w0 > 110 * k) shelf(xl, y, w0, Math.max(1, Math.floor(w0 / (118 * k))), 3); shelf(xr, y, w1, Math.max(1, Math.floor(w1 / (118 * k))), 0); } else { S.sk = 0.25; if (S.bub[1] - S.bub[3] / 2 - S.top > 118 * k) shelf(W / 2 - 180 * k, S.top + 94 * k, 360 * k, 4, 0); }
        // the counter with a striped valance
        body(c, () => rr(c, -20, cy - 4 * k, W + 40, H, 0), lg(c, 0, cy, 0, H, '#ffd2a0', '#f0a56a'), 6 * k); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, cy + 2 * k, W, 8 * k); const y = S.land ? S.c0 + 72 * k : S.c0 + 80 * k, y2 = y + 70 * k; if (!S.land) for (let i = 0; i < 3; i++) { const w3 = (W - 48 * k) / 3, X = 12 * k + i * (w3 + 12 * k); body(c, () => rr(c, X, y2, w3, H - S.bot - y2 - 6, 18 * k), 'rgba(255,244,226,.75)', 4 * k); c.save(); c.translate(X + w3 / 2, (y2 + H - S.bot) / 2 + 18 * k); c.scale(1.5 * k, 1.5 * k); c.globalAlpha = 0.75; TOPS[['berry', 'heart', 'cherry'][i]].draw(c, 0); c.restore(); }
        const n = Math.ceil(W / (62 * k)), w = W / n; c.fillStyle = 'rgba(140,70,30,.16)'; c.fillRect(0, y, W, 60 * k); for (let i = 0; i < n; i++) body(c, () => { c.beginPath(); c.moveTo(i * w, y); c.lineTo(i * w + w, y); c.lineTo(i * w + w, y + 26 * k); c.arc(i * w + w / 2, y + 26 * k, w / 2, 0, Math.PI); c.closePath(); }, i % 2 ? '#ffffff' : '#ff8a98', 4 * k);
      }
      function mini(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); K.cakeStand(c, 178, 0.33, 40); wish.draw(c, S.t); c.restore(); }
      function draw(c) {
        const { k, cy: C } = S; c.save(); c.beginPath(); c.rect(0, 0, S.W, C - 3 * k); c.clip(); if (who) K.sitAt(c, who, who.x, S.hy, S.hs, S.t); d.draw(c, { legs: false }); c.restore();
        if (who && who.x > 0) for (const s of [-1, 1]) if (who.joy <= 0 && !who.bye) { c.save(); c.translate(who.x + s * 58 * S.hs, C); c.scale(S.hs, S.hs); G.paw(c, 0, 0, who); c.restore(); }
        K.jar && (c.save(), c.translate(S.jar[0], S.jar[1] - Math.sin(jarHop * Math.PI) * 16 * k), c.scale(S.jar[2], S.jar[2]), K.jar(c, coins, S.t), c.restore());
        if (step !== 'wait' && step !== 'end' && bites < 3 && bare) {
          const e = give, z = e * e * (3 - 2 * e), x = give ? lerp(cx, who.x + 26 * k, z) : cx, y = give ? lerp(cy, S.cy + 40 * k, z) : cy, s = S.ck * (give ? lerp(1, 0.76, z) : drag ? 1.05 : 1), b = step === 'enter' ? clamp(tm * 2 - 0.6, 0, 1) : 1; c.save(); c.translate(x, y); c.scale(s * b, s * b); K.cakeStand(c, 178, 0.33, 54);
          if (bites) { const a = [0, 0.9, 1.9][bites]; cake.part(c, S.t, -Math.PI / 2 + a, 1.5 * Math.PI - a - 0.2); } else { if (coat < 1 || !cake) bare.draw(c, S.t); if (cake && coat > 0) { if (coat < 1) { c.save(); const yy = lerp(-190, 90, coat); c.beginPath(); c.moveTo(-190, -260); c.lineTo(-190, yy); for (let i = 0; i < 8; i++) c.quadraticCurveTo(-190 + (i + 0.5) * 47.5, yy + 46 + 22 * Math.sin(i * 2.4), -190 + (i + 1) * 47.5, yy); c.lineTo(190, -260); c.closePath(); c.clip(); cake.draw(c, S.t); c.restore(); } else cake.draw(c, S.t); } } c.restore();
          if (coating && coat < 0.7) { c.save(); c.translate(x + 46 * k, y - 250 * S.ck); c.rotate(-1.1); c.scale(1.2 * k, 1.2 * k); pot(coating)(c); c.restore(); const w = 26 * k * Math.sin(coat * 1.4 * Math.PI); c.beginPath(); rr(c, x - w / 2, y - 238 * S.ck, w, 110 * S.ck, w / 2); c.fillStyle = coating; c.fill(); ink(c, 3, css(dark(coating, 0.4))); }
        }
        if (coin) { oval(c, coin.x, S.cy + 62 * k, 24 * k, 6 * k); c.fillStyle = 'rgba(90,40,30,.18)'; if (coin.rest && !coin.go) c.fill(); c.save(); c.translate(coin.x, coin.y - (coin.rest && !coin.go ? Math.abs(Math.sin(S.t * 5)) * 8 * k : 0)); K.coin(c, 34 * k, coin.spin); c.restore(); }
        ask = near(ask, ['cream', 'top', 'set', 'give'].includes(step) ? 1 : 0, 0.2); if (ask > 0.03 && who && wish) { const [x, y, w, h] = S.bub; c.save(); if (G.bubble(c, x, y, w, h, who.x + 62 * S.hs, S.hy - 70 * S.hs, { k: ask })) { if (!want.n) mini(c, x, y + 30 * k, 0.42 * k); else { mini(c, x - w * 0.26, y + 22 * k, 0.34 * k); const n = want.n, a = Math.min(46 * k, (w * 0.46) / Math.min(3, n)); for (let i = 0; i < n; i++) { const row = n > 3 ? (i < 3 ? 0 : 1) : 0, per = row ? n - 3 : Math.min(3, n), X = x + w * 0.21 + (i % 3 - (per - 1) / 2) * a, Y = y + (n > 3 ? (row ? 44 : 2) : 20) * k; c.save(); c.translate(X, Y + 12 * k); const u = i < done ? 1.12 : 0.92; c.scale(0.76 * k * u, 0.76 * k * u); c.globalAlpha = i < done ? 1 : 0.42; TOPS[want.top].draw(c, S.t); c.restore(); } K.text(c, App.arNum(n), x + w * 0.21, y - (n > 3 ? 48 : 40) * k, 46 * k, '#e8558f', null); } } c.restore(); }
        if (drag || give || step === 'give') {} puffs.draw(c); const H = S.min * 0.14;
        if (hint > 0 && !S.ptr.size) { if (step === 'cream' && !coating && tm > 1.2 && slips > 0) Sh.hint(want.c[0]); if (step === 'give') G.hand(c, S.t, H, cx, cy - 60 * S.ck, who.x, S.hy + 50 * S.hs); if (step === 'pay' && coin && coin.rest && !coin.go) G.hand(c, S.t, H, coin.x, coin.y); }
      }
      const poke = g.idle(6500, () => { if (step === 'cream' || step === 'top') { L.shown = true; order(true); Sh.hint(step === 'cream' ? want.c[0] : want.top); hint = 5; } else if (step === 'give') { hint = 6; g.say('أعط الكعكة للزبون!'); } else if (step === 'pay') hint = 5; });
      g.bot = () => { const btn = (k) => { const i = Sh.open ? Sh.items.findIndex((q) => q.k === k) : -1; if (i < 0) return null; const r = Sh.buttons[i].getBoundingClientRect(); return { tap: [r.x + r.width / 2, r.y + r.height / 2], pause: 450 }; }; if (step === 'cream' && !coating && tm > 1) { if (served === 1 && !slips) return btn(want.pool.find((q) => q[0] !== want.c[0])[0]); return btn(want.c[0]); } if (step === 'top' && done < want.n) return btn(want.top); if (step === 'give') return { drag: [[cx, cy - 50 * S.ck], [who.x, S.cy]], ms: 400 }; if (step === 'pay' && coin && coin.rest && !coin.go) return { tap: [coin.x, coin.y] }; return null; };
      S.size(); g.progress(0, N); enter(); S.run();
    },
  });
})();
