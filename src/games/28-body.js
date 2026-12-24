/* 28 — أجزاء الجسم: meet Sami (an SVG child). Explore: tap a part → it wiggles, he giggles, the name is said. Then a short «أين الأنف؟» quiz */
(() => {
  const { el, pick, rand, randi, Sound, FX } = App;

  App.style(`
.g-body .bd-stage{position:absolute;top:calc(var(--top) + clamp(56px,11vmin,96px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-body .bd-stage::before{content:"";position:absolute;left:50%;top:52%;width:min(86vmin,100%);aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9) 0 42%,rgba(255,255,255,0) 70%);pointer-events:none}
.g-body .bd-svg{position:relative;width:100%;height:100%;overflow:visible;touch-action:none}
.g-body .bd-svg *{transform-box:fill-box}
.g-body .bd-all{transform-origin:50% 100%;animation:body-breathe 3.2s ease-in-out infinite}
.g-body .bd-all.hop{animation:body-hop .6s ease-in-out}
.g-body .bd-p{transform-origin:50% 50%;cursor:pointer}
.g-body .bd-arm.l{transform-origin:96% 4%}
.g-body .bd-arm.r{transform-origin:4% 4%}
.g-body .bd-hair{transform-origin:50% 100%}
.g-body .bd-eyeball{transform-origin:50% 50%}
.g-body .bd-svg:not(.laugh) .open{display:none}
.g-body .bd-svg.laugh .smile{display:none}
.g-body .bd-svg.blink .bd-eyeball{animation:body-blink .22s ease-in-out}
.g-body .bd-p.hint{animation:body-hint .9s ease-in-out infinite}
.g-body .bd-p.act[data-k=eye] .bd-eyeball{animation:body-blink .3s ease-in-out 2}
.g-body .bd-p.act[data-k=nose],.g-body .bd-p.act[data-k=mouth],.g-body .bd-p.act[data-k=face]{animation:body-boop .6s ease-in-out}
.g-body .bd-p.act[data-k=ear]{animation:body-wig .9s ease-in-out}
.g-body .bd-p.act[data-k=hair]{animation:body-hair .8s ease-in-out}
.g-body .bd-p.act[data-k=foot]{animation:body-tap .7s ease-in-out}
.g-body .bd-p.act[data-k=tummy]{animation:body-jiggle .8s ease-in-out}
.g-body .bd-p.act[data-k=cheek]{animation:body-blush 1s ease-in-out}
.g-body .bd-arm.l.act{animation:body-wave-l 1.2s ease-in-out}
.g-body .bd-arm.r.act{animation:body-wave-r 1.2s ease-in-out}
.g-body .bd-tag{position:absolute;z-index:8;left:0;top:0;padding:.08em .6em;border-radius:999px;background:#fff;color:#2a2257;font-weight:800;font-size:clamp(26px,6.4vmin,60px);line-height:1.3;white-space:nowrap;pointer-events:none;box-shadow:0 .1em 0 rgba(42,34,87,.15),0 .2em .5em rgba(42,34,87,.18);animation:body-tag 1.6s ease-out forwards}
@keyframes body-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.012,.988)}}
@keyframes body-hop{0%,100%{transform:translateY(0)}40%{transform:translateY(-5%) scale(.98,1.02)}70%{transform:translateY(0) scale(1.03,.97)}}
@keyframes body-blink{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.08)}}
@keyframes body-boop{0%,100%{transform:scale(1)}30%{transform:scale(1.35,.75)}60%{transform:scale(.9,1.15)}}
@keyframes body-wig{0%,100%{transform:rotate(0)}20%{transform:rotate(-20deg)}40%{transform:rotate(18deg)}60%{transform:rotate(-12deg)}80%{transform:rotate(8deg)}}
@keyframes body-hair{0%,100%{transform:none}25%{transform:translateY(-8%) scaleY(1.06)}50%{transform:scaleY(.95)}75%{transform:translateY(-5%) scaleY(1.03)}}
@keyframes body-tap{0%,100%{transform:none}30%{transform:translateY(-18%) rotate(-10deg)}60%{transform:none}80%{transform:translateY(-8%) rotate(6deg)}}
@keyframes body-jiggle{0%,100%{transform:scale(1)}20%{transform:scale(1.1,.9)}40%{transform:scale(.94,1.06)}60%{transform:scale(1.05,.95)}80%{transform:scale(.98,1.02)}}
@keyframes body-blush{0%,100%{transform:scale(1)}40%{transform:scale(1.45)}70%{transform:scale(1.25)}}
@keyframes body-wave-l{0%,100%{transform:rotate(0)}20%{transform:rotate(72deg)}40%{transform:rotate(46deg)}60%{transform:rotate(72deg)}80%{transform:rotate(46deg)}}
@keyframes body-wave-r{0%,100%{transform:rotate(0)}20%{transform:rotate(-72deg)}40%{transform:rotate(-46deg)}60%{transform:rotate(-72deg)}80%{transform:rotate(-46deg)}}
@keyframes body-hint{0%,100%{transform:scale(1)}50%{transform:scale(1.16)}}
@keyframes body-tag{0%{transform:translate(-50%,-50%) scale(.4);opacity:0}18%{transform:translate(-50%,-110%) scale(1.1);opacity:1}70%{transform:translate(-50%,-150%) scale(1);opacity:1}100%{transform:translate(-50%,-210%) scale(.9);opacity:0}}
`);

  const PARTS = {
    eye: { n: 'عين', d: 'العين', f: 1, q: 1 },
    nose: { n: 'أنف', d: 'الأنف', q: 1 },
    mouth: { n: 'فم', d: 'الفم', q: 1 },
    ear: { n: 'أذن', d: 'الأذن', f: 1, q: 1 },
    hair: { n: 'شعر', d: 'الشعر', q: 1 },
    hand: { n: 'يد', d: 'اليد', f: 1, q: 1 },
    foot: { n: 'قدم', d: 'القدم', f: 1, q: 1 },
    tummy: { n: 'بطن', d: 'البطن', q: 1 },
    cheek: { n: 'خد', d: 'الخد' },
    face: { n: 'وجه', d: 'الوجه' },
  };
  const QKEYS = Object.keys(PARTS).filter((k) => PARTS[k].q);
  const dem = (P) => (P.f ? 'هذه' : 'هذا');

  function starD(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * rr).toFixed(1) + ' ' + (cy + Math.sin(a) * rr).toFixed(1) + ' ';
    }
    return d + 'Z';
  }

  // an original chibi child: big head, small body; every part is its own group
  const SKIN = '#f6c6a0', SHADE = '#e8a580', HAIR = '#4a2b1b', SHIRT = '#4dabff', SHIRT2 = '#2f86d6', PANTS = '#7a5cff', SHOE = '#ff4d6d';
  const arm = (side) => {
    const L = side === 'l';
    const m = (x) => (L ? x : 300 - x);
    return `<g class="bd-p bd-arm ${side}" data-k="hand"><path d="M${m(108)} 270 Q${m(82)} 288 ${m(66)} 316" stroke="${SHIRT}" stroke-width="25" fill="none" stroke-linecap="round"/><circle cx="${m(60)}" cy="326" r="19" fill="${SKIN}"/><circle cx="${m(73)}" cy="314" r="7.5" fill="${SKIN}"/><ellipse cx="${m(54)}" cy="320" rx="5" ry="3" fill="#fff" opacity=".35"/></g>`;
  };
  const shoe = (cx) => `<g class="bd-p bd-foot" data-k="foot"><ellipse cx="${cx}" cy="391" rx="29" ry="15" fill="${SHOE}"/><path d="M${cx - 28} 394 Q${cx} 410 ${cx + 28} 394" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="${cx - 10}" cy="384" rx="9" ry="4.5" fill="#fff" opacity=".45"/></g>`;
  const SVG = `<svg class="bd-svg" viewBox="0 0 300 420" aria-hidden="true">
<defs><filter id="body-glow" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius="2.5" result="d"/><feGaussianBlur in="d" stdDeviation="4.5" result="b"/><feFlood flood-color="#fff27a"/><feComposite in2="b" operator="in" result="glow"/><feMerge><feMergeNode in="glow"/><feMergeNode in="glow"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
<ellipse cx="150" cy="409" rx="96" ry="9" fill="rgba(42,34,87,.13)"/>
<g class="bd-all">
<g class="bd-legs"><rect x="110" y="322" width="34" height="66" rx="14" fill="${PANTS}"/><rect x="156" y="322" width="34" height="66" rx="14" fill="${PANTS}"/></g>
${shoe(118)}${shoe(182)}
${arm('l')}${arm('r')}
<g class="bd-p bd-tummy" data-k="tummy"><path d="M100 256 Q150 238 200 256 Q216 300 210 342 Q150 360 90 342 Q84 300 100 256 Z" fill="${SHIRT}"/><path d="M91 330 Q150 348 209 330 L210 342 Q150 360 90 342 Z" fill="${SHIRT2}"/><ellipse cx="150" cy="304" rx="36" ry="27" fill="#93d2ff"/><path d="${starD(150, 306, 15, 7)}" fill="#ffd23f" stroke="#ffd23f" stroke-width="3" stroke-linejoin="round"/></g>
<g class="bd-p bd-ear" data-k="ear"><circle cx="50" cy="180" r="24" fill="${SKIN}"/><ellipse cx="41" cy="181" rx="8" ry="12" fill="${SHADE}"/></g>
<g class="bd-p bd-ear" data-k="ear"><circle cx="250" cy="180" r="24" fill="${SKIN}"/><ellipse cx="259" cy="181" rx="8" ry="12" fill="${SHADE}"/></g>
<g class="bd-p bd-face" data-k="face"><ellipse cx="150" cy="168" rx="102" ry="96" fill="${SKIN}"/><ellipse cx="112" cy="100" rx="26" ry="12" fill="#fff" opacity=".18"/></g>
<g class="bd-p bd-hair" data-k="hair"><path d="M50 158 C44 100 92 58 152 60 C212 58 258 100 250 158 C244 138 232 124 216 116 Q206 134 186 126 Q170 140 152 126 Q134 140 116 126 Q96 134 86 116 C70 124 56 138 50 158 Z" fill="${HAIR}"/><path d="M146 64 C136 40 160 28 170 42 C165 36 155 40 158 52" stroke="${HAIR}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M98 92 Q126 72 162 72" stroke="#7a5038" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/></g>
<g class="bd-p bd-cheek" data-k="cheek"><ellipse cx="84" cy="214" rx="17" ry="11" fill="#ff8fa3" opacity=".55"/></g>
<g class="bd-p bd-cheek" data-k="cheek"><ellipse cx="216" cy="214" rx="17" ry="11" fill="#ff8fa3" opacity=".55"/></g>
<g class="bd-p bd-eyes" data-k="eye"><path d="M98 146 Q112 139 126 146" stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/><path d="M174 146 Q188 139 202 146" stroke="${HAIR}" stroke-width="4.5" fill="none" stroke-linecap="round"/><g class="bd-eyeball"><ellipse cx="112" cy="174" rx="13" ry="16" fill="#2a1a12"/><circle cx="117" cy="168" r="5" fill="#fff"/><circle cx="108" cy="180" r="2.2" fill="#fff"/></g><g class="bd-eyeball"><ellipse cx="188" cy="174" rx="13" ry="16" fill="#2a1a12"/><circle cx="193" cy="168" r="5" fill="#fff"/><circle cx="184" cy="180" r="2.2" fill="#fff"/></g></g>
<g class="bd-p bd-nose" data-k="nose"><ellipse cx="150" cy="204" rx="12" ry="8.5" fill="${SHADE}"/><ellipse cx="146" cy="201" rx="4" ry="2.4" fill="#fff" opacity=".6"/></g>
<g class="bd-p bd-mouth" data-k="mouth"><path class="smile" d="M126 228 Q150 252 174 228" stroke="#8a3b2a" stroke-width="5" fill="none" stroke-linecap="round"/><g class="open"><path d="M124 226 Q150 268 176 226 Q150 236 124 226 Z" fill="#8a2f3a"/><path d="M137 243 Q150 235 163 243 Q150 251 137 243 Z" fill="#ff7a8a"/></g></g>
<g class="bd-hits" fill="#fff" fill-opacity="0" pointer-events="all">
<circle data-k="ear" cx="44" cy="180" r="28"/><circle data-k="ear" cx="256" cy="180" r="28"/>
<circle data-k="cheek" cx="82" cy="216" r="18"/><circle data-k="cheek" cx="218" cy="216" r="18"/>
<circle data-k="eye" cx="112" cy="172" r="27"/><circle data-k="eye" cx="188" cy="172" r="27"/>
<ellipse data-k="mouth" cx="150" cy="237" rx="32" ry="16"/>
<circle data-k="nose" cx="150" cy="205" r="17"/>
<circle data-k="hand" cx="60" cy="326" r="30"/><circle data-k="hand" cx="240" cy="326" r="30"/>
<ellipse data-k="foot" cx="118" cy="393" rx="34" ry="22"/><ellipse data-k="foot" cx="182" cy="393" rx="34" ry="22"/>
</g>
</g>
</svg>`;

  const SFX = {
    eye: () => { Sound.blip(1300, 0.09); Sound.tone({ freq: 1700, dur: 0.12, vol: 0.06, delay: 0.12 }); },
    nose: () => Sound.tone({ freq: 420, type: 'sine', dur: 0.18, vol: 0.32, slide: 1300 }),
    mouth: () => Sound.tone({ freq: 300, type: 'triangle', dur: 0.22, vol: 0.2, slide: 560 }),
    ear: () => Sound.tone({ freq: 240, type: 'triangle', dur: 0.4, vol: 0.2, slide: 520 }),
    hair: () => Sound.sparkle(),
    hand: () => Sound.noise({ dur: 0.32, vol: 0.18, freq: 700, sweep: 2600, q: 1 }),
    foot: () => { Sound.tone({ freq: 150, dur: 0.18, vol: 0.42, slide: 70 }); Sound.tone({ freq: 150, dur: 0.18, vol: 0.42, slide: 70, delay: 0.22 }); },
    tummy: () => Sound.tone({ freq: 230, dur: 0.32, vol: 0.38, slide: 110 }),
    cheek: () => Sound.tone({ freq: 900, dur: 0.26, vol: 0.12, slide: 1450 }),
    face: () => Sound.tone({ freq: 500, type: 'triangle', dur: 0.2, vol: 0.18, slide: 820 }),
  };

  // synthesised «hee-hee-hee»
  function giggle(v = 1) {
    const base = rand(600, 760), n = randi(4, 6);
    for (let i = 0; i < n; i++) {
      const f = base * (1 - i * 0.045) * (i % 2 ? 1.06 : 1);
      Sound.tone({ freq: f, type: 'triangle', dur: 0.1, vol: 0.15 * v, attack: 0.012, slide: f * 0.72, delay: i * 0.11 });
      Sound.tone({ freq: f * 1.5, type: 'sine', dur: 0.07, vol: 0.05 * v, slide: f, delay: i * 0.11 + 0.01 });
      Sound.noise({ dur: 0.06, vol: 0.05 * v, freq: 3000, q: 1.2, delay: i * 0.11 });
    }
  }

  App.register({
    id: 'body',
    name: 'أجزاء الجسم',
    emoji: '👃',
    colors: ['#ffb6cb', '#ff6f9d', '#c93f6c'],
    bg: 'radial-gradient(circle at 50% 45%,#fffbea 0,#ffe9f1 55%,#ffd6e4 100%)',
    cat: 'words',
    start(g) {
      const QN = 4;
      const M = App.Learn.start(g, { set: 'body', name: (k) => PARTS[k].d });
      let mode = 'intro', taps = 0, qn = 0, target = null, busy = true, sayT = null, askT = null, laughT = null, hopT = null;
      const explored = new Set();
      const actT = {};

      const stage = el('div', 'bd-stage', SVG);
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      g.root.append(stage, q);
      const svg = stage.querySelector('svg');
      const all = svg.querySelector('.bd-all');
      const setQ = (t) => { q.querySelector('.t').textContent = t; };
      const nodes = (k) => svg.querySelectorAll(`.bd-p[data-k="${k}"]`);

      function act(k, glow = true) {
        const ns = nodes(k);
        ns.forEach((n) => n.classList.remove('act'));
        void svg.getBoundingClientRect();
        ns.forEach((n) => { n.classList.add('act'); if (glow) n.setAttribute('filter', 'url(#body-glow)'); });
        if (actT[k]) g.clear(actT[k]);
        actT[k] = g.timeout(() => {
          ns.forEach((n) => { n.classList.remove('act'); if (!n.classList.contains('hint')) n.removeAttribute('filter'); });
        }, 1250);
      }
      function laugh(ms) {
        svg.classList.add('laugh');
        if (laughT) g.clear(laughT);
        laughT = g.timeout(() => svg.classList.remove('laugh'), ms);
      }
      function hop() {
        all.classList.remove('hop');
        void svg.getBoundingClientRect();
        all.classList.add('hop');
        if (hopT) g.clear(hopT);
        hopT = g.timeout(() => all.classList.remove('hop'), 650);
      }
      function sayLater(t, ms) {
        if (sayT) g.clear(sayT);
        sayT = g.timeout(() => { sayT = null; g.say(t); }, ms);
      }
      function tag(text, x, y) {
        const r = g.root.getBoundingClientRect();
        const t = el('div', 'bd-tag', text);
        t.style.left = x - r.left + 'px';
        t.style.top = y - r.top + 'px';
        g.root.append(t);
        g.timeout(() => t.remove(), 1650);
      }
      function showHint() {
        if (!target) return;
        nodes(target).forEach((n) => { n.classList.add('hint'); n.setAttribute('filter', 'url(#body-glow)'); });
      }
      function clearHint() {
        svg.querySelectorAll('.bd-p.hint').forEach((n) => { n.classList.remove('hint'); n.removeAttribute('filter'); });
      }

      // ---------- explore ----------
      function startExplore(first) {
        mode = 'explore'; busy = false; target = null; taps = 0;
        explored.clear();
        clearHint();
        g.progress(0, 0);
        setQ('المسني! 👆');
        act('hand', false);
        g.timeout(() => giggle(0.8), 200);
        laugh(1200);
        g.say(first ? 'مرحباً! أنا سامي. المسني!' : 'المسني مرة ثانية!');
      }

      function explore(k, x, y) {
        const P = PARTS[k];
        act(k);
        SFX[k]();
        g.timeout(() => giggle(), 150);
        laugh(1300);
        tag(P.n, x, y);
        FX.burst(x, y, { count: 12, speed: 300, kinds: ['star', 'circle'], colors: ['#ffd23f', '#ff8fd1', '#4dabff', '#ffffff'] });
        sayLater(`${P.d}!`, 420);
        taps++;
        if (P.q) explored.add(k);
        if (explored.size >= 6 && taps >= 9) {
          mode = 'switch';
          g.timeout(startQuiz, 2200);
        }
      }

      // ---------- quiz ----------
      const askQ = (M.repeat = () => { if (target) g.say(`أين ${PARTS[target].d}؟`); });

      function startQuiz() {
        mode = 'quiz'; qn = 0; busy = true;
        g.progress(0, QN);
        setQ('هيا نلعب! 🎲');
        hop();
        Sound.sparkle();
        g.say('هيا نلعب لعبة!');
        g.timeout(nextQ, 1500);
      }

      function nextQ() {
        busy = false;
        clearHint();
        target = M.next(QKEYS);
        setQ(`أين ${PARTS[target].d}؟`);
        askQ();
      }

      function quizTap(k, x, y) {
        if (busy) return;
        if (askT) { g.clear(askT); askT = null; }
        const P = PARTS[k];
        if (k === target) {
          busy = true; if (M.good()) qn++;
          clearHint();
          act(k);
          SFX[k]();
          Sound.good();
          laugh(1400);
          g.timeout(() => giggle(), 250);
          tag(P.n, x, y);
          FX.burst(x, y, { count: 28 });
          sayLater(`نعم! ${dem(P)} ${P.d}!`, 300);
          g.progress(qn, QN);
          if (qn >= QN) g.timeout(() => g.celebrate({ emoji: '🧒', then: () => startExplore(false) }), 1700);
          else g.timeout(nextQ, 2400);
        } else {
          const wrong = M.bad(k);
          act(k, false);
          Sound.oops();
          sayLater(`${dem(P)} ${P.d}`, 150);
          askT = g.timeout(() => { askT = null; askQ(); }, 2100);
          if (wrong >= 2) showHint();
        }
      }

      svg.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive) return;
        poke();
        const t = e.target;
        const hit = t && t.closest ? t.closest('[data-k]') : null;
        const k = hit ? hit.getAttribute('data-k') : null;
        if (!k || !PARTS[k]) {
          if (t && t.closest && t.closest('.bd-all') && mode === 'explore') { hop(); giggle(0.6); }
          return;
        }
        if (mode === 'explore') explore(k, e.clientX, e.clientY);
        else if (mode === 'quiz') quizTap(k, e.clientX, e.clientY);
      });

      // blinks now and then
      g.interval(() => {
        if (Math.random() < 0.75) {
          svg.classList.add('blink');
          g.timeout(() => svg.classList.remove('blink'), 260);
        }
      }, 3200);

      const poke = g.idle(10000, () => {
        if (mode === 'explore') {
          act('hand', false);
          giggle(0.7);
          g.say('المسني!');
        } else if (mode === 'quiz' && !busy) {
          askQ();
          showHint();
        }
      });

      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        if (mode === 'explore') g.say('المس عيني، أو أنفي، أو يدي!');
        else if (mode === 'quiz' && !busy) askQ();
      });

      App.popIn(stage, 0);
      g.timeout(() => startExplore(true), 450);
    },
  });
})();
