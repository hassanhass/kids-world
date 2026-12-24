/* عالم الصغار — the child's album: «أعمالي», every picture made in the games, and «ملصقاتي», the stickers won in them.
   App.reward(x, y) gives the next sticker · App.toAlbum(picture) lets a picture fly into the album · App.Album.open() */
(function () {
  const { $, el, rand, pick, Sound, Voice, FX, Keep, Girls: G } = App;
  const { TAU, clamp, lerp, star, flower } = App.Doll.util, { lg, rr, PAINT: P } = G;

  App.style(`
.book-btn svg{width:74%;height:74%;display:block}
.book-btn.bump{animation:bump .5s cubic-bezier(.34,1.56,.64,1)}
.book-btn.new::before{content:"";position:absolute;top:2%;inset-inline-end:2%;width:30%;height:30%;border-radius:50%;background:#ff3d6e;box-shadow:0 0 0 .35vmin #fff;animation:pulse 1.2s ease-in-out infinite}
.polaroid{display:inline-block;padding:1.5vmin 1.5vmin 4.4vmin;background:#fff;border-radius:1vmin;box-shadow:0 1.6vmin 4vmin rgba(42,34,87,.34)}
.polaroid canvas{display:block;border-radius:.4vmin}
.fly{position:fixed;z-index:110;left:0;top:0;pointer-events:none;will-change:transform}
.fly.st canvas{display:block;width:26vmin;height:26vmin}
#album{z-index:70;background:radial-gradient(rgba(255,255,255,.16) 1.4px,transparent 2px) 0 0/26px 26px,linear-gradient(165deg,#ffcf9e 0,#ff9fb8 48%,#b79cff 100%)}
.al-wrap{position:absolute;inset:0;display:flex;flex-direction:column;gap:1.6vmin;padding:calc(env(safe-area-inset-top,0px) + 1.4vmin) max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 1.8vmin) max(16px,env(safe-area-inset-left,0px))}
.al-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px}
.al-top>i{width:clamp(48px,9vmin,76px)}
.al-back svg{width:58%;height:58%}
[dir=ltr] .al-back svg,[dir=ltr] .al-nav svg{transform:scaleX(-1)}
.al-tabs{display:flex;gap:clamp(6px,1.4vmin,14px)}
.al-tabs button{display:flex;align-items:center;gap:.35em;height:clamp(44px,8.4vmin,70px);padding:0 .9em;border-radius:999px;background:rgba(255,255,255,.55);font-weight:800;font-size:clamp(17px,3.6vmin,32px);line-height:1;white-space:nowrap;transition:background .2s}
.al-tabs button.on{background:#fff;box-shadow:0 .8vmin 0 rgba(90,30,90,.2)}
.al-tabs canvas{width:1.5em;height:1.5em}
.al-body{position:relative;flex:1;min-height:0;touch-action:none}
.al-page{position:absolute;inset:0}
.al-pic{position:absolute;display:grid;place-items:center}
.al-pic .ph{position:relative;padding:.9vmin .9vmin 2.6vmin;background:#fff;border-radius:.8vmin;box-shadow:0 1vmin 2.4vmin rgba(70,20,80,.3);transition:transform .15s}
.al-pic .ph::before{content:"";position:absolute;z-index:1;left:50%;top:-1.5vmin;width:9vmin;height:3vmin;margin-left:-4.5vmin;background:rgba(255,244,190,.82);box-shadow:0 .2vmin .5vmin rgba(70,20,80,.2);transform:rotate(-3deg)}
.al-pic img,.al-pic .no{display:block;border-radius:.4vmin;background:#f3e9ff}
.al-pic:active .ph{transform:scale(.95)}
.al-pic .hb{position:absolute;bottom:-1.4vmin;inset-inline-end:-1.4vmin;font-size:clamp(22px,4.6vmin,40px);line-height:1}
.al-nav{position:absolute;z-index:4;top:50%;width:clamp(48px,9vmin,80px);aspect-ratio:1;margin-top:calc(clamp(48px,9vmin,80px)/-2);border-radius:50%;background:#fff;display:grid;place-items:center;box-shadow:0 .8vmin 0 rgba(90,30,90,.22)}
.al-nav svg{width:56%;height:56%}
.al-nav.prev{inset-inline-start:0}.al-nav.next{inset-inline-end:0}
.al-nav.prev svg{transform:none}.al-nav.next svg{transform:scaleX(-1)}
[dir=ltr] .al-nav.prev svg{transform:scaleX(-1)}[dir=ltr] .al-nav.next svg{transform:none}
.al-nav:active{transform:scale(.92)}
.al-dots{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:center;gap:1vmin;pointer-events:none}
.al-dots i{width:1.6vmin;height:1.6vmin;border-radius:50%;background:rgba(255,255,255,.5)}
.al-dots i.on{background:#fff;transform:scale(1.3)}
.al-none{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vmin;text-align:center}
.al-none b{font-weight:800;color:#fff;font-size:clamp(24px,5.6vmin,56px);line-height:1.35;text-shadow:0 .4vmin 0 rgba(120,40,110,.35);max-width:92%}
.al-none button{border-radius:5vmin}
.al-none .tile{width:34vmin;height:30vmin}
.al-big{position:absolute;inset:0;z-index:8;background:rgba(60,20,80,.62)}
.al-big .ph{position:absolute;padding:1.6vmin;background:#fff;border-radius:1.4vmin;box-shadow:0 2vmin 6vmin rgba(20,0,40,.5)}
.al-big img{display:block;border-radius:.6vmin;background:#f3e9ff}
.al-heart{position:absolute;z-index:9;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 2.4vmin);width:clamp(64px,13vmin,110px);aspect-ratio:1;margin-left:calc(clamp(64px,13vmin,110px)/-2);border-radius:50%;background:#fff;display:grid;place-items:center;font-size:clamp(34px,7vmin,60px);line-height:1;box-shadow:0 .9vmin 0 rgba(20,0,40,.3)}
.al-heart span{filter:grayscale(1) opacity(.45);transition:filter .2s,transform .2s}
.al-heart.on span{filter:none;transform:scale(1.12)}
.al-scene{position:absolute;overflow:hidden;border-radius:3vmin;box-shadow:0 0 0 .9vmin #fff,0 1.6vmin 3.4vmin rgba(70,20,80,.34)}
.al-scene>canvas{position:absolute;inset:0;width:100%;height:100%}
.al-st{position:absolute;touch-action:none;cursor:grab}
.al-st canvas{display:block;width:100%;height:100%;pointer-events:none}
.al-st.hold{z-index:50;filter:drop-shadow(0 1.6vmin 1.2vmin rgba(40,10,60,.35))}
.al-tray{position:absolute;display:grid;justify-content:center;align-content:center;border-radius:3vmin;background:rgba(255,255,255,.66);box-shadow:0 .7vmin 0 rgba(90,30,90,.16)}
.al-slot{position:relative;display:grid;place-items:center}
.al-slot canvas{width:88%;height:88%;opacity:.2;filter:grayscale(1) brightness(.4)}
`);

  // ---------- the button in the corner ----------
  const BOOK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M11 5.5h25a5.5 5.5 0 0 1 5.5 5.5v26a5.5 5.5 0 0 1-5.5 5.5H11z" fill="#ff74b1"/><path d="M11 5.5a5 5 0 0 0-5 5v27a5 5 0 0 0 5 5h3v-37z" fill="#d63d86"/><rect x="18.5" y="11.5" width="18" height="15.5" rx="2.4" fill="#fff"/><circle cx="23.5" cy="16.5" r="2.2" fill="#ffc53d"/><path d="M19.5 26l5.600-6 3.700 3.700 2.700-2.700 4.5 5z" fill="#46c97a"/><path d="M27.5 30.300l1.5 3 3.300.5-2.4 2.300.6 3.300-3-1.5-3 1.5.6-3.300-2.4-2.300 3.300-.5z" fill="#ffe27a"/></svg>';
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5.5l6.5 6.5-6.5 6.5" fill="none" stroke="#8a2f74" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; // points right: «back» in Arabic
  const books = () => [...document.querySelectorAll('.book-btn')];
  const bookNow = () => ($('#stage').hidden ? $('#albumBtn') : $('#bookBtn'));
  books().forEach((b) => { b.innerHTML = BOOK; });

  // ---------- stickers: ten scenes with twelve each; a child collects them one after the other ----------
  const SC = [
    { k: 'farm', n: 'المزرعة', e: '🐄', st: [['🐔', 'دجاجة'], ['🐄', 'بقرة'], ['🌻', 'زهرة'], ['🐑', 'خروف'], ['🐥', 'كتكوت'], ['🐴', 'حصان'], ['🚜', 'جرّار'], ['🦆', 'بطة'], ['🍎', 'تفاحة'], ['🐐', 'ماعز'], ['🐶', 'كلب'], ['🐇', 'أرنب']] },
    { k: 'sea', n: 'البحر', e: '🐬', st: [['🐠', 'سمكة'], ['🐙', 'أخطبوط'], ['🐚', 'صدفة'], ['🐬', 'دلفين'], ['🦀', 'سلطعون'], ['⛵', 'قارب'], ['🐢', 'سلحفاة'], ['🐳', 'حوت'], ['🌴', 'نخلة'], ['🐡', 'سمكة منفوخة'], ['🦑', 'حبّار'], ['🦈', 'قرش']] },
    { k: 'space', n: 'الفضاء', e: '🚀', st: [['🚀', 'صاروخ'], ['⭐', 'نجمة'], ['👽', 'كائن فضائي'], ['🌙', 'القمر'], ['🪐', 'كوكب زحل'], ['🤖', 'رجل آلي'], ['🌍', 'كوكب الأرض'], ['🛸', 'صحن طائر'], ['☀️', 'الشمس'], ['🧑‍🚀', 'رائد فضاء'], ['☄️', 'مذنّب'], ['🛰️', 'قمر صناعي']] },
    { k: 'jungle', n: 'الغابة', e: '🦁', st: [['🦁', 'أسد'], ['🐵', 'قرد'], ['🐘', 'فيل'], ['🍌', 'موز'], ['🦒', 'زرافة'], ['🦜', 'ببغاء'], ['🐊', 'تمساح'], ['🦓', 'حمار وحشي'], ['🦋', 'فراشة'], ['🐯', 'نمر'], ['🦛', 'فرس النهر'], ['🐍', 'ثعبان']] },
    { k: 'city', n: 'المدينة', e: '🚌', st: [['🚗', 'سيارة'], ['🏠', 'بيت'], ['🚌', 'حافلة'], ['🌳', 'شجرة'], ['✈️', 'طائرة'], ['🚲', 'دراجة'], ['🚒', 'سيارة إطفاء'], ['🚁', 'مروحية'], ['🚓', 'سيارة شرطة'], ['🚂', 'قطار'], ['🚑', 'سيارة إسعاف'], ['🚦', 'إشارة المرور']] },
    { k: 'party', n: 'الحفلة', e: '🎂', st: [['🎈', 'بالون'], ['🎂', 'كعكة'], ['🧸', 'دبدوب'], ['🎁', 'هدية'], ['🍭', 'مصّاصة'], ['🥁', 'طبل'], ['🍩', 'دونات'], ['🍦', 'آيس كريم'], ['🎺', 'بوق'], ['🧁', 'كب كيك'], ['🍓', 'فراولة'], ['🎉', 'مفرقعات الحفلة']] },
    { k: 'castle', n: 'القلعة', e: '🏰', st: [['👑', 'تاج'], ['🦄', 'يونيكورن'], ['🌹', 'وردة'], ['🐸', 'ضفدع'], ['👸', 'أميرة'], ['🐉', 'تنّين'], ['💎', 'ألماسة'], ['🤴', 'أمير'], ['🗝️', 'مفتاح'], ['🧚', 'جنّية'], ['🌈', 'قوس قزح'], ['🏰', 'قلعة']] },
    { k: 'snow', n: 'الثلج', e: '⛄', st: [['⛄', 'رجل الثلج'], ['🐧', 'بطريق'], ['❄️', 'ندفة ثلج'], ['🦊', 'ثعلب'], ['🛷', 'زلّاجة'], ['🧤', 'قفازات'], ['🐻', 'دب'], ['🌲', 'شجرة'], ['🧣', 'وشاح'], ['🦌', 'غزال'], ['⛸️', 'حذاء التزلّج'], ['🦉', 'بومة']] },
    { k: 'garden', n: 'الحديقة', e: '🐞', st: [['🌷', 'زهرة'], ['🐝', 'نحلة'], ['🐞', 'دعسوقة'], ['🐌', 'حلزون'], ['🍄', 'فطر'], ['🐿️', 'سنجاب'], ['🐦', 'عصفور'], ['🐛', 'دودة'], ['🌸', 'زهرة'], ['🦔', 'قنفذ'], ['🥕', 'جزرة'], ['🐈', 'قطة']] },
    { k: 'shop', n: 'الدكّان', e: '🍉', st: [['🍉', 'بطيخ'], ['🍞', 'خبز'], ['🍇', 'عنب'], ['🧀', 'جبن'], ['🍊', 'برتقال'], ['🥚', 'بيضة'], ['🌽', 'ذرة'], ['🥛', 'حليب'], ['🍅', 'طماطم'], ['🍯', 'عسل'], ['🥦', 'بروكلي'], ['🍪', 'بسكويت']] },
  ];
  const PER = 12, ROUND = SC.length * PER;
  // the n-th sticker a child wins: scene, sticker, which copy of it
  const nth = (n) => { const r = n % ROUND; return { s: Math.floor(r / PER), i: r % PER, k: Math.floor(n / ROUND) }; };
  const Book = App.store.get('book', null) || { won: Math.min(60, App.store.get('stars', 0)), seen: 0, at: {}, done: {} }; // stars of the time before the album become stickers
  const keepBook = () => App.store.set('book', Book);
  const mark = () => books().forEach((b) => b.classList.toggle('new', Book.won > Book.seen));
  keepBook(); mark();

  // an emoji as a paper sticker: a white edge around it and a soft shadow
  const cut = new Map();
  function dieCut(e) {
    if (cut.has(e)) return cut.get(e);
    const n = 220, mk = () => { const k = document.createElement('canvas'); k.width = k.height = n; return [k, k.getContext('2d')]; };
    const [im, x] = mk(), [wh, y] = mk(), [cv, c] = mk();
    x.font = `${n * 0.66}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, n / 2, n * 0.54);
    y.drawImage(im, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#fff'; y.fillRect(0, 0, n, n);
    const [ed, z] = mk(); for (let i = 0; i < 24; i++) { const a = (i * TAU) / 24; z.drawImage(wh, Math.cos(a) * 8, Math.sin(a) * 8); }
    c.shadowColor = 'rgba(50,20,80,.42)'; c.shadowBlur = 9; c.shadowOffsetY = 4; c.drawImage(ed, 0, 0); c.shadowColor = 'transparent';
    c.drawImage(im, 0, 0);
    cut.set(e, cv);
    return cv;
  }
  const sticker = (e) => { const k = document.createElement('canvas'); k.width = k.height = 220; k.getContext('2d').drawImage(dieCut(e), 0, 0); return k; };

  // ---------- flying into the album ----------
  // node: a fixed element of size w×h whose middle is at x,y; it grows a little, waits, and flies in an arc into the button
  function fly(node, x, y, { wait = 450, grow = true, turn = 0, then } = {}) {
    document.body.append(node);
    const to = bookNow().getBoundingClientRect(), X = to.left + to.width / 2, Y = to.top + to.height / 2, w = node.offsetWidth, h = node.offsetHeight;
    const at = (px, py, k, a) => `translate(${px - w / 2}px,${py - h / 2}px) scale(${k}) rotate(${a}deg)`, end = (to.width * 0.5) / Math.max(w, h);
    const land = () => {
      node.remove();
      const b = bookNow(); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
      mark(); Sound.ding();
      if (then) then();
    };
    node.style.transform = at(x, y, 1, turn);
    try {
      if (grow) node.animate([{ transform: at(x, y, 0, turn - 25) }, { transform: at(x, y, 1.18, turn + 6), offset: 0.7 }, { transform: at(x, y, 1, turn) }], { duration: 420, easing: 'ease-out' });
      const mx = lerp(x, X, 0.35), my = Math.max(y, Y) + (y < innerHeight * 0.4 ? 0 : innerHeight * 0.03);
      const a = node.animate([{ transform: at(x, y, 1, turn) }, { transform: at(mx, my, 0.86, turn + 10), offset: 0.38 }, { transform: at(X, Y, end, turn - 8) }], { duration: 760, delay: (grow ? 420 : 0) + wait, easing: 'ease-in', fill: 'forwards' });
      a.onfinish = land; a.oncancel = () => node.remove();
    } catch (e) { setTimeout(land, 900); }
  }
  const taken = (cls, child) => { const n = el('div', 'fly ' + cls); n.append(child); return n; };

  App.reward = (x = innerWidth / 2 + (App.lang === 'en' ? 1 : -1) * Math.min(innerWidth, innerHeight) * 0.31, y = innerHeight * 0.24) => { // beside the picture in the middle
    const n = Book.won++, q = nth(n);
    keepBook();
    Sound.sparkle();
    fly(taken('st', sticker(SC[q.s].st[q.i][0])), x, y, { turn: rand(-8, 8), then: () => { if (Book.won % PER === 0) { FX.fireworks(5); FX.emojiRain(SC[q.s].st.map((s) => s[0]), 26); } } });
  };
  // a picture (canvas) or a photo that lies on the screen already
  App.toAlbum = (what) => {
    if (what instanceof HTMLCanvasElement) return fly(taken('', App.polaroid(what, Math.min(innerWidth, innerHeight) * 0.42)), innerWidth / 2, innerHeight / 2, { turn: -4 });
    const r = what.getBoundingClientRect();
    if (!r.width) return;
    const copy = what.cloneNode(true), a = what.querySelectorAll('canvas'), b = copy.querySelectorAll('canvas');
    a.forEach((cv, i) => { b[i].getContext('2d').drawImage(cv, 0, 0); });
    copy.style.cssText += ';position:static;transform:none;margin:0;animation:none';
    fly(taken('', copy), r.left + r.width / 2, r.top + r.height / 2, { grow: false, wait: 0, turn: -3 });
  };

  // ---------- the painted scenes; w×h = the size of the picture ----------
  const dots = (c, n, f) => { for (let i = 0; i < n; i++) f(P.rnd(i * 3 + 1), P.rnd(i * 3 + 2), P.rnd(i * 3 + 3), i); };
  const flat = (c, pts, col) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); };
  const orb = (c, x, y, r, a, b) => { const q = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); q.addColorStop(0, a); q.addColorStop(1, b); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
  const blades = (c, w, h, y, n, col) => { c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = Math.max(2, h * 0.005); dots(c, n, (a, b, d) => { const x = a * w, yy = lerp(y, 0.98, b) * h, k = h * 0.018 * (0.7 + d); c.beginPath(); c.moveTo(x - k * 0.6, yy - k); c.lineTo(x, yy); c.lineTo(x + k * 0.6, yy - k); c.stroke(); }); };
  const SCENES = {
    farm(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#7fd0ff', '#e3f7ff'); orb(c, w * 0.86, h * 0.16, m * 0.09, '#fff6b8', '#ffc93d');
      P.cloud(c, w * 0.2, h * 0.14, m * 0.05, '#fff'); P.cloud(c, w * 0.56, h * 0.1, m * 0.036, 'rgba(255,255,255,.9)');
      P.hill(c, w, h, 0.42, 0.06, '#a9dd7a'); P.hill(c, w, h, 0.52, -0.05, '#8fcf63');
      const x = w * 0.2, y = h * 0.6, s = m * 0.34; // the barn
      c.fillStyle = '#d6483f'; c.fillRect(x - s / 2, y - s * 0.62, s, s * 0.62); flat(c, [[x - s * 0.58, y - s * 0.6], [x - s * 0.36, y - s * 0.94], [x, y - s * 1.12], [x + s * 0.36, y - s * 0.94], [x + s * 0.58, y - s * 0.6]], '#8f2f2b');
      c.strokeStyle = '#fff'; c.lineWidth = s * 0.03; c.strokeRect(x - s * 0.19, y - s * 0.4, s * 0.38, s * 0.4); c.beginPath(); c.moveTo(x - s * 0.19, y - s * 0.4); c.lineTo(x + s * 0.19, y); c.moveTo(x + s * 0.19, y - s * 0.4); c.lineTo(x - s * 0.19, y); c.stroke();
      c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(x, y - s * 0.76, s * 0.1, 0, TAU); c.fill(); c.stroke();
      c.fillStyle = '#7cc653'; c.fillRect(0, h * 0.6, w, h * 0.4); // the meadow with a fence and a pond
      c.fillStyle = '#c99a5f'; for (let i = 0; i <= 14; i++) c.fillRect((i / 14) * w - m * 0.008, h * 0.565, m * 0.016, h * 0.085); c.fillRect(0, h * 0.585, w, m * 0.012); c.fillRect(0, h * 0.62, w, m * 0.012);
      c.fillStyle = lg(c, 0, h * 0.78, 0, h * 0.94, '#8fdcff', '#4fb4ee'); c.beginPath(); c.ellipse(w * 0.78, h * 0.86, w * 0.17, h * 0.08, 0, 0, TAU); c.fill(); c.lineWidth = m * 0.008; c.strokeStyle = 'rgba(255,255,255,.7)'; c.stroke();
      blades(c, w, h, 0.7, 40, 'rgba(60,130,50,.5)'); dots(c, 14, (a, b, d, i) => flower(c, a * w * 0.56, lerp(0.74, 0.96, b) * h, m * 0.014, ['#fff', '#ffd23f', '#ff9ccb'][i % 3], '#ffb03d', 5));
    },
    sea(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h * 0.24, '#8fd8ff', '#e8fbff'); orb(c, w * 0.12, h * 0.09, m * 0.055, '#fff6b8', '#ffc93d'); P.cloud(c, w * 0.6, h * 0.09, m * 0.035, '#fff');
      c.fillStyle = '#ffe3a0'; c.beginPath(); c.ellipse(w * 0.84, h * 0.215, w * 0.12, h * 0.045, 0, 0, TAU); c.fill();
      c.fillStyle = lg(c, 0, h * 0.2, 0, h, '#4fc8ee', '#2a93d8', '#1c5fae'); c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.215); for (let i = 0; i <= 12; i++) c.quadraticCurveTo(((i + 0.25) / 12) * w, h * 0.195, ((i + 0.5) / 12) * w, h * 0.215), c.quadraticCurveTo(((i + 0.75) / 12) * w, h * 0.235, ((i + 1) / 12) * w, h * 0.215); c.lineTo(w * 1.1, h); c.fill();
      c.fillStyle = 'rgba(255,255,255,.09)'; for (const x of [0.14, 0.36, 0.62]) flat(c, [[w * x, h * 0.22], [w * (x + 0.07), h * 0.22], [w * (x + 0.2), h], [w * (x + 0.02), h]], 'rgba(255,255,255,.08)');
      c.fillStyle = '#f3d18a'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.9); c.bezierCurveTo(w * 0.3, h * 0.83, w * 0.6, h * 0.96, w, h * 0.87); c.lineTo(w, h); c.fill();
      const weed = (x, k, col) => { c.strokeStyle = col; c.lineCap = 'round'; for (let j = -1; j <= 1; j++) { c.lineWidth = m * 0.016; c.beginPath(); c.moveTo(x + j * m * 0.02, h * 0.94); c.bezierCurveTo(x + j * m * 0.02 + m * 0.03, h * 0.94 - k * 0.4, x + j * m * 0.05 - m * 0.03, h * 0.94 - k * 0.7, x + j * m * 0.05, h * 0.94 - k * (1 - Math.abs(j) * 0.25)); c.stroke(); } };
      weed(w * 0.07, m * 0.3, '#2fa66a'); weed(w * 0.93, m * 0.36, '#38b878'); weed(w * 0.45, m * 0.18, '#2c9a63');
      const coral = (x, s, col) => { c.strokeStyle = col; c.lineCap = 'round'; const br = (x0, y0, a, l, n) => { const x1 = x0 + Math.sin(a) * l, y1 = y0 - Math.cos(a) * l; c.lineWidth = l * 0.26; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); if (n) { br(x1, y1, a - 0.5, l * 0.72, n - 1); br(x1, y1, a + 0.45, l * 0.76, n - 1); } }; br(x, h * 0.95, 0, s, 3); };
      coral(w * 0.22, m * 0.06, '#ff7a8a'); coral(w * 0.74, m * 0.07, '#ffa04d'); coral(w * 0.58, m * 0.04, '#d77bff');
      c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = m * 0.004; dots(c, 22, (a, b, d) => { c.beginPath(); c.arc(a * w, lerp(0.3, 0.86, b) * h, m * (0.006 + d * 0.014), 0, TAU); c.stroke(); });
    },
    space(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#14104a', '#3a2288', '#7a3fb0');
      for (const [x, y, r, col] of [[0.25, 0.3, 0.5, '255,110,200'], [0.75, 0.55, 0.55, '90,160,255']]) { const q = c.createRadialGradient(w * x, h * y, 0, w * x, h * y, m * r); q.addColorStop(0, `rgba(${col},.3)`); q.addColorStop(1, `rgba(${col},0)`); c.fillStyle = q; c.fillRect(0, 0, w, h); }
      dots(c, 90, (a, b, d) => { c.fillStyle = `rgba(255,255,255,${0.35 + d * 0.6})`; c.beginPath(); c.arc(a * w, b * h * 0.9, m * (0.0016 + d * 0.0034), 0, TAU); c.fill(); });
      dots(c, 8, (a, b, d) => { star(c, a * w, b * h * 0.6, m * 0.012, 0.35, 4, 0); c.fillStyle = '#fff6c8'; c.fill(); });
      orb(c, w * 0.83, h * 0.22, m * 0.1, '#ffd9a0', '#e8804f'); c.fillStyle = 'rgba(190,80,50,.35)'; for (const [a, b, r] of [[-0.03, -0.02, 0.022], [0.03, 0.03, 0.03], [0.035, -0.04, 0.014]]) { c.beginPath(); c.arc(w * 0.83 + a * m, h * 0.22 + b * m, r * m, 0, TAU); c.fill(); }
      orb(c, w * 0.12, h * 0.16, m * 0.05, '#b8f5ff', '#3fa8d8');
      c.fillStyle = lg(c, 0, h * 0.7, 0, h, '#e6e2f5', '#a7a0c8'); c.beginPath(); c.ellipse(w * 0.5, h * 1.16, w * 0.78, h * 0.42, 0, 0, TAU); c.fill();
      dots(c, 12, (a, b, d) => { const x = lerp(0.08, 0.92, a), y = lerp(0.84, 0.97, b); c.fillStyle = 'rgba(120,110,160,.45)'; c.beginPath(); c.ellipse(x * w, y * h, m * (0.02 + d * 0.035), m * (0.008 + d * 0.012), 0, 0, TAU); c.fill(); });
    },
    jungle(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#bdf0d2', '#f2ffd8'); orb(c, w * 0.5, h * 0.2, m * 0.1, '#fffbe0', '#ffe58a');
      const crown = (x, y, s, a, b) => { c.fillStyle = '#8b5e3c'; c.beginPath(); c.moveTo(x - s * 0.09, y); c.quadraticCurveTo(x - s * 0.04, y - s * 0.6, x - s * 0.06, y - s); c.lineTo(x + s * 0.06, y - s); c.quadraticCurveTo(x + s * 0.05, y - s * 0.5, x + s * 0.11, y); c.fill(); P.cloud(c, x, y - s * 1.12, s * 0.34, a); P.cloud(c, x - s * 0.06, y - s * 1.2, s * 0.24, b); };
      dots(c, 7, (a, b, d, i) => { P.cloud(c, ((i + 0.5) / 7) * w, h * 0.5, m * (0.1 + d * 0.04), '#9adf9a'); });
      P.hill(c, w, h, 0.56, 0.03, '#7ccf72'); crown(w * 0.14, h * 0.74, m * 0.44, '#3fa857', '#5cc26c'); crown(w * 0.87, h * 0.72, m * 0.4, '#369c55', '#56bd69');
      P.hill(c, w, h, 0.7, -0.04, '#5cb856');
      c.fillStyle = lg(c, 0, h * 0.7, 0, h, '#9fe4ff', '#4fb0ea'); c.beginPath(); c.moveTo(w * 0.52, h * 0.7); c.bezierCurveTo(w * 0.62, h * 0.8, w * 0.36, h * 0.86, w * 0.42, h); c.lineTo(w * 0.7, h); c.bezierCurveTo(w * 0.62, h * 0.88, w * 0.76, h * 0.8, w * 0.56, h * 0.7); c.fill();
      c.strokeStyle = '#4a9a45'; c.lineCap = 'round'; c.lineWidth = m * 0.012; for (const [x0, x1, d] of [[0, 0.3, 0.26], [0.62, 1, 0.22]]) { c.beginPath(); c.moveTo(w * x0, h * 0.04); c.quadraticCurveTo((w * (x0 + x1)) / 2, h * d, w * x1, h * 0.03); c.stroke(); }
      const leaf = (x, y, a, s, col) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = col; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 0.3, -s * 0.34, s * 0.8, -s * 0.26, s, 0); c.bezierCurveTo(s * 0.8, s * 0.26, s * 0.3, s * 0.34, 0, 0); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(s * 0.06, 0); c.lineTo(s * 0.9, 0); c.stroke(); c.restore(); };
      for (const [a, col] of [[-1.5, '#2f9150'], [-1.05, '#3fae60'], [-0.6, '#2f9150'], [-0.2, '#4cbf6c']]) { leaf(0, h, a, m * 0.24, col); leaf(w, h, Math.PI - a, m * 0.24, col); }
      blades(c, w, h, 0.76, 26, 'rgba(30,110,50,.5)');
    },
    city(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#8fd3ff', '#fdf1dc'); orb(c, w * 0.9, h * 0.13, m * 0.06, '#fff6b8', '#ffc93d'); P.cloud(c, w * 0.16, h * 0.13, m * 0.045, '#fff'); P.cloud(c, w * 0.62, h * 0.2, m * 0.034, 'rgba(255,255,255,.9)');
      const row = (n, base, lo, hi, cols, win) => { const k = w / n; for (let i = 0; i < n; i++) { const t = lerp(lo, hi, P.rnd(i * 5 + n)) * h, x = i * k; c.fillStyle = cols[i % cols.length]; rr(c, x + k * 0.05, base * h - t, k * 0.9, t + 10, k * 0.07); c.fill(); if (P.rnd(i + n) > 0.55) flat(c, [[x + k * 0.02, base * h - t + 1], [x + k * 0.5, base * h - t - k * 0.4], [x + k * 0.98, base * h - t + 1]], '#c9584f'); if (win) { c.fillStyle = win; const u = k * 0.17; for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor((t - u) / (u * 1.75)); b++) c.fillRect(x + k * 0.17 + a * u * 1.45, base * h - t + u * 0.8 + b * u * 1.75, u * 0.9, u * 1.1); } } };
      row(Math.max(6, Math.round(w / (m * 0.17))), 0.62, 0.24, 0.42, ['#c4d5f2', '#d4cdf0', '#c9e4ec'], 'rgba(255,255,255,.55)');
      row(Math.max(4, Math.round(w / (m * 0.26))), 0.66, 0.16, 0.32, ['#ffc9a8', '#ffe0a0', '#ffb3c0', '#bfe8c4'], '#fff7d0');
      c.fillStyle = '#d9d4e4'; c.fillRect(0, h * 0.65, w, h * 0.07); c.fillStyle = '#c3bdd4'; c.fillRect(0, h * 0.71, w, h * 0.012);
      c.fillStyle = '#6a6684'; c.fillRect(0, h * 0.72, w, h * 0.2); c.fillStyle = '#fff'; const n = Math.round(w / (m * 0.17)); for (let i = 0; i < n; i++) c.fillRect(((i + 0.25) / n) * w, h * 0.812, (w / n) * 0.5, h * 0.014);
      for (let i = 0; i < 5; i++) c.fillRect(w * 0.44 + i * m * 0.036, h * 0.73, m * 0.021, h * 0.18);
      c.fillStyle = '#8ed07a'; c.fillRect(0, h * 0.92, w, h * 0.08); blades(c, w, h, 0.95, 24, 'rgba(50,130,60,.5)');
    },
    party(c, w, h) {
      const m = Math.min(w, h), S = { W: w, H: h, min: m };
      G.SCENE.wall(c, S, '#ffe0ef', '#ffc2de', 'rgba(255,255,255,.4)'); G.SCENE.floor(c, S, h * 0.74, '#e9b07a', '#c9854f'); G.SCENE.bunting(c, S, h * 0.03, ['#ff5f7a', '#ffd23f', '#5fd878', '#4fb0ff', '#a873f5']);
      for (const [x, y, col] of [[0.06, 0.32, '#ff6f8f'], [0.12, 0.24, '#ffd23f'], [0.94, 0.3, '#5fb7ff'], [0.88, 0.22, '#8fe08a']]) P.balloon(c, w * x, h * y, m * 0.062, col);
      const x0 = w * 0.2, x1 = w * 0.8, y = h * 0.62; // the table
      c.fillStyle = 'rgba(80,30,60,.16)'; c.beginPath(); c.ellipse(w / 2, h * 0.93, w * 0.34, h * 0.035, 0, 0, TAU); c.fill();
      c.fillStyle = lg(c, 0, y, 0, h * 0.92, '#ffffff', '#e9e2ff'); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.lineTo(x1 + w * 0.02, h * 0.9); const n = 9; for (let i = n; i > 0; i--) c.quadraticCurveTo(lerp(x0 - w * 0.02, x1 + w * 0.02, (i - 0.5) / n), h * 0.95, lerp(x0 - w * 0.02, x1 + w * 0.02, (i - 1) / n), h * 0.9); c.closePath(); c.fill();
      c.fillStyle = '#ff9ccb'; for (let i = 0; i < 22; i++) { c.beginPath(); c.arc(lerp(x0, x1, P.rnd(i)), lerp(0.69, 0.87, P.rnd(i + 40)) * h, m * 0.009, 0, TAU); c.fill(); }
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(w / 2, y, (x1 - x0) / 2 + w * 0.012, h * 0.034, 0, 0, TAU); c.fill(); c.lineWidth = m * 0.005; c.strokeStyle = '#d9c8f5'; c.stroke();
    },
    castle(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#b8a2ff', '#ffc4e4', '#fff0d0'); P.rainbowArc(c, w * 0.5, h * 0.66, m * 0.62, m * 0.022, 0.5);
      P.cloud(c, w * 0.12, h * 0.18, m * 0.05, 'rgba(255,255,255,.9)'); P.cloud(c, w * 0.86, h * 0.14, m * 0.045, 'rgba(255,255,255,.9)');
      P.hill(c, w, h, 0.6, 0.05, '#b8e6a4'); P.castle(c, w * 0.5, h * 0.66, m * 0.5, '#e58fc4', true); P.hill(c, w, h, 0.68, -0.04, '#94d488');
      flat(c, [[w * 0.47, h * 0.66], [w * 0.53, h * 0.66], [w * 0.68, h], [w * 0.32, h]], '#ffe6b8'); c.fillStyle = 'rgba(200,150,90,.3)'; dots(c, 16, (a, b) => { const y = lerp(0.7, 0.98, b), k = (y - 0.66) * 0.5; c.beginPath(); c.ellipse(w * (0.5 + (a - 0.5) * (0.05 + k * 1.6)), h * y, m * 0.014, m * 0.006, 0, 0, TAU); c.fill(); });
      dots(c, 26, (a, b, d, i) => { const x = a < 0.5 ? a * 0.6 : 1 - (1 - a) * 0.6; flower(c, x * w, lerp(0.76, 0.97, b) * h, m * (0.012 + d * 0.01), ['#ff8fbd', '#fff', '#ffd257', '#b79cff'][i % 4], '#ffe27a', 5); }); blades(c, w, h, 0.76, 24, 'rgba(70,150,70,.45)');
    },
    snow(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#8ec8f5', '#e9f6ff'); const mt = (x, y, s, a, b) => { flat(c, [[x - s, y], [x, y - s * 1.05], [x + s, y]], a); flat(c, [[x, y - s * 1.05], [x - s * 0.3, y - s * 0.72], [x - s * 0.12, y - s * 0.78], [x + s * 0.03, y - s * 0.66], [x + s * 0.17, y - s * 0.77], [x + s * 0.31, y - s * 0.72]], b); };
      mt(w * 0.24, h * 0.62, m * 0.38, '#a9bfe6', '#fff'); mt(w * 0.72, h * 0.62, m * 0.46, '#94add9', '#fff'); mt(w * 0.5, h * 0.62, m * 0.26, '#b9ccec', '#fff');
      P.hill(c, w, h, 0.58, 0.03, '#f3faff'); for (const [x, y, s] of [[0.07, 0.72, 0.26], [0.17, 0.68, 0.19], [0.9, 0.71, 0.27], [0.8, 0.67, 0.17]]) P.pine(c, w * x, h * y, m * s, '#4f9d7c', true);
      P.hill(c, w, h, 0.7, -0.03, '#ffffff'); c.fillStyle = lg(c, 0, h * 0.78, 0, h * 0.95, '#cfeeff', '#9ad4f7'); c.beginPath(); c.ellipse(w * 0.55, h * 0.87, w * 0.24, h * 0.07, 0, 0, TAU); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = m * 0.005; for (const [a, b, d] of [[0.44, 0.86, 0.06], [0.58, 0.89, 0.07], [0.55, 0.84, 0.04]]) { c.beginPath(); c.moveTo(w * a, h * b); c.lineTo(w * (a + d), h * (b - 0.008)); c.stroke(); }
      dots(c, 60, (a, b, d) => { c.fillStyle = `rgba(255,255,255,${0.5 + d * 0.5})`; c.beginPath(); c.arc(a * w, b * h, m * (0.003 + d * 0.005), 0, TAU); c.fill(); });
    },
    garden(c, w, h) {
      const m = Math.min(w, h);
      P.sky(c, w, h, '#9fe0ff', '#f1fff0'); orb(c, w * 0.12, h * 0.14, m * 0.07, '#fff6b8', '#ffc93d'); P.cloud(c, w * 0.5, h * 0.12, m * 0.045, '#fff'); P.cloud(c, w * 0.84, h * 0.2, m * 0.035, '#fff');
      const n = Math.max(6, Math.round(w / (m * 0.16))); for (let i = 0; i <= n; i++) P.cloud(c, (i / n) * w, h * 0.47, m * 0.09, i % 2 ? '#6cc46a' : '#7dd077');
      c.fillStyle = '#8ad46f'; c.fillRect(0, h * 0.52, w, h * 0.48);
      const k = Math.round(w / (m * 0.075)); c.fillStyle = '#fff'; for (let i = 0; i < k; i++) { const x = ((i + 0.2) / k) * w, u = (w / k) * 0.6; c.beginPath(); c.moveTo(x, h * 0.6); c.lineTo(x, h * 0.44); c.lineTo(x + u / 2, h * 0.41); c.lineTo(x + u, h * 0.44); c.lineTo(x + u, h * 0.6); c.fill(); } c.fillRect(0, h * 0.465, w, h * 0.018); c.fillRect(0, h * 0.545, w, h * 0.018);
      c.fillStyle = '#e9cf9c'; c.beginPath(); c.moveTo(w * 0.42, h); c.bezierCurveTo(w * 0.36, h * 0.84, w * 0.58, h * 0.76, w * 0.5, h * 0.6); c.lineTo(w * 0.55, h * 0.6); c.bezierCurveTo(w * 0.68, h * 0.76, w * 0.52, h * 0.86, w * 0.62, h); c.fill();
      for (const [x0, x1, y] of [[0.03, 0.34, 0.68], [0.68, 0.97, 0.7]]) { c.fillStyle = '#a8714a'; rr(c, w * x0, h * y, w * (x1 - x0), h * 0.055, h * 0.02); c.fill(); for (let i = 0; i < 6; i++) { const x = w * lerp(x0 + 0.03, x1 - 0.03, i / 5), s = m * 0.026; c.strokeStyle = '#3f9a4c'; c.lineWidth = s * 0.22; c.beginPath(); c.moveTo(x, h * (y + 0.015)); c.lineTo(x, h * y - s * 1.7); c.stroke(); flower(c, x, h * y - s * 1.9, s, ['#ff6f8f', '#ffd23f', '#fff', '#b98bff', '#ff9d5c', '#ff8fd1'][i], '#ffb03d', 6, i); } }
      P.shroom(c, w * 0.09, h * 0.93, m * 0.1, '#ff6b74'); P.shroom(c, w * 0.15, h * 0.96, m * 0.07, '#ffb35c'); blades(c, w, h, 0.78, 34, 'rgba(50,140,60,.5)');
    },
    shop(c, w, h) {
      const m = Math.min(w, h), wood = (x, y, a, b, r = m * 0.012) => { c.fillStyle = lg(c, 0, y, 0, y + b, '#e8b478', '#b9793f'); rr(c, x, y, a, b, r); c.fill(); };
      c.fillStyle = '#fff3dc'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,205,150,.35)'; const u = m * 0.09; for (let y = 0; y < h; y += u) for (let x = (Math.round(y / u) % 2) * u; x < w; x += u * 2) c.fillRect(x, y, u, u);
      c.fillStyle = 'rgba(150,90,50,.16)'; rr(c, w * 0.05, h * 0.2, w * 0.9, h * 0.56, m * 0.02); c.fill();
      for (const y of [0.3, 0.52, 0.74]) { c.fillStyle = 'rgba(90,50,20,.16)'; c.fillRect(w * 0.05, h * y + m * 0.03, w * 0.9, m * 0.02); wood(w * 0.04, h * y, w * 0.92, m * 0.032); }
      wood(w * 0.035, h * 0.18, m * 0.03, h * 0.6); wood(w * 0.965 - m * 0.03, h * 0.18, m * 0.03, h * 0.6);
      wood(0, h * 0.84, w, h * 0.18, 0); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(0, h * 0.84, w, m * 0.01);
      const n = Math.max(6, Math.round(w / (m * 0.14))), k = w / n; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff6b74'; c.beginPath(); c.moveTo(i * k, 0); c.lineTo((i + 1) * k, 0); c.lineTo((i + 1) * k, h * 0.1); c.arc((i + 0.5) * k, h * 0.1, k / 2, 0, Math.PI); c.closePath(); c.fill(); } c.fillStyle = 'rgba(120,30,50,.14)'; c.fillRect(0, 0, w, h * 0.02);
    },
  };
  App.Scenes = SCENES;

  // ---------- the album itself ----------
  let box = null, body = null, tab = 'works', scene = 0, page = 0, turnNo = 0;
  const say = (t) => Voice.say(t, { id: '*' });
  function build() {
    box = el('section', 'screen over', `<div class="al-wrap"><div class="al-top"><button class="round-btn al-back" aria-label="رجوع" data-en="Back">${ARROW}</button><div class="al-tabs"><button data-t="works"><canvas width="90" height="90"></canvas><b>أعمالي</b></button><button data-t="stick"><canvas width="90" height="90"></canvas><b>ملصقاتي</b></button></div><i></i></div><div class="al-body"></div></div>`);
    box.id = 'album'; box.hidden = true;
    $('#app').append(box);
    body = box.querySelector('.al-body');
    const [a, b] = [...box.querySelectorAll('.al-tabs canvas')].map((k) => k.getContext('2d'));
    a.translate(45, 45); a.rotate(-0.12); a.fillStyle = '#fff'; a.strokeStyle = '#8a2f74'; a.lineWidth = 5; a.lineJoin = 'round'; rr(a, -33, -36, 66, 70, 6); a.fill(); a.stroke(); a.fillStyle = '#9fdcff'; a.fillRect(-25, -28, 50, 42); a.fillStyle = '#ffc93d'; a.beginPath(); a.arc(11, -16, 7, 0, TAU); a.fill(); a.fillStyle = '#52c878'; a.beginPath(); a.moveTo(-25, 14); a.lineTo(-8, -8); a.lineTo(5, 6); a.lineTo(12, -1); a.lineTo(25, 14); a.fill();
    b.drawImage(dieCut('🦄'), 0, 0, 90, 90);
    box.querySelectorAll('.al-tabs button').forEach((x) => x.addEventListener('click', () => { if (tab === x.dataset.t) return; Sound.flip(); show(x.dataset.t); say(tab === 'works' ? 'أعمالي' : 'ملصقاتي'); }));
    box.querySelector('.al-back').addEventListener('click', () => { Sound.tap(); close(); });
    let x0 = null; // a finger that wipes to the side turns the page
    body.addEventListener('pointerdown', (e) => { x0 = e.target.closest('.al-st') ? null : { x: e.clientX, y: e.clientY }; });
    body.addEventListener('pointerup', (e) => { if (!x0) return; const dx = e.clientX - x0.x; if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(e.clientY - x0.y)) { wiped = performance.now(); turn((dx > 0 ? 1 : -1) * (App.lang === 'en' ? -1 : 1)); } x0 = null; });
    addEventListener('resize', () => { if (!box.hidden) setTimeout(() => { if (box.hidden) return; show(tab, true); if (opened) opened(); }, 220); });
  }
  let wiped = -1e9, turn = () => {};
  function open(t) {
    if (!box) build();
    if (App.current) App.current.hold(true); else Voice.stop();
    box.hidden = false;
    if (t === 'works' || (!t && Book.won <= Book.seen && Keep.list.length)) tab = 'works'; else tab = 'stick';
    if (Book.won > Book.seen) { scene = nth(Book.won - 1).s; }
    show(tab);
    Sound.flip();
    say(tab === 'works' ? 'أعمالي' : 'ملصقاتي');
  }
  function close() {
    box.hidden = true; body.innerHTML = ''; turnNo++;
    Voice.stop();
    if (App.current) App.current.hold(false);
  }
  function show(t, same) {
    tab = t; if (!same) page = 0;
    turnNo++;
    box.querySelectorAll('.al-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
    body.innerHTML = '';
    if (t === 'works') works(); else stickers();
  }
  const nav = (cls, fn) => { const b = el('button', 'al-nav ' + cls, ARROW); b.setAttribute('aria-label', cls === 'next' ? 'التالي' : 'السابق'); b.addEventListener('click', () => { Sound.flip(); fn(); }); return b; };

  // ---------- «أعمالي» ----------
  async function works() {
    const my = turnNo, list = await Keep.load();
    if (my !== turnNo) return;
    const W = body.clientWidth, H = body.clientHeight, m = Math.min(innerWidth, innerHeight);
    if (!list.length) {
      const draw = App.games.find((g) => g.id === 'draw'), n = el('div', 'al-none', '<b>ارسم شيئاً، وستجده هنا!</b>');
      const b = el('button', 'tile', '<span class="emo">🎨</span><span class="lbl">الرسم السحري</span>'); b.style.cssText = `--c1:${draw.colors[0]};--c2:${draw.colors[1]};--c3:${draw.colors[2]};--i:0`;
      b.addEventListener('click', () => { Sound.tap(); close(); App.open(draw); });
      n.append(b); body.append(n); say('ارسم شيئاً، وستجده هنا!'); turn = () => {};
      return;
    }
    const cols = clamp(Math.round(W / (m * 0.42)), 2, 5), rows = clamp(Math.round(H / (m * 0.42)), 1, 4), per = cols * rows, pages = Math.ceil(list.length / per);
    const side = pages > 1 ? Math.max(0, m * 0.07) : 0, bot = pages > 1 ? m * 0.035 : 0, cw = (W - side * 2) / cols, chh = (H - bot) / rows;
    page = clamp(page, 0, pages - 1);
    const pg = el('div', 'al-page');
    list.slice(page * per, page * per + per).forEach((w, i) => {
      const col = i % cols, k = Math.min((cw - m * 0.075) / w.w, (chh - m * 0.1) / w.h), b = el('button', 'al-pic', `<span class="ph"><img alt="" draggable="false"></span>`), x = side + col * cw, turnBy = (P.rnd(parseInt(w.id.slice(-5), 36) % 997) - 0.5) * 9;
      b.style.cssText = `width:${cw}px;height:${chh}px;top:${Math.floor(i / cols) * chh}px;${App.lang === 'en' ? 'left' : 'right'}:${x}px`;
      const im = b.querySelector('img'); im.style.cssText = `width:${Math.round(w.w * k)}px;height:${Math.round(w.h * k)}px`; b.firstChild.style.rotate = turnBy + 'deg';
      const g = App.games.find((q) => q.id === w.g); b.setAttribute('aria-label', g ? g.name : '');
      if (w.fav) b.firstChild.append(el('span', 'hb', '❤️'));
      Keep.thumb(w.id).then((u) => { if (u) im.src = u; });
      b.addEventListener('click', () => { if (performance.now() - wiped > 300) big(list, page * per + i); });
      pg.append(b); App.popIn(b, i * 40);
    });
    body.append(pg);
    turn = (d) => { const q = clamp(page + d, 0, pages - 1); if (q === page) return; page = q; Sound.flip(); show('works', true); };
    if (page > 0) body.append(nav('prev', () => turn(-1)));
    if (page < pages - 1) body.append(nav('next', () => turn(1)));
    if (pages > 1 && pages < 16) { const d = el('div', 'al-dots'); for (let i = 0; i < pages; i++) d.append(el('i', i === page ? 'on' : '')); body.append(d); }
  }
  // one picture, as large as it goes
  let opened = null; // lays the big picture out again after a turn of the screen
  function big(list, i, still) {
    const w = list[i], g = App.games.find((q) => q.id === w.g), v = el('div', 'al-big', '<span class="ph"><img alt="" draggable="false"></span>'), im = v.querySelector('img'), m = Math.min(innerWidth, innerHeight);
    // the picture between the arrows and above the heart; on an upright screen the arrows stand beside the heart instead
    const ins = App.insets(), land = innerWidth > innerHeight * 1.05, gap = m * 0.034, nv = clamp(m * 0.09, 48, 80), ht = clamp(m * 0.13, 64, 110), pad = m * 0.016, side = Math.max(ins.left, ins.right, 0) + gap;
    const aw = innerWidth - 2 * (land ? side + nv + gap : gap + side * 0.2) - 2 * pad, ah = innerHeight - ins.top - ins.bottom - ht - gap * 3 - 2 * pad, k = Math.min(aw / w.w, ah / w.h), pw = Math.round(w.w * k), ph = Math.round(w.h * k);
    im.style.cssText = `width:${pw}px;height:${ph}px`; v.firstChild.style.cssText = `left:${(innerWidth - pw) / 2 - pad}px;top:${ins.top + gap + (ah - ph) / 2}px`;
    const place = (n) => { n.style.margin = '0'; n.style.top = land ? ins.top + gap + ah / 2 + pad - nv / 2 + 'px' : 'auto'; if (!land) n.style.bottom = ins.bottom + gap + (ht - nv) / 2 + 'px'; n.style[n.classList.contains('prev') ? 'insetInlineStart' : 'insetInlineEnd'] = side + (land ? 0 : m * 0.06) + 'px'; v.append(n); };
    let url = '';
    const gone = () => { v.remove(); opened = null; if (url) URL.revokeObjectURL(url); };
    opened = () => { gone(); big(list, i, true); };
    Keep.thumb(w.id).then((u) => { if (!url && u) im.src = u; });
    Keep.pic(w.id).then((b) => { if (!b || !v.isConnected) return; url = URL.createObjectURL(b); im.src = url; });
    const go = (d) => { const j = i + d; if (j < 0 || j >= list.length) return; Sound.flip(); gone(); big(list, j); };
    const h = el('button', 'al-heart' + (w.fav ? ' on' : ''), '<span>❤️</span>'); h.setAttribute('aria-label', 'أحبها');
    h.addEventListener('click', () => { const on = !w.fav; h.classList.toggle('on', on); Keep.fav(w.id, on); if (on) { Sound.good(); const r = h.getBoundingClientRect(); FX.floatUp(r.left + r.width / 2, r.top, ['❤️', '💖', '💕'], 6); } else Sound.tap(); });
    v.append(h);
    h.style.bottom = ins.bottom + gap + 'px';
    if (i > 0) place(nav('prev', () => go(-1)));
    if (i < list.length - 1) place(nav('next', () => go(1)));
    let x0 = null;
    v.addEventListener('pointerdown', (e) => { e.stopPropagation(); x0 = e.clientX; });
    v.addEventListener('pointerup', (e) => { e.stopPropagation(); if (x0 == null || e.target.closest('button')) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 60) go((dx > 0 ? 1 : -1) * (App.lang === 'en' ? -1 : 1)); else { Sound.tap(); gone(); show('works', true); } });
    box.append(v);
    if (still) return;
    App.popIn(v.firstChild); Sound.pick();
    if (g) Voice.say(App.gameName(g), { id: '*' });
  }

  // ---------- «ملصقاتي» ----------
  // Book.at: place on the scene, by «scene.sticker.copy» → [x, y] as parts of its width and height
  const key = (q) => `${q.s}.${q.i}.${q.k}`;
  function stickers() {
    const fresh = new Set(); for (let n = Math.max(0, Book.seen); n < Book.won; n++) fresh.add(key(nth(n)));
    Book.seen = Book.won; keepBook(); mark();
    const sc = SC[scene], W = body.clientWidth, H = body.clientHeight, m = Math.min(innerWidth, innerHeight), land = W > H * 1.05;
    const mine = []; for (let n = 0; n < Book.won; n++) { const q = nth(n); if (q.s === scene) mine.push(q); }
    // the picture, and beside or below it the tray with a place for every sticker
    const size = clamp(m * 0.15, 62, 130), gap = m * 0.018, navW = clamp(m * 0.09, 48, 80) + gap;
    let tw, th, cols;
    if (land) { cols = 2; tw = Math.min(W * 0.24, size * 2 + gap * 2); th = H; } else { cols = 6; tw = W; th = ((W - gap * 2) / 6) * 2 + gap * 2; }
    const box1 = el('div', 'al-scene'), cv = document.createElement('canvas'), sw = Math.round(land ? W - tw - gap * 2 - navW * 2 : W), sh = Math.round(land ? H - m * 0.02 : H - th - gap * 2 - navW), en = App.lang === 'en';
    const sx = land ? (en ? navW : tw + gap * 2 + navW) : 0, sy = m * 0.01;
    box1.style.cssText = `left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px`;
    const dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = sw * dpr; cv.height = sh * dpr; const c = cv.getContext('2d'); c.scale(dpr, dpr); SCENES[sc.k](c, sw, sh);
    box1.append(cv); body.append(box1);
    const tray = el('div', 'al-tray'), cell = Math.min((tw - gap * 2) / cols, (th - gap * 2) / (PER / cols));
    tray.style.cssText = `left:${land ? (en ? W - tw : 0) : 0}px;${land ? 'top:0' : 'bottom:0'};width:${tw}px;height:${th}px;grid-template-columns:repeat(${cols},${cell}px);grid-auto-rows:${cell}px`;
    const slots = sc.st.map(([e]) => { const s = el('div', 'al-slot'); s.append(sticker(e)); tray.append(s); return s; });
    body.append(tray);
    const B = body.getBoundingClientRect(), S = box1.getBoundingClientRect();
    const home = (q) => { const r = slots[q.i].getBoundingClientRect(); return { x: r.left - B.left + r.width / 2, y: r.top - B.top + r.height / 2, s: cell * 0.96 }; };
    const spot = (q) => { const p = Book.at[key(q)]; return p && { x: S.left - B.left + p[0] * sw, y: S.top - B.top + p[1] * sh, s: size * (0.82 + 0.4 * p[1]) }; };
    let z = 1;
    const put = (n, p, ms) => { n.style.transition = ms ? `left ${ms}ms cubic-bezier(.34,1.4,.64,1),top ${ms}ms cubic-bezier(.34,1.4,.64,1),width ${ms}ms,height ${ms}ms` : 'none'; n.style.width = n.style.height = p.s + 'px'; n.style.left = p.x - p.s / 2 + 'px'; n.style.top = p.y - p.s / 2 + 'px'; };
    const nodes = mine.map((q) => {
      const n = el('div', 'al-st'); n.append(sticker(sc.st[q.i][0])); n.dataset.tap = ''; n.setAttribute('aria-label', sc.st[q.i][1]);
      const p = spot(q); put(n, p || home(q)); n.style.zIndex = p ? 10 + Math.round(p.y / 10) : 9;
      body.append(n); if (fresh.has(key(q))) App.popIn(n, 200);
      let d = null;
      n.addEventListener('pointerdown', (e) => {
        if (d) return; e.preventDefault(); try { n.setPointerCapture(e.pointerId); } catch (_) {}
        const r = n.getBoundingClientRect(); d = { id: e.pointerId, dx: e.clientX - r.left - r.width / 2, dy: e.clientY - r.top - r.height / 2, x: e.clientX, y: e.clientY, far: 0 };
        n.classList.add('hold'); Sound.pick();
      });
      n.addEventListener('pointermove', (e) => { if (!d || d.id !== e.pointerId) return; d.far = Math.max(d.far, Math.hypot(e.clientX - d.x, e.clientY - d.y)); if (d.far < 9) return; const y = e.clientY - B.top - d.dy; put(n, { x: e.clientX - B.left - d.dx, y, s: size * (0.82 + 0.4 * clamp((y - S.top + B.top) / sh, 0, 1)) }); });
      const up = (e) => {
        if (!d || d.id !== e.pointerId) return; const far = d.far, x = e.clientX - d.dx, y = e.clientY - d.dy; d = null; n.classList.remove('hold');
        if (far < 9) { // just touched: it jumps and says its name
          try { n.animate([{ transform: 'none' }, { transform: 'translateY(-26%) scale(1.12) rotate(-7deg)', offset: 0.4 }, { transform: 'scale(1.06,.92)', offset: 0.75 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' }); } catch (_) {}
          Sound.pop(); say(sc.st[q.i][1] + '!'); return;
        }
        const inside = x > S.left - 6 && x < S.right + 6 && y > S.top - 6 && y < S.bottom + 6;
        if (inside) Book.at[key(q)] = [clamp((x - S.left) / sw, 0.03, 0.97), clamp((y - S.top) / sh, 0.04, 0.96)]; else delete Book.at[key(q)];
        const p = spot(q); put(n, p || home(q), 260); n.style.zIndex = p ? 10 + Math.round(p.y / 10) + (z++ % 3) : 9; keepBook();
        if (inside) { Sound.drop(); FX.sparkle(x, y); FX.sparkle(x + 14, y - 10); all(); } else Sound.whoosh();
      };
      n.addEventListener('pointerup', up); n.addEventListener('pointercancel', up);
      return n;
    });
    // the first time all twelve are on the picture they dance
    const all = () => {
      if (Book.done[scene] || mine.length < PER || !mine.slice(0, PER).every((q) => Book.at[key(q)])) return;
      Book.done[scene] = 1; keepBook();
      setTimeout(() => { if (!nodes[0].isConnected) return; Sound.win(); FX.confetti(120); FX.fireworks(4); say('ما أجمل هذه الصورة!'); nodes.forEach((n, i) => { try { n.animate([{ transform: 'none' }, { transform: 'translateY(-34%) rotate(-8deg)' }, { transform: 'none' }, { transform: 'translateY(-34%) rotate(8deg)' }, { transform: 'none' }], { duration: 1100, delay: (i % 12) * 70, iterations: 3, easing: 'ease-in-out' }); } catch (_) {} }); }, 350);
    };
    const name = el('div', 'al-name', `<b>${sc.n}</b>`); // read by the voice, too
    turn = (dir) => { const q = scene + dir; if (q < 0 || q >= SC.length) return; scene = q; Sound.flip(); show('stick', true); say(SC[scene].n); };
    const pv = nav('prev', () => turn(-1)), nx = nav('next', () => turn(1));
    if (land) { const r = en ? W - tw - gap * 2 - (navW - gap) : W - (navW - gap), l = en ? 0 : tw + gap * 2; pv.style.cssText = `inset-inline-start:auto;left:${en ? l : r}px`; nx.style.cssText = `inset-inline-end:auto;left:${en ? r : l}px`; } else { const y = sy + sh + gap + (navW - gap) / 2; pv.style.top = nx.style.top = y + 'px'; name.style.cssText = `top:${y}px`; }
    if (scene > 0) body.append(pv);
    if (scene < SC.length - 1) body.append(nx);
    if (!land) body.append(name);
    if (!Object.keys(Book.at).length && mine.length) setTimeout(() => { if (nodes[0].isConnected && !Object.keys(Book.at).length) { hint(home(mine[mine.length - 1]), { x: S.left - B.left + sw / 2, y: S.top - B.top + sh * 0.7 }); say('اسحب الملصق إلى الصورة!'); } }, 1500);
    else if (!mine.length) setTimeout(() => { if (box1.isConnected) say('العب، واربح الملصقات!'); }, 900);
  }
  function hint(a, b) {
    const h = el('div', 'hand-hint', '👆'), B = body.getBoundingClientRect(); h.style.left = a.x + B.left + 'px'; h.style.top = a.y + B.top + 'px'; document.body.append(h);
    try { h.animate([{ transform: 'none', opacity: 0 }, { transform: 'none', opacity: 1, offset: 0.15 }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px)`, opacity: 1, offset: 0.75 }, { transform: `translate(${b.x - a.x}px,${b.y - a.y}px)`, opacity: 0 }], { duration: 1700, easing: 'ease-in-out' }).onfinish = () => h.remove(); } catch (e) { h.remove(); }
  }
  App.style(`.al-name{position:absolute;left:50%;transform:translate(-50%,-50%);pointer-events:none}.al-name b{display:block;font-weight:800;font-size:clamp(20px,5vmin,44px);line-height:1.4;color:#fff;text-shadow:0 .4vmin 0 rgba(120,40,110,.35);white-space:nowrap}`);

  books().forEach((b) => b.addEventListener('click', () => { Sound.tap(); open(); }));
  Keep.load();
  App.Album = { open, close, get isOpen() { return !!box && !box.hidden; }, SC, nth, dieCut, sticker, Book, ARROW, fly };
})();
