/* 32 — بيوت الحيوانات: drag each animal to its home (nest, hive, fish bowl, kennel, burrow, tree, cave, ice, barn) */
(() => {
  const { el, shuffle, Sound, FX } = App;

  App.style(`
.g-homes{--qh:clamp(56px,11vmin,96px);--ch:calc(100% - var(--top) - var(--bot) - var(--qh))}
.g-homes .hm-grass{position:absolute;left:-5%;right:-5%;bottom:0;top:55%;background:radial-gradient(ellipse 50% 40% at 25% 0%,#a9ea92 0,transparent 70%),linear-gradient(180deg,#8fdc77 0%,#6cc95a 100%);border-radius:50% 50% 0 0/7vmin 7vmin 0 0;box-shadow:inset 0 1vmin 0 rgba(255,255,255,.25)}
.g-homes .hm-tray,.g-homes .hm-yard{position:absolute;left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-homes .hm-tray{top:calc(var(--top) + var(--qh));height:calc(var(--ch) * .36)}
.g-homes .hm-yard{bottom:var(--bot);height:calc(var(--ch) * .6)}
.g-homes .hm-wrap{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:var(--gap,2vmin)}
.g-homes .hm-pc{position:relative;z-index:0;width:var(--as);height:var(--as);display:grid;place-items:center;font-size:calc(var(--as) * .62);line-height:1;touch-action:none;cursor:grab}
.g-homes .hm-pc::before{content:"";position:absolute;inset:5%;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0,#fff 55%,#e8f4ff 100%);box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 1.6vmin 3vmin rgba(42,34,87,.12);z-index:-1;transition:opacity .3s,transform .3s}
.g-homes .hm-pc.placed::before{opacity:0;transform:scale(.3)}
.g-homes .hm-pc .v{display:block;animation:hm-bob 2.6s ease-in-out infinite;animation-delay:var(--d,0s)}
.g-homes .hm-pc.dragging .v,.g-homes .hm-pc.placed .v{animation:none}
.g-homes .hm-pc.hint .v{animation:pulse .8s ease-in-out infinite}
.g-homes .hm-home{position:relative;width:var(--hs);height:var(--hs);cursor:pointer}
.g-homes .hm-box{position:absolute;inset:0}
.g-homes .hm-box>svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
.g-homes .hm-box>svg.art{filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.12))}
.g-homes .hm-home.done .hm-box>svg.art{filter:drop-shadow(0 .8vmin 0 rgba(42,34,87,.12)) drop-shadow(0 0 1.6vmin rgba(255,240,150,.95))}
.g-homes .hm-in{position:absolute;width:0;height:0}
.g-homes .hm-in .a{position:absolute;--sz:calc(var(--hs) * var(--k));width:var(--sz);height:var(--sz);left:calc(var(--sz) * -.5);top:calc(var(--sz) * -.5);display:grid;place-items:center;font-size:var(--sz);line-height:1}
.g-homes .hm-in .a.bob{animation:hm-bob 2.2s ease-in-out infinite}
.g-homes .hm-in .a.buzz{animation:hm-buzz 1.6s linear infinite}
.g-homes .hm-in .a.swim{animation:hm-swim 4s ease-in-out infinite}
.g-homes .hm-in .a.peek{animation:hm-peek 2.4s ease-in-out infinite}
.g-homes .hm-in .a.swing{transform-origin:50% 0;animation:hm-swing 2s ease-in-out infinite}
.g-homes .hm-in .a.wag{transform-origin:50% 90%;animation:hm-wag 1.4s ease-in-out infinite}
.g-homes .hm-home.yay .hm-box{animation:hm-yay .6s ease-out}
.g-homes .hm-home.hint .hm-box{animation:pulse .9s ease-in-out infinite}
@keyframes hm-bob{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-7%) rotate(3deg)}}
@keyframes hm-buzz{0%{transform:translate(0,0) rotate(-8deg)}25%{transform:translate(9%,-6%) rotate(6deg)}50%{transform:translate(0,-11%) rotate(-6deg)}75%{transform:translate(-9%,-5%) rotate(8deg)}100%{transform:translate(0,0) rotate(-8deg)}}
@keyframes hm-swim{0%{transform:translateX(-16%) scaleX(-1)}45%{transform:translateX(16%) scaleX(-1)}50%{transform:translateX(16%) scaleX(1)}95%{transform:translateX(-16%) scaleX(1)}100%{transform:translateX(-16%) scaleX(-1)}}
@keyframes hm-peek{0%,60%,100%{transform:translateY(0)}75%{transform:translateY(-12%)}85%{transform:translateY(-6%)}}
@keyframes hm-swing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
@keyframes hm-wag{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}
@keyframes hm-yay{0%,100%{transform:scale(1)}30%{transform:scale(1.1,.9)}60%{transform:scale(.96,1.06)}}
`);

  // ---------- home artwork (viewBox 0 0 100 100); `at` = [x%, y%, animal size as fraction of the home] ----------
  const SHADOW = (rx) => `<ellipse cx="50" cy="95" rx="${rx}" ry="4.5" fill="rgba(42,34,87,.16)"/>`;
  const hexD = (cx, cy, r) => {
    let d = '';
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 180) * (60 * i - 30);
      d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1) + ' ';
    }
    return d + 'Z';
  };
  const HIVE_CELLS = (() => {
    const r = 13, w = r * Math.sqrt(3);
    const cells = [[50 - w / 2, 34], [50 + w / 2, 34], [50 - w, 53.5], [50, 53.5], [50 + w, 53.5], [50 - w / 2, 73], [50 + w / 2, 73]];
    return cells.map(([x, y], i) =>
      `<path d="${hexD(x, y, r)}" fill="${i % 3 === 1 ? '#ffb300' : '#ffc93c'}" stroke="#e08e00" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path d="${hexD(x - 1.5, y - 1.5, r * 0.55)}" fill="#ffe89a" opacity="${i % 2 ? 0.35 : 0.6}"/>`
    ).join('');
  })();

  const NEST = {
    back: `<path d="M0 72 C26 64 70 70 100 62" stroke="#8a5a2b" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M76 66 C84 56 90 50 97 46" stroke="#8a5a2b" stroke-width="4" fill="none" stroke-linecap="round"/>
<ellipse cx="91" cy="42" rx="8" ry="4.5" fill="#5cc84f" transform="rotate(-30 91 42)"/>
<ellipse cx="7" cy="62" rx="8" ry="4.5" fill="#4fb14a" transform="rotate(24 7 62)"/>
<ellipse cx="14" cy="76" rx="7" ry="4" fill="#6bd35c" transform="rotate(-18 14 76)"/>
<ellipse cx="50" cy="52" rx="31" ry="9" fill="#5b3a1c"/>`,
    front: `<path d="M17 51 Q18 80 50 82 Q82 80 83 51 Q66 61 50 61 Q34 61 17 51 Z" fill="#b97f40"/>
<path d="M21 59 Q50 73 79 59 M24 66 Q50 79 76 66 M31 74 Q50 83 69 74" stroke="#8a5a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<path d="M17 51 Q34 61 50 61 Q66 61 83 51" stroke="#d9a35f" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M16 52 L7 47 M84 52 L93 46 M28 76 L21 82 M72 76 L79 82" stroke="#8a5a2a" stroke-width="2" stroke-linecap="round"/>`,
    at: [50, 45, 0.42], anim: 'bob',
  };
  const HIVE = {
    back: `<path d="M4 12 Q50 5 96 14" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>
<ellipse cx="14" cy="8" rx="7" ry="3.6" fill="#5cc84f" transform="rotate(-20 14 8)"/>
<ellipse cx="86" cy="8" rx="7" ry="3.6" fill="#4fb14a" transform="rotate(25 86 8)"/>
<path d="M50 9 V24" stroke="#8a5a2b" stroke-width="4"/>${HIVE_CELLS}
<path d="M59 81 C59 87 57 90 59 93 C61 96 64 93 63 89 C62 86 62 83 63 81 Z" fill="#ffa000"/>
<path d="M39 82 C39 86 38 88 39.5 90 C41 92 43 90 42.5 87.5 C42 85.5 42 84 42.5 82 Z" fill="#ffa000"/>`,
    at: [50, 53.5, 0.34], anim: 'buzz',
  };
  const TANK = {
    back: SHADOW(30) + `<path d="M27 18 Q6 36 8 60 Q12 92 50 92 Q88 92 92 60 Q94 36 73 18 Z" fill="#e6f7ff" stroke="#bfe6fa" stroke-width="2.5"/>
<path d="M11 42 Q50 36 89 42 Q93 60 87 75 Q76 91 50 91 Q24 91 13 75 Q7 60 11 42 Z" fill="#5ec8f5"/>
<path d="M11 42 Q50 36 89 42 Q90 47 89 50 Q50 44 11 50 Q10 47 11 42 Z" fill="#8fdcff"/>
<path d="M18 80 Q50 72 82 80 Q74 91 50 91 Q26 91 18 80 Z" fill="#f3d38a"/>
<path d="M28 82 C24 72 32 66 27 56 M34 81 C38 72 31 66 35 60" stroke="#2fbf71" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<path d="M72 82 C76 70 68 64 73 54" stroke="#2fbf71" stroke-width="3.4" fill="none" stroke-linecap="round"/>
<circle cx="60" cy="85" r="3" fill="#ff8fa3"/><circle cx="66" cy="86" r="2.2" fill="#fff"/>
<circle cx="66" cy="54" r="2.6" fill="none" stroke="#fff" stroke-width="1.4"/><circle cx="70" cy="47" r="1.8" fill="none" stroke="#fff" stroke-width="1.2"/>`,
    front: `<path d="M11 50 Q50 44 89 50 Q93 62 87 75 Q76 91 50 91 Q24 91 13 75 Q8 62 11 50 Z" fill="#5ec8f5" opacity=".22"/>
<path d="M18 40 Q14 58 22 74" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".75"/>
<ellipse cx="50" cy="18" rx="23" ry="3.5" fill="none" stroke="#bfe6fa" stroke-width="2.5"/>`,
    at: [50, 63, 0.32], anim: 'swim',
  };
  const KENNEL = {
    back: SHADOW(42) + `<path d="M18 52 L50 23 L82 52 Z" fill="#f2a654"/>
<rect x="18" y="42" width="64" height="51" rx="3" fill="#f2a654"/>
<path d="M18 55 H82 M18 68 H82 M18 81 H82" stroke="#d98a3a" stroke-width="1.6"/>
<path d="M33 93 V68 A17 17 0 0 1 67 68 V93 Z" fill="#4a2a12"/>
<path d="M36 93 V69 A14 14 0 0 1 64 69 V93 Z" fill="#2e1a0b"/>
<path d="M5 49 L50 11 L95 49 L87 54 L50 23 L13 54 Z" fill="#e5483b" stroke="#b8322a" stroke-width="2" stroke-linejoin="round"/>
<rect x="41" y="34" width="18" height="9" rx="3" fill="#fff"/>
<path d="M45 38.5 H55" stroke="#c9a27a" stroke-width="2.4" stroke-linecap="round"/>
<circle cx="44.5" cy="37" r="1.6" fill="#c9a27a"/><circle cx="44.5" cy="40" r="1.6" fill="#c9a27a"/><circle cx="55.5" cy="37" r="1.6" fill="#c9a27a"/><circle cx="55.5" cy="40" r="1.6" fill="#c9a27a"/>
<path d="M76 93 Q76 85 86 85 Q96 85 96 93 Z" fill="#3b8cff"/><ellipse cx="86" cy="86" rx="9" ry="2" fill="#a8d4ff"/>`,
    at: [50, 75, 0.38], anim: 'wag',
  };
  const BURROW = {
    back: SHADOW(46) + `<path d="M2 93 Q6 38 50 32 Q94 38 98 93 Z" fill="#7fd66e"/>
<path d="M10 70 Q14 44 44 37 Q30 48 24 72 Z" fill="#a6e88f" opacity=".8"/>
<ellipse cx="50" cy="70" rx="21" ry="16" fill="#5b3a1c"/>
<ellipse cx="50" cy="72" rx="17" ry="12.5" fill="#2e1a0b"/>
<circle cx="22" cy="58" r="2.6" fill="#fff"/><circle cx="22" cy="58" r="1.1" fill="#ffd23f"/>
<circle cx="80" cy="62" r="2.6" fill="#ff8fd1"/><circle cx="80" cy="62" r="1.1" fill="#fff"/>
<circle cx="66" cy="44" r="2.2" fill="#ffd23f"/>`,
    front: `<path d="M26 76 Q50 70 74 76 Q78 93 74 93 H26 Q22 93 26 76 Z" fill="#7fd66e"/>
<path d="M30 76 Q50 71 70 76" stroke="#5b3a1c" stroke-width="2.6" fill="none" stroke-linecap="round"/>
<path d="M34 81 l-2 -6 M38 80 l1 -6 M62 80 l-1 -6 M66 81 l2 -6" stroke="#4fb14a" stroke-width="2" stroke-linecap="round"/>`,
    at: [50, 63, 0.34], anim: 'peek',
  };
  const TREE = {
    back: SHADOW(30) + `<path d="M43 94 Q46 74 41 60 Q38 54 33 50 L37 48 Q43 52 46 57 L48 46 H53 L54 57 Q58 51 66 49 L68 52 Q60 56 57 62 Q55 76 58 94 Z" fill="#8a5a2b"/>
<circle cx="50" cy="34" r="25" fill="#3fa94a"/><circle cx="27" cy="44" r="17" fill="#3fa94a"/><circle cx="73" cy="44" r="17" fill="#3fa94a"/>
<circle cx="35" cy="23" r="16" fill="#4cbb55"/><circle cx="65" cy="23" r="16" fill="#4cbb55"/><circle cx="50" cy="15" r="13" fill="#58c862"/>
<circle cx="40" cy="17" r="5" fill="#7ad884" opacity=".7"/><circle cx="24" cy="38" r="4" fill="#7ad884" opacity=".7"/>
<g fill="#ffd23f" stroke="#e0a800" stroke-width=".8"><path d="M71 53 q6 3 9 -4 q-4 3 -9 1 z"/><path d="M22 55 q6 3 9 -4 q-4 3 -9 1 z"/></g>`,
    at: [50, 37, 0.38], anim: 'swing',
  };
  const CAVE = {
    back: SHADOW(46) + `<path d="M4 94 Q4 58 22 42 Q36 22 56 23 Q78 25 89 45 Q98 62 96 94 Z" fill="#a39488"/>
<path d="M62 25 Q80 30 89 45 Q98 62 96 94 H82 Q88 58 62 25 Z" fill="#8a7c71"/>
<path d="M14 62 Q20 44 34 34" stroke="#c4b8ae" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M26 94 Q25 58 50 53 Q75 58 74 94 Z" fill="#3a2f2a"/>
<path d="M31 94 Q31 63 50 59 Q69 63 69 94 Z" fill="#221b18"/>
<circle cx="82" cy="78" r="5" fill="#8a7c71"/><circle cx="18" cy="84" r="4" fill="#8a7c71"/>
<path d="M8 94 l3 -7 l2 7 Z M88 94 l3 -8 l3 8 Z" fill="#4fb14a"/>`,
    at: [50, 75, 0.4], anim: 'bob',
  };
  const ICE = {
    back: `<path d="M0 82 Q12 78 25 82 T50 82 T75 82 T100 82 V96 Q50 100 0 96 Z" fill="#5ec8f5"/>
<path d="M8 84 L15 54 L27 42 L38 50 L52 24 L68 44 L79 37 L92 84 Z" fill="#f4fbff" stroke="#bfe6fa" stroke-width="2" stroke-linejoin="round"/>
<path d="M52 24 L68 44 L79 37 L92 84 H64 L58 50 Z" fill="#d4efff"/>
<path d="M15 54 L27 42 L38 50 L30 84 H8 Z" fill="#e8f7ff"/>
<path d="M4 84 H96 Q94 92 50 92 Q6 92 4 84 Z" fill="#bfe6fa"/>
<path d="M36 60 l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 l4 -1.6 z M72 56 l1.2 3 l3 1.2 l-3 1.2 l-1.2 3 l-1.2 -3 l-3 -1.2 l3 -1.2 z" fill="#9fd6f2"/>`,
    at: [48, 63, 0.38], anim: 'bob',
  };
  const BARN = {
    back: SHADOW(46) + `<path d="M12 94 V44 L50 16 L88 44 V94 Z" fill="#e5483b"/>
<path d="M12 62 H88 M12 78 H88" stroke="#c8392f" stroke-width="1.4"/>
<path d="M5 48 L50 12 L95 48 L89 53 L50 22 L11 53 Z" fill="#fff"/>
<rect x="41" y="29" width="18" height="13" rx="1.5" fill="#fff"/><rect x="43.5" y="31.5" width="13" height="8" fill="#5b2a1c"/>
<rect x="28" y="54" width="44" height="40" fill="#fff"/><rect x="31" y="57" width="38" height="37" fill="#3a1c12"/>
<path d="M31 57 L16 61 V94 H31 Z" fill="#d63a30" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
<path d="M69 57 L84 61 V94 H69 Z" fill="#d63a30" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>
<path d="M31 57 L16 94 M16 61 L31 94 M69 57 L84 94 M84 61 L69 94" stroke="#fff" stroke-width="2"/>
<path d="M36 94 Q38 86 44 90 Q48 84 52 92 Q56 86 60 92 Q64 88 66 94 Z" fill="#ffd23f"/>`,
    at: [50, 75, 0.4], anim: 'bob',
  };

  // ---------- animal voices: real recordings where we have one, otherwise synthesised ----------
  const REAL = { bird: 'bird', bee: 'bee', dog: 'dog', monkey: 'monkey', cow: 'cow' };
  const cry = (c) => (REAL[c] && App.SFX.play(REAL[c])) || (CRY[c] && CRY[c](), 0);
  const CRY = {
    bird() { for (let i = 0; i < 3; i++) Sound.tone({ freq: 2300, slide: 3400, dur: 0.09, vol: 0.12, delay: i * 0.12 }); },
    bee() { Sound.tone({ freq: 210, type: 'sawtooth', dur: 0.6, vol: 0.045, slide: 250 }); Sound.tone({ freq: 217, type: 'sawtooth', dur: 0.6, vol: 0.035, slide: 240 }); },
    fish() { Sound.tone({ freq: 300, slide: 700, dur: 0.12, vol: 0.2 }); Sound.tone({ freq: 420, slide: 900, dur: 0.1, vol: 0.16, delay: 0.15 }); },
    dog() {
      for (let i = 0; i < 2; i++) {
        Sound.tone({ freq: 430, type: 'square', dur: 0.11, vol: 0.06, slide: 230, delay: i * 0.22 });
        Sound.noise({ dur: 0.09, vol: 0.18, freq: 800, type: 'lowpass', delay: i * 0.22 });
      }
    },
    rabbit() { Sound.tone({ freq: 300, type: 'triangle', slide: 900, dur: 0.22, vol: 0.2 }); },
    monkey() { [0, 0.16, 0.32].forEach((d, i) => Sound.tone({ freq: 500 + i * 90, type: 'triangle', slide: 950 + i * 90, dur: 0.13, vol: 0.15, delay: d })); },
    bear() { Sound.tone({ freq: 120, type: 'sawtooth', dur: 0.6, vol: 0.08, slide: 85, attack: 0.06 }); Sound.noise({ dur: 0.5, vol: 0.12, freq: 260, type: 'lowpass' }); },
    penguin() { for (let i = 0; i < 2; i++) Sound.tone({ freq: 620, type: 'square', dur: 0.14, vol: 0.05, slide: 480, delay: i * 0.18 }); },
    cow() { Sound.tone({ freq: 190, type: 'sawtooth', dur: 0.9, vol: 0.07, slide: 140, attack: 0.12 }); },
  };

  // f = animal is feminine, hf = home word is feminine
  const PAIRS = [
    { a: '🐦', n: 'العصفور', h: 'العش', c: 'bird', home: NEST, say: 'العصفور يعيش في العش' },
    { a: '🐝', n: 'النحلة', f: 1, h: 'الخلية', hf: 1, c: 'bee', home: HIVE, say: 'النحلة تعيش في الخلية' },
    { a: '🐟', n: 'السمكة', f: 1, h: 'حوض الماء', c: 'fish', home: TANK, say: 'السمكة تعيش في الماء' },
    { a: '🐶', n: 'الكلب', h: 'بيت الكلب', c: 'dog', home: KENNEL, say: 'الكلب يعيش في بيته الصغير' },
    { a: '🐰', n: 'الأرنب', h: 'الجحر', c: 'rabbit', home: BURROW, say: 'الأرنب يعيش في الجحر' },
    { a: '🐒', n: 'القرد', h: 'الشجرة', hf: 1, c: 'monkey', home: TREE, say: 'القرد يعيش في الشجرة' },
    { a: '🐻', n: 'الدب', h: 'الكهف', c: 'bear', home: CAVE, say: 'الدب يعيش في الكهف' },
    { a: '🐧', n: 'البطريق', h: 'الجليد', c: 'penguin', home: ICE, say: 'البطريق يعيش على الجليد' },
    { a: '🐄', n: 'البقرة', f: 1, h: 'الحظيرة', hf: 1, c: 'cow', home: BARN, say: 'البقرة تعيش في الحظيرة' },
  ];
  const lives = (p) => (p.f ? 'تعيش' : 'يعيش');
  const thisHome = (p) => `${p.hf ? 'هذه' : 'هذا'} ${p.h}`;

  App.register({
    id: 'homes',
    name: 'بيوت الحيوانات',
    emoji: '🏠',
    cat: 'nature',
    colors: ['#9be37a', '#5cc23f', '#3a8a26'],
    bg: 'linear-gradient(180deg,#86d3ff 0%,#d4f2ff 100%)',
    start(g) {
      const L = App.Learn.start(g, { set: 'home', key: (p) => p.a, name: (p) => p.say, board: true });
      let slips = 0, placed = 0, n = 2, busy = true, pieces = [], homes = [], lastSet = [];

      g.root.insertAdjacentHTML('beforeend', '<div class="cloud c1"></div><div class="cloud c3"></div>');
      const grass = el('div', 'hm-grass');
      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="t">خذ كل حيوان إلى بيته</span>');
      const tray = el('div', 'hm-tray'), trayW = el('div', 'hm-wrap');
      const yard = el('div', 'hm-yard'), yardW = el('div', 'hm-wrap');
      tray.append(trayW);
      yard.append(yardW);
      g.root.append(grass, yard, tray, q);

      const ask = () => g.say('خذ كل حيوان إلى بيته!');

      function layout() {
        if (!homes.length) return;
        const yw = yard.clientWidth, yh = yard.clientHeight, tw = tray.clientWidth, th = tray.clientHeight;
        if (!yw || !tw) return;
        const gap = Math.min(yw, yh) * 0.05;
        const fy = App.fitGrid(n, yw, yh, gap, 1);
        const hs = Math.max(80, Math.min(fy.w * 0.95, 300));
        yardW.style.setProperty('--gap', gap + 'px');
        yardW.style.width = fy.cols * hs + (fy.cols - 1) * gap + 2 + 'px';
        g.root.style.setProperty('--hs', hs + 'px');
        const gap2 = Math.min(tw, th) * 0.07;
        const ft = App.fitGrid(n, tw, th, gap2, 1);
        const as = Math.max(64, Math.min(ft.w * 0.94, 180, hs * 0.8));
        trayW.style.setProperty('--gap', gap2 + 'px');
        trayW.style.width = ft.cols * as + (ft.cols - 1) * gap2 + 2 + 'px';
        g.root.style.setProperty('--as', as + 'px');
        const r0 = g.root.getBoundingClientRect(), r1 = homes[0].h.getBoundingClientRect();
        grass.style.top = Math.max(0, r1.top - r0.top + r1.height * 0.55) + 'px';
      }
      g.onResize(layout);

      function round() {
        busy = false; placed = 0; slips = 0;
        L.ask();
        n = L.step < 2 ? 2 : L.step < 4 ? 3 : 4;
        const set = L.some(PAIRS.filter((p) => !lastSet.includes(p)), n);
        lastSet = set;
        trayW.innerHTML = '';
        yardW.innerHTML = '';
        homes = shuffle(set).map((p, i) => {
          const h = el('div', 'hm-home');
          const box = el('div', 'hm-box', `<svg class="art" viewBox="0 0 100 100" aria-hidden="true">${p.home.back}</svg>`);
          const inn = el('div', 'hm-in');
          inn.style.left = p.home.at[0] + '%';
          inn.style.top = p.home.at[1] + '%';
          inn.style.setProperty('--k', p.home.at[2]);
          box.append(inn);
          if (p.home.front) box.insertAdjacentHTML('beforeend', `<svg viewBox="0 0 100 100" aria-hidden="true">${p.home.front}</svg>`);
          h.append(box);
          h.setAttribute('aria-label', p.h);
          yardW.append(h);
          App.popIn(box, 100 + i * 120);
          const o = { p, h, box, inn, done: false };
          h.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tapHome(o); });
          return o;
        });
        let order = shuffle(set);
        for (let k = 0; k < 6 && order.every((p, i) => homes[i].p === p); k++) order = shuffle(set);
        pieces = order.map((p, i) => {
          const pc = el('div', 'hm-pc', `<span class="v">${p.a}</span>`);
          pc.style.setProperty('--d', -i * 0.5 + 's');
          pc.setAttribute('aria-label', p.n);
          trayW.append(pc);
          App.popIn(pc.firstChild, 300 + i * 120);
          const it = { p, el: pc, done: false, wrong: 0 };
          App.draggable(g, pc, {
            onStart: () => {
              poke();
              pc.classList.remove('hint');
              cry(p.c);
              g.say(p.n);
            },
            onDrop: (pt, st) => drop(it, pt, st),
          });
          return it;
        });
        layout();
        g.progress(0, n);
        g.timeout(ask, 400);
      }

      function drop(it, pt, st) {
        if (busy) return false;
        const hs = homes[0].h.offsetWidth;
        let best = null, bd = Infinity;
        homes.forEach((o) => {
          if (o.done) return;
          const d = App.dist(pt, App.center(o.h.getBoundingClientRect()));
          if (d < bd) { bd = d; best = o; }
        });
        if (!best || bd > hs * 0.66) return false;
        if (best.p !== it.p) {
          it.wrong++; slips++;
          L.bad(best.p, it.p);
          Sound.oops();
          App.anim(best.box, 'shake', 550);
          g.say(`${thisHome(best.p)}! أين ${lives(it.p)} ${it.p.n}؟`);
          if (it.wrong >= 2) {
            const right = homes.find((o) => o.p === it.p);
            if (right) {
              right.h.classList.add('hint');
              g.timeout(() => App.handHint(g, it.el, right.h), 700);
            }
          }
          return false;
        }
        // correct home: glide in, then move the animal inside the home artwork
        best.h.classList.remove('hint', 'yay');
        best.box.classList.remove('shake');
        const r = best.box.getBoundingClientRect();
        const [ax, ay, k] = it.p.home.at;
        const tp = { x: r.left + (r.width * ax) / 100, y: r.top + (r.height * ay) / 100 };
        st.snapTo(tp, (r.width * k) / (it.el.offsetWidth * 0.62), 420);
        st.lock();
        it.done = best.done = true;
        if (!it.wrong) L.good(it.p);
        it.el.classList.add('placed');
        Sound.drop();
        const home = best;
        g.timeout(() => {
          it.el.style.visibility = 'hidden';
          home.inn.append(el('span', 'a ' + it.p.home.anim, it.p.a));
          home.h.classList.add('done');
          App.anim(home.h, 'yay', 650);
          cry(it.p.c);
          Sound.good();
          FX.burst(tp.x, tp.y, { count: 26 });
          FX.burst(tp.x, tp.y, { emojis: ['💖', '✨'], count: 6, speed: 380, g: 300 });
        }, 430);
        g.say(it.p.say);
        placed++;
        g.progress(placed, n);
        if (placed === n) {
          busy = true;
          const prize = L.board(slips, 1, Math.max(2, n));
          g.timeout(() => g.celebrate({ prize, emoji: '🏡', say: `${g.cheer()} كل حيوان في بيته!`, then: round }), 2800);
        }
        return true;
      }

      function tapHome(o) {
        poke();
        if (o.done) {
          cry(o.p.c);
          g.say(o.p.say);
        } else {
          Sound.tap();
          g.say(thisHome(o.p));
        }
        App.anim(o.h, 'yay', 650);
      }

      const poke = g.idle(9000, () => {
        if (busy) return;
        const it = pieces.find((x) => !x.done);
        if (!it) return;
        const h = homes.find((o) => o.p === it.p);
        it.el.classList.add('hint');
        if (h) App.handHint(g, it.el, h.h);
        g.say(`أين ${lives(it.p)} ${it.p.n}؟`);
      });

      q.addEventListener('click', () => { Sound.tap(); poke(); ask(); });
      round();
    },
  });
})();
