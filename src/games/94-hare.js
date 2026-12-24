/* 94 — الأرنب والسلحفاة: the fast hare sleeps, the slow tortoise keeps walking — the child takes every step with her. */
(() => {
  const { Sound, Doll, Girls: G, Story } = App;
  const { TAU, clamp, lerp, star } = Doll.util, { lg, rr, PAINT: P } = G, { Toy, Tortoise, forest, tree, zzz } = Story;

  const vest = (c) => { c.beginPath(); c.moveTo(-40, 92); c.quadraticCurveTo(-78, 160, -66, 214); c.lineTo(-22, 220); c.quadraticCurveTo(-30, 150, -6, 98); c.lineTo(6, 98); c.quadraticCurveTo(30, 150, 22, 220); c.lineTo(66, 214); c.quadraticCurveTo(78, 160, 40, 92); c.closePath(); c.fillStyle = '#ff6b57'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#a8321f'; c.lineJoin = 'round'; c.stroke(); };
  const field = (c, S) => forest(c, S, { open: 1 });
  function track(c, S) { forest(c, S, { open: 1, sky: ['#8fdcff', '#dff7ff', '#fff6d2'] }); const k = S.k, y = S.gy; c.fillStyle = '#e9b98a'; c.fillRect(0, y - 26 * k, S.W, 92 * k); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 5 * k; for (const d of [-26, 66]) { c.beginPath(); c.moveTo(0, y + d * k); c.lineTo(S.W, y + d * k); c.stroke(); } c.setLineDash([34 * k, 24 * k]); c.beginPath(); c.moveTo(0, y + 20 * k); c.lineTo(S.W, y + 20 * k); c.stroke(); c.setLineDash([]); }
  function flag(c, x, t, s = 1) { c.save(); c.translate(x, 0); c.scale(s, s); rr(c, -6, -300, 12, 304, 5); c.fillStyle = '#c98b52'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#6f4420'; c.stroke(); const w = 120, h = 80; for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const a = (q) => Math.sin(t * 4 - q * 0.9) * 6 * (q / 6); c.fillStyle = (i + j) % 2 ? '#2f2f45' : '#fff'; c.beginPath(); c.moveTo(6 + (i * w) / 6, -298 + (j * h) / 4 + a(i)); c.lineTo(6 + ((i + 1) * w) / 6, -298 + (j * h) / 4 + a(i + 1)); c.lineTo(6 + ((i + 1) * w) / 6, -298 + ((j + 1) * h) / 4 + a(i + 1)); c.lineTo(6 + (i * w) / 6, -298 + ((j + 1) * h) / 4 + a(i)); c.closePath(); c.fill(); } c.restore(); }
  function arch(c, x, text) { for (const s of [-1, 1]) { rr(c, x + s * 118 - 11, -330, 22, 332, 8); c.fillStyle = s < 0 ? '#ff7fa8' : '#5b9df0'; c.fill(); c.lineWidth = 5; c.strokeStyle = '#5b2a5e'; c.stroke(); } rr(c, x - 146, -388, 292, 74, 18); c.fillStyle = '#ffd84a'; c.fill(); c.stroke(); c.fillStyle = '#7a3d12'; c.font = '800 44px "Baloo Bhaijaan 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, x, -349); }
  const medal = (c, x, y, r, t) => { c.save(); c.translate(x, y); c.lineJoin = 'round'; for (const s of [-1, 1]) { c.save(); c.rotate(s * 0.35); c.fillStyle = s < 0 ? '#f0415f' : '#3f8df0'; c.fillRect(-r * 0.3, -r * 2, r * 0.6, r * 1.6); c.restore(); } c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fillStyle = lg(c, 0, -r, 0, r, '#fff0a0', '#ffc02e'); c.fill(); c.lineWidth = r * 0.14; c.strokeStyle = '#b87308'; c.stroke(); star(c, 0, 0, r * 0.6, 0.5, 5, Math.sin(t * 2) * 0.1); c.fillStyle = '#fff'; c.fill(); c.lineWidth = r * 0.08; c.stroke(); c.restore(); };
  const animals = ['bear', 'cat', 'panda', 'koala'];
  const fans = (st) => animals.map((k, i) => { const a = new Toy('bear', 0.36, { noShade: 1 }); a.o = G.GUESTS.find((x) => x.k === k); a.x = st.X([-232, -160, 95, 158][i]); a.y = -56; a.rest = 'cheer'; return a; });
  const draw = (c, st, t, ...ks) => ks.forEach((k) => st.A[k].draw(c, t));

  Story.make({
    id: 'hare', name: 'الأرنب والسلحفاة', title: 'الأرنب والسلحفاة', emoji: '🐢', colors: ['#d9f7b8', '#7ecb5a', '#3c8a35'], bg: '#c9f2c0', rank: 2, back: field,
    cast(st) { st.A = { hare: new Toy('hare', 0.72, { voice: 1.2, wear: { neck: vest } }), tort: new Tortoise(0.86, { voice: 0.88 }) }; },
    cover: { set(st) { const { hare, tort } = st.A; hare.x = st.X(-140); tort.x = st.X(110); hare.rest = 'wave'; }, draw(c, st, t) { draw(c, st, t, 'hare', 'tort'); } },
    pages: [
      { // fast and slow
        say: 'كان الأرنب سريعاً جداً، وكانت السلحفاة بطيئة جداً. المس الأرنب، ثم المس السلحفاة!', ask: 'المس الأرنب والسلحفاة!', wait: 2600,
        set(st) { const { hare, tort } = st.A; hare.hide = 0; hare.y = -30; hare.x = st.X(-150); tort.x = st.X(56); tort.y = 34; hare.rest = tort.rest = ''; },
        hot(st) { const { hare, tort } = st.A; return [
          { x: st.X(-150), y: -260, r: 96, on() { Sound.whoosh(); st.tell(null, 'الأرنب يركض بسرعة!'); st.walk(hare, st.X(420), 0.5, () => { hare.x = st.X(-420); st.walk(hare, st.X(-150), 0.6, () => hare.act('laugh', 1.5)); }); } },
          { x: st.X(56) + 14, y: -50, r: 110, on() { st.tell(null, 'السلحفاة تمشي ببطء.'); st.walk(tort, st.X(98), 3); [0, 700, 1400, 2100].forEach((ms) => st.after(() => Sound.tone({ freq: 210, dur: 0.09, vol: 0.12, type: 'triangle' }), ms)); } }]; },
        draw(c, st, t) { draw(c, st, t, 'hare', 'tort'); },
      },
      { // the bet, and three, two, one
        back: track, say: 'قال الأرنب: أنا أسرع منكِ! فقالت السلحفاة: هيا نتسابق! المس العلم ثلاث مرات ليبدأ السباق!', ask: 'المس العلم!', wait: 2200,
        set(st) { const { hare, tort } = st.A; hare.x = st.X(-190); hare.y = -8; tort.x = st.X(-150); tort.y = 58; hare.act('laugh', 3); },
        hot: (st) => [{ x: st.X(142) + 60, y: -255, r: 92, times: 3, on(_, h, n) { st.tell(null, ['ثلاثة', 'اثنان', 'واحد! انطلقا!'][n - 1]); Sound.tone({ freq: n < 3 ? 440 : 880, dur: n < 3 ? 0.18 : 0.6, vol: 0.18 }); if (n === 3) { const { hare, tort } = st.A; Sound.whoosh(); st.walk(hare, st.X(430), 1); st.walk(tort, st.X(-90), 3.4); } } }],
        draw(c, st, t) { flag(c, st.X(142), t); draw(c, st, t, 'hare', 'tort'); },
      },
      { // the hare takes a nap
        back: track, say: 'سبق الأرنب السلحفاة، وصار بعيداً جداً. ثم قال: سأنام قليلاً تحت الشجرة! المس الأرنب لينام!', ask: 'المس الأرنب!', wait: 3000,
        set(st) { const { hare, tort } = st.A; hare.x = st.X(-330); hare.y = -8; hare.hide = 0; hare.rest = ''; st.walk(hare, st.X(70), 1.5); tort.x = st.X(-420); tort.y = 58; },
        hot: (st) => [{ x: st.X(70), y: -230, r: 104, on() { const { hare } = st.A; hare.move = null; hare.x = st.X(96); hare.sit = 1; hare.rest = 'sleep'; st.v.z = 1; st.tell(null, 'نام الأرنب!'); [0.4, 1.7, 3].forEach((d) => { Sound.noise({ dur: 0.6, vol: 0.09, freq: 260, sweep: 170, q: 1.4, delay: d }); Sound.tone({ freq: 900, slide: 1300, dur: 0.3, vol: 0.035, delay: d + 0.75 }); }); } }],
        draw(c, st, t) { tree(c, st.X(170), -20, 470, '#5cbf6c', '#43a55a'); draw(c, st, t, 'hare'); if (st.v.z) zzz(c, st.X(140), -310, t, 1.2); },
      },
      { // step by step
        back: track, say: 'أما السلحفاة فلم تتوقف. خطوة، ثم خطوة، ثم خطوة! المسها لتمشي، ولا توقظ الأرنب!', ask: 'المس السلحفاة لتمشي!', wait: 1500,
        set(st) { const { hare, tort } = st.A; hare.x = st.X(40); hare.y = -14; hare.sit = 1; hare.rest = 'sleep'; tort.x = st.X(-215); tort.y = 62; st.v.n = 0; },
        hot(st) { const { tort } = st.A, h = { get x() { return tort.x + 10; }, y: -20, r: 104, times: 6, quiet: 1, on(_, q, n) { st.walk(tort, st.X(-215 + n * 61), 0.7); st.v.n = n; for (const d of [0, 0.32]) Sound.tone({ freq: 200 + n * 14, dur: 0.09, vol: 0.13, type: 'triangle', delay: d }); G.chime([60, 62, 64, 65, 67, 72][n - 1], 0.12, 0.1); st.tell(null, n === 3 ? 'ششش! الأرنب نائم!' : App.NUMS[n]); } }; return [h]; },
        draw(c, st, t) { tree(c, st.X(120), -20, 470, '#5cbf6c', '#43a55a'); draw(c, st, t, 'hare'); zzz(c, st.X(84), -290, t, 1.1); draw(c, st, t, 'tort'); },
      },
      { // the finish
        back: track, say: 'استيقظ الأرنب، وركض بسرعة! لكن السلحفاة قريبة من خط النهاية. المسها لتصل!', ask: 'المس السلحفاة!', wait: 3400,
        set(st) { const { hare, tort } = st.A; hare.sit = 0; hare.rest = ''; hare.x = st.X(-330); hare.y = -8; tort.x = st.X(-190); tort.y = 58; st.v.f = fans(st); st.walk(hare, st.X(-250), 7); },
        hot(st) { const { hare, tort } = st.A; return [{ get x() { return tort.x + 10; }, y: -20, r: 108, times: 4, quiet: 1, on(_, q, n) { st.walk(tort, st.X(-190 + n * 71), 0.6); Sound.tone({ freq: 220 + n * 30, dur: 0.1, vol: 0.14, type: 'triangle' }); G.chime([64, 67, 71, 76][n - 1], 0.14, 0.1); if (n === 4) st.after(() => { st.v.won = 1; Sound.win(); App.FX.confetti(90); tort.act('cheer', 4); st.tell(null, 'وصلت السلحفاة أولاً! فازت السلحفاة!'); st.walk(hare, st.X(-40), 1, () => hare.act('wow', 3)); }, 650); else st.tell(null, App.NUMS[n]); } }]; },
        tick(dt, st) { st.v.f.forEach((a) => a.step(dt, st.t + a.i, st)); },
        draw(c, st, t) { st.v.f.forEach((a) => a.draw(c, t)); arch(c, st.X(126), App.lang === 'en' ? 'FINISH' : 'النهاية'); draw(c, st, t, 'hare', 'tort'); },
      },
      { // the medal, and friends
        say: 'فازت السلحفاة لأنها لم تتوقف! المس الميدالية لتلبسها السلحفاة!', ask: 'المس الميدالية!', wait: 2400, rest: 2600,
        set(st) { const { hare, tort } = st.A; hare.x = st.X(-170); hare.y = -6; hare.rest = ''; hare.lookX = 0.7; tort.x = st.X(60); tort.y = -78; st.v.m = 0; st.v.on = 0; },
        hot: (st) => [{ x: st.X(-20), y: -360, r: 84, on() { st.v.on = 1; Sound.good(); st.tell(null, 'مبارك يا سلحفاة!'); st.A.tort.act('cheer', 6); } }],
        end(st) { st.A.hare.rest = 'cheer'; st.tell(st.A.hare, 'أحسنتِ يا صديقتي! لن أنام في السباق مرة أخرى!'); },
        tick(dt, st) { st.v.m += (st.v.on - st.v.m) * Math.min(1, dt * 5); },
        draw(c, st, t) {
          const x = st.X(60); for (const [a, b, h, n] of [[x - 12, 300, 82, '1']]) { rr(c, a - b / 2, -h, b, h + 6, 12); c.fillStyle = lg(c, 0, -h, 0, 0, '#ffd84a', '#f0a52a'); c.fill(); c.lineWidth = 6; c.strokeStyle = '#9a5a10'; c.stroke(); c.fillStyle = '#fff'; c.font = '800 60px "Baloo Bhaijaan 2",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(App.lang === 'en' ? n : '١', a, -h / 2 + 6); }
          draw(c, st, t, 'hare', 'tort'); const tr = st.A.tort, e = st.v.m, X = lerp(st.X(-20), tr.x + 112, e), Y = lerp(-360 + Math.sin(t * 2.5) * 10, tr.y - 62 - tr.hop * tr.f, e); medal(c, X, Y, lerp(46, 26, e), t);
        },
      },
    ],
  });
})();
