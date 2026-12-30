/* 17 — زيّن الكعكة: drag sweets onto a big layered cake, sprinkle it, add candles, then blow them out */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-cake .ck-cake{position:absolute;z-index:2;left:0;top:0;width:300px;height:280px}
.g-cake .ck-cake.out{animation:cake-out .55s ease-in forwards}
.g-cake .ck-cake.in{animation:cake-in .7s cubic-bezier(.34,1.3,.64,1)}
.g-cake .ck-cake>svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible}
.g-cake .ck-layer{position:absolute;inset:0;pointer-events:none}
.g-cake .ck-deco{position:absolute;font-size:calc(var(--cw,300px)*.1);line-height:1;transform:translate(-50%,-50%);pointer-events:auto;cursor:pointer}
.g-cake .ck-deco span{display:block;animation:cake-stick .5s cubic-bezier(.34,1.56,.64,1) both;filter:drop-shadow(0 .4vmin 0 rgba(42,34,87,.2))}
.g-cake .ck-deco.wig span{animation:cake-wig .5s ease-in-out}
.g-cake .ck-spr{position:absolute;width:calc(var(--cw,300px)*.03);height:calc(var(--cw,300px)*.01);transform:translate(-50%,-50%) rotate(var(--r,0deg))}
.g-cake .ck-spr i{display:block;width:100%;height:100%;border-radius:999px;background:var(--c);box-shadow:0 1px 0 rgba(0,0,0,.15);animation:cake-fall .45s ease-in both;animation-delay:var(--dl,0s)}
.g-cake .ck-cdl{position:absolute;width:calc(var(--cw,300px)*.042);height:calc(var(--cw,300px)*.2);transform:translate(-50%,-100%);transition:left .35s cubic-bezier(.34,1.4,.64,1),top .35s cubic-bezier(.34,1.4,.64,1)}
.g-cake .ck-cdl.new{transform-origin:50% 100%;animation:cake-pop .5s cubic-bezier(.34,1.56,.64,1)}
.g-cake .ck-cdl .stk{position:absolute;left:0;right:0;bottom:0;height:64%;border-radius:calc(var(--cw,300px)*.01);background:repeating-linear-gradient(150deg,var(--cc) 0 calc(var(--cw,300px)*.018),#fff calc(var(--cw,300px)*.018) calc(var(--cw,300px)*.03));box-shadow:inset calc(var(--cw,300px)*-.008) 0 0 rgba(0,0,0,.14)}
.g-cake .ck-cdl .wk{position:absolute;left:44%;width:12%;bottom:63%;height:8%;background:#4a3a3a;border-radius:2px}
.g-cake .ck-cdl .fl{position:absolute;left:50%;bottom:69%;width:170%;height:34%;margin-left:-85%;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(ellipse at 50% 72%,#fff 0 16%,#ffe066 32%,#ffa21f 62%,rgba(255,140,0,0) 72%);transform-origin:50% 100%;animation:cake-flick .22s ease-in-out infinite alternate}
.g-cake .ck-cdl .fl{rotate:calc(var(--wind,0)*46deg);scale:calc(1 + var(--wind,0)*.25) calc(1 - var(--wind,0)*.42)}
.g-cake .ck-act.hear{animation:ck-hear 1.1s ease-out infinite}
@keyframes ck-hear{0%{box-shadow:0 1vmin 0 var(--bd),0 0 0 0 rgba(63,160,255,.75)}100%{box-shadow:0 1vmin 0 var(--bd),0 0 0 5vmin rgba(63,160,255,0)}}
.g-cake .ck-cdl .fl::after{content:"";position:absolute;left:-90%;right:-90%;top:-60%;bottom:-60%;border-radius:50%;background:radial-gradient(circle,rgba(255,214,110,.5),rgba(255,214,110,0) 62%)}
.g-cake .ck-cdl.out .fl{animation:cake-outfl .35s ease-in forwards}
.g-cake .ck-smoke{position:absolute;width:calc(var(--cw,300px)*.05);height:calc(var(--cw,300px)*.05);margin:calc(var(--cw,300px)*-.025) 0 0 calc(var(--cw,300px)*-.025);border-radius:50%;background:rgba(225,225,240,.85);opacity:0;animation:cake-smoke 1.5s ease-out forwards;animation-delay:var(--dl,0s)}
.g-cake .ck-tray{position:absolute;z-index:4;left:0;right:0;bottom:0;display:grid;justify-content:center;grid-template-columns:repeat(var(--cols,8),var(--ss,90px));gap:var(--tg,10px)}
.g-cake .ck-slot{position:relative;width:var(--ss,90px);height:var(--ss,90px);border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff 0 55%,#f6eeff 70%,#e9ddff 100%);box-shadow:0 .8vmin 0 rgba(42,34,87,.14),inset 0 -.6vmin 0 rgba(42,34,87,.06)}
.g-cake .ck-pc{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(var(--ss,90px)*.6);line-height:1;touch-action:none;cursor:grab}
.g-cake .ck-pc .v{display:block;animation:cake-bob 2.6s ease-in-out infinite;animation-delay:var(--dl,0s)}
.g-cake .ck-pc.dragging .v{animation:none}
.g-cake .ck-pc .v.hint{animation:pulse .8s ease-in-out infinite}
.g-cake .ck-sprb{display:grid;place-items:center}
.g-cake .ck-sprb svg{width:72%;height:72%;display:block;overflow:visible}
.g-cake .ck-sprb.shake{animation:cake-shake .5s ease-in-out}
.g-cake .ck-act{position:absolute;z-index:5;left:0;top:0;width:var(--ab,90px);height:var(--ab,90px);border-radius:50%;display:grid;place-items:center;font-size:calc(var(--ab,90px)*.52);line-height:1;background:radial-gradient(circle at 35% 30%,#fff 0,var(--bc) 72%);box-shadow:0 1vmin 0 var(--bd),0 2vmin 3vmin rgba(42,34,87,.2);transition:opacity .3s}
.g-cake .ck-act:active{transform:translateY(.6vmin) scale(.95)}
.g-cake .ck-act.candle{--bc:#ffc2dc;--bd:#e07aa8}
.g-cake .ck-act.blow{--bc:#7fc9ff;--bd:#3a86c8}
.g-cake .ck-act.off{opacity:0;pointer-events:none}
.g-cake .ck-act.puff{animation:cake-puff .6s ease-out}
.g-cake .ck-act .n{position:absolute;top:-6%;right:-6%;min-width:42%;height:42%;padding:0 .2em;border-radius:999px;background:#ff5f9e;color:#fff;font-weight:800;font-size:.5em;line-height:1;display:grid;place-items:center;box-shadow:0 0 0 .5vmin #fff}
.g-cake .ck-act .n:empty{display:none}
.g-cake .ck-act .lb{position:absolute;left:50%;bottom:-26%;transform:translateX(-50%);padding:.12em .7em;border-radius:999px;background:#fff;color:var(--ink);font-weight:800;font-size:max(13px,.3em);line-height:1.3;white-space:nowrap;box-shadow:0 .5vmin 0 rgba(42,34,87,.12)}
.g-cake .ck-gust{position:absolute;z-index:7;left:0;top:0;height:max(5px,.9vmin);border-radius:999px;background:rgba(255,255,255,.95);box-shadow:0 0 1vmin rgba(120,190,255,.8);pointer-events:none;opacity:0}
@keyframes cake-out{to{transform:translateX(-130vw) rotate(-14deg)}}
@keyframes cake-in{from{transform:translateX(130vw) rotate(12deg)}to{transform:none}}
@keyframes cake-stick{0%{transform:translateY(-30%) scale(1.5);opacity:.6}55%{transform:scale(.82,1.12);opacity:1}100%{transform:none}}
@keyframes cake-wig{25%{transform:rotate(-16deg) scale(1.12)}60%{transform:rotate(12deg)}}
@keyframes cake-fall{from{transform:translateY(-10vmin);opacity:0}to{transform:none;opacity:1}}
@keyframes cake-pop{0%{transform:translate(-50%,-100%) scale(0)}70%{transform:translate(-50%,-100%) scale(1.15)}100%{transform:translate(-50%,-100%) scale(1)}}
@keyframes cake-flick{from{transform:scale(1,1) rotate(-3deg)}to{transform:scale(.9,1.1) rotate(3deg)}}
@keyframes cake-outfl{to{transform:scale(.1,.4) translateY(30%);opacity:0}}
@keyframes cake-smoke{0%{transform:translate(0,0) scale(.4);opacity:.9}100%{transform:translate(2.5vmin,-14vmin) scale(2.4);opacity:0}}
@keyframes cake-bob{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7%) rotate(5deg)}}
@keyframes cake-shake{20%{transform:rotate(-20deg) translateY(-6%)}45%{transform:rotate(18deg) translateY(-6%)}70%{transform:rotate(-12deg)}}
@keyframes cake-puff{30%{transform:scale(1.22,.86)}60%{transform:scale(.94,1.08)}}
`);

  const DECOS = [
    { e: '🍓', n: 'فراولة' }, { e: '🍒', n: 'كرز' }, { e: '🍫', n: 'شوكولاتة' }, { e: '🍬', n: 'حلوى' },
    { e: '⭐', n: 'نجمة' }, { e: '🌸', n: 'زهرة' }, { e: '🫐', n: 'توت' },
  ];
  const CAKES = [
    { n: 'الفراولة', frost: '#ff9cc8', fd: '#e56aa2', sponge: '#ffe2a8' },
    { n: 'الشوكولاتة', frost: '#7a4528', fd: '#56301a', sponge: '#d39a66' },
    { n: 'الفستق', frost: '#b5e88a', fd: '#84c657', sponge: '#fff0c2' },
    { n: 'التوت', frost: '#b99bff', fd: '#8c68ea', sponge: '#ffe8f2' },
    { n: 'الفانيلا', frost: '#fff6dc', fd: '#e6d3a0', sponge: '#b77b4f' },
    { n: 'البرتقال', frost: '#ffb35a', fd: '#ea8820', sponge: '#fff0c2' },
    { n: 'الليمون', frost: '#fff07a', fd: '#e2c832', sponge: '#ffd9e6' },
  ];
  const CANDLE_COLS = ['#ff6fa8', '#4dabff', '#ffc93a', '#3ddc84', '#b06bff'];
  const CANDLE_NOTES = [523.25, 659.25, 783.99, 880, 1046.5];
  const SPRINKLE_COLS = ['#ff5a7a', '#4dabff', '#ffc93a', '#3ddc84', '#b06bff', '#ff9a2e', '#ffffff'];
  // an original little celebration tune: [frequency, beats]
  const TUNE = [[523.25, 1], [659.25, 1], [783.99, 1], [1046.5, 2], [880, 1], [783.99, 1], [659.25, 2], [698.46, 1], [880, 1], [783.99, 1], [659.25, 1], [587.33, 1], [659.25, 1], [523.25, 3]];
  const BASS = [[130.81, 0, 3], [164.81, 3, 2], [174.61, 5, 4], [146.83, 9, 2], [196, 11, 4], [130.81, 15, 3]];
  const SPRINKLE_SVG =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="7" cy="5" r="1.6" fill="#ff5a7a"/><circle cx="33" cy="8" r="1.6" fill="#4dabff"/><circle cx="5" cy="13" r="1.4" fill="#3ddc84"/>' +
    '<rect x="13" y="3" width="14" height="7" rx="2.5" fill="#ff8fc0"/><rect x="10" y="9" width="20" height="27" rx="6" fill="#fff" stroke="#d8ccf2" stroke-width="2"/>' +
    '<g stroke-width="2.8" stroke-linecap="round" fill="none"><path d="M15 16 l3 2" stroke="#ff5a7a"/><path d="M22 15 l3 -1" stroke="#4dabff"/><path d="M16 23 l-1 3" stroke="#ffc93a"/><path d="M23 22 l3 2" stroke="#3ddc84"/><path d="M19 29 h3" stroke="#b06bff"/><path d="M14 30 l2 -2" stroke="#ff9a2e"/></g></svg>';

  function drips(cx, cy, rx, ry, depth, n) {
    const drops = [];
    for (let i = 0; i < n; i++) drops.push({ u: (i + 0.5 + rand(-0.2, 0.2)) / n, w: rand(0.03, 0.05), L: rand(0.5, 1.7) * depth });
    let d = `M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`;
    const S = 72;
    for (let s = 0; s <= S; s++) {
      const u = 1 - s / S, x = cx - rx + 2 * rx * u, ex = (x - cx) / rx;
      const y = cy + ry * Math.sqrt(Math.max(0, 1 - ex * ex)) + depth;
      let extra = 0;
      for (const dp of drops) {
        const q = (u - dp.u) / dp.w;
        if (Math.abs(q) < 1) extra = Math.max(extra, dp.L * Math.sqrt(1 - q * q));
      }
      d += ` L${x.toFixed(1)} ${(y + extra).toFixed(1)}`;
    }
    return d + ' Z';
  }
  let uid = 0;
  function cakeSVG(k) {
    const id = 'cks' + ++uid;
    return (
      `<svg viewBox="0 0 300 280" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".16"/><stop offset=".3" stop-color="#fff" stop-opacity=".14"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs>` +
      '<ellipse cx="150" cy="259" rx="140" ry="16" fill="rgba(42,34,87,.14)"/>' +
      '<ellipse cx="150" cy="248" rx="146" ry="25" fill="#fff" stroke="#e3d9f6" stroke-width="3"/><ellipse cx="150" cy="245" rx="126" ry="18" fill="#f3eefc"/>' +
      `<path d="M30 170 V230 A120 22 0 0 0 270 230 V170 Z" fill="${k.sponge}"/>` +
      '<path d="M30 198 A120 22 0 0 0 270 198 V210 A120 22 0 0 1 30 210 Z" fill="#fffaf0"/>' +
      `<path d="M30 170 V230 A120 22 0 0 0 270 230 V170 Z" fill="url(#${id})"/>` +
      `<path d="${drips(150, 170, 120, 22, 9, 9)}" fill="${k.frost}" stroke="${k.fd}" stroke-width="2" stroke-linejoin="round"/>` +
      '<ellipse cx="128" cy="163" rx="62" ry="9" fill="#fff" opacity=".28"/>' +
      `<path d="M80 104 V160 A70 14 0 0 0 220 160 V104 Z" fill="${k.sponge}"/>` +
      '<path d="M80 128 A70 14 0 0 0 220 128 V138 A70 14 0 0 1 80 138 Z" fill="#fffaf0"/>' +
      `<path d="M80 104 V160 A70 14 0 0 0 220 160 V104 Z" fill="url(#${id})"/>` +
      `<path d="${drips(150, 104, 70, 14, 7, 6)}" fill="${k.frost}" stroke="${k.fd}" stroke-width="2" stroke-linejoin="round"/>` +
      '<ellipse cx="138" cy="99" rx="34" ry="5.5" fill="#fff" opacity=".3"/></svg>'
    );
  }
  // is a point (in cake viewBox units) on one of the two tiers?
  const tier = (x, y, cx, top, bot, rx, ry) => {
    const ex = (x - cx) / (rx + 6);
    if (Math.abs(ex) > 1) return false;
    const h = ry * Math.sqrt(1 - ex * ex);
    return y >= top - h - 4 && y <= bot + h + 4;
  };
  const onCake = (x, y) => tier(x, y, 150, 170, 230, 120, 22) || tier(x, y, 150, 104, 160, 70, 14);

  App.register({
    id: 'cake',
    name: 'زيّن الكعكة',
    emoji: '🎂',
    colors: ['#ffc7da', '#ff8fb1', '#d65a82'],
    bg: 'radial-gradient(circle at 50% 42%,rgba(255,255,255,.85) 0 22%,rgba(255,255,255,0) 52%),repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 6vmin,rgba(255,255,255,0) 6vmin 12vmin),linear-gradient(180deg,#ffe3ef 0%,#ffd6e6 60%,#f8c6db 100%)',
    cat: 'colors', also: { cakes: 2 },
    start(g) {
      let kIdx = Math.floor(Math.random() * CAKES.length), busy = false, candles = [], decoCount = 0, lastMiss = 0, vmin = 8, cw = 300;
      const q = el('button', 'q-bubble', '<span class="t">زيّن الكعكة!</span><span class="spk">🔊</span>');
      const cake = el('div', 'ck-cake');
      const tray = el('div', 'ck-tray');
      const candleBtn = el('button', 'ck-act candle', '🕯️<b class="n"></b>');
      const blowBtn = el('button', 'ck-act blow off', '😮‍💨<span class="lb">انفخ!</span>');
      candleBtn.setAttribute('aria-label', 'أضف شمعة');
      blowBtn.setAttribute('aria-label', 'انفخ');
      g.root.append(cake, tray, candleBtn, blowBtn, q);
      let sprLayer, decoLayer, candleLayer;

      const K = () => CAKES[kIdx];
      // the cake for the album: painted again from what lies on it
      const work = g.work(() => {
        const k = 4, at = (n) => [parseFloat(n.style.left) * 3 * k, parseFloat(n.style.top) * 2.8 * k];
        const spr = [...sprLayer.children].map((n) => [at(n), parseFloat(n.style.getPropertyValue('--r')), n.style.getPropertyValue('--c')]);
        const decos = [...decoLayer.children].map((n) => [at(n), n.textContent]), lights = candles.map((c, i) => [c.x * k, c.y * k, CANDLE_COLS[i]]);
        const svg = cake.querySelector('svg').cloneNode(true);
        svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); svg.setAttribute('width', 300 * k); svg.setAttribute('height', 280 * k);
        return App.svgPic(svg.outerHTML, 300 * k, 280 * k, (c, w, h) => { const q = c.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, w * 0.7); q.addColorStop(0, '#fff'); q.addColorStop(1, '#ffcfe2'); c.fillStyle = q; c.fillRect(0, 0, w, h); }).then((cv) => {
          const c = cv.getContext('2d');
          spr.forEach(([[x, y], r, col]) => { c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 180); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 18, 6, 0, 0, 7); c.fill(); c.restore(); });
          decos.forEach(([[x, y], e]) => c.drawImage(FX.emojiImg(e), x - 72, y - 72, 144, 144));
          lights.sort((a, b) => a[1] - b[1]).forEach(([x, y, col]) => {
            for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : col; c.fillRect(x - 24, y - 26 * (i + 1), 48, 27); }
            c.fillStyle = '#4a3a3a'; c.fillRect(x - 3, y - 172, 6, 18);
            const f = c.createRadialGradient(x, y - 192, 2, x, y - 196, 46); f.addColorStop(0, '#fff'); f.addColorStop(0.35, '#ffe066'); f.addColorStop(0.7, '#ffa21f'); f.addColorStop(1, 'rgba(255,140,0,0)');
            c.fillStyle = f; c.beginPath(); c.ellipse(x, y - 200, 30, 46, 0, 0, 7); c.fill();
          });
          return cv;
        });
      });

      function build() {
        cake.innerHTML = cakeSVG(K()) + '<div class="ck-layer spr"></div><div class="ck-layer deco"></div><div class="ck-layer cdl"></div>';
        sprLayer = cake.querySelector('.spr');
        decoLayer = cake.querySelector('.deco');
        candleLayer = cake.querySelector('.cdl');
        candles = [];
        decoCount = 0;
        candleBtn.querySelector('.n').textContent = '';
        blowBtn.classList.add('off');
        blowBtn.classList.remove('pulse');
        candleBtn.classList.remove('pulse');
      }

      // ---------- tray ----------
      const slots = DECOS.map((d) => {
        const slot = el('div', 'ck-slot');
        tray.append(slot);
        return { d, slot, pc: null };
      });
      const sprBtn = el('button', 'ck-slot ck-sprb', SPRINKLE_SVG);
      sprBtn.setAttribute('aria-label', 'رشّة ملوّنة');
      tray.append(sprBtn);

      // the cake's layout box (ignores its slide / pop animations)
      function cakeBox() {
        const rr = g.root.getBoundingClientRect();
        const left = rr.left + cake.offsetLeft, top = rr.top + cake.offsetTop, width = cake.offsetWidth || 1, height = cake.offsetHeight || 1;
        return { left, top, width, height, right: left + width, bottom: top + height };
      }

      function toCake(pt) {
        const r = cakeBox();
        return { x: ((pt.x - r.left) / r.width) * 300, y: ((pt.y - r.top) / r.height) * 280 };
      }

      function fillSlot(s, delay) {
        const pc = el('div', 'ck-pc', `<span class="v">${s.d.e}</span>`);
        pc.firstChild.style.setProperty('--dl', rand(-2.6, 0).toFixed(2) + 's');
        s.slot.append(pc);
        s.pc = pc;
        App.popIn(pc.firstChild, delay);
        let c0 = null;
        App.draggable(g, pc, {
          lift: 1.25,
          onStart: () => {
            poke();
            c0 = App.center(pc.getBoundingClientRect());
            pc.firstChild.classList.remove('hint');
            g.say(s.d.n);
          },
          onDrop: (pt, st) => {
            if (busy) return false;
            const p = toCake(pt);
            if (!onCake(p.x, p.y)) {
              const now = performance.now();
              if (c0 && App.dist(pt, c0) > 60 && now - lastMiss > 4000) { lastMiss = now; g.say('ضعها على الكعكة!'); }
              return false;
            }
            const fs = parseFloat(getComputedStyle(pc).fontSize) || 60;
            st.snapTo(pt, Math.max(0.3, (cw * 0.1) / fs), 220);
            st.lock();
            Sound.drop();
            g.timeout(() => {
              addDeco(s.d.e, p);
              pc.remove();
              fillSlot(s, 120);
              Sound.blip(pick([784, 880, 1046.5, 1174.7]), 0.12);
              FX.burst(pt.x, pt.y, { count: 12, speed: 300, size: [5, 10], g: 500, life: [0.4, 0.8] });
            }, 230);
            return true;
          },
        });
      }

      function addDeco(e, p) {
        const d = el('div', 'ck-deco', `<span>${e}</span>`);
        d.style.left = (p.x / 300) * 100 + '%';
        d.style.top = (p.y / 280) * 100 + '%';
        decoLayer.append(d);
        decoCount++;
        if (decoLayer.children.length > 40) decoLayer.firstElementChild.remove();
        if (decoCount >= 3) work.touch();
        if (decoCount === 3) g.timeout(() => g.say(`${g.cheer()} أضف شمعة!`), 700);
        if (decoCount === 3) candleBtn.classList.add('pulse');
      }

      function sprinkle() {
        if (busy) return;
        poke();
        App.anim(sprBtn, 'shake', 520);
        Sound.sparkle();
        Sound.noise({ dur: 0.35, vol: 0.12, freq: 5000, q: 1 });
        Sound.noise({ dur: 0.3, vol: 0.1, freq: 4200, q: 1, delay: 0.18 });
        for (let i = 0; i < 26; i++) {
          let x = 0, y = 0, tries = 0;
          do { x = rand(30, 270); y = rand(86, 252); } while (!onCake(x, y) && ++tries < 30);
          if (!onCake(x, y)) continue;
          const s = el('i', 'ck-spr', '<i></i>');
          s.style.left = x / 3 + '%';
          s.style.top = y / 2.8 + '%';
          s.style.setProperty('--r', rand(0, 180).toFixed(0) + 'deg');
          s.style.setProperty('--c', pick(SPRINKLE_COLS));
          s.style.setProperty('--dl', rand(0, 0.35).toFixed(2) + 's');
          sprLayer.append(s);
        }
        while (sprLayer.children.length > 180) sprLayer.firstElementChild.remove();
        g.say('رشّة ملوّنة!');
      }
      sprBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) sprinkle(); });

      // ---------- candles ----------
      function placeCandles() {
        const n = candles.length;
        candles.forEach((c, i) => { c.x = 150 + (i - (n - 1) / 2) * 24; c.y = 104 + (i % 2 ? -4 : 3); });
        candles.slice().sort((a, b) => a.y - b.y).forEach((c) => {
          c.node.style.left = (c.x / 300) * 100 + '%';
          c.node.style.top = (c.y / 280) * 100 + '%';
          if (c.node.parentNode !== candleLayer || c.node.nextSibling) candleLayer.append(c.node);
        });
      }

      function addCandle() {
        poke();
        if (busy) return;
        candleBtn.classList.remove('pulse');
        if (candles.length >= 5) {
          App.anim(candleBtn, 'shake', 520);
          Sound.tap();
          g.say('خمس شموع تكفي! انفخ');
          blowBtn.classList.add('pulse');
          return;
        }
        const i = candles.length;
        const node = el('div', 'ck-cdl new', '<i class="stk"></i><i class="wk"></i><i class="fl"></i>');
        node.style.setProperty('--cc', CANDLE_COLS[i]);
        candleLayer.append(node);
        const c = { node, x: 150, y: 104 };
        candles.push(c);
        placeCandles();
        g.timeout(() => node.classList.remove('new'), 520);
        Sound.note(CANDLE_NOTES[i], 0.25);
        g.say(App.NUMS[i + 1]);
        candleBtn.querySelector('.n').textContent = App.arNum(candles.length);
        const r = cakeBox();
        const fx = r.left + (c.x / 300) * r.width, fy = r.top + ((c.y - 52) / 280) * r.height;
        g.timeout(() => { for (let k = 0; k < 4; k++) FX.sparkle(fx, fy, '#ffd23f'); }, 250);
        if (candles.length === 1) {
          blowBtn.classList.remove('off');
          App.popIn(blowBtn, 200);
          g.timeout(() => blowBtn.classList.add('pulse'), 700);
        }
      }

      function gust() {
        const rr = g.root.getBoundingClientRect(), b = blowBtn.getBoundingClientRect(), c = cakeBox();
        const from = { x: b.left + b.width / 2 - rr.left, y: b.top + b.height / 2 - rr.top };
        const to = { x: c.left + c.width / 2 - rr.left, y: c.top + (c.height * 60) / 280 - rr.top };
        const ang = Math.atan2(to.y - from.y, to.x - from.x);
        const len = Math.max(40, vmin * 9);
        for (let i = 0; i < 5; i++) {
          const l = el('div', 'ck-gust');
          l.style.width = len + 'px';
          g.root.append(l);
          const off = (i - 2) * vmin * 2.6;
          const px = -Math.sin(ang) * off, py = Math.cos(ang) * off;
          const T = (f, s) => `translate(${(from.x + (to.x - from.x) * f + px - len / 2).toFixed(1)}px,${(from.y + (to.y - from.y) * f + py).toFixed(1)}px) rotate(${ang}rad) scaleX(${s})`;
          try {
            const an = l.animate(
              [{ transform: T(0, 0.2), opacity: 0 }, { transform: T(0.35, 1), opacity: 1, offset: 0.35 }, { transform: T(1, 0.5), opacity: 0 }],
              { duration: 750, delay: i * 70, easing: 'ease-out', fill: 'both' }
            );
            an.onfinish = () => l.remove();
          } catch (e) {}
          g.timeout(() => l.remove(), 1300);
        }
      }

      function smoke(c) {
        for (let k = 0; k < 3; k++) {
          const s = el('i', 'ck-smoke');
          s.style.left = (c.x / 300) * 100 + '%';
          s.style.top = ((c.y - 52) / 280) * 100 + '%';
          s.style.setProperty('--dl', (k * 0.18).toFixed(2) + 's');
          candleLayer.append(s);
          g.timeout(() => s.remove(), 2200);
        }
      }

      function tune() {
        const beat = 0.15;
        let t = 0;
        TUNE.forEach(([f, d]) => {
          Sound.tone({ freq: f, type: 'triangle', dur: d * beat + 0.12, vol: 0.22, delay: t });
          Sound.tone({ freq: f * 2, dur: 0.12, vol: 0.05, delay: t });
          t += d * beat;
        });
        BASS.forEach(([f, at, d]) => Sound.tone({ freq: f, dur: d * beat + 0.1, vol: 0.16, delay: at * beat }));
        return t;
      }

      function blow() {
        poke();
        if (busy || !candles.length) return;
        busy = true;
        blowBtn.classList.remove('pulse');
        App.anim(blowBtn, 'puff', 620);
        gust();
        Sound.noise({ dur: 1.1, vol: 0.3, freq: 1000, sweep: 500, q: 0.5 });
        const n = candles.length;
        work.touch(); work.save(); // with its lights still burning
        candles.forEach((c, i) => g.timeout(() => {
          c.node.classList.add('out');
          smoke(c);
          Sound.tone({ freq: 380 - i * 25, slide: 180, dur: 0.14, vol: 0.06 });
        }, 420 + i * 130));
        const t1 = 420 + n * 130 + 350;
        g.timeout(() => {
          const r = cakeBox();
          FX.burst(r.left + r.width / 2, r.top + r.height * 0.25, { count: 40, speed: 620 });
          FX.burst(r.left + r.width / 2, r.top + r.height * 0.25, { emojis: ['🎉', '💖', '⭐'], count: 8, speed: 480, g: 500 });
          g.say('هييه!');
        }, t1);
        g.timeout(() => {
          const d = tune();
          g.timeout(() => g.celebrate({ work, emoji: '🎂', text: 'كعكة رائعة!', say: 'يمّ! كعكة رائعة!', then: newCake }), d * 1000 + 250);
        }, t1 + 350);
      }

      // ---------- with the child's own breath (src/mic.js) ----------
      // The first touch on the button listens, a second one blows for the child; without a microphone the first one does.
      let ear = null, turn = 0;
      function deaf() {
        turn++;
        if (ear) ear();
        ear = null;
        App.Mic.close();
        cake.style.removeProperty('--wind');
        blowBtn.classList.remove('hear');
      }
      g.cleanup = deaf;
      g.paused = (on) => { if (on && ear) deaf(); };
      function puff() {
        if (busy || !candles.length) return;
        if (ear || !App.Mic.wanted) { deaf(); blow(); return; }
        poke();
        const my = ++turn;
        ear = () => {};
        Sound.tap();
        blowBtn.classList.remove('pulse'); blowBtn.classList.add('hear');
        g.say('انفخ على الشموع بقوة!');
        g.quiet(async () => {
          if (my !== turn) return;
          const ok = await App.Mic.open();
          if (my !== turn) { if (!ear) App.Mic.close(); return; }
          if (!ok) { deaf(); blow(); return; }
          let wind = 0;
          ear = App.Mic.blow((s, done) => {
            if (!g.alive || g.held) return;
            wind += (s - wind) * 0.5; cake.style.setProperty('--wind', wind.toFixed(2));
            if (s > 0.2) poke();
            if (done) { deaf(); blow(); }
          });
          g.timeout(() => { if (my === turn) g.say('انفخ أقوى!'); }, 7000);
          g.timeout(() => { if (my === turn) { deaf(); blow(); } }, 16000); // nobody has to fail at a birthday cake
        }, 500, 2600);
      }

      function newCake() {
        work.next();
        cake.classList.add('out');
        Sound.whoosh();
        g.timeout(() => {
          kIdx = (kIdx + 1 + Math.floor(Math.random() * (CAKES.length - 1))) % CAKES.length;
          build();
          cake.classList.remove('out');
          cake.classList.add('in');
          g.timeout(() => cake.classList.remove('in'), 750);
          busy = false;
          g.say(`كعكة ${K().n}! زيّنها`);
        }, 560);
      }

      // tap a decoration on the cake → it wiggles
      g.on(cake, 'pointerdown', (e) => {
        const d = e.target && e.target.closest ? e.target.closest('.ck-deco') : null;
        if (!d) return;
        e.preventDefault();
        poke();
        App.anim(d, 'wig', 520);
        Sound.blip(pick([880, 1046.5, 1318.5]), 0.12);
      });

      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const rr = g.root.getBoundingClientRect(), qb = q.getBoundingClientRect();
        const ins = App.insets();
        vmin = Math.min(W, H) / 100;
        const side = Math.max(16, 3 * vmin, ins.left, ins.right), bot = ins.bottom + 2.5 * vmin;
        const availW = W - 2 * side;
        const land = W > H * 1.1;
        const gap = Math.max(8, 1.8 * vmin);
        let cols = 8, ss = (availW - 7 * gap) / 8;
        if (ss < 68) { cols = 4; ss = (availW - 3 * gap) / 4; }
        ss = Math.max(56, Math.min(ss, 104, H * 0.13));
        const rows = 8 / cols;
        tray.style.setProperty('--cols', cols);
        tray.style.setProperty('--ss', ss + 'px');
        tray.style.setProperty('--tg', gap + 'px');
        tray.style.bottom = bot + 'px';
        const trayH = rows * ss + (rows - 1) * gap;
        const ab = Math.max(64, Math.min(13 * vmin, 112));
        g.root.style.setProperty('--ab', ab + 'px');
        const top = qb.bottom - rr.top + 2 * vmin;
        let bottom = H - bot - trayH - 2.5 * vmin;
        let L = side, R = W - side;
        if (land) { L += ab + 4 * vmin; R -= ab + 4 * vmin; } else bottom -= ab * 1.3 + 2 * vmin;
        const aw = R - L, ah = bottom - top;
        cw = Math.max(150, Math.min(aw, (ah * 300) / 280, 640));
        const ch = (cw * 280) / 300;
        const x0 = L + (aw - cw) / 2, y0 = top + Math.max(0, (ah - ch) / 2);
        cake.style.left = x0 + 'px';
        cake.style.top = y0 + 'px';
        cake.style.width = cw + 'px';
        cake.style.height = ch + 'px';
        g.root.style.setProperty('--cw', cw + 'px');
        if (land) {
          const y = y0 + ch * 0.45 - ab / 2;
          candleBtn.style.left = W - side - ab - vmin + 'px';
          blowBtn.style.left = side + vmin + 'px';
          candleBtn.style.top = blowBtn.style.top = y + 'px';
        } else {
          const y = bottom + vmin;
          candleBtn.style.left = W / 2 + 3 * vmin + 'px';
          blowBtn.style.left = W / 2 - 3 * vmin - ab + 'px';
          candleBtn.style.top = blowBtn.style.top = y + 'px';
        }
      }

      const instruction = () => (busy ? '' : candles.length ? 'انفخ الشموع!' : decoCount < 3 ? 'زيّن الكعكة!' : 'أضف شمعة!');

      const poke = g.idle(10000, () => {
        if (busy || ear) return;
        if (candles.length) {
          g.say('انفخ الشموع!');
          blowBtn.classList.add('pulse');
        } else if (decoCount < 3) {
          g.say('اسحب الفراولة إلى الكعكة!');
          const s = slots[0];
          if (s.pc) { s.pc.firstChild.classList.add('hint'); App.handHint(g, s.pc, cake); }
        } else {
          g.say('أضف شمعة!');
          candleBtn.classList.add('pulse');
        }
      });

      candleBtn.addEventListener('click', addCandle);
      blowBtn.addEventListener('click', puff);
      q.addEventListener('click', () => { Sound.tap(); const t = instruction(); if (t) g.say(t); });
      g.onResize(layout);

      build();
      slots.forEach((s, i) => fillSlot(s, 250 + i * 70));
      App.popIn(sprBtn, 250 + 7 * 70);
      layout();
      App.popIn(cake);
      g.timeout(() => g.say(`كعكة ${K().n}! زيّن الكعكة`), 300);
    },
  });
})();
