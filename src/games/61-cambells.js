/* 61 — الحيوانات المغنية: six singing animals float in an arc around the child. Touch one with a hand and it
   sings its note. After free play, a glow shows which one to touch next to play a little tune. */
(() => {
  const { el, FX, Sound } = App;
  const PADS = [
    { e: '🐞', c: '255,80,95', f: 523.25 }, { e: '🦊', c: '255,150,50', f: 587.33 }, { e: '🐥', c: '255,210,50', f: 659.25 },
    { e: '🐸', c: '70,205,105', f: 783.99 }, { e: '🐳', c: '70,150,255', f: 880 }, { e: '🦄', c: '170,110,255', f: 1046.5 },
  ];
  const SONG = [0, 0, 2, 2, 3, 3, 2, 1, 1, 0, 0, 2, 4, 4, 3];

  App.register({
    id: 'cambells',
    name: 'الحيوانات المغنية',
    emoji: '🎵',
    colors: ['#c9b3ff', '#8a5cff', '#5b2fd0'],
    bg: 'linear-gradient(180deg,#2a1d63,#5b3aa8)',
    cat: 'camera',
    rank: 4,
    start(g) {
      let hits = 0, mode = 'free', pos = 0, busy = false;
      const inside = new Set();
      const pads = PADS.map((p) => Object.assign({ x: 0, y: 0, r: 40, hit: 0, cool: 0 }, p));
      const ask = el('button', 'mo-ask', '<span class="ic">🎶</span><span class="t">المس الحيوانات لتغني!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); g.say(mode === 'song' ? 'المس الحيوان الذي يلمع!' : 'المس الحيوانات بيديك لتغني!'); });

      function place(S) {
        const cx = S.W / 2, cy = S.H * 0.76, rx = S.W * 0.4, ry = S.H * 0.46, m = Math.min(S.W, S.H);
        pads.forEach((p, i) => {
          const a = Math.PI * (1.06 + (i / (pads.length - 1)) * 0.88);
          p.x = cx + Math.cos(a) * rx; p.y = cy + Math.sin(a) * ry; p.r = m * 0.075;
        });
      }
      function play(p, i) {
        p.hit = 1; p.cool = 0.25;
        Sound.note(p.f, 0.42);
        const r = g.root.getBoundingClientRect();
        FX.burst(r.left + p.x, r.top + p.y, { colors: [`rgb(${p.c})`, '#ffffff'], count: 14, speed: 360 });
        FX.floatUp(r.left + p.x, r.top + p.y, ['🎵', '🎶'], 1);
        hits++;
        poke();
        if (mode === 'free' && hits === 18) g.timeout(startSong, 800);
        if (mode === 'song' && !busy && i === SONG[pos]) {
          pos++;
          g.progress(pos, SONG.length);
          if (pos >= SONG.length) {
            busy = true;
            g.timeout(() => g.celebrate({ emoji: '🎵', text: 'غناء رائع!', say: 'واو! غناء رائع!', then: () => { mode = 'free'; hits = 0; busy = false; g.progress(0, 0); ask.querySelector('.t').textContent = 'المس الحيوانات لتغني!'; } }), 600);
          }
        }
      }
      function startSong() {
        mode = 'song'; pos = 0;
        g.progress(0, SONG.length);
        ask.querySelector('.t').textContent = 'المس الحيوان الذي يلمع!';
        g.say('لنغنِّ أغنية! المس الحيوان الذي يلمع');
      }

      const cam = App.Motion.start(g, {
        onReady() { g.say('المس الحيوانات بيديك لتغني!'); },
        onFrame(dt, S, ctx, now) {
          place(S);
          pads.forEach((p, i) => {
            p.hit = Math.max(0, p.hit - dt * 3);
            p.cool = Math.max(0, p.cool - dt);
            // a hand entering the circle plays it once
            S.pokers.forEach((h) => {
              const key = h.id + ':' + i, inn = Math.hypot(h.x - p.x, h.y - p.y) < p.r * 1.25;
              if (inn && !inside.has(key) && p.cool <= 0) play(p, i);
              if (inn) inside.add(key); else inside.delete(key);
            });
            const next = mode === 'song' && !busy && SONG[pos] === i;
            const s = p.r * (1 + p.hit * 0.25 + (next ? 0.08 * Math.sin(now / 120) : 0));
            const gr = ctx.createRadialGradient(p.x - s * 0.3, p.y - s * 0.3, s * 0.1, p.x, p.y, s * 1.05);
            gr.addColorStop(0, 'rgba(255,255,255,.95)');
            gr.addColorStop(0.5, `rgba(${p.c},.85)`);
            gr.addColorStop(1, `rgba(${p.c},.25)`);
            ctx.fillStyle = gr;
            ctx.beginPath(); ctx.arc(p.x, p.y, s, 0, Math.PI * 2); ctx.fill();
            if (next) {
              ctx.strokeStyle = 'rgba(255,255,255,.95)';
              ctx.lineWidth = 6;
              ctx.beginPath(); ctx.arc(p.x, p.y, s + 10 + 4 * Math.sin(now / 150), 0, Math.PI * 2); ctx.stroke();
            }
            const es = s * 1.15;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(now / 300 + i) * 0.12 + p.hit * 0.3);
            ctx.drawImage(FX.emojiImg(p.e), -es / 2, -es / 2, es, es);
            ctx.restore();
          });
        },
      });
      const poke = g.idle(9000, () => { if (cam.mode !== 'start') g.say(mode === 'song' ? 'المس الحيوان الذي يلمع!' : 'المس الحيوانات بيديك لتغني!'); });
    },
  });
})();
