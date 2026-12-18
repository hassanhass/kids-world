/* 59 — النافذة الضبابية: the mirror is covered in frost. Wave your hands to wipe it — you appear, and an
   animal is hiding next to you. When the window is clear the animal says hello (its real voice). */
(() => {
  const { el, rand, pick, shuffle, Sound, FX } = App;
  const ANIMALS = [
    { e: '🐱', n: 'قطة', x: 'cat' }, { e: '🐶', n: 'كلب', x: 'dog' }, { e: '🐮', n: 'بقرة', x: 'cow' }, { e: '🦁', n: 'أسد', x: 'lion' },
    { e: '🐑', n: 'خروف', x: 'sheep' }, { e: '🦆', n: 'بطة', x: 'duck' }, { e: '🐔', n: 'دجاجة', x: 'hen' }, { e: '🐸', n: 'ضفدع', x: 'frog' },
    { e: '🐘', n: 'فيل', x: 'elephant' }, { e: '🐴', n: 'حصان', x: 'horse' }, { e: '🐵', n: 'قرد', x: 'monkey' }, { e: '🦉', n: 'بومة', x: 'owl' },
  ];
  const K = 4; // fog is kept at a quarter of the screen size: soft edges for free

  App.register({
    id: 'camwindow',
    name: 'النافذة الضبابية',
    emoji: '🪟',
    colors: ['#d9f1ff', '#8fd0ff', '#4a9fe0'],
    bg: 'linear-gradient(180deg,#2c4a86,#6aa7e8)',
    cat: 'camera',
    rank: 2,
    start(g) {
      let order = shuffle(ANIMALS), idx = 0, A = null, ax = 0, ay = 0, clear = 0, check = 0, busy = false, found = 0, fogA = 1, revealT = 0;
      let FW = 1, FH = 1, sw = 0, sh = 0;
      const fog = document.createElement('canvas');
      const fx = fog.getContext('2d', { willReadFrequently: true });
      const ask = el('button', 'mo-ask', '<span class="ic">👋</span><span class="t">امسح النافذة بيديك!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); g.say('امسح النافذة بيديك!'); });

      function paintFog() {
        fx.globalCompositeOperation = 'source-over';
        fx.clearRect(0, 0, FW, FH);
        const gr = fx.createLinearGradient(0, 0, 0, FH);
        gr.addColorStop(0, 'rgba(235,246,255,.97)');
        gr.addColorStop(1, 'rgba(205,228,250,.97)');
        fx.fillStyle = gr;
        fx.fillRect(0, 0, FW, FH);
        // frost speckles and a few snowflakes painted into the fog
        for (let i = 0; i < 260; i++) {
          fx.fillStyle = `rgba(255,255,255,${rand(0.4, 0.9)})`;
          fx.beginPath(); fx.arc(rand(0, FW), rand(0, FH), rand(0.4, 1.6), 0, Math.PI * 2); fx.fill();
        }
        fx.font = `${Math.round(Math.min(FW, FH) * 0.09)}px sans-serif`;
        fx.textAlign = 'center';
        fx.fillStyle = 'rgba(170,205,240,.55)';
        for (let i = 0; i < 7; i++) fx.fillText('❄', rand(0, FW), rand(0, FH));
      }
      function setup(S) {
        if (sw === S.W && sh === S.H) return;
        sw = S.W; sh = S.H;
        FW = Math.ceil(S.W / K); FH = Math.ceil(S.H / K);
        fog.width = FW; fog.height = FH;
        paintFog();
      }
      function next(S) {
        A = order[idx++ % order.length];
        if (idx % order.length === 0) order = shuffle(ANIMALS);
        ax = rand(0.2, 0.8) * S.W;
        ay = rand(0.4, 0.72) * S.H;
        busy = false; clear = 0;
        paintFog();
        fogA = 0;
        g.progress(0, 0);
      }
      function wipe(x, y, r) {
        fx.globalCompositeOperation = 'destination-out';
        const gx = x / K, gy = y / K, gr = r / K;
        const grd = fx.createRadialGradient(gx, gy, 0, gx, gy, gr);
        grd.addColorStop(0, 'rgba(0,0,0,1)');
        grd.addColorStop(0.6, 'rgba(0,0,0,.85)');
        grd.addColorStop(1, 'rgba(0,0,0,0)');
        fx.fillStyle = grd;
        fx.beginPath(); fx.arc(gx, gy, gr, 0, Math.PI * 2); fx.fill();
        fx.globalCompositeOperation = 'source-over';
      }
      function measure() {
        const d = fx.getImageData(0, 0, FW, FH).data;
        let a = 0;
        for (let i = 3; i < d.length; i += 16) a += d[i];
        return 1 - a / (255 * (d.length / 16));
      }
      let lastSqueak = 0;
      function reveal() {
        busy = true;
        revealT = 0;
        found++;
        Sound.sparkle();
        const r = g.root.getBoundingClientRect();
        FX.burst(r.left + ax, r.top + ay, { count: 40, speed: 600 });
        g.timeout(() => {
          const d = App.SFX.play(A.x);
          g.timeout(() => g.say(`${A.n}!`), d ? d * 1000 + 100 : 0);
        }, 500);
        g.timeout(() => App.addStar(r.left + ax, r.top + ay), 1400);
        g.timeout(() => {
          if (found % 3 === 0) g.celebrate({ emoji: A.e, text: 'نافذة نظيفة!', say: 'رائع! نظّفت النافذة', then: () => { next(cam.S); g.say('نافذة جديدة!'); } });
          else { next(cam.S); g.say('من يختبئ هنا؟'); }
        }, 3200);
      }

      const cam = App.Motion.start(g, {
        onReady() { g.say('امسح النافذة بيديك!'); },
        onFrame(dt, S, ctx, now) {
          setup(S);
          if (!A) next(S);
          // the hidden animal (under the fog)
          const m = Math.min(S.W, S.H), size = m * (busy ? 0.3 + 0.04 * Math.sin(revealT * 8) : 0.28);
          if (busy) revealT += dt;
          const bob = Math.sin(now / 400) * m * 0.01;
          ctx.drawImage(FX.emojiImg(A.e), ax - size / 2, ay - size / 2 + bob, size, size);
          if (!busy) {
            const R = Math.max(60, (S.scale || m * 0.2) * 1.0);
            let wiped = false;
            S.pokers.forEach((p) => { if (p.touch || p.motion || p.speed > 0.4) { wipe(p.x, p.y, p.touch ? m * 0.11 : R); wiped = true; } });
            if (S.mode !== 'touch') {
              // waving anywhere wipes a little: forgiving for small arms
              const step = m / 9;
              for (let y = step / 2; y < S.H; y += step) for (let x = step / 2; x < S.W; x += step) if (S.motionAt(x, y, step / 2) > 0.55) { wipe(x, y, step * 0.75); wiped = true; }
            }
            if (wiped && now - lastSqueak > 160) { lastSqueak = now; Sound.noise({ dur: 0.1, vol: 0.05, freq: rand(2500, 4200), q: 3 }); poke(); }
            check += dt;
            if (check > 0.35) {
              check = 0;
              clear = measure();
              g.progress(Math.min(10, Math.round(clear / 0.058)), 10);
              if (clear > 0.58) reveal();
            }
          }
          // the fog fades in when a new window starts and melts away when the animal is found
          fogA += ((busy ? 0 : 1) - fogA) * Math.min(1, dt * (busy ? 2.5 : 1.6));
          ctx.globalAlpha = fogA;
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(fog, 0, 0, S.W, S.H);
          ctx.globalAlpha = 1;
        },
      });
      const poke = g.idle(9000, () => { if (cam.mode !== 'start' && !busy) g.say('امسح النافذة بيديك!'); });
    },
  });
})();
