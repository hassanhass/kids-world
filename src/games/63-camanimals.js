/* 63 — قلّد الحيوانات: move like the animal on the card — jump like a rabbit, flap like a bird, stretch like a
   giraffe, be small like a mouse, spread your wings like an eagle, clap like a monkey, sleep still like a
   bear. The camera checks the move; the animal cheers. */
(() => {
  const { el, pick, Sound, FX } = App;

  App.style(`
.g-camanimals .an-card{position:absolute;z-index:6;top:calc(var(--top) + 1vmin);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:2.2vmin;padding:1.4vmin 3vmin 1.4vmin 2.2vmin;border-radius:5vmin;background:rgba(255,255,255,.94);box-shadow:0 1vmin 0 rgba(42,34,87,.15),0 2.4vmin 5vmin rgba(42,34,87,.2);max-width:94%}
.g-camanimals .an-card .em{font-size:clamp(48px,11vmin,104px);line-height:1;display:block}
.g-camanimals .an-card .col{display:flex;flex-direction:column}
.g-camanimals .an-card .tx{display:block;font-weight:800;font-size:clamp(20px,4.4vmin,40px);line-height:1.3;color:#2a2257}
.g-camanimals .an-card .bar{display:block;height:1.6vmin;min-height:8px;border-radius:999px;background:#e9e4ff;overflow:hidden;margin-top:1vmin}
.g-camanimals .an-card .bar i{display:block;height:100%;width:0;border-radius:999px;background:linear-gradient(90deg,#ffd23f,#ff8fd1);transition:width .15s}
.g-camanimals .an-card.jump .em{animation:camanimals-jump .7s ease-in-out infinite}
.g-camanimals .an-card.flap .em{animation:camanimals-flap .45s ease-in-out infinite}
.g-camanimals .an-card.up .em{animation:camanimals-up 1.2s ease-in-out infinite}
.g-camanimals .an-card.crouch .em{animation:camanimals-down 1.2s ease-in-out infinite}
.g-camanimals .an-card.wide .em{animation:camanimals-wide 1.2s ease-in-out infinite}
.g-camanimals .an-card.clap .em{animation:camanimals-clap .4s ease-in-out infinite}
.g-camanimals .an-card.still .em{animation:camanimals-sleep 2.4s ease-in-out infinite}
.g-camanimals .an-card.win .em{animation:camanimals-win .6s ease-in-out 3}
@keyframes camanimals-jump{50%{transform:translateY(-35%)}}
@keyframes camanimals-flap{50%{transform:rotate(-14deg) translateY(-8%)}}
@keyframes camanimals-up{50%{transform:scaleY(1.25) translateY(-10%)}}
@keyframes camanimals-down{50%{transform:scale(.7) translateY(18%)}}
@keyframes camanimals-wide{50%{transform:scaleX(1.3)}}
@keyframes camanimals-clap{50%{transform:scale(.9) rotate(6deg)}}
@keyframes camanimals-sleep{50%{transform:scale(.96) rotate(-4deg);opacity:.8}}
@keyframes camanimals-win{25%{transform:rotate(-15deg) scale(1.25)}75%{transform:rotate(15deg) scale(1.25)}}
`);

  // act: what the camera looks for. need: how many times (count moves) or how long, in seconds (hold moves).
  // hint: how to do it, said when the child has not managed yet.
  const MOVES = [
    { e: '🐰', n: 'الأرنب', act: 'jump', need: 3, say: 'اقفز مثل الأرنب!', hint: 'اقفز بقدميك… هوب، هوب!', x: null },
    { e: '🐦', n: 'العصفور', act: 'flap', need: 3, say: 'رفرف بجناحيك مثل العصفور!', hint: 'حرّك يديك للأعلى وللأسفل!', x: 'bird' },
    { e: '🦒', n: 'الزرافة', act: 'handUp', anim: 'up', need: 1, say: 'ارفع يديك عالياً مثل الزرافة!', hint: 'ارفع يديك فوق رأسك!', x: null },
    { e: '🐭', n: 'الفأر', act: 'crouch', need: 1, say: 'كن صغيراً مثل الفأر!', hint: 'انزل للأسفل واجلس صغيراً!', x: null },
    { e: '🦅', n: 'النسر', act: 'wide', need: 1, say: 'افتح جناحيك مثل النسر!', hint: 'افتح يديك للجانبين!', x: null },
    { e: '🐵', n: 'القرد', act: 'clap', need: 3, say: 'صفّق مثل القرد!', hint: 'صفّق بيديك أمامك!', x: 'monkey' },
    { e: '🐻', n: 'الدب', act: 'still', need: 2, say: 'الدب نائم… لا تتحرك!', hint: 'قف مثل التمثال… ششش!', x: null },
    { e: '🐸', n: 'الضفدع', act: 'jump', need: 2, say: 'اقفز مثل الضفدع!', hint: 'اقفز بقدميك… هوب، هوب!', x: 'frog' },
  ];
  const COUNT = { jump: 'jump', flap: 'flap', clap: 'clap' };
  // a child who cannot manage a move is never left stuck: after HINT seconds they hear how to do it, after
  // EASY the move needs less, and after EFFORT any real try counts
  const HINT = 7, EASY = 15, EFFORT = 25;

  App.register({
    id: 'camanimals',
    name: 'قلّد الحيوانات',
    emoji: '🦒',
    colors: ['#ffe0a3', '#ffb347', '#d07a12'],
    bg: 'linear-gradient(180deg,#2d6a4f,#95d5b2)',
    cat: 'camera',
    rank: 6,
    start(g) {
      let A = null, last = null, prog = 0, done = 0, busy = false, tCard = 0, said = 0, tryT = 0;
      const card = el('button', 'an-card', '<span class="em"></span><span class="col"><span class="tx"></span><span class="bar"><i></i></span></span>');
      g.root.append(card);
      card.addEventListener('click', () => {
        if (!A || busy) return;
        Sound.tap();
        if (cam.mode === 'touch') win(); else g.say(tCard > HINT ? A.hint : A.say);
      });

      function next() {
        A = pick(MOVES.filter((m) => m !== last));
        last = A;
        prog = 0; busy = false; tCard = 0; said = 0; tryT = 0;
        card.className = 'an-card ' + (A.anim || A.act);
        card.querySelector('.em').textContent = A.e;
        card.querySelector('.tx').textContent = A.say;
        card.querySelector('.bar i').style.width = '0%';
        App.popIn(card);
        g.say(A.say);
      }
      function win() {
        busy = true;
        done++;
        card.className = 'an-card win';
        card.querySelector('.bar i').style.width = '100%';
        Sound.good();
        if (A.x) g.timeout(() => App.SFX.play(A.x), 250);
        const r = card.getBoundingClientRect();
        FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 36 });
        g.say(g.cheer());
        g.progress(done % 5 || (done ? 5 : 0), 5);
        if (done % 5 === 0) g.timeout(() => g.celebrate({ emoji: A.e, then: next }), 1400);
        else g.timeout(next, 2200);
      }

      const cam = App.Motion.start(g, {
        // the whole body (to the knees) matters only for jumping and crouching
        body: () => !!A && (A.act === 'jump' || A.act === 'crouch'),
        needPose: true,
        onReady(mode) { next(); if (mode === 'touch') g.timeout(() => g.say('المس البطاقة!'), 2500); },
        onFrame(dt, S) {
          if (!A || busy || S.mode !== 'pose') return;
          if (S.ok) tCard += dt;
          const a = A.act, easy = tCard > EASY;
          const need = COUNT[a] ? (easy ? Math.max(1, A.need - 1) : A.need) : easy ? A.need * 0.6 : A.need;
          if (COUNT[a]) { if (S.events[a]) { prog += 1; Sound.blip(660 + prog * 120, 0.1); } }
          else if (a === 'still') prog = S.ok ? Math.min(S.stillT || 0, tCard) : 0;
          else if (S.is[a]) prog += dt;
          else prog = Math.max(0, prog - dt * 0.5);
          // a real try: moving for a moment (or, for the bear, calming down)
          tryT = a === 'still' ? Math.min(S.stillT || 0, tCard) : S.energy > 0.25 ? tryT + dt : Math.max(0, tryT - dt * 0.5);
          let f = prog / need;
          if (tCard > EFFORT) f = Math.max(f, tryT / (a === 'still' ? 0.8 : 1.5));
          card.querySelector('.bar i').style.width = Math.min(100, f * 100) + '%';
          if (f >= 1) { win(); return; }
          // voice: how to do it, then encouragement
          if (said < 1 && tCard > HINT) { said = 1; g.say(A.hint); }
          else if (said < 2 && tCard > EASY + 1) { said = 2; g.say(A.say); }
          else if (said < 3 && tCard > EFFORT) { said = 3; g.say(a === 'still' ? 'ششش… لا تتحرك!' : 'هيا… تحرّك، أنت تستطيع!'); }
        },
      });
      // touch mode: remind now and then
      g.idle(9000, () => { if (A && !busy && cam.mode === 'touch') g.say(A.say); });
    },
  });
})();
