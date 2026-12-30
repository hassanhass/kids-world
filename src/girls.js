/* عالم الصغار — shared pieces of the girls' section: the cast of dolls, a drawing stage with fingers,
   picture buttons, option shelves, the souvenir photo, and the hand-drawn tools. */
(function () {
  const { el, rand, pick, Sound, FX, Doll } = App;
  const { TAU, clamp, lerp, css, dark, light, mix, star, heart, flower, bow, gem, twinkle } = Doll.util;

  App.style(`
.gl-cv{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.gl-tray{position:absolute;z-index:12;left:50%;bottom:var(--bot);transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;gap:var(--gg,10px);padding:var(--gg,10px);border-radius:calc(var(--gs,70px)*.42);background:rgba(255,255,255,.72);box-shadow:0 .7vmin 0 rgba(120,40,110,.14),0 2vmin 4vmin rgba(120,40,110,.14)}
.gl-b{position:relative;flex:none;width:var(--gs,70px);height:var(--gs,70px);border-radius:30%;background:linear-gradient(180deg,#fff,#fff3fa);box-shadow:0 .6vmin 0 rgba(150,60,130,.24);transition:transform .16s,box-shadow .16s,background .16s;overflow:visible}
.gl-b canvas{position:absolute;inset:4%;width:92%;height:92%;pointer-events:none}
.gl-b:active{transform:scale(.9)}
.gl-b.on{transform:translateY(-10%) scale(1.13);background:linear-gradient(180deg,#fff,#ffe3f2);box-shadow:0 0 0 .55vmin #ff7fc0,0 .8vmin 0 .4vmin rgba(150,60,130,.24)}
.gl-b.hint::after{content:"";position:absolute;inset:-9%;border-radius:34%;border:.8vmin solid #ffc42e;animation:gl-hint .9s ease-in-out infinite;pointer-events:none}
.gl-b.hint{animation:gl-hop .9s ease-in-out infinite}
.gl-b.done::before{content:"⭐";position:absolute;z-index:2;top:-16%;right:-14%;font-size:calc(var(--gs,70px)*.34);line-height:1}
@keyframes gl-hint{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.13);opacity:.55}}
@keyframes gl-hop{0%,100%{transform:translateY(0)}50%{transform:translateY(-12%)}}
.gl-shelf{position:absolute;z-index:11;display:flex;flex-wrap:wrap;justify-content:center;align-content:center;gap:var(--og,10px);padding:var(--og,10px);border-radius:calc(var(--os,64px)*.42);background:rgba(255,248,252,.88);box-shadow:0 .7vmin 0 rgba(120,40,110,.14)}
.gl-shelf .gl-b{width:var(--os,64px);height:var(--os,64px)}
.gl-shelf.in{animation:gl-in .32s cubic-bezier(.34,1.4,.64,1)}
@keyframes gl-in{from{transform:scale(.6);opacity:0}}
.gl-cam{position:absolute;z-index:13}
.gl-flash{position:absolute;inset:0;z-index:60;background:#fff;pointer-events:none;animation:gl-flash .7s ease-out forwards}
@keyframes gl-flash{from{opacity:1}to{opacity:0}}
.gl-photo{position:absolute;z-index:61;left:50%;top:50%;padding:2.2vmin 2.2vmin 1.2vmin;border-radius:2.4vmin;background:#fff;box-shadow:0 2vmin 6vmin rgba(70,10,70,.35);display:flex;flex-direction:column;align-items:center;gap:1vmin;pointer-events:none}
.gl-photo canvas{display:block;border-radius:1.4vmin}
.gl-photo b{font-weight:800;font-size:clamp(24px,6vmin,58px);line-height:1.35;color:#e8468f;white-space:nowrap}
.gl-tip{position:absolute;z-index:8;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:#fff;border-radius:999px;padding:.1em .8em .1em .6em;font-weight:800;color:#8a2f74;font-size:clamp(20px,4.4vmin,40px);box-shadow:0 .8vmin 0 rgba(120,40,110,.16)}
.gl-tip canvas{width:1.5em;height:1.5em}
.gl-tip:active{transform:translateX(-50%) scale(.96)}
.gl-tray,.gl-shelf,.gl-cam{transition:opacity .3s}
.gl-off .gl-tray,.gl-off .gl-shelf,.gl-off .gl-cam{opacity:0;pointer-events:none}
.gl-cur{position:absolute;inset:0;z-index:40;overflow:hidden;pointer-events:none}
.gl-cur.shut{pointer-events:auto}
.gl-cur i{position:absolute;top:0;bottom:0;width:52%;background:linear-gradient(180deg,rgba(40,0,40,.28),rgba(40,0,40,0) 22%,rgba(40,0,40,0) 80%,rgba(40,0,40,.25)),repeating-linear-gradient(90deg,#a3124c 0,#d92f72 2.6vmin,#ff6f9f 4.4vmin,#d92f72 6vmin,#a3124c 8.4vmin);border-bottom:1.6vmin solid #ffc94f;transition:transform .75s cubic-bezier(.45,0,.25,1)}
.gl-cur i:first-child{left:0;transform:translateX(-104%)}
.gl-cur i:last-child{right:0;transform:translateX(104%)}
.gl-cur.shut i{transform:none}
`);

  // the girls who live in this section
  const CAST = [
    { k: 'layla', n: 'ليلى', skin: 'fair', eyes: '#7a4a2c', hair: { color: '#7a4a2c', fringe: 'bangs' } },
    { k: 'nour', n: 'نور', skin: 'warm', eyes: '#3f7fbf', hair: { color: '#e2a94f', fringe: 'side' } },
    { k: 'salma', n: 'سلمى', skin: 'tan', eyes: '#6b4226', hair: { color: '#33242f', fringe: 'curtain' } },
    { k: 'joud', n: 'جود', skin: 'fair', eyes: '#3f8f5a', hair: { color: '#b5482f', fringe: 'bangs' } },
    { k: 'maryam', n: 'مريم', skin: 'deep', eyes: '#5b3a26', hair: { color: '#3a2530', fringe: 'curtain' } },
  ];
  const make = (C, o = {}) => new Doll({ name: C.n, ...C, ...o, hair: { ...C.hair, ...(o.hair || {}) } });

  const cheer = () => { const l = App.Who.cheers({ cat: 'girls' }); return Math.random() < 0.15 ? 'ما أجمل هذا!' : pick(l); };

  // ---------- a stage: a still picture behind and a live canvas in front, plus fingers ----------
  function stage(g, o) {
    const bg = el('canvas', 'gl-cv'), fg = el('canvas', 'gl-cv');
    g.root.append(bg, fg);
    const S = { bg, fg, bctx: bg.getContext('2d'), ctx: fg.getContext('2d'), W: 0, H: 0, top: 80, bot: 0, dpr: 1, ptr: new Map(), t: 0 };
    S.repaint = () => { S.bctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); S.bctx.clearRect(0, 0, S.W, S.H); if (o.back) o.back(S.bctx, S); };
    S.size = () => {
      S.W = g.root.clientWidth; S.H = g.root.clientHeight; S.dpr = Math.min(2, window.devicePixelRatio || 1);
      for (const cv of [bg, fg]) { cv.width = Math.round(S.W * S.dpr); cv.height = Math.round(S.H * S.dpr); }
      S.top = App.topSpace(); S.ins = App.insets(); S.bot = S.ins.bottom + Math.min(S.W, S.H) * 0.025; S.land = S.W > S.H; S.min = Math.min(S.W, S.H);
      if (o.layout) o.layout(S);
      S.repaint();
    };
    const pt = (e) => { const r = fg.getBoundingClientRect(); return { id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top }; };
    const end = (p, lost) => { S.ptr.delete(p.id); if (o.up) o.up(p, S, lost); };
    // small children often only tap. o.alone(p, S) tells how the finger goes on by itself after a short tap:
    // { to: [x, y], up } carries what it holds to a place, { path: (e) => [x, y] } follows a line, { r } rubs in small circles; s = seconds; 0 = the tap is over
    const step = (p, e) => {
      const a = p.auto, z = e * e * (3 - 2 * e), w = e * (a.s || 0.5) * 25;
      const [x, y] = a.path ? a.path(z) : a.to ? [p.x0 + (a.to[0] - p.x0) * z, p.y0 + (a.to[1] - p.y0) * z - Math.sin(z * Math.PI) * (a.up || 0)] : [p.x0 + Math.sin(w) * a.r, p.y0 + (1 - Math.cos(w)) * a.r * 0.8];
      p.e = e; p.vx += x - p.x; p.vy += y - p.y; p.x = x; p.y = y;
      if (o.move) o.move(p, S);
      if (e >= 1) end(p, false);
    };
    g.on(fg, 'pointerdown', (e) => {
      e.preventDefault();
      for (const q of [...S.ptr.values()]) if (q.auto && (q.id === e.pointerId || !(q.auto.r >= 0))) step(q, 1); // the next tap: what is still on its way arrives at once
      try { fg.setPointerCapture(e.pointerId); } catch (_) {}
      // small children hold the tablet with a thumb on the glass: where things are carried (o.thumb), a finger that lies still lets go as soon as another one comes
      if (o.thumb) for (const q of [...S.ptr.values()]) if (q.still > 1.4) { S.ptr.delete(q.id); if (o.up) o.up(q, S, false); }
      const p = pt(e); p.px = p.x; p.py = p.y; p.vx = 0; p.vy = 0; p.t = 0; p.x0 = p.ax = p.x; p.y0 = p.ay = p.y; p.still = 0;
      S.ptr.set(p.id, p);
      if (o.down) o.down(p, S);
    });
    g.on(fg, 'pointermove', (e) => {
      const p = S.ptr.get(e.pointerId); if (!p || p.auto) return;
      const q = pt(e); p.vx += q.x - p.x; p.vy += q.y - p.y; p.x = q.x; p.y = q.y;
      if (Math.hypot(p.x - p.ax, p.y - p.ay) > 8) { p.ax = p.x; p.ay = p.y; p.still = 0; }
      if (o.move) o.move(p, S);
    });
    const up = (e) => {
      const p = S.ptr.get(e.pointerId); if (!p || p.auto) return;
      const lost = e.type === 'pointercancel', a = o.alone && !lost && p.t < 0.35 && Math.hypot(p.x - p.x0, p.y - p.y0) < 16 ? o.alone(p, S) : 0;
      if (a) { p.auto = a; p.e = 0; } else end(p, lost);
    };
    g.on(fg, 'pointerup', up); g.on(fg, 'pointercancel', up); g.on(fg, 'lostpointercapture', up);
    S.frame = (dt) => { S.ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0); S.ctx.clearRect(0, 0, S.W, S.H); if (o.draw) o.draw(S.ctx, S, dt); };
    S.now = () => { try { S.frame(0); } catch (_) {} }; // a new size empties the canvas: no empty picture after a turn, nor in a photo taken at that moment
    g.onResize(() => { S.size(); S.now(); });
    S.run = () => g.loop((dt) => {
      S.t += dt;
      for (const p of [...S.ptr.values()]) { p.t += dt; p.still += dt; if (p.auto) step(p, Math.min(1, p.e + dt / (p.auto.s || 0.5))); }
      if (o.tick) o.tick(dt, S);
      S.frame(dt);
      S.ptr.forEach((p) => { p.vx = 0; p.vy = 0; });
    });
    return S;
  }

  // ---------- picture buttons ----------
  function paintIcon(cv, size, draw) {
    const dpr = Math.min(2, window.devicePixelRatio || 1), n = Math.max(1, Math.round(size * 0.92 * dpr));
    cv.width = cv.height = n;
    const c = cv.getContext('2d'); c.setTransform(n / 110, 0, 0, n / 110, n / 2, n / 2);
    draw(c);
  }
  function button(g, it, onTap, cls = '') {
    const b = el('button', 'gl-b ' + cls, '<canvas></canvas>');
    b.setAttribute('aria-label', it.n || it.k || '');
    if (it.style) b.style.cssText = it.style;
    g.on(b, 'click', () => { if (g.alive) onTap(it, b); });
    b.redraw = (size) => paintIcon(b.firstChild, size || b.offsetWidth, it.draw);
    return b;
  }
  // the main row of tools along the bottom
  function tray(g, items, onTap) {
    const box = el('div', 'gl-tray'), map = new Map();
    g.root.append(box);
    items.forEach((it) => { const b = button(g, it, onTap); map.set(it.k, { it, b }); box.append(b); });
    const T = {
      box, h: 0, size: 70,
      w: 0,
      layout(S, max = 96, column = false) {
        const n = items.length, gap = Math.max(6, S.min * 0.013), side = Math.max(12, S.min * 0.02) + Math.max(S.ins.left, S.ins.right);
        let rows = 1, size = 0;
        box.style.cssText = '';
        if (column) {
          const room = S.H - S.top - S.bot - 4;
          let cols = 1; for (; cols <= 2; cols++) { const per = Math.ceil(n / cols); size = Math.min(max, (room - gap * (per + 1)) / per); if (size >= 44 || cols === 2) break; }
          const per = Math.ceil(n / cols), h = per * size + gap * (per + 1), w = cols * size + gap * (cols + 1) + 1;
          box.style.cssText = `--gs:${size}px;--gg:${gap}px;width:${w}px;left:${side}px;transform:none;bottom:auto;top:${S.top + 2 + Math.max(0, (room - h) / 2)}px`;
          T.size = size; T.w = w + side; T.h = S.bot; T.top = S.H - S.bot;
          map.forEach(({ b }) => b.redraw(size));
          return;
        }
        T.w = 0;
        for (rows = 1; rows <= 3; rows++) { const per = Math.ceil(n / rows); size = Math.min(max, S.min * 0.13 + 8, (S.W - side * 2 - gap * (per + 1)) / per); if (size >= 54 || rows === 3) break; }
        const per = Math.ceil(n / rows);
        box.style.setProperty('--gs', size + 'px'); box.style.setProperty('--gg', gap + 'px'); box.style.width = per * size + gap * (per + 1) + 1 + 'px';
        T.size = size; T.h = rows * size + gap * (rows + 1) + S.bot; T.top = S.H - T.h;
        map.forEach(({ b }) => b.redraw(size));
      },
      select(k) { map.forEach(({ b }, id) => b.classList.toggle('on', id === k)); T.on = k; },
      hint(k) { map.forEach(({ b }, id) => b.classList.toggle('hint', id === k)); },
      done(k, v = true) { const m = map.get(k); if (m) m.b.classList.toggle('done', v); },
      reset() { map.forEach(({ b }) => b.classList.remove('on', 'hint', 'done')); T.on = null; },
      get(k) { return map.get(k); },
      redraw(k) { const m = map.get(k); if (m) m.b.redraw(T.size); },
    };
    return T;
  }
  // a shelf of choices (colours, styles, clothes): a column at the side, or a row above the tray in portrait
  function shelf(g) {
    let box = null, items = [], S0 = null, trayTop = 0, sideR = true;
    const Sh = {
      get open() { return !!box; }, size: 0, w: 0,
      room(S, top, n = 8) { // how much space a shelf needs
        S0 = S; trayTop = top;
        const wide = S.land; Sh.size = wide ? clamp(S.min * 0.115, 46, 92) : clamp((S.W - 40) / Math.min(n, 6) - 8, 44, 76);
        return wide ? { w: 0, h: 0 } : { w: 0, h: (Sh.size + 8) * Math.ceil(n / Math.min(n, Math.floor((S.W - 24) / (Sh.size + 8)))) + 14 };
      },
      show(list, onTap, o = {}) {
        Sh.hide(); items = list; sideR = o.right !== false;
        box = el('div', 'gl-shelf in'); g.root.append(box);
        const size = Sh.size, gap = Math.max(6, size * 0.13), n = list.length;
        box.style.setProperty('--os', size + 'px'); box.style.setProperty('--og', gap + 'px');
        const bs = list.map((it) => { const b = button(g, it, (x) => { bs.forEach((q) => q.classList.toggle('on', q === b)); onTap(x, b); }); if (o.on && o.on === it.k) b.classList.add('on'); box.append(b); return b; });
        if (S0.land) {
          const top = S0.top + 4, H = trayTop - top - 10, maxRows = Math.max(1, Math.floor((H - gap) / (size + gap))), cols = Math.max(o.cols || 1, Math.ceil(n / maxRows)), rows = Math.ceil(n / cols);
          const w = cols * size + (cols + 1) * gap, h = rows * size + (rows + 1) * gap;
          box.style.width = w + 'px'; box.style.top = top + Math.max(0, (H - h) / 2) + 'px';
          const pad = Math.max(12, S0.min * 0.025) + Math.max(S0.ins.left, S0.ins.right);
          box.style[sideR ? 'right' : 'left'] = pad + 'px'; Sh.w = w + pad;
        } else {
          const per = Math.min(n, Math.floor((S0.W - 24 - gap) / (size + gap))), rows = Math.ceil(n / per), h = rows * size + (rows + 1) * gap;
          box.style.width = Math.ceil(n / rows) * size + (Math.ceil(n / rows) + 1) * gap + 1 + 'px'; box.style.left = '50%'; box.style.marginLeft = -(Math.ceil(n / rows) * size + (Math.ceil(n / rows) + 1) * gap + 1) / 2 + 'px'; box.style.top = trayTop - h - 8 + 'px'; Sh.w = 0;
        }
        bs.forEach((b) => b.redraw(size));
        Sh.buttons = bs; Sh.items = list; Sh.onTap = onTap; Sh.opts = o;
      },
      hint(k) { if (box) Sh.buttons.forEach((b, i) => b.classList.toggle('hint', items[i].k === k)); },
      relayout() { if (box) Sh.show(items, Sh.onTap, { ...Sh.opts, on: (items[Sh.buttons.findIndex((b) => b.classList.contains('on'))] || {}).k }); },
      hide() { if (box) box.remove(); box = null; Sh.w = 0; },
    };
    return Sh;
  }

  // ---------- souvenir photo: flash, a framed picture and confetti; it is kept in the album ----------
  function shutter() { Sound.noise({ dur: 0.05, vol: 0.5, freq: 3800, q: 0.8 }); Sound.noise({ dur: 0.07, vol: 0.45, freq: 2200, q: 0.8, delay: 0.11 }); }
  // a part of the stage as a canvas; rect in css px
  function shot(S, r, src = [S.bg, S.fg]) {
    const cv = el('canvas'), c = cv.getContext('2d'), d = S.dpr; cv.width = Math.round(r.w * d); cv.height = Math.round(r.h * d);
    for (const s of src) c.drawImage(s, r.x * d, r.y * d, r.w * d, r.h * d, 0, 0, cv.width, cv.height);
    return cv;
  }
  // o: src (canvas list, drawn in order), rect in css px, text, say, then
  function photo(g, S, o) {
    shutter();
    if (S.now) S.now();
    const f = el('div', 'gl-flash'); g.root.append(f); g.timeout(() => f.remove(), 800);
    const r = o.rect, k = Math.min((S.W * 0.62) / r.w, (S.H * 0.56) / r.h, 1.15), pw = Math.round(r.w * k), ph = Math.round(r.h * k);
    const cv = el('canvas'); cv.width = pw * S.dpr; cv.height = ph * S.dpr; cv.style.width = pw + 'px'; cv.style.height = ph + 'px';
    const c = cv.getContext('2d');
    for (const s of o.src || [S.bg, S.fg]) c.drawImage(s, r.x * S.dpr, r.y * S.dpr, r.w * S.dpr, r.h * S.dpr, 0, 0, cv.width, cv.height);
    const card = el('div', 'gl-photo'), cap = el('b', '', o.text || cheer());
    card.append(cv, cap); g.root.append(card);
    try {
      card.animate([{ transform: 'translate(-50%,-50%) scale(.2) rotate(14deg)', opacity: 0 }, { transform: 'translate(-50%,-50%) scale(1.06) rotate(-5deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(-50%,-50%) scale(1) rotate(-3deg)', opacity: 1 }], { duration: 620, delay: 260, easing: 'ease-out', fill: 'both' });
    } catch (e) { card.style.transform = 'translate(-50%,-50%) rotate(-3deg)'; }
    g.timeout(() => { if (o.soft) { [72, 76, 79, 84].forEach((m, i) => chime(m, 0.14, i * 0.17)); FX.confetti(50); } else { Sound.win(); FX.confetti(130); FX.fireworks(3); } g.say(o.say || o.text || cheer()); }, 420);
    g.timeout(() => App.reward(), 1100);
    App.Keep.save({ canvas: cv, game: g.def.id });
    g.timeout(() => {
      App.toAlbum(card); // it flies into the child's album
      card.remove();
      g.finished(() => { if (o.then) o.then(cv); });
    }, o.ms || 3800);
    return cv;
  }

  // ---------- music and noises ----------
  // a music-box note: MIDI number, loudness, delay (s), length (s)
  function chime(m, vol = 0.24, delay = 0, dur = 1.1) {
    const f = 440 * Math.pow(2, (m - 69) / 12);
    Sound.tone({ freq: f, dur, vol, attack: 0.004, delay });
    Sound.tone({ freq: f * 2, type: 'triangle', dur: dur * 0.4, vol: vol * 0.16, delay });
    Sound.tone({ freq: f * 4, dur: 0.12, vol: vol * 0.2, attack: 0.002, delay });
  }
  // old melodies that belong to everyone, as phrases of «MIDI note:beats»
  const TUNES = Object.fromEntries(Object.entries({
    swan: ['76:2 69:.5 71:.5 72:.5 74:.5', '76:1.5 72:.5 76:1.5 72:.5', '76:1.5 69:.5 72:.5 69:.5 65:.5 72:.5', '69:2 74:.7 72:.7 71:.7', '76:2 69:.5 71:.5 72:.5 74:.5', '76:1.5 72:.5 76:1.5 72:.5', '76:1.5 69:.5 72:.5 69:.5 65:.5 72:.5', '69:3'],
    elise: ['76:.5 75:.5 76:.5 75:.5 76:.5 71:.5 74:.5 72:.5', '69:1.5 60:.5 64:.5 69:.5', '71:1.5 64:.5 68:.5 71:.5', '72:1.5 64:.5 76:.5 75:.5', '76:.5 75:.5 76:.5 71:.5 74:.5 72:.5', '69:1.5 60:.5 64:.5 69:.5', '71:1.5 64:.5 72:.5 71:.5', '69:3'],
    sugar: ['79:.5 76:.5 79:.5 78:.5 75:.5 76:.5', '74:.5 74:.5 74:1', '73:.5 73:.5 73:1', '72:.5 72:.5 72:1', '71:.5 76:.5 72:.5 76:.5 71:1', '79:.5 76:.5 79:.5 78:.5 75:.5 76:.5', '71:.5 71:.5 71:1', '76:.5 71:.5 76:2'],
    minuet: ['74:1 67:.5 69:.5 71:.5 72:.5', '74:1 67:1 67:1', '76:1 72:.5 74:.5 76:.5 78:.5', '79:1 67:1 67:1', '72:1 74:.5 72:.5 71:.5 69:.5', '71:1 72:.5 71:.5 69:.5 67:.5', '69:1 71:.5 69:.5 67:.5 66:.5', '67:3'],
    waltz: ['62:1 62:1 66:1 69:1 69:1 81:.5 81:1 78:.5 78:1', '62:1 62:1 66:1 69:1 69:1 81:.5 81:1 79:.5 79:1', '61:1 61:1 64:1 71:1 71:1 83:.5 83:1 79:.5 79:1', '61:1 61:1 64:1 71:1 71:1 83:.5 83:1 78:.5 78:1'],
    lullaby: ['64:.5 64:.5 67:1.5', '64:.5 64:.5 67:1.5', '64:.5 67:.5 72:1 71:1', '69:1 69:.5 67:1', '62:.5 64:.5 65:1 62:1', '62:.5 64:.5 65:1.5', '62:.5 65:.5 71:.5 69:.5 67:1', '71:1 72:2'],
  }).map(([k, v]) => [k, v.map((ph) => ph.split(' ').map((n) => n.split(':').map(Number)))]));
  // plays one phrase; returns its length in seconds
  function phrase(ph, beat = 0.34, vol = 0.22, up = 0) { let t = 0; for (const [m, b] of ph) { chime(m + up, vol, t, Math.max(0.6, b * beat * 2)); t += b * beat; } return t; }
  // keeps a tune going phrase after phrase until stop() is called
  function music(g, name, beat = 0.34, vol = 0.16, up = 0) {
    let i = 0, on = true, id = 0;
    const next = () => { if (!on) return; const t = phrase(TUNES[name][i++ % TUNES[name].length], beat, vol, up); id = g.timeout(next, t * 1000); };
    next();
    return () => { on = false; g.clear(id); };
  }
  function applause(sec = 2.2, vol = 0.12) {
    const n = Math.round(sec * 30);
    for (let i = 0; i < n; i++) { const t = (i / n) * sec, k = Math.min(1, t * 4, (sec - t) * 2.2); Sound.noise({ dur: 0.035, vol: Math.max(0.01, vol * k * rand(0.4, 1)), freq: rand(900, 2300), q: 0.9, delay: t + rand(0, 0.03) }); }
  }

  // ---------- a theatre curtain closes over everything, mid() changes the scene behind it, then it opens ----------
  function curtain(g, mid, done) {
    const b = el('div', 'gl-cur', '<i></i><i></i>'); g.root.append(b); void b.offsetWidth; b.classList.add('shut');
    Sound.noise({ dur: 0.8, vol: 0.12, freq: 700, sweep: 1500, q: 0.7 });
    g.timeout(() => {
      if (mid) mid();
      g.timeout(() => { b.classList.remove('shut'); Sound.noise({ dur: 0.8, vol: 0.12, freq: 1500, sweep: 600, q: 0.7 }); g.timeout(() => { b.remove(); if (done) done(); }, 780); }, 320);
    }, 800);
  }
  // friends watching a show from the front row; k = how excited they are (0…1)
  const FANS = ['🐻', '🐰', '🐱', '🐼', '🦊', '🐶', '🐨', '🐯', '🐸'];
  function crowd(c, S, k, size) {
    const n = Math.max(4, Math.ceil(S.W / (size * 1.06))), w = S.W / n;
    for (let i = 0; i < n; i++) { const y = S.H - size * 0.3 - Math.abs(Math.sin(S.t * 6.5 + i * 1.9)) * size * 0.26 * k, a = Math.sin(S.t * 3 + i * 2.3) * 0.12 * k; c.save(); c.translate((i + 0.5) * w, y); c.rotate(a); c.drawImage(FX.emojiImg(FANS[(i * 4) % FANS.length]), -size / 2, -size / 2, size, size); c.restore(); }
  }
  // a cone of light from (x0,y0) down to (x1,y1)
  function spot(c, x0, y0, x1, y1, r, col = '255,246,200', al = 0.42) {
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},${al * 0.18})`);
    c.fillStyle = g; c.beginPath(); c.moveTo(x0 - r * 0.08, y0); c.lineTo(x0 + r * 0.08, y0); c.lineTo(x1 + r, y1); c.lineTo(x1 - r, y1); c.closePath(); c.fill();
    const q = c.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${col},${al * 1.1})`); q.addColorStop(1, `rgba(${col},0)`); c.save(); c.translate(x1, y1); c.scale(1.25, 0.26); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
  }
  // a speech bubble: centre x,y · size w,h · its tail points at tx,ty; o.think draws little clouds instead; o.k = 0…1 grows it
  function bubble(c, x, y, w, h, tx, ty, o = {}) {
    const k = o.k == null ? 1 : o.k; if (k < 0.02) return false;
    const m = Math.min(w, h), r = m * 0.34, lw = Math.max(3, m * 0.035), dx = tx - x, dy = ty - y, side = Math.abs(dx) / w > Math.abs(dy) / h;
    const bx = side ? x + (Math.sign(dx) * w) / 2 : clamp(tx, x - w / 2 + r, x + w / 2 - r), by = side ? clamp(ty, y - h / 2 + r, y + h / 2 - r) : y + (Math.sign(dy) * h) / 2, tw = m * 0.12, ax = side ? 0 : tw, ay = side ? tw : 0;
    c.translate(tx, ty); c.scale(k, k); c.translate(-tx, -ty);
    c.lineJoin = 'round'; c.lineWidth = lw; c.strokeStyle = o.line || '#ff9ccb'; c.fillStyle = o.fill || '#fff';
    const tail = (e) => { c.beginPath(); c.moveTo(bx - ax, by - ay); c.lineTo(lerp(bx, tx, e), lerp(by, ty, e)); c.lineTo(bx + ax, by + ay); };
    if (o.think) for (let i = 1; i <= 3; i++) { c.beginPath(); c.arc(lerp(bx, tx, i * 0.27), lerp(by, ty, i * 0.27), m * (0.115 - i * 0.026), 0, TAU); c.fill(); c.stroke(); } else { tail(0.86); c.fill(); c.stroke(); }
    rr(c, x - w / 2, y - h / 2, w, h, r); c.fill(); c.stroke();
    if (!o.think) { const s = lw * 0.9, ox = side ? -Math.sign(dx) * s : 0, oy = side ? 0 : -Math.sign(dy) * s; c.beginPath(); c.moveTo(bx - ax + ox + (side ? 0 : s * 0.6), by - ay + oy + (side ? s * 0.6 : 0)); c.lineTo(lerp(bx, tx, 0.5), lerp(by, ty, 0.5)); c.lineTo(bx + ax + ox - (side ? 0 : s * 0.6), by + ay + oy - (side ? s * 0.6 : 0)); c.fill(); }
    return true;
  }
  // a glowing star with a smile, to be touched
  function smileStar(c, x, y, r, t, id = 0) {
    r *= 1 + 0.08 * Math.sin(t * 5 + id); const gl = c.createRadialGradient(x, y, 0, x, y, r * 2.2); gl.addColorStop(0, 'rgba(255,250,190,.85)'); gl.addColorStop(1, 'rgba(255,250,190,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, y, r * 2.2, 0, TAU); c.fill();
    star(c, x, y, r, 0.52, 5, Math.sin(t * 2 + id) * 0.15); c.lineJoin = 'round'; c.lineWidth = r * 0.24; c.strokeStyle = '#f09a1c'; c.stroke(); c.fillStyle = lg(c, 0, y - r, 0, y + r, '#fff3a0', '#ffc72e'); c.fill();
    c.fillStyle = '#7a4a10'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * r * 0.2, y - r * 0.02, r * 0.07, r * 0.11, 0, 0, TAU); c.fill(); } c.strokeStyle = '#7a4a10'; c.lineCap = 'round'; c.lineWidth = r * 0.07; c.beginPath(); c.arc(x, y + r * 0.08, r * 0.17, 0.4, 2.7); c.stroke();
  }
  // a pointing hand on the canvas: taps at (x0,y0), or shows a drag to (x1,y1)
  function hand(c, t, size, x0, y0, x1, y1) {
    const p = (t % 1.9) / 1.9; let x = x0, y = y0, a = 1, k = 1;
    if (x1 == null) k = 1 + 0.12 * Math.sin(t * 7); else { const q = clamp((p - 0.12) / 0.62, 0, 1), e = q * q * (3 - 2 * q); x = lerp(x0, x1, e); y = lerp(y0, y1, e); a = p < 0.1 ? p / 0.1 : p > 0.85 ? (1 - p) / 0.15 : 1; }
    c.save(); c.globalAlpha = a; c.translate(x, y + size * 0.42); c.scale(k, k); c.drawImage(FX.emojiImg('👆'), -size / 2, -size / 2, size, size); c.restore();
  }

  // the outline of a crescent moon that opens to the right
  function crescent(c, x, y, R) { const a = 0.72, d = R * 0.44, X = R * Math.cos(a) - d, Y = R * Math.sin(a), b = Math.atan2(Y, X); c.beginPath(); c.arc(x, y, R, a, TAU - a); c.arc(x + d, y, Math.hypot(X, Y), -b, b, true); c.closePath(); }

  // ---------- hand-drawn tools; each fits a 100×100 box around (0,0). tip = the working point ----------
  const LN = '#5b2a5e';
  const body = (c, path, fill, lw = 4) => { path(); c.lineJoin = 'round'; c.lineCap = 'round'; c.fillStyle = fill; c.fill(); c.lineWidth = lw; c.strokeStyle = LN; c.stroke(); };
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
  const lg = (c, x0, y0, x1, y1, ...st) => { const q = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => q.addColorStop(i / (st.length - 1), s)); return q; };
  const TOOL = {
    shampoo(c) {
      body(c, () => rr(c, -9, -46, 18, 14, 4), '#fff'); body(c, () => { c.beginPath(); c.moveTo(-12, -44); c.lineTo(-26, -40); c.lineTo(-25, -34); c.lineTo(-8, -36); c.closePath(); }, '#fff', 3.4);
      body(c, () => rr(c, -14, -33, 28, 12, 4), '#ff9ccb');
      body(c, () => { c.beginPath(); c.moveTo(-26, -8); c.quadraticCurveTo(-24, -22, -10, -22); c.lineTo(10, -22); c.quadraticCurveTo(24, -22, 26, -8); c.lineTo(26, 38); c.quadraticCurveTo(26, 48, 16, 48); c.lineTo(-16, 48); c.quadraticCurveTo(-26, 48, -26, 38); c.closePath(); }, lg(c, -26, 0, 26, 0, '#ff8cc4', '#ffc4e1', '#ff70b3'));
      body(c, () => rr(c, -18, -4, 36, 34, 8), '#fff', 3); [[-6, 12, 7], [6, 6, 5], [7, 19, 6]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = '#bfe9ff'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#5bb4e8'; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, TAU); c.fill(); });
    },
    shower(c) { // the head looks down; the handle goes up to the right
      c.lineCap = 'round'; c.lineWidth = 20; c.strokeStyle = LN; c.beginPath(); c.moveTo(4, -8); c.lineTo(30, -40); c.stroke(); c.lineWidth = 13; c.strokeStyle = '#c9d8f2'; c.stroke(); c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(4, -12); c.lineTo(26, -39); c.stroke();
      body(c, () => { c.beginPath(); c.moveTo(-36, 10); c.quadraticCurveTo(-32, -18, 0, -18); c.quadraticCurveTo(32, -18, 36, 10); c.closePath(); }, lg(c, -36, 0, 36, 0, '#8fd0ff', '#e4f5ff', '#62b2f2'));
      body(c, () => { c.beginPath(); c.ellipse(0, 11, 38, 8, 0, 0, TAU); }, '#e9f3ff', 3.4); c.fillStyle = '#5b9ad8'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.ellipse(i * 9, 11 + (i % 2) * 2, 2.6, 1.8, 0, 0, TAU); c.fill(); }
      c.strokeStyle = '#6cc3ff'; c.lineWidth = 4; c.lineCap = 'round'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 13, 25 + (i % 2) * 3); c.lineTo(i * 15, 42 + (i % 2) * 4); c.stroke(); }
    },
    dryer(c, o = {}) { // the nozzle looks left
      body(c, () => { c.beginPath(); c.moveTo(4, 6); c.lineTo(24, 6); c.lineTo(30, 44); c.quadraticCurveTo(20, 50, 10, 45); c.closePath(); }, lg(c, 4, 0, 30, 0, '#ff9ccd', '#ff62aa'));
      body(c, () => { c.beginPath(); c.moveTo(-32, -26); c.lineTo(8, -36); c.bezierCurveTo(50, -40, 50, 18, 8, 12); c.lineTo(-32, 4); c.closePath(); }, lg(c, 0, -36, 0, 14, '#ffc9e4', '#ff7fbb', '#f0559d'));
      body(c, () => { c.beginPath(); c.moveTo(-48, -30); c.lineTo(-32, -27); c.lineTo(-32, 5); c.lineTo(-48, 8); c.closePath(); }, '#6b4a86'); c.fillStyle = '#ffb54a'; c.beginPath(); c.ellipse(-47, -11, 3.5, 13, 0, 0, TAU); c.fill();
      c.save(); c.translate(18, -12); c.rotate((o.t || 0) * 9); body(c, () => { c.beginPath(); c.arc(0, 0, 13, 0, TAU); }, '#fff', 3); c.strokeStyle = '#ff7fbb'; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.rotate(TAU / 3); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -8); c.stroke(); } c.restore();
      c.fillStyle = '#7de08a'; c.beginPath(); c.arc(17, 24, 4, 0, TAU); c.fill();
    },
    brush(c) { // bristles look left-up
      c.save(); c.rotate(0.6);
      body(c, () => rr(c, 8, -9, 44, 18, 9), lg(c, 0, -9, 0, 9, '#d3b2ff', '#9b67ea'));
      c.strokeStyle = LN; c.lineWidth = 3.4; c.lineCap = 'round'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(-40 + i * 7.6, -12); c.lineTo(-42 + i * 8, -31); c.stroke(); } c.fillStyle = '#ff7fbb'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(-42 + i * 8, -32, 3, 0, TAU); c.fill(); }
      body(c, () => { c.beginPath(); c.ellipse(-16, 0, 33, 18, 0, 0, TAU); }, lg(c, 0, -18, 0, 18, '#e2ccff', '#a873f2')); c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-22, -6, 18, 5, -0.1, 0, TAU); c.fill(); heart(c, -14, 5, 6); c.fillStyle = '#fff'; c.fill();
      c.restore();
    },
    scissors(c, o = {}) { // blades look left; tip at (−44, 0)
      const a = o.open == null ? 0.36 : o.open;
      for (const s of [-1, 1]) {
        c.save(); c.rotate(s * a);
        body(c, () => { c.beginPath(); c.moveTo(4, -5 * s); c.lineTo(-46, 0); c.quadraticCurveTo(-30, 9 * s, 4, 6 * s); c.closePath(); }, lg(c, 0, -8, 0, 8, '#fafcff', '#b9c7e4'), 3.4);
        c.lineWidth = 12.5; c.strokeStyle = LN; c.beginPath(); c.ellipse(32, 8 * s, 14, 11, 0.2 * s, 0, TAU); c.stroke(); c.lineWidth = 7; c.strokeStyle = s < 0 ? '#ff7fbb' : '#ff9ccd'; c.stroke();
        body(c, () => { c.beginPath(); c.moveTo(0, -4 * s); c.lineTo(20, 0); c.lineTo(18, 8 * s); c.lineTo(0, 5 * s); c.closePath(); }, '#ff7fbb', 2.6);
        c.restore();
      }
      body(c, () => { c.beginPath(); c.arc(0, 0, 5.4, 0, TAU); }, '#ffe27a', 2.8);
    },
    potion(c, o = {}) {
      body(c, () => rr(c, -11, -46, 22, 12, 4), '#d79a5a'); body(c, () => { c.beginPath(); c.moveTo(-9, -34); c.lineTo(9, -34); c.lineTo(9, -14); c.bezierCurveTo(42, -4, 40, 46, 0, 46); c.bezierCurveTo(-40, 46, -42, -4, -9, -14); c.closePath(); }, 'rgba(235,255,245,.95)');
      c.save(); c.beginPath(); c.moveTo(-27, 8); c.quadraticCurveTo(-13, 1, 0, 8); c.quadraticCurveTo(14, 14, 27, 7); c.bezierCurveTo(34, 38, 14, 43, 0, 43); c.bezierCurveTo(-14, 43, -34, 38, -27, 8); c.closePath(); c.fillStyle = lg(c, 0, 4, 0, 44, '#a5f58f', '#3fcf7f'); c.fill(); c.restore();
      const t = o.t || 0; [[-9, 28, 4], [8, 20, 3], [3, 33, 5], [-3, 14, 2.6]].forEach(([x, y, r], i) => { c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.arc(x, y - ((t * 14 + i * 7) % 10), r, 0, TAU); c.fill(); }); star(c, 13, 28, 8, 0.48); c.fillStyle = '#fff3a0'; c.fill(); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(-19, 6, 4, 10, 0.5, 0, TAU); c.fill();
    },
    spray(c, o = {}) { // nozzle at the upper left
      const col = o.color || '#ff5fa2';
      body(c, () => rr(c, -10, -44, 20, 13, 5), '#fff'); c.fillStyle = LN; c.beginPath(); c.arc(-8, -38, 2.6, 0, TAU); c.fill(); body(c, () => { c.beginPath(); c.moveTo(-20, -18); c.quadraticCurveTo(-18, -32, 0, -32); c.quadraticCurveTo(18, -32, 20, -18); c.closePath(); }, '#d9deee');
      const fill = col === 'rainbow' ? lg(c, 0, -18, 0, 46, '#ff5f7a', '#ffb347', '#ffe45c', '#6fdc7a', '#5fb7ff', '#b07bff') : lg(c, -21, 0, 21, 0, css(dark(col, 0.12)), css(light(col, 0.45)), css(col));
      body(c, () => rr(c, -21, -18, 42, 65, 7), fill); c.fillStyle = 'rgba(255,255,255,.85)'; heart(c, 0, 14, 11); c.fill();
    },
    curler(c) { // rod to the left
      c.save(); c.rotate(-0.5);
      body(c, () => rr(c, 10, -9, 42, 18, 8), lg(c, 0, -9, 0, 9, '#ffb0d8', '#f0559d')); body(c, () => rr(c, -48, -6.5, 60, 13, 6), lg(c, 0, -7, 0, 7, '#fff2c4', '#ffc85a', '#e8962e'));
      c.strokeStyle = LN; c.lineWidth = 8.6; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-39 + i * 11.5, 10); c.quadraticCurveTo(-30 + i * 11.5, 0, -33 + i * 11.5, -11); c.stroke(); } c.lineWidth = 5; c.strokeStyle = '#a9663a'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-39 + i * 11.5, 10); c.quadraticCurveTo(-30 + i * 11.5, 0, -33 + i * 11.5, -11); c.stroke(); }
      c.fillStyle = '#7de08a'; c.beginPath(); c.arc(28, 0, 4, 0, TAU); c.fill(); c.restore();
    },
    ties(c) { bow(c, 0, -2, 40, '#ff5fa2', 0); },
    crown(c) { c.save(); c.scale(0.82, 0.82); c.translate(0, 113); Doll.headwear(c, { type: 'crown', a: '#ffcf3f' }, DUMMY, false); c.restore(); },
    camera(c) {
      body(c, () => rr(c, -16, -37, 32, 16, 6), '#ffd0e6'); body(c, () => rr(c, -44, -26, 88, 62, 14), lg(c, 0, -26, 0, 36, '#ff9ccd', '#f35ea6')); body(c, () => { c.beginPath(); c.arc(0, 6, 23, 0, TAU); }, '#fff'); body(c, () => { c.beginPath(); c.arc(0, 6, 15.5, 0, TAU); }, lg(c, -12, -8, 12, 20, '#a8e4ff', '#4a7fd8'), 3); c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(-5, 0, 4.6, 0, TAU); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(31, -13, 5, 0, TAU); c.fill(); heart(c, -31, -13, 5); c.fillStyle = '#fff'; c.fill();
    },
    show(c) {
      G_ROUND(c, 44, lg(c, 0, -44, 0, 44, '#7a4fd0', '#3f2a8c'));
      c.save(); c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.clip();
      for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 50, -50); c.lineTo(s * 6, -50); c.quadraticCurveTo(s * 10, -8, s * 32, 6); c.quadraticCurveTo(s * 26, 30, s * 30, 50); c.lineTo(s * 50, 50); c.closePath(); c.fillStyle = lg(c, s * 6, 0, s * 46, 0, '#ff7aa8', '#d92f72', '#ff6f9f'); c.fill(); c.lineWidth = 3; c.strokeStyle = LN; c.stroke(); c.fillStyle = '#ffd257'; c.beginPath(); c.ellipse(s * 32, 6, 7, 4, 0, 0, TAU); c.fill(); }
      c.fillStyle = lg(c, 0, 30, 0, 46, '#ffcf8f', '#d98f4a'); c.fillRect(-50, 32, 100, 20); c.restore();
      star(c, 0, 6, 22, 0.5, 5, 0); c.lineWidth = 5; c.strokeStyle = '#c47a10'; c.lineJoin = 'round'; c.stroke(); c.fillStyle = lg(c, 0, -14, 0, 26, '#fff3a0', '#ffc42e'); c.fill();
      c.beginPath(); c.arc(0, 0, 43, 0, TAU); c.lineWidth = 4; c.strokeStyle = LN; c.stroke();
    },
    next(c) { if (App.lang === 'en') c.scale(-1, 1); body(c, () => { c.beginPath(); c.moveTo(30, -13); c.lineTo(-2, -13); c.lineTo(-2, -32); c.lineTo(-40, 0); c.lineTo(-2, 32); c.lineTo(-2, 13); c.lineTo(30, 13); c.quadraticCurveTo(38, 0, 30, -13); c.closePath(); }, lg(c, 0, -32, 0, 32, '#a8f0a0', '#46c96a')); },
  };

  function G_ROUND(c, r, fill) { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = fill; c.fill(); }
  // hair in the six colours of the rainbow, from the roots down
  const RAINBOW = ['#ff5f7a', '#ffa03c', '#ffe04a', '#5fd878', '#4fb0ff', '#a873f5'];
  function rainbow(hair) {
    const V = RAINBOW.map(Doll.util.rgb);
    for (const k of hair.locks) k.col.forEach((v, i) => { const q = V[Math.min(5, Math.floor((i / k.n) * 6.2))]; for (let j = 0; j < 3; j++) v[j] = q[j]; });
    hair.cap = V[0].slice();
  }

  // a doll without hair, used to draw clothes and crowns as pictures
  const DUMMY = new Doll({ hair: null }); DUMMY.t = 1; DUMMY.blink = 1;
  const ICON = {
    dress(c, D) {
      c.save(); c.scale(0.345, 0.345); c.translate(0, -262); DUMMY.wear.dress = D;
      const [w, s] = D.type === 'ball' ? [0.92, 0] : D.type === 'tutu' ? [1.18, 46] : D.type === 'tee' ? [1.5, 74] : [1, 0]; c.translate(0, 262); c.scale(w, w); c.translate(0, -262 + s);
      for (const k of [-1, 1]) Doll.sleeve(c, { s: k, p: DUMMY.armPts(k) }, D, DUMMY);
      Doll.clothes(c, D, DUMMY, false, true); c.restore();
    },
    shoes(c, s) { c.save(); const k = s.type === 'boot' ? 0.95 : s.type === 'ballet' ? 1.25 : s.type === 'bunny' ? 1.06 : 1.16; c.scale(k, k); c.translate(0, s.type === 'boot' ? 17 : s.type === 'skate' || s.type === 'ballet' ? 6 : -2); for (const q of [-1, 1]) Doll.shoe(c, q * 17, 0, q, s, DUMMY); c.restore(); },
    head(c, h) { const m = { crown: [0.8, 112], tiara: [0.62, 108], bow: [0.98, 82, -56], wreath: [0.46, 60], cat: [0.46, 92], uni: [0.68, 112], hat: [0.36, 92], veil: [0.5, 62] }[h.type] || [0.6, 100]; c.save(); c.scale(m[0], m[0]); c.translate(m[2] || 0, m[1]); if (h.type === 'veil') { c.save(); c.translate(0, -84); c.scale(0.5, 0.27); c.translate(0, 74); c.shadowColor = 'rgba(150,80,150,.7)'; c.shadowBlur = 6; Doll.veil(c, h, DUMMY); c.restore(); } Doll.headwear(c, h, DUMMY, false); c.restore(); },
    wings(c, w) { c.save(); const k = w.type === 'cape' ? 0.29 : 0.235; c.scale(k, k); c.translate(0, w.type === 'cape' ? -262 : -150); Doll.wings(c, w, DUMMY); c.restore(); },
    hand(c, h) { const m = { wand: [0.72, -14, 32], bag: [0.95, 0, -40], flowers: [0.95, 0, 12], balloon: [0.52, -26, 78], lolly: [0.8, -8, 34], umbrella: [0.46, -8, 72] }[h.type]; c.save(); c.scale(m[0], m[0]); Doll.handProp(c, h, m[1], m[2], DUMMY); c.restore(); },
    face(c, C, style) { // a small portrait
      const d = make(C, { hair: { style: style || 'down' } }); d.s = 1; d.x = 0; d.y = 0; d.wear.dress = Doll.TEE;
      for (let i = 0; i < 40; i++) d.update(1 / 60);
      c.save(); c.beginPath(); c.rect(-55, -55, 110, 110); c.clip(); c.scale(0.36, 0.36); c.translate(0, -8); d.draw(c, { legs: false, shadow: false }); c.restore();
    },
    color(c, col) {
      const r = 38; c.beginPath(); c.arc(0, 0, r, 0, TAU);
      if (col === 'rainbow') { const cs = ['#ff5f7a', '#ffb347', '#ffe45c', '#6fdc7a', '#5fb7ff', '#b07bff']; cs.forEach((k, i) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, (i * TAU) / 6 - 1.57, ((i + 1) * TAU) / 6 - 1.57); c.closePath(); c.fillStyle = k; c.fill(); }); c.beginPath(); c.arc(0, 0, r, 0, TAU); } else { const q = c.createRadialGradient(-12, -14, 3, 0, 0, r); q.addColorStop(0, css(light(col, 0.7))); q.addColorStop(0.4, css(col)); q.addColorStop(1, css(dark(col, 0.18))); c.fillStyle = q; c.fill(); }
      c.lineWidth = 4; c.strokeStyle = 'rgba(91,42,94,.55)'; c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-13, -17, 10, 6, -0.6, 0, TAU); c.fill();
    },
  };

  // ---------- soft particles drawn on the game's own canvas ----------
  class Puffs {
    constructor(max = 260) { this.a = []; this.max = max; }
    add(o) { this.a.push({ vx: 0, vy: 0, g: 0, t: 0, life: 0.8, r: 6, r1: null, col: '#fff', al: 0.8, kind: 'dot', rot: 0, vr: 0, ...o }); if (this.a.length > this.max) this.a.splice(0, this.a.length - this.max); }
    step(dt) { for (let i = this.a.length - 1; i >= 0; i--) { const p = this.a[i]; p.t += dt; if (p.t > p.life) { this.a.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; } }
    draw(c) {
      for (const p of this.a) {
        const k = p.t / p.life, r = p.r1 == null ? p.r : lerp(p.r, p.r1, k); c.globalAlpha = p.al * (k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1); c.fillStyle = p.col;
        if (p.kind === 'dot') { c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fill(); }
        else if (p.kind === 'bubble') { c.beginPath(); c.arc(p.x, p.y, r, 0, TAU); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill(); c.lineWidth = Math.max(1, r * 0.13); c.strokeStyle = 'rgba(120,190,255,.9)'; c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x - r * 0.35, p.y - r * 0.35, r * 0.24, 0, TAU); c.fill(); }
        else if (p.kind === 'drop') { c.save(); c.translate(p.x, p.y); c.rotate(Math.atan2(p.vy, p.vx) - 1.57); c.beginPath(); c.ellipse(0, 0, r * 0.45, r * 1.7, 0, 0, TAU); c.fill(); c.restore(); }
        else if (p.kind === 'star') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); star(c, 0, 0, r, 0.45); c.fill(); c.restore(); }
        else if (p.kind === 'heart') { heart(c, p.x, p.y, r); c.fill(); }
        else if (p.kind === 'twinkle') { const a = c.globalAlpha; twinkle(c, p.x, p.y, r, a, p.col); }
        else if (p.kind === 'note') { c.font = `${r * 2.4}px sans-serif`; c.textAlign = 'center'; c.fillText(p.ch || '♪', p.x, p.y); }
        else if (p.kind === 'emoji') { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); const s = r * 2; c.drawImage(FX.emojiImg(p.ch), -s / 2, -s / 2, s, s); c.restore(); }
      }
      c.globalAlpha = 1;
    }
  }

  // ---------- pieces of scenery ----------
  const SCENE = {
    wall(c, S, a, b, stripe) { c.fillStyle = lg(c, 0, 0, 0, S.H, a, b); c.fillRect(0, 0, S.W, S.H); if (stripe) { const w = Math.max(46, S.min * 0.085); c.fillStyle = stripe; for (let x = 0; x < S.W; x += w * 2) c.fillRect(x, 0, w, S.H); } },
    floor(c, S, y, a, b) { c.fillStyle = lg(c, 0, y, 0, S.H, a, b); c.fillRect(0, y, S.W, S.H - y); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(0, y, S.W, Math.max(4, S.min * 0.009)); },
    bunting(c, S, y, cols) { const n = Math.max(6, Math.round(S.W / 90)), w = S.W / n; c.lineWidth = 3; c.strokeStyle = 'rgba(150,80,140,.5)'; for (let i = 0; i < n; i++) { const x = i * w, dip = w * 0.16; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w / 2, y + dip * 2, x + w, y); c.stroke(); c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x + w * 0.24, y + dip * 0.72); c.lineTo(x + w * 0.76, y + dip * 0.72); c.lineTo(x + w * 0.5, y + w * 0.62); c.closePath(); c.fill(); } },
    lamp(c, x, y, r, col) { c.strokeStyle = 'rgba(120,60,110,.6)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r); c.stroke(); const q = c.createRadialGradient(x, y + r * 0.6, 2, x, y + r * 0.6, r * 4); q.addColorStop(0, 'rgba(255,250,210,.75)'); q.addColorStop(1, 'rgba(255,250,210,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y + r * 0.6, r * 4, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#fff7c9'; c.beginPath(); c.arc(x, y + 1, r * 0.45, 0, Math.PI); c.fill(); },
    // the back of a theatre: a big curtain, a wooden floor from y, gold on top
    theatre(c, S, y, a = '#8a3aa6', b = '#4c1a70', mid) { // mid() paints the scene behind the frame
      c.fillStyle = lg(c, 0, 0, 0, y, b, a); c.fillRect(0, 0, S.W, y);
      const n = Math.max(9, Math.round(S.W / 80)), w = S.W / n;
      for (let i = 0; i < n; i++) { c.fillStyle = lg(c, i * w, 0, (i + 1) * w, 0, 'rgba(255,255,255,.13)', 'rgba(255,255,255,.02)', 'rgba(30,0,50,.3)', 'rgba(30,0,50,.05)'); c.fillRect(i * w, 0, w + 1, y); }
      c.fillStyle = lg(c, 0, y, 0, S.H, '#f0bb80', '#b8743f'); c.fillRect(0, y, S.W, S.H - y);
      c.strokeStyle = 'rgba(120,60,20,.28)'; c.lineWidth = 2; for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(S.W / 2 + i * S.W * 0.055, y); c.lineTo(S.W / 2 + i * S.W * 0.13, S.H); c.stroke(); }
      if (mid) mid();
      c.fillStyle = 'rgba(70,20,60,.35)'; c.fillRect(0, y - 3, S.W, 6);
      const m = Math.max(7, Math.round(S.W / 120)), v = S.W / m, d = S.min * 0.075;
      for (let i = 0; i < m; i++) { c.fillStyle = lg(c, 0, 0, 0, d * 1.6, '#c21f5e', '#f0568e'); c.beginPath(); c.moveTo(i * v, 0); c.lineTo((i + 1) * v, 0); c.lineTo((i + 1) * v, d * 0.5); c.quadraticCurveTo((i + 0.5) * v, d * 2, i * v, d * 0.5); c.closePath(); c.fill(); c.lineWidth = Math.max(3, S.min * 0.007); c.strokeStyle = '#ffc94f'; c.beginPath(); c.moveTo((i + 1) * v, d * 0.5); c.quadraticCurveTo((i + 0.5) * v, d * 2, i * v, d * 0.5); c.stroke(); }
    },
    curtain(c, x, w, h, col, side) { const n = 5; for (let i = 0; i < n; i++) { const a = x + (side < 0 ? i : n - 1 - i) * (w / n) * side * (side < 0 ? -1 : 1), k = w / n; c.fillStyle = lg(c, a, 0, a + k, 0, css(dark(col, 0.28)), css(light(col, 0.18)), css(dark(col, 0.12))); c.fillRect(a, 0, k + 1, h); } },
  };

  // ---------- painters for landscapes; w, h = size of the picture ----------
  const sky = (c, w, h, ...cols) => { c.fillStyle = lg(c, 0, 0, 0, h, ...cols); c.fillRect(0, 0, w, h); };
  const cloud = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); for (const [a, b, k] of [[0, 0, 1], [1.05, 0.22, 0.78], [-1.05, 0.25, 0.74], [0.42, -0.5, 0.78], [-0.45, -0.34, 0.66]]) { c.moveTo(x + a * r + k * r, y + b * r); c.arc(x + a * r, y + b * r, k * r, 0, TAU); } c.fill(); };
  const hill = (c, w, h, y, a, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(0, h); c.lineTo(0, y * h); c.bezierCurveTo(w * 0.3, (y - a) * h, w * 0.62, (y + a) * h, w, (y - a * 0.4) * h); c.lineTo(w, h); c.closePath(); c.fill(); };
  const pine = (c, x, y, s, col, snow) => { c.fillStyle = '#8a5a3c'; c.fillRect(x - s * 0.07, y - s * 0.2, s * 0.14, s * 0.22); for (let i = 0; i < 3; i++) { const b = y - s * (0.14 + i * 0.26), k = s * (0.42 - i * 0.09); c.fillStyle = col; c.beginPath(); c.moveTo(x - k, b); c.lineTo(x, b - s * 0.42); c.lineTo(x + k, b); c.closePath(); c.fill(); if (snow) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - k * 0.48, b - s * 0.22); c.lineTo(x, b - s * 0.42); c.lineTo(x + k * 0.48, b - s * 0.22); c.quadraticCurveTo(x, b - s * 0.13, x - k * 0.48, b - s * 0.22); c.fill(); } } };
  const balloon = (c, x, y, r, col) => { c.strokeStyle = 'rgba(110,60,120,.5)'; c.lineWidth = Math.max(1, r * 0.07); c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + r * 0.5, y + r * 2.2, x, y + r * 3.4); c.stroke(); const q = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.2); q.addColorStop(0, '#fff'); q.addColorStop(0.3, css(light(col, 0.3))); q.addColorStop(1, css(col)); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, r * 0.88, r, 0, 0, TAU); c.fill(); };
  const lantern = (c, x, y, r) => { c.strokeStyle = '#ffd35c'; c.lineWidth = Math.max(1, r * 0.1); c.beginPath(); c.moveTo(x, 0); c.lineTo(x, y - r * 1.3); c.stroke(); const q = c.createRadialGradient(x, y, 0, x, y, r * 3); q.addColorStop(0, 'rgba(255,220,120,.6)'); q.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = q; c.beginPath(); c.arc(x, y, r * 3, 0, TAU); c.fill(); c.fillStyle = '#d98a2b'; c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.9); c.lineTo(x, y - r * 1.4); c.lineTo(x + r * 0.5, y - r * 0.9); c.fill(); c.fillStyle = '#fff2b0'; c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.9); c.lineTo(x - r * 0.75, y); c.lineTo(x - r * 0.42, y + r * 0.9); c.lineTo(x + r * 0.42, y + r * 0.9); c.lineTo(x + r * 0.75, y); c.lineTo(x + r * 0.5, y - r * 0.9); c.closePath(); c.fill(); c.lineWidth = Math.max(1.4, r * 0.15); c.strokeStyle = '#d98a2b'; c.stroke(); c.beginPath(); c.moveTo(x, y - r * 0.9); c.lineTo(x, y + r * 0.9); c.stroke(); c.fillStyle = '#d98a2b'; c.fillRect(x - r * 0.52, y + r * 0.86, r * 1.04, r * 0.2); };
  const castle = (c, x, y, s, col, lit) => { c.fillStyle = col; c.fillRect(x - s * 0.5, y - s * 0.55, s, s * 0.55); for (const [a, w, h] of [[-0.5, 0.2, 0.85], [0.5, 0.2, 0.85], [0, 0.28, 1.1], [-0.25, 0.14, 0.7], [0.25, 0.14, 0.7]]) { c.fillRect(x + (a - w / 2) * s, y - h * s, w * s, h * s); c.beginPath(); c.moveTo(x + (a - w * 0.68) * s, y - h * s); c.lineTo(x + a * s, y - (h + w * 1.5) * s); c.lineTo(x + (a + w * 0.68) * s, y - h * s); c.closePath(); c.fill(); } c.fillStyle = lit; for (const [a, b] of [[-0.5, 0.7], [0.5, 0.7], [0, 0.9], [0, 0.62], [-0.25, 0.5], [0.25, 0.5]]) { rr(c, x + (a - 0.028) * s, y - b * s, 0.056 * s, 0.1 * s, 0.026 * s); c.fill(); } c.beginPath(); c.arc(x, y - s * 0.14, s * 0.09, Math.PI, 0); c.lineTo(x + s * 0.09, y); c.lineTo(x - s * 0.09, y); c.fill(); };
  const shroom = (c, x, y, s, col) => { c.fillStyle = '#fff3df'; rr(c, x - s * 0.18, y - s * 0.6, s * 0.36, s * 0.6, s * 0.12); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y - s * 0.55, s * 0.55, s * 0.45, 0, Math.PI, 0); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (const [a, b, r] of [[-0.24, -0.72, 0.09], [0.1, -0.82, 0.1], [0.32, -0.66, 0.07]]) { c.beginPath(); c.arc(x + a * s, y + b * s, r * s, 0, TAU); c.fill(); } };
  const rnd = (i) => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); }; // the same «random» numbers every time
  const rainbowArc = (c, x, y, r, w, al = 1) => { c.save(); c.globalAlpha *= al; c.lineCap = 'butt'; RAINBOW.forEach((k, i) => { c.beginPath(); c.arc(x, y, r - i * w, Math.PI, 0); c.lineWidth = w + 1; c.strokeStyle = k; c.stroke(); }); c.restore(); };
  const PAINT = { sky, cloud, hill, pine, balloon, lantern, castle, shroom, rnd, rainbowArc };

  // sparks: stars, hearts and twinkles; k = size, sp = speed
  const sparks = (puffs, x, y, n = 18, k = 1, sp = 260, cols = ['#ffe27a', '#fff', '#ff9ccb', '#b9a2ff']) => { for (let i = 0; i < n; i++) puffs.add({ kind: pick(['star', 'twinkle', 'heart']), x, y, vx: rand(-sp, sp), vy: rand(-sp * 1.2, sp * 0.3), g: 330, r: rand(6, 14) * Math.max(0.7, k), col: pick(cols), al: 1, life: rand(0.6, 1.2), vr: rand(-5, 5) }); };

  // soft toys who come as guests and customers
  const GUESTS = [
    { k: 'bear', a: '#dca770', b: '#fdebd0', l: '#8a5930', ear: 'round', col: '#ff6fb5', top: 'hat' }, { k: 'bunny', a: '#fff1f7', b: '#ffffff', l: '#c98aab', ear: 'long', col: '#8fb8ff', top: 'flower' },
    { k: 'cat', a: '#c6beec', b: '#f6f3ff', l: '#766cab', ear: 'tri', col: '#ffc53d', top: 'crown' }, { k: 'panda', a: '#ffffff', b: '#ffffff', l: '#4b4560', ear: 'round', dark: true, col: '#7bd88a', top: 'bow' },
    { k: 'fox', a: '#ffa05c', b: '#fff3e2', l: '#b0591c', ear: 'tri', col: '#7a63e8', top: 'hat' }, { k: 'koala', a: '#bcc8da', b: '#eff4fb', l: '#69789a', ear: 'big', col: '#ff7aa8', top: 'flower' },
  ];
  // ---------- a soft toy; units: head of radius 100 at 0,0, the body goes on down behind the table ----------
  function toy(c, q, t) {
    const o = q.o, bd = (p, f, w = 5) => { p(); c.lineJoin = 'round'; c.fillStyle = f; c.fill(); c.lineWidth = w; c.strokeStyle = o.l; c.stroke(); }, sway = Math.sin(t * 1.8 + q.i * 2) * 0.03 + q.tilt;
    const dk = '#4b4560', limb = o.dark ? dk : o.a;
    // body, with a little cape and a bow
    bd(() => { c.beginPath(); c.moveTo(-34, 74); c.bezierCurveTo(-88, 92, -106, 160, -104, 250); c.lineTo(104, 250); c.bezierCurveTo(106, 160, 88, 92, 34, 74); c.closePath(); }, lg(c, 0, 74, 0, 250, limb, css(dark(limb, 0.1))));
    c.beginPath(); c.ellipse(0, 212, 56, 84, 0, 0, TAU); c.fillStyle = o.b; c.fill();
    const cape = () => { c.beginPath(); c.moveTo(-46, 82); c.bezierCurveTo(-84, 96, -98, 124, -104, 154); for (let i = 0; i < 6; i++) { const x0 = -104 + i * 34.7; c.quadraticCurveTo(x0 + 17, 184 - Math.abs(i - 2.5) * 6, x0 + 34.7, i === 5 ? 154 : 160); } c.bezierCurveTo(98, 124, 84, 96, 46, 82); c.closePath(); };
    cape(); c.fillStyle = lg(c, 0, 80, 0, 180, css(light(o.col, 0.25)), o.col); c.fill(); c.lineWidth = 5; c.strokeStyle = css(dark(o.col, 0.4)); c.stroke(); c.fillStyle = '#fff'; for (const [x, y] of [[-66, 134], [-34, 154], [34, 154], [66, 134]]) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); }
    c.save(); c.translate(0, 80); c.rotate(sway); c.translate(0, -80); toyHead(c, q, t); c.restore();
  }
  // the head alone; q.eyes: 'button' = sewn-on buttons (not alive yet), 'shut' = asleep · q.top overrides what is on the head ('' = nothing)
  function toyHead(c, q, t) {
    const o = q.o, dk = '#4b4560', bd = (p, f, w = 5) => { p(); c.lineJoin = 'round'; c.fillStyle = f; c.fill(); c.lineWidth = w; c.strokeStyle = o.l; c.stroke(); }, blink = q.eyes === 'shut' || Math.sin(t * 0.9 + q.i * 2.4) > 0.9965 ? 0 : 1, top = q.top == null ? o.top : q.top;
    // ears
    for (const s of [-1, 1]) {
      const ec = o.dark ? dk : o.a;
      if (o.ear === 'round') { bd(() => { c.beginPath(); c.arc(s * 72, -70, 33, 0, TAU); }, ec); if (!o.dark) { c.fillStyle = o.b; c.beginPath(); c.arc(s * 73, -71, 17, 0, TAU); c.fill(); } } else if (o.ear === 'big') { bd(() => { c.beginPath(); c.ellipse(s * 98, -40, 44, 47, 0, 0, TAU); }, ec); c.fillStyle = '#ffd3e2'; c.beginPath(); c.ellipse(s * 101, -38, 26, 29, 0, 0, TAU); c.fill(); } else if (o.ear === 'tri') { bd(() => { c.beginPath(); c.moveTo(s * 28, -84); c.quadraticCurveTo(s * 62, -152, s * 84, -146); c.quadraticCurveTo(s * 104, -108, s * 98, -34); c.closePath(); }, ec); c.fillStyle = o.k === 'fox' ? '#5c3524' : '#ffb1d2'; c.beginPath(); c.moveTo(s * 52, -90); c.quadraticCurveTo(s * 70, -128, s * 80, -126); c.quadraticCurveTo(s * 90, -100, s * 86, -66); c.closePath(); c.fill(); } else { c.save(); c.translate(s * 40, -78); c.rotate(s * (0.2 + 0.05 * Math.sin(t * 2.3 + s))); bd(() => { c.beginPath(); c.ellipse(0, -50, 23, 68, 0, 0, TAU); }, ec); c.fillStyle = '#ffb1d2'; c.beginPath(); c.ellipse(0, -48, 11, 50, 0, 0, TAU); c.fill(); c.restore(); }
    }
    bd(() => { c.beginPath(); c.ellipse(0, 0, 106, 94, 0, 0, TAU); }, lg(c, 0, -94, 0, 94, css(light(o.a, 0.25)), o.a, css(dark(o.a, 0.06))));
    if (o.k === 'fox') { c.save(); c.beginPath(); c.ellipse(0, 0, 103, 91, 0, 0, TAU); c.clip(); c.fillStyle = o.b; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 72, 52, 62, 48, s * -0.4, 0, TAU); c.fill(); } c.restore(); }
    if (o.dark) for (const s of [-1, 1]) { c.fillStyle = dk; c.beginPath(); c.ellipse(s * 41, 4, 27, 32, s * 0.5, 0, TAU); c.fill(); }
    // face
    c.fillStyle = 'rgba(255,110,150,.4)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 72, 36, 19, 12, 0, 0, TAU); c.fill(); }
    c.fillStyle = o.b; c.beginPath(); c.ellipse(0, 40, 40, 29, 0, 0, TAU); c.fill();
    for (const s of [-1, 1]) { c.save(); c.translate(s * 41 + q.lx * 5, 2 + q.ly * 4); if (q.eyes === 'button') { const b = o.dark ? '#fff' : '#3a2638', h = o.dark ? '#4b4560' : '#fff'; c.fillStyle = b; c.beginPath(); c.arc(0, 0, 16, 0, TAU); c.fill(); c.lineWidth = 2.4; c.strokeStyle = h; c.beginPath(); c.arc(0, 0, 11.5, 0, TAU); c.stroke(); c.lineWidth = 3.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4.4, -4.4); c.lineTo(4.4, 4.4); c.moveTo(4.4, -4.4); c.lineTo(-4.4, 4.4); c.stroke(); } else if (q.happy > 0) { c.lineCap = 'round'; c.lineWidth = 7; c.strokeStyle = o.dark ? '#fff' : '#3a2638'; c.beginPath(); c.moveTo(-15, 6); c.quadraticCurveTo(0, -17, 15, 6); c.stroke(); } else if (blink < 1) { c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = o.dark ? '#fff' : '#3a2638'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(0, 13, 14, 0); c.stroke(); } else { c.fillStyle = o.dark ? '#fff' : '#3a2638'; c.beginPath(); c.ellipse(0, 0, 15, 19, 0, 0, TAU); c.fill(); if (o.dark) { c.fillStyle = '#2b2236'; c.beginPath(); c.ellipse(q.lx * 3, 1, 11, 14, 0, 0, TAU); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-4.5, -7, 5.6, 6.6, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(5, 7, 2.8, 0, TAU); c.fill(); } c.restore(); }
    c.fillStyle = o.k === 'koala' ? '#4c4660' : o.k === 'cat' || o.k === 'bunny' ? '#ff7fa8' : '#5a3a36'; c.beginPath(); c.ellipse(0, o.k === 'koala' ? 20 : 25, o.k === 'koala' ? 15 : 11, o.k === 'koala' ? 21 : 8, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-3, o.k === 'koala' ? 10 : 22, 4, 2.4, -0.3, 0, TAU); c.fill();
    c.lineCap = 'round'; c.lineWidth = 4.4; c.strokeStyle = '#7d3f4e'; const m = q.mouth; if (m > 0.08) { c.beginPath(); c.ellipse(0, 52, 13, 14 * m + 2, 0, 0, TAU); c.fillStyle = '#a02848'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8aa5'; c.beginPath(); c.ellipse(0, 52 + 12 * m, 9, 8 * m, 0, 0, TAU); c.fill(); c.restore(); c.stroke(); } else if (q.sad > 0) { c.beginPath(); c.moveTo(-15, 57); c.quadraticCurveTo(0, 41, 15, 57); c.stroke(); } else { c.beginPath(); c.moveTo(-17, 44); c.quadraticCurveTo(-9, 55, 0, 44); c.quadraticCurveTo(9, 55, 17, 44); c.stroke(); }
    if (q.sad > 0) { c.lineWidth = 6; c.strokeStyle = o.dark ? '#fff' : '#3a2638'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 60, -24); c.quadraticCurveTo(s * 46, -38, s * 26, -40); c.stroke(); } }
    if (o.k === 'cat' || o.k === 'fox') { c.strokeStyle = css(o.l, 0.6); c.lineWidth = 3; for (const s of [-1, 1]) for (const y of [34, 46]) { c.beginPath(); c.moveTo(s * 62, y); c.lineTo(s * 98, y - 5 + (y - 34) * 1.1); c.stroke(); } }
    // party things on the head
    if (top === 'hat') { body(c, () => { c.beginPath(); c.moveTo(-34, -84); c.lineTo(6, -168); c.lineTo(40, -80); c.quadraticCurveTo(4, -68, -34, -84); c.closePath(); }, lg(c, -34, 0, 40, 0, css(light(o.col, 0.3)), o.col), 4); c.fillStyle = '#ffe27a'; for (const [x, y] of [[-6, -98], [18, -106], [6, -130]]) { star(c, x, y, 9, 0.5); c.fill(); } c.beginPath(); c.arc(6, -168, 13, 0, TAU); c.fillStyle = '#ffe27a'; c.fill(); c.lineWidth = 3.6; c.strokeStyle = LN; c.stroke(); } else if (top === 'crown') { body(c, () => { c.beginPath(); c.moveTo(-40, -84); c.lineTo(-46, -128); c.lineTo(-20, -108); c.lineTo(0, -140); c.lineTo(20, -108); c.lineTo(46, -128); c.lineTo(40, -84); c.quadraticCurveTo(0, -74, -40, -84); c.closePath(); }, lg(c, 0, -140, 0, -80, '#fff0a0', '#ffc52e'), 4); heart(c, 0, -98, 9); c.fillStyle = '#ff5f9e'; c.fill(); } else if (top === 'bow') bow(c, 50, -78, 29, '#ff6fb5', 0.35); else if (top === 'flower') { flower(c, 52, -72, 25, '#ff8fc4', '#ffe27a', 6, t * 0.1); flower(c, 24, -88, 14, '#ffd257', '#ff9d3c', 5, 0); }
  }
  // ---------- a whole soft toy; the head is at 0,0 (radius 100), the feet are at y ≈ 338 ----------
  // q: o, i, tilt, lx, ly, mouth, happy, eyes, top as for a head · fill 0…1 (empty … full of cotton) · aL, aR arms (0 = down, + = out and up) · lL, lR legs · sit
  // wear: { body: {sleeve, legs, under(c), over(c)}, hat(c), neck(c), face(c), hand(c) } — each paints in the toy's own units · open 0…1 = a slit in the tummy · seam = stitches over it · glow
  function plush(c, q, t) {
    const o = q.o, f = q.fill == null ? 1 : q.fill, W = q.wear || {}, B = W.body, dk = '#4b4560', lc = o.dark ? dk : o.a, aL = q.aL == null ? 0.45 : q.aL, aR = q.aR == null ? 0.45 : q.aR, sit = q.sit || 0, thin = lerp(0.72, 1, f);
    const bd = (p, fill, w = 5, line = o.l) => { p(); c.lineJoin = 'round'; c.fillStyle = fill; c.fill(); c.lineWidth = w; c.strokeStyle = line; c.stroke(); }, soft = (col, x0, x1) => (f > 0.3 ? lg(c, x0, 0, x1, 0, css(dark(col, 0.1 * f)), css(light(col, 0.22 * f)), css(dark(col, 0.12 * f))) : col);
    const tube = (len, w, col) => { c.beginPath(); c.moveTo(-w / 2, 0); c.bezierCurveTo(-w / 2, -w * 0.62, w / 2, -w * 0.62, w / 2, 0); c.lineTo(w * 0.52, len); c.bezierCurveTo(w * 0.52, len + w * 0.62, -w * 0.52, len + w * 0.62, -w * 0.52, len); c.closePath(); };
    const top = () => { c.beginPath(); c.moveTo(-42, 78); c.bezierCurveTo(-88 * thin, 98, -108 * thin, 236, -62 * thin, 264); c.quadraticCurveTo(0, 284, 62 * thin, 264); c.bezierCurveTo(108 * thin, 236, 88 * thin, 98, 42, 78); c.closePath(); };
    c.save(); if (B && B.under) B.under(c, t);
    // tail
    const tw = Math.sin(t * 5 + q.i) * 0.16 * (q.happy > 0 ? 1.6 : 0.6); c.save(); c.translate(66 * thin, 236); c.rotate(tw); if (o.ear === 'tri') { bd(() => { c.beginPath(); c.moveTo(-14, 10); c.bezierCurveTo(62, 26, 92, -22, 74, -74); c.bezierCurveTo(70, -92, 46, -88, 46, -70); c.bezierCurveTo(56, -32, 30, -14, -14, -14); c.closePath(); }, o.a); if (o.k === 'fox') { c.beginPath(); c.moveTo(77, -50); c.quadraticCurveTo(78, -92, 60, -86); c.quadraticCurveTo(44, -84, 49, -52); c.quadraticCurveTo(62, -40, 77, -50); c.fillStyle = o.b; c.fill(); } } else bd(() => { c.beginPath(); c.arc(12, 6, 25, 0, TAU); }, o.dark ? dk : o.b); c.restore();
    // legs
    for (const s of [-1, 1]) { const a = (s < 0 ? q.lL : q.lR) || 0; c.save(); c.translate(s * 45 * thin, 250); c.rotate(-s * (a + 0.08 + sit * 1.05)); bd(() => tube(52 - sit * 8, 58 * thin), soft(lc, -30, 30)); if (B && B.legs) { c.save(); tube(52 - sit * 8, 58 * thin); c.clip(); c.fillStyle = B.legs; c.fillRect(-40, -44, 80, 74); c.fillStyle = css(dark(B.legs, 0.25)); c.fillRect(-40, 24, 80, 7); c.restore(); tube(52 - sit * 8, 58 * thin); c.lineWidth = 5; c.strokeStyle = o.l; c.stroke(); } c.translate(s * 7, 66 - sit * 8); c.rotate(s * sit * 0.7); bd(() => { c.beginPath(); c.ellipse(0, 0, 39 * thin, 28 + sit * 8, 0, 0, TAU); }, soft(lc, -39, 39)); c.fillStyle = o.dark ? '#ffc4d8' : o.k === 'bunny' ? '#ffc4d8' : o.b; c.beginPath(); c.ellipse(0, 6, 17, 11 + sit * 5, 0, 0, TAU); c.fill(); for (const k of [-1, 0, 1]) { c.beginPath(); c.arc(k * 14, -12 + Math.abs(k) * 4, 5.4, 0, TAU); c.fill(); } c.restore(); }
    bd(top, soft(o.a, -90, 90)); c.fillStyle = o.b; c.beginPath(); c.ellipse(0, 184, 56 * thin, 70, 0, 0, TAU); c.fill(); if (f < 0.98) { c.strokeStyle = css(o.l, 0.5 * (1 - f)); c.lineWidth = 4; c.lineCap = 'round'; for (const [x, y, u, v] of [[-48, 150, -22, 162], [44, 132, 20, 148], [-40, 220, -14, 212], [48, 214, 24, 224]]) { c.beginPath(); c.moveTo(x * thin, y); c.quadraticCurveTo((x + u) * 0.5, y - 6, u, v); c.stroke(); } }
    if (q.glow > 0) { const h = c.createRadialGradient(0, 168, 4, 0, 168, 130); h.addColorStop(0, `rgba(255,140,190,${0.75 * q.glow})`); h.addColorStop(1, 'rgba(255,140,190,0)'); c.fillStyle = h; c.beginPath(); c.arc(0, 168, 130, 0, TAU); c.fill(); heart(c, 0, 168, 26 * (0.9 + 0.12 * Math.sin(t * 9))); c.fillStyle = `rgba(255,70,130,${0.85 * q.glow})`; c.fill(); }
    if (q.open > 0.02) { const w = 30 * q.open; c.save(); c.beginPath(); c.moveTo(0, 122); c.quadraticCurveTo(w * 1.5, 178, 0, 238); c.quadraticCurveTo(-w * 1.5, 178, 0, 122); c.closePath(); c.fillStyle = css(dark(o.a, 0.55)); c.fill(); c.lineWidth = 5; c.strokeStyle = o.l; c.stroke(); c.clip(); c.fillStyle = '#fff'; for (let i = 0; i < 12; i++) { c.beginPath(); c.arc((PAINT.rnd(i + 3) - 0.5) * w * 1.6, 134 + i * 8.6, 11 * f, 0, TAU); c.fill(); } c.restore(); }
    if (q.seam) q.seam(c);
    if (B && B.over) { c.save(); B.over(c, t, top, o); c.restore(); }
    if (W.neck) W.neck(c, t);
    // arms
    for (const s of [-1, 1]) { const a = s < 0 ? aL : aR; c.save(); c.translate(s * 66 * thin, 116); c.rotate(-s * a); bd(() => tube(74, 46 * thin), soft(lc, -24, 24)); if (B && B.sleeve) { c.save(); tube(74, 46 * thin); c.clip(); c.fillStyle = B.sleeve; c.fillRect(-32, -34, 64, 68); c.fillStyle = B.cuff || '#fff'; c.fillRect(-32, 30, 64, 8); c.restore(); tube(74, 46 * thin); c.lineWidth = 5; c.strokeStyle = o.l; c.stroke(); } if (s > 0 && W.hand) { c.save(); c.translate(0, 84); c.rotate(s * a); W.hand(c, t); c.restore(); c.save(); c.translate(0, 76); bd(() => { c.beginPath(); c.ellipse(0, 4, 24, 20, 0, 0, TAU); }, lc); c.restore(); } c.restore(); }
    // head
    c.save(); c.translate(0, 84); c.rotate(q.tilt + Math.sin(t * 1.8 + q.i * 2) * 0.025 * f); c.scale(lerp(0.93, 1, f), lerp(0.82, 1, f)); c.translate(0, -84); toyHead(c, { ...q, top: W.hat ? '' : q.top == null ? '' : q.top }, t); if (W.face) W.face(c, t); if (W.hat) W.hat(c, t); c.restore(); c.restore();
  }
  const paw = (c, x, y, q) => { const o = q.o, a = o.dark ? '#4b4560' : o.a; c.beginPath(); c.ellipse(x, y, 25, 19, 0, 0, TAU); c.fillStyle = a; c.fill(); c.lineWidth = 4.6; c.strokeStyle = o.l; c.stroke(); c.lineCap = 'round'; c.lineWidth = 3; for (const k of [-8, 1, 10]) { c.beginPath(); c.moveTo(x + k, y + 6); c.lineTo(x + k, y + 14); c.stroke(); } };


  // ---------- things to put on ice cream and cakes; the attach point is 0,0 ----------
  const SWEET = {
    cherry(c) { c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = '#5f8f35'; c.beginPath(); c.moveTo(2, -36); c.quadraticCurveTo(4, -70, 26, -86); c.stroke(); const q = c.createRadialGradient(-9, -27, 3, 0, -18, 30); q.addColorStop(0, '#ff9aa8'); q.addColorStop(0.35, '#ee2a4a'); q.addColorStop(1, '#a50d30'); body(c, () => { c.beginPath(); c.arc(0, -17, 25, 0, TAU); }, q, 4.6); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-9, -26, 6.5, 4, -0.6, 0, TAU); c.fill(); },
    berry(c) { body(c, () => { c.beginPath(); c.moveTo(0, 16); c.bezierCurveTo(-34, -4, -34, -46, 0, -40); c.bezierCurveTo(34, -46, 34, -4, 0, 16); c.closePath(); }, lg(c, -26, -40, 20, 16, '#ff7a90', '#e81f46'), 4.6); c.fillStyle = '#ffe39a'; for (const [x, y] of [[-13, -24], [0, -20], [13, -24], [-8, -8], [8, -8], [0, 4]]) { c.beginPath(); c.ellipse(x, y, 2, 3.4, 0, 0, TAU); c.fill(); } body(c, () => { c.beginPath(); c.moveTo(0, -36); for (const [a, b, x, y] of [[-14, -28, -26, -34], [-16, -44, -12, -52], [-2, -46, 4, -56], [10, -46, 20, -48], [18, -40, 26, -32], [12, -30, 0, -36]]) c.quadraticCurveTo(a, b, x, y); c.closePath(); }, '#6cc04a', 3.6); },
    wafer(c) { body(c, () => rr(c, -13, -128, 26, 158, 9), lg(c, -13, 0, 13, 0, '#e8b06c', '#ffe0ac', '#cf8d49'), 4.6); c.save(); rr(c, -13, -128, 26, 158, 9); c.clip(); c.strokeStyle = '#8a4f24'; c.lineWidth = 6; for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(-16, -126 + i * 24); c.lineTo(16, -140 + i * 24); c.stroke(); } c.restore(); },
    heart(c) { heart(c, 0, 0, 34); c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#8a5424'; c.stroke(); c.lineWidth = 5; c.strokeStyle = '#efb36a'; c.stroke(); c.fillStyle = lg(c, 0, -30, 0, 30, '#ffb0d6', '#ff6fb0'); c.fill(); ['#fff', '#ffe27a', '#8fd0ff', '#fff', '#a5e08f'].forEach((k, i) => { c.save(); c.translate([-16, 14, 0, -6, 9][i], [-10, -12, 2, 13, 10][i]); c.rotate(i * 1.3); c.fillStyle = k; rr(c, -6, -2, 12, 4, 2); c.fill(); c.restore(); }); },
    star(c) { star(c, 0, 0, 36, 0.52, 5, 0.1); c.lineJoin = 'round'; c.lineWidth = 11; c.strokeStyle = '#c47a10'; c.stroke(); c.fillStyle = lg(c, 0, -34, 0, 30, '#fff5a8', '#ffc42e'); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-9, -10, 6, 3.6, -0.6, 0, TAU); c.fill(); },
    brella(c) { c.lineCap = 'round'; c.lineWidth = 11; c.strokeStyle = LN; c.beginPath(); c.moveTo(0, 30); c.lineTo(0, -124); c.stroke(); c.lineWidth = 5.4; c.strokeStyle = '#ffe7b8'; c.stroke(); const cs = ['#ff7fb5', '#fff', '#ffd257', '#8fd0ff', '#fff', '#b79cff']; for (let i = 0; i < 6; i++) { const x0 = -74 + (i * 148) / 6, x1 = x0 + 148 / 6; c.beginPath(); c.moveTo(0, -128); c.quadraticCurveTo(x0 * 0.72, -118, x0, -74); c.quadraticCurveTo((x0 + x1) / 2, -86, x1, -74); c.quadraticCurveTo(x1 * 0.72, -118, 0, -128); c.closePath(); c.fillStyle = cs[i]; c.fill(); c.lineWidth = 3.4; c.lineJoin = 'round'; c.strokeStyle = LN; c.stroke(); } },
  };

  // the picture slides away to the side, mid() changes the scene, and the new one slides in
  function slide(g, S, mid, done, dir = 1) {
    const cv = [S.bg, S.fg], go = (a, b, ms, how, then) => { cv.forEach((e) => { try { e.animate([{ transform: `translateX(${a}%)` }, { transform: `translateX(${b}%)` }], { duration: ms, easing: how, fill: 'both' }); } catch (x) {} }); g.timeout(then, ms); };
    Sound.whoosh(); go(0, 103 * dir, 300, 'ease-in', () => { mid(); go(-103 * dir, 0, 380, 'ease-out', () => { cv.forEach((e) => { try { e.getAnimations().forEach((a) => a.cancel()); } catch (x) {} }); if (done) done(); }); });
  }

  // a little smiling face for things · a line with an outline · several shapes with one outline around them · many discs as one path
  const kaw = (c, x, y, s, m = 1) => { c.fillStyle = LN; for (const k of [-1, 1]) { c.beginPath(); c.arc(x + k * 8 * s, y, 3 * s, 0, TAU); c.fill(); } c.lineWidth = 2.6 * s; c.lineCap = 'round'; c.strokeStyle = LN; c.beginPath(); m > 0 ? c.arc(x, y + 1.5 * s, 4.6 * s, 0.25, Math.PI - 0.25) : c.arc(x, y + 8 * s, 4.6 * s, Math.PI + 0.3, -0.3); c.stroke(); c.fillStyle = 'rgba(255,90,140,.4)'; for (const k of [-1, 1]) { c.beginPath(); c.ellipse(x + k * 14 * s, y + 5 * s, 4 * s, 2.6 * s, 0, 0, TAU); c.fill(); } };
  const thick = (c, path, w, col, ex = 6) => { c.lineCap = c.lineJoin = 'round'; path(); c.lineWidth = w + ex; c.strokeStyle = LN; c.stroke(); path(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
  const union = (c, path, fill, lw = 5, line = LN) => { path(); c.lineJoin = 'round'; c.lineWidth = lw * 2; c.strokeStyle = line; c.stroke(); c.fillStyle = fill; c.fill(); };
  const discs = (c, a) => { c.beginPath(); for (const [x, y, r] of a) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } };

  App.Girls = { CAST, make, cheer, stage, tray, shelf, button, paintIcon, photo, shot, shutter, chime, TUNES, phrase, music, applause, curtain, crowd, spot, bubble, smileStar, hand, crescent, TOOL, ICON, Puffs, SCENE, PAINT, DUMMY, RAINBOW, rainbow, rr, lg, body, LN, sparks, GUESTS, toy, toyHead, plush, paw, SWEET, slide, kaw, thick, union, discs };
})();
