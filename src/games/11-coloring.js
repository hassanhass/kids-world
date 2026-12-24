/* 11 — لوّن الصورة: a colouring book — pick a paint pot, tap a part of the picture and the paint spreads from the finger */
(() => {
  const { el, rand, pick, Sound, FX } = App;
  const NS = 'http://www.w3.org/2000/svg';

  App.style(`
.g-coloring{--nav:clamp(52px,10vmin,84px)}
.g-coloring .q-bubble .e{font-size:1.15em;line-height:1}
.g-coloring .cl-paper{position:absolute;z-index:2;left:0;top:0;width:200px;height:200px;border-radius:7%;background:#fff;box-shadow:0 1.2vmin 0 rgba(42,34,87,.12),0 2.6vmin 5vmin rgba(42,34,87,.16)}
.g-coloring .cl-paper.happy{animation:coloring-happy .9s ease-in-out}
.g-coloring .cl-paper svg{position:absolute;left:3%;top:3%;width:94%;height:94%;display:block;overflow:visible;touch-action:none}
.g-coloring .rg .f{fill:#fff}
.g-coloring .rg .f.hint{animation:coloring-hint .7s ease-in-out infinite alternate}
.g-coloring .rg .o{fill:none;stroke:#2a2257;stroke-width:4.2;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}
.g-coloring .rg .pt{pointer-events:none}
.g-coloring .cl-dt{fill:none;stroke:#2a2257;stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round;pointer-events:none}
.g-coloring .cl-nav{position:absolute;z-index:6;left:0;top:0;width:var(--nav);height:var(--nav);border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 .8vmin 0 rgba(42,34,87,.18),0 1.6vmin 3vmin rgba(42,34,87,.15);transition:transform .1s}
.g-coloring .cl-nav:active{transform:scale(.9)}
[dir=ltr] .g-coloring .cl-nav svg{transform:scaleX(-1)}
.g-coloring .cl-nav svg{width:48%;height:48%;fill:none;stroke:#ff4f9a;stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
.g-coloring .cl-pots{position:absolute;z-index:4;left:0;right:0;bottom:0;display:grid;justify-content:center;grid-template-columns:repeat(var(--cols,8),var(--ps,80px));column-gap:var(--pg,10px);row-gap:calc(var(--pg,10px)*.5)}
.g-coloring .cl-pot{position:relative;width:var(--ps);height:var(--ps);transition:transform .35s cubic-bezier(.34,1.56,.64,1)}
.g-coloring .cl-pot.on{transform:translateY(-15%) scale(1.08);z-index:2}
.g-coloring .cl-pot.on::after{content:"";position:absolute;left:4%;right:4%;bottom:-16%;height:12%;border-radius:50%;background:radial-gradient(ellipse,rgba(255,255,255,.95),rgba(255,255,255,0) 70%)}
.g-coloring .cl-pot .bd{position:absolute;left:13%;right:13%;top:30%;bottom:3%;border-radius:10% 10% 28% 28%/8% 8% 24% 24%;background:linear-gradient(90deg,rgba(255,255,255,.34),rgba(255,255,255,0) 32%,rgba(0,0,0,0) 66%,rgba(0,0,0,.2)),var(--d);box-shadow:0 .7vmin 0 rgba(42,34,87,.2)}
.g-coloring .cl-pot .pn{position:absolute;left:8%;right:8%;top:19%;height:23%;border-radius:50%;background:radial-gradient(ellipse at 40% 38%,rgba(255,255,255,.6) 0 14%,rgba(255,255,255,0) 42%),var(--c);box-shadow:0 0 0 calc(var(--ps)*.035) #fff,0 calc(var(--ps)*.03) 0 calc(var(--ps)*.035) rgba(42,34,87,.18)}
.g-coloring .cl-pot .dr{position:absolute;top:34%;width:12%;border-radius:0 0 999px 999px;background:var(--c)}
.g-coloring .cl-pot .dr.a{left:23%;height:26%}
.g-coloring .cl-pot .dr.b{left:47%;height:15%}
.g-coloring .cl-pot .dr.c{left:65%;height:33%}
.g-coloring .cl-pot .br{position:absolute;left:50%;bottom:66%;font-size:calc(var(--ps)*.52);line-height:1;opacity:0;transform:translate(-50%,30%) scale(.4);transition:opacity .25s,transform .35s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g-coloring .cl-pot.on .br{opacity:1;transform:translate(-50%,0) scale(1);animation:coloring-dip 1.6s ease-in-out .4s infinite}
.g-coloring .cl-pot.bounce .pn{animation:coloring-slosh .45s ease-in-out}
@keyframes coloring-happy{0%,100%{transform:scale(1) rotate(0)}25%{transform:scale(1.04) rotate(-2deg)}50%{transform:scale(.98) rotate(1.5deg)}75%{transform:scale(1.03) rotate(-1deg)}}
@keyframes coloring-hint{to{fill:#fff0a0}}
@keyframes coloring-dip{0%,100%{transform:translate(-50%,0) rotate(0)}50%{transform:translate(-50%,22%) rotate(-10deg)}}
@keyframes coloring-slosh{30%{transform:scale(1.12,.82)}65%{transform:scale(.94,1.08)}}
`);

  const PAINTS = [
    { n: 'أحمر', c: '#ff4141', d: '#c01c24' },
    { n: 'برتقالي', c: '#ff9a2e', d: '#d4600a' },
    { n: 'أصفر', c: '#ffd93a', d: '#dda400' },
    { n: 'أخضر', c: '#3fcf5f', d: '#1d8b38' },
    { n: 'أزرق', c: '#3b8cff', d: '#1550c0' },
    { n: 'بنفسجي', c: '#a66bff', d: '#6a2fd0' },
    { n: 'وردي', c: '#ff7ac4', d: '#cf3d8e' },
    { n: 'بنّي', c: '#b0703c', d: '#6f3f1c' },
  ];
  const BELLS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];

  // little drawing helpers (viewBox is 0..200)
  const DOT = (x, y, r = 2.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2a2257" stroke="none"/>`;
  const FACE = (x, y, s = 1) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${DOT(-5.5, -3)}${DOT(5.5, -3)}<path d="M-5 3.5 Q0 8.5 5 3.5"/>` +
    `<ellipse cx="-10" cy="3" rx="3" ry="1.8" fill="#ff7aa8" stroke="none" opacity=".55"/><ellipse cx="10" cy="3" rx="3" ry="1.8" fill="#ff7aa8" stroke="none" opacity=".55"/></g>`;
  const RAYS = (cx, cy, r1, r2, n = 8) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n;
      d += `M${(cx + Math.cos(a) * r1).toFixed(1)} ${(cy + Math.sin(a) * r1).toFixed(1)} L${(cx + Math.cos(a) * r2).toFixed(1)} ${(cy + Math.sin(a) * r2).toFixed(1)} `;
    }
    return `<path d="${d}"/>`;
  };
  const STAR = (cx, cy, R, r) => {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5, k = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + Math.cos(a) * k).toFixed(1) + ' ' + (cy + Math.sin(a) * k).toFixed(1) + ' ';
    }
    return `<path d="${d}Z"/>`;
  };

  // r: fillable regions (drawn in order, later ones on top); d: details clipped inside a region; t: details on top of everything
  const PICS = [
    {
      n: 'البيت', e: '🏠', p: 'بيت جميل!',
      r: [
        '<circle cx="38" cy="38" r="20"/>',
        '<rect x="48" y="92" width="104" height="84"/>',
        '<path d="M34 98 L100 42 L166 98 Z"/>',
        '<path d="M88 176 V138 Q88 124 100 124 Q112 124 112 138 V176 Z"/>',
        '<rect x="58" y="110" width="24" height="24" rx="2"/>',
        '<rect x="118" y="110" width="24" height="24" rx="2"/>',
        '<path d="M6 168 Q30 160 56 167 Q80 174 104 166 Q130 158 156 166 Q178 172 194 164 V190 Q194 194 190 194 H10 Q6 194 6 190 Z"/>',
      ],
      d: {
        0: FACE(38, 40, 1.1),
        3: DOT(106, 152, 2.6),
        4: '<path d="M70 110 V134 M58 122 H82"/>',
        5: '<path d="M130 110 V134 M118 122 H142"/>',
        6: '<path d="M24 184 l3 -6 l3 6 M150 186 l3 -6 l3 6 M172 182 l3 -6 l3 6" stroke-width="2.6"/>',
      },
      t: RAYS(38, 38, 25, 32),
    },
    {
      n: 'السمكة', e: '🐟', p: 'سمكة جميلة!',
      r: [
        '<path d="M138 100 L182 64 Q172 100 182 136 Z"/>',
        '<path d="M66 72 Q90 28 130 72 Z"/>',
        '<path d="M84 128 Q100 158 120 130 Z"/>',
        '<ellipse cx="96" cy="100" rx="58" ry="38"/>',
        '<rect x="86" y="56" width="14" height="90"/>',
        '<rect x="114" y="56" width="14" height="90"/>',
        '<circle cx="28" cy="54" r="13"/>',
        '<circle cx="50" cy="24" r="10"/>',
      ],
      clip: { 4: 3, 5: 3 },
      d: {
        3: '<circle cx="62" cy="92" r="8" fill="#fff"/>' + DOT(64, 92, 3.8) + '<path d="M44 111 Q52 118 61 112 M76 81 Q83 100 76 119"/>',
        6: '<path d="M21 50 Q23 45 28 44" stroke="#fff"/>',
        7: '<path d="M45 21 Q47 18 50 18" stroke="#fff"/>',
      },
      t: '<ellipse cx="96" cy="100" rx="58" ry="38" stroke-width="4.2"/>',
    },
    {
      n: 'الفراشة', e: '🦋', p: 'فراشة جميلة!',
      r: [
        '<path d="M98 92 C74 40 26 24 22 62 C20 92 56 104 98 100 Z"/>',
        '<path d="M102 92 C126 40 174 24 178 62 C180 92 144 104 102 100 Z"/>',
        '<path d="M98 106 C66 104 36 122 44 150 C52 176 88 160 98 116 Z"/>',
        '<path d="M102 106 C134 104 164 122 156 150 C148 176 112 160 102 116 Z"/>',
        '<circle cx="56" cy="68" r="13"/>',
        '<circle cx="144" cy="68" r="13"/>',
        '<rect x="90" y="76" width="20" height="88" rx="10"/>',
        '<circle cx="100" cy="64" r="15"/>',
      ],
      d: { 6: '<path d="M90 102 H110 M90 120 H110 M90 138 H110"/>', 7: FACE(100, 66, 1) },
      t: '<path d="M92 51 Q86 30 72 24 M108 51 Q114 30 128 24"/>' + DOT(72, 24, 4.5) + DOT(128, 24, 4.5),
    },
    {
      n: 'السيارة', e: '🚗', p: 'سيارة رائعة!',
      r: [
        '<path d="M54 100 L70 62 Q73 54 82 54 H128 Q137 54 140 62 L158 100 Z"/>',
        '<path d="M22 102 Q22 92 32 92 H166 Q180 92 180 106 V132 Q180 142 170 142 H32 Q22 142 22 132 Z"/>',
        '<path d="M66 90 L77 66 H96 V90 Z"/>',
        '<path d="M106 90 V66 H124 Q128 66 130 70 L141 90 Z"/>',
        '<path d="M6 154 H194 V186 Q194 192 188 192 H12 Q6 192 6 186 Z"/>',
        '<circle cx="58" cy="142" r="21"/>',
        '<circle cx="144" cy="142" r="21"/>',
        '<circle cx="172" cy="30" r="17"/>',
      ],
      d: {
        1: '<path d="M101 94 V138 M108 106 H118"/><rect x="167" y="102" width="10" height="13" rx="4" fill="#fff6a0"/><rect x="24" y="104" width="7" height="12" rx="3" fill="#ff9a9a"/>',
        4: '<path d="M18 176 H38 M68 176 H88 M118 176 H138 M166 176 H184"/>',
        5: '<circle cx="58" cy="142" r="7.5" fill="#fff"/>',
        6: '<circle cx="144" cy="142" r="7.5" fill="#fff"/>',
        7: FACE(172, 32, 0.9),
      },
      t: RAYS(172, 30, 22, 28),
    },
    {
      n: 'الزهرة', e: '🌼', p: 'زهرة جميلة!',
      r: [
        '<path d="M94 112 H106 V160 H94 Z"/>',
        '<path d="M106 142 Q132 112 160 120 Q142 152 106 150 Z"/>',
        '<path d="M58 154 Q58 150 62 150 H138 Q142 150 142 154 V160 Q142 164 138 164 H134 L127 194 H73 L66 164 H62 Q58 164 58 160 Z"/>',
        '<ellipse cx="100" cy="29" rx="18" ry="25"/>',
        '<ellipse cx="100" cy="103" rx="18" ry="25"/>',
        '<ellipse cx="63" cy="66" rx="25" ry="18"/>',
        '<ellipse cx="137" cy="66" rx="25" ry="18"/>',
        '<circle cx="100" cy="66" r="22"/>',
      ],
      d: { 1: '<path d="M112 146 Q134 132 152 124"/>', 2: '<path d="M62 164 H138"/>', 7: FACE(100, 67, 1.3) },
    },
    {
      n: 'الصاروخ', e: '🚀', p: 'صاروخ رائع!',
      r: [
        '<path d="M84 146 Q84 170 100 192 Q116 170 116 146 Z"/>',
        '<path d="M78 100 L44 140 Q40 156 54 156 H80 Z"/>',
        '<path d="M122 100 L156 140 Q160 156 146 156 H120 Z"/>',
        '<rect x="76" y="64" width="48" height="86" rx="6"/>',
        '<path d="M76 70 Q78 36 100 16 Q122 36 124 70 Z"/>',
        '<circle cx="100" cy="100" r="15"/>',
        STAR(36, 52, 20, 9),
        STAR(166, 80, 18, 8),
      ],
      d: {
        0: '<path d="M93 150 Q94 166 100 178 Q106 166 107 150"/>',
        3: '<path d="M76 128 H124"/>' + DOT(86, 140, 2.6) + DOT(114, 140, 2.6),
        5: '<path d="M92 95 Q94 89 100 88" stroke="#fff" stroke-width="3.4"/>',
      },
      t: DOT(30, 128, 2.6) + DOT(172, 150, 2.6) + DOT(158, 30, 2.2) + DOT(24, 170, 2.2) + DOT(56, 100, 1.8),
    },
    {
      n: 'الآيس كريم', e: '🍦', p: 'آيس كريم لذيذ!',
      r: [
        '<path d="M62 112 L100 194 L138 112 Z"/>',
        '<path d="M116 66 L138 26 Q141 21 146 24 L152 28 Q156 31 153 36 L130 76 Z"/>',
        '<circle cx="76" cy="108" r="26"/>',
        '<circle cx="124" cy="108" r="26"/>',
        '<circle cx="100" cy="74" r="29"/>',
        '<circle cx="100" cy="36" r="12"/>',
      ],
      d: {
        0: '<path d="M60 124 L122 186 M74 112 L132 170 M92 110 L140 158 M140 124 L78 186 M126 112 L68 170 M108 110 L60 158"/>',
        2: '<path d="M62 104 l5 -3 M80 120 l4 4 M70 92 l1 5"/>',
        3: '<path d="M118 98 l5 2 M134 116 l-3 5 M128 90 l4 -3"/>',
        4: FACE(100, 80, 1.2) + '<path d="M82 60 l4 -3 M116 58 l4 3 M100 51 l1 -5"/>',
        5: '<path d="M95 31 Q96 28 99 27" stroke="#fff"/>',
      },
      t: '<path d="M100 25 Q102 12 114 8"/>',
    },
    {
      n: 'القارب', e: '⛵', p: 'قارب جميل!',
      r: [
        '<circle cx="162" cy="40" r="20"/>',
        '<path d="M22 62 Q20 46 36 46 Q42 30 60 34 Q72 24 82 38 Q98 38 96 54 Q98 66 84 66 H32 Q22 66 22 62 Z"/>',
        '<path d="M106 40 L106 130 L154 130 Z"/>',
        '<path d="M94 58 L94 130 L56 130 Z"/>',
        '<path d="M100 14 L132 26 L100 38 Z"/>',
        '<path d="M36 136 H164 Q158 160 140 168 H60 Q42 160 36 136 Z"/>',
        '<path d="M6 162 Q22 152 38 162 T70 162 T102 162 T134 162 T166 162 T194 162 V188 Q194 194 188 194 H12 Q6 194 6 188 Z"/>',
      ],
      d: {
        0: FACE(162, 42, 1.05),
        5: '<circle cx="76" cy="148" r="5" fill="#fff"/><circle cx="100" cy="148" r="5" fill="#fff"/><circle cx="124" cy="148" r="5" fill="#fff"/>',
        6: '<path d="M30 179 Q38 174 46 179 M110 183 Q118 178 126 183 M158 177 Q166 172 174 177"/>',
      },
      t: RAYS(162, 40, 25, 32) + '<path d="M100 14 V136" stroke-width="4.2"/>',
    },
  ];

  let uid = 0;
  function svgFor(pic) {
    const id = 'clp' + ++uid;
    let defs = '', body = '';
    pic.r.forEach((s, i) => { defs += `<clipPath id="${id}-${i}">${s}</clipPath>`; });
    pic.r.forEach((s, i) => {
      const cl = pic.clip && pic.clip[i] != null ? ` clip-path="url(#${id}-${pic.clip[i]})"` : '';
      const det = pic.d && pic.d[i] ? `<g class="cl-dt" clip-path="url(#${id}-${i})">${pic.d[i]}</g>` : '';
      body += `<g class="rg" data-i="${i}"${cl}><g class="f">${s}</g><g class="pt" clip-path="url(#${id}-${i})"></g>${det}<g class="o">${s}</g></g>`;
    });
    return `<svg viewBox="0 0 200 200" xmlns="${NS}" role="img" aria-label="${pic.n}"><defs>${defs}</defs>${body}<g class="cl-dt">${pic.t || ''}</g></svg>`;
  }
  const CHEV = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  App.register({
    id: 'coloring',
    name: 'لوّن الصورة',
    emoji: '🖌️',
    colors: ['#8eeadf', '#2fc4b2', '#178a7c'],
    bg: 'radial-gradient(rgba(255,255,255,.55) 1.6px,transparent 2.2px) 0 0/28px 28px,linear-gradient(160deg,#fff1c7 0%,#ffe0ef 55%,#dff1ff 100%)',
    cat: 'colors',
    start(g) {
      let idx = App.store.get('coloring', 0) % PICS.length;
      let cur = 0, done = false, first = true, svg = null, regions = [];
      const colored = new Set();
      const anims = [];

      const q = el('button', 'q-bubble', '<span class="e"></span><span class="t"></span><span class="spk">🔊</span>');
      const paper = el('div', 'cl-paper');
      const pots = el('div', 'cl-pots');
      const prev = el('button', 'cl-nav prev', CHEV('M9 5l7 7-7 7'));
      const next = el('button', 'cl-nav next', CHEV('M15 5l-7 7 7 7'));
      prev.setAttribute('aria-label', 'الصورة السابقة');
      next.setAttribute('aria-label', 'الصورة التالية');
      g.root.append(paper, pots, q, prev, next);

      const potEls = PAINTS.map((p, k) => {
        const b = el('button', 'cl-pot', '<i class="bd"></i><i class="dr a"></i><i class="dr b"></i><i class="dr c"></i><i class="pn"></i><span class="br">🖌️</span>');
        b.style.setProperty('--c', p.c);
        b.style.setProperty('--d', p.d);
        b.setAttribute('aria-label', p.n);
        b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) choose(k); });
        pots.append(b);
        return b;
      });

      const pic = () => PICS[idx];
      // the coloured picture for the album; the styles of the page have to travel inside the drawing
      const work = g.work(() => {
        const k = svg.cloneNode(true), line = 'fill:none;stroke:#2a2257;stroke-linejoin:round;stroke-linecap:round;stroke-width:';
        k.setAttribute('width', 900); k.setAttribute('height', 900);
        k.insertAdjacentHTML('afterbegin', `<style>.f{fill:#fff}.o{${line}4.2}.cl-dt{${line}3.2}</style>`);
        return App.svgPic(k.outerHTML, 960, 960, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); });
      });

      function choose(k) {
        poke();
        cur = k;
        potEls.forEach((b, i) => b.classList.toggle('on', i === k));
        const b = potEls[k];
        App.anim(b, 'bounce', 460);
        Sound.blip(BELLS[k], 0.14);
        Sound.pick();
        g.say(PAINTS[k].n);
      }

      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const rr = g.root.getBoundingClientRect();
        const ins = App.insets();
        const vmin = Math.min(W, H) / 100;
        const side = Math.max(16, 3 * vmin, ins.left, ins.right);
        const bot = ins.bottom + 2.5 * vmin;
        const availW = W - 2 * side;
        const gap = Math.max(6, 1.6 * vmin);
        let cols = 8, ps = (availW - gap * 7) / 8;
        if (ps < 70) { cols = 4; ps = (availW - gap * 3) / 4; }
        ps = Math.max(44, Math.min(ps, 118, H * 0.15));
        const rows = 8 / cols;
        pots.style.setProperty('--cols', cols);
        pots.style.setProperty('--ps', ps + 'px');
        pots.style.setProperty('--pg', gap + 'px');
        pots.style.bottom = bot + 'px';
        const barH = rows * ps + (rows - 1) * gap * 0.5 + ps * 0.2;
        const qb = q.getBoundingClientRect();
        const nav = prev.offsetWidth || 60;
        const [lf, rt] = App.lang === 'en' ? [prev, next] : [next, prev]; // left and right arrow
        const boxTop = qb.bottom - rr.top + 2 * vmin;
        const boxBot = H - bot - barH - 2 * vmin;
        let pw = Math.max(140, Math.min(availW, boxBot - boxTop));
        const sides = (availW - pw) / 2 >= nav + 3 * vmin;
        let py = boxTop + Math.max(0, (boxBot - boxTop - pw) / 2);
        if (!sides) {
          // arrows go in the top row, next to the question bubble
          const ny = qb.top - rr.top + (qb.height - nav) / 2;
          lf.style.left = side + 'px';
          rt.style.left = W - side - nav + 'px';
          next.style.top = prev.style.top = ny + 'px';
          const top2 = Math.max(boxTop, ny + nav + 2 * vmin);
          pw = Math.max(140, Math.min(availW, boxBot - top2));
          py = top2 + Math.max(0, (boxBot - top2 - pw) / 2);
        }
        const px = (W - pw) / 2;
        paper.style.left = px + 'px';
        paper.style.top = py + 'px';
        paper.style.width = paper.style.height = pw + 'px';
        if (sides) {
          const ny = py + pw / 2 - nav / 2;
          lf.style.left = px - nav - 3 * vmin + 'px';
          rt.style.left = px + pw + 3 * vmin + 'px';
          next.style.top = prev.style.top = ny + 'px';
        }
      }

      function render() {
        const P = pic();
        done = false;
        colored.clear();
        anims.length = 0;
        paper.classList.remove('happy');
        paper.innerHTML = svgFor(P);
        svg = paper.querySelector('svg');
        regions = [...svg.querySelectorAll('.rg')].map((n) => {
          const f = n.querySelector('.f');
          return { n, f, pt: n.querySelector('.pt'), shape: f.firstElementChild };
        });
        q.querySelector('.e').textContent = P.e;
        q.querySelector('.t').textContent = P.n;
        g.progress(0, regions.length);
        App.store.set('coloring', idx);
        layout();
      }

      function intro() {
        const P = pic();
        g.say(first ? `لوّن ${P.n}! اختر لوناً، ثم المس الصورة` : `لوّن ${P.n}!`);
        first = false;
      }

      function go(d) {
        const old = work.next(); // a picture that is not finished is kept, too
        if (old) old.then((cv) => { if (cv) App.toAlbum(cv); });
        idx = (idx + d + PICS.length) % PICS.length;
        Sound.whoosh();
        render();
        App.popIn(paper);
        g.timeout(intro, 250);
        poke();
      }

      function toSvg(x, y) {
        const m = svg && svg.getScreenCTM();
        if (!m) return { x: 100, y: 100 };
        const p = svg.createSVGPoint();
        p.x = x; p.y = y;
        const r = p.matrixTransform(m.inverse());
        return { x: r.x, y: r.y };
      }

      function clearHint() { regions.forEach((r) => r.f.classList.remove('hint')); }

      function fill(i, p) {
        const R = regions[i], col = PAINTS[cur];
        let bb = { x: 0, y: 0, width: 200, height: 200 };
        try { bb = R.shape.getBBox(); } catch (e) {}
        const cs = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height]];
        const rad = Math.max(...cs.map(([x, y]) => Math.hypot(x - p.x, y - p.y))) + 4;
        const c = document.createElementNS(NS, 'circle');
        c.setAttribute('cx', p.x.toFixed(1));
        c.setAttribute('cy', p.y.toFixed(1));
        c.setAttribute('r', '0');
        c.setAttribute('fill', col.c);
        R.pt.appendChild(c);
        anims.push({ c, rad, t: 0, dur: 0.3 + rad / 420, i, col: col.c, pic: idx });
      }

      // grow the paint circles
      g.loop((dt) => {
        if (!anims.length) return;
        const fin = [];
        for (const a of anims) {
          a.t += dt;
          const u = Math.min(1, a.t / a.dur), e = 1 - Math.pow(1 - u, 3);
          a.c.setAttribute('r', (a.rad * e).toFixed(2));
          if (u >= 1) fin.push(a);
        }
        fin.forEach((a) => {
          anims.splice(anims.indexOf(a), 1);
          if (a.pic !== idx || !regions[a.i]) return;
          regions[a.i].f.style.fill = a.col;
          a.c.remove();
          if (!colored.has(a.i)) {
            colored.add(a.i);
            if (colored.size > 1) work.touch();
            g.progress(colored.size, regions.length);
            if (colored.size === regions.length) complete();
            else if (colored.size === Math.ceil(regions.length / 2)) g.say(pick(['رائع! أكمل', 'جميل! أكمل التلوين', 'أحسنت! أكمل']));
          }
        });
      });

      g.on(paper, 'pointerdown', (e) => {
        e.preventDefault();
        poke();
        clearHint();
        if (done || !svg) return;
        const t = e.target;
        const rg = t && t.closest ? t.closest('.rg') : null;
        if (!rg) { Sound.tap(); return; }
        const i = +rg.getAttribute('data-i');
        fill(i, toSvg(e.clientX, e.clientY));
        const col = PAINTS[cur];
        Sound.pop();
        FX.burst(e.clientX, e.clientY, { colors: [col.c, col.c, col.d, '#ffffff'], count: 14, speed: 330, size: [6, 12], g: 600, life: [0.4, 0.8], kinds: ['circle', 'star'] });
      });

      function complete() {
        done = true;
        clearHint();
        work.save();
        const P = pic();
        Sound.sparkle();
        paper.classList.add('happy');
        const r = paper.getBoundingClientRect();
        for (let k = 0; k < 4; k++) {
          g.timeout(() => FX.burst(r.left + r.width * rand(0.2, 0.8), r.top + r.height * rand(0.2, 0.7), { count: 18 }), k * 150);
        }
        g.timeout(() => g.celebrate({ work, emoji: P.e, text: P.p, say: `واو! ${P.p}`, then: () => go(1) }), 1000);
      }

      const poke = g.idle(10000, () => {
        if (done || !regions.length) return;
        const left = regions.filter((r, i) => !colored.has(i));
        if (!left.length) return;
        clearHint();
        pick(left).f.classList.add('hint');
        g.say('لوّن الأجزاء البيضاء!');
      });

      q.addEventListener('click', () => {
        Sound.tap();
        App.anim(q.querySelector('.e'), 'shake', 500);
        g.say(`لوّن ${pic().n}!`);
      });
      prev.addEventListener('click', () => go(-1));
      next.addEventListener('click', () => go(1));
      g.onResize(layout);

      render();
      potEls[0].classList.add('on');
      App.popIn(paper);
      potEls.forEach((b, i) => App.popIn(b, 200 + i * 60));
      g.timeout(intro, 300);
    },
  });
})();
