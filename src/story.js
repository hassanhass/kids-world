/* عالم الصغار — picture books that answer to a touch. A story is a list of pages: a painted scene, one or two sentences
   told aloud (and written below, to read along), and something to do; then the page turns by itself.
   Units of a scene: 0,0 = the ground in the middle, y up is negative; what matters stays within x ±260·sx and 600 high. */
(function () {
  const { el, rand, pick, Sound, Voice, FX, Doll, Girls: G } = App;
  const { TAU, clamp, lerp, css, light, dark, star, heart, flower } = Doll.util, { lg, rr, PAINT: P } = G;

  App.style(`
.st-cap{position:absolute;z-index:6;left:50%;transform:translateX(-50%);bottom:calc(var(--bot) + .4vmin);width:min(94%,1040px);display:flex;align-items:center;justify-content:center;gap:.5em;padding:.34em .7em;border-radius:1.1em;background:rgba(255,253,246,.96);box-shadow:0 .7vmin 0 rgba(90,60,30,.18),0 0 0 .35vmin #f0dcb8 inset;color:#5a3a20;font-weight:700;font-size:clamp(17px,min(3.7vmin,3vw + 6px),36px);line-height:1.45;text-align:center;min-height:2.6em}
.st-cap .t{flex:1}
.st-go{position:relative;flex:none;width:2em;height:2em;border-radius:50%;background:linear-gradient(180deg,#ffb85c,#f08a24);box-shadow:0 .5vmin 0 #b9600f;display:grid;place-items:center;touch-action:manipulation}
.st-go::after{content:"";position:absolute;inset:-10px} /* a bigger place to touch */
.st-go svg{width:58%;height:58%}
[dir=rtl] .st-go svg{transform:scaleX(-1)}
.st-go:active{transform:scale(.92)}
.st-title{position:absolute;z-index:6;left:50%;top:calc(var(--top) + 1vmin);transform:translateX(-50%);width:min(92%,900px);text-align:center;font-weight:800;font-size:clamp(28px,min(8vmin,8.6vw),84px);line-height:1.25;color:#fff;-webkit-text-stroke:.16em #7a3d12;paint-order:stroke fill;text-shadow:0 .8vmin 0 rgba(90,45,10,.35);pointer-events:none;animation:st-in .6s cubic-bezier(.34,1.5,.64,1) both}
.st-play{position:absolute;z-index:7;left:50%;bottom:calc(var(--bot) + 2vmin);transform:translateX(-50%);padding:.1em .9em;border-radius:999px;font-weight:800;font-size:clamp(24px,min(6vmin,6.2vw),56px);white-space:nowrap;color:#fff;background:linear-gradient(180deg,#6cd884,#27a652);box-shadow:0 1vmin 0 #17793a,0 2vmin 3.4vmin rgba(10,70,30,.3);animation:st-pulse 1.1s ease-in-out infinite}
.st-cover .st-cap,.st-turn .st-cap{visibility:hidden}
.st-title[hidden],.st-play[hidden]{display:none}
@keyframes st-in{from{transform:translateX(-50%) scale(.5);opacity:0}}
@keyframes st-pulse{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.07)}}
`);
  const ARROW = '<svg viewBox="0 0 24 24"><path d="M5 12h13M12 5l7 7-7 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // ---------- the animals of the stories: soft toys (G.plush) that can act ----------
  const SKIN = {
    bear: { k: 'bear', a: '#cf9358', b: '#fbe6c6', l: '#7c4c22', ear: 'round', col: '#4f8df0' },
    wolf: { k: 'fox', a: '#98a5bd', b: '#f1f4fa', l: '#525d78', ear: 'tri', col: '#7a63e8' },
    hare: { k: 'bunny', a: '#ead2b4', b: '#fffaf2', l: '#a17a50', ear: 'long', col: '#ff8f3c' },
    lion: { k: 'lion', a: '#ffc65f', b: '#fff1cf', l: '#a4651a', ear: 'round', col: '#ff8f3c' },
    mouse: { k: 'cat', a: '#cdc7da', b: '#fffafc', l: '#79718f', ear: 'big', col: '#ff6fa5' },
  };
  const mane = (c, t) => { c.save(); for (const [r, n, a, b] of [[152, 15, '#d9731f', '#b3560f'], [128, 13, '#f08f34', '#c96a18']]) { c.beginPath(); for (let i = 0; i <= n * 8; i++) { const q = (i / (n * 8)) * TAU, k = r * (1 + 0.075 * Math.cos(q * n + Math.sin(t * 1.3) * 0.25)); c.lineTo(Math.cos(q) * k, Math.sin(q) * k * 0.95 + 4); } c.closePath(); c.fillStyle = a; c.fill(); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = b; c.stroke(); } c.restore(); };
  class Toy {
    // f = size (1 → 438 units high), voice = App.Voice's tune
    constructor(skin, f, o = {}) { Object.assign(this, { o: { ...SKIN[skin], ...(o.skin || {}) }, f, voice: 1, wear: {}, i: rand(0, 6), x: 0, y: 0, tilt: 0, lx: 0, ly: 0, mouth: 0, happy: 0, aL: 0.45, aR: 0.45, lL: 0, lR: 0, sit: 0, hop: 0, v: 0, sq: 0, kind: '', sec: 0, flip: 1, rot: 0, hide: 0, ...o }); if (skin === 'lion') this.wear = { neck: mane, ...this.wear }; }
    act(kind, sec = 1.5) { this.kind = kind; this.sec = sec; if (kind === 'cheer' || kind === 'jump') this.v = 560; return this; }
    step(dt, t, st) {
      if (this.sec > 0 && (this.sec -= dt) <= 0) this.kind = this.rest || '';
      const k = this.kind || this.rest || '', go = !!this.move; let aL = 0.45, aR = 0.45, m = 0, lx = this.lookX || 0, ly = this.lookY || 0, tilt = 0; this.eyes = ''; this.happy = 0; this.sad = k === 'sad' ? 1 : 0;
      if (k === 'wave') { aR = 2.35 + Math.sin(t * 11) * 0.3; m = 0.4; } else if (k === 'cheer') { aL = aR = 2.5; m = 0.8; this.happy = 1; if (this.hop <= 0 && this.v <= 0) this.v = 430; } else if (k === 'sad') { ly = 1; tilt = 0.12; aL = aR = 0.2; } else if (k === 'sleep') { this.eyes = 'shut'; tilt = 0.14 + Math.sin(t * 1.5) * 0.04; aL = aR = 0.25; m = 0.12 + 0.12 * Math.sin(t * 1.5); }
      else if (k === 'wow') { aL = aR = 1.5; m = 0.9; } else if (k === 'eat') { aL = aR = 1.05; m = Math.abs(Math.sin(t * 9)) * 0.6; this.happy = 1; } else if (k === 'laugh') { aL = aR = 0.9; m = 0.7; this.happy = 1; tilt = Math.sin(t * 13) * 0.05; } else if (k === 'hold') { aL = aR = 1.0; } else if (k === 'hug') { aL = aR = 1.5 + Math.sin(t * 3) * 0.1; this.happy = 1; }
      if (go) { const q = Math.sin(t * 10); aL = 0.6 + q * 0.4; aR = 0.6 - q * 0.4; this.lL = Math.max(0, q) * 0.45; this.lR = Math.max(0, -q) * 0.45; } else { this.lL *= 0.8; this.lR *= 0.8; }
      if (st.speaker === this && Voice.busy()) m = 0.35 + 0.35 * Math.sin(t * 19);
      const e = (n, w, s) => { this[n] += (w - this[n]) * Math.min(1, dt * s); }; e('aL', aL, 10); e('aR', aR, 10); e('mouth', m, 16); e('lx', lx, 6); e('ly', ly, 6); e('tilt', tilt, 6);
      this.v -= 2300 * dt; this.hop += this.v * dt; if (this.hop < 0) { if (this.v < -260) this.sq = 1; this.hop = 0; this.v = 0; } this.sq *= 1 - Math.min(1, dt * 9);
    }
    draw(c, t) { if (this.hide) return; const f = this.f; c.save(); c.translate(this.x, this.y); if (!this.noShade) { c.fillStyle = 'rgba(40,30,60,.16)'; c.beginPath(); c.ellipse(0, 2, 92 * f, 15 * f, 0, 0, TAU); c.fill(); } c.translate(0, -this.hop); c.rotate(this.rot); c.scale(f * this.flip * (1 + this.sq * 0.08), f * (1 - this.sq * 0.08)); c.translate(0, -338 + this.sit * 34); G.plush(c, this, t); c.restore(); }
  }
  // a tortoise seen from the side, walking to the right; about 300 wide, the feet stand on y = 0
  class Tortoise {
    constructor(f, o = {}) { Object.assign(this, { f, x: 0, y: 0, walk: 0, voice: 0.94, kind: '', sec: 0, hop: 0, v: 0, blink: 1, nod: 0, col: '#ff8f6b', ...o }); }
    act(kind, sec = 1.5) { this.kind = kind; this.sec = sec; if (kind === 'cheer') this.v = 330; return this; }
    step(dt, t, st) { if (this.sec > 0 && (this.sec -= dt) <= 0) this.kind = ''; if (this.move) this.walk += dt * 5.4; this.v -= 1700 * dt; this.hop = Math.max(0, this.hop + this.v * dt); if (!this.hop) { this.v = this.kind === 'cheer' ? 270 : 0; } this.talk = st.speaker === this && Voice.busy() ? 0.5 + 0.5 * Math.sin(t * 17) : this.kind === 'cheer' ? 0.7 : 0; this.nod += ((this.move ? Math.sin(this.walk * 2) * 5 : this.kind === 'cheer' ? -14 : Math.sin(t * 1.7) * 2) - this.nod) * Math.min(1, dt * 9); }
    draw(c, t) {
      const L = '#3d6b3a', skin = lg(c, 0, -130, 0, 0, '#a9dc7c', '#79b956'), w = this.walk, bd = (f, lw = 5, l = L) => { c.fillStyle = f; c.fill(); c.lineWidth = lw; c.strokeStyle = l; c.lineJoin = 'round'; c.stroke(); };
      c.save(); c.translate(this.x, this.y); c.fillStyle = 'rgba(40,30,60,.16)'; c.beginPath(); c.ellipse(10 * this.f, 2, 140 * this.f, 15 * this.f, 0, 0, TAU); c.fill(); c.scale(this.f, this.f); c.translate(0, -this.hop);
      const leg = (x, p) => { const a = Math.sin(w + p) * 0.34; c.save(); c.translate(x, -46); c.rotate(a); rr(c, -19, -12, 38, 58 - Math.max(0, Math.cos(w + p)) * 9, 16); bd(skin); c.restore(); };
      leg(-74, 0); leg(62, Math.PI); // the far legs
      c.beginPath(); c.moveTo(-112, -44); c.quadraticCurveTo(-150, -46, -156, -24); c.quadraticCurveTo(-130, -26, -104, -30); c.closePath(); bd(skin); // tail
      // neck and head
      c.save(); c.translate(0, this.nod); c.beginPath(); c.moveTo(84, -44); c.bezierCurveTo(118, -48, 118, -96, 128, -120); c.lineTo(172, -108); c.bezierCurveTo(168, -60, 150, -20, 92, -20); c.closePath(); bd(skin);
      c.beginPath(); c.ellipse(158, -140, 52, 46, 0.08, 0, TAU); bd(skin); c.fillStyle = 'rgba(255,120,110,.45)'; c.beginPath(); c.ellipse(160, -122, 13, 8, 0, 0, TAU); c.fill();
      const sl = this.kind === 'sleep' || Math.sin(t * 0.9 + 2) > 0.993; if (sl) { c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#2b3a22'; c.beginPath(); c.arc(168, -150, 9, 0.2, 2.9); c.stroke(); } else if (this.kind === 'cheer') { c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#2b3a22'; c.beginPath(); c.arc(168, -146, 10, 3.4, 6); c.stroke(); } else { c.fillStyle = '#fff'; c.beginPath(); c.arc(168, -151, 15, 0, TAU); bd('#fff', 4); c.fillStyle = '#2b2a2a'; c.beginPath(); c.arc(172, -150, 8.5, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(169, -154, 3, 0, TAU); c.fill(); }
      c.strokeStyle = '#2b3a22'; c.lineWidth = 5; c.lineCap = 'round'; if (this.talk > 0.25) { c.beginPath(); c.ellipse(186, -124, 9, 4 + this.talk * 8, 0.2, 0, TAU); c.fillStyle = '#a02848'; c.fill(); c.stroke(); } else { c.beginPath(); c.arc(180, -134, 18, 0.35, 1.7); c.stroke(); } if (this.hat) this.hat(c, t); c.restore();
      // the shell
      c.beginPath(); c.moveTo(-126, -44); c.bezierCurveTo(-120, -176, 98, -180, 108, -44); c.quadraticCurveTo(-8, -24, -126, -44); c.closePath(); bd(lg(c, 0, -150, 0, -40, '#ffb46b', '#e07b34'), 6, '#8a4212'); c.save(); c.clip(); c.strokeStyle = '#a9561c'; c.lineWidth = 6; for (const [x, y, r] of [[-8, -104, 34], [-74, -84, 28], [58, -84, 28]]) { c.beginPath(); for (let i = 0; i < 6; i++) { const q = (i * TAU) / 6 + 0.52; c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.86); } c.closePath(); c.fillStyle = '#ffd08f'; c.fill(); c.stroke(); } c.restore();
      rr(c, -134, -56, 250, 24, 12); bd('#ffdca6', 5, '#8a4212');
      leg(-50, Math.PI); leg(88, 0); c.restore();
    }
  }

  // ---------- scenery ----------
  const tree = (c, x, y, s, a = '#4fb565', b = '#3a9a53') => { c.fillStyle = lg(c, x - s * 0.1, 0, x + s * 0.1, 0, '#8a5c38', '#a97548', '#7a4f2e'); c.beginPath(); c.moveTo(x - s * 0.09, y); c.quadraticCurveTo(x - s * 0.05, y - s * 0.3, x - s * 0.07, y - s * 0.6); c.lineTo(x + s * 0.07, y - s * 0.6); c.quadraticCurveTo(x + s * 0.05, y - s * 0.3, x + s * 0.1, y); c.fill(); P.cloud(c, x, y - s * 0.78, s * 0.27, b); P.cloud(c, x - s * 0.03, y - s * 0.84, s * 0.22, a); };
  const flowers = (c, S, n, y0, y1, seed = 0) => { for (let i = 0; i < n; i++) { const x = P.rnd(i + seed) * S.W, y = lerp(y0, y1, P.rnd(i + seed + 40)), s = S.min * 0.009 * (1 + P.rnd(i + seed + 80) * 0.8); flower(c, x, y, s, ['#fff', '#ff9ccb', '#ffd23f', '#b79cff'][i % 4], '#ffb02e'); } };
  function forest(c, S, o = {}) {
    const { W, H } = S, y = S.gy, m = S.min; P.sky(c, W, H, ...(o.sky || ['#9adfff', '#dff6ff', '#fdf6d8'])); for (const [x, h, r] of [[0.16, 0.18, 0.05], [0.72, 0.12, 0.06], [0.46, 0.26, 0.035]]) P.cloud(c, W * x, H * h, m * r, 'rgba(255,255,255,.9)');
    P.hill(c, W, H, (y - m * 0.3) / H, 0.05, o.far || '#bfe6b0'); for (let i = 0; i < 11; i++) tree(c, W * (i + 0.5 + (P.rnd(i + 3) - 0.5) * 0.5) / 11, y - m * (0.15 + P.rnd(i) * 0.05), m * (0.2 + P.rnd(i + 20) * 0.1), '#8fd08c', '#7cc27e');
    P.hill(c, W, H, (y - m * 0.13) / H, -0.03, '#97d98c'); if (!o.open) for (const [x, s] of [[0.015, 0.62], [0.99, 0.68], [0.12, 0.42], [0.9, 0.4]]) tree(c, W * x, y - m * 0.03 * (s < 0.5 ? 2.4 : 1), m * s, '#5cbf6c', '#43a55a');
    c.fillStyle = lg(c, 0, y - m * 0.06, 0, H, '#83cf75', '#55ad5c'); c.fillRect(0, y - m * 0.05, W, H); if (o.path !== false) { c.fillStyle = '#f0d9a6'; c.beginPath(); c.moveTo(0, y - m * 0.012); c.quadraticCurveTo(W * 0.5, y - m * 0.035, W, y - m * 0.012); c.lineTo(W, y + m * 0.05); c.quadraticCurveTo(W * 0.5, y + m * 0.03, 0, y + m * 0.05); c.closePath(); c.fill(); } flowers(c, S, 26, y + m * 0.07, H, 5);
  }
  function room(c, S, o = {}) {
    const { W, H } = S, y = S.gy - 46 * S.k, m = S.min; G.SCENE.wall(c, S, o.a || '#ffe9c9', o.b || '#ffd8a4', 'rgba(255,255,255,.2)'); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(0, y - m * 0.03, W, m * 0.03); G.SCENE.floor(c, S, y, o.c || '#d9a066', o.d || '#b57a42');
    c.strokeStyle = 'rgba(100,55,20,.22)'; c.lineWidth = 2; for (let i = -12; i <= 12; i++) { c.beginPath(); c.moveTo(W / 2 + i * W * 0.06, y); c.lineTo(W / 2 + i * W * 0.15, H); c.stroke(); }
    if (o.window !== false) { const w = Math.min(m * 0.3, 190 * S.k), x = Math.max(w * 0.58, o.wx == null ? W * 0.14 : W * o.wx), t = Math.max(S.top + m * 0.03, y - 520 * S.k); rr(c, x - w / 2, t, w, w * 1.05, w * 0.12); c.save(); c.clip(); c.translate(x - w / 2, t); P.sky(c, w, w * 1.05, '#8fd8ff', '#e2f7ff'); P.hill(c, w, w * 1.05, 0.7, 0.05, '#8fd685'); P.cloud(c, w * 0.7, w * 0.3, w * 0.09, '#fff'); tree(c, w * 0.25, w * 0.92, w * 0.62); c.restore(); rr(c, x - w / 2, t, w, w * 1.05, w * 0.12); c.lineWidth = w * 0.08; c.strokeStyle = '#a8703d'; c.stroke(); c.lineWidth = w * 0.045; c.beginPath(); c.moveTo(x, t); c.lineTo(x, t + w * 1.05); c.moveTo(x - w / 2, t + w * 0.52); c.lineTo(x + w / 2, t + w * 0.52); c.stroke(); }
  }
  // a bed seen from its foot: first the head end, then who lies in it, then the blanket up to the chin
  const bed = {
    back(c, x, w, h, col) { rr(c, x - w / 2, -h, w, h, w * 0.13); c.fillStyle = lg(c, 0, -h, 0, 0, css(light(col, 0.2)), col); c.fill(); c.lineWidth = 6; c.strokeStyle = css(dark(col, 0.4)); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.arc(x + s * w * 0.44, -h, w * 0.055, 0, TAU); c.fill(); c.stroke(); } rr(c, x - w * 0.36, -h * 0.86, w * 0.72, h * 0.34, w * 0.1); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#d6cbe6'; c.stroke(); },
    front(c, x, w, h, col, t = 0) { const y = -h * 0.56, b = Math.sin(t * 1.5) * h * 0.012; c.beginPath(); c.moveTo(x - w * 0.47, y + h * 0.06); c.quadraticCurveTo(x, y - h * 0.08 + b, x + w * 0.47, y + h * 0.06); c.lineTo(x + w * 0.49, -8); c.lineTo(x - w * 0.49, -8); c.closePath(); c.fillStyle = lg(c, 0, y, 0, 0, css(light(col, 0.25)), col); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = -3; i <= 3; i++) for (let j = 0; j < 4; j++) { heart(c, x + (i + (j % 2) * 0.5) * w * 0.17, y + h * 0.2 + j * h * 0.13, w * 0.028); c.fill(); } c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x - w * 0.5, y); c.lineTo(x + w * 0.5, y); c.lineTo(x + w * 0.5, y + h * 0.13); c.quadraticCurveTo(x, y + h * 0.02 + b, x - w * 0.5, y + h * 0.13); c.fill(); c.restore(); c.lineWidth = 5; c.strokeStyle = css(dark(col, 0.35)); c.stroke(); rr(c, x - w * 0.52, -h * 0.09, w * 1.04, h * 0.09, h * 0.03); c.fillStyle = '#b9824c'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#7a4c24'; c.stroke(); },
  };
  const zzz = (c, x, y, t, k = 1) => { c.textAlign = 'center'; for (let i = 0; i < 3; i++) { const q = (t * 0.45 + i / 3) % 1; c.globalAlpha = Math.sin(q * Math.PI); c.fillStyle = '#6d7fd8'; c.font = `800 ${(22 + q * 26) * k}px "Baloo Bhaijaan 2",sans-serif`; c.fillText('z', x + (q * 46 + Math.sin(q * 7) * 8) * k, y - q * 96 * k); } c.globalAlpha = 1; };

  // ---------- the book ----------
  function make(def) {
    App.register({
      id: def.id, name: def.name, emoji: def.emoji, colors: def.colors, bg: def.bg, cat: 'stories', rank: def.rank,
      start(g) {
        const cap = el('div', 'st-cap', `<span class="t"></span><button class="st-go">${ARROW}</button>`), text = cap.firstChild, fwd = cap.lastChild, title = el('div', 'st-title'), play = el('button', 'st-play', 'افتح الكتاب! 📖');
        fwd.setAttribute('aria-label', 'التالي'); title.textContent = def.title; g.root.append(cap, title, play);
        let n = 0, page = null, t = 0, hot = [], left = 0, phase = 'cover', hint = 0, wait = 0, asked = 0, turn = 0;
        const st = { g, A: {}, v: {}, puffs: new G.Puffs(260), speaker: null, get t() { return S.t; }, get age() { return t; }, X: (x) => x * S.sx, px: (x, y) => [S.W / 2 + x * S.k, S.gy + y * S.k] };
        // somebody says something: a character with its own voice, or (null) the narrator
        st.tell = (who, s) => { st.speaker = who; g.say(s, who && who.voice && who.voice !== 1 ? { tune: who.voice } : undefined); };
        // another line after the one that is being told
        st.then = (fn, min = 500, max = 7000) => { const my = turn; g.quiet(() => { if (my === turn) fn(); }, min, max); };
        // later on this page (forgotten when the page is turned before)
        st.after = (fn, ms) => { const my = turn; g.timeout(() => { if (my === turn) fn(); }, ms); };
        st.walk = (a, x, sec, then) => { a.move = { a: a.x, b: x, t: 0, sec, then }; };
        st.sparks = (x, y, m = 14) => { const [a, b] = st.px(x, y); G.sparks(st.puffs, a, b, m, S.k * 1.3, 240); };
        const S = G.stage(g, {
          layout(S) {
            const cover = g.root.classList.contains('st-cover'), low = Math.max(cap.offsetHeight || 0, S.min * 0.11) + S.bot + S.min * 0.02, room = S.H - low - S.top; // what stands in front (y up to 66) stays above the text
            S.k = Math.min(room / 676, S.W / 560); S.gy = S.H - low - 66 * S.k - Math.max(0, (room - 676 * S.k) * 0.2); S.sx = clamp(S.W / S.k / 590, 1, 1.5); if (cover) { S.k *= 0.92; S.gy = S.H - S.bot - Math.max(S.min * 0.16, 84); }
          },
          back(c, S) { if (page) (page.back || def.back)(c, S, st); },
          down(p) {
            const x = (p.x - S.W / 2) / S.k, y = (p.y - S.gy) / S.k;
            if (phase === 'cover') { open(); return; }
            if (phase === 'turn' || t < 0.5) return;
            let b = null, bd = 1e9; for (const h of hot) { if (h.hits >= h.times || (h.if && !h.if())) continue; const d = Math.hypot(x - h.x, y - h.y) - Math.max(h.r * 1.2, 46 / S.k); if (d < 0 && d < bd) { bd = d; b = h; } }
            if (b && (phase === 'tell' || phase === 'act')) touch(b);
            else { Sound.blip(rand(500, 760), 0.07); for (let i = 0; i < 5; i++) st.puffs.add({ kind: 'twinkle', x: p.x, y: p.y, vx: rand(-80, 80), vy: rand(-90, 20), r: 13 * S.k, col: '#fff6b0', al: 1, life: 0.6 }); if (page.tap) page.tap(st, x, y); }
          },
          tick(dt) {
            t += dt; for (const k in st.A) { const a = st.A[k]; if (a.move) { const m = a.move; m.t += dt / m.sec; const e = clamp(m.t, 0, 1); a.x = lerp(m.a, m.b, m.how ? m.how(e) : e); if (m.t >= 1) { a.move = null; if (m.then) m.then(); } } a.step(dt, S.t, st); }
            if (page && page.tick) page.tick(dt, st);
            if (phase === 'act') { wait += dt; if (wait > 4.2 && !hint) hint = 1; if (wait > 5 && performance.now() - asked > 9500) { asked = performance.now(); if (page.ask) { st.speaker = null; g.say(page.ask); } } }
            st.puffs.step(dt);
          },
          draw(c) {
            if (!page) return; c.save(); c.translate(S.W / 2, S.gy); c.scale(S.k, S.k); page.draw(c, st, S.t);
            if (phase === 'act') for (const h of hot) if (h.hits < h.times && (!h.if || h.if())) { const q = (S.t * 0.8 + h.x * 0.003) % 1; for (const a of [q, (q + 0.5) % 1]) { c.globalAlpha = (1 - a) * 0.8; c.lineWidth = 9 * (1 - a) + 2; c.strokeStyle = '#fff'; c.beginPath(); c.arc(h.x, h.y, h.r * (0.55 + a * 0.6), 0, TAU); c.stroke(); c.lineWidth *= 0.5; c.strokeStyle = '#ffb02e'; c.stroke(); } c.globalAlpha = 1; }
            if (phase === 'act' && hint) { const h = hot.find((x) => x.hits < x.times && (!x.if || x.if())); if (h) G.hand(c, S.t, 92, h.x, h.y); }
            c.restore(); st.puffs.draw(c);
          },
        });
        st.S = S;
        st.hot = () => (phase === 'tell' || phase === 'act' ? hot.filter((h) => h.hits < h.times && (!h.if || h.if())).map((h) => st.px(h.x, h.y)) : []); // (where to touch now: also for the tests)
        st.go = (i) => go(i); App.Story.now = st;
        const poseAll = () => { for (const k in st.A) { const a = st.A[k]; a.move = null; if (a.act) a.act('', 0); } };
        function enter(i) {
          turn++; n = i; page = def.pages[i]; t = 0; wait = 0; hint = 0; st.v = {}; st.speaker = null; st.puffs.a.length = 0; poseAll(); g.root.classList.remove('st-turn', 'st-cover'); title.hidden = play.hidden = true; text.textContent = page.say; phase = 'tell'; S.size(); if (page.set) page.set(st);
          for (const k in st.A) if (st.A[k].settle) st.A[k].settle();
          hot = (page.hot ? page.hot(st) : []).map((h) => ({ times: 1, hits: 0, r: 80, ...h })); left = page.need || hot.reduce((s, h) => s + h.times, 0); g.progress(i, def.pages.length);
        }
        function tell() { const my = turn; if (page.who) st.tell(page.who(st), page.say); else st.tell(null, page.say); asked = performance.now(); g.quiet(() => { if (my !== turn || phase !== 'tell') return; wait = 0; if (hot.length) phase = 'act'; else ready(); }, 1500, 14000); }
        function touch(h) {
          h.hits++; left--; wait = 0; hint = 0; asked = performance.now(); if (phase === 'tell') phase = 'act'; st.sparks(h.x, h.y, 9); if (!h.quiet) Sound.pop(); st.speaker = null; h.on(st, h, h.hits);
          if (left <= 0) { phase = 'done'; const my = turn; g.quiet(() => { if (my === turn) ready(); }, page.wait || 1100, 9000); }
        }
        // what there was to do is done: the last words of the page, then the next one
        function ready() { phase = 'done'; const my = turn; if (page.end) page.end(st); g.quiet(() => { if (my === turn) (n + 1 < def.pages.length ? go(n + 1) : fine()); }, page.end ? page.rest || 1500 : 500, 12000); }
        function go(i) { if (phase === 'turn') return; phase = 'turn'; turn++; Voice.stop(); g.root.classList.add('st-turn'); G.slide(g, S, () => enter(i), tell, App.lang === 'en' ? -1 : 1); }
        // the last page becomes a picture for the album
        function fine() {
          phase = 'turn'; turn++; g.progress(def.pages.length, def.pages.length); const w = Math.min(S.W, 600 * S.k * S.sx), h = Math.min(S.gy + 40 * S.k, 560 * S.k), rect = { x: (S.W - w) / 2, y: Math.max(0, S.gy + 34 * S.k - h), w, h };
          G.photo(g, S, { rect, text: 'تمّت الحكاية!', say: 'تمّت الحكاية! هل أعجبتك؟', then: cover });
        }
        function cover() { turn++; phase = 'cover'; st.v = {}; def.cast(st); page = { ...def.pages[0], ...(def.cover || {}) }; g.root.classList.add('st-cover'); title.hidden = play.hidden = false; S.size(); if (page.set) page.set(st); for (const k in st.A) if (st.A[k].settle) st.A[k].settle(); g.progress(0, 0); }
        function open() { if (phase !== 'cover') return; Sound.tap(); phase = 'turn'; turn++; Voice.stop(); G.slide(g, S, () => enter(0), tell, App.lang === 'en' ? -1 : 1); }
        play.addEventListener('click', open); text.addEventListener('click', () => { if (phase === 'tell' || phase === 'act') { Sound.tap(); st.speaker = null; g.say(page.say); } });
        fwd.addEventListener('click', () => { if (phase === 'turn' || phase === 'cover') return; Sound.tap(); if (n + 1 < def.pages.length) go(n + 1); else if (phase !== 'done') { phase = 'done'; fine(); } });
        g.idle(12000, () => { if (phase === 'cover' && !Voice.busy()) g.say('المس الكتاب لنبدأ الحكاية!'); });
        cover(); S.run(); g.timeout(() => { if (phase === 'cover') g.say(`حكاية ${def.title}! المس الكتاب لنبدأ!`); }, 450);
      },
    });
  }

  // a doll in a story: stands on the ground at x, f = size, walks with swinging legs
  function person(o, wear, f = 0.74, more = {}) {
    const d = new Doll(o); Object.assign(d.wear, wear); d.s = 1; d.f = f; let x = 0, y = 0; if (more.hairLen && d.hair) d.hair.locks.forEach((k) => { if (!k.front) k.len = more.hairLen; }); d.voice = more.voice || 1;
    const P0 = { aL: 0.32, bL: 0.12, aR: 0.32, bR: 0.12, hL: 0.03, kL: 0, hR: 0.03, kR: 0 };
    const at = () => { d_x = x / f; d_y = y / f - 410; };
    let d_x = 0, d_y = -410;
    const A = {
      d, f, get x() { return x; }, set x(v) { x = v; }, get y() { return y; }, set y(v) { y = v; }, voice: d.voice, hide: 0, ...more,
      settle() { at(); d.x = d_x; d.y = d_y; d.lastX = null; if (d.hair) d.hair.ready = false; },
      act(kind, sec = 1.5) { if (!kind) { d.setPose('rest'); d.mood('smile'); d.look(); return A; } const m = { wave: ['wave', 'happy'], cheer: ['cheer', 'laugh'], sad: ['rest', 'sad'], sleep: ['rest', 'sleep'], wow: ['hands', 'wow'], show: ['show', 'happy'], open: ['open', 'happy'], love: ['hands', 'love'], eat: ['hands', 'chew'], shy: ['sweep', 'sad'] }[kind] || ['rest', 'smile']; d.setPose(m[0], sec); d.mood(m[1], sec); if (kind === 'cheer') d.jump(420); return A; },
      step(dt, t) { if (A.move) { const q = Math.sin(t * 9) * 0.34; d.setPose({ ...P0, aL: 0.32 + q * 0.5, aR: 0.32 - q * 0.5, ...(A.arms || {}), hL: q, kL: -Math.max(0, q) * 0.7, hR: -q, kR: -Math.max(0, -q) * 0.7 }, 0.12, 20); } at(); d.x = d_x; d.y = d_y; d.update(dt); },
      cut: 0, // nothing is drawn below this height (legs in a bed or behind a chair)
      draw(c, _, o = {}) { if (A.hide) return; c.save(); if (A.cut) { c.beginPath(); c.rect(-3000, -3000, 6000, 3000 + A.cut); c.clip(); } c.scale(f, f); d.draw(c, { ...A.paint, ...o }); c.restore(); },
    };
    return A;
  }

  App.Story = { make, Toy, Tortoise, SKIN, person, forest, room, tree, flowers, bed, zzz };
})();
