/* 91 — مهمات الأبطال: small missions away from the screen: bring something red, jump, hug somebody, walk like a duck.
   The button «done» wakes up only after there was time to do it; five missions earn a sticker. */
(() => {
  const { el, pick, rand, shuffle, Sound, SFX, FX, Voice, Girls: G } = App;
  const { TAU, clamp, lerp, star } = App.Doll.util, { lg, rr, PAINT: P, Puffs, GUESTS } = G;

  App.style(`
.g-missions .q-bubble{z-index:6}
.g-missions .ms-go{position:absolute;z-index:6;border-radius:999px;display:flex;align-items:center;justify-content:center;gap:.35em;font-weight:800;font-size:var(--f,40px);color:#fff;background:linear-gradient(180deg,#5fdc7d,#22a951);box-shadow:0 .9vmin 0 #167a39,0 2vmin 3.4vmin rgba(10,80,40,.3);white-space:nowrap;transition:filter .3s,opacity .3s;overflow:hidden}
.g-missions .ms-go>i{position:absolute;inset:0;transform-origin:0 50%;background:rgba(255,255,255,.35);transform:scaleX(var(--p,0))}
[dir=rtl] .g-missions .ms-go>i{transform-origin:100% 50%}
.g-missions .ms-go>span{position:relative}
.g-missions .ms-go.off{filter:saturate(.25) brightness(1.12);opacity:.75}
.g-missions .ms-go.ready{animation:ms-go 1s ease-in-out infinite}
.g-missions .ms-go:active{transform:scale(.95)}
@keyframes ms-go{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.g-missions .ms-new{position:absolute;z-index:6;border-radius:50%;display:grid;place-items:center;font-size:var(--f,40px);background:#fff;box-shadow:0 .7vmin 0 rgba(60,50,120,.22)}
`);

  // c = colour to look for · e = picture · t = what to do · m = how the fox shows it · w = seconds before «done» wakes up · n = count aloud · b = the word on the button
  const FOUND = 'وجدتُه!', DID = 'فعلتُها!';
  const COLORS = [['أحمر', '#f5394a', ['🍎', '🚗', '🍓']], ['أزرق', '#2f8df5', ['👖', '💙', '🐳']], ['أصفر', '#ffc91f', ['🍌', '⭐', '🐥']], ['أخضر', '#35b957', ['🐸', '🥒', '🍃']], ['أبيض', '#f7f7fb', ['🥛', '☁️', '🐑']], ['وردي', '#ff7fb6', ['🌸', '🐷', '💗']], ['برتقالي', '#ff8f24', ['🍊', '🥕', '🎃']]];
  const T = {
    color: COLORS.map(([n, c, e]) => ({ c, e, t: `أحضر شيئاً لونه ${n}!`, m: 'look', w: 6, b: FOUND })),
    find: [
      { e: '🧸', t: 'أحضر شيئاً ناعماً!', m: 'hug', w: 6 }, { e: '⚽', t: 'أحضر شيئاً مستديراً!', m: 'look', w: 6 }, { e: '🥄', t: 'أحضر ملعقة!', m: 'look', w: 7 }, { e: '👟', t: 'أحضر حذاءك!', m: 'step', w: 7 },
      { e: '🧦', t: 'أحضر جوربين!', m: 'look', w: 7 }, { e: '📖', t: 'أحضر كتاباً تحبه!', m: 'look', w: 7 }, { e: '🐘', t: 'أحضر شيئاً كبيراً!', m: 'look', w: 6 }, { e: '🐜', t: 'أحضر شيئاً صغيراً جداً!', m: 'low', w: 6 },
    ].map((x) => ({ b: FOUND, ...x })),
    move: [
      { e: '🦘', t: 'اقفز خمس مرات!', m: 'jump', n: 5 }, { e: '🌀', t: 'دُر حول نفسك!', m: 'spin', w: 4 }, { e: '🦩', t: 'قف على قدم واحدة!', m: 'leg', n: 5 }, { e: '🦆', t: 'امشِ مثل البطة!', m: 'duck', w: 6, sfx: 'duck' },
      { e: '🐘', t: 'امشِ مثل الفيل!', m: 'step', w: 6, sfx: 'elephant' }, { e: '🐸', t: 'اقفز مثل الضفدع!', m: 'jump', w: 5, sfx: 'frog' }, { e: '🎵', t: 'ارقص معي!', m: 'dance', w: 9, music: 1 }, { e: '🙌', t: 'المس الأرض، ثم المس السماء!', m: 'reach', w: 6 },
      { e: '👏', t: 'صفّق خمس مرات!', m: 'clap', n: 5 },
    ].map((x) => ({ b: DID, ...x })),
    love: [
      { e: '🤗', t: 'عانق مَن بجانبك!', m: 'hug', w: 5 }, { e: '😘', t: 'أرسل قبلة لمن تحبّه!', m: 'kiss', w: 4 }, { e: '✋', t: 'اضرب كفّك بكفّ مَن بجانبك!', m: 'five', w: 4 }, { e: '😂', t: 'أضحك مَن بجانبك!', m: 'dance', w: 6 },
      { e: '❤️', t: 'قل لمن بجانبك: أنا أحبك!', m: 'kiss', w: 5 }, { e: '🙏', t: 'قل شكراً لمن ساعدك اليوم!', m: 'kiss', w: 5 },
    ].map((x) => ({ b: DID, ...x })),
    good: [
      { e: '🧺', t: 'ضع لعبة واحدة في مكانها!', m: 'step', w: 7 }, { e: '💧', t: 'اشرب قليلاً من الماء!', m: 'kiss', w: 7 }, { e: '👂', t: 'أغمض عينيك واسمع! ماذا تسمع؟', m: 'hear', w: 8 }, { e: '🖐️', t: 'عدّ أصابع يدك!', m: 'five', n: 5 },
      { e: '🪟', t: 'انظر من النافذة! ماذا ترى؟', m: 'look', w: 8 }, { e: '👃', t: 'المس أنفك، ثم المس أذنيك!', m: 'hear', w: 5 },
    ].map((x) => ({ b: DID, ...x })),
  };
  const bags = {}; // every mission of a kind once before any comes back
  const draw1 = (k) => { if (!bags[k] || !bags[k].length) bags[k] = shuffle(T[k].slice()); return bags[k].pop(); };

  App.register({
    id: 'missions', name: 'مهمات الأبطال', emoji: '🦊', colors: ['#ffe2b8', '#ff9d4d', '#d9601a'], bg: '#ffe9c9', cat: 'together', rank: 4,
    start(g) {
      const tip = el('button', 'q-bubble', '<span class="t"></span><span class="spk">🔊</span>'), words = tip.firstChild; tip.style.visibility = 'hidden'; // until the first mission is there
      const go = el('button', 'ms-go off', '<i></i><span></span>'), other = el('button', 'ms-new', '🔄'); other.setAttribute('aria-label', 'مهمة أخرى');
      g.root.append(tip, go, other);
      let list = [], at = 0, M = null, t = 0, state = 'wait', beat = 0, stop = null, grow = 0;
      const fox = { o: GUESTS.find((x) => x.k === 'fox'), i: 0, tilt: 0, lx: 0, ly: 0, mouth: 0, happy: 0, aL: 0.5, aR: 0.5, lL: 0, lR: 0, wear: { hat } }, B = { y: 0, x: 0, rot: 0, flip: 1, sq: 0 }, puffs = new Puffs(160);
      const deal = () => { list = ['color', ...shuffle(['move', 'find', 'love']), pick(['good', 'move'])].map(draw1); at = 0; };
      function hat(c) { c.save(); c.translate(0, -74); c.rotate(-0.06); c.lineJoin = 'round'; c.lineWidth = 5; c.strokeStyle = '#7a4c1c'; c.fillStyle = '#e8b45c'; c.beginPath(); c.ellipse(0, 4, 104, 22, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-56, -74, 56, -74, 58, 0); c.quadraticCurveTo(0, 16, -58, 0); c.closePath(); c.fillStyle = lg(c, 0, -60, 0, 6, '#ffd98a', '#e2a94c'); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-58, -12); c.quadraticCurveTo(0, 6, 58, -12); c.lineWidth = 13; c.strokeStyle = '#c23b52'; c.stroke(); star(c, 0, -26, 17, 0.5); c.fillStyle = '#fff'; c.fill(); c.restore(); }

      const S = G.stage(g, {
        layout(S) {
          const land = S.land, bh = clamp(S.min * 0.15, 58, 112), top = S.top + S.min * 0.13, low = S.H - S.bot - bh - S.min * 0.05;
          go.style.cssText = `--f:${bh * 0.44}px;height:${bh}px;width:${Math.min(S.W * 0.62, bh * 3.6)}px;left:${S.W / 2 - Math.min(S.W * 0.62, bh * 3.6) / 2}px;bottom:${S.bot + S.min * 0.015}px`;
          other.style.cssText = `--f:${bh * 0.36}px;width:${bh * 0.74}px;height:${bh * 0.74}px;left:${Math.max(12, S.min * 0.02) + S.ins.left}px;bottom:${S.bot + S.min * 0.015 + bh * 0.13}px`;
          S.gy = low;
          if (land) { S.k = Math.min((low - top) / 500, (S.W * 0.34) / 260); S.fx = S.W * 0.27; const r = Math.min((low - top) * 0.47, S.W * 0.2); S.card = [S.W * 0.67, top + (low - top) * 0.47, r]; }
          else { const r = Math.min((low - top) * 0.24, S.W * 0.33); S.card = [S.W / 2, top + r * 1.05, r]; S.k = Math.min((low - top - r * 2.25) / 470, (S.W * 0.6) / 260); S.fx = S.W / 2; }
        },
        back(c, S) {
          const { W, H } = S; P.sky(c, W, H, '#bfe9ff', '#fff3d6'); P.hill(c, W, H, (S.gy - S.min * 0.14) / H, 0.05, '#c6e9a0'); P.hill(c, W, H, (S.gy - S.min * 0.05) / H, -0.03, '#a2da86'); c.fillStyle = lg(c, 0, S.gy, 0, H, '#8fd07a', '#63b75f'); c.fillRect(0, S.gy, W, H);
          for (const [x, s] of [[0.04, 0.26], [0.97, 0.3]]) P.pine(c, W * x, S.gy + 4, S.min * s, '#5cb46a'); for (const [x, y, r] of [[0.18, 0.18, 0.045], [0.86, 0.22, 0.05]]) P.cloud(c, W * x, H * y, S.min * r, 'rgba(255,255,255,.9)');
        },
        down(p) { if (Math.hypot(p.x - S.fx, p.y - (S.gy - 190 * S.k)) < 230 * S.k) { fox.happy = 1; B.sq = 1; Sound.blip(700, 0.12); say(); } },
        tick(dt) {
          t += dt; grow = Math.min(1, grow + dt * 2.4); B.sq *= 1 - Math.min(1, dt * 7); fox.happy = Math.max(0, fox.happy - dt);
          show(dt);
          if (state === 'do') {
            if (M.n) { // counted aloud, one by one
              if (beat < M.n && t > 1.6 + beat * 1.15) { beat++; g.say(App.NUMS[beat]); Sound.tone({ freq: 440 + beat * 60, dur: 0.12, vol: 0.14 }); if (M.m === 'clap') Sound.noise({ dur: 0.05, vol: 0.5, freq: 1500, q: 0.8 }); }
              go.style.setProperty('--p', beat / M.n); if (beat >= M.n && t > 2.3 + M.n * 1.15) ready();
            } else { go.style.setProperty('--p', Math.min(1, t / M.w)); if (t > M.w) ready(); }
          }
          puffs.step(dt);
        },
        draw(c) {
          const [x, y, r] = S.card, k = grow < 1 ? 1 + 0.18 * Math.sin(grow * Math.PI) - (1 - grow) * 0.6 : 1;
          if (M) { c.save(); c.translate(x, y); c.scale(k, k); card(c, r); c.restore(); }
          c.fillStyle = 'rgba(40,80,40,.2)'; c.beginPath(); c.ellipse(S.fx + B.x * S.k, S.gy + 5 * S.k, (96 - Math.min(40, B.y * 0.2)) * S.k, 17 * S.k, 0, 0, TAU); c.fill();
          c.save(); c.translate(S.fx + B.x * S.k, S.gy - B.y * S.k); c.scale(S.k * B.flip * (1 + B.sq * 0.08), S.k * (1 - B.sq * 0.08)); c.rotate(B.rot); c.translate(0, -338); G.plush(c, fox, S.t); c.restore();
          puffs.draw(c);
        },
      });
      // the round picture of the mission
      function card(c, r) {
        c.fillStyle = 'rgba(90,60,20,.18)'; c.beginPath(); c.arc(0, r * 0.06, r * 1.02, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.lineWidth = r * 0.06; c.strokeStyle = '#ffb34d'; c.stroke();
        const em = (e, x, y, s, a = 0) => { c.save(); c.translate(x, y); c.rotate(a); c.drawImage(FX.emojiImg(e), -s / 2, -s / 2, s, s); c.restore(); };
        if (M.c) { // a splash of the colour, and three things that have it
          c.save(); c.beginPath(); for (let i = 0; i < 90; i++) { const a = (i / 90) * TAU, q = r * (0.53 + 0.055 * Math.sin(a * 6 + 1 + S.t * 0.7) + 0.035 * Math.sin(a * 4 - S.t)); c.lineTo(Math.cos(a) * q, Math.sin(a) * q - r * 0.2); } c.closePath(); c.fillStyle = M.c; c.fill(); c.lineWidth = r * 0.035; c.strokeStyle = M.c === '#f7f7fb' ? '#b9bdd2' : 'rgba(60,30,60,.25)'; c.stroke(); c.restore();
          G.kaw(c, 0, -r * 0.24, r * 0.017, 1); M.e.forEach((e, i) => em(e, (i - 1) * r * 0.46, r * 0.62 - Math.abs(i - 1) * r * 0.1, r * 0.36, Math.sin(S.t * 2 + i) * 0.1));
        } else { em(M.e, 0, M.n ? -r * 0.12 : 0, r * (M.n ? 0.95 : 1.15), Math.sin(S.t * 2.2) * 0.07); if (M.n) for (let i = 0; i < M.n; i++) { star(c, (i - (M.n - 1) / 2) * r * 0.27, r * 0.62, r * (i < beat ? 0.14 : 0.1), 0.52); c.fillStyle = i < beat ? '#ffc42e' : '#e5dccf'; c.fill(); } }
      }
      // the fox shows how
      function show(dt) {
        const T0 = S.t, to = (o, k, v, s = 9) => { o[k] += (v - o[k]) * Math.min(1, dt * s); };
        let aL = 0.5, aR = 0.5, y = 0, x = 0, rot = 0, lL = 0, lR = 0, lx = 0, ly = 0, mouth = 0.15; B.flip = 1;
        const m = state === 'yay' ? 'yay' : M ? M.m : '';
        if (m === 'jump') { const p = (T0 * 0.87) % 1; y = Math.sin(p * Math.PI) * 120; aL = aR = 0.6 + Math.sin(p * Math.PI) * 1.9; mouth = 0.6; } else if (m === 'yay') { y = Math.abs(Math.sin(T0 * 7)) * 90; aL = aR = 2.5; mouth = 0.9; fox.happy = 0.3; }
        else if (m === 'spin') { const a = T0 * 5; B.flip = Math.cos(a) || 0.01; aL = aR = 1.5; mouth = 0.5; } else if (m === 'leg') { lR = 1.1; rot = Math.sin(T0 * 2.4) * 0.05; aL = aR = 1.6 + Math.sin(T0 * 3) * 0.12; }
        else if (m === 'duck') { rot = Math.sin(T0 * 6) * 0.13; x = Math.sin(T0 * 0.9) * 60; y = Math.abs(Math.sin(T0 * 6)) * 12; aL = aR = 0.95 + Math.sin(T0 * 12) * 0.2; } else if (m === 'step') { x = Math.sin(T0 * 0.8) * 60; y = Math.abs(Math.sin(T0 * 3.4)) * 20; lL = Math.max(0, Math.sin(T0 * 3.4)) * 0.5; lR = Math.max(0, -Math.sin(T0 * 3.4)) * 0.5; rot = Math.sin(T0 * 3.4) * 0.05; }
        else if (m === 'dance') { x = Math.sin(T0 * 3.1) * 40; rot = Math.sin(T0 * 6.2) * 0.12; y = Math.abs(Math.sin(T0 * 6.2)) * 34; aL = 1.5 + Math.sin(T0 * 6.2) * 1; aR = 1.5 - Math.sin(T0 * 6.2) * 1; mouth = 0.6; } else if (m === 'reach') { const p = (Math.sin(T0 * 2.2) + 1) / 2; aL = aR = lerp(0.1, 2.9, p); y = p * 46; ly = p > 0.5 ? -1 : 1; B.sq = Math.max(B.sq, (1 - p) * 1.4); }
        else if (m === 'clap') { const p = Math.abs(Math.sin(T0 * 2.73)); aL = aR = 0.35 + p * 1.1; mouth = 0.4; } else if (m === 'hug') { aL = aR = 0.12 + Math.abs(Math.sin(T0 * 2)) * 0.25; rot = Math.sin(T0 * 2) * 0.05; fox.happy = 0.2; } else if (m === 'kiss') { aR = 1.6 + Math.sin(T0 * 3) * 0.5; aL = 0.5; mouth = 0.3 + 0.3 * Math.max(0, Math.sin(T0 * 3)); if (Math.random() < dt * 1.6) puffs.add({ kind: 'heart', x: S.fx + 90 * S.k, y: S.gy - 330 * S.k, vx: rand(20, 90), vy: rand(-90, -40), r: 15 * S.k, col: '#ff6fa0', al: 1, life: 1.3 }); }
        else if (m === 'five') { aR = 2.1 + Math.sin(T0 * 5) * 0.3; mouth = 0.4; } else if (m === 'hear') { aL = aR = 2.2; rot = Math.sin(T0 * 1.4) * 0.07; } else if (m === 'low') { ly = 1; B.sq = Math.max(B.sq, 1.2); lx = Math.sin(T0 * 1.6); } else { lx = Math.sin(T0 * 1.7); aR = 1.9 + Math.sin(T0 * 2) * 0.12; rot = Math.sin(T0 * 1.7) * 0.04; }
        fox.eyes = m === 'hear' && M.e === '👂' ? 'shut' : '';
        to(fox, 'aL', aL); to(fox, 'aR', aR); to(fox, 'lL', lL); to(fox, 'lR', lR); to(fox, 'lx', lx, 6); to(fox, 'ly', ly, 6); to(fox, 'mouth', Voice.busy() ? 0.35 + 0.3 * Math.sin(T0 * 18) : mouth, 14); to(B, 'y', y, 26); to(B, 'x', x, 6); to(B, 'rot', rot, 10);
      }
      const say = () => { if (M) g.say(M.t); };
      function begin() {
        M = list[at]; t = 0; beat = 0; grow = 0; state = 'do'; words.textContent = M.t; tip.style.visibility = ''; go.lastChild.textContent = M.b; go.className = 'ms-go off'; go.style.setProperty('--p', 0); other.hidden = false;
        App.anim(tip, 'pulse', 500); Sound.whoosh(); g.progress(at, list.length); say();
        if (M.sfx) g.timeout(() => { if (state === 'do') SFX.play(M.sfx, { vol: 0.7 }); }, 2300);
        if (stop) stop(); stop = null; if (M.music) g.timeout(() => { if (M.music && state === 'do') stop = G.music(g, 'sugar', 0.3, 0.16); }, 1500);
      }
      function ready() { state = 'ready'; go.className = 'ms-go ready'; go.style.setProperty('--p', 1); Sound.blip(880, 0.14); if (M.b === FOUND) g.say('هل وجدتَه؟ المس الزر!'); poke(); }
      go.addEventListener('click', () => {
        if (state !== 'ready') { Sound.tap(); App.anim(go, 'shake', 400); if (state === 'do' && !Voice.busy()) say(); return; }
        state = 'yay'; if (stop) stop(); stop = null; other.hidden = true; go.className = 'ms-go off'; Sound.good(); FX.confetti(45); G.sparks(puffs, S.fx, S.gy - 240 * S.k, 22, S.k, 320); at++; g.progress(at, list.length);
        if (at >= list.length) { g.timeout(() => g.celebrate({ emoji: '🏅', text: 'خمس مهمات!', say: 'أتممتَ خمس مهمات! أنت بطل!', then: () => { deal(); begin(); } }), 900); return; }
        g.say(g.cheer()); g.quiet(begin, 1300, 3200);
      });
      other.addEventListener('click', () => { if (state !== 'do' && state !== 'ready') return; Sound.tap(); const k = Object.keys(T).find((x) => T[x].includes(M)); bags[k].unshift(M); list[at] = draw1(k); begin(); }); // not possible here and now: another one of the same kind
      tip.addEventListener('click', () => { Sound.tap(); say(); });
      const poke = g.idle(20000, () => { if (state === 'ready') g.say(M.b === FOUND ? 'هل وجدتَه؟ المس الزر!' : 'هل فعلتَها؟ المس الزر!'); });
      g.cleanup = () => { if (stop) stop(); };
      deal(); g.progress(0, 5); App.popIn(tip);
      g.timeout(() => { g.say('أنا الثعلب! عندي لك مهمات. هيا يا بطل!'); g.quiet(begin, 700, 5200); }, 350);
      S.size(); S.run();
    },
  });
})();
