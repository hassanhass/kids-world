/* 34 — ازرع زهرة: dig, drop a seed, water it, call the sun — and watch a flower (or a fruit tree) grow */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-garden{--qh:clamp(56px,11vmin,96px);--bh:clamp(70px,14vmin,120px)}
.g-garden .gd-ground{position:absolute;left:-5%;right:-5%;bottom:0;top:60%;background:linear-gradient(180deg,#8fdc77 0%,#6cc95a 100%);border-radius:50% 50% 0 0/6vmin 6vmin 0 0;box-shadow:inset 0 1vmin 0 rgba(255,255,255,.25)}
.g-garden .gd-sunw{position:absolute;z-index:1;left:var(--side);top:var(--top);width:var(--sun,100px);height:var(--sun,100px);cursor:pointer}
.g-garden .gd-sunw svg{position:absolute;display:block;overflow:visible}
.g-garden .gd-rays{inset:-30%;width:160%;height:160%;animation:spin 14s linear infinite;opacity:.35;transition:opacity .6s}
.g-garden .gd-face{inset:0;width:100%;height:100%;filter:saturate(.55) brightness(.92);transition:filter .6s,transform .6s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-cloud{left:20%;top:30%;width:120%;height:70%;filter:drop-shadow(0 .6vmin 0 rgba(42,34,87,.1));transition:transform 1s ease-in,opacity 1s}
.g-garden .gd-sunw.on .gd-rays{opacity:1}
.g-garden .gd-sunw.on .gd-face{filter:none;transform:scale(1.12)}
.g-garden .gd-sunw.on .gd-cloud{transform:translateX(160%);opacity:0}
.g-garden .gd-bed{position:absolute;z-index:2}
.g-garden .gd-bed>*{position:absolute}
.g-garden .gd-bed svg{inset:0;width:100%;height:100%;display:block;overflow:visible}
.g-garden .gd-wet{left:3%;top:25.7%;width:94%;height:57%;border-radius:50%;background:rgba(45,22,6,.38);opacity:0;transition:opacity 1.2s}
.g-garden .gd-hole{left:33%;top:39%;width:34%;height:30%;border-radius:50%;background:radial-gradient(ellipse at 50% 60%,#1f1107 0,#2a170a 40%,#3d2410 70%,#5b3a1c 100%);transform:scale(0);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-pile{left:64%;top:22%;width:20%;height:28%;border-radius:50% 50% 40% 40%;background:radial-gradient(ellipse at 40% 30%,#a0703c,#7a4a22 70%);transform:scale(0);transform-origin:50% 100%;transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-mound{left:39%;top:42%;width:22%;height:20%;border-radius:50% 50% 45% 45%;background:radial-gradient(ellipse at 40% 30%,#9b6a38,#6b4220 75%);transform:scale(0);transition:transform .4s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-plant{position:absolute;z-index:3;width:0;height:0}
.g-garden .gd-st{position:absolute;left:0;bottom:calc(var(--w) * -.05);--w:calc(var(--ps) * var(--s));width:var(--w);height:var(--w);margin-left:calc(var(--w) * -.5);display:grid;place-items:end center;font-size:calc(var(--w) * .96);line-height:1;transform-origin:50% 100%}
.g-garden .gd-st svg{width:60%;height:100%;display:block;overflow:visible}
.g-garden .gd-st.grow{animation:gd-grow .75s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-st.sway{animation:gd-sway 3.2s ease-in-out infinite}
.g-garden .gd-st.bye{transition:transform .5s ease-in,opacity .5s;transform:scale(.2);opacity:0}
.g-garden .gd-tree{position:relative;width:100%;height:100%;display:grid;place-items:end center}
.g-garden .gd-fr{position:absolute;width:20%;height:20%;margin:-10% 0 0 -10%;display:grid;place-items:center;font-size:calc(var(--w) * .16);line-height:1;cursor:pointer;touch-action:none}
.g-garden .gd-fr span{display:block;animation:gd-dangle 2s ease-in-out infinite;transform-origin:50% 0}
.g-garden .gd-cap{position:absolute;z-index:4;width:calc(var(--sw) * .2);height:calc(var(--sw) * .06);margin:calc(var(--sw) * -.03) 0 0 calc(var(--sw) * -.1);border-radius:50%;background:radial-gradient(ellipse at 45% 35%,#9b6a38,#6b4220 80%);transform:scale(0);transition:transform .4s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-cap.on{transform:none}
.g-garden .gd-fxel{position:absolute;z-index:6;pointer-events:none;line-height:1}
.g-garden .gd-fxel svg{width:100%;height:100%;display:block;overflow:visible}
.g-garden .gd-drop{position:absolute;z-index:6;left:0;top:0;width:1.4vmin;height:2.2vmin;margin:-1.1vmin 0 0 -.7vmin;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#4fc3ff;box-shadow:inset -.3vmin -.3vmin 0 rgba(0,0,0,.12);pointer-events:none}
.g-garden .gd-basket{position:absolute;z-index:4;width:var(--bs);height:var(--bs);font-size:calc(var(--bs) * .9);line-height:1;display:grid;place-items:center;pointer-events:none;transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
.g-garden .gd-basket.off{transform:scale(0)}
.g-garden .gd-basket .pi{position:absolute;font-size:calc(var(--bs) * .3);rotate:var(--r,0deg)}
.g-garden .gd-bf{position:absolute;z-index:7;left:0;top:0;font-size:var(--bfs,60px);line-height:1;width:1em;height:1em;cursor:pointer;touch-action:none}
.g-garden .gd-bf span{display:block;animation:gd-flap .28s ease-in-out infinite alternate}
.g-garden .gd-bar{position:absolute;z-index:5;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--bh);display:flex;align-items:center;justify-content:center;gap:clamp(10px,3vmin,34px)}
.g-garden .gd-btn{position:relative;z-index:0;flex:none;width:var(--bh);height:var(--bh);border-radius:50%;background:#fff;box-shadow:0 .9vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.14);display:grid;place-items:center;transition:opacity .3s,filter .3s,transform .15s;cursor:pointer}
.g-garden .gd-btn:not(.sd):active{transform:scale(.93)}
.g-garden .gd-btn .ic{width:72%;height:72%;display:grid;place-items:center;font-size:calc(var(--bh) * .52);line-height:1}
.g-garden .gd-btn .ic svg{width:100%;height:100%;display:block;overflow:visible}
.g-garden .gd-btn.off{opacity:.5;filter:saturate(.35)}
.g-garden .gd-btn.on{box-shadow:0 0 0 .8vmin #ffd23f,0 .9vmin 0 .8vmin rgba(42,34,87,.18),0 0 4vmin 1vmin rgba(255,210,63,.7)}
.g-garden .gd-btn.on .ic{animation:pulse .9s ease-in-out infinite}
.g-garden .gd-btn.done::after{content:"✓";position:absolute;top:-6%;right:-6%;width:34%;height:34%;border-radius:50%;background:#3fd16a;color:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--bh) * .2);box-shadow:0 .4vmin 0 #1b8c3c}
.g-garden .gd-btn.sd .ic{opacity:0;transition:opacity .4s}
.g-garden .gd-btn.sd.done .ic{opacity:.45}
.g-garden .gd-seed{position:absolute;inset:0;z-index:2;display:grid;place-items:center;touch-action:none;cursor:grab}
.g-garden .gd-seed .v{width:72%;height:72%;display:block}
.g-garden .gd-seed .v svg{width:100%;height:100%;display:block;overflow:visible}
.g-garden .gd-btn.on .gd-seed .v{animation:pulse .9s ease-in-out infinite}
.g-garden .gd-seed.dragging .v{animation:none}
.g-garden .gd-seed.gone{opacity:0;transition:opacity .3s}
@keyframes gd-grow{from{transform:scale(.3,.1)}to{transform:scale(1,1)}}
@keyframes gd-sway{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}
@keyframes gd-dangle{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes gd-flap{from{transform:scaleX(1)}to{transform:scaleX(.45)}}
`);

  // ---------- artwork ----------
  const RAYS = (() => {
    let s = '';
    for (let i = 0; i < 12; i++) s += `<path d="M50 4 L55 20 L45 20 Z" fill="#ffd23f" transform="rotate(${i * 30} 50 50)"/>`;
    return `<svg class="gd-rays" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  })();
  const SUNFACE = `<svg class="gd-face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="34" fill="#ffd23f"/><circle cx="50" cy="50" r="34" fill="none" stroke="#ffb703" stroke-width="4"/>
<ellipse cx="40" cy="45" rx="4" ry="5.5" fill="#2a2257"/><ellipse cx="60" cy="45" rx="4" ry="5.5" fill="#2a2257"/><circle cx="41.4" cy="43" r="1.5" fill="#fff"/><circle cx="61.4" cy="43" r="1.5" fill="#fff"/>
<path d="M40 58 Q50 67 60 58" stroke="#2a2257" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="31" cy="56" r="5" fill="#ff8f5a" opacity=".45"/><circle cx="69" cy="56" r="5" fill="#ff8f5a" opacity=".45"/></svg>`;
  const CLOUD = '<svg class="gd-cloud" viewBox="0 0 120 70" aria-hidden="true"><path d="M20 62 Q2 62 4 46 Q6 32 22 34 Q24 14 46 16 Q58 4 74 14 Q96 10 98 32 Q116 34 114 50 Q112 64 96 62 Z" fill="#fff"/></svg>';
  const SOIL = `<svg viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="100" cy="46" rx="98" ry="23" fill="#6b4220"/>
<ellipse cx="100" cy="38" rx="94" ry="20" fill="#9b6a38"/>
<g fill="#855a2e"><ellipse cx="40" cy="36" rx="5" ry="2"/><ellipse cx="66" cy="46" rx="4" ry="1.6"/><ellipse cx="132" cy="30" rx="5" ry="2"/><ellipse cx="160" cy="44" rx="4" ry="1.6"/><ellipse cx="96" cy="50" rx="3.5" ry="1.4"/><ellipse cx="150" cy="28" rx="3" ry="1.2"/><ellipse cx="28" cy="44" rx="3" ry="1.2"/></g>
<path d="M8 40 l3 -9 l2 9 M16 50 l2 -8 l3 8 M182 44 l3 -9 l2 9 M190 36 l2 -7 l2 7" stroke="#4fb14a" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>`;
  const TROWEL = `<svg viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(35 50 50)"><rect x="44" y="4" width="12" height="34" rx="6" fill="#d9822b"/><rect x="44" y="4" width="5" height="34" rx="2.5" fill="#f0a24f"/>
<rect x="46.5" y="37" width="7" height="11" fill="#9aa3ad"/><path d="M30 47 H70 V64 Q70 86 50 97 Q30 86 30 64 Z" fill="#cfd8e0" stroke="#8a96a3" stroke-width="3" stroke-linejoin="round"/>
<path d="M50 51 V86" stroke="#9aa6b2" stroke-width="3" stroke-linecap="round"/></g></svg>`;
  const SEED = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 14 Q76 44 70 70 Q62 92 44 88 Q26 82 30 58 Q34 34 50 14 Z" fill="#b07436" stroke="#7a4a22" stroke-width="3" stroke-linejoin="round"/>
<path d="M44 30 Q36 48 38 66" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".45"/>
<ellipse cx="57" cy="60" rx="3" ry="4" fill="#2a2257"/><ellipse cx="45" cy="62" rx="3" ry="4" fill="#2a2257"/><path d="M46 70 Q51 75 56 70" stroke="#2a2257" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
  const CAN = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M34 52 L10 32 L5 38 L29 64 Z" fill="#3fb6ff"/><rect x="0" y="25" width="14" height="11" rx="3" fill="#1e8fd6" transform="rotate(40 7 31)"/>
<path d="M34 40 H78 V82 Q78 88 72 88 H40 Q34 88 34 82 Z" fill="#3fb6ff"/><rect x="34" y="40" width="44" height="8" fill="#1e8fd6"/>
<path d="M40 40 Q56 14 72 40" stroke="#1e8fd6" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M78 52 Q92 56 88 70 Q86 78 78 76" stroke="#1e8fd6" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M42 54 V80" stroke="#a8e0ff" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="65" r="8" fill="#fff" opacity=".95"/><circle cx="62" cy="65" r="3.4" fill="#ffd23f"/></svg>`;
  const BUD = (c) => `<svg viewBox="0 0 60 100" aria-hidden="true"><path d="M30 100 Q27 70 30 38" stroke="#3fa94a" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M29 76 Q12 70 7 54 Q24 56 29 70 Z" fill="#4cbb55"/><path d="M31 66 Q48 60 53 44 Q36 46 31 60 Z" fill="#58c862"/>
<path d="M30 12 Q43 25 39 39 Q30 46 21 39 Q17 25 30 12 Z" fill="${c}"/><path d="M27 18 Q24 28 25 36" stroke="#fff" stroke-width="2.4" opacity=".45" fill="none" stroke-linecap="round"/>
<path d="M21 38 Q25 29 30 41 Q35 29 39 38 Q30 50 21 38 Z" fill="#3fa94a"/></svg>`;

  const PLANTS = [
    { e: '🌻', n: 'زهرة عباد الشمس', c: '#ffd23f' },
    { e: '🌷', n: 'زهرة التوليب', c: '#ff5fa2' },
    { tree: '🍎', n: 'شجرة تفاح', fn: 'التفاح', c: '#ff4d5e' },
    { e: '🌹', n: 'وردة حمراء', c: '#e8313f' },
    { e: '🌼', n: 'زهرة صفراء', c: '#ffe14d' },
    { tree: '🍊', n: 'شجرة برتقال', fn: 'البرتقال', c: '#ff9a2e' },
    { e: '🌺', n: 'زهرة الكركديه', c: '#ff4d6d' },
  ];
  const FRUIT_AT = [[30, 32], [62, 22], [47, 48], [74, 42], [24, 54]];
  const STEPS = ['dig', 'seed', 'water', 'sun'];
  const TXT = {
    dig: ['احفر حفرة', 'اضغط على التراب لنحفر حفرة!'],
    seed: ['ضع البذرة', 'اسحب البذرة إلى الحفرة!'],
    water: ['اسقِ البذرة 💧', 'اسقِ البذرة بالماء!'],
    sun: ['نادِ الشمس ☀️', 'نحتاج الشمس! اضغط على الشمس'],
  };

  App.register({
    id: 'garden',
    name: 'ازرع زهرة',
    emoji: '🌱',
    cat: 'nature',
    colors: ['#a6ef7a', '#5fcf3a', '#3a9420'],
    bg: 'linear-gradient(180deg,#7fd0ff 0%,#c9efff 70%,#e6f9ff 100%)',
    start(g) {
      let idx = 0, step = 'dig', digs = 0, busy = true, plant = PLANTS[0], seedTaps = 0, picked = 0, total = 0, first = true;
      let hx = 0, hy = 0, sw = 300, ps = 200, ox = 0, oy = 0, stageEl = null, seedPc = null, downC = null;
      const bfs = [];

      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c2"></div>');
      const ground = el('div', 'gd-ground');
      const sunW = el('div', 'gd-sunw', RAYS + SUNFACE + CLOUD);
      const bed = el('div', 'gd-bed', SOIL);
      const wet = el('div', 'gd-wet'), hole = el('div', 'gd-hole'), pile = el('div', 'gd-pile'), mound = el('div', 'gd-mound');
      bed.append(wet, hole, pile, mound);
      const plantEl = el('div', 'gd-plant');
      const cap = el('div', 'gd-cap');
      const basket = el('div', 'gd-basket off', '🧺');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      const bar = el('div', 'gd-bar');
      const btn = {};
      [['dig', TROWEL, 'احفر'], ['seed', SEED, 'البذرة'], ['water', CAN, 'الماء'], ['sun', '☀️', 'الشمس']].forEach(([k, ic, lb]) => {
        const b = el('div', 'gd-btn off' + (k === 'seed' ? ' sd' : ''), ic ? `<span class="ic">${ic}</span>` : '');
        b.setAttribute('role', 'button');
        b.setAttribute('aria-label', lb);
        if (k !== 'seed') b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tool(k, b); });
        bar.append(b);
        btn[k] = b;
      });
      g.root.append(ground, sunW, bed, plantEl, cap, basket, bar, q);
      const setQ = (t) => { q.querySelector('.t').textContent = t; };

      // ---------- geometry ----------
      function layout() {
        const R = g.root.getBoundingClientRect();
        ox = R.left; oy = R.top;
        const W = R.width, H = R.height;
        const side = bar.getBoundingClientRect().left - R.left;
        const barTop = bar.getBoundingClientRect().top - R.top;
        const qBottom = q.getBoundingClientRect().bottom - R.top;
        const availW = W - 2 * side;
        sw = Math.min(availW * 0.86, 560);
        const sh = sw * 0.35;
        const soilBottom = barTop - Math.max(10, H * 0.02);
        const soilTop = soilBottom - sh;
        Object.assign(bed.style, { left: (W - sw) / 2 + 'px', top: soilTop + 'px', width: sw + 'px', height: sh + 'px' });
        hx = W / 2;
        hy = soilTop + sh * 0.52;
        ps = Math.max(90, Math.min((hy - qBottom - 14) / 1.12, availW * 0.7, 440));
        plantEl.style.left = cap.style.left = hx + 'px';
        plantEl.style.top = cap.style.top = hy + 'px';
        g.root.style.setProperty('--ps', ps + 'px');
        g.root.style.setProperty('--sw', sw + 'px');
        g.root.style.setProperty('--sun', Math.max(64, Math.min(ps * 0.5, 150, W * 0.24)) + 'px');
        g.root.style.setProperty('--bfs', Math.max(44, ps * 0.2) + 'px');
        const bs = Math.max(64, Math.min(ps * 0.42, sw * 0.3, 150));
        g.root.style.setProperty('--bs', bs + 'px');
        basket.style.left = hx + sw * 0.5 - bs * 0.8 + 'px';
        basket.style.top = soilBottom - bs * 0.95 + 'px';
        ground.style.top = soilTop + sh * 0.2 + 'px';
      }
      const holeXY = () => ({ x: ox + hx, y: oy + hy });

      // ---------- steps ----------
      function setStep(s) {
        step = s;
        const k = STEPS.indexOf(s);
        STEPS.forEach((n, i) => {
          btn[n].classList.toggle('on', n === s);
          btn[n].classList.toggle('done', k < 0 ? true : i < k);
          btn[n].classList.toggle('off', n !== s && !(k < 0 || i < k));
        });
        if (TXT[s]) {
          setQ(TXT[s][0]);
          g.say(first && s === 'dig' ? 'هيا نزرع! ' + TXT[s][1] : TXT[s][1]);
          first = false;
          busy = false;
        }
        g.progress(k < 0 ? 4 : k, 4);
      }
      const instruct = () => { if (TXT[step]) g.say(TXT[step][1]); };

      function tool(k, b) {
        poke();
        if (busy) { Sound.tap(); return; }
        if (k === step) {
          if (k === 'dig') dig();
          else if (k === 'water') water();
          else if (k === 'sun') sunUp();
          return;
        }
        Sound.tap();
        App.anim(b, 'shake', 500);
        instruct();
      }

      function dig() {
        if (busy || step !== 'dig') return;
        digs++;
        const p = holeXY();
        const tr = el('div', 'gd-fxel', TROWEL);
        const ts = Math.max(60, sw * 0.24);
        Object.assign(tr.style, { width: ts + 'px', height: ts + 'px', left: hx + ts * 0.05 + 'px', top: hy - ts * 0.92 + 'px' });
        g.root.append(tr);
        try {
          tr.animate([
            { transform: 'translate(30%,-30%) rotate(25deg)', opacity: 0 },
            { transform: 'translate(0,0) rotate(0deg)', opacity: 1, offset: 0.35 },
            { transform: 'translate(-12%,8%) rotate(-28deg)', opacity: 1, offset: 0.6 },
            { transform: 'translate(25%,-45%) rotate(18deg)', opacity: 0 },
          ], { duration: 650, easing: 'ease-in-out', fill: 'forwards' });
        } catch (e) {}
        g.timeout(() => tr.remove(), 700);
        g.timeout(() => {
          Sound.noise({ dur: 0.2, vol: 0.45, freq: 450, q: 0.7, type: 'lowpass' });
          Sound.tone({ freq: 300 + digs * 80, type: 'triangle', dur: 0.12, vol: 0.15 });
          FX.burst(p.x, p.y, { colors: ['#8b5a2b', '#6b4220', '#a0703c', '#5a3518'], count: 20, speed: 440, kinds: ['circle'], size: [6, 13], g: 1500 });
          const k = [0, 0.45, 0.75, 1][Math.min(3, digs)];
          hole.style.transform = `scale(${k})`;
          pile.style.transform = `scale(${k})`;
        }, 260);
        if (digs >= 3) {
          busy = true;
          g.timeout(() => { Sound.good(); g.say('حفرة رائعة!'); }, 450);
          g.timeout(() => setStep('seed'), 1900);
        }
      }

      function makeSeed() {
        if (seedPc) seedPc.remove();
        seedPc = el('div', 'gd-seed', `<span class="v">${SEED}</span>`);
        btn.seed.append(seedPc);
        const piece = seedPc;
        App.draggable(g, piece, {
          lift: 1.25,
          onStart: () => {
            poke();
            const r = piece.getBoundingClientRect();
            downC = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            if (step !== 'seed') g.say('البذرة');
          },
          onDrop: (pt, st) => {
            if (step !== 'seed' || busy) { if (step !== 'seed') instruct(); return false; }
            const h = holeXY();
            if (App.dist(pt, h) < sw * 0.26) return plantSeed(st);
            if (downC && App.dist(pt, downC) < 16) {
              seedTaps++;
              if (seedTaps >= 2) return plantSeed(st);
              g.say('اسحب البذرة إلى الحفرة!');
              g.timeout(() => App.handHint(g, piece, bed), 300);
            }
            return false;
          },
        });
      }

      function plantSeed(st) {
        busy = true;
        const h = holeXY();
        st.snapTo(h, 0.55, 520);
        st.lock();
        Sound.drop();
        g.timeout(() => {
          seedPc.classList.add('gone');
          hole.style.transform = 'scale(0)';
          pile.style.transform = 'scale(0)';
          mound.style.transform = 'scale(1)';
          Sound.noise({ dur: 0.3, vol: 0.35, freq: 500, q: 0.7, type: 'lowpass' });
          FX.burst(h.x, h.y, { colors: ['#8b5a2b', '#6b4220', '#a0703c'], count: 14, speed: 300, kinds: ['circle'], size: [5, 10], g: 1500 });
          g.timeout(() => Sound.good(), 200);
          g.say('البذرة في التراب!');
        }, 560);
        g.timeout(() => setStep('water'), 2300);
        return true;
      }

      function water() {
        if (busy || step !== 'water') return;
        busy = true;
        const cs = Math.max(70, Math.min(ps * 0.45, 170));
        const cx = hx + 0.47 * cs + sw * 0.02, cy = hy - ps * 0.45;
        const can = el('div', 'gd-fxel', CAN);
        Object.assign(can.style, { width: cs + 'px', height: cs + 'px', left: cx - cs / 2 + 'px', top: cy - cs / 2 + 'px' });
        g.root.append(can);
        try {
          can.animate([
            { transform: 'translate(40%,-30%) rotate(0deg)', opacity: 0 },
            { transform: 'translate(0,0) rotate(-25deg)', opacity: 1, offset: 0.15 },
            { transform: 'translate(0,0) rotate(-30deg)', opacity: 1, offset: 0.85 },
            { transform: 'translate(40%,-30%) rotate(0deg)', opacity: 0 },
          ], { duration: 2400, easing: 'ease-in-out', fill: 'forwards' });
        } catch (e) {}
        g.timeout(() => can.remove(), 2500);
        const rx = cx - 0.47 * cs, ry = cy + 0.01 * cs;
        Sound.noise({ dur: 1.7, vol: 0.16, freq: 2600, q: 0.5, sweep: 1400, delay: 0.35 });
        for (let i = 0; i < 26; i++) {
          g.timeout(() => {
            const d = el('div', 'gd-drop');
            const x0 = rx + rand(-cs * 0.06, cs * 0.06), x1 = hx + rand(-sw * 0.08, sw * 0.06);
            d.style.transform = `translate(${x0}px,${ry}px)`;
            g.root.append(d);
            try {
              d.animate([{ transform: `translate(${x0}px,${ry}px)` }, { transform: `translate(${x1}px,${hy}px)` }], { duration: rand(380, 520), easing: 'ease-in', fill: 'forwards' });
            } catch (e) {}
            g.timeout(() => {
              d.remove();
              if (i % 4 === 0) {
                FX.burst(ox + x1, oy + hy, { colors: ['#4fc3ff', '#bfeaff', '#ffffff'], count: 5, speed: 160, kinds: ['circle'], size: [4, 7], g: 900, life: [0.3, 0.5] });
                Sound.blip(rand(1200, 1800), 0.04);
              }
            }, 520);
          }, 380 + i * 60);
        }
        g.timeout(() => { wet.style.opacity = 1; }, 900);
        g.timeout(() => { Sound.good(); g.say('البذرة شربت الماء! شكراً'); }, 2300);
        g.timeout(() => setStep('sun'), 4000);
      }

      function sunUp() {
        if (busy || step !== 'sun') return;
        busy = true;
        sunW.classList.add('on');
        Sound.whoosh();
        g.timeout(() => {
          Sound.sparkle();
          const r = sunW.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, { colors: ['#ffd23f', '#fff3a8', '#ffffff'], count: 24, speed: 380, kinds: ['star', 'circle'] });
        }, 500);
        g.say('الشمس دافئة! انظر، البذرة تكبر');
        setStep('grow');
        setQ('انظر! إنها تكبر 🌱');
        const stages = plant.tree
          ? [{ t: '🌱', s: 0.32 }, { t: '🌿', s: 0.5 }, { t: '🌳', s: 0.72 }, { tree: 1, s: 1.12 }]
          : [{ t: '🌱', s: 0.32 }, { t: '🌿', s: 0.5 }, { bud: 1, s: 0.72 }, { t: plant.e, s: 1 }];
        stages.forEach((st, i) => g.timeout(() => growTo(st, i), 1300 + i * 1150));
        g.timeout(reveal, 1300 + 3 * 1150 + 700);
      }

      function growTo(st, i) {
        if (stageEl) stageEl.remove();
        cap.classList.add('on');
        mound.style.transform = 'scale(0)';
        stageEl = el('div', 'gd-st grow');
        stageEl.style.setProperty('--s', st.s);
        if (st.bud) stageEl.innerHTML = BUD(plant.c);
        else if (st.tree) {
          const tree = el('div', 'gd-tree', '<span>🌳</span>');
          stageEl.append(tree);
          stageEl.style.fontSize = 'calc(var(--w) * .98)';
        } else stageEl.textContent = st.t;
        plantEl.append(stageEl);
        const node = stageEl;
        g.timeout(() => { node.classList.remove('grow'); node.classList.add('sway'); }, 800);
        Sound.tone({ freq: 380 + i * 140, type: 'triangle', slide: 700 + i * 220, dur: 0.35, vol: 0.18 });
        const h = holeXY();
        FX.burst(h.x, h.y - ps * st.s * 0.5, { emojis: ['✨', '🍃'], count: 5, speed: 300, g: 200, life: [0.6, 1] });
      }

      function reveal() {
        const h = holeXY();
        Sound.good();
        FX.burst(h.x, h.y - ps * 0.6, { count: 36 });
        if (!plant.tree) {
          setQ(`${plant.e} ${plant.n}`);
          g.say(`واو! ${plant.n}!`);
          g.timeout(addButterflies, 900);
          g.timeout(() => g.celebrate({ emoji: plant.e, say: `${g.cheer()} ${plant.n} جميلة!`, then: nextPlant }), 6200);
          return;
        }
        // fruit tree: hang fruit to pick and count
        const tree = stageEl.querySelector('.gd-tree');
        total = idx < 3 ? 3 : 4 + (idx % 2);
        picked = 0;
        FRUIT_AT.slice(0, total).forEach(([x, y], i) => {
          const f = el('div', 'gd-fr', `<span>${plant.tree}</span>`);
          f.style.left = x + '%';
          f.style.top = y + '%';
          f.querySelector('span').style.animationDelay = -i * 0.4 + 's';
          tree.append(f);
          App.popIn(f, 200 + i * 160);
          f.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) pickFruit(f); });
        });
        basket.classList.remove('off');
        basket.querySelectorAll('.pi').forEach((n) => n.remove());
        setQ(`اقطف ${plant.fn} ${plant.tree}`);
        g.say(`واو! ${plant.n}! اقطف ${plant.fn} وعُدّه`);
        busy = false;
        step = 'pick';
      }

      function pickFruit(f) {
        if (f.picked || step !== 'pick') return;
        f.picked = true;
        poke();
        const r = f.getBoundingClientRect(), b = basket.getBoundingClientRect();
        const dx = b.left + b.width / 2 - (r.left + r.width / 2), dy = b.top + b.height * 0.3 - (r.top + r.height / 2);
        Sound.pop();
        try {
          f.animate([
            { transform: 'translate(0,0) scale(1)' },
            { transform: `translate(${dx * 0.4}px,${dy * 0.25 - 50}px) scale(1.25)`, offset: 0.4 },
            { transform: `translate(${dx}px,${dy}px) scale(.8)` },
          ], { duration: 650, easing: 'ease-in', fill: 'forwards' });
        } catch (e) {}
        picked++;
        const k = picked;
        g.say(App.NUMS[k]);
        g.timeout(() => {
          f.style.visibility = 'hidden';
          const p = el('span', 'pi', plant.tree);
          p.style.left = 18 + ((k * 23) % 50) + '%';
          p.style.top = 6 + (k % 2) * 8 + '%';
          p.style.setProperty('--r', rand(-25, 25) + 'deg');
          basket.append(p);
          App.anim(basket, 'pulse', 500);
          Sound.drop();
          FX.burst(b.left + b.width / 2, b.top + b.height * 0.3, { count: 14, speed: 300 });
          if (k === total) {
            step = 'done';
            busy = true;
            g.timeout(() => g.celebrate({ emoji: plant.tree, say: `${App.NUMS[total]}! كل ${plant.fn} في السلة!`, then: nextPlant }), 700);
          }
        }, 650);
      }

      function addButterflies() {
        for (let i = 0; i < 2; i++) {
          const b = el('div', 'gd-bf', '<span>🦋</span>');
          g.root.append(b);
          const o = { el: b, t: 0, ph: i * Math.PI, sp: rand(0.9, 1.2), dir: i ? 1 : -1, enter: 0, away: 0 };
          o.sx = i ? g.root.clientWidth + 60 : -60;
          o.sy = hy - ps * rand(0.9, 1.3);
          b.addEventListener('pointerdown', (e) => {
            e.preventDefault();
            if (!g.alive || o.away) return;
            poke();
            o.ph += Math.PI;
            Sound.sparkle();
            const r = b.getBoundingClientRect();
            FX.burst(r.left + r.width / 2, r.top + r.height / 2, { colors: ['#ffd23f', '#ff8fd1', '#b06bff'], count: 12, speed: 260, kinds: ['star'] });
            g.say('فراشة!');
          });
          bfs.push(o);
        }
        Sound.tone({ freq: 1500, slide: 2200, dur: 0.2, vol: 0.06 });
      }
      function clearButterflies() {
        bfs.forEach((o) => o.el.remove());
        bfs.length = 0;
      }

      g.loop((dt) => {
        if (!bfs.length) return;
        const cx = hx, cy = hy - ps * 0.82, R = ps * 0.48;
        bfs.forEach((o) => {
          o.t += dt;
          o.enter = Math.min(1, o.enter + dt / 1.8);
          const a = o.t * o.sp * o.dir + o.ph;
          const px = cx + R * Math.cos(a), py = cy + R * 0.42 * Math.sin(2 * a);
          const e = 1 - Math.pow(1 - o.enter, 3);
          const x = o.sx + (px - o.sx) * e, y = o.sy + (py - o.sy) * e;
          const s = o.el.offsetWidth || 50;
          o.el.style.transform = `translate(${x - s / 2}px,${y - s / 2}px)`;
        });
      });

      function nextPlant() {
        clearButterflies();
        if (stageEl) {
          const old = stageEl;
          old.classList.remove('sway');
          old.classList.add('bye');
          g.timeout(() => old.remove(), 550);
          stageEl = null;
        }
        basket.classList.add('off');
        cap.classList.remove('on');
        sunW.classList.remove('on');
        wet.style.opacity = 0;
        hole.style.transform = pile.style.transform = mound.style.transform = 'scale(0)';
        idx++;
        plant = PLANTS[idx % PLANTS.length];
        digs = 0;
        seedTaps = 0;
        makeSeed();
        Sound.whoosh();
        g.timeout(() => { g.say('هيا نزرع شيئاً جديداً!'); }, 300);
        g.timeout(() => setStep('dig'), 1900);
      }

      // tapping the soil or the sun in the sky also works
      bed.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        poke();
        if (busy) return;
        if (step === 'dig') dig();
        else if (step === 'water') water();
        else if (step === 'seed') { g.say('اسحب البذرة إلى الحفرة!'); if (seedPc) App.handHint(g, seedPc, bed); }
        else instruct();
      });
      sunW.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        poke();
        if (step === 'sun' && !busy) sunUp();
        else { Sound.tap(); App.anim(sunW, 'pulse', 600); }
      });

      const poke = g.idle(9000, () => {
        if (busy) return;
        if (step === 'pick') { g.say(`اقطف ${plant.fn}!`); return; }
        instruct();
        if (step === 'seed' && seedPc) App.handHint(g, seedPc, bed);
        else if (btn[step]) App.handHint(g, btn[step], step === 'sun' ? sunW : bed);
      });

      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        if (step === 'pick') g.say(`اقطف ${plant.fn}!`);
        else if (TXT[step]) instruct();
        else if (!plant.tree) g.say(plant.n);
      });
      g.onResize(layout);
      layout();
      makeSeed();
      setQ(TXT.dig[0]);
      g.timeout(() => setStep('dig'), 300);
    },
  });
})();
