/* 48 — التقط النجوم: stars and fruits drift down the night sky; move the bear's basket (or tap them) to catch and count to ten */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-stars .st-dots{position:absolute;inset:0;pointer-events:none}
.g-stars .st-dots i{position:absolute;border-radius:50%;background:#fff;animation:stars-tw 2.4s ease-in-out infinite alternate}
.g-stars .st-moon{position:absolute;top:calc(var(--top) + 1vmin);left:calc(var(--side) + 3vmin);width:13vmin;height:13vmin;border-radius:50%;box-shadow:inset -3.4vmin -1.6vmin 0 0 #fff3b8;transform:rotate(-18deg);filter:drop-shadow(0 0 2.6vmin rgba(255,243,184,.55));pointer-events:none}
.g-stars .st-shoot{position:absolute;top:22%;left:-20%;width:22vmin;height:.6vmin;border-radius:999px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff);opacity:0;pointer-events:none;animation:stars-shoot 11s linear infinite}
.g-stars .st-shoot.s2{top:34%;animation-delay:-5.5s;animation-duration:13s}
.g-stars .st-hill{position:absolute;border-radius:50%;pointer-events:none}
.g-stars .st-hill.h1{left:-25%;width:85%;bottom:-24vmin;height:48vmin;background:radial-gradient(ellipse at 50% 20%,#3a5ca8,#22356f 70%)}
.g-stars .st-hill.h2{right:-25%;width:90%;bottom:-28vmin;height:52vmin;background:radial-gradient(ellipse at 50% 20%,#2f4c94,#1b2a5c 70%)}
.g-stars .st-field{position:absolute;inset:0;pointer-events:none}
.g-stars .st-it{position:absolute;left:0;top:0;width:var(--s);height:var(--s);display:grid;place-items:center;font-size:calc(var(--s)*.82);line-height:1;pointer-events:auto;cursor:pointer;touch-action:none;will-change:transform}
.g-stars .st-it::after{content:"";position:absolute;inset:-18%}
.g-stars .st-it span{display:block;animation:stars-sway 2.2s ease-in-out infinite alternate;filter:drop-shadow(0 0 .9vmin rgba(255,255,255,.55))}
.g-stars .st-it.star span{animation:stars-twirl 2.6s ease-in-out infinite;filter:drop-shadow(0 0 1.4vmin rgba(255,214,70,.95))}
.g-stars .st-it.land{opacity:0;transition:opacity .6s}
.g-stars .st-it.land span{animation:none;transform:scale(.5) translateY(30%);transition:transform .6s}
.g-stars .st-bear{position:absolute;left:0;bottom:var(--bot);width:var(--bw);height:calc(var(--bw)*.98);pointer-events:none;will-change:transform}
.g-stars .st-face{position:absolute;left:50%;bottom:0;width:calc(var(--bw)*.56);height:calc(var(--bw)*.56);margin-left:calc(var(--bw)*-.28);display:grid;place-items:center;font-size:calc(var(--bw)*.5);line-height:1}
.g-stars .st-face span{display:block;transform-origin:50% 100%}
.g-stars .st-bear.walk .st-face span{animation:stars-waddle .3s ease-in-out infinite alternate}
.g-stars .st-bear.yay .st-face span{animation:stars-yay .5s cubic-bezier(.34,1.56,.64,1)}
.g-stars .st-basket{position:absolute;left:0;right:0;top:0;height:calc(var(--bw)*.5);transform-origin:50% 100%}
.g-stars .st-bear.yay .st-basket{animation:stars-catch .4s cubic-bezier(.34,1.56,.64,1)}
.g-stars .st-basket::before{content:"";position:absolute;left:2%;right:2%;top:0;height:calc(var(--bw)*.16);border-radius:50%;background:radial-gradient(ellipse at 50% 60%,#4a250a,#7a4518)}
.g-stars .st-pile{position:absolute;left:8%;right:8%;top:calc(var(--bw)*-.09);height:calc(var(--bw)*.22);display:flex;justify-content:center;align-items:flex-end;font-size:calc(var(--bw)*.17);line-height:1;direction:ltr}
.g-stars .st-pile span{display:block;margin:0 -1.5%;animation:stars-in .4s cubic-bezier(.34,1.56,.64,1)}
.g-stars .st-front{position:absolute;left:0;right:0;top:calc(var(--bw)*.07);bottom:0;border-radius:5% 5% 46% 46%/12% 12% 62% 62%;background:repeating-linear-gradient(45deg,rgba(80,35,0,.2) 0 5%,rgba(0,0,0,0) 5% 10%),repeating-linear-gradient(-45deg,rgba(255,235,200,.16) 0 5%,rgba(255,255,255,0) 5% 10%),linear-gradient(#e0a45a,#b06a27);box-shadow:inset 0 calc(var(--bw)*.04) 0 #f3c886,inset 0 calc(var(--bw)*-.03) 0 rgba(0,0,0,.18),0 calc(var(--bw)*.03) calc(var(--bw)*.06) rgba(0,0,0,.4)}
.g-stars .st-paw{position:absolute;bottom:2%;width:calc(var(--bw)*.17);height:calc(var(--bw)*.15);border-radius:50%;background:radial-gradient(circle at 40% 35%,#c08a58,#7a4a22);box-shadow:0 calc(var(--bw)*.012) 0 rgba(0,0,0,.25)}
.g-stars .st-paw.l{left:-5%}
.g-stars .st-paw.r{right:-5%}
.g-stars .st-q .bk{font-size:1em;line-height:1}
.g-stars .st-q .n{display:inline-block;min-width:1.1em;text-align:center;color:#5a4fd6}
.g-stars .st-q .n.bump{animation:bump .45s cubic-bezier(.34,1.56,.64,1)}
@keyframes stars-tw{from{opacity:.25}to{opacity:1}}
@keyframes stars-shoot{0%{transform:translate(0,0) rotate(18deg);opacity:0}2%{opacity:1}9%{transform:translate(140vw,46vmin) rotate(18deg);opacity:0}100%{transform:translate(140vw,46vmin) rotate(18deg);opacity:0}}
@keyframes stars-sway{from{transform:rotate(-10deg)}to{transform:rotate(10deg)}}
@keyframes stars-twirl{0%,100%{transform:rotate(-12deg) scale(1)}50%{transform:rotate(12deg) scale(1.12)}}
@keyframes stars-waddle{from{transform:rotate(-7deg) translateY(0)}to{transform:rotate(7deg) translateY(-4%)}}
@keyframes stars-yay{0%{transform:none}40%{transform:translateY(-14%) scale(1.1)}100%{transform:none}}
@keyframes stars-catch{0%{transform:none}35%{transform:scale(1.1,.86)}100%{transform:none}}
@keyframes stars-in{from{transform:translateY(-80%) scale(.3);opacity:0}to{transform:none;opacity:1}}
`);

  const STARS = ['⭐', '🌟', '⭐'];
  const FRUITS = ['🍎', '🍌', '🍇', '🍓', '🍊', '🍉', '🍒', '🍐', '🍑', '🥝'];
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51, 1567.98, 1760];
  const STAR_COLS = ['#ffd23f', '#fff3a6', '#ffffff', '#ffb703'];

  function flash(node, cls, ms) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    const key = '_t_' + cls;
    clearTimeout(node[key]);
    node[key] = setTimeout(() => node.classList.remove(cls), ms);
  }

  App.register({
    id: 'stars',
    name: 'التقط النجوم',
    emoji: '⭐',
    colors: ['#9c94ff', '#5a4fd6', '#3a2f9e'],
    bg: 'radial-gradient(circle at 75% 18%,rgba(140,120,255,.35) 0,rgba(140,120,255,0) 40%),linear-gradient(180deg,#0d1340 0%,#1f2766 45%,#3b3d96 80%,#5a4fb0 100%)',
    cat: 'music',
    start(g) {
      const SET = 10;
      let W = 0, H = 0, s = 80, bw = 200, rimY = 0, groundY = 0, bx = 0, tx = 0;
      let setN = 0, sets = 0, paused = false, now = 0, nextSpawn = 0.6, dragId = null, lastX = -1;
      const live = new Set();

      const poke = g.idle(8000, () => {
        if (paused) return;
        g.say('حرّك الدب ليلتقط النجوم!');
        let best = null;
        live.forEach((o) => { if (!o.fly && !o.land && (!best || o.y > best.y)) best = o; });
        if (best) App.handHint(g, basketEl, best.node);
      });

      // ----- scene -----
      g.root.insertAdjacentHTML('beforeend', '<div class="st-dots"></div><div class="st-shoot"></div><div class="st-shoot s2"></div><div class="st-moon"></div><div class="st-hill h1"></div><div class="st-hill h2"></div>');
      const dotsEl = g.root.querySelector('.st-dots');
      for (let i = 0; i < 46; i++) {
        const d = el('i');
        const sz = rand(1.5, 4.5);
        d.style.cssText = `left:${rand(0, 100).toFixed(1)}%;top:${rand(4, 72).toFixed(1)}%;width:${sz.toFixed(1)}px;height:${sz.toFixed(1)}px;animation-delay:${rand(-3, 0).toFixed(2)}s;animation-duration:${rand(1.4, 3.2).toFixed(2)}s`;
        dotsEl.append(d);
      }
      const bear = el('div', 'st-bear', '<div class="st-face"><span>🐻</span></div><div class="st-basket"><div class="st-pile"></div><div class="st-front"></div><i class="st-paw l"></i><i class="st-paw r"></i></div>');
      const field = el('div', 'st-field');
      const q = el('button', 'q-bubble st-q', '<span class="spk">🔊</span><span class="bk">🧺</span><b class="n"></b>');
      g.root.append(bear, field, q);
      const basketEl = bear.querySelector('.st-basket');
      const pile = bear.querySelector('.st-pile');
      const qN = q.querySelector('.n');

      function layout() {
        W = g.root.clientWidth; H = g.root.clientHeight;
        const m = Math.min(W, H);
        bw = Math.max(150, Math.min(W * 0.34, 270, H * 0.34));
        s = Math.max(60, Math.min(m * 0.13, 104));
        g.root.style.setProperty('--bw', bw + 'px');
        g.root.style.setProperty('--s', s + 'px');
        const rr = g.root.getBoundingClientRect();
        const br = bear.getBoundingClientRect();
        rimY = br.top - rr.top + bw * 0.07;
        groundY = br.bottom - rr.top - s * 0.35;
        tx = Math.max(bw / 2, Math.min(W - bw / 2, tx || W / 2));
        bx = Math.max(bw / 2, Math.min(W - bw / 2, bx || W / 2));
        placeBear();
      }
      function placeBear() { bear.style.transform = `translate3d(${(bx - bw / 2).toFixed(1)}px,0,0)`; }
      const clampX = (x) => Math.max(bw / 2, Math.min(W - bw / 2, x));

      function spawnItem() {
        const star = Math.random() < 0.58;
        const e = star ? pick(STARS) : pick(FRUITS);
        const node = el('div', 'st-it' + (star ? ' star' : ''), `<span>${e}</span>`);
        let x;
        for (let k = 0; k < 6; k++) {
          x = rand(s * 0.7, W - s * 0.7);
          if (lastX < 0 || Math.abs(x - lastX) > W * 0.2) break;
        }
        lastX = x;
        const top = App.topSpace() - g.root.getBoundingClientRect().top;
        const f = Math.min(1.3, 1 + sets * 0.06);
        const o = {
          e, star, node, x0: x, x, y: top - s * 0.2, t: 0,
          vy: ((groundY - top) / rand(6.2, 7.4)) * f,
          amp: rand(6, s * 0.3), f: rand(0.8, 1.5), ph: rand(0, 6), fly: null, land: false,
        };
        live.add(o);
        field.append(node);
        place(o);
        try { node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, easing: 'ease-out' }); } catch (_) {}
        node.addEventListener('pointerdown', (ev) => {
          ev.preventDefault();
          if (!g.alive || o.fly || o.land || !live.has(o)) return;
          poke();
          Sound.pick();
          o.fly = { t: 0, x0: o.x, y0: o.y };
        });
      }
      function place(o) { o.node.style.transform = `translate3d(${(o.x - s / 2).toFixed(1)}px,${(o.y - s / 2).toFixed(1)}px,0)`; }

      function land(o) {
        o.land = true;
        o.node.classList.add('land');
        const rr = g.root.getBoundingClientRect();
        for (let i = 0; i < 3; i++) FX.sparkle(rr.left + o.x, rr.top + o.y, o.star ? '#ffd23f' : '#ffffff');
        g.timeout(() => { o.node.remove(); live.delete(o); }, 650);
      }

      function caught(o) {
        live.delete(o);
        o.node.remove();
        if (paused) return;
        setN++;
        const f = NOTES[Math.min(setN - 1, NOTES.length - 1)];
        Sound.note(f, 0.3);
        Sound.tone({ freq: f * 2, dur: 0.3, vol: 0.06, delay: 0.06 });
        Sound.tone({ freq: f * 3, dur: 0.18, vol: 0.03, delay: 0.1 });
        const rr = g.root.getBoundingClientRect();
        const px = rr.left + bx, py = rr.top + rimY;
        FX.burst(px, py, { colors: o.star ? STAR_COLS : App.PALETTE, count: 18, speed: 380, g: 600, life: [0.5, 0.9] });
        FX.ring(px, py, o.star ? '#ffd23f' : '#ffffff', bw * 0.7);
        flash(bear, 'yay', 520);
        const sp = el('span', null, o.e);
        pile.append(sp);
        while (pile.children.length > 6) pile.firstChild.remove();
        qN.textContent = App.arNum(setN);
        flash(qN, 'bump', 460);
        g.progress(setN, SET);
        if (setN >= SET) {
          paused = true;
          g.timeout(() => {
            live.forEach((it) => {
              const r = it.node.getBoundingClientRect();
              FX.burst(r.left + r.width / 2, r.top + r.height / 2, { colors: STAR_COLS, count: 12, speed: 300 });
              it.node.remove();
            });
            live.clear();
            sets++;
            g.celebrate({
              emoji: '🌟', text: 'رائع!', say: `عشرة! ${g.cheer()}`,
              then: () => {
                setN = 0;
                pile.innerHTML = '';
                qN.textContent = '';
                g.progress(0, SET);
                paused = false;
                nextSpawn = now + 0.5;
              },
            });
          }, 450);
        } else {
          g.say(App.NUMS[setN]);
        }
        poke();
      }

      g.loop((dt) => {
        now += dt;
        const d = tx - bx;
        bx += d * Math.min(1, dt * 9);
        placeBear();
        bear.classList.toggle('walk', Math.abs(d) > 4);
        if (!paused && now >= nextSpawn) {
          nextSpawn = now + rand(1.25, 1.9) / Math.min(1.25, 1 + sets * 0.05);
          if (live.size < 4) spawnItem();
        }
        for (const o of live) {
          if (o.land) continue;
          o.t += dt;
          if (o.fly) {
            o.fly.t += dt;
            const k = Math.min(1, o.fly.t / 0.38), e = k * k * (3 - 2 * k);
            o.x = o.fly.x0 + (bx - o.fly.x0) * e;
            o.y = o.fly.y0 + (rimY - o.fly.y0) * e - Math.sin(k * Math.PI) * s * 0.6;
            place(o);
            if (k >= 1) caught(o);
            continue;
          }
          o.y += o.vy * dt;
          o.x = o.x0 + Math.sin(o.t * o.f + o.ph) * o.amp;
          place(o);
          if (o.y >= rimY - s * 0.25 && o.y <= rimY + bw * 0.22 && Math.abs(o.x - bx) <= bw * 0.5 + s * 0.12) { caught(o); continue; }
          if (o.y > groundY) land(o);
        }
      });

      // ----- move the bear: drag anywhere (or tap where it should go) -----
      g.on(g.root, 'pointerdown', (e) => {
        if (e.target.closest && e.target.closest('.st-it,.q-bubble')) return;
        e.preventDefault();
        dragId = e.pointerId;
        try { g.root.setPointerCapture(e.pointerId); } catch (_) {}
        tx = clampX(e.clientX - g.root.getBoundingClientRect().left);
        poke();
      });
      g.on(g.root, 'pointermove', (e) => {
        if (e.pointerId !== dragId) return;
        tx = clampX(e.clientX - g.root.getBoundingClientRect().left);
      });
      const up = (e) => { if (e.pointerId === dragId) dragId = null; };
      g.on(g.root, 'pointerup', up);
      g.on(g.root, 'pointercancel', up);

      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        g.say(setN ? `${App.NUMS[setN]}! التقط النجوم بالسلة!` : 'التقط النجوم بالسلة!');
      });

      g.onResize(() => {
        layout();
        live.forEach((o) => { o.x0 = Math.max(s * 0.6, Math.min(W - s * 0.6, o.x0)); });
      });

      layout();
      g.progress(0, SET);
      g.timeout(() => g.say('حرّك الدب والتقط النجوم!'), 300);
      g.timeout(() => {
        const it = [...live][0];
        if (it && !paused) App.handHint(g, basketEl, it.node);
      }, 2600);
    },
  });
})();
