/* 70 — صالون الشعر: a real-moving-hair salon. Wash, rinse, dry, brush, cut, grow, dye, curl, tie, decorate, then a photo. */
(() => {
  const { rand, pick, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, css, light, dark, heart, twinkle } = Doll.util;
  const G = App.Girls;

  const COLORS = [
    { k: 'pink', n: 'وردي!', c: '#ff6fb5' }, { k: 'purple', n: 'بنفسجي!', c: '#9a5cf0' }, { k: 'blue', n: 'أزرق!', c: '#3f97f7' }, { k: 'mint', n: 'أخضر!', c: '#3ccf8e' },
    { k: 'yellow', n: 'أصفر!', c: '#ffd23f' }, { k: 'orange', n: 'برتقالي!', c: '#ff9138' }, { k: 'red', n: 'أحمر!', c: '#ec3b52' }, { k: 'brown', n: 'بنّي!', c: '#7a4a2c' }, { k: 'rainbow', n: 'ألوان قوس قزح!', c: 'rainbow' },
  ];
  const RAINBOW = ['#ff5f7a', '#ffa03c', '#ffe04a', '#5fd878', '#4fb0ff', '#a873f5'];
  const STYLES = [{ k: 'down', n: 'شعر مفتوح!' }, { k: 'pigs', n: 'ذيلان!' }, { k: 'pony', n: 'ذيل الحصان!' }, { k: 'braids', n: 'ضفيرتان!' }, { k: 'buns', n: 'كعكتان!' }];
  // what the helper says for every tool, and what each step asks for
  const TOOLS = [
    { k: 'shampoo', n: 'الشامبو!' }, { k: 'shower', n: 'الماء!' }, { k: 'dryer', n: 'مجفّف الشعر!' }, { k: 'brush', n: 'الفرشاة!' }, { k: 'scissors', n: 'المقصّ!' },
    { k: 'potion', n: 'دواء سحري يطيل الشعر!' }, { k: 'spray', n: 'اختاري لوناً!' }, { k: 'curler', n: 'هيا نجعّد الشعر!' }, { k: 'ties', n: 'اختاري تسريحة!' }, { k: 'crown', n: 'اختاري زينة!' },
  ];
  const STEPS = [
    { k: 'foam', tool: 'shampoo', ask: 'شعرها يحتاج إلى غسيل! ضعي الشامبو!' },
    { k: 'rinse', tool: 'shower', ask: 'رغوة كثيرة! اغسليها بالماء!' },
    { k: 'dry', tool: 'dryer', ask: 'شعرها مبلّل! جفّفيه بالهواء!' },
    { k: 'comb', tool: 'brush', ask: 'الآن مشّطي شعرها بالفرشاة!' },
    { k: 'style', tool: 'spray', ask: 'والآن اختاري لوناً جميلاً، أو تسريحة جديدة!' },
  ];
  const HELLO = { layla: 'أهلاً يا ليلى!', nour: 'أهلاً يا نور!', salma: 'أهلاً يا سلمى!', joud: 'أهلاً يا جود!', maryam: 'أهلاً يا مريم!' };
  const WOW = ['واو! ما أجمل شعرها!', 'يا لها من تسريحة رائعة!', 'أنتِ مصفّفة شعر رائعة!', 'شعرها جميل جداً!'];

  App.register({
    id: 'salon',
    name: 'صالون الشعر',
    emoji: '💇‍♀️',
    colors: ['#ffb8dc', '#ff6fb3', '#c93f86'],
    bg: '#ffe3f1',
    cat: 'girls',
    rank: 1,
    start(g) {
      const puffs = new G.Puffs(300);
      let doll = null, who = -1, foam = [], junk = [], mud = [], tool = null, color = COLORS[0], done = {}, busy = true, foamPeak = 0, wasWet = 0, tSnip = 0, tSound = 0, dyed = 0, wall = [], capeT = 0, arrive = 0, tCheck = 0, pointer = null, tMist = 0, styled = false, inkT = 0;

      const S = G.stage(g, { back, layout, tick, draw, down, move, up });
      const T = G.tray(g, TOOLS.map((t) => ({ ...t, draw: (c) => (t.k === 'ties' ? G.TOOL.ties(c) : G.TOOL[t.k](c, { color: color.c, t: 0.4 })) })), choose);
      const Sh = G.shelf(g);
      const cam = G.button(g, { k: 'camera', n: 'صورة', draw: (c) => G.TOOL.camera(c) }, snap, 'gl-cam');
      g.root.append(cam);

      // ---------- layout and background ----------
      function layout(S) {
        T.layout(S);
        const r = Sh.room(S, T.top, 9);
        const top = S.top + 6, bot = T.top - r.h - 8;
        const cs = clamp(S.min * 0.13, 58, 104);
        cam.style.cssText = `--gs:${cs}px;left:${Math.max(12, S.min * 0.025) + S.ins.left}px;top:${S.land ? S.H * 0.42 : S.top + 6}px`;
        cam.redraw(cs);
        const room = S.land ? S.W - (cs + 30) * 2 : S.W;
        S.s = Math.min((bot - top) / 452, room / 420);
        S.cx = S.W / 2; S.cy = top + 116 * S.s;
        if (doll) { doll.x = S.cx; doll.y = S.cy; doll.s = S.s; doll.lastX = null; doll.hair.ready = false; }
        Sh.relayout();
      }
      function back(c, S) {
        const { W, H } = S, u = S.min;
        G.SCENE.wall(c, S, '#ffe6f3', '#ffcfe6', 'rgba(255,255,255,.34)');
        const fy = Math.min(H - 20, S.cy + 300 * S.s);
        G.SCENE.floor(c, S, fy, '#e9b7dc', '#d79ccb');
        // the round mirror with bulbs behind the chair
        const R = 200 * S.s, mx = S.cx, my = S.cy + 34 * S.s;
        c.fillStyle = 'rgba(170,70,140,.18)'; c.beginPath(); c.arc(mx, my + 12, R + 20 * S.s, 0, TAU); c.fill();
        c.fillStyle = G.lg(c, mx - R, my - R, mx + R, my + R, '#fff3b8', '#ffc94f', '#e8962e'); c.beginPath(); c.arc(mx, my, R + 18 * S.s, 0, TAU); c.fill();
        c.fillStyle = G.lg(c, mx - R, my - R, mx + R, my + R, '#eafaff', '#c3e7fb', '#e6d9ff'); c.beginPath(); c.arc(mx, my, R, 0, TAU); c.fill();
        c.save(); c.beginPath(); c.arc(mx, my, R, 0, TAU); c.clip(); c.fillStyle = 'rgba(255,255,255,.5)'; c.rotate(0); for (const [o, w] of [[-0.72, 0.16], [-0.42, 0.06], [0.62, 0.1]]) { c.beginPath(); c.moveTo(mx + R * (o + 0.5), my - R); c.lineTo(mx + R * (o + 0.5 + w), my - R); c.lineTo(mx + R * (o - 0.5 + w), my + R); c.lineTo(mx + R * (o - 0.5), my + R); c.fill(); } c.restore();
        for (let i = 0; i < 18; i++) { const a = (i * TAU) / 18, x = mx + Math.cos(a) * (R + 9 * S.s), y = my + Math.sin(a) * (R + 9 * S.s), r = 7.5 * S.s, q = c.createRadialGradient(x, y, 0, x, y, r * 2.6); q.addColorStop(0, 'rgba(255,255,235,1)'); q.addColorStop(0.35, 'rgba(255,250,200,.95)'); q.addColorStop(1, 'rgba(255,240,160,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 2.6, 0, TAU); c.fill(); }
        // shelves with bottles
        if (S.land) for (const side of [-1, 1]) {
          const w = Math.min(u * 0.26, (W / 2 - R) * 0.62), x = side < 0 ? Math.max(20, S.ins.left + w * 0.16) : W - w - Math.max(20, S.ins.right + w * 0.16);
          for (const [r, y] of [[0, S.top + u * 0.13], [1, S.top + u * 0.32]]) {
            if (side < 0 && r === 1) continue;
            c.fillStyle = 'rgba(150,60,120,.18)'; c.fillRect(x + 4, y + 9, w, 9); c.fillStyle = '#fff'; G.rr(c, x, y, w, u * 0.017, 5); c.fill();
            const n = 5, cols = [['#ff9ccb', '#9fd8ff', '#ffe08a', '#c7a4ff', '#9fe8b8'], ['#9fe8b8', '#ffb38a', '#ff9ccb', '#9fd8ff', '#ffe08a']][(r + (side > 0)) % 2];
            for (let i = 0; i < n; i++) { const bw = (w / n) * 0.62, h = u * (0.055 + ((i * 7 + r * 3) % 4) * 0.014), bx = x + (i + 0.5) * (w / n) - bw / 2; c.fillStyle = cols[i]; G.rr(c, bx, y - h, bw, h, bw * 0.28); c.fill(); c.fillStyle = 'rgba(255,255,255,.55)'; G.rr(c, bx + bw * 0.16, y - h * 0.86, bw * 0.18, h * 0.66, bw * 0.08); c.fill(); c.fillStyle = css(dark(cols[i], 0.22)); G.rr(c, bx + bw * 0.28, y - h - u * 0.014, bw * 0.44, u * 0.017, 2); c.fill(); }
          }
        }
        // souvenir photos of earlier customers
        const pw = Math.min(u * 0.13, 110);
        wall.slice(-3).forEach((p, i) => { const x = S.land ? W * 0.045 + S.ins.left + (i % 2) * pw * 1.15 : W - pw * (1.05 + i * 0.95), y = S.land ? H * 0.42 + cam.offsetHeight + 24 + Math.floor(i / 2) * pw * 1.3 : S.top + 4; if (y + pw * 1.2 > T.top) return; c.save(); c.translate(x + pw / 2, y + pw * 0.6); c.rotate((i - 1) * 0.08); c.fillStyle = 'rgba(120,40,100,.2)'; c.fillRect(-pw / 2 + 3, -pw * 0.55 + 5, pw, pw * 1.12); c.fillStyle = '#fff'; c.fillRect(-pw / 2, -pw * 0.55, pw, pw * 1.12); c.drawImage(p, 0, 0, p.width, p.height, -pw * 0.43, -pw * 0.48, pw * 0.86, pw * 0.86); c.fillStyle = '#ff5fa2'; c.beginPath(); c.arc(0, -pw * 0.55, 5, 0, TAU); c.fill(); c.restore(); });
      }

      // ---------- a new customer ----------
      function customer() {
        who = (who + 1 + (who < 0 ? Math.floor(rand(0, G.CAST.length)) : 0)) % G.CAST.length;
        const C = G.CAST[who];
        doll = G.make(C, { hair: { length: rand(0.86, 1) } });
        doll.x = S.cx + S.W * 0.75; doll.y = S.cy; doll.s = S.s;
        doll.wear.dress = CAPE;
        doll.blush = 0.8;
        doll.hair.locks.forEach((k) => { k.mess = k.kind === 'fringe' ? 0.8 : rand(0.8, 1.1); });
        doll.paintFace = paintMud;
        doll.tieCol = pick(['#ff5fa2', '#8f6bff', '#3fb0ff', '#ff9138']);
        foam = []; done = {}; foamPeak = 0; wasWet = 0; dyed = 0; styled = false; tool = null; busy = true; capeT = 0; arrive = 1;
        const L = doll.hair.locks.filter((k) => k.kind === 'top');
        junk = [['🍃', 0.55], ['🍂', 0.5], ['🐞', 0.36], ['🍬', 0.42]].map(([ch, r], i) => ({ ch, r, k: L[(i * 5 + 3) % L.length], i: 5 + ((i * 3) % 6), ph: rand(0, 6) }));
        mud = [[-52, 34, 9], [58, 58, 7], [20, 80, 6]].map(([x, y, r]) => ({ x, y, r, a: 1 }));
        T.reset(); Sh.hide(); cam.classList.remove('hint');
        g.progress(0, STEPS.length);
        Sound.whoosh();
        g.say(HELLO[C.k] + ' ' + STEPS[0].ask);
        g.timeout(() => { busy = false; T.hint('shampoo'); poke(); }, 900);
      }
      // the salon cape
      const CAPE = { k: 'cape', type: 'salon', a: '#fff1f8', b: '#ffc4e0', top: '#fff1f8', sleeve: 'none' };

      const next = () => STEPS.find((s) => !done[s.k]);
      function finish(k, x, y) {
        if (done[k]) return;
        done[k] = true;
        const n = STEPS.filter((s) => done[s.k]).length;
        g.progress(n, STEPS.length);
        Sound.good();
        FX.burst(x == null ? S.cx : x, y == null ? S.cy : y, { count: 22, speed: 420, colors: ['#ff8fc8', '#ffe27a', '#fff', '#c7a4ff'] });
        doll.mood('laugh', 1.6);
        const s = next();
        T.hint(null);
        g.timeout(() => {
          if (busy) return;
          if (s) { g.say(G.cheer() + ' ' + s.ask); T.hint(s.tool); } else { g.say('جميلة جداً! اضغطي على الكاميرا!'); cam.classList.add('hint'); }
        }, 500);
        poke();
      }
      const poke = g.idle(11000, () => {
        if (busy || S.ptr.size) return;
        const s = next();
        if (s) { g.say(s.ask); T.hint(s.tool); } else { g.say('اضغطي على الكاميرا!'); cam.classList.add('hint'); }
      });

      // ---------- choosing tools ----------
      function choose(it) {
        if (busy) return;
        poke();
        Sound.tap();
        T.hint(null);
        tool = it.k;
        T.select(it.k);
        g.say(it.n);
        if (it.k === 'spray') Sh.show(COLORS.map((C) => ({ ...C, draw: (c) => G.ICON.color(c, C.c) })), (C) => { color = C; Sound.pop(); g.say(C.n); T.redraw('spray'); poke(); }, { on: color.k });
        else if (it.k === 'ties') Sh.show(STYLES.map((s) => ({ ...s, draw: (c) => G.ICON.face(c, { ...G.CAST[who], hair: { ...G.CAST[who].hair, color: doll.hair.cap } }, s.k) })), (s, b) => setStyle(s, b), { on: doll.hair.style });
        else if (it.k === 'crown') Sh.show([...Doll.WARDROBE.head.filter((h) => h.k !== 'veil').map((h) => ({ ...h, draw: (c) => G.ICON.head(c, h) }))], (h) => wear(h), { on: doll.wear.head && doll.wear.head.k });
        else Sh.hide();
      }
      function setStyle(s) {
        if (busy) return;
        poke();
        doll.hair.setStyle(s.k);
        Sound.whoosh(); g.timeout(() => { Sound.pop(); Sound.sparkle(); }, 420);
        g.say(s.n);
        doll.mood('happy', 1.4);
        styled = true;
        if (done.comb || done.foam) g.timeout(() => finish('style'), 900);
      }
      function wear(h) {
        if (busy) return;
        poke();
        doll.wear.head = doll.wear.head && doll.wear.head.k === h.k ? null : h;
        Sound.pop(); if (doll.wear.head) { Sound.sparkle(); g.say(h.n); FX.burst(S.cx, S.cy - 90 * S.s, { count: 16, speed: 300, kinds: ['star'] }); doll.mood('love', 1.6); styled = true; if (done.comb || done.foam) g.timeout(() => finish('style'), 900); }
      }

      // ---------- fingers ----------
      function down(p) {
        if (busy) return;
        poke(); pointer = p; p.stroke = 0; tSnip = 0; tMist = 0;
        doll.look(p.x, p.y);
        if (!tool) { const s = next(); if (s) { T.hint(s.tool); g.say(s.ask); } doll.mood('laugh', 1); doll.jump(260); Sound.pop(); }
      }
      function move(p) { if (!busy) doll.look(p.x, p.y); }
      function up() { pointer = S.ptr.size ? [...S.ptr.values()][0] : null; if (!pointer) doll.look(null); poke(); }

      const buzz = (every, fn) => { if (S.t - tSound > every) { tSound = S.t; fn(); } };
      function work(p, dt) {
        const s = S.s, x = p.x / s, y = p.y / s, H = doll.hair, vx = p.vx / s, vy = p.vy / s, spd = Math.hypot(vx, vy);
        if (tool === 'shampoo') {
          if (S.t - tMist < 0.035) return; tMist = S.t;
          H.near(x, y, 58, (k, i, f) => {
            if (k.kind === 'back' && !k.front) return; // foam only where it can be seen
            const at = k.fm || (k.fm = new Uint8Array(k.n));
            if (at[i] >= (i < 3 ? 1 : 2) || Math.random() > 0.2 * f + 0.05 || foam.length > 320) return;
            at[i]++; foam.push({ k, i, r: rand(10, 20), ox: rand(-14, 14), oy: rand(-14, 14), t: 0 });
          });
          if (spd > 1.5) buzz(0.13, () => { Sound.noise({ dur: 0.12, vol: 0.13, freq: rand(900, 1700), q: 1.2 }); if (Math.random() < 0.4) Sound.tone({ freq: rand(700, 1300), slide: rand(300, 600), dur: 0.07, vol: 0.07 }); });
          if (Math.random() < 0.3) puffs.add({ kind: 'bubble', x: p.x + rand(-40, 40), y: p.y + rand(-30, 30), vx: rand(-20, 20), vy: rand(-90, -40), r: rand(5, 13) * s, life: rand(1, 2) });
        } else if (tool === 'shower') {
          for (let i = 0; i < 5; i++) puffs.add({ kind: 'drop', x: p.x + rand(-32, 32) * s, y: p.y + 14 * s, vx: rand(-30, 30), vy: rand(520, 700) * s, g: 700, r: rand(2.4, 4.4) * s, col: pick(['#8fd4ff', '#bfe8ff', '#6cc0ff']), life: rand(0.35, 0.6), al: 0.9 });
          buzz(0.1, () => Sound.noise({ dur: 0.22, vol: 0.12, freq: 3200, q: 0.5, type: 'highpass' }));
          for (const k of H.locks) {
            let hit = 0;
            for (let i = 0; i < k.m; i++) { const px = k.p[i * 3], py = k.p[i * 3 + 1]; if (Math.abs(px - x) < 48 && py > y - 14 && py < y + 210) hit++; }
            if (hit) { k.wet = Math.min(1, k.wet + dt * 1.9); k.curl = Math.max(0, k.curl - dt * 1.5); k.mess = Math.max(k.wet > 0.5 ? 0.3 : 0, k.mess - dt * 0.35); }
          }
          for (let i = foam.length - 1; i >= 0; i--) { const f = foam[i], q = f.i * 3, fx = f.k.p[q] + f.ox, fy = f.k.p[q + 1] + f.oy; if (Math.abs(fx - x) < 56 && fy > y - 30 && fy < y + 220 && Math.random() < dt * 7) { f.k.fm[f.i] = Math.max(0, f.k.fm[f.i] - 1); foam.splice(i, 1); puffs.add({ kind: 'dot', x: fx * s, y: fy * s, vx: rand(-20, 20), vy: rand(60, 160), g: 500, r: f.r * s * 0.8, r1: 2, al: 0.9, life: 0.7 }); } }
          mud.forEach((m) => { if (Math.abs(m.x - (x - doll.worldX)) < 50 && m.y > y - doll.worldY - 20) m.a = Math.max(0, m.a - dt * 1.6); });
          shake(x, y, 40, dt * 1.4);
          wasWet = Math.max(wasWet, avg('wet'));
          if (Math.random() < 0.03) doll.mood('laugh', 0.8);
        } else if (tool === 'dryer') {
          const dx = doll.worldX - x, dy = doll.worldY + 60 - y;
          p.ang = p.ang == null ? Math.atan2(dy, dx) : p.ang + angDiff(Math.atan2(dy, dx), p.ang) * Math.min(1, dt * 7);
          for (const k of H.locks) { const d = Math.hypot(k.p[(k.m >> 1) * 3] - x, k.p[(k.m >> 1) * 3 + 1] - y); if (d < 330) { k.wet = Math.max(0, k.wet - dt * 0.75 * (1.3 - d / 330)); } }
          buzz(0.09, () => { Sound.noise({ dur: 0.2, vol: 0.13, freq: 900, q: 0.6, type: 'lowpass' }); Sound.tone({ freq: 172, type: 'sawtooth', dur: 0.14, vol: 0.014 }); });
          if (Math.random() < 0.5) puffs.add({ x: p.x + Math.cos(p.ang) * 40 * s, y: p.y + Math.sin(p.ang) * 40 * s, vx: Math.cos(p.ang + rand(-0.25, 0.25)) * 620 * s, vy: Math.sin(p.ang + rand(-0.25, 0.25)) * 620 * s, r: 3 * s, r1: 15 * s, col: '#fff', al: 0.4, life: 0.45 });
          shake(x, y, 90, dt * 0.8);
          if (Math.random() < 0.02) doll.mood('laugh', 1);
        } else if (tool === 'brush') {
          const n = H.brush(x, y, vx, vy);
          if (spd > 2 && n) { buzz(0.11, () => Sound.noise({ dur: 0.1, vol: 0.12, freq: rand(2600, 3800), q: 1.6 })); if (Math.random() < 0.35) puffs.add({ kind: 'twinkle', x: p.x + rand(-34, 34) * s, y: p.y + rand(-34, 34) * s, r: rand(7, 14) * s, col: '#fff', life: 0.6, vy: 20 }); }
          if (spd > 2) shake(x, y, 60, dt * 2.6);
        } else if (tool === 'scissors') {
          tSnip -= dt; p.open = Math.max(0, tSnip / 0.24);
          if (tSnip <= 0) {
            tSnip = 0.24;
            Sound.noise({ dur: 0.045, vol: 0.32, freq: 5200, q: 1.5 }); Sound.noise({ dur: 0.05, vol: 0.3, freq: 3600, q: 1.5, delay: 0.055 });
            const n = H.cut(x, y); if (n) { doll.mood('wow', 0.7); styled = true; shake(x, y, 60, 1); }
          }
        } else if (tool === 'potion') {
          if (H.grow(x, y, 130, dt)) { buzz(0.12, () => Sound.tone({ freq: 500 + ((S.t * 700) % 900), type: 'triangle', dur: 0.14, vol: 0.09 })); }
          if (Math.random() < 0.6) puffs.add({ kind: Math.random() < 0.5 ? 'star' : 'dot', x: p.x - 24 * s + rand(-8, 8), y: p.y + 10 * s, vx: rand(-60, 40), vy: rand(60, 180), g: 260, r: rand(3, 7) * s, col: pick(['#8ff0a8', '#d6ffb8', '#ffe27a', '#fff']), life: 0.9, vr: rand(-5, 5) });
        } else if (tool === 'spray') {
          let n = 0;
          if (color.c === 'rainbow') n = H.near(x, y, 60, (k, i, f) => { const c0 = Doll.util.rgb(RAINBOW[Math.min(5, Math.floor((i / k.n) * 6.2))]), c1 = k.col[i], a = 0.3 * (0.4 + f); for (let j = 0; j < 3; j++) c1[j] = lerp(c1[j], c0[j], a); });
          else n = H.dye(x, y, color.c, 60, 0.26);
          const col = color.c === 'rainbow' ? pick(RAINBOW) : color.c;
          if (y < doll.worldY - 40 && Math.abs(x - doll.worldX) < 110) { const v = Doll.util.rgb(color.c === 'rainbow' ? RAINBOW[0] : color.c); for (let j = 0; j < 3; j++) H.cap[j] = lerp(H.cap[j], v[j], 0.1); }
          for (let i = 0; i < 3; i++) puffs.add({ x: p.x + rand(-16, 16) * s, y: p.y + rand(-16, 16) * s, vx: rand(-70, 70), vy: rand(-60, 60), r: 5 * s, r1: rand(15, 26) * s, col: css(light(col, 0.25)), al: 0.34, life: 0.5 });
          buzz(0.1, () => Sound.noise({ dur: 0.16, vol: 0.12, freq: 4800, q: 0.7, type: 'highpass' }));
          if (n) { dyed += n * dt; if (dyed > 26 && !styled) { styled = true; } if (Math.random() < 0.02) doll.mood('wow', 1); }
        } else if (tool === 'curler') {
          if (H.curlAt(x, y, 66, dt * 1.7)) { buzz(0.16, () => { Sound.noise({ dur: 0.18, vol: 0.08, freq: 6000, q: 0.6, type: 'highpass' }); Sound.tone({ freq: rand(500, 700), slide: rand(800, 1100), dur: 0.12, vol: 0.05 }); }); styled = true; if (Math.random() < 0.4) puffs.add({ x: p.x + rand(-20, 20) * s, y: p.y, vx: rand(-14, 14), vy: rand(-90, -50), r: 5 * s, r1: 18 * s, al: 0.5, life: 0.9 }); }
        }
      }
      const angDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= TAU; while (d < -Math.PI) d += TAU; return d; };
      // leaves and sweets stuck in the hair fly away
      function shake(x, y, r, amt) {
        for (let i = junk.length - 1; i >= 0; i--) { const j = junk[i], q = Math.min(j.i, j.k.m - 1) * 3; if (Math.hypot(j.k.p[q] - x, j.k.p[q + 1] - y) < r + 24) { j.hp = (j.hp == null ? 1 : j.hp) - amt; if (j.hp <= 0) { junk.splice(i, 1); puffs.add({ kind: 'emoji', ch: j.ch, x: j.k.p[q] * S.s, y: j.k.p[q + 1] * S.s, vx: rand(-220, 220), vy: -320, g: 900, r: 30 * j.r * S.s, life: 1.4, vr: rand(-5, 5), al: 1 }); Sound.pop(); } } }
      }
      const avg = (f) => { let a = 0; for (const k of doll.hair.locks) a += k[f]; return a / doll.hair.locks.length; };

      function check() {
        let pts = 0, cov = 0;
        for (const k of doll.hair.locks) if (k.kind !== 'back') for (let i = 1; i < k.m; i++) { pts++; if (k.fm && k.fm[i]) cov++; }
        cov /= pts || 1; doll.cov = cov;
        foamPeak = Math.max(foamPeak, foam.length);
        if (!done.foam && cov > 0.42) finish('foam', S.cx, S.cy - 60 * S.s);
        if (done.foam && !done.rinse && foam.length < foamPeak * 0.1 && avg('wet') > 0.45) { foam = []; mud.forEach((m) => { m.a = 0; }); finish('rinse', S.cx, S.cy); }
        if (!done.dry && (done.rinse || wasWet > 0.5) && wasWet > 0.4 && avg('wet') < 0.1 && !foam.length) { doll.hair.locks.forEach((k) => { k.wet = 0; }); finish('dry', S.cx, S.cy); }
        if (!done.comb && avg('mess') < 0.16) { doll.hair.locks.forEach((k) => { k.mess = 0; k.shine = 1; }); while (junk.length) junk.pop(); finish('comb', S.cx, S.cy); }
        if (!done.style && styled && !S.ptr.size && (done.comb || done.foam)) finish('style', S.cx, S.cy);
      }

      // ---------- the photo ----------
      function snap() {
        if (busy) return;
        if (!STEPS.some((s) => done[s.k]) && !styled) { const s = next(); g.say(s.ask); T.hint(s.tool); Sound.tap(); return; }
        busy = true; pointer = null; tool = null; T.reset(); Sh.hide(); cam.classList.remove('hint');
        foam = []; junk = []; mud = []; doll.look(null); // a clean face for the photo
        doll.hair.locks.forEach((k) => { k.wet = 0; });
        doll.wear.dress = pick(Doll.WARDROBE.dress.filter((d) => d.type !== 'tutu')); // the cape comes off
        Sound.whoosh();
        doll.setPose('open', 0); doll.mood('love', 0); capeT = 1;
        FX.burst(S.cx, S.cy + 120 * S.s, { count: 36, speed: 620, colors: ['#ffc4e0', '#fff', '#ffe27a'] });
        g.timeout(() => {
          const w = Math.min(S.W, 430 * S.s), h = 420 * S.s, y = Math.max(0, S.cy - 128 * S.s);
          const cv = G.photo(g, S, { rect: { x: S.cx - w / 2, y, w, h: Math.min(h, S.H - y) }, text: pick(WOW), then: () => { doll.setPose('wave', 0); g.say('شكراً لكِ!'); leave = 1; g.timeout(() => { leave = 0; S.repaint(); customer(); }, 1500); } });
          const small = document.createElement('canvas'); small.width = small.height = 200;
          g.timeout(() => { const a = Math.min(cv.width, cv.height); small.getContext('2d').drawImage(cv, (cv.width - a) / 2, 0, a, a, 0, 0, 200, 200); wall.push(small); }, 60);
        }, 900);
      }
      let leave = 0;

      // ---------- every frame ----------
      function tick(dt) {
        if (!doll) return;
        if (arrive > 0) { arrive = Math.max(0, arrive - dt * 1.5); const e = 1 - Math.pow(arrive, 3); doll.x = lerp(S.cx + S.W * 0.75, S.cx, 1 - Math.pow(1 - e, 1)); }
        if (leave) doll.x -= S.W * 0.8 * dt;
        doll.hair.wind = null;
        const p = pointer;
        if (p && !busy && tool) {
          work(p, dt);
          if (tool === 'dryer' && p.ang != null) {
            const s = S.s, wx = p.x / s, wy = p.y / s, ux = Math.cos(p.ang), uy = Math.sin(p.ang), t = S.t;
            doll.hair.wind = (x, y, z, k, i) => {
              const dx = x - wx, dy = y - wy, al = dx * ux + dy * uy; if (al < -30) return null;
              const off = Math.abs(-dx * uy + dy * ux), f = Math.max(0, 1 - off / (90 + al * 0.55)) * Math.max(0, 1 - al / 460); if (f <= 0) return null;
              const n = 1 + 0.6 * Math.sin(t * 17 + k.ph * 4 + i * 0.7), a = 13500 * f * n; return [ux * a, uy * a - 3600 * f, Math.sin(t * 13 + k.ph * 5) * 2600 * f];
            };
          }
        }
        doll.update(dt);
        foam.forEach((f) => { f.t += dt; });
        puffs.step(dt);
        if ((tCheck += dt) > 0.25) { tCheck = 0; if (!busy) check(); }
        if (!busy && !pointer && Math.random() < dt * 0.1) doll.look(S.cx + rand(-300, 300), S.cy + rand(-100, 200));
      }
      function paintMud(c, d) { mud.forEach((m) => { if (m.a <= 0) return; const p = d.at(m.x, m.y); if (!p[3]) return; c.globalAlpha = m.a * 0.8; c.fillStyle = '#9a6b45'; c.beginPath(); c.ellipse(p[0], p[1], m.r * p[2], m.r * 0.8, 0.3, 0, TAU); c.ellipse(p[0] + m.r, p[1] + m.r * 0.5, m.r * 0.45 * p[2], m.r * 0.4, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }); }

      function draw(c) {
        if (!doll) return;
        const s = S.s;
        chair(c);
        doll.draw(c, { legs: false, shadow: false });
        // foam rides on the hair
        for (const f of foam) {
          const i = Math.min(f.i, f.k.m - 1) * 3, x = (f.k.p[i] + f.ox) * s, y = (f.k.p[i + 1] + f.oy) * s, r = f.r * s * Math.min(1, f.t * 6);
          c.drawImage(FOAM, x - r * 1.1, y - r * 1.1, r * 2.2, r * 2.2);
        }
        for (const j of junk) { const i = Math.min(j.i, j.k.m - 1) * 3, r = 60 * j.r * s; c.save(); c.translate(j.k.p[i] * s, j.k.p[i + 1] * s); c.rotate(Math.sin(S.t * 2 + j.ph) * 0.2 + j.ph); c.drawImage(FX.emojiImg(j.ch), -r / 2, -r / 2, r, r); c.restore(); }
        puffs.draw(c);
        if (pointer && tool && !busy && TOOL_AT[tool]) { const p = pointer; c.save(); c.translate(p.x, p.y); const k = clamp(s * 1.05, 0.8, 1.7); c.scale(k, k); TOOL_AT[tool](c, p); c.restore(); }
      }
      const FOAM = (() => {
        const cv = document.createElement('canvas'); cv.width = cv.height = 88; const c = cv.getContext('2d'); c.translate(44, 44);
        c.fillStyle = 'rgba(140,200,245,.6)'; c.beginPath(); c.arc(2, 4, 40, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.fill();
        c.fillStyle = 'rgba(190,225,255,.85)'; c.beginPath(); c.arc(11, 12, 17, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(6, 6, 17, 0, TAU); c.fill();
        return cv;
      })();
      // each tool is drawn so that its working point is under the finger
      const TOOL_AT = {
        shampoo: (c) => { c.translate(26, -40); c.rotate(0.3); G.TOOL.shampoo(c); },
        shower: (c) => { c.translate(0, -12); c.scale(1.25, 1.25); G.TOOL.shower(c); },
        dryer: (c, p) => { const a = p.ang || Math.PI; c.rotate(a - Math.PI); if (Math.cos(a) > 0) c.scale(1, -1); c.translate(20, 0); c.scale(1.2, 1.2); G.TOOL.dryer(c, { t: S.t }); },
        brush: (c) => { c.rotate(0.15); c.translate(26, 22); c.scale(1.15, 1.15); G.TOOL.brush(c); },
        scissors: (c, p) => { c.translate(40, 4); G.TOOL.scissors(c, { open: 0.05 + 0.4 * (p.open || 0) }); },
        potion: (c) => { c.translate(20, -30); c.rotate(-1.9); G.TOOL.potion(c, { t: S.t }); },
        spray: (c) => { c.translate(30, 26); G.TOOL.spray(c, { color: color.c }); },
        curler: (c) => { c.rotate(0.5); c.translate(26, 0); c.rotate(-0.0); G.TOOL.curler(c); },
      };
      function chair(c) {
        const s = S.s; c.save(); c.translate(doll.x, doll.y); c.scale(s, s);
        G.body(c, () => G.rr(c, -92, 120, 184, 300, 60), G.lg(c, -92, 0, 92, 0, '#b48cf2', '#d8c0ff', '#9f73e6'), 5); c.fillStyle = 'rgba(255,255,255,.35)'; G.rr(c, -74, 134, 40, 200, 20); c.fill(); c.restore();
      }

      if (App.debug) App.debug.salon = { S, get doll() { return doll; }, get foam() { return foam; }, get done() { return done; }, avg, cam, T, Sh, get busy() { return busy; } };
      S.size();
      customer();
      S.run();
    },
  });
})();
