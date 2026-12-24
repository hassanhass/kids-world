/* 40 — ما التالي؟ : a singing row of things (AB, AAB, ABB, ABC); choose what comes next */
(() => {
  const { el, pick, shuffle, Sound, FX } = App;

  App.style(`
.g-patterns{--qh:clamp(56px,11vmin,96px)}
.g-patterns .pt-row{position:absolute;top:calc(var(--top) + var(--qh));left:var(--side);right:var(--side);height:calc((100% - var(--top) - var(--qh) - var(--bot)) * .52);display:flex;align-items:center;justify-content:center}
.g-patterns .pt-track{position:relative;z-index:0;display:flex;align-items:center;gap:var(--gap);padding:calc(var(--is)*.14) calc(var(--is)*.2);border-radius:999px;background:rgba(255,255,255,.6);box-shadow:inset 0 .6vmin 0 rgba(255,255,255,.8),0 1vmin 0 rgba(42,34,87,.1),0 2vmin 4vmin rgba(42,34,87,.1)}
.g-patterns .pt-track::before{content:"";position:absolute;z-index:-1;left:calc(var(--is)*.5);right:calc(var(--is)*.5);top:50%;height:calc(var(--is)*.08);margin-top:calc(var(--is)*-.04);border-radius:9px;background:repeating-linear-gradient(90deg,#c9a2ff 0 calc(var(--is)*.18),#ffb3d9 calc(var(--is)*.18) calc(var(--is)*.36))}
.g-patterns .pt-track.out{animation:patterns-out .45s ease-in forwards}
.g-patterns .pt-item,.g-patterns .pt-slot{position:relative;width:var(--is);height:var(--is);flex:none;border-radius:50%;display:grid;place-items:center;line-height:1}
.g-patterns .pt-item{background:#fff;box-shadow:0 .7vmin 0 rgba(42,34,87,.13);font-size:calc(var(--is)*.64);cursor:pointer}
.g-patterns .pt-slot{background:rgba(255,255,255,.75);border:calc(var(--is)*.05) dashed #a66bff;color:#8a4dff;font-weight:800;font-size:calc(var(--is)*.56)}
.g-patterns .pt-slot span{display:block;animation:patterns-ask 1.3s ease-in-out infinite}
.g-patterns .pt-slot.wob{animation:patterns-wob .6s ease}
.g-patterns .pt-slot.filled{border-color:transparent;background:transparent}
.g-patterns .pt-slot.filled span{visibility:hidden}
.g-patterns .v{display:block;transform-origin:50% 85%}
.g-patterns .v svg{display:block;width:1.05em;height:1.05em;overflow:visible}
.g-patterns .pt-opts{position:absolute;left:var(--side);right:var(--side);bottom:var(--bot);height:calc((100% - var(--top) - var(--qh) - var(--bot)) * .46);display:flex;align-items:center;justify-content:center;gap:var(--ogap)}
.g-patterns .pt-opts.out{opacity:0;transition:opacity .35s}
.g-patterns .pt-opt{position:relative;width:var(--os);height:var(--os);flex:none;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:calc(var(--os)*.64);line-height:1;touch-action:none;cursor:grab;box-shadow:0 1.1vmin 0 rgba(42,34,87,.16),0 2vmin 3.6vmin rgba(42,34,87,.14);transition:opacity .3s}
.g-patterns .pt-opt.fade{opacity:.25}
.g-patterns .pt-opt .v{animation:patterns-bob 2.4s ease-in-out infinite;animation-delay:var(--d)}
.g-patterns .pt-opt.placed,.g-patterns .pt-opt.placed.fade{box-shadow:0 .7vmin 0 rgba(42,34,87,.13);opacity:1}
.g-patterns .pt-opt.placed .v,.g-patterns .pt-opt.dragging .v{animation:none}
.g-patterns .pt-opt.hint{box-shadow:0 0 0 1vmin #ffd23f,0 1.1vmin 0 1vmin #e0a800,0 2vmin 4vmin rgba(42,34,87,.2)}
.g-patterns .pt-opt.hint .v{animation:pulse .8s ease-in-out infinite}
.g-patterns .pt-item .v.sing,.g-patterns .pt-opt .v.sing{animation:patterns-sing .45s ease-out}
.g-patterns .pt-opt .v.shake{animation:shake .5s ease}
@keyframes patterns-sing{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-34%) scale(1.22,1.12)}70%{transform:translateY(0) scale(1.12,.88)}100%{transform:none}}
@keyframes patterns-ask{0%,100%{transform:rotate(-10deg) scale(1)}50%{transform:rotate(10deg) scale(1.12)}}
@keyframes patterns-wob{0%,100%{transform:scale(1)}30%{transform:scale(1.22)}60%{transform:scale(.92)}}
@keyframes patterns-bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6%) rotate(4deg)}}
@keyframes patterns-out{to{transform:translateY(-30%) scale(.85);opacity:0}}
`);

  // [emoji, name, feminine]
  const GROUPS = [
    [['🍎', 'تفاحة', 1], ['🍌', 'موزة', 1], ['🍇', 'عنب', 0], ['🍓', 'فراولة', 1], ['🍊', 'برتقالة', 1], ['🍉', 'بطيخة', 1], ['🍐', 'كمثرى', 1], ['🍒', 'كرز', 0]],
    [['🐶', 'كلب', 0], ['🐱', 'قطة', 1], ['🐰', 'أرنب', 0], ['🐸', 'ضفدع', 0], ['🐥', 'صوص', 0], ['🦁', 'أسد', 0], ['🐵', 'قرد', 0], ['🐼', 'باندا', 0]],
    [['⭐', 'نجمة', 1], ['🌙', 'قمر', 0], ['☀️', 'شمس', 1], ['☁️', 'غيمة', 1], ['🌈', 'قوس قزح', 0], ['🌸', 'زهرة', 1]],
    [['🎈', 'بالون', 0], ['⚽', 'كرة', 1], ['🚗', 'سيارة', 1], ['🚀', 'صاروخ', 0], ['🧸', 'دبدوب', 0], ['🪁', 'طائرة ورقية', 1]],
  ];
  function starPath() {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? 21 : 46;
      d += (i ? 'L' : 'M') + (50 + Math.cos(a) * rr).toFixed(1) + ' ' + (54 + Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  const SHAPES = [
    { n: 'دائرة', f: 1, d: 'M50 8 A42 42 0 1 1 49.9 8 Z' },
    { n: 'مربع', f: 0, d: 'M22 12 H78 Q88 12 88 22 V78 Q88 88 78 88 H22 Q12 88 12 78 V22 Q12 12 22 12 Z' },
    { n: 'مثلث', f: 0, d: 'M50 8 Q54 8 56 12 L93 84 Q95 91 88 91 H12 Q5 91 7 84 L44 12 Q46 8 50 8 Z' },
    { n: 'نجمة', f: 1, d: starPath() },
    { n: 'قلب', f: 0, d: 'M50 90 C22 70 5 52 5 31 C5 16 17 6 30 6 C39 6 46 11 50 19 C54 11 61 6 70 6 C83 6 95 16 95 31 C95 52 78 70 50 90 Z' },
  ];
  const COLORS = [
    { c: '#ff4d5e', d: '#c8233a', m: 'أحمر', f: 'حمراء' },
    { c: '#3b8cff', d: '#1c5fd0', m: 'أزرق', f: 'زرقاء' },
    { c: '#ffd23a', d: '#d99c00', m: 'أصفر', f: 'صفراء' },
    { c: '#3fd16a', d: '#1f9a45', m: 'أخضر', f: 'خضراء' },
    { c: '#a66bff', d: '#6f3fd0', m: 'بنفسجي', f: 'بنفسجية' },
    { c: '#ff9a2e', d: '#d4670a', m: 'برتقالي', f: 'برتقالية' },
  ];
  const shapeSVG = (sh, col) =>
    `<svg viewBox="0 0 100 100"><path d="${sh.d}" fill="${col.c}" stroke="${col.d}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="35" cy="32" rx="11" ry="6.5" fill="#fff" opacity=".45" transform="rotate(-25 35 32)"/></svg>`;
  const UNITS = { AB: [0, 1], AAB: [0, 0, 1], ABB: [0, 1, 1], ABC: [0, 1, 2] };
  const NOTES = [523.25, 783.99, 659.25, 1046.5];

  App.register({
    id: 'patterns',
    name: 'ما التالي؟',
    emoji: '🔁',
    colors: ['#c79bff', '#9a5cff', '#6b2fd0'],
    bg: 'radial-gradient(circle at 15% 85%,rgba(255,255,255,.45) 0 12%,transparent 30%),radial-gradient(circle at 85% 20%,rgba(255,255,255,.45) 0 10%,transparent 28%),linear-gradient(170deg,#ffe9f6 0%,#efe4ff 50%,#d9f1ff 100%)',
    cat: 'logic',
    start(g) {
      const SET = 5;
      const M = App.Learn.start(g);
      let dot = false, streak = 0, busy = true, idleN = 0, readTok = 0, first = true;
      let seq = [], items = [], answer = 0, rowItems = [], opts = [], slot = null, lastKey = '';

      const q = el('button', 'q-bubble', '<span>🔁</span><span class="t">ما التالي؟</span><span class="spk">🔊</span>');
      const row = el('div', 'pt-row');
      const track = el('div', 'pt-track');
      row.append(track);
      const tray = el('div', 'pt-opts');
      g.root.append(row, tray, q);

      M.repeat = () => g.say('ما التالي؟');
      function level() {
        const solved = M.step;
        if (solved < 5) return { types: ['AB'], n: 2, shapes: false };
        if (solved < 10) return { types: ['AB', 'AAB'], n: solved < 7 ? 2 : 3, shapes: true };
        if (solved < 15) return { types: ['AAB', 'ABB', 'AB'], n: 3, shapes: true };
        return { types: ['ABB', 'ABC', 'AAB', 'AB'], n: 3, shapes: true };
      }

      function makeItems(k, shapes) {
        if (shapes) {
          const mode = pick(['color', 'shape', 'both']);
          let shs, cols;
          if (mode === 'color') { const s = pick(SHAPES); shs = Array(k).fill(s); cols = shuffle(COLORS).slice(0, k); }
          else if (mode === 'shape') { const c = pick(COLORS); cols = Array(k).fill(c); shs = shuffle(SHAPES).slice(0, k); }
          else { shs = shuffle(SHAPES).slice(0, k); cols = shuffle(COLORS).slice(0, k); }
          return shs.map((sh, i) => ({ html: shapeSVG(sh, cols[i]), n: `${sh.n} ${sh.f ? cols[i].f : cols[i].m}`, f: sh.f }));
        }
        return shuffle(pick(GROUPS)).slice(0, k).map(([e, n, f]) => ({ html: e, n, f }));
      }

      function sizeIt() {
        const W = row.clientWidth, H = row.clientHeight, n = seq.length || 6;
        if (!W) return;
        const gap = Math.max(5, Math.min(W, H) * 0.022);
        const is = Math.max(40, Math.min((W - (n - 1) * gap) / (n + 0.45), H * 0.66, 150));
        row.style.setProperty('--is', is + 'px');
        row.style.setProperty('--gap', gap + 'px');
        const k = opts.length || 3, TW = tray.clientWidth, TH = tray.clientHeight;
        const os = Math.max(70, Math.min(TH * 0.74, (TW / k) * 0.72, 180));
        tray.style.setProperty('--os', os + 'px');
        tray.style.setProperty('--ogap', Math.min((TW - k * os) / (k + 1), os * 0.55) + 'px');
      }

      const singOne = (v, kind) => {
        v.classList.remove('sing'); void v.offsetWidth; v.classList.add('sing');
        Sound.note(NOTES[kind], 0.26);
      };

      // the row "reads itself" aloud with one note per kind, then the ❓ wobbles
      function readRow(step = 340) {
        const tok = ++readTok;
        rowItems.forEach((ri, i) => g.timeout(() => { if (tok === readTok) singOne(ri.v, ri.kind); }, i * step));
        g.timeout(() => {
          if (tok !== readTok || !slot || slot.classList.contains('filled')) return;
          App.anim(slot, 'wob', 600);
          Sound.tone({ freq: 700, slide: 1050, dur: 0.22, vol: 0.12, type: 'triangle' });
        }, rowItems.length * step);
        return rowItems.length * step;
      }

      function build() {
        busy = true; idleN = 0;
        readTok++;
        track.classList.remove('out');
        tray.classList.remove('out');
        track.innerHTML = '';
        tray.innerHTML = '';
        const lv = level();
        let type = 'AB', L = 6;
        for (let tries = 0; tries < 6; tries++) {
          type = pick(lv.types);
          L = type === 'AB' ? pick([5, 6]) : 6;
          if (type + L !== lastKey) break;
        }
        lastKey = type + L;
        const unit = UNITS[type];
        const kinds = Math.max(...unit) + 1;
        const shapes = lv.shapes && Math.random() < 0.4;
        items = makeItems(kinds + 1, shapes);
        seq = Array.from({ length: L }, (_, i) => unit[i % unit.length]);
        answer = seq[L - 1];

        rowItems = seq.slice(0, L - 1).map((kind, i) => {
          const node = el('div', 'pt-item', `<span class="v">${items[kind].html}</span>`);
          track.append(node);
          const ri = { kind, node, v: node.firstChild };
          node.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (!g.alive) return;
            poke();
            singOne(ri.v, kind);
            if (!busy) g.say(items[kind].n);
          });
          return ri;
        });
        slot = el('div', 'pt-slot', '<span>؟</span>');
        track.append(slot);

        let optKinds = [answer];
        for (let k = 0; k < kinds && optKinds.length < lv.n; k++) if (k !== answer) optKinds.push(k);
        if (optKinds.length < lv.n) optKinds.push(kinds);
        optKinds = shuffle(optKinds);
        opts = optKinds.map((kind, i) => {
          const node = el('div', 'pt-opt', `<span class="v">${items[kind].html}</span>`);
          node.style.setProperty('--d', -i * 0.5 + 's');
          node.setAttribute('aria-label', items[kind].n);
          tray.append(node);
          const o = { kind, node, v: node.firstChild, home: null };
          App.draggable(g, node, {
            lift: 1.1,
            onStart: () => {
              poke();
              o.home = App.center(node.getBoundingClientRect());
            },
            onDrop: (pt, st) => {
              if (busy) return false;
              const sr = slot.getBoundingClientRect(), sc = App.center(sr);
              const tap = !o.home || App.dist(pt, o.home) < 16;
              if (!tap && App.dist(pt, sc) > sr.width * 1.2 + 30) return false;
              return choose(o, st, sc, sr.width);
            },
          });
          return o;
        });
        sizeIt();

        // items arrive one by one, each with its own note
        const step = 330;
        rowItems.forEach((ri, i) => {
          App.popIn(ri.node, i * step);
          g.timeout(() => Sound.note(NOTES[ri.kind], 0.24), i * step + 120);
        });
        App.popIn(slot, rowItems.length * step);
        g.timeout(() => Sound.tone({ freq: 700, slide: 1050, dur: 0.22, vol: 0.12, type: 'triangle' }), rowItems.length * step + 120);
        opts.forEach((o, i) => App.popIn(o.v, rowItems.length * step + 250 + i * 120));
        g.timeout(() => {
          busy = false;
          M.ask();
          g.say(first ? 'انظر إلى الصف. ما التالي؟' : 'ما التالي؟');
          first = false;
          poke();
        }, rowItems.length * step + 350);
      }

      function choose(o, st, sc, sw) {
        const right = opts.find((x) => x.kind === answer);
        if (o.kind === answer) {
          busy = true;
          dot = M.good();
          readTok++;
          o.node.classList.remove('hint');
          o.node.classList.add('placed');
          st.snapTo(sc, sw / o.node.offsetWidth, 420);
          st.lock();
          slot.classList.add('filled');
          opts.forEach((x) => { if (x !== o) x.node.classList.add('fade'); });
          Sound.drop();
          g.timeout(() => sing(o), 480);
          return true;
        }
        const wrong = M.bad();
        Sound.oops();
        App.anim(o.v, 'shake', 550);
        const it = items[o.kind];
        g.say(`${it.f ? 'هذه' : 'هذا'} ${it.n}`);
        g.timeout(() => { if (!busy) readRow(); }, 1300);
        if (wrong >= 2 && right) right.node.classList.add('hint');
        return false;
      }

      // success: the whole row sings, one item after another
      function sing(o) {
        const all = [...rowItems, { kind: o.kind, v: o.v }];
        const step = 300;
        all.forEach((ri, i) =>
          g.timeout(() => {
            singOne(ri.v, ri.kind);
            const p = App.center(ri.v.getBoundingClientRect());
            FX.sparkle(p.x, p.y - 10);
            if (i % 2 === 0 || i === all.length - 1) FX.floatUp(p.x, p.y - 20, ['🎵', '🎶'], 1);
          }, i * step)
        );
        g.timeout(() => {
          Sound.good();
          const r = track.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 32 });
          if (dot) streak++;
          g.progress(streak, SET);
          g.say(g.cheer());
          if (streak >= SET) {
            streak = 0;
            g.timeout(() => g.celebrate({ emoji: '🎶', then: () => { g.progress(0, SET); next(); } }), 1200);
          } else {
            g.timeout(next, 1600);
          }
        }, all.length * step + 150);
      }

      function next() {
        busy = true;
        track.classList.add('out');
        tray.classList.add('out');
        g.timeout(build, 460);
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        idleN++;
        g.say('ما التالي؟');
        g.timeout(() => { if (!busy) readRow(); }, 900);
        if (idleN >= 2) {
          const right = opts.find((x) => x.kind === answer);
          if (right) right.node.classList.add('hint');
        }
      });

      q.addEventListener('click', () => {
        Sound.tap();
        g.say('ما التالي؟');
        if (!busy) g.timeout(() => readRow(), 700);
      });
      g.onResize(() => { if (!opts.some((o) => o.node.classList.contains('placed'))) sizeIt(); });
      g.progress(0, SET);
      g.timeout(build, 50);
    },
  });
})();
