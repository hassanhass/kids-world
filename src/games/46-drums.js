/* 46 — الطبول: a drum kit played by animal drummers; free play, or «قلّدني» — repeat the parrot's little rhythm */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-drums .dr-spot{position:absolute;top:0;width:34%;height:78%;pointer-events:none;background:linear-gradient(rgba(255,246,200,.34),rgba(255,246,200,0) 92%);clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);transform-origin:50% 0;animation:drums-sway 7s ease-in-out infinite alternate}
.g-drums .dr-spot.s1{left:2%;--a:-14deg;--b:10deg}
.g-drums .dr-spot.s2{right:2%;--a:12deg;--b:-10deg;animation-duration:8.5s}
.g-drums .dr-floor{position:absolute;left:0;right:0;bottom:0;height:30%;pointer-events:none;background:repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 11vmin,rgba(0,0,0,.12) 11vmin 11.4vmin),linear-gradient(#c97a3d,#8f4a1c);box-shadow:inset 0 1.2vmin 0 rgba(255,255,255,.22),0 -1vmin 3vmin rgba(0,0,0,.18)}
.g-drums .dr-bar{position:absolute;z-index:6;top:var(--top);left:50%;transform:translateX(-50%);display:flex;gap:1.6vmin;padding:1vmin;background:rgba(255,255,255,.2);border-radius:999px}
.g-drums .dr-btn{height:clamp(52px,10vmin,86px);min-width:clamp(52px,10vmin,86px);border-radius:999px;background:#fff;display:flex;align-items:center;justify-content:center;gap:.3em;padding:0 .45em;font-size:clamp(26px,5.2vmin,46px);font-weight:800;line-height:1;white-space:nowrap;box-shadow:0 .7vmin 0 rgba(0,0,0,.25);transition:transform .15s,background .2s}
.g-drums .dr-btn:active{transform:scale(.93)}
.g-drums .dr-btn.on{background:#ffd23f;box-shadow:0 0 0 .6vmin #fff,0 .7vmin 0 .6vmin rgba(0,0,0,.25)}
.g-drums .dr-btn .e{display:inline-block;font-size:1.1em}
.g-drums .dr-btn .lbl{font-size:.62em;padding:0 .2em}
.g-drums .dr-btn.copy:not(.on) .e{animation:drums-invite 3s ease-in-out infinite}
.g-drums .dr-btn.talk .e{animation:drums-talk .32s ease-in-out infinite alternate}
.g-drums .dr-btn.copy.call .e{animation:pulse .7s ease-in-out infinite}
.g-drums .dr-btn.on .lbl{display:none}
.g-drums .dr-dots{display:none;gap:.22em;padding:0 .15em}
.g-drums .dr-btn.on .dr-dots{display:flex}
.g-drums .dr-dots i{width:.5em;height:.5em;border-radius:50%;background:rgba(42,34,87,.16);transition:background .15s,transform .15s}
.g-drums .dr-dots i.on{background:var(--c);transform:scale(1.2);box-shadow:0 0 0 .07em #fff,0 0 .3em var(--c)}
.g-drums .dr-kit{position:absolute;top:calc(var(--top) + clamp(66px,12.6vmin,110px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-drums .dr-grid{display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:var(--gap);width:var(--ww)}
.g-drums .dr-pad{position:relative;z-index:0;flex:none;width:var(--w);height:var(--w);touch-action:none;cursor:pointer;transition:opacity .3s,filter .3s}
.g-drums .dr-pad::before{content:"";position:absolute;inset:3%;border-radius:24%;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 .4vmin rgba(255,255,255,.16)}
.g-drums .dr-pad.off{opacity:.28;filter:saturate(.3);pointer-events:none}
.g-drums .dr-glow{position:absolute;inset:-2%;border-radius:26%;background:radial-gradient(circle at 50% 55%,var(--c) 0,rgba(255,255,255,0) 70%);opacity:0;transform:scale(.85);transition:opacity .35s,transform .35s;pointer-events:none}
.g-drums .dr-pad.lit .dr-glow{opacity:1;transform:scale(1.04);transition:opacity .06s,transform .06s}
.g-drums .dr-pad.lit .dr-inst{filter:brightness(1.25) drop-shadow(0 0 2vmin #fff)}
.g-drums .dr-pad.hint .dr-glow{animation:drums-hint .7s ease-in-out infinite alternate}
.g-drums .dr-ani{position:absolute;z-index:1;left:50%;bottom:calc(var(--w)*(var(--ih) - .05));width:calc(var(--w)*.5);height:calc(var(--w)*.5);margin-left:calc(var(--w)*-.25);display:grid;place-items:center;font-size:calc(var(--w)*.37);line-height:1;pointer-events:none}
.g-drums .dr-ani .f{display:block;transform-origin:50% 90%;animation:drums-bob 2.6s ease-in-out infinite;animation-delay:var(--dl)}
.g-drums .dr-stk{position:absolute;bottom:20%;width:calc(var(--w)*.04);height:calc(var(--w)*.3);border-radius:calc(var(--w)*.02);background:linear-gradient(90deg,#ffe2b0,#d99a55);box-shadow:0 0 0 calc(var(--w)*.006) rgba(90,40,0,.35);transform-origin:50% 100%}
.g-drums .dr-stk::before{content:"";position:absolute;left:50%;top:calc(var(--w)*-.03);width:calc(var(--w)*.065);height:calc(var(--w)*.065);margin-left:calc(var(--w)*-.0325);border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3dc,#e2a25e)}
.g-drums .dr-stk.l{left:0;transform:rotate(-26deg)}
.g-drums .dr-stk.r{right:0;transform:rotate(26deg)}
.g-drums .dr-inst{position:absolute;z-index:2;left:50%;bottom:4%;width:calc(var(--w)*var(--iw));height:calc(var(--w)*var(--ih));margin-left:calc(var(--w)*var(--iw)*-.5);transform-origin:50% 100%;pointer-events:none}
.g-drums .dr-drum .shell{position:absolute;left:0;right:0;top:calc(var(--w)*var(--iw)*.15);bottom:0;border-radius:0 0 50% 50%/0 0 calc(var(--w)*var(--iw)*.15) calc(var(--w)*var(--iw)*.15);background:linear-gradient(90deg,rgba(0,0,0,.2),rgba(255,255,255,.38) 24%,rgba(255,255,255,0) 50%,rgba(0,0,0,.22)),var(--c);box-shadow:inset 0 calc(var(--w)*-.035) 0 var(--d),0 calc(var(--w)*.025) calc(var(--w)*.04) rgba(0,0,0,.3)}
.g-drums .dr-drum .shell::before{content:"";position:absolute;left:7%;right:7%;top:24%;height:30%;background:repeating-linear-gradient(90deg,rgba(255,255,255,0) 0 9%,rgba(255,255,255,.9) 9% 12.5%,rgba(255,255,255,0) 12.5% 18%)}
.g-drums .dr-drum .em{position:absolute;left:50%;top:58%;transform:translate(-50%,-50%);font-size:calc(var(--w)*.13);line-height:1}
.g-drums .dr-drum .head{position:absolute;left:0;right:0;top:0;height:calc(var(--w)*var(--iw)*.3);border-radius:50%;background:radial-gradient(ellipse at 50% 42%,#fffef8 0 40%,#efe5cf 100%);box-shadow:0 0 0 calc(var(--w)*.022) var(--d),inset 0 calc(var(--w)*-.012) 0 rgba(0,0,0,.08)}
.g-drums .dr-cym .stand{position:absolute;left:50%;top:calc(var(--w)*.1);bottom:calc(var(--w)*.03);width:calc(var(--w)*.03);margin-left:calc(var(--w)*-.015);border-radius:calc(var(--w)*.015);background:linear-gradient(90deg,#8a90a6,#f2f4ff,#8a90a6)}
.g-drums .dr-cym .feet{position:absolute;left:22%;right:22%;bottom:0;height:calc(var(--w)*.06);border-radius:50%;background:rgba(40,20,40,.35)}
.g-drums .dr-cym .disc{position:absolute;left:0;right:0;top:0;height:calc(var(--w)*.2);border-radius:50%;background:radial-gradient(ellipse at 50% 50%,#b97f0c 0 8%,#ffe27a 9% 14%,#f2bf2c 15% 28%,#ffe48a 29% 36%,#e8b022 37% 52%,#ffd863 53% 64%,#d9a017 65% 74%,#fff0b0 75% 100%);box-shadow:0 calc(var(--w)*.014) 0 #a87408,0 calc(var(--w)*.03) calc(var(--w)*.04) rgba(0,0,0,.28);transform-origin:50% 50%}
.g-drums .dr-tamb .ring{position:absolute;left:0;right:0;top:0;height:calc(var(--w)*.3);border-radius:50%;background:radial-gradient(ellipse at 50% 42%,#fffaf0 0 45%,#f3e1bd 100%);box-shadow:0 0 0 calc(var(--w)*.035) #d98b3a,0 calc(var(--w)*.03) 0 calc(var(--w)*.035) #a8601f,0 calc(var(--w)*.05) calc(var(--w)*.05) rgba(0,0,0,.25)}
.g-drums .dr-tamb .jg{position:absolute;width:calc(var(--w)*.085);height:calc(var(--w)*.06);margin:calc(var(--w)*-.03) 0 0 calc(var(--w)*-.0425);border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff,#cfd3e0 55%,#8d93a8);box-shadow:0 0 0 calc(var(--w)*.006) rgba(60,60,90,.4)}
.g-drums .dr-tamb .rb{position:absolute;bottom:0;width:calc(var(--w)*.05);height:calc(var(--w)*.13);border-radius:0 0 40% 40%;transform-origin:50% 0;animation:drums-rib 1.6s ease-in-out infinite alternate}
.g-drums .dr-pad.hit .dr-drum{animation:drums-squash .22s ease-out}
.g-drums .dr-pad.hit .dr-cym .disc{animation:drums-wob .75s ease-out}
.g-drums .dr-pad.hit .dr-tamb{animation:drums-jingle .4s ease-in-out}
.g-drums .dr-pad.hit .dr-ani .f{animation:drums-jump .4s cubic-bezier(.34,1.56,.64,1)}
.g-drums .dr-pad.hit .dr-stk.l{animation:drums-hitl .24s ease-out}
.g-drums .dr-pad.hit .dr-stk.r{animation:drums-hitr .24s ease-out .03s}
.g-drums .dr-kit.party .dr-ani .f{animation:drums-party .55s ease-in-out 3}
@keyframes drums-sway{from{transform:rotate(var(--a))}to{transform:rotate(var(--b))}}
@keyframes drums-bob{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg) translateY(-3%)}}
@keyframes drums-jump{0%{transform:none}35%{transform:translateY(-20%) scale(1.14,.94)}100%{transform:none}}
@keyframes drums-party{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-22%) rotate(-14deg) scale(1.12)}75%{transform:translateY(-22%) rotate(14deg) scale(1.12)}}
@keyframes drums-squash{0%{transform:none}40%{transform:scale(1.06,.9)}100%{transform:none}}
@keyframes drums-wob{0%{transform:none}15%{transform:rotate(-13deg) scaleY(.8)}40%{transform:rotate(9deg)}65%{transform:rotate(-5deg)}85%{transform:rotate(2deg)}100%{transform:none}}
@keyframes drums-jingle{0%,100%{transform:none}25%{transform:rotate(-10deg) translateY(-4%)}50%{transform:rotate(9deg)}75%{transform:rotate(-5deg)}}
@keyframes drums-hitl{0%{transform:rotate(-26deg)}45%{transform:rotate(122deg)}100%{transform:rotate(-26deg)}}
@keyframes drums-hitr{0%{transform:rotate(26deg)}45%{transform:rotate(-122deg)}100%{transform:rotate(26deg)}}
@keyframes drums-rib{from{transform:rotate(-12deg)}to{transform:rotate(12deg)}}
@keyframes drums-hint{from{opacity:.15;transform:scale(.9)}to{opacity:1;transform:scale(1.05)}}
@keyframes drums-invite{0%,70%,100%{transform:none}78%{transform:rotate(-16deg) scale(1.15)}86%{transform:rotate(14deg) scale(1.15)}94%{transform:rotate(-6deg)}}
@keyframes drums-talk{from{transform:rotate(-8deg) scale(1)}to{transform:rotate(8deg) scale(1.15)}}
`);

  // ----- real recorded drums (toms are the bass drum played higher); synthesised if a recording is missing -----
  const REAL = {
    kick: ['kick', { vol: 0.6 }], snare: ['snare'], tom1: ['kick', { vol: 0.7, rate: 2.2 }], tom2: ['kick', { vol: 0.7, rate: 1.6 }],
    cym: ['cymbal', { vol: 0.8 }], tamb: ['tambourine'],
  };
  // ----- synthesised percussion -----
  const SND = {
    kick() {
      Sound.tone({ freq: 155, slide: 42, dur: 0.45, vol: 0.95 });
      Sound.tone({ freq: 78, slide: 40, dur: 0.5, vol: 0.45, type: 'triangle' });
      Sound.noise({ dur: 0.035, vol: 0.35, freq: 3200, q: 0.8 });
    },
    snare() {
      Sound.noise({ dur: 0.24, vol: 0.55, freq: 1900, q: 0.5, type: 'highpass' });
      Sound.noise({ dur: 0.12, vol: 0.4, freq: 1200, q: 0.9 });
      Sound.tone({ freq: 245, slide: 170, dur: 0.13, vol: 0.38, type: 'triangle' });
      Sound.tone({ freq: 185, slide: 140, dur: 0.1, vol: 0.3 });
    },
    tom1() {
      Sound.tone({ freq: 285, slide: 180, dur: 0.42, vol: 0.75 });
      Sound.tone({ freq: 570, slide: 360, dur: 0.08, vol: 0.12, type: 'triangle' });
      Sound.noise({ dur: 0.05, vol: 0.22, freq: 1600, q: 0.8 });
    },
    tom2() {
      Sound.tone({ freq: 185, slide: 108, dur: 0.55, vol: 0.85 });
      Sound.tone({ freq: 370, slide: 216, dur: 0.09, vol: 0.12, type: 'triangle' });
      Sound.noise({ dur: 0.05, vol: 0.22, freq: 900, q: 0.8 });
    },
    cym() {
      Sound.noise({ dur: 0.6, vol: 0.34, freq: 5600, q: 0.4, type: 'highpass' });
      Sound.noise({ dur: 0.55, vol: 0.2, freq: 8800, q: 1.2 });
      Sound.noise({ dur: 0.1, vol: 0.3, freq: 3400, q: 0.6 });
      [3150, 4270, 5610, 6980].forEach((f) => Sound.tone({ freq: f, type: 'square', dur: 1.5, vol: 0.011 }));
      [2380, 3710].forEach((f) => Sound.tone({ freq: f, dur: 1.7, vol: 0.03 }));
    },
    tamb() {
      for (let i = 0; i < 3; i++) Sound.noise({ dur: 0.09, vol: 0.36 - i * 0.08, freq: 7200, q: 0.7, type: 'highpass', delay: i * 0.035 });
      Sound.noise({ dur: 0.28, vol: 0.16, freq: 9500, q: 2 });
      for (let i = 0; i < 4; i++) Sound.tone({ freq: rand(5000, 7600), dur: 0.15, vol: 0.028, delay: i * 0.028 });
      Sound.tone({ freq: 330, slide: 230, dur: 0.07, vol: 0.14, type: 'triangle' });
    },
  };

  // layout order (rtl): top row cymbal · tom · tom, bottom row snare · kick · tambourine
  const PADS = [
    { k: 'cym', a: '🦁', c: '#ffd23a', d: '#c99400', kind: 'cym', iw: 0.9, ih: 0.58 },
    { k: 'tom1', a: '🐸', c: '#3fd16a', d: '#1b8c3c', kind: 'drum', iw: 0.74, ih: 0.46 },
    { k: 'tom2', a: '🐵', c: '#4d9bff', d: '#1f5fc4', kind: 'drum', iw: 0.8, ih: 0.52 },
    { k: 'snare', a: '🐰', c: '#a9b9e8', d: '#5d6f9e', kind: 'drum', iw: 0.78, ih: 0.4 },
    { k: 'kick', a: '🐻', c: '#ff4d6d', d: '#b71d3b', kind: 'drum', iw: 0.9, ih: 0.6, em: '⭐' },
    { k: 'tamb', a: '🐥', c: '#ff9a2e', d: '#c45f0a', kind: 'tamb', iw: 0.74, ih: 0.42 },
  ];

  function instHTML(p) {
    if (p.kind === 'drum') return `<div class="dr-inst dr-drum"><div class="shell">${p.em ? `<span class="em">${p.em}</span>` : ''}</div><div class="head"></div></div>`;
    if (p.kind === 'cym') return '<div class="dr-inst dr-cym"><div class="feet"></div><div class="stand"></div><div class="disc"></div></div>';
    let j = '';
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4 + Math.PI / 8;
      j += `<b class="jg" style="left:${(50 + 50 * Math.cos(a)).toFixed(1)}%;top:${(50 + 50 * Math.sin(a)).toFixed(1)}%"></b>`;
    }
    const rb = ['#ff4d6d', '#ffd23f', '#3fd16a', '#4d9bff']
      .map((c, i) => `<i class="rb" style="left:${30 + i * 12}%;background:${c};animation-delay:${-i * 0.4}s"></i>`).join('');
    return `<div class="dr-inst dr-tamb">${rb}<div class="ring">${j}</div></div>`;
  }

  // restartable class flash (rapid hits keep re-triggering the animation)
  function flash(node, cls, ms) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    const key = '_t_' + cls;
    clearTimeout(node[key]);
    node[key] = setTimeout(() => node.classList.remove(cls), ms);
  }

  App.register({
    id: 'drums',
    name: 'الطبول',
    emoji: '🥁',
    colors: ['#ffb36b', '#ff7a2e', '#c4520f'],
    bg: 'radial-gradient(ellipse 60% 45% at 50% 0%,rgba(255,236,170,.4),rgba(255,236,170,0) 70%),linear-gradient(180deg,#4a2585 0%,#7d36b0 55%,#c4508f 100%)',
    cat: 'music',
    start(g) {
      const SET = 3, BEAT = 560;
      const M = App.Learn.start(g, { board: true });
      let mode = 'free', seq = [], use = [], pos = 0, wrong = 0, wins = 0, level = M.step, tok = 0, hits = 0, invited = false, idleN = 0;

      const poke = g.idle(9000, () => {
        if (mode === 'play') {
          wrong = Math.max(wrong, 2);
          playDemo('again');
        } else if (mode === 'free') {
          idleN++;
          const i = Math.floor(Math.random() * pads.length);
          strike(i, null, null);
          flash(pads[i].node, 'lit', 450);
          if (idleN % 2 === 1) g.say('اضرب على الطبول!');
        }
      });

      g.root.insertAdjacentHTML('beforeend', '<div class="dr-spot s1"></div><div class="dr-spot s2"></div><div class="dr-floor"></div>');
      const bar = el('div', 'dr-bar');
      const freeBtn = el('button', 'dr-btn free on', '<span class="e">🥁</span>');
      const copyBtn = el('button', 'dr-btn copy', '<span class="e">🦜</span><span class="lbl">قلّدني</span><span class="dr-dots"></span>');
      freeBtn.setAttribute('aria-label', 'عزف حر');
      copyBtn.setAttribute('aria-label', 'قلّدني');
      bar.append(freeBtn, copyBtn);
      const dots = copyBtn.querySelector('.dr-dots');
      const kit = el('div', 'dr-kit');
      const grid = el('div', 'dr-grid');
      kit.append(grid);
      g.root.append(kit, bar);

      const pads = PADS.map((p, i) => {
        const node = el('div', 'dr-pad',
          `<div class="dr-glow"></div><div class="dr-ani"><span class="f">${p.a}</span>${p.kind !== 'tamb' ? '<i class="dr-stk l"></i><i class="dr-stk r"></i>' : ''}</div>${instHTML(p)}`);
        node.style.cssText = `--c:${p.c};--d:${p.d};--iw:${p.iw};--ih:${p.ih};--dl:${(-i * 0.43).toFixed(2)}s`;
        grid.append(node);
        App.popIn(node, 120 + i * 80);
        node.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!g.alive) return;
          strike(i, e.clientX, e.clientY);
          userHit(i);
        });
        return { node, inst: node.querySelector('.dr-inst') };
      });

      function layout() {
        const W = kit.clientWidth, H = kit.clientHeight;
        if (!W || !H) return;
        const gap = Math.min(W, H) * 0.04;
        const f = App.fitGrid(pads.length, W, H, gap, 1);
        const w = Math.max(70, Math.min(f.w, 340));
        grid.style.setProperty('--w', w + 'px');
        grid.style.setProperty('--gap', gap + 'px');
        grid.style.setProperty('--ww', f.cols * w + (f.cols - 1) * gap + 2 + 'px');
      }
      layout();
      g.onResize(layout);

      function strike(i, x, y) {
        const p = pads[i], d = PADS[i];
        if (!App.SFX.play(...(REAL[d.k] || []))) SND[d.k]();
        flash(p.node, 'hit', 420);
        const r = p.inst.getBoundingClientRect();
        const px = x != null ? x : r.left + r.width / 2;
        const py = y != null ? y : r.top + Math.min(r.height * 0.3, r.width * 0.15);
        FX.ring(px, py, d.c, p.node.offsetWidth * 0.75);
        FX.burst(px, py, { colors: [d.c, '#ffffff', '#ffd23f'], count: 12, speed: 360, g: 500, size: [6, 12], life: [0.45, 0.8] });
        if (Math.random() < 0.35) FX.floatUp(px, py - 20, ['🎵', '🎶'], 1);
      }

      function setDots(n) {
        [...dots.children].forEach((d, k) => d.classList.toggle('on', k < n));
      }

      // ---------- free play ----------
      function enterFree(silent) {
        tok++;
        mode = 'free';
        pads.forEach((p) => p.node.classList.remove('off', 'hint', 'lit'));
        freeBtn.classList.add('on');
        copyBtn.classList.remove('on', 'talk', 'call');
        dots.innerHTML = '';
        g.progress(0, 0);
        if (!silent) g.say('اعزف كما تحب!');
      }

      // ---------- «قلّدني» ----------
      function enterCopy() {
        if (mode === 'play') { playDemo('again'); return; }
        if (mode !== 'free') return;
        copyBtn.classList.remove('call');
        freeBtn.classList.remove('on');
        copyBtn.classList.add('on');
        wins = 0;
        g.progress(0, SET);
        newRhythm();
        playDemo('first');
      }

      function newRhythm() {
        const nPads = level < 2 ? 2 : 3;
        const len = level < 1 ? 2 : level < 4 ? 3 : 4;
        use = shuffle(pads.map((_, i) => i)).slice(0, nPads);
        const extra = [];
        for (let k = nPads; k < len; k++) extra.push(pick(use));
        seq = shuffle(use.concat(extra));
        wrong = 0;
        pads.forEach((p, i) => p.node.classList.toggle('off', !use.includes(i)));
        dots.innerHTML = seq.map((i) => `<i style="--c:${PADS[i].c}"></i>`).join('');
      }

      function hintNext() {
        pads.forEach((p, i) => p.node.classList.toggle('hint', i === seq[pos]));
      }

      function playDemo(kind) {
        const my = ++tok;
        mode = 'demo';
        pos = 0;
        pads.forEach((p) => p.node.classList.remove('hint'));
        setDots(0);
        copyBtn.classList.add('talk');
        g.say(kind === 'first' ? 'استمع، ثم قلّدني!' : kind === 'again' ? 'استمع مرة ثانية!' : 'استمع!');
        let t = kind === 'first' ? 1700 : 1150;
        seq.forEach((i, k) => {
          g.timeout(() => {
            if (my !== tok) return;
            strike(i, null, null);
            flash(pads[i].node, 'lit', 430);
            setDots(k + 1);
          }, t);
          t += BEAT;
        });
        g.timeout(() => {
          if (my !== tok) return;
          mode = 'play';
          pos = 0;
          setDots(0);
          copyBtn.classList.remove('talk');
          g.say('دورك!');
          if (wrong >= 2) hintNext();
          poke();
        }, t + 300);
      }

      function userHit(i) {
        poke();
        if (mode === 'free') {
          hits++;
          if (hits % 40 === 0) { FX.fireworks(2); g.say(g.cheer()); }
          if (!invited && hits >= 24) {
            invited = true;
            copyBtn.classList.add('call');
            g.timeout(() => { if (mode === 'free') g.say('هل تقلّد الببغاء؟ اضغطه!'); }, 600);
          }
          return;
        }
        if (mode !== 'play') return; // taps during the demo still sound, but don't count
        if (i === seq[pos]) {
          pos++;
          setDots(pos);
          pads[i].node.classList.remove('hint');
          if (pos >= seq.length) success();
          else if (wrong >= 2) hintNext();
        } else {
          wrong++;
          mode = 'oops';
          const my = ++tok;
          pads.forEach((p) => p.node.classList.remove('hint'));
          App.anim(pads[i].node, 'shake', 520);
          g.timeout(() => { if (my === tok) Sound.oops(); }, 260);
          g.timeout(() => { if (my === tok) playDemo('again'); }, 1100);
        }
      }

      function success() {
        mode = 'win';
        const my = ++tok;
        wins++;
        M.setStep(++level);
        g.progress(wins, SET);
        g.timeout(() => {
          if (my !== tok) return;
          Sound.good();
          flash(kit, 'party', 1700);
          use.forEach((i) => {
            const c = App.center(pads[i].node.getBoundingClientRect());
            FX.burst(c.x, c.y, { count: 22, colors: [PADS[i].c, '#ffffff', '#ffd23f'] });
          });
          FX.confetti(50);
        }, 300);
        if (wins >= SET) {
          g.timeout(() => {
            if (my !== tok) return;
            g.celebrate({
              emoji: '🥁', text: 'عازف رائع!', say: 'واو! أنت عازف رائع!',
              then: () => {
                if (my !== tok) return;
                wins = 0;
                g.progress(0, SET);
                newRhythm();
                playDemo('next');
              },
            });
          }, 1300);
        } else {
          g.timeout(() => { if (my === tok) g.say(g.cheer()); }, 300);
          g.timeout(() => {
            if (my !== tok) return;
            newRhythm();
            playDemo('next');
          }, 2500);
        }
      }

      freeBtn.addEventListener('click', () => { Sound.tap(); poke(); if (mode !== 'free') enterFree(false); else g.say('اعزف كما تحب!'); });
      copyBtn.addEventListener('click', () => { Sound.tap(); poke(); enterCopy(); });

      enterFree(true);
      g.timeout(() => g.say('اضرب على الطبول!'), 350);
    },
  });
})();
