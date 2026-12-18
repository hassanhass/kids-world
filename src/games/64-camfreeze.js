/* 64 — لعبة التمثال: dance while the music plays (party lights follow you); when it stops, freeze like a
   statue — the screen frosts over and the camera checks that you are still. Works with the simple motion
   map too, so it starts at once. */
(() => {
  const { el, rand, Sound, FX } = App;
  // a happy loop: I–V–vi–IV with a bouncy bass, a little tune and a drum
  const CHORDS = [[261.63, 329.63, 392.0], [196.0, 246.94, 293.66], [220.0, 261.63, 329.63], [174.61, 220.0, 261.63]];
  const TUNE = [659.25, 783.99, 880, 783.99, 659.25, 587.33, 523.25, 587.33, 659.25, 659.25, 587.33, 523.25, 587.33, 659.25, 783.99, 659.25];

  App.register({
    id: 'camfreeze',
    name: 'لعبة التمثال',
    emoji: '🧊',
    colors: ['#c8f1ff', '#7fd6ff', '#3a9fd8'],
    bg: 'linear-gradient(180deg,#2a1d63,#a03fa8)',
    cat: 'camera',
    rank: 7,
    start(g) {
      const ROUNDS = 5;
      let state = 'wait', timer = 0, beat = 0, beatT = 0, still = 0, round = 0, nagged = false, frost = 0, lights = [];
      const ask = el('button', 'mo-ask', '<span class="ic">💃</span><span class="t">ارقص!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); g.say(state === 'freeze' ? 'قف! لا تتحرك' : 'ارقص!'); });
      for (let i = 0; i < 5; i++) lights.push({ a: rand(0, 6), s: rand(0.4, 0.9), c: ['255,80,180', '80,200,255', '255,220,60', '120,255,150', '190,120,255'][i] });

      function playBeat() {
        const bar = Math.floor(beat / 4) % 4, b = beat % 4, ch = CHORDS[bar];
        Sound.tone({ freq: ch[0] / 2, type: 'triangle', dur: 0.22, vol: 0.2 });
        if (b % 2 === 0) Sound.tone({ freq: 120, slide: 50, dur: 0.12, vol: 0.32 });
        else Sound.noise({ dur: 0.08, vol: 0.12, freq: 6000, type: 'highpass' });
        Sound.note(TUNE[beat % TUNE.length], 0.16);
        if (b === 0) ch.forEach((f) => Sound.tone({ freq: f, type: 'sine', dur: 0.5, vol: 0.05 }));
        beat++;
      }
      function dance() {
        state = 'dance';
        timer = rand(6, 10);
        nagged = false;
        ask.querySelector('.ic').textContent = '💃';
        ask.querySelector('.t').textContent = 'ارقص!';
        g.say('ارقص!');
      }
      function freeze() {
        state = 'freeze';
        timer = 7;
        still = 0;
        ask.querySelector('.ic').textContent = '✋';
        ask.querySelector('.t').textContent = 'قف كالتمثال!';
        Sound.tone({ freq: 880, slide: 440, dur: 0.3, vol: 0.2, type: 'triangle' });
        g.say('قف! كالتمثال');
      }
      function good(S) {
        state = 'done';
        round++;
        g.progress(round, ROUNDS);
        Sound.good();
        const r = g.root.getBoundingClientRect();
        FX.burst(r.left + S.W / 2, r.top + S.H / 2, { count: 40, colors: ['#bfefff', '#ffffff', '#7fd6ff'] });
        g.say('أنت تمثال رائع!');
        if (round >= ROUNDS) g.timeout(() => g.celebrate({ emoji: '🧊', then: () => { round = 0; g.progress(0, ROUNDS); dance(); } }), 1400);
        else g.timeout(dance, 2200);
      }

      const cam = App.Motion.start(g, {
        onReady() { g.progress(0, ROUNDS); g.timeout(dance, 600); },
        onFrame(dt, S, ctx, now) {
          const m = Math.min(S.W, S.H);
          if (state === 'dance') {
            beatT -= dt;
            if (beatT <= 0) { playBeat(); beatT += 60 / 116 / 2; }
            timer -= dt;
            if (!nagged && timer < 3 && S.energy < 0.15) { nagged = true; g.say('حرّك يديك وارقص!'); }
            if (timer <= 0) freeze();
          } else if (state === 'freeze') {
            timer -= dt;
            // a little movement right at the start is fine
            still = S.energy < 0.14 ? still + dt : Math.max(0, still - dt * 1.5);
            g.progress(round, ROUNDS);
            if (still >= 2 || timer <= 0) good(S);
          }
          frost += ((state === 'freeze' ? 1 : 0) - frost) * Math.min(1, dt * 3);
          // party lights while dancing
          if (state === 'dance') {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            lights.forEach((l, i) => {
              l.a += dt * l.s;
              const x = S.W / 2 + Math.cos(l.a + i) * S.W * 0.38, y = S.H * 0.45 + Math.sin(l.a * 1.3 + i) * S.H * 0.3;
              const gr = ctx.createRadialGradient(x, y, 0, x, y, m * 0.35);
              gr.addColorStop(0, `rgba(${l.c},.32)`);
              gr.addColorStop(1, `rgba(${l.c},0)`);
              ctx.fillStyle = gr;
              ctx.fillRect(x - m * 0.35, y - m * 0.35, m * 0.7, m * 0.7);
            });
            ctx.restore();
            if (S.energy > 0.3 && Math.random() < 0.3) {
              const p = S.pokers[0];
              if (p) { const r = g.root.getBoundingClientRect(); FX.sparkle(r.left + p.x, r.top + p.y); }
            }
          }
          // frost when frozen, with a stillness ring
          if (frost > 0.02) {
            ctx.fillStyle = `rgba(200,235,255,${0.35 * frost})`;
            ctx.fillRect(0, 0, S.W, S.H);
            ctx.save();
            ctx.globalAlpha = frost;
            const s = m * 0.08;
            for (let i = 0; i < 10; i++) {
              const a = (i / 10) * Math.PI * 2 + now / 4000, x = S.W / 2 + Math.cos(a) * S.W * 0.44, y = S.H / 2 + Math.sin(a) * S.H * 0.4;
              ctx.drawImage(FX.emojiImg('❄️'), x - s / 2, y - s / 2, s, s);
            }
            if (state === 'freeze') {
              ctx.strokeStyle = 'rgba(255,255,255,.95)';
              ctx.lineWidth = m * 0.025;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(S.W / 2, S.H * 0.52, m * 0.16, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, still / 2));
              ctx.stroke();
            }
            ctx.restore();
          }
        },
      });
    },
  });
})();
