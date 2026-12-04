/* 36 — الطقس والملابس: look out of the window and dress the child for the weather */
(() => {
  const { el, pick, shuffle, rand, Sound, FX } = App;

  App.style(`
.g-weather{--qh:clamp(56px,11vmin,96px);--th:clamp(84px,17vmin,150px)}
.g-weather .wt-floor{position:absolute;left:0;right:0;bottom:0;background:repeating-linear-gradient(90deg,#d9a066 0 10vmin,#cf9559 10vmin 20vmin);box-shadow:inset 0 1.2vmin 0 rgba(255,255,255,.3)}
.g-weather .wt-scene{position:absolute;top:calc(var(--top) + var(--qh));bottom:calc(var(--bot) + var(--th) + 1.5vmin);left:var(--side);right:var(--side)}
.g-weather .wt-win{position:absolute;border-radius:2.4vmin;overflow:hidden;box-shadow:0 1.4vmin 3vmin rgba(42,34,87,.2)}
.g-weather .wt-sky{position:absolute;inset:0;opacity:0;transition:opacity .9s}
.g-weather .wt-sky.on{opacity:1}
.g-weather .wt-sky>*{position:absolute}
.g-weather .wt-sky svg{display:block;overflow:visible}
.g-weather .s-sun{background:linear-gradient(180deg,#4fc0ff 0%,#bfeeff 100%)}
.g-weather .s-rain{background:linear-gradient(180deg,#6d7f99 0%,#aebdd0 100%)}
.g-weather .s-snow{background:linear-gradient(180deg,#a9c6e4 0%,#e8f2ff 100%)}
.g-weather .s-wind{background:linear-gradient(180deg,#7fd0ff 0%,#d6f2ff 100%)}
.g-weather .gr{left:-10%;right:-10%;bottom:-8%;height:30%;border-radius:50% 50% 0 0}
.g-weather .s-sun .gr,.g-weather .s-wind .gr{background:linear-gradient(#8fdc77,#5fbf4c)}
.g-weather .s-rain .gr{background:linear-gradient(#5f9a55,#477e3e)}
.g-weather .s-snow .gr{background:linear-gradient(#ffffff,#dfeefc)}
.g-weather .sunb{right:6%;top:6%;width:34%;aspect-ratio:1}
.g-weather .sunb .r{width:100%;height:100%;animation:spin 16s linear infinite}
.g-weather .sunb .f{position:absolute;inset:22%;width:56%;height:56%}
.g-weather .cl{width:30%;aspect-ratio:2;animation:wt-drift var(--dur,30s) linear infinite;animation-delay:var(--dl,0s)}
.g-weather .s-wind .cl{--dur:6s}
.g-weather .puddle{bottom:6%;height:6%;border-radius:50%;background:rgba(160,200,240,.7)}
.g-weather .snowman{left:10%;bottom:6%;font-size:calc(var(--ww) * .18);line-height:1}
.g-weather .tree{left:8%;bottom:10%;width:26%;aspect-ratio:.7;transform-origin:50% 100%}
.g-weather .s-wind .tree{animation:wt-bend 1.6s ease-in-out infinite}
.g-weather .s-sun .tree{animation:none}
.g-weather .wt-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.g-weather .wt-frame{position:absolute;inset:0;border:clamp(8px,1.8vmin,18px) solid #fff;border-radius:2.4vmin;pointer-events:none}
.g-weather .wt-frame::before,.g-weather .wt-frame::after{content:"";position:absolute;background:#fff}
.g-weather .wt-frame::before{left:50%;top:0;bottom:0;width:clamp(6px,1.2vmin,12px);margin-left:clamp(-6px,-.6vmin,-3px)}
.g-weather .wt-frame::after{top:50%;left:0;right:0;height:clamp(6px,1.2vmin,12px);margin-top:clamp(-6px,-.6vmin,-3px)}
.g-weather .wt-cur{position:absolute;top:-3%;height:106%;width:13%;background:linear-gradient(90deg,#ff8fb8,#ffb3cf 30%,#ff8fb8 55%,#ffb3cf 80%,#ff8fb8);box-shadow:0 1vmin 2vmin rgba(42,34,87,.15);pointer-events:none}
.g-weather .wt-cur.l{border-radius:0 0 40% 0}
.g-weather .wt-cur.r{border-radius:0 0 0 40%}
.g-weather .wt-kid{position:absolute;cursor:pointer}
.g-weather .wt-kid .body{position:absolute;inset:0;transform-origin:50% 100%}
.g-weather .wt-kid .body>svg{width:100%;height:100%;display:block;overflow:visible}
.g-weather .wt-kid.cold .body{animation:wt-shiver .12s linear infinite}
.g-weather .wt-kid.happy .body{animation:wt-jump .6s cubic-bezier(.34,1.56,.64,1) 2}
.g-weather .wt-kid .wear,.g-weather .wt-kid .mood{position:absolute;inset:0;pointer-events:none}
.g-weather .wt-kid .w{position:absolute;width:0;height:0}
.g-weather .wt-kid .w span{position:absolute;--sz:calc(var(--kw) * var(--k));width:var(--sz);height:var(--sz);left:calc(var(--sz) * -.5);top:calc(var(--sz) * -.5);display:grid;place-items:center;font-size:calc(var(--sz) * .9);line-height:1}
.g-weather .wt-kid .mood .w span{animation:wt-drip 1.2s ease-in infinite}
.g-weather .wt-kid .arm-up,.g-weather .wt-kid.umb .arm-dn{display:none}
.g-weather .wt-kid.umb .arm-up{display:inline}
.g-weather .wt-tray{position:absolute;z-index:4;left:var(--side);right:var(--side);bottom:var(--bot);height:var(--th);display:flex;align-items:center;justify-content:center;gap:clamp(16px,5vmin,60px)}
.g-weather .wt-it{position:relative;z-index:0;width:var(--is);height:var(--is);display:grid;place-items:center;font-size:calc(var(--is) * .62);line-height:1;touch-action:none;cursor:grab}
.g-weather .wt-it::before{content:"";position:absolute;inset:4%;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0,#fff 55%,#f1ebff 100%);box-shadow:0 .9vmin 0 rgba(42,34,87,.16),0 1.6vmin 3vmin rgba(42,34,87,.12);z-index:-1;transition:opacity .3s,transform .3s}
.g-weather .wt-it.placed::before{opacity:0;transform:scale(.3)}
.g-weather .wt-it .v{display:block;animation:wt-bob 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
.g-weather .wt-it.dragging .v,.g-weather .wt-it.placed .v{animation:none}
.g-weather .wt-it.hint .v{animation:pulse .8s ease-in-out infinite}
@keyframes wt-drift{from{transform:translateX(-120%)}to{transform:translateX(420%)}}
@keyframes wt-bend{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(-16deg)}}
@keyframes wt-shiver{0%,100%{transform:translateX(0)}50%{transform:translateX(1.2%)}}
@keyframes wt-jump{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-8%) scale(1.03,.97)}}
@keyframes wt-drip{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translateY(60%);opacity:0}}
@keyframes wt-bob{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-6%) rotate(4deg)}}
`);

  // ---------- artwork ----------
  const KID = `<svg viewBox="0 0 100 160" aria-hidden="true">
<ellipse cx="50" cy="154" rx="30" ry="4" fill="rgba(42,34,87,.18)"/>
<rect x="36" y="112" width="11" height="34" rx="5" fill="#2f4b8f"/><rect x="53" y="112" width="11" height="34" rx="5" fill="#2f4b8f"/>
<ellipse cx="40" cy="148" rx="10" ry="6" fill="#ff6b4a"/><ellipse cx="60" cy="148" rx="10" ry="6" fill="#ff6b4a"/>
<path d="M31 76 Q19 92 17 107" stroke="#f2c29b" stroke-width="9" stroke-linecap="round" fill="none"/>
<path d="M31 74 Q24 83 22 90" stroke="#ffb703" stroke-width="12" stroke-linecap="round" fill="none"/>
<circle cx="16" cy="108" r="5.5" fill="#f2c29b"/>
<g class="arm-dn"><path d="M69 76 Q81 92 83 107" stroke="#f2c29b" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M69 74 Q76 83 78 90" stroke="#ffb703" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="84" cy="108" r="5.5" fill="#f2c29b"/></g>
<g class="arm-up"><path d="M69 76 Q84 64 82 46" stroke="#f2c29b" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M69 75 Q77 70 80 64" stroke="#ffb703" stroke-width="12" stroke-linecap="round" fill="none"/><circle cx="82" cy="44" r="5.5" fill="#f2c29b"/></g>
<path d="M30 70 Q50 62 70 70 L72 116 Q50 121 28 116 Z" fill="#ffb703"/>
<path d="M50 84 l2.6 5.4 l5.9 .8 l-4.3 4.1 l1 5.9 l-5.2 -2.8 l-5.2 2.8 l1 -5.9 l-4.3 -4.1 l5.9 -.8 z" fill="#fff"/>
<rect x="45" y="58" width="10" height="10" fill="#e8b48a"/>
<circle cx="26" cy="40" r="5" fill="#e8b48a"/><circle cx="74" cy="40" r="5" fill="#e8b48a"/>
<circle cx="50" cy="38" r="24" fill="#f2c29b"/>
<path d="M26 37 Q24 12 50 12 Q77 12 74 37 Q67 24 55 27 Q45 20 35 29 Q30 31 26 37 Z" fill="#3b2416"/>
<ellipse cx="41" cy="40" rx="3.4" ry="4.4" fill="#2a2257"/><ellipse cx="59" cy="40" rx="3.4" ry="4.4" fill="#2a2257"/>
<circle cx="42.2" cy="38.4" r="1.3" fill="#fff"/><circle cx="60.2" cy="38.4" r="1.3" fill="#fff"/>
<circle cx="34" cy="48" r="4" fill="#ff8fa3" opacity=".5"/><circle cx="66" cy="48" r="4" fill="#ff8fa3" opacity=".5"/>
<path class="mouth" d="M42 50 Q50 58 58 50" stroke="#a23b3b" stroke-width="2.6" fill="none" stroke-linecap="round"/></svg>`;
  const MOUTH = { smile: 'M42 50 Q50 58 58 50', sad: 'M43 54 Q50 48 57 54', o: 'M47 52 Q50 49 53 52 Q50 56 47 52' };
  const CLOUD = (c) => `<svg viewBox="0 0 120 60" width="100%" height="100%" aria-hidden="true"><path d="M18 56 Q2 56 4 42 Q6 30 20 32 Q22 12 44 14 Q56 2 72 12 Q94 8 96 28 Q114 30 112 44 Q110 58 94 56 Z" fill="${c}"/></svg>`;
  const SUNRAYS = (() => {
    let s = '';
    for (let i = 0; i < 12; i++) s += `<path d="M50 2 L55 18 L45 18 Z" fill="#ffd23f" transform="rotate(${i * 30} 50 50)"/>`;
    return `<svg class="r" viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`;
  })();
  const SUNFACE = '<svg class="f" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="#ffd23f" stroke="#ffb703" stroke-width="5"/><ellipse cx="37" cy="44" rx="5" ry="7" fill="#2a2257"/><ellipse cx="63" cy="44" rx="5" ry="7" fill="#2a2257"/><path d="M34 62 Q50 76 66 62" stroke="#2a2257" stroke-width="5" fill="none" stroke-linecap="round"/></svg>';
  const TREE = '<svg class="tree" viewBox="0 0 70 100" aria-hidden="true"><path d="M32 100 Q34 70 30 52 L40 52 Q36 70 38 100 Z" fill="#8a5a2b"/><circle cx="35" cy="34" r="24" fill="#3fa94a"/><circle cx="20" cy="44" r="13" fill="#3fa94a"/><circle cx="50" cy="44" r="13" fill="#3fa94a"/><circle cx="30" cy="24" r="8" fill="#58c862"/></svg>';

  // weather scenes: each is a layer inside the window
  const SKY = {
    sun: `<div class="gr"></div><div class="sunb">${SUNRAYS}${SUNFACE}</div><div class="cl" style="top:10%;--dur:40s;--dl:-10s">${CLOUD('#fff')}</div>${TREE}`,
    rain: `<div class="gr"></div><div class="puddle" style="left:20%;width:30%"></div><div class="puddle" style="left:60%;width:22%"></div>
<div class="cl" style="top:-2%;left:-10%;width:60%;animation:none">${CLOUD('#5d6b80')}</div><div class="cl" style="top:4%;left:40%;width:70%;animation:none">${CLOUD('#738199')}</div>`,
    snow: `<div class="gr"></div><div class="snowman">⛄</div><div class="cl" style="top:2%;left:30%;width:60%;animation:none">${CLOUD('#f4f8ff')}</div>`,
    wind: `<div class="gr"></div>${TREE}<div class="cl" style="top:8%;--dl:-1s">${CLOUD('#fff')}</div><div class="cl" style="top:26%;width:22%;--dl:-4s">${CLOUD('#fff')}</div>`,
  };

  // where each item goes on the child (x%, y% of the child box; k = size × child width)
  const SPOT = {
    eyes: [{ x: 50, y: 25, k: 0.5 }],
    head: [{ x: 50, y: 9, k: 0.66 }],
    neck: [{ x: 50, y: 41, k: 0.5 }],
    hands: [{ x: 15, y: 67.5, k: 0.27 }, { x: 85, y: 67.5, k: 0.27 }],
    body: [{ x: 50, y: 58, k: 0.82 }],
    umb: [{ x: 76, y: 6, k: 1 }],
  };
  const ITEM = {
    '☂️': { n: 'المظلة', at: 'umb' },
    '🕶️': { n: 'النظارة الشمسية', at: 'eyes' },
    '👒': { n: 'قبعة الشمس', at: 'head', fly: 1 },
    '🧢': { n: 'القبعة', at: 'head', fly: 1 },
    '🧣': { n: 'الوشاح', at: 'neck' },
    '🧤': { n: 'القفازات', at: 'hands' },
    '🧥': { n: 'المعطف', at: 'body' },
    '🩴': { n: 'الصندل', at: 'body' },
    '🩳': { n: 'السروال القصير', at: 'body' },
  };
  const WEATHER = [
    { k: 'sun', e: '☀️', t: 'الجو مشمس!', q: 'ماذا نلبس؟', good: ['🕶️', '👒', '🧢'], bad: ['🧣', '🧤', '🧥'], yes: 'للشمس', no: 'لا! الجو حار', mood: 'hot' },
    { k: 'rain', e: '🌧️', t: 'الجو ممطر!', q: 'ماذا نأخذ؟', good: ['☂️'], bad: ['🕶️', '👒', '🩴'], yes: 'للمطر', no: 'لا! سنبتلّ بالمطر', mood: 'wet' },
    { k: 'snow', e: '❄️', t: 'الجو مثلج!', q: 'ماذا نلبس؟', good: ['🧣', '🧤'], bad: ['👒', '🩴', '🩳'], yes: 'للبرد', no: 'لا! الجو بارد جداً', mood: 'cold' },
    { k: 'wind', e: '🌬️', t: 'الجو عاصف!', q: 'ماذا نلبس؟', good: ['🧥'], bad: ['👒', '🕶️', '🩴'], yes: 'للريح', no: 'لا! الريح قوية', mood: 'windy' },
  ];

  App.register({
    id: 'weather',
    name: 'الطقس والملابس',
    emoji: '☔',
    cat: 'nature',
    colors: ['#9fd3ff', '#5aa8f0', '#2f6fb8'],
    bg: 'radial-gradient(rgba(255,255,255,.55) 1.5px,transparent 2px) 0 0/5vmin 5vmin,linear-gradient(180deg,#fff0d4 0%,#ffe2b3 100%)',
    start(g) {
      const SET = 4;
      let w = null, last = null, queue = [], done = 0, wrong = 0, busy = true, items = [], correct = '', askT = null;
      let ww = 300, wh = 200, dpr = 1, parts = [];

      const floor = el('div', 'wt-floor');
      const scene = el('div', 'wt-scene');
      const win = el('div', 'wt-win');
      const skies = {};
      Object.keys(SKY).forEach((k) => { skies[k] = el('div', 'wt-sky s-' + k, SKY[k]); win.append(skies[k]); });
      const cv = el('canvas', 'wt-fx');
      win.append(cv, el('div', 'wt-frame'));
      const curL = el('div', 'wt-cur l'), curR = el('div', 'wt-cur r');
      const kid = el('div', 'wt-kid', `<div class="body">${KID}<div class="wear"></div></div><div class="mood"></div>`);
      scene.append(win, curL, curR, kid);
      const tray = el('div', 'wt-tray');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t"></span>');
      g.root.append(floor, scene, tray, q);
      const ctx = cv.getContext('2d');
      const wear = kid.querySelector('.wear'), mood = kid.querySelector('.mood'), mouth = kid.querySelector('.mouth');
      const setMouth = (m) => mouth.setAttribute('d', MOUTH[m]);

      // ---------- layout ----------
      function layout() {
        const sw = scene.clientWidth, sh = scene.clientHeight;
        if (!sw || !sh) return;
        const land = sw > sh * 1.15;
        let wx, wy, kh;
        if (land) {
          wh = sh * 0.84; ww = Math.min(sw * 0.6, wh * 1.35);
          kh = sh; const kw = kh / 1.6;
          const tot = ww + kw * 0.9;
          wx = Math.max(0, (sw - tot) / 2); wy = (sh - wh) / 2 - sh * 0.04;
          Object.assign(kid.style, { left: wx + ww - kw * 0.1 + 'px', top: sh - kh + 'px', width: kw + 'px', height: kh + 'px' });
        } else {
          ww = sw * 0.94; wh = Math.min(sh * 0.5, ww * 0.95);
          wx = (sw - ww) / 2; wy = 0;
          kh = Math.min(sh * 0.62, sw * 0.6 * 1.6); const kw = kh / 1.6;
          Object.assign(kid.style, { left: sw * 0.62 - kw / 2 + 'px', top: sh - kh + 'px', width: kw + 'px', height: kh + 'px' });
        }
        Object.assign(win.style, { left: wx + 'px', top: wy + 'px', width: ww + 'px', height: wh + 'px' });
        const cw = ww * 0.13;
        Object.assign(curL.style, { left: wx - cw * 0.45 + 'px', top: wy - wh * 0.03 + 'px', width: cw + 'px', height: wh * 1.06 + 'px' });
        Object.assign(curR.style, { left: wx + ww - cw * 0.55 + 'px', top: wy - wh * 0.03 + 'px', width: cw + 'px', height: wh * 1.06 + 'px' });
        g.root.style.setProperty('--ww', ww + 'px');
        g.root.style.setProperty('--kw', kh / 1.6 + 'px');
        const R = g.root.getBoundingClientRect(), S = scene.getBoundingClientRect();
        floor.style.top = S.top - R.top + sh * 0.93 + 'px';
        const th = tray.clientHeight, tw = tray.clientWidth;
        g.root.style.setProperty('--is', Math.max(70, Math.min(th * 0.92, (tw / 3) * 0.72, 150)) + 'px');
        dpr = Math.min(1.5, window.devicePixelRatio || 1);
        cv.width = Math.round(ww * dpr); cv.height = Math.round(wh * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        resetParts();
      }

      // ---------- weather particles inside the window ----------
      function resetParts() {
        parts = [];
        if (!w) return;
        const n = w.k === 'rain' ? 70 : w.k === 'snow' ? 55 : w.k === 'wind' ? 9 : 0;
        for (let i = 0; i < n; i++) parts.push(newPart(true));
      }
      function newPart(anywhere) {
        if (w.k === 'rain') return { x: rand(-0.1, 1) * ww, y: anywhere ? rand(0, wh) : rand(-wh * 0.3, 0), v: wh * rand(1.1, 1.6), l: rand(10, 20) };
        if (w.k === 'snow') return { x: rand(0, ww), y: anywhere ? rand(0, wh) : rand(-wh * 0.2, 0), v: wh * rand(0.08, 0.16), r: rand(2, 5), ph: rand(0, 6) };
        return { x: anywhere ? rand(0, ww) : rand(-ww * 0.3, -20), y: rand(0.1, 0.85) * wh, v: ww * rand(0.45, 0.8), ph: rand(0, 6), rot: rand(0, 6), e: pick(['🍃', '🍂', '🍃']), s: rand(18, 30) };
      }
      g.loop((dt, t) => {
        ctx.clearRect(0, 0, ww, wh);
        if (!w || !parts.length) return;
        const T = t / 1000;
        if (w.k === 'rain') {
          ctx.strokeStyle = 'rgba(235,245,255,.75)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          parts.forEach((p, i) => {
            p.y += p.v * dt; p.x += p.v * 0.12 * dt;
            if (p.y > wh) parts[i] = newPart(false);
            ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.l * 0.12, p.y - p.l);
          });
          ctx.stroke();
        } else if (w.k === 'snow') {
          ctx.fillStyle = '#fff';
          parts.forEach((p, i) => {
            p.y += p.v * dt;
            const x = p.x + Math.sin(T * 1.4 + p.ph) * 10;
            if (p.y > wh) parts[i] = newPart(false);
            ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 7); ctx.fill();
          });
        } else if (w.k === 'wind') {
          ctx.strokeStyle = 'rgba(255,255,255,.7)';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          for (let k = 0; k < 3; k++) {
            const y = wh * (0.25 + k * 0.2), x = ((T * ww * 0.7 + k * ww * 0.37) % (ww * 1.6)) - ww * 0.3;
            ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 40, y - 14, x + 80, y); ctx.stroke();
          }
          parts.forEach((p, i) => {
            p.x += p.v * dt; p.rot += dt * 5;
            if (p.x > ww + 40) parts[i] = newPart(false);
            const y = p.y + Math.sin(T * 3 + p.ph) * 16;
            ctx.save(); ctx.translate(p.x, y); ctx.rotate(p.rot);
            ctx.drawImage(FX.emojiImg(p.e), -p.s / 2, -p.s / 2, p.s, p.s);
            ctx.restore();
          });
        }
      });

      // ---------- the child ----------
      function setMood(m) {
        kid.classList.remove('cold', 'happy');
        mood.innerHTML = '';
        if (m === 'happy') { kid.classList.add('happy'); setMouth('smile'); return; }
        if (m === 'cold') { kid.classList.add('cold'); setMouth('sad'); return; }
        if (m === 'hot') { setMouth('o'); addW(mood, '💦', [{ x: 80, y: 14, k: 0.24 }]); return; }
        if (m === 'wet') { setMouth('sad'); addW(mood, '💧', [{ x: 22, y: 8, k: 0.2 }, { x: 74, y: 12, k: 0.18 }]); return; }
        setMouth('sad');
      }
      function addW(layer, e, spots) {
        spots.forEach((s) => {
          const d = el('div', 'w', `<span>${e}</span>`);
          d.style.left = s.x + '%';
          d.style.top = s.y + '%';
          d.style.setProperty('--k', s.k);
          layer.append(d);
          App.popIn(d.firstChild);
        });
      }
      function undress() {
        wear.innerHTML = '';
        kid.classList.remove('umb');
      }

      // ---------- rounds ----------
      const ask = () => g.say(`${w.t} ${w.q}`);

      function nextWeather() {
        busy = false; wrong = 0;
        if (!queue.length) {
          queue = shuffle(WEATHER);
          if (queue[0] === last) queue.push(queue.shift());
        }
        w = queue.shift();
        last = w;
        Object.keys(skies).forEach((k) => skies[k].classList.toggle('on', k === w.k));
        resetParts();
        undress();
        setMood(w.mood);
        q.querySelector('.t').textContent = `${w.e} ${w.t} ${w.q}`;
        correct = pick(w.good);
        const opts = shuffle([correct, ...shuffle(w.bad).slice(0, 2)]);
        tray.innerHTML = '';
        items = opts.map((e, i) => {
          const it = el('div', 'wt-it', `<span class="v">${e}</span>`);
          it.style.setProperty('--d', -i * 0.6 + 's');
          it.setAttribute('aria-label', ITEM[e].n);
          tray.append(it);
          App.popIn(it.firstChild, 500 + i * 130);
          const o = { e, el: it, v: it.firstChild, down: null };
          App.draggable(g, it, {
            onStart: () => {
              poke();
              it.classList.remove('hint');
              const r = it.getBoundingClientRect();
              o.down = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            },
            onDrop: (pt, st) => drop(o, pt, st),
          });
          return o;
        });
        weatherSound(w.k);
        askT = g.timeout(ask, 700);
      }

      function weatherSound(k) {
        if (k === 'sun') Sound.ding();
        else if (k === 'rain') Sound.noise({ dur: 1.4, vol: 0.14, freq: 3500, q: 0.3, type: 'highpass' });
        else if (k === 'snow') Sound.sparkle();
        else Sound.whoosh();
      }

      function drop(o, pt, st) {
        if (busy) return false;
        const kr = kid.getBoundingClientRect();
        const pad = kr.width * 0.25;
        const onKid = pt.x > kr.left - pad && pt.x < kr.right + pad && pt.y > kr.top - pad && pt.y < kr.bottom + pad;
        const tapped = o.down && App.dist(pt, o.down) < 16;
        if (!onKid && !tapped) return false;
        if (askT) g.clear(askT);
        const info = ITEM[o.e];
        if (o.e === correct) {
          busy = true;
          kid.classList.remove('cold');
          const spot = SPOT[info.at][0];
          const r = kid.getBoundingClientRect();
          const tp = { x: r.left + (r.width * spot.x) / 100, y: r.top + (r.height * spot.y) / 100 };
          st.snapTo(tp, (r.width * spot.k * 0.9) / (o.el.offsetWidth * 0.62), 450);
          st.lock();
          o.el.classList.add('placed');
          Sound.drop();
          g.timeout(() => {
            o.el.style.visibility = 'hidden';
            if (info.at === 'umb') kid.classList.add('umb');
            addW(wear, o.e, SPOT[info.at]);
            setMood('happy');
            Sound.good();
            FX.burst(tp.x, tp.y, { count: 28 });
            FX.burst(tp.x, tp.y, { emojis: ['💖', '✨'], count: 6, speed: 380, g: 300 });
          }, 460);
          g.say(`نعم! ${info.n} ${w.yes}!`);
          done++;
          g.progress(done, SET);
          if (done >= SET) {
            g.timeout(() => g.celebrate({ emoji: '🌈', say: `${g.cheer()} أنت تعرف الطقس!`, then: () => { done = 0; g.progress(0, SET); nextWeather(); } }), 2800);
          } else {
            g.timeout(nextWeather, 3200);
          }
          return true;
        }
        wrong++;
        Sound.oops();
        App.anim(o.v, 'shake', 550);
        if (w.k === 'wind' && info.fly) { Sound.whoosh(); g.say(`الريح قوية! ستطير ${info.n}!`); }
        else g.say(`${info.n}؟ ${w.no}`);
        if (w.mood === 'cold') { kid.classList.remove('cold'); void kid.offsetWidth; kid.classList.add('cold'); }
        App.anim(kid.querySelector('.body'), 'shake', 500);
        if (wrong >= 2) showHint();
        askT = g.timeout(ask, 2600);
        return false;
      }

      function showHint() {
        const it = items.find((x) => x.e === correct);
        if (!it) return;
        it.el.classList.add('hint');
        App.handHint(g, it.el, kid);
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        ask();
        showHint();
      });

      kid.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive || busy) return;
        poke();
        Sound.tap();
        App.anim(kid.querySelector('.body'), 'pulse', 600);
        ask();
      });
      q.addEventListener('click', () => { Sound.tap(); poke(); if (w) ask(); });
      g.onResize(layout);
      layout();
      g.progress(0, SET);
      nextWeather();
    },
  });
})();
