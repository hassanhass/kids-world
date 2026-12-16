/* 47 — المركبات: cars, trains, planes and boats cross the scene; tap one to hear it, then find the one that is asked for */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-vehicles .vh-band{position:absolute;left:0;right:0;pointer-events:none}
.g-vehicles .vh-rail{left:-12%;right:-12%;border-radius:50% 50% 0 0/3.4vmin 3.4vmin 0 0;background:linear-gradient(#a4e486,#74cc5f);box-shadow:inset 0 .8vmin 0 rgba(255,255,255,.3)}
.g-vehicles .vh-trk{position:absolute;left:0;right:0;background:linear-gradient(180deg,#a7adc2 0 20%,rgba(0,0,0,0) 20% 66%,#7d8398 66% 84%,rgba(0,0,0,0) 84%),repeating-linear-gradient(90deg,#8a5a33 0 1.8vmin,rgba(0,0,0,0) 1.8vmin 4.2vmin)}
.g-vehicles .vh-road{background:linear-gradient(#666d7b,#565c69);box-shadow:inset 0 .9vmin 0 #eef0f5,inset 0 1.4vmin 0 #b9bfcc,inset 0 -.9vmin 0 #eef0f5}
.g-vehicles .vh-mid{position:absolute;left:0;right:0;top:50%;height:1vmin;margin-top:-.5vmin;background:repeating-linear-gradient(90deg,#fff 0 6vmin,rgba(255,255,255,0) 6vmin 11vmin)}
.g-vehicles .vh-water{background:linear-gradient(#5cbcff,#2b82e3)}
.g-vehicles .vh-wv{position:absolute;left:0;right:0;top:-1.6vmin;height:1.7vmin;background:radial-gradient(circle at 50% 100%,#5cbcff 0 1.6vmin,rgba(92,188,255,0) 1.7vmin) 0 0/3.6vmin 1.7vmin repeat-x;animation:vehicles-wave 4s linear infinite}
.g-vehicles .vh-sand{position:absolute;left:0;right:0;top:-1.6vmin;height:1.6vmin;background:#ffe7a8;box-shadow:0 -.4vmin 0 #f4d27f inset}
.g-vehicles .vh-front{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(rgba(60,150,240,.55),rgba(43,130,227,.75));pointer-events:none}
.g-vehicles .vh-front::before{content:"";position:absolute;left:0;right:0;top:-1.2vmin;height:1.3vmin;background:radial-gradient(circle at 50% 100%,rgba(255,255,255,.75) 0 1.2vmin,rgba(255,255,255,0) 1.3vmin) 0 0/3vmin 1.3vmin repeat-x;animation:vehicles-wave2 3s linear infinite}
.g-vehicles .vh-layer{position:absolute;inset:0;pointer-events:none}
.g-vehicles .vh-v{position:absolute;left:0;top:0;pointer-events:auto;cursor:pointer;touch-action:none;will-change:transform}
.g-vehicles .vh-v::after{content:"";position:absolute;inset:-16% -8%}
.g-vehicles .vf{width:100%;height:100%}
.g-vehicles .vb{width:100%;height:100%;display:flex;align-items:center;justify-content:center;line-height:1;transform-origin:50% 90%;filter:drop-shadow(0 .6vmin 0 rgba(0,0,0,.16))}
.g-vehicles .lane-road .vb,.g-vehicles .lane-rail .vb{animation:vehicles-ride .38s ease-in-out infinite}
.g-vehicles .lane-rail .vb{direction:ltr}
.g-vehicles .lane-rail .vb span{display:block;flex:1;text-align:center}
.g-vehicles .vh-v.hint .vb{animation:vehicles-hint .8s ease-in-out infinite}
.g-vehicles .vh-v.bump .vb{animation:vehicles-bump .6s cubic-bezier(.34,1.56,.64,1)}
.g-vehicles .vh-v.siren .vf{animation:vehicles-siren .4s steps(1) infinite}
.g-vehicles .q-bubble .e{display:none;font-size:1.1em;line-height:1}
.g-vehicles .q-bubble.show-e .e{display:inline-block;animation:pulse .9s ease-in-out infinite}
@keyframes vehicles-wave{to{background-position:3.6vmin 0}}
@keyframes vehicles-wave2{to{background-position:-3vmin 0}}
@keyframes vehicles-ride{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5%) rotate(-.6deg)}}
@keyframes vehicles-bump{0%{transform:none}30%{transform:translateY(-28%) scale(1.18) rotate(-6deg)}60%{transform:translateY(0) scale(1.06,.92)}100%{transform:none}}
@keyframes vehicles-hint{0%,100%{transform:scale(1);filter:drop-shadow(0 0 0 rgba(255,255,255,0))}50%{transform:scale(1.18);filter:drop-shadow(0 0 1.2vmin #fff) drop-shadow(0 0 2.4vmin #ffd23f)}}
@keyframes vehicles-siren{0%{filter:drop-shadow(0 0 1.2vmin #ff2a4a)}50%{filter:drop-shadow(0 0 1.2vmin #2a7bff)}}
`);

  // ---------- sustained synth voice (sirens, horns, whistles) ----------
  function synth(o) {
    if (Sound.muted) return;
    const c = Sound.ensure();
    if (!c) return;
    const { type = 'triangle', vol = 0.12, pts = [[0, 440]], dur = 1, delay = 0, vib = 0, vibF = 6 } = o;
    const attack = Math.min(o.attack != null ? o.attack : 0.02, dur * 0.4);
    const release = Math.min(o.release != null ? o.release : 0.06, dur * 0.4);
    const t = c.currentTime + delay + 0.01;
    try {
      const osc = c.createOscillator(), gn = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(pts[0][1], t);
      for (let i = 1; i < pts.length; i++) osc.frequency.linearRampToValueAtTime(pts[i][1], t + pts[i][0]);
      gn.gain.setValueAtTime(0.0001, t);
      gn.gain.linearRampToValueAtTime(vol, t + attack);
      gn.gain.setValueAtTime(vol, t + dur - release);
      gn.gain.linearRampToValueAtTime(0.0001, t + dur);
      if (vib) {
        const lfo = c.createOscillator(), lg = c.createGain();
        lfo.frequency.value = vibF; lg.gain.value = vib;
        lfo.connect(lg); lg.connect(osc.frequency);
        lfo.start(t); lfo.stop(t + dur + 0.05);
      }
      osc.connect(gn); gn.connect(Sound.out() || c.destination);
      osc.start(t); osc.stop(t + dur + 0.05);
    } catch (e) {}
  }
  const both = (pts, dur, v = 0.13) => {
    synth({ type: 'triangle', vol: v, pts, dur, release: 0.25 });
    synth({ type: 'square', vol: v * 0.2, pts, dur, release: 0.25 });
  };

  const REAL = { horn: 'car_horn', bus: 'bus_horn', fire: 'firetruck', amb: 'ambulance', police: 'police', tractor: 'tractor',
    bell: 'bike_bell', train: 'train', plane: 'airplane', heli: 'helicopter', boat: 'boat' };
  const SFX = {
    horn() {
      [0, 0.27].forEach((d) => {
        synth({ type: 'square', vol: 0.06, pts: [[0, 440]], dur: 0.17, delay: d, attack: 0.01, release: 0.03 });
        synth({ type: 'square', vol: 0.05, pts: [[0, 554]], dur: 0.17, delay: d, attack: 0.01, release: 0.03 });
      });
    },
    bus() {
      [0, 0.42].forEach((d) => {
        synth({ type: 'sawtooth', vol: 0.06, pts: [[0, 233]], dur: 0.3, delay: d, attack: 0.02, release: 0.05 });
        synth({ type: 'sawtooth', vol: 0.05, pts: [[0, 294]], dur: 0.3, delay: d, attack: 0.02, release: 0.05 });
      });
    },
    fire() { both([[0, 520], [0.55, 1250], [1.1, 560], [1.65, 1250], [2.2, 620]], 2.2); },
    amb() {
      const p = [];
      for (let i = 0; i < 4; i++) { const f = i % 2 ? 770 : 960; p.push([i * 0.43, f], [i * 0.43 + 0.41, f]); }
      both(p, 1.75);
    },
    police() {
      const p = [];
      for (let i = 0; i < 4; i++) p.push([i * 0.32, 650], [i * 0.32 + 0.3, 1450]);
      both(p, 1.3, 0.12);
    },
    tractor() {
      for (let i = 0; i < 12; i++) {
        Sound.tone({ freq: 70, type: 'square', dur: 0.08, vol: 0.12, delay: i * 0.1 });
        Sound.noise({ dur: 0.07, vol: 0.32, freq: 320, q: 0.7, type: 'lowpass', delay: i * 0.1 });
      }
    },
    bell() {
      [0, 0.32].forEach((d) => [0, 0.055, 0.11].forEach((d2, j) => {
        Sound.tone({ freq: 2700, dur: 0.45, vol: 0.11 - j * 0.025, delay: d + d2 });
        Sound.tone({ freq: 4060, dur: 0.3, vol: 0.05, delay: d + d2 });
      }));
    },
    train() {
      [0, 0.3, 0.6, 0.9].forEach((d, i) => Sound.noise({ dur: 0.2, vol: 0.5 - i * 0.04, freq: 1700, q: 0.6, delay: d }));
      [[1.15, 0.32], [1.55, 0.75]].forEach(([d, l]) => [587, 740, 880].forEach((f) =>
        synth({ type: 'triangle', vol: 0.06, pts: [[0, f * 0.97], [0.08, f]], dur: l, delay: d, vib: 5, vibF: 6, release: 0.08 })));
    },
    plane() {
      Sound.noise({ dur: 0.6, vol: 0.3, freq: 500, sweep: 2600, q: 0.9 });
      Sound.noise({ dur: 0.6, vol: 0.25, freq: 2600, sweep: 500, q: 0.9, delay: 0.55 });
      synth({ type: 'triangle', vol: 0.05, pts: [[0, 1000], [1.4, 520]], dur: 1.4, attack: 0.3, release: 0.5 });
    },
    heli() {
      for (let i = 0; i < 15; i++) {
        Sound.noise({ dur: 0.06, vol: 0.5, freq: 450, q: 0.8, type: 'lowpass', delay: i * 0.085 });
        Sound.tone({ freq: 58, type: 'square', dur: 0.05, vol: 0.05, delay: i * 0.085 });
      }
    },
    boat() {
      synth({ type: 'triangle', vol: 0.22, pts: [[0, 110]], dur: 0.95, attack: 0.08, release: 0.2 });
      synth({ type: 'triangle', vol: 0.12, pts: [[0, 165]], dur: 0.95, attack: 0.08, release: 0.2 });
      synth({ type: 'square', vol: 0.035, pts: [[0, 110]], dur: 0.95, attack: 0.08, release: 0.2 });
      Sound.noise({ dur: 0.5, vol: 0.25, freq: 900, sweep: 300, q: 0.6, delay: 1.05 });
    },
  };

  // nf = which way the emoji faces naturally (Apple emoji: all face left, the plane points up-right)
  const KINDS = [
    { k: 'car', e: '🚗', n: 'سيارة', the: 'السيارة', f: 1, lane: 'road', T: 10, snd: 'horn', sd: 0.5, fx: ['💨'] },
    { k: 'bus', e: '🚌', n: 'حافلة', the: 'الحافلة', f: 1, lane: 'road', T: 13, snd: 'bus', sd: 0.8, fx: ['💨'] },
    { k: 'fire', e: '🚒', n: 'سيارة الإطفاء', the: 'سيارة الإطفاء', f: 1, lane: 'road', T: 10, snd: 'fire', sd: 2.2, fx: ['🚨', '💦'], siren: 1 },
    { k: 'amb', e: '🚑', n: 'سيارة الإسعاف', the: 'سيارة الإسعاف', f: 1, lane: 'road', T: 10, snd: 'amb', sd: 1.75, fx: ['🚨'], siren: 1 },
    { k: 'police', e: '🚓', n: 'سيارة الشرطة', the: 'سيارة الشرطة', f: 1, lane: 'road', T: 9, snd: 'police', sd: 1.3, fx: ['🚨'], siren: 1 },
    { k: 'tractor', e: '🚜', n: 'جرار', the: 'الجرار', lane: 'road', T: 15, snd: 'tractor', sd: 1.2, fx: ['💨'] },
    { k: 'bike', e: '🚲', n: 'دراجة', the: 'الدراجة', f: 1, lane: 'road', T: 14, snd: 'bell', sd: 0.8, fx: ['🔔', '✨'], sz: 0.88 },
    { k: 'train', e: '🚂', n: 'قطار', the: 'القطار', lane: 'rail', T: 12, snd: 'train', sd: 2.3, fx: ['💨'] },
    { k: 'plane', e: '✈️', n: 'طائرة', the: 'الطائرة', f: 1, lane: 'sky', T: 9, snd: 'plane', sd: 1.4, fx: ['✨', '☁️'], nf: 1, rot: 45 },
    { k: 'heli', e: '🚁', n: 'طائرة مروحية', the: 'الطائرة المروحية', f: 1, lane: 'sky', T: 12, snd: 'heli', sd: 1.3, fx: ['💨'] },
    { k: 'boat', e: '⛵', n: 'قارب', the: 'القارب', lane: 'water', T: 15, snd: 'boat', sd: 1.6, fx: ['💦'] },
  ];

  function flash(node, cls, ms) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    const key = '_t_' + cls;
    clearTimeout(node[key]);
    node[key] = setTimeout(() => node.classList.remove(cls), ms);
  }

  App.register({
    id: 'vehicles',
    name: 'المركبات',
    emoji: '🚗',
    colors: ['#7fd0ff', '#2f9bea', '#1c6db3'],
    bg: 'linear-gradient(180deg,#6cc4ff 0%,#b5e6ff 45%,#e6f7ff 75%)',
    cat: 'music',
    start(g) {
      const SET = 5;
      let W = 0, H = 0, now = 0, nextSpawn = 1, asked = 0, streak = 0, wrong = 0;
      let busy = true, target = null, askT = null, hintOn = false;
      const recent = [];
      const live = new Set();
      const slots = [
        { lane: 'sky', dir: 1, alt: true },
        { lane: 'rail', dir: -1, alt: true },
        { lane: 'road', dir: -1 },
        { lane: 'road', dir: 1 },
        { lane: 'water', dir: 1, alt: true },
      ].map((s) => Object.assign(s, { v: null, readyAt: 0, want: null, y: 0, size: 80 }));

      const ask = () => { if (target) g.say(`أين ${target.the}؟`); };
      const poke = g.idle(9000, () => {
        if (busy || !target) return;
        ask();
        showHint();
        ensureTarget();
      });

      // ----- scene -----
      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c1"></div><div class="cloud c2"></div><div class="cloud c3"></div>');
      const railB = el('div', 'vh-band vh-rail', '<div class="vh-trk"></div>');
      const roadB = el('div', 'vh-band vh-road', '<div class="vh-mid"></div>');
      const waterB = el('div', 'vh-band vh-water', '<div class="vh-sand"></div><div class="vh-wv"></div>');
      const layer = el('div', 'vh-layer');
      const front = el('div', 'vh-front');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">المركبات</span><span class="e"></span>');
      g.root.append(railB, roadB, waterB, layer, front, q);
      const trk = railB.firstChild;
      const qT = q.querySelector('.t'), qE = q.querySelector('.e');

      function layout() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        const rr = g.root.getBoundingClientRect(), qb = q.getBoundingClientRect();
        const ins = App.insets();
        const y0 = Math.max(qb.bottom - rr.top + 8, H * 0.12);
        const y1 = H - ins.bottom - 6;
        const A = Math.max(240, y1 - y0);
        const hs = A * 0.25, hr = A * 0.19, hd = A * 0.34, hw = A - hs - hr - hd;
        const rT = y0 + hs, dT = rT + hr, wT = dT + hd;
        const box = (n, top, h) => { n.style.top = top + 'px'; n.style.height = h + 'px'; };
        box(railB, rT - hr * 0.12, hr * 1.12 + 2);
        box(roadB, dT, hd);
        box(waterB, wT, H - wT);
        // sky
        const ss = Math.min(hs * 0.85, W * 0.28, 150);
        Object.assign(slots[0], { size: ss, y: y0 + hs * 0.5 - ss / 2 });
        // rail
        const rs = Math.min(hr * 0.82, W * 0.22, 130);
        const trackY = rT + hr * 0.8;
        trk.style.top = trackY - rT + hr * 0.12 - rs * 0.04 + 'px';
        trk.style.height = Math.max(10, rs * 0.16) + 'px';
        Object.assign(slots[1], { size: rs, y: trackY - rs * 0.86 });
        // road (two lanes)
        const ds = Math.min(hd * 0.48, W * 0.28, 150);
        Object.assign(slots[2], { size: ds, y: dT + hd * 0.47 - ds * 0.92 });
        Object.assign(slots[3], { size: ds, y: dT + hd * 0.95 - ds * 0.92 });
        // water
        const ws = Math.min(hw * 0.8, W * 0.28, 150);
        const wl = wT + hw * 0.6;
        Object.assign(slots[4], { size: ws, y: wl - ws * 0.86 });
        front.style.top = wl - ws * 0.1 + 'px';
      }

      function onScreen(o) { return o.x > -o.len * 0.2 && o.x + o.len < W + o.len * 0.2; }

      function spawn(slot, kind, mid) {
        if (slot.alt) slot.dir = -slot.dir;
        const dir = slot.dir;
        const s = slot.size * (kind.sz || 1);
        const len = kind.k === 'train' ? s * 3 : s;
        const node = el('div', 'vh-v lane-' + kind.lane);
        node.style.width = len + 'px';
        node.style.height = s + 'px';
        const flip = dir !== (kind.nf || -1);
        const tf = (flip ? 'scaleX(-1) ' : '') + (kind.rot ? `rotate(${kind.rot}deg)` : '');
        const inner = kind.k === 'train' ? '<span>🚂</span><span>🚃</span><span>🚃</span>' : kind.e;
        node.innerHTML = `<div class="vf"${tf ? ` style="transform:${tf}"` : ''}><div class="vb" style="font-size:${(s * 0.86).toFixed(1)}px">${inner}</div></div>`;
        const o = {
          kind, slot, node, s, len, dir,
          x: mid ? rand(W * 0.1, Math.max(W * 0.1, W * 0.75 - len)) : dir > 0 ? -len - 4 : W + 4,
          y: slot.y + (slot.size - s) * 0.92,
          v: ((W + len) / kind.T) * (1 + Math.min(asked, 10) * 0.02),
          boost: 1, boostUntil: 0, leave: false, t: rand(0, 6), sndUntil: 0, puff: rand(0.3, 1),
        };
        slot.v = o;
        live.add(o);
        layer.append(node);
        if (hintOn && kind === target) node.classList.add('hint');
        node.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tapV(o); });
        move(o);
        return o;
      }

      function move(o) {
        let y = o.y, rot = 0;
        if (o.kind.lane === 'sky') y += Math.sin(o.t * 1.6) * o.s * 0.08;
        else if (o.kind.lane === 'water') { y += Math.sin(o.t * 2) * o.s * 0.04; rot = Math.sin(o.t * 1.7) * 4; }
        o.node.style.transform = `translate3d(${o.x.toFixed(1)}px,${y.toFixed(1)}px,0)${rot ? ` rotate(${rot.toFixed(2)}deg)` : ''}`;
      }

      function exit(o) {
        o.node.remove();
        live.delete(o);
        const sl = o.slot;
        if (sl.v === o) sl.v = null;
        sl.readyAt = sl.want ? now + 0.3 : now + rand(0.5, 1.8);
        if (target === o.kind && !busy) { sl.want = o.kind; sl.readyAt = now + 0.4; }
      }

      function ensureTarget() {
        if (!target) return;
        if ([...live].some((o) => o.kind === target && !o.leave)) return;
        if (slots.some((s) => s.want === target)) return;
        const cands = slots.filter((s) => s.lane === target.lane);
        const free = cands.find((s) => !s.v);
        if (free) { free.want = target; free.readyAt = Math.min(free.readyAt, now); return; }
        const sl = pick(cands);
        sl.v.leave = true;
        sl.want = target;
      }

      const maxLive = () => (asked < 3 ? 3 : asked < 8 ? 4 : 5);

      function spawner() {
        const kindsLive = new Set([...live].map((o) => o.kind));
        for (const s of slots) {
          if (!s.want || s.v || now < s.readyAt) continue;
          if (!kindsLive.has(s.want)) { spawn(s, s.want, false); kindsLive.add(s.want); }
          s.want = null;
        }
        if (now < nextSpawn) return;
        nextSpawn = now + rand(1.0, 2.2);
        if (live.size >= maxLive()) return;
        const wanted = new Set(slots.map((s) => s.want).filter(Boolean));
        const free = slots.filter((s) => !s.v && !s.want && now >= s.readyAt);
        if (!free.length) return;
        const s = pick(free);
        const kinds = KINDS.filter((k) => k.lane === s.lane && !kindsLive.has(k) && !wanted.has(k));
        if (kinds.length) spawn(s, pick(kinds), false);
      }

      g.loop((dt) => {
        now += dt;
        for (const o of live) {
          if (o.boostUntil && now > o.boostUntil) { o.boost = 1; o.boostUntil = 0; }
          let sp = o.v * o.boost;
          if (hintOn && o.kind === target) sp *= 0.55;
          if (o.leave) sp *= 4;
          o.x += o.dir * sp * dt;
          o.t += dt;
          move(o);
          if (o.kind.k === 'train' && (o.puff -= dt) <= 0) {
            o.puff = 0.9;
            const cx = o.dir < 0 ? o.x + o.s * 0.3 : o.x + o.len - o.s * 0.3;
            if (cx > 0 && cx < W) FX.floatUp(cx, o.y + o.s * 0.05, ['💨'], 1);
          }
          if ((o.dir > 0 && o.x > W + 20) || (o.dir < 0 && o.x < -o.len - 20)) exit(o);
        }
        spawner();
      });

      // ----- quiz -----
      function showHint() {
        hintOn = true;
        q.classList.add('show-e');
        live.forEach((o) => { if (o.kind === target) o.node.classList.add('hint'); });
      }
      function hideHint() {
        hintOn = false;
        q.classList.remove('show-e');
        live.forEach((o) => o.node.classList.remove('hint'));
      }

      function nextQ() {
        busy = false; wrong = 0;
        hideHint();
        const pool = KINDS.filter((k) => !recent.includes(k));
        const vis = pool.filter((k) => [...live].some((o) => o.kind === k && !o.leave && onScreen(o)));
        target = vis.length && Math.random() < 0.6 ? pick(vis) : pick(pool);
        recent.push(target);
        if (recent.length > 3) recent.shift();
        qT.textContent = `أين ${target.the}؟`;
        qE.textContent = target.e;
        ensureTarget();
        g.timeout(ask, 300);
      }

      function tapV(o) {
        poke();
        const k = o.kind;
        const c = App.center(o.node.getBoundingClientRect());
        if (now >= o.sndUntil) {
          // a real recording when there is one, otherwise the synthesised sound
          const d = App.SFX.play(REAL[k.snd], { vol: 0.9 });
          if (!d) SFX[k.snd]();
          o.sndUntil = now + (d || k.sd);
          if (k.siren) flash(o.node, 'siren', k.sd * 1000);
        }
        flash(o.node, 'bump', 650);
        o.boost = 2.2; o.boostUntil = now + 1.1;
        FX.floatUp(c.x, c.y - o.s * 0.3, k.fx, 2);
        FX.burst(c.x, c.y, { count: 10, speed: 300, g: 400, life: [0.4, 0.8] });
        if (busy || !target) { g.say(k.n); return; }
        if (askT) { g.clear(askT); askT = null; }
        if (k === target) {
          busy = true;
          streak++; asked++;
          hideHint();
          o.node.classList.remove('hint');
          g.timeout(() => Sound.good(), 150);
          FX.burst(c.x, c.y, { count: 30, speed: 560 });
          FX.ring(c.x, c.y, '#ffd23f', o.s * 1.2);
          g.say(`نعم! ${k.n}! ${g.cheer()}`);
          o.boost = 3.2; o.boostUntil = now + 60;
          g.progress(streak, SET);
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: k.e, text: 'أحسنت!', then: () => { g.progress(0, SET); nextQ(); } }), 1900);
          } else {
            g.timeout(nextQ, 2700);
          }
        } else {
          wrong++;
          g.say(`${k.f ? 'هذه' : 'هذا'} ${k.n}`);
          askT = g.timeout(() => { askT = null; ask(); }, 2100);
          if (wrong >= 2) { showHint(); ensureTarget(); }
        }
      }

      // tapping the empty sky, grass or water just sparkles
      g.on(g.root, 'pointerdown', (e) => {
        if (e.target.closest && e.target.closest('.vh-v,.q-bubble')) return;
        FX.ring(e.clientX, e.clientY, '#ffffff', 60);
        for (let i = 0; i < 4; i++) FX.sparkle(e.clientX, e.clientY);
        Sound.blip(App.pick([880, 988, 1175, 1319]), 0.05);
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); if (target) ask(); else g.say('المس أي مركبة!'); });

      g.onResize(() => {
        live.forEach((o) => o.node.remove());
        live.clear();
        slots.forEach((s) => { s.v = null; s.want = null; s.readyAt = 0; });
        layout();
        if (!busy) ensureTarget();
      });

      layout();
      spawn(slots[3], pick(KINDS.filter((k) => k.lane === 'road')), true);
      spawn(slots[0], pick(KINDS.filter((k) => k.lane === 'sky')), true);
      g.progress(0, SET);
      g.timeout(() => g.say('انظر إلى المركبات! المس أي مركبة'), 300);
      g.timeout(nextQ, 5200);
    },
  });
})();
