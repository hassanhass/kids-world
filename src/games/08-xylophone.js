/* 8 — البيانو الملوّن: a rainbow xylophone; free play, or follow the glowing bar to play a tune */
(() => {
  const { el, Sound, FX } = App;

  App.style(`
.g-xylo .xy-songs{position:absolute;z-index:6;top:var(--top);left:50%;transform:translateX(-50%);display:flex;gap:1.6vmin;padding:1vmin 1.6vmin;background:rgba(255,255,255,.18);border-radius:999px}
.g-xylo .xy-song{width:clamp(48px,9.5vmin,84px);aspect-ratio:1;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:clamp(24px,5vmin,44px);line-height:1;box-shadow:0 .7vmin 0 rgba(0,0,0,.25);transition:transform .15s}
.g-xylo .xy-song.on{background:#ffd23f;box-shadow:0 0 0 .6vmin #fff,0 .7vmin 0 .6vmin rgba(0,0,0,.25);transform:scale(1.08)}
.g-xylo .xy-song:active{transform:scale(.92)}
.g-xylo .xy-frame{position:absolute;top:calc(var(--top) + clamp(62px,12vmin,104px));bottom:var(--bot);left:var(--side);right:var(--side);border-radius:4vmin;background:linear-gradient(#8a5a33,#6b3f1f);box-shadow:inset 0 .8vmin 0 rgba(255,255,255,.15),0 1.4vmin 0 #4a2a12,0 2.4vmin 4vmin rgba(0,0,0,.35);padding:2.4vmin}
.g-xylo .xy-bars{position:relative;width:100%;height:100%;display:flex;flex-direction:row;align-items:center;justify-content:space-between;gap:1.4vmin;direction:ltr;touch-action:none}
.g-xylo .xy-bar{position:relative;flex:1;height:calc(94% - var(--k) * 36%);border-radius:2.4vmin;background:linear-gradient(90deg,rgba(255,255,255,.38),rgba(255,255,255,0) 38%,rgba(0,0,0,.14)),var(--c);box-shadow:0 1vmin 0 rgba(0,0,0,.3),inset 0 0 0 .4vmin rgba(255,255,255,.22);transition:transform .09s,filter .09s;touch-action:none}
.g-xylo .xy-bar::before,.g-xylo .xy-bar::after{content:"";position:absolute;left:50%;width:2.2vmin;height:2.2vmin;margin-left:-1.1vmin;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#b9b9c9)}
.g-xylo .xy-bar::before{top:7%}
.g-xylo .xy-bar::after{bottom:7%}
.g-xylo .xy-bar.hit{transform:scale(.94);filter:brightness(1.3) saturate(1.2)}
.g-xylo .xy-bar.next{animation:xy-glow .6s ease-in-out infinite alternate}
@keyframes xy-glow{to{box-shadow:0 1vmin 0 rgba(0,0,0,.3),0 0 0 1vmin #fff,0 0 5vmin 2vmin #fff}}
.g-xylo .xy-hand{position:absolute;z-index:4;font-size:clamp(40px,9vmin,90px);line-height:1;pointer-events:none;margin:-.5vmin 0 0 -3.8vmin;animation:xy-tap .8s ease-in-out infinite;filter:drop-shadow(0 1vmin 1vmin rgba(0,0,0,.35))}
@keyframes xy-tap{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.4vmin)}}
@media (orientation:portrait){
  .g-xylo .xy-bars{flex-direction:column}
  .g-xylo .xy-bar{height:auto;width:calc(96% - var(--k) * 38%)}
  .g-xylo .xy-bar::before,.g-xylo .xy-bar::after{top:50%;left:auto;margin:-1.1vmin 0 0}
  .g-xylo .xy-bar::before{left:5%}
  .g-xylo .xy-bar::after{right:5%;bottom:auto}
}
`);

  const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const COLORS = ['#ff4d5e', '#ff9a2e', '#ffd23a', '#3fd16a', '#22c3c3', '#3b8cff', '#7a5cff', '#ff6fbf'];
  const SONGS = [
    { e: '⭐', n: 'نجمة صغيرة', notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0], beats: [1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2] },
    { e: '🐑', n: 'الخروف الصغير', notes: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4], beats: [1.5, 0.5, 1, 1, 1, 1, 2, 1, 1, 2, 1, 1, 2] },
    { e: '🔔', n: 'الأجراس', notes: [0, 1, 2, 0, 0, 1, 2, 0, 2, 3, 4, 2, 3, 4], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 2, 1, 1, 2] },
    { e: '🎉', n: 'نشيد الفرح', notes: [2, 2, 3, 4, 4, 3, 2, 1, 0, 0, 1, 2, 2, 1, 1], beats: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1.5, 0.5, 2] },
  ];

  App.register({
    id: 'xylo',
    name: 'البيانو الملوّن',
    emoji: '🎹',
    colors: ['#cf85ff', '#a63fff', '#7420c4'],
    bg: 'radial-gradient(circle at 50% 0%,rgba(255,255,255,.25) 0,transparent 55%),linear-gradient(180deg,#3a2a7a 0%,#5b3aa8 55%,#7d4fc4 100%)',
    cat: 'music',
    start(g) {
      let mode = 'free', song = null, pos = 0;
      const songsBar = el('div', 'xy-songs');
      const frame = el('div', 'xy-frame');
      const barsEl = el('div', 'xy-bars');
      frame.append(barsEl);
      g.root.append(frame, songsBar);
      const hand = el('div', 'xy-hand', '👆');
      hand.hidden = true;
      g.root.append(hand);

      const bars = NOTES.map((f, i) => {
        const b = el('div', 'xy-bar');
        b.style.setProperty('--c', COLORS[i]);
        b.style.setProperty('--k', i / 7);
        b.dataset.i = i;
        barsEl.append(b);
        App.popIn(b, i * 60);
        return b;
      });

      const buttons = [{ e: '🎹', free: true }, ...SONGS].map((s) => {
        const b = el('button', 'xy-song', s.e);
        b.setAttribute('aria-label', s.free ? 'عزف حر' : s.n);
        b.addEventListener('click', () => (s.free ? freePlay() : chooseSong(s)));
        songsBar.append(b);
        return { s, b };
      });
      const mark = (s) => buttons.forEach((o) => o.b.classList.toggle('on', o.s === s || (s === null && o.s.free)));

      function strike(i, x, y, fromUser = true) {
        const b = bars[i];
        Sound.note(NOTES[i]);
        b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
        g.timeout(() => b.classList.remove('hit'), 140);
        const r = b.getBoundingClientRect();
        const px = x != null ? x : r.left + r.width / 2, py = y != null ? y : r.top + r.height / 2;
        FX.burst(px, py, { colors: [COLORS[i], '#ffffff'], count: 10, speed: 300, g: 200, life: [0.5, 0.9] });
        FX.floatUp(px, py, ['🎵', '🎶'], 1);
        if (fromUser && mode === 'play' && i === song.notes[pos]) {
          pos++;
          g.progress(pos, song.notes.length);
          if (pos >= song.notes.length) songDone();
          else guide();
        }
      }

      function guide() {
        bars.forEach((b) => b.classList.remove('next'));
        if (mode !== 'play') { hand.hidden = true; return; }
        const b = bars[song.notes[pos]];
        b.classList.add('next');
        const rr = g.root.getBoundingClientRect(), r = b.getBoundingClientRect();
        hand.style.left = r.left - rr.left + r.width / 2 + 'px';
        hand.style.top = r.top - rr.top + r.height * 0.55 + 'px';
        hand.hidden = false;
      }

      function freePlay() {
        mode = 'free'; song = null;
        mark(null);
        guide();
        g.progress(0, 0);
        Sound.tap();
        g.say('اعزف أي لون تحبه!');
      }

      function chooseSong(s) {
        mode = 'demo'; song = s; pos = 0;
        mark(s);
        guide();
        g.progress(0, s.notes.length);
        g.say(`لنعزف ${s.n}! استمع أولاً`);
        const beat = 430;
        let t = 1800;
        s.notes.forEach((n, k) => {
          g.timeout(() => { if (song === s && mode === 'demo') strike(n, null, null, false); }, t);
          t += s.beats[k] * beat;
        });
        g.timeout(() => {
          if (song !== s || mode !== 'demo') return;
          mode = 'play';
          g.say('دورك! اتبع الضوء');
          guide();
        }, t + 500);
      }

      function songDone() {
        mode = 'free';
        guide();
        g.celebrate({ emoji: song.e, text: 'عزف رائع!', say: 'واو! عزف رائع!', then: () => { g.progress(0, 0); mark(null); } });
        song = null;
      }

      // play by tapping or by sliding a finger across the bars
      const held = new Map();
      const barAt = (x, y) => {
        const t = document.elementFromPoint(x, y);
        return t && t.classList && t.classList.contains('xy-bar') ? +t.dataset.i : -1;
      };
      g.on(barsEl, 'pointerdown', (e) => {
        e.preventDefault();
        try { barsEl.releasePointerCapture(e.pointerId); } catch (_) {}
        const i = barAt(e.clientX, e.clientY);
        held.set(e.pointerId, i);
        if (i >= 0) strike(i, e.clientX, e.clientY);
      });
      g.on(barsEl, 'pointermove', (e) => {
        if (!held.has(e.pointerId)) return;
        const i = barAt(e.clientX, e.clientY);
        if (i >= 0 && i !== held.get(e.pointerId)) strike(i, e.clientX, e.clientY);
        held.set(e.pointerId, i);
      });
      const up = (e) => held.delete(e.pointerId);
      g.on(barsEl, 'pointerup', up);
      g.on(barsEl, 'pointercancel', up);
      g.on(barsEl, 'pointerleave', up);
      g.onResize(guide);

      mark(null);
      g.timeout(() => g.say('اعزف على الألوان! أو اختر أغنية من الأعلى'), 300);
    },
  });
})();
