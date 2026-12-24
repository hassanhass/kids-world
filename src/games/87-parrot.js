/* 87 — الببغاء: listens to the child and says it again in a funny voice (src/mic.js). What it hears is forgotten at once.
   Without a microphone the child touches pictures, and the parrot says their names. */
(() => {
  const { el, pick, rand, Sound, Voice, FX, Mic, Girls: G } = App;
  const { TAU, clamp, lerp } = App.Doll.util, { lg, PAINT: P, Puffs } = G;

  App.style(`
.g-parrot .q-bubble{z-index:6}
.g-parrot .pr-say{font-size:1.15em;line-height:1}
.g-parrot .pr-row{position:absolute;z-index:5;left:0;right:0;display:flex;justify-content:center;gap:var(--pg,14px)}
.g-parrot .pr-row[hidden]{display:none}
.g-parrot .pr-b{width:var(--pb,84px);height:var(--pb,84px);border-radius:50%;background:radial-gradient(circle at 36% 30%,#fff 0,#e6fbd9 78%);box-shadow:0 .8vmin 0 #5c9a4c,0 1.6vmin 2.4vmin rgba(20,70,40,.25);display:grid;place-items:center;font-size:calc(var(--pb,84px)*.58);line-height:1;transition:transform .15s,box-shadow .2s}
.g-parrot .pr-b.on{background:radial-gradient(circle at 36% 30%,#fff 0,#ffe27a 80%);box-shadow:0 .8vmin 0 #d39a1c,0 0 0 .7vmin #fff,0 1.6vmin 2.4vmin rgba(20,70,40,.25);transform:scale(1.08)}
.g-parrot .pr-b:active{transform:scale(.94)}
.g-parrot .pr-c{border-radius:26%}
`);

  const VOICES = [
    { k: 'mouse', e: '🐭', n: 'صوت الفأر', rate: 1.6 },
    { k: 'bear', e: '🐻', n: 'صوت الدب', rate: 0.68 },
    { k: 'robot', e: '🤖', n: 'صوت الروبوت', rate: 0.94 },
    { k: 'cave', e: '🦇', n: 'صوت الكهف', rate: 1.14 },
  ];
  // things to say: the picture in the bubble, and the sentence
  const ASK = [['👋', 'قل: مرحباً!'], ['🦆', 'قل: بطة!'], ['🍌', 'قل: موزة!'], ['🐱', 'قل: مياو!'], ['🚗', 'قل: سيارة!'], ['🐘', 'قل: فيل كبير!'], ['🎵', 'غنّ لي أغنية!'], ['😂', 'اضحك بصوت عالٍ!'], ['🔢', 'قل: واحد، اثنان، ثلاثة!'], ['🦁', 'اصنع صوت الأسد!'], ['❤️', 'قل: أحبك!'], ['❓', 'ما اسمك؟']];
  const CARDS = [['🦆', 'بطة'], ['🍌', 'موزة'], ['🍎', 'تفاحة'], ['🚗', 'سيارة'], ['⚽', 'كرة'], ['🌙', 'قمر']];

  // ---------- the parrot; units: the head's centre is 0,-95, the feet stand at y = 175 ----------
  function feather(c, x, y, len, w, a, col, line) {
    c.save(); c.translate(x, y); c.rotate(a);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-w, len * 0.35, -w * 0.9, len * 0.9, 0, len); c.bezierCurveTo(w * 0.9, len * 0.9, w, len * 0.35, 0, 0);
    c.fillStyle = col; c.fill(); c.lineWidth = 4.5; c.strokeStyle = line; c.stroke();
    c.beginPath(); c.moveTo(0, len * 0.2); c.lineTo(0, len * 0.8); c.lineWidth = 2.5; c.globalAlpha *= 0.4; c.stroke();
    c.restore();
  }
  const RED = '#ff5b62', LINE = '#a92436';
  function wing(c, s, a, k) { // s: side, a: how far it is lifted (0…1)
    c.save(); c.translate(s * 80, -4); c.scale(s, 1); c.rotate(-a * 2.35 + 0.1 + k);
    c.lineJoin = 'round';
    for (const [dx, len, col, l] of [[34, 150, '#2f8ff0', '#1c5fae'], [18, 158, '#2f8ff0', '#1c5fae'], [2, 152, '#2f8ff0', '#1c5fae'], [26, 112, '#ffd23f', '#c98a10'], [6, 116, '#ffd23f', '#c98a10']]) feather(c, dx - 16, 0, len, 17, -(dx - 18) * 0.007, col, l);
    c.beginPath(); c.moveTo(-34, -6); c.bezierCurveTo(-40, 40, -20, 84, 6, 84); c.bezierCurveTo(34, 82, 40, 34, 26, -10); c.bezierCurveTo(12, -34, -22, -32, -34, -6); c.closePath();
    c.fillStyle = lg(c, -34, -20, 30, 80, '#ff7b78', '#ee3f4d'); c.fill(); c.lineWidth = 5; c.strokeStyle = LINE; c.stroke();
    c.restore();
  }
  function parrot(c, q, t) {
    const blink = q.shut || Math.sin(t * 0.83) > 0.988 || Math.sin(t * 0.83 + 0.12) > 0.992;
    c.save();
    c.translate(0, 175); c.scale(1 + q.sq * 0.06, 1 - q.sq * 0.06); c.translate(0, -175);
    // body
    c.beginPath(); c.moveTo(-62, -40); c.bezierCurveTo(-118, 20, -104, 176, 0, 182); c.bezierCurveTo(104, 176, 118, 20, 62, -40); c.closePath();
    c.fillStyle = lg(c, -90, -40, 80, 180, '#ff7a76', RED, '#e23c4a'); c.fill(); c.lineWidth = 5.5; c.strokeStyle = LINE; c.stroke();
    c.beginPath(); c.moveTo(-40, 10); c.bezierCurveTo(-76, 50, -66, 158, 0, 164); c.bezierCurveTo(66, 158, 76, 50, 40, 10); c.closePath(); c.fillStyle = lg(c, 0, 0, 0, 164, '#ffd9a8', '#ffb877'); c.fill();
    c.strokeStyle = 'rgba(200,110,50,.4)'; c.lineWidth = 3.5; c.lineCap = 'round';
    for (let r = 0; r < 4; r++) for (let j = -2; j <= 2; j++) { const x = (j + (r % 2) * 0.5) * 21, y = 44 + r * 27; if (Math.abs(x) < 50 - r * 3) { c.beginPath(); c.arc(x, y, 8, 0.35, 2.8); c.stroke(); } }
    wing(c, -1, q.flap, Math.sin(t * 2) * 0.03); if (q.ear < 0.35) wing(c, 1, Math.max(q.flap, q.ear), -Math.sin(t * 2) * 0.03);
    // head
    c.save(); c.translate(0, -28); c.rotate(q.tilt); c.translate(0, 28);
    for (const [i, a, col, l] of [[0, 0.5, '#2f8ff0', '#1c5fae'], [1, -0.5, '#36c26b', '#1d7d43'], [2, 0, '#ffd23f', '#c98a10']]) feather(c, a * 34, -168, 62 + q.up * 26 + (i === 2 ? 10 : 0), 15, Math.PI + a * (0.55 + q.up * 0.5) + Math.sin(t * 2.6 + i) * 0.05, col, l);
    c.beginPath(); c.arc(0, -95, 92, 0, TAU); c.fillStyle = lg(c, -60, -180, 50, 0, '#ff8a84', RED, '#ea4351'); c.fill(); c.lineWidth = 5.5; c.strokeStyle = LINE; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.28)'; c.beginPath(); c.ellipse(-30, -150, 34, 15, -0.45, 0, TAU); c.fill();
    c.fillStyle = '#fff8f0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 40, -94, 41, 45, s * 0.12, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,110,130,.5)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 66, -58, 17, 11, 0, 0, TAU); c.fill(); }
    for (const s of [-1, 1]) {
      const x = s * 37 + q.lx * 4, y = -99 + q.ly * 4;
      if (blink || q.joy) { c.beginPath(); c.arc(s * 37, q.joy ? -92 : -104, 17, q.joy ? Math.PI * 1.1 : 0.2, q.joy ? Math.PI * 1.9 : Math.PI - 0.2); c.lineWidth = 6.5; c.lineCap = 'round'; c.strokeStyle = '#3c2430'; c.stroke(); continue; }
      c.fillStyle = '#3c2430'; c.beginPath(); c.ellipse(x, y, 22, 26, 0, 0, TAU); c.fill();
      c.fillStyle = '#8a4b2a'; c.beginPath(); c.ellipse(x, y + 7, 15, 15, 0, 0, TAU); c.fill(); c.fillStyle = '#20121a'; c.beginPath(); c.arc(x, y + 1, 12, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 7, y - 10, 8, 0, TAU); c.fill(); c.beginPath(); c.arc(x + 8, y + 8, 3.6, 0, TAU); c.fill();
    }
    // the beak: the inside of the mouth, the lower half, the hooked upper half
    const m = q.mouth;
    if (m > 0.04) { c.fillStyle = '#7d1f35'; c.beginPath(); c.ellipse(0, -48 + m * 8, 21, 8 + m * 24, 0, 0, TAU); c.fill(); c.fillStyle = '#ff8fa0'; c.beginPath(); c.ellipse(0, -36 + m * 20, 12, 5 + m * 9, 0, 0, TAU); c.fill(); }
    c.save(); c.translate(0, m * 30); c.beginPath(); c.moveTo(-20, -52); c.quadraticCurveTo(0, -42, 20, -52); c.quadraticCurveTo(14, -22, 0, -20); c.quadraticCurveTo(-14, -22, -20, -52); c.closePath(); c.fillStyle = '#e8862a'; c.fill(); c.lineWidth = 4.5; c.strokeStyle = '#9c4f0e'; c.lineJoin = 'round'; c.stroke(); c.restore();
    c.save(); c.translate(0, -m * 5); c.beginPath(); c.moveTo(-34, -64); c.bezierCurveTo(-28, -92, 28, -92, 34, -64); c.bezierCurveTo(30, -44, 16, -46, 8, -22); c.quadraticCurveTo(0, -12, -6, -24); c.bezierCurveTo(-14, -46, -30, -44, -34, -64); c.closePath(); c.fillStyle = lg(c, 0, -88, 0, -18, '#ffd76a', '#ffa62b'); c.fill(); c.strokeStyle = '#9c4f0e'; c.lineWidth = 5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(-12, -72, 9, 5, -0.4, 0, TAU); c.fill(); c.fillStyle = '#9c4f0e'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * 13, -68, 2.6, 3.4, 0, 0, TAU); c.fill(); } c.restore();
    c.restore();
    if (q.ear >= 0.35) wing(c, 1, q.ear, Math.sin(t * 5) * 0.05); // listening, a wing behind the ear
    c.restore();
  }
  function feet(c) { for (const s of [-1, 1]) { c.fillStyle = '#ffa62b'; c.strokeStyle = '#9c4f0e'; c.lineWidth = 4; for (const d of [-13, 0, 13]) { c.beginPath(); c.ellipse(s * 34 + d, 182, 8, 15, d * 0.02, 0, TAU); c.fill(); c.stroke(); } } }
  function bough(c, S) {
    const { W, k } = S, y = S.py + 190 * k, line = (d) => { c.beginPath(); c.moveTo(-40, y + (26 + d) * k); c.bezierCurveTo(W * 0.3, y + (d - 6) * k, W * 0.65, y + (14 + d) * k, W + 40, y + (d - 20) * k); };
    c.lineCap = 'round'; line(0); c.lineWidth = 46 * k; c.strokeStyle = '#7c4a2a'; c.stroke(); c.lineWidth = 34 * k; c.strokeStyle = '#a5683e'; c.stroke();
    line(-10); c.lineWidth = 7 * k; c.strokeStyle = 'rgba(255,225,180,.45)'; c.stroke();
  }
  function leaf(c, x, y, len, a, col) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.36, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.36, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = Math.max(1, len * 0.02); c.beginPath(); c.moveTo(len * 0.08, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore(); }

  App.register({
    id: 'parrot', name: 'الببغاء', emoji: '🦜', colors: ['#c9f7a8', '#54c878', '#2c8c4e'], bg: '#bdf0c4', cat: 'music', rank: 1,
    start(g) {
      const q = el('button', 'q-bubble', '<span class="pr-say">🦜</span><span class="t">المس الببغاء وتكلّم!</span>'), pic = q.firstChild, words = q.lastChild;
      const row = el('div', 'pr-row voices'), cards = el('div', 'pr-row cards'); cards.hidden = true;
      g.root.append(q, row, cards);
      const B = { mouth: 0, tilt: 0, up: 0, flap: 0, ear: 0, sq: 0, lx: 0, ly: 0, joy: 0, wantTilt: 0, wantEar: 0, wantUp: 0, hop: 0, v: 0 };
      let state = 'idle', voice = 0, last = null, mic = null, no = 0, count = 0, quiet = 0, talk = null, level = 0, asked = Math.floor(Math.random() * ASK.length), puffs = new Puffs(80);
      const bubble = (e, text) => { pic.textContent = e; words.textContent = text; };
      const still = () => { no++; if (mic) mic.stop(); mic = null; if (talk) { try { talk.src.stop(); } catch (e) {} talk = null; } Mic.close(); level = 0; B.wantEar = 0; };
      g.cleanup = still;
      g.paused = (on) => { if (on) { still(); state = 'idle'; } else bubble('🦜', 'المس الببغاء وتكلّم!'); };

      // ---------- it asks, listens, repeats ----------
      async function listen(ask) {
        still();
        const my = no;
        if (!Mic.wanted) { pictures(); return; }
        state = 'ask';
        if (ask) { const a = ASK[asked++ % ASK.length]; bubble(a[0], a[1]); g.say(a[1]); B.wantTilt = rand(-0.16, 0.16); }
        g.quiet(async () => {
          if (my !== no) return;
          const ok = await Mic.open();
          if (my !== no || !g.alive) { if (state !== 'ask' && state !== 'listen') Mic.close(); return; }
          if (!ok) { pictures(); return; }
          state = 'listen'; B.wantEar = 1; B.wantTilt = 0.13;
          const T = (mic = Mic.take({ wait: 9, max: 5, quiet: 0.65, level: (x) => { level = Math.max(level, clamp(Math.log2(Math.max(1, x / 0.006)) / 4.5, 0, 1)); }, begun: () => { B.wantUp = 1; } }));
          const got = await T.done;
          if (my !== no) return;
          mic = null; Mic.close(); B.wantEar = 0; B.wantUp = 0;
          if (!got) { // nothing heard: ask once more, then rest until somebody touches the parrot
            if (++quiet < 2) listen(true); else { quiet = 0; state = 'idle'; bubble('🦜', 'المس الببغاء وتكلّم!'); g.say('المس الببغاء وتكلّم!'); }
            return;
          }
          quiet = 0;
          last = { data: Mic.louder(got.data, got.rate), rate: got.rate };
          g.timeout(() => { if (my === no) repeat(Mic.toBuffer(last), true); }, 220); // the loudspeaker comes back first
        }, ask ? 500 : 60, 3600);
      }
      function repeat(buf, own) {
        const c = Sound.ensure(); if (!c || !buf) return;
        const my = no, V = VOICES[voice], src = c.createBufferSource(), out = c.createGain(), t0 = c.currentTime + 0.05;
        state = 'talk'; Voice.stop();
        src.buffer = buf; src.playbackRate.value = V.rate; out.gain.value = 1; out.connect(Sound.out());
        let tail = 0.1;
        const lfo = (freq, depth, to) => { const o = c.createOscillator(), d = c.createGain(); o.frequency.value = freq; d.gain.value = depth; o.connect(d); d.connect(to); o.start(t0); o.stop(t0 + buf.duration / V.rate + 1.5); return o; };
        if (V.k === 'robot') { // a ring modulator and a short comb
          const ring = c.createGain(), dry = c.createGain(), d = c.createDelay(0.1), f = c.createGain();
          ring.gain.value = 0; dry.gain.value = 0.35; d.delayTime.value = 0.011; f.gain.value = 0.55; lfo(58, 1.1, ring.gain).type = 'square';
          src.connect(ring); src.connect(dry); ring.connect(d); d.connect(f); f.connect(d); ring.connect(out); d.connect(out); dry.connect(out);
        } else if (V.k === 'cave') {
          const d = c.createDelay(1), f = c.createGain(), l = c.createBiquadFilter(); d.delayTime.value = 0.21; f.gain.value = 0.45; l.type = 'lowpass'; l.frequency.value = 2400;
          src.connect(out); src.connect(d); d.connect(l); l.connect(f); f.connect(d); f.connect(out); tail = 0.9;
        } else { if (V.k === 'mouse') lfo(7, 0.07, src.playbackRate); src.connect(out); }
        const dur = buf.duration / V.rate, d = buf.getChannelData(0), n = Math.round(buf.sampleRate * 0.025), env = [];
        for (let i = 0; i < d.length; i += n) { let s = 0; for (let j = i; j < Math.min(d.length, i + n); j += 3) s += d[j] * d[j]; env.push(Math.sqrt((s * 3) / n)); }
        const top = Math.max(0.02, ...env);
        talk = { src, env: env.map((x) => Math.min(1, x / top)), t0, dur, c, rate: V.rate };
        src.start(t0); Sound.heard(dur + tail + 0.1);
        B.wantUp = 1; B.v = 260;
        g.timeout(() => {
          if (my !== no) return;
          talk = null; B.wantUp = 0; B.joy = 0.9; B.flap = 1;
          if (own) { count++; g.progress(Math.min(count, 5), 5); }
          Sound.tone({ freq: 1250, dur: 0.07, vol: 0.07, slide: 1700 }); Sound.tone({ freq: 1500, dur: 0.09, vol: 0.07, slide: 1100, delay: 0.1 });
          for (let i = 0; i < 6; i++) puffs.add({ kind: 'note', ch: pick(['♪', '♫']), x: S.px + rand(-60, 60) * S.k, y: S.py - 230 * S.k, vx: rand(-90, 90), vy: rand(-110, -50), r: 20 * S.k, life: 1.3, col: pick(['#ff5b62', '#2f8ff0', '#ffb02e']) });
          if (count >= 5) { count = 0; state = 'party'; g.timeout(() => g.celebrate({ emoji: '🦜', then: () => { g.progress(0, 5); listen(true); } }), 700); return; }
          g.timeout(() => { if (my === no) { if (Mic.wanted) listen(own ? count % 2 === 0 : false); else state = 'idle'; } }, 650);
        }, (dur + tail) * 1000 + 60);
      }
      // no microphone: pictures to touch, the parrot says what they are
      function pictures() {
        still(); state = 'idle'; cards.hidden = false; S.size();
        bubble('👆', 'المس صورة، وسأقول اسمها!'); g.say('المس صورة، وسأقول اسمها!');
      }
      CARDS.forEach(([e, n]) => {
        const b = el('button', 'pr-b pr-c', e); b.setAttribute('aria-label', n); cards.append(b);
        b.addEventListener('click', async () => {
          still(); const my = no; state = 'talk'; App.anim(b, 'pulse', 500); bubble(e, n);
          const [buf] = await Voice.buffers(n);
          if (my !== no) return;
          if (buf) repeat(buf, true); else { g.say(n); state = 'idle'; }
        });
      });
      const buttons = VOICES.map((V, i) => {
        const b = el('button', 'pr-b', V.e); b.setAttribute('aria-label', V.n); row.append(b);
        b.addEventListener('click', () => {
          voice = i; buttons.forEach((x) => x.classList.toggle('on', x === b)); Sound.tap(); B.v = 200;
          const was = state; still();
          if (last) { const buf = Mic.toBuffer(last); g.timeout(() => repeat(buf, false), 150); } // the same words in the new voice
          else { g.say(V.n); state = 'idle'; if (was === 'listen' || was === 'ask') g.quiet(() => listen(false), 400, 2000); }
        });
        return b;
      });
      buttons[0].classList.add('on');
      q.addEventListener('click', () => { Sound.tap(); if (state === 'idle') { if (cards.hidden) listen(true); else g.say(words.textContent); } });

      // ---------- the picture ----------
      const S = G.stage(g, {
        layout(S) {
          const n = Math.max(52, Math.min(S.min * 0.135, (S.W - 40) / 4.9, 108)), gap = n * 0.2; g.root.style.setProperty('--pb', n + 'px'); g.root.style.setProperty('--pg', gap + 'px');
          const cs = Math.max(46, Math.min(n * 0.92, (S.W - 32 - 5 * gap) / 6)); cards.style.setProperty('--pb', cs + 'px');
          const flat = S.land && S.H < 520 && !cards.hidden; // a phone lying down: both rows side by side
          row.style.bottom = S.bot + S.min * 0.012 + 'px'; row.style.left = flat ? '56%' : ''; cards.style.right = flat ? '40%' : ''; cards.style.bottom = S.bot + (flat ? S.min * 0.012 : S.min * 0.03 + n + gap) + 'px';
          const top = S.top + S.min * 0.13, low = S.H - S.bot - n - S.min * 0.05 - (cards.hidden || flat ? 0 : cs + gap);
          S.k = Math.min((low - top) / 470, S.W / 420); S.px = S.W / 2; S.py = low - 205 * S.k;
        },
        back(c, S) {
          const { W, H } = S, y = S.py + 190 * S.k;
          P.sky(c, W, H, '#a8ecff', '#d9fbe0', '#a5e6a0');
          c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 5; i++) { c.beginPath(); const x = W * (0.1 + i * 0.2); c.moveTo(x, 0); c.lineTo(x + W * 0.07, 0); c.lineTo(x - W * 0.1, H); c.lineTo(x - W * 0.24, H); c.fill(); }
          P.hill(c, W, H, 0.72, 0.08, '#86d98a'); P.hill(c, W, H, 0.82, -0.06, '#5cc06c');
          for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, r = P.rnd(i + 2), x = s > 0 ? W + S.min * 0.04 : -S.min * 0.04, yy = H * (i / 26); leaf(c, x, yy, S.min * (0.2 + r * 0.16), (s > 0 ? Math.PI : 0) + (P.rnd(i + 60) - 0.5) * 1.3, ['#3fae5a', '#2f9a4e', '#58c46b'][i % 3]); }
          bough(c, S);
          for (const [x, a] of [[0.14, -0.9], [0.2, 0.7], [0.83, -2.2], [0.88, 0.9], [0.77, 2.3]]) leaf(c, W * x, y + 4 * S.k, 74 * S.k, a, '#3fae5a');
        },
        down(p) {
          if (Math.hypot((p.x - S.px) / S.k, (p.y - S.py) / S.k) > 230) { Sound.pop(); for (let i = 0; i < 5; i++) puffs.add({ kind: 'twinkle', x: p.x, y: p.y, vx: rand(-70, 70), vy: rand(-80, 30), r: 14 * S.k, life: 0.7 }); return; }
          B.v = 300; B.sq = 1; B.flap = 1;
          if (state === 'idle') { if (cards.hidden) listen(true); else { Sound.tone({ freq: 900, dur: 0.12, vol: 0.12, slide: 1500 }); g.say('المس صورة، وسأقول اسمها!'); } }
          else if (state === 'talk') Sound.tone({ freq: 1200, dur: 0.1, vol: 0.08, slide: 1600 });
        },
        tick(dt) {
          const to = (k, w, s) => { B[k] += (w - B[k]) * Math.min(1, dt * s); };
          to('tilt', B.wantTilt + (state === 'talk' ? Math.sin(S.t * 9) * 0.07 : Math.sin(S.t * 1.1) * 0.035), 7); to('ear', B.wantEar, 9); to('up', Math.max(B.wantUp, level), 9); to('flap', 0, 4); to('sq', 0, 6);
          level = Math.max(0, level - dt * 2.6); B.joy = Math.max(0, B.joy - dt);
          B.v -= 1500 * dt; B.hop = Math.max(0, B.hop + B.v * dt); if (!B.hop) B.v = Math.max(0, B.v);
          let m = 0;
          if (talk) { const e = (talk.c.currentTime - talk.t0) * talk.rate; m = e >= 0 ? talk.env[Math.floor(e / 0.025)] || 0 : 0; } else if (Voice.busy()) m = 0.35 + Math.sin(S.t * 19) * 0.3;
          to('mouth', m, 26);
          puffs.step(dt);
        },
        draw(c) {
          c.save(); c.translate(S.px, S.py); c.scale(S.k, S.k);
          for (const [x, a, col, l, len] of [[-20, 0.16, '#2f8ff0', '#1c5fae', 118], [20, -0.16, '#ffd23f', '#c98a10', 112], [0, 0, RED, LINE, 134]]) feather(c, x, 150, len, 20, a + Math.sin(S.t * 1.7) * 0.03, col, l);
          c.restore(); c.save(); c.beginPath(); c.rect(S.px - 70 * S.k, 0, 140 * S.k, S.H); c.clip(); bough(c, S); c.restore(); // the tail hangs down behind the bough
          c.save(); c.translate(S.px, S.py); c.scale(S.k, S.k);
          c.translate(0, -B.hop * 0.4); parrot(c, B, S.t); c.translate(0, B.hop * 0.4); feet(c);
          if (state === 'listen') { // it hears you: waves beside the head, as many as the voice is loud
            c.lineCap = 'round';
            for (let i = 0; i < 3; i++) { c.strokeStyle = `rgba(255,255,255,${clamp(0.25 + level * 3 - i, 0.16, 1)})`; c.lineWidth = 13; for (const s of [-1, 1]) { c.beginPath(); c.arc(0, -95, 142 + i * 32 + Math.sin(S.t * 6 - i) * 3, s > 0 ? -0.32 : Math.PI - 0.32, s > 0 ? 0.32 : Math.PI + 0.32); c.stroke(); } }
          }
          c.restore();
          puffs.draw(c);
        },
      });
      App.popIn(row, 200); App.popIn(q);
      g.progress(0, 5);
      g.timeout(() => g.say('أنا الببغاء! المسني وتكلّم، وسأعيد كلامك!'), 500);
      const poke = g.idle(12000, () => { if (state === 'idle' && !Voice.busy()) { g.say(cards.hidden ? 'المس الببغاء وتكلّم!' : 'المس صورة، وسأقول اسمها!'); B.v = 240; } });
      g.on(g.root, 'pointerdown', poke);
      S.size(); S.run();
    },
  });
})();
