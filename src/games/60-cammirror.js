/* 60 — المرآة السحرية: a magic mirror that dresses the child up — crown, bunny ears, cat face, sunglasses,
   flower crown, party hat, lion mane, moustache, space helmet. Raise a hand (or tap) for the next one. */
(() => {
  const { el, FX, Sound } = App;
  App.style(`.g-cammirror .mo-ask{top:auto;bottom:calc(var(--bot) + 1vmin)}
.g-cammirror .cm-shot{position:absolute;z-index:7;bottom:calc(var(--bot) + 1vmin);inset-inline-end:max(3vmin,env(safe-area-inset-right,0px));width:clamp(60px,13vmin,112px);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-size:clamp(30px,6.6vmin,58px);line-height:1;background:#fff;box-shadow:0 .9vmin 0 rgba(42,20,80,.28),0 0 0 .8vmin rgba(255,255,255,.4)}
.g-cammirror .cm-shot:active{transform:scale(.93)}
.g-cammirror .cm-n{position:absolute;z-index:8;left:50%;top:44%;transform:translate(-50%,-50%);font-weight:800;font-size:34vmin;line-height:1;color:#fff;text-shadow:0 1vmin 0 rgba(42,20,80,.4),0 0 6vmin rgba(42,20,80,.5);pointer-events:none}`);

  // every accessory draws in "face units": origin between the eyes, x to the child's right on screen,
  // y down, u = distance between the eyes
  const emoji = (ctx, e, x, y, s, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(FX.emojiImg(e), -s / 2, -s / 2, s, s); ctx.restore(); };
  const ITEMS = [
    { n: 'تاج', draw(c, u) { emoji(c, '👑', 0, -2.55 * u, 2.9 * u); } },
    {
      n: 'أذنا أرنب',
      draw(c, u) {
        [-1, 1].forEach((s) => {
          c.save(); c.translate(s * 0.85 * u, -3.0 * u); c.rotate(s * 0.18);
          c.fillStyle = '#fff'; c.strokeStyle = 'rgba(120,90,140,.5)'; c.lineWidth = u * 0.06;
          c.beginPath(); c.ellipse(0, 0, 0.5 * u, 1.55 * u, 0, 0, Math.PI * 2); c.fill(); c.stroke();
          c.fillStyle = '#ffb3cf';
          c.beginPath(); c.ellipse(0, 0.1 * u, 0.26 * u, 1.15 * u, 0, 0, Math.PI * 2); c.fill();
          c.restore();
        });
      },
    },
    {
      n: 'وجه قطة',
      draw(c, u) {
        [-1, 1].forEach((s) => {
          c.fillStyle = '#ffcf7a';
          c.beginPath(); c.moveTo(s * 0.55 * u, -1.75 * u); c.lineTo(s * 1.55 * u, -3.0 * u); c.lineTo(s * 1.75 * u, -1.45 * u); c.closePath(); c.fill();
          c.fillStyle = '#ffa6c1';
          c.beginPath(); c.moveTo(s * 0.85 * u, -1.8 * u); c.lineTo(s * 1.5 * u, -2.6 * u); c.lineTo(s * 1.6 * u, -1.65 * u); c.closePath(); c.fill();
          c.strokeStyle = 'rgba(60,40,50,.75)'; c.lineWidth = u * 0.06; c.lineCap = 'round';
          [[1.25, 1.1, 2.5, 0.85], [1.25, 1.32, 2.55, 1.4]].forEach(([a, b, d, e]) => { c.beginPath(); c.moveTo(s * a * u, b * u); c.lineTo(s * d * u, e * u); c.stroke(); });
        });
        c.fillStyle = '#ff7fa8';
        c.beginPath(); c.moveTo(-0.22 * u, 0.98 * u); c.lineTo(0.22 * u, 0.98 * u); c.lineTo(0, 1.25 * u); c.closePath(); c.fill();
      },
    },
    { n: 'نظارة شمسية', draw(c, u) { emoji(c, '🕶️', 0, 0.12 * u, 2.6 * u); } },
    {
      n: 'إكليل زهور',
      draw(c, u) {
        const F = ['🌸', '🌼', '🌷', '🌺', '🌸', '🌼', '🌷'];
        F.forEach((f, i) => { const a = -0.95 + (i / (F.length - 1)) * 1.9; emoji(c, f, Math.sin(a) * 2.2 * u, -Math.cos(a) * 2.2 * u - 0.15 * u, 1.0 * u, a * 0.4); });
      },
    },
    {
      n: 'قبعة حفلة',
      draw(c, u) {
        c.save(); c.translate(0, -1.9 * u); c.rotate(-0.08);
        const gr = c.createLinearGradient(-u, 0, u, 0); gr.addColorStop(0, '#ff5fa2'); gr.addColorStop(1, '#ffb347');
        c.fillStyle = gr;
        c.beginPath(); c.moveTo(-1.0 * u, 0); c.lineTo(1.0 * u, 0); c.lineTo(0, -2.7 * u); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.18 * u;
        [0.55, 1.2, 1.85].forEach((h) => { const w = 1.0 * (1 - h / 2.7); c.beginPath(); c.moveTo(-w * u, -h * u); c.lineTo(w * u, -h * u); c.stroke(); });
        c.fillStyle = '#7fd7ff'; c.beginPath(); c.arc(0, -2.75 * u, 0.32 * u, 0, Math.PI * 2); c.fill();
        c.restore();
      },
    },
    {
      n: 'أسد',
      draw(c, u) {
        // a mane around the face, leaving the face itself visible
        c.save(); c.translate(0, 0.9 * u);
        const outer = new Path2D();
        for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI * 2, r = (i % 2 ? 3.0 : 3.5) * u; i ? outer.lineTo(Math.cos(a) * r, Math.sin(a) * r * 1.08) : outer.moveTo(Math.cos(a) * r, Math.sin(a) * r * 1.08); }
        outer.closePath();
        outer.ellipse(0, 0, 1.95 * u, 2.25 * u, 0, 0, Math.PI * 2);
        const gr = c.createRadialGradient(0, 0, 1.9 * u, 0, 0, 3.5 * u); gr.addColorStop(0, '#d9822b'); gr.addColorStop(1, '#f5b544');
        c.fillStyle = gr; c.fill(outer, 'evenodd');
        c.restore();
        [-1, 1].forEach((s) => { c.fillStyle = '#c96f1f'; c.beginPath(); c.arc(s * 1.55 * u, -1.65 * u, 0.48 * u, 0, Math.PI * 2); c.fill(); });
      },
    },
    {
      n: 'شارب',
      draw(c, u) {
        c.save(); c.translate(0, 1.5 * u); c.fillStyle = '#3b2a20';
        c.beginPath();
        c.moveTo(0, -0.1 * u);
        c.bezierCurveTo(-0.4 * u, -0.45 * u, -1.2 * u, -0.25 * u, -1.35 * u, 0.15 * u);
        c.bezierCurveTo(-1.0 * u, 0.0, -0.45 * u, 0.25 * u, 0, 0.05 * u);
        c.bezierCurveTo(0.45 * u, 0.25 * u, 1.0 * u, 0.0, 1.35 * u, 0.15 * u);
        c.bezierCurveTo(1.2 * u, -0.25 * u, 0.4 * u, -0.45 * u, 0, -0.1 * u);
        c.fill(); c.restore();
      },
    },
    {
      n: 'خوذة فضاء',
      draw(c, u) {
        c.save(); c.translate(0, 0.85 * u);
        c.strokeStyle = 'rgba(235,240,255,.95)'; c.lineWidth = 0.42 * u;
        c.beginPath(); c.arc(0, 0, 2.75 * u, 0, Math.PI * 2); c.stroke();
        c.fillStyle = 'rgba(160,200,255,.18)'; c.beginPath(); c.arc(0, 0, 2.55 * u, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.22 * u; c.lineCap = 'round';
        c.beginPath(); c.arc(0, 0, 2.15 * u, Math.PI * 1.12, Math.PI * 1.4); c.stroke();
        c.restore();
        emoji(c, '⭐', 2.6 * u, -1.8 * u, 0.8 * u);
      },
    },
  ];

  App.register({
    id: 'cammirror',
    name: 'المرآة السحرية',
    emoji: '👑',
    colors: ['#ffe9a8', '#ffc83d', '#d99a00'],
    bg: 'linear-gradient(180deg,#4a2a7a,#a85bc4)',
    cat: 'camera',
    rank: 3,
    start(g) {
      let idx = 0, cool = 0, changes = 0, shown = 0, posing = false;
      const wasUp = new Map();
      const ask = el('button', 'mo-ask', '<span class="ic">✋</span><span class="t">ارفع يدك!</span>');
      g.root.append(ask);
      ask.addEventListener('click', () => { Sound.tap(); nextItem(); });

      // the camera button: three, two, one … and the picture goes into the album (it stays on this device)
      const snap = el('button', 'cm-shot', '📸');
      snap.setAttribute('aria-label', 'صوّرني');
      snap.hidden = true;
      g.root.append(snap);
      snap.addEventListener('click', () => {
        if (posing || !g.alive) return;
        posing = true;
        Sound.tap();
        poke();
        const n = el('div', 'cm-n');
        g.root.append(n);
        [3, 2, 1].forEach((k, i) => g.timeout(() => { n.textContent = App.arNum(k); App.popIn(n); Sound.note(520 + i * 90, 0.2); g.say(App.NUMS[k]); }, 100 + i * 950));
        g.timeout(() => {
          n.remove();
          const cv = cam.shot();
          if (!cv) { posing = false; return; }
          App.Girls.photo(g, { W: cam.S.W, H: cam.S.H, dpr: cam.dpr }, { src: [cv], rect: { x: 0, y: 0, w: cam.S.W, h: cam.S.H }, text: 'صورة رائعة!', then: () => { posing = false; } });
        }, 3050);
      });

      function nextItem() {
        if (cool > 0 || posing) return;
        cool = 1.1;
        idx = (idx + 1) % ITEMS.length;
        changes++;
        shown = 0;
        Sound.sparkle();
        Sound.whoosh();
        g.say(`${ITEMS[idx].n}!`);
        ask.querySelector('.t').textContent = ITEMS[idx].n;
        if (changes % 5 === 0) { const r = g.root.getBoundingClientRect(); App.reward(r.left + r.width / 2, r.top + r.height / 2); }
        poke();
      }
      const cam = App.Motion.start(g, {
        needPose: true,
        touch: false,
        hands: false,
        onReady(mode) {
          ask.querySelector('.t').textContent = ITEMS[idx].n;
          snap.hidden = mode === 'touch';
          if (!snap.hidden) App.popIn(snap, 900);
          g.say(mode === 'touch' ? 'المس الشاشة لتغيّر!' : 'انظر إلى المرآة السحرية! ارفع يدك');
        },
        onFrame(dt, S, ctx) {
          cool = Math.max(0, cool - dt);
          shown += dt;
          (S.mode === 'pose' ? S.people : []).forEach((P) => {
          const L = P.lm, eL = L[2], eR = L[5], nose = L[0];
          if (P.ok && eL && eR && nose) {
            const u = Math.max(8, Math.hypot(eR.x - eL.x, eR.y - eL.y));
            const ang = Math.atan2(eR.y - eL.y, eR.x - eL.x);
            ctx.save();
            ctx.translate((eL.x + eR.x) / 2, (eL.y + eR.y) / 2);
            ctx.rotate(ang);
            // pop-in for a fresh accessory
            const k = Math.min(1, shown / 0.35), z = k < 1 ? 0.6 + 0.5 * Math.sin(k * Math.PI * 0.8) : 1;
            ctx.scale(z, z);
            ITEMS[idx].draw(ctx, u);
            ctx.restore();
          }
          });
          // a raised hand (not held up) changes the accessory — anyone's
          let raised = false;
          (S.mode === 'pose' ? S.people : []).forEach((P) => {
            const up = !!(P.is && P.is.handUp);
            if (up && !wasUp.get(P.pid)) raised = true;
            wasUp.set(P.pid, up);
          });
          if (raised) nextItem();
          if (S.touches.length && cool <= 0) nextItem();
        },
      });
      const poke = g.idle(10000, () => { if (cam.mode !== 'start') g.say(cam.mode === 'touch' ? 'المس الشاشة لتغيّر!' : 'ارفع يدك!'); });
    },
  });
})();
