/* 20 — أين الأكثر؟ : two plates on a seesaw; tap the one with more (or fewer), then watch it tip and count */
(() => {
  const { el, pick, rand, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-moreless .ml-scene{position:absolute;top:calc(var(--top) + clamp(60px,11.5vmin,104px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-moreless .ml-rig{position:relative;width:var(--bw);height:var(--rh);flex:none}
.g-moreless .ml-ground{position:absolute;left:12%;right:12%;bottom:calc(var(--bw)*-.015);height:calc(var(--bw)*.05);border-radius:50%;background:radial-gradient(ellipse at 50% 35%,#9be688,#5cc455 70%);box-shadow:0 .6vmin 0 #3f9a3a}
.g-moreless .ml-stand{position:absolute;left:50%;bottom:0;width:calc(var(--bw)*.2);height:var(--sh);margin-left:calc(var(--bw)*-.1);background:linear-gradient(90deg,#b8692c,#f0a95f 45%,#c97a3a);clip-path:polygon(50% 0,100% 100%,0 100%);border-radius:0 0 1vmin 1vmin}
.g-moreless .ml-beam{position:absolute;left:0;bottom:calc(var(--sh) - var(--bt) * .3);width:var(--bw);height:var(--bt);border-radius:999px;background:linear-gradient(#ffc061,#ff8a00);box-shadow:inset 0 .4vmin 0 rgba(255,255,255,.45),0 .7vmin 0 #c96500;transform-origin:50% 50%;transition:transform 1.1s cubic-bezier(.34,1.45,.64,1)}
.g-moreless .ml-pivot{position:absolute;left:50%;top:50%;width:calc(var(--bt)*2);height:calc(var(--bt)*2);margin:calc(var(--bt)*-1) 0 0 calc(var(--bt)*-1);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#ffd23f 45%,#d99a00 100%);box-shadow:0 .4vmin 0 rgba(0,0,0,.2)}
.g-moreless .ml-plate{position:absolute;bottom:calc(100% - var(--bt) * .2);width:var(--pw);height:var(--ph);transform-origin:50% 100%;transition:transform 1.1s cubic-bezier(.34,1.45,.64,1);cursor:pointer}
.g-moreless .ml-plate.l{left:calc(var(--bw)*.01)}
.g-moreless .ml-plate.r{right:calc(var(--bw)*.01)}
.g-moreless .ml-in{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transform-origin:50% 100%}
.g-moreless .ml-items{display:flex;flex-wrap:wrap-reverse;justify-content:center;align-content:flex-start;margin-bottom:calc(var(--pw)*-.1 - var(--is)*.06);position:relative;z-index:1}
.g-moreless .ml-item{position:relative;width:var(--is);height:var(--is);display:grid;place-items:center;font-size:calc(var(--is)*.8);line-height:1}
.g-moreless .ml-item .v{display:block;filter:drop-shadow(0 .6vmin 0 rgba(42,34,87,.16));transition:transform .3s cubic-bezier(.34,1.56,.64,1),filter .3s}
.g-moreless .ml-item.lit .v{transform:scale(1.2);filter:drop-shadow(0 0 1.2vmin #fff3a0) drop-shadow(0 .6vmin 0 rgba(42,34,87,.16))}
.g-moreless .ml-tag{position:absolute;top:-14%;left:50%;min-width:46%;margin-left:-23%;padding:.08em .25em 0;border-radius:999px;background:#fff;color:#7a3fd0;font-weight:800;font-size:calc(var(--is)*.3);line-height:1.15;text-align:center;box-shadow:0 .4vmin 0 rgba(42,34,87,.18);opacity:0;transform:scale(.3);transition:transform .3s cubic-bezier(.34,1.56,.64,1),opacity .2s}
.g-moreless .ml-item.lit .ml-tag{opacity:1;transform:scale(1)}
.g-moreless .ml-dish{position:relative;width:100%;height:calc(var(--pw)*.2);border-radius:50%;background:radial-gradient(ellipse 70% 55% at 50% 38%,#fff 0 60%,var(--rim) 62% 100%);box-shadow:0 .8vmin 0 rgba(42,34,87,.18);display:grid;place-items:center}
.g-moreless .ml-plate.r .ml-dish{--rim:#ff8fc7}
.g-moreless .ml-plate.l .ml-dish{--rim:#7cc0ff}
.g-moreless .ml-cnt{position:absolute;left:50%;top:62%;width:calc(var(--pw)*.24);height:calc(var(--pw)*.24);margin-left:calc(var(--pw)*-.12);border-radius:50%;display:grid;place-items:center;background:#fff;color:#2a2257;font-size:calc(var(--pw)*.17);font-weight:800;line-height:1;padding-top:.1em;box-shadow:0 0 0 calc(var(--pw)*.018) var(--rim),0 .6vmin 0 calc(var(--pw)*.018) rgba(42,34,87,.2);opacity:0;transform:scale(.2);transition:transform .35s cubic-bezier(.34,1.56,.64,1),opacity .2s;z-index:2}
.g-moreless .ml-cnt.on{opacity:1;transform:scale(1)}
.g-moreless .ml-plate.good .ml-dish{box-shadow:0 0 0 1vmin #ffd23f,0 1.4vmin 0 .4vmin #e0a800,0 0 6vmin 1.5vmin rgba(255,210,63,.75)}
.g-moreless .ml-plate.jig .ml-item .v{animation:ml-jig .5s ease}
@keyframes ml-jig{30%{transform:translateY(-18%) rotate(-8deg)}60%{transform:translateY(4%) rotate(6deg)}}
`);

  const ITEMS = ['🍎', '🍓', '🍪', '🍩', '🍊', '🧁', '🐥', '⭐', '🎈', '🥕', '🍋', '🐞', '🍌', '🐟'];
  const PAIRS = [
    [[1, 4], [1, 5], [2, 5], [1, 3], [2, 6], [1, 6]],
    [[2, 4], [1, 3], [3, 5], [2, 5], [3, 6], [1, 2]],
    [[3, 4], [2, 3], [4, 5], [5, 6], [1, 2], [2, 4], [3, 5]],
  ];
  const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5];
  const TILT = 9;

  App.register({
    id: 'moreless',
    name: 'أين الأكثر؟',
    emoji: '⚖️',
    colors: ['#ff9ec7', '#ff5fa2', '#c93877'],
    bg: 'radial-gradient(ellipse 90% 30% at 50% 100%,#c8f2b4 0 60%,transparent 61%),linear-gradient(180deg,#ffd9ec 0%,#fff3d9 100%)',
    cat: 'numbers',
    start(g) {
      const SET = 5;
      const L = App.Learn.start(g);
      let streak = 0, dot = false, busy = true, revealed = false, mode = 'more', item = null, lastItem = null, askT = null;
      let cnt = { r: 1, l: 2 };

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const scene = el('div', 'ml-scene');
      const rig = el('div', 'ml-rig', '<div class="ml-ground"></div><div class="ml-stand"></div><div class="ml-beam"><div class="ml-pivot"></div></div>');
      const beam = rig.querySelector('.ml-beam');
      scene.append(rig);
      g.root.append(scene, q);

      const plates = {};
      ['r', 'l'].forEach((side) => {
        const p = el('div', `ml-plate ${side}`, '<div class="ml-in"><div class="ml-items"></div><div class="ml-dish"><b class="ml-cnt"></b></div></div>');
        p.setAttribute('role', 'button');
        beam.append(p);
        p.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(side); });
        plates[side] = { p, inn: p.firstChild, items: p.querySelector('.ml-items'), badge: p.querySelector('.ml-cnt'), nodes: [] };
      });
      const other = (s) => (s === 'r' ? 'l' : 'r');
      const answer = () => {
        const more = cnt.r > cnt.l ? 'r' : 'l';
        return mode === 'more' ? more : other(more);
      };
      const qText = () => (mode === 'more' ? 'أين الأكثر؟' : 'أين الأقل؟');
      const ask = (L.repeat = () => g.say(qText()));

      function tilt(d) {
        beam.style.transform = `rotate(${d}deg)`;
        plates.r.p.style.transform = plates.l.p.style.transform = `rotate(${-d}deg)`;
      }

      // pick the bigger of: 2 items per row (tall plates, phones) or 3 per row (wide screens)
      function sizeIt() {
        const W = scene.clientWidth, H = scene.clientHeight;
        if (!W || !H) return;
        const M = Math.max(cnt.r, cnt.l);
        const bw = Math.max(200, Math.min(W, 940, H / 0.62));
        const pw = bw * 0.45, bt = Math.max(10, bw * 0.026), sh = bw * 0.15, tip = bw * 0.08;
        const fixed = sh + bt + tip + pw * 0.2;
        let best = null;
        for (const ipr of [2, 3]) {
          const rows = Math.ceil(M / ipr);
          const is = Math.min(pw / (ipr + 0.35), ((H - fixed) / rows) * 0.92, 132);
          if (!best || is > best.is) best = { ipr, rows, is };
        }
        const is = Math.max(26, best.is);
        const ph = best.rows * is + pw * 0.2 + is * 0.15;
        const rh = Math.min(H, sh + bt + ph + tip);
        const s = rig.style;
        s.setProperty('--bw', bw + 'px'); s.setProperty('--pw', pw + 'px'); s.setProperty('--bt', bt + 'px');
        s.setProperty('--sh', sh + 'px'); s.setProperty('--ph', ph + 'px'); s.setProperty('--rh', rh + 'px');
        s.setProperty('--is', is + 'px');
        ['r', 'l'].forEach((side) => {
          const n = cnt[side];
          const per = n === 4 ? 2 : Math.min(best.ipr, n);
          plates[side].items.style.width = per * is + 1 + 'px';
        });
      }

      function fill(side, delay) {
        const P = plates[side];
        P.items.innerHTML = '';
        P.badge.classList.remove('on');
        P.badge.textContent = arNum(cnt[side]);
        P.p.classList.remove('good', 'jig');
        P.inn.classList.remove('pulse');
        P.nodes = [];
        for (let i = 0; i < cnt[side]; i++) {
          const n = el('div', 'ml-item', `<span class="v">${item}</span><b class="ml-tag">${arNum(i + 1)}</b>`);
          P.items.append(n);
          App.popIn(n, delay + i * 90);
          P.nodes.push(n);
        }
      }

      function next() {
        busy = true; revealed = false;
        tilt(0);
        L.ask();
        const tier = L.step < 3 ? 0 : L.step < 6 ? 1 : 2;
        let [a, b] = pick(PAIRS[tier]);
        if (Math.random() < 0.5) [a, b] = [b, a];
        cnt = { r: a, l: b };
        mode = L.step >= 5 && Math.random() < 0.45 ? 'less' : 'more';
        item = pick(ITEMS.filter((i) => i !== lastItem));
        lastItem = item;
        sizeIt();
        fill('r', 150);
        fill('l', 350);
        q.querySelector('.t').textContent = qText();
        Sound.whoosh();
        g.timeout(() => { busy = false; ask(); }, 700);
      }

      function thunk() {
        Sound.tone({ freq: 230, slide: 110, dur: 0.32, type: 'triangle', vol: 0.32 });
        Sound.noise({ dur: 0.16, vol: 0.3, freq: 320, type: 'lowpass' });
        Sound.tone({ freq: 520, slide: 600, dur: 0.5, type: 'sine', vol: 0.05, delay: 0.05 });
      }

      function light(side, i) {
        const n = plates[side].nodes[i];
        if (!n) return;
        n.classList.add('lit');
        Sound.note(SCALE[i % SCALE.length], 0.28);
        g.say(NUMS[i + 1], { rate: 1 });
        const c = App.center(n.getBoundingClientRect());
        FX.sparkle(c.x, c.y - 10);
      }

      // the seesaw tips to the heavier plate, then both plates are counted aloud (right one first)
      function reveal(done) {
        const heavy = cnt.r > cnt.l ? 'r' : 'l';
        let t = 500;
        g.timeout(() => {
          tilt(heavy === 'r' ? TILT : -TILT);
          thunk();
          plates.r.p.classList.add('jig');
          plates.l.p.classList.add('jig');
        }, t);
        t += 1200;
        ['r', 'l'].forEach((side) => {
          for (let i = 0; i < cnt[side]; i++) {
            g.timeout(() => light(side, i), t);
            t += 600;
          }
          g.timeout(() => { plates[side].badge.classList.add('on'); Sound.pick(); }, t - 250);
          t += 450;
        });
        g.timeout(() => {
          const big = Math.max(cnt.r, cnt.l), small = Math.min(cnt.r, cnt.l);
          g.say(mode === 'more' ? `${NUMS[big]} أكثر من ${NUMS[small]}!` : `${NUMS[small]} أقل من ${NUMS[big]}!`);
          plates[answer()].p.classList.add('good');
          const c = App.center(plates[answer()].p.getBoundingClientRect());
          FX.burst(c.x, c.y, { count: 22, speed: 420 });
        }, t);
        g.timeout(done, t + 2300);
      }

      function success() {
        if (dot) streak++;
        g.progress(streak, SET);
        if (streak >= SET) {
          streak = 0;
          g.timeout(() => g.celebrate({ emoji: '⚖️', then: () => { g.progress(0, SET); next(); } }), 300);
        } else {
          g.timeout(next, 400);
        }
      }

      function choose(side) {
        if (busy) return;
        poke();
        if (askT) { g.clear(askT); askT = null; }
        const P = plates[side];
        const right = side === answer();
        if (revealed) {
          // after a mistake the seesaw already showed the answer: one more tap on it to continue
          if (right) {
            busy = true;
            P.inn.classList.remove('pulse');
            Sound.good();
            const c = App.center(P.p.getBoundingClientRect());
            FX.burst(c.x, c.y, { count: 26 });
            g.say(g.cheer());
            g.timeout(success, 1300);
          } else {
            Sound.oops();
            App.anim(P.inn, 'shake', 550);
            askT = g.timeout(ask, 1200);
          }
          return;
        }
        busy = true;
        dot = false;
        if (right) {
          dot = L.good();
          P.p.classList.add('good');
          Sound.good();
          const c = App.center(P.p.getBoundingClientRect());
          FX.burst(c.x, c.y, { count: 30 });
          FX.floatUp(c.x, c.y, ['⭐', '✨'], 2);
          g.say(`${g.cheer()} لنعدّ!`);
          reveal(success);
        } else {
          L.bad();
          Sound.oops();
          App.anim(P.inn, 'shake', 550);
          g.say(mode === 'more' ? 'هذا أقل! لنعدّ معاً' : 'هذا أكثر! لنعدّ معاً');
          reveal(() => {
            revealed = true;
            busy = false;
            plates[answer()].inn.classList.add('pulse');
            ask();
          });
        }
      }

      const poke = g.idle(8000, () => {
        if (busy) return;
        ask();
        if (revealed) plates[answer()].inn.classList.add('pulse');
        else App.anim(q.querySelector('.t'), 'pulse', 900);
      });

      q.addEventListener('click', () => { Sound.tap(); ask(); });
      g.onResize(sizeIt);
      g.progress(0, SET);
      tilt(0);
      next();
      // a tiny wobble now and then while waiting, so the seesaw feels alive
      g.interval(() => {
        if (busy || revealed) return;
        const d = rand(-1.6, 1.6);
        tilt(d);
        g.timeout(() => { if (!busy && !revealed) tilt(0); }, 700);
      }, 4200);
    },
  });
})();
