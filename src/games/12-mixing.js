/* 12 — خلط الألوان: pour two paint jars into the bowl and watch them swirl into a new colour */
(() => {
  const { el, pick, rand, Sound, FX } = App;

  App.style(`
.g-mixing .q-bubble .sw{width:1.05em;height:1.05em;flex:none;border-radius:50%;background:var(--c,conic-gradient(#ff3b3b 0 33%,#ffd21f 0 66%,#2f7bff 0));box-shadow:inset 0 -.1em .18em rgba(0,0,0,.18),0 0 0 .08em #fff,0 0 0 .14em rgba(42,34,87,.15)}
.g-mixing .mx-row{position:absolute;z-index:4;left:50%;top:0;transform:translateX(-50%);display:flex;align-items:flex-end;gap:var(--jg,30px);padding:0 2vmin}
.g-mixing .mx-row::after{content:"";position:absolute;z-index:-1;left:0;right:0;bottom:-1.8vmin;height:2.6vmin;border-radius:1.2vmin;background:linear-gradient(#d89b5f,#b5753f);box-shadow:0 .9vmin 0 #8a5427,0 1.6vmin 2.4vmin rgba(42,34,87,.18)}
.g-mixing .mx-jar{position:relative;z-index:0;flex:none;width:var(--js,100px);height:calc(var(--js,100px)*1.2);touch-action:none;cursor:grab}
.g-mixing .mx-jar .v{position:absolute;inset:0;transform-origin:50% 92%;animation:mixing-bob 2.8s ease-in-out infinite;animation-delay:var(--dl,0s)}
.g-mixing .mx-jar.dragging .v{animation:none}
.g-mixing .mx-jar .v.pourL{animation:mixing-pourL .75s ease-in-out}
.g-mixing .mx-jar .v.pourR{animation:mixing-pourR .75s ease-in-out}
.g-mixing .mx-jar .v.hint{animation:pulse .8s ease-in-out infinite}
.g-mixing .mx-jar .v.shake{animation:shake .5s ease}
.g-mixing .mx-jar .lid{position:absolute;left:21%;right:21%;top:0;height:15%;border-radius:.7vmin .7vmin .35vmin .35vmin;background:linear-gradient(rgba(255,255,255,.4),rgba(255,255,255,0) 60%),var(--d);box-shadow:inset 0 -.5vmin 0 rgba(0,0,0,.16)}
.g-mixing .mx-jar .gl{position:absolute;left:7%;right:7%;top:12%;bottom:0;border-radius:22% 22% 26% 26%/15% 15% 19% 19%;background:rgba(228,236,255,.75);box-shadow:inset 0 0 0 calc(var(--js,100px)*.035) rgba(255,255,255,.95),0 1vmin 0 rgba(42,34,87,.16);overflow:hidden}
.g-mixing .mx-jar .pn{position:absolute;left:0;right:0;bottom:0;height:74%;background:linear-gradient(90deg,rgba(255,255,255,.32),rgba(255,255,255,0) 30%,rgba(0,0,0,0) 70%,rgba(0,0,0,.12)),var(--c)}
.g-mixing .mx-jar .pn::before{content:"";position:absolute;left:0;right:0;top:-6%;height:12%;border-radius:50%;background:var(--c);box-shadow:inset 0 .3vmin 0 rgba(255,255,255,.45)}
.g-mixing .mx-jar .gl::after{content:"";position:absolute;left:13%;top:8%;width:10%;height:62%;border-radius:999px;background:rgba(255,255,255,.75)}
.g-mixing .mx-jar .fc{position:absolute;left:27%;right:27%;top:55%;height:22%}
.g-mixing .mx-jar .fc svg{display:block;width:100%;height:100%;overflow:visible;fill:#2a2257}
.g-mixing .mx-bowl{position:absolute;z-index:2;left:0;top:0;width:300px;height:195px;cursor:pointer}
.g-mixing .mx-bowl.wig{animation:mixing-wig .5s ease-in-out}
.g-mixing .mx-bowl>svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:visible;pointer-events:none}
.g-mixing .mx-bowl .wow{opacity:0}
.g-mixing .mx-bowl.wowing .wow{opacity:1}
.g-mixing .mx-bowl.wowing .smile{opacity:0}
.g-mixing .mx-paint{position:absolute;left:7%;width:86%;height:33.85%;top:var(--pt,22%);border-radius:50%;overflow:hidden;opacity:0;transform:scale(.6);transition:opacity .3s,transform .5s cubic-bezier(.34,1.4,.64,1),top .5s cubic-bezier(.34,1.4,.64,1);pointer-events:none}
.g-mixing .mx-paint.l1{opacity:1;transform:scale(.86);--pt:15.5%}
.g-mixing .mx-paint.l2{opacity:1;transform:none;--pt:8.6%}
.g-mixing .mx-paint .sw{position:absolute;left:0;top:50%;width:100%;aspect-ratio:1;margin-top:-50%;border-radius:50%;transform:scaleY(.26);background:conic-gradient(var(--a) 0 12.5%,var(--b) 0 25%,var(--a) 0 37.5%,var(--b) 0 50%,var(--a) 0 62.5%,var(--b) 0 75%,var(--a) 0 87.5%,var(--b) 0)}
.g-mixing .mx-bowl.mixing .mx-paint .sw{animation:mixing-spin .5s linear infinite;filter:blur(1.5px)}
.g-mixing .mx-paint .res{position:absolute;inset:0;background:var(--r,transparent);opacity:0;transition:opacity 1.1s ease-in}
.g-mixing .mx-paint.done .res{opacity:1}
.g-mixing .mx-paint::after{content:"";position:absolute;left:16%;top:14%;width:30%;height:26%;border-radius:50%;background:rgba(255,255,255,.35)}
.g-mixing .mx-bowl.mixing{z-index:5}
.g-mixing .mx-spoon{position:absolute;left:50%;top:-16%;margin-left:calc(var(--bw,300px)*-.11);font-size:calc(var(--bw,300px)*.22);line-height:1;opacity:0;transition:opacity .3s;pointer-events:none}
.g-mixing .mx-bowl.mixing .mx-spoon{opacity:1}
.g-mixing .mx-drop{position:absolute;z-index:8;left:0;top:0;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;pointer-events:none;box-shadow:inset -.4vmin -.6vmin 0 rgba(0,0,0,.12),0 0 0 2px rgba(42,34,87,.12)}
.g-mixing .mx-label{position:absolute;z-index:7;left:50%;top:0;display:flex;align-items:center;gap:.4em;padding:.12em .8em .12em .5em;border-radius:999px;background:#fff;font-weight:800;font-size:clamp(26px,6.4vmin,58px);line-height:1.3;white-space:nowrap;box-shadow:0 .9vmin 0 rgba(42,34,87,.14),0 2vmin 4vmin rgba(42,34,87,.14);transform:translate(-50%,-50%) scale(0);transition:transform .45s cubic-bezier(.34,1.56,.64,1);pointer-events:none}
.g-mixing .mx-label.on{transform:translate(-50%,-50%) scale(1)}
.g-mixing .mx-label i{width:1.05em;height:1.05em;border-radius:50%;background:var(--c);box-shadow:inset 0 -.1em .18em rgba(0,0,0,.18),0 0 0 .07em rgba(42,34,87,.15)}
.g-mixing .mx-found{position:absolute;z-index:3;left:var(--side);right:var(--side);bottom:0;height:var(--fh,60px);display:flex;align-items:center;justify-content:center;gap:1.6vmin}
.g-mixing .mx-dot{width:var(--fh,60px);height:var(--fh,60px);flex:none;border-radius:46% 54% 50% 50%/55% 45% 55% 45%;display:grid;place-items:center;font-weight:800;font-size:calc(var(--fh,60px)*.45);color:rgba(42,34,87,.25);border:.5vmin dashed rgba(42,34,87,.2);background:rgba(255,255,255,.5)}
.g-mixing .mx-dot.got{border:0;color:transparent;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.6) 0 12%,rgba(255,255,255,0) 34%),var(--c);box-shadow:0 .6vmin 0 rgba(42,34,87,.18),0 0 0 .5vmin #fff}
.g-mixing .mx-dot.new{animation:mixing-new .7s cubic-bezier(.34,1.56,.64,1)}
@keyframes mixing-bob{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-5%) rotate(2deg)}}
@keyframes mixing-pourL{0%,100%{transform:rotate(0)}35%,70%{transform:rotate(-38deg) translateY(-8%)}}
@keyframes mixing-pourR{0%,100%{transform:rotate(0)}35%,70%{transform:rotate(38deg) translateY(-8%)}}
@keyframes mixing-spin{from{transform:scaleY(.26) rotate(0)}to{transform:scaleY(.26) rotate(360deg)}}
@keyframes mixing-wig{25%{transform:rotate(-4deg)}50%{transform:rotate(3deg)}75%{transform:rotate(-2deg)}}
@keyframes mixing-new{0%{transform:scale(0) rotate(-30deg)}100%{transform:none}}
`);

  const BASE = [
    { k: 'r', n: 'أحمر', c: '#ff3b3b', d: '#b8161c' },
    { k: 'y', n: 'أصفر', c: '#ffd21f', d: '#d29b00' },
    { k: 'b', n: 'أزرق', c: '#2f7bff', d: '#1446b8' },
    { k: 'w', n: 'أبيض', c: '#ffffff', d: '#b9c3da' },
  ];
  const MIX = {
    'r+y': { n: 'برتقالي', dn: 'البرتقالي', c: '#ff8c1a' },
    'b+y': { n: 'أخضر', dn: 'الأخضر', c: '#2fbf4f' },
    'b+r': { n: 'بنفسجي', dn: 'البنفسجي', c: '#9446e8' },
    'r+w': { n: 'وردي', dn: 'الوردي', c: '#ff8cc6' },
    'b+w': { n: 'سماوي', dn: 'السماوي', c: '#7cd2ff' },
    'w+y': { n: 'أصفر فاتح', dn: 'الأصفر الفاتح', c: '#fff29a' },
  };
  const BYK = Object.fromEntries(BASE.map((b) => [b.k, b]));
  const keyOf = (a, b) => [a.k, b.k].sort().join('+');
  const FACE = '<svg viewBox="0 0 40 22" aria-hidden="true"><circle cx="11" cy="7" r="3.4"/><circle cx="29" cy="7" r="3.4"/><circle cx="12.2" cy="5.8" r="1.1" fill="#fff"/><circle cx="30.2" cy="5.8" r="1.1" fill="#fff"/><path d="M14 13 Q20 19 26 13" fill="none" stroke="#2a2257" stroke-width="2.8" stroke-linecap="round"/></svg>';
  const BOWL_BACK = '<svg class="bk" viewBox="0 0 200 130" aria-hidden="true"><defs><linearGradient id="mixingIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7bce8"/><stop offset="1" stop-color="#f4f0ff"/></linearGradient></defs><ellipse cx="100" cy="30" rx="96" ry="26" fill="url(#mixingIn)"/></svg>';
  const BOWL_FRONT =
    '<svg class="fr" viewBox="0 0 200 130" aria-hidden="true"><defs><linearGradient id="mixingOut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e6dfff"/><stop offset=".35" stop-color="#ffffff"/><stop offset="1" stop-color="#d4caf4"/></linearGradient></defs>' +
    '<ellipse cx="100" cy="124" rx="42" ry="7" fill="#b3a6dc"/>' +
    '<path d="M4 30 A96 26 0 0 0 196 30 Q194 108 100 122 Q6 108 4 30 Z" fill="url(#mixingOut)"/>' +
    '<circle cx="26" cy="62" r="6" fill="#ff6b6b"/><circle cx="174" cy="62" r="6" fill="#4d9bff"/><circle cx="44" cy="92" r="5" fill="#ffd21f"/><circle cx="156" cy="92" r="5" fill="#3fcf5f"/>' +
    '<ellipse cx="80" cy="72" rx="5" ry="6.5" fill="#2a2257"/><ellipse cx="120" cy="72" rx="5" ry="6.5" fill="#2a2257"/><circle cx="81.8" cy="69.5" r="1.8" fill="#fff"/><circle cx="121.8" cy="69.5" r="1.8" fill="#fff"/>' +
    '<path class="smile" d="M88 86 Q100 97 112 86" fill="none" stroke="#2a2257" stroke-width="4" stroke-linecap="round"/>' +
    '<ellipse class="wow" cx="100" cy="90" rx="6" ry="7.5" fill="#2a2257"/>' +
    '<ellipse cx="65" cy="86" rx="7" ry="4" fill="#ff8fb8" opacity=".55"/><ellipse cx="135" cy="86" rx="7" ry="4" fill="#ff8fb8" opacity=".55"/>' +
    '<ellipse cx="100" cy="30" rx="96" ry="26" fill="none" stroke="#fff" stroke-width="6"/>' +
    '<path d="M1.5 31 A98.5 28.5 0 0 0 198.5 31" fill="none" stroke="#c4b6ee" stroke-width="1.6"/></svg>';

  App.register({
    id: 'mixing',
    name: 'خلط الألوان',
    emoji: '🧪',
    colors: ['#c9adff', '#9a6bff', '#6b3fd1'],
    bg: 'radial-gradient(circle at 10% 86%,rgba(255,143,200,.35) 0 8%,transparent 8.5%),radial-gradient(circle at 92% 78%,rgba(77,171,255,.3) 0 6%,transparent 6.5%),radial-gradient(circle at 88% 16%,rgba(255,210,31,.35) 0 5%,transparent 5.5%),radial-gradient(circle at 6% 22%,rgba(63,207,95,.25) 0 4%,transparent 4.5%),linear-gradient(180deg,#fff6e3 0%,#ffe9f4 100%)',
    cat: 'colors',
    start(g) {
      let inBowl = [], inflight = 0, mixing = false, celebrating = false, celebrateDue = false;
      let count = 0, whiteOn = false, target = null, lastTarget = null, lastWasChallenge = false, bw = 300;
      let stirAn = null;
      const found = new Set();

      const q = el('button', 'q-bubble', '<span class="sw"></span><span class="t"></span><span class="spk">🔊</span>');
      const row = el('div', 'mx-row');
      const bowl = el('div', 'mx-bowl', BOWL_BACK + '<div class="mx-paint"><div class="sw"></div><div class="res"></div></div><div class="mx-spoon">🥄</div>' + BOWL_FRONT);
      const paint = bowl.querySelector('.mx-paint');
      const spoon = bowl.querySelector('.mx-spoon');
      const label = el('div', 'mx-label', '<i></i><b></b>');
      const foundRow = el('div', 'mx-found');
      g.root.append(bowl, row, foundRow, label, q);

      // paint jars on the shelf
      const jars = BASE.map((b, i) => {
        const node = el('div', 'mx-jar', `<div class="v"><i class="lid"></i><i class="gl"><i class="pn"></i></i><i class="fc">${FACE}</i></div>`);
        node.style.setProperty('--c', b.c);
        node.style.setProperty('--d', b.d);
        node.querySelector('.v').style.setProperty('--dl', -i * 0.6 + 's');
        node.setAttribute('aria-label', b.n);
        const jo = Object.assign({}, b, { node, v: node.querySelector('.v'), on: b.k !== 'w', c0: null });
        App.draggable(g, node, {
          onStart: () => { poke(); jo.c0 = App.center(node.getBoundingClientRect()); },
          onDrop: (pt) => {
            if (jo.c0 && App.dist(pt, jo.c0) < 16) { tapPour(jo); return false; }
            const r = bowlBox(), pad = r.width * 0.15;
            if (pt.x > r.left - pad && pt.x < r.right + pad && pt.y > r.top - pad && pt.y < r.bottom + pad) pour(jo, pt);
            return false;
          },
        });
        return jo;
      });
      const visJars = () => jars.filter((j) => j.on);
      function placeJars() {
        row.innerHTML = '';
        visJars().forEach((j) => row.append(j.node));
      }

      // discovered colours row
      const mixKeys = () => (whiteOn ? ['r+y', 'b+y', 'b+r', 'r+w', 'b+w', 'w+y'] : ['r+y', 'b+y', 'b+r']);
      const dots = {};
      function buildFound() {
        foundRow.innerHTML = '';
        mixKeys().forEach((k) => {
          const d = el('button', 'mx-dot' + (found.has(k) ? ' got' : ''), '؟');
          d.style.setProperty('--c', MIX[k].c);
          d.addEventListener('click', () => {
            poke();
            if (!found.has(k)) { Sound.tap(); g.say('اخلط لونين لتكتشفه!'); return; }
            const [a, b] = k.split('+').map((x) => BYK[x]);
            Sound.blip(880, 0.12);
            App.anim(d, 'new', 700);
            g.say(`${a.n} و${b.n} يصنعان ${MIX[k].n}`);
          });
          dots[k] = d;
          foundRow.append(d);
        });
      }

      function layout() {
        const W = g.root.clientWidth, H = g.root.clientHeight;
        if (!W || !H) return;
        const rr = g.root.getBoundingClientRect(), qb = q.getBoundingClientRect();
        const ins = App.insets(), vmin = Math.min(W, H) / 100;
        const side = Math.max(16, 3 * vmin, ins.left, ins.right), bot = ins.bottom + 2.5 * vmin;
        const availW = W - 2 * side;
        const top = qb.bottom - rr.top + 3 * vmin;
        const areaH = H - bot - top;
        const n = visJars().length;
        const fh = Math.max(46, Math.min(10 * vmin, 74));
        const js = Math.max(62, Math.min(availW / (n + (n - 1) * 0.45 + 0.5), areaH * 0.22, 150));
        row.style.setProperty('--js', js + 'px');
        row.style.setProperty('--jg', js * 0.42 + 'px');
        row.style.top = top + 'px';
        const shelfTop = top + js * 1.2 + 2.5 * vmin;
        const space = H - bot - fh - 3 * vmin - shelfTop;
        bw = Math.max(160, Math.min(availW * (W < H ? 0.96 : 0.86), (space * 0.92) / 0.65, 560));
        const bh = bw * 0.65;
        const by = shelfTop + Math.max(bw * 0.06, (space - bh) / 2 + bw * 0.03);
        bowl.style.width = bw + 'px';
        bowl.style.height = bh + 'px';
        bowl.style.left = (W - bw) / 2 + 'px';
        bowl.style.top = by + 'px';
        g.root.style.setProperty('--bw', bw + 'px');
        label.style.top = by + bh * 0.12 + 'px';
        foundRow.style.bottom = bot + 'px';
        foundRow.style.setProperty('--fh', fh + 'px');
      }

      // ---------- bubble ----------
      function setBubble(text, color) {
        q.querySelector('.t').textContent = text;
        const sw = q.querySelector('.sw');
        if (color) sw.style.setProperty('--c', color);
        else sw.style.removeProperty('--c');
      }
      const instruction = () => (target ? `أي لونين يصنعان ${target.dn}؟` : 'اسكب لونين في الوعاء!');

      // ---------- bowl paint ----------
      function setPaint(level, a, b) {
        paint.classList.remove('l1', 'l2', 'done');
        if (level) {
          paint.style.setProperty('--a', a);
          paint.style.setProperty('--b', b);
          paint.classList.add('l' + level);
        }
      }
      // the bowl's layout box (ignores its pop / wiggle animations)
      const bowlBox = () => {
        const rr = g.root.getBoundingClientRect();
        const left = rr.left + bowl.offsetLeft, top = rr.top + bowl.offsetTop, width = bowl.offsetWidth, height = bowl.offsetHeight;
        return { left, top, width, height, right: left + width, bottom: top + height };
      };
      const paintCenter = () => {
        const r = bowlBox();
        return { x: r.left + r.width / 2, y: r.top + r.height * 0.26 };
      };

      function stir(on) {
        if (stirAn) { try { stirAn.cancel(); } catch (e) {} stirAn = null; }
        if (!on || !spoon.animate) return;
        const d = bw * 0.2, h = bw * 0.035;
        try {
          stirAn = spoon.animate(
            [
              { transform: `translate(${-d}px,0) rotate(-25deg)` },
              { transform: `translate(0,${h}px) rotate(0deg)` },
              { transform: `translate(${d}px,0) rotate(25deg)` },
              { transform: `translate(0,${-h}px) rotate(0deg)` },
              { transform: `translate(${-d}px,0) rotate(-25deg)` },
            ],
            { duration: 650, iterations: Infinity }
          );
        } catch (e) {}
      }

      // ---------- pouring ----------
      function canPour() { return !mixing && !celebrating && inBowl.length + inflight < 2; }

      function tapPour(jo) {
        if (!canPour()) { App.anim(jo.v, 'shake', 500); Sound.tap(); return; }
        const r = jo.node.getBoundingClientRect(), b = bowlBox();
        const cls = r.left + r.width / 2 > b.left + b.width / 2 + 4 ? 'pourL' : 'pourR';
        App.anim(jo.v, cls, 760);
        pour(jo, { x: r.left + r.width / 2, y: r.top + r.height * 0.15 }, 200);
      }

      function pour(jo, from, delay = 0) {
        if (!canPour()) { App.anim(jo.v, 'shake', 500); Sound.tap(); return; }
        poke();
        inflight++;
        Sound.tone({ freq: 320, slide: 640, dur: 0.1, vol: 0.18, delay: delay / 1000 });
        Sound.tone({ freq: 380, slide: 740, dur: 0.1, vol: 0.15, delay: delay / 1000 + 0.12 });
        g.timeout(() => fly(jo, from, paintCenter(), () => { inflight--; land(jo); }), delay);
      }

      function fly(jo, from, to, done) {
        const rr = g.root.getBoundingClientRect();
        const s = Math.max(26, bw * 0.12);
        const d = el('div', 'mx-drop');
        d.style.cssText = `width:${s}px;height:${s}px;background:${jo.c}`;
        g.root.append(d);
        const x0 = from.x - rr.left - s / 2, y0 = from.y - rr.top - s / 2;
        const x1 = to.x - rr.left - s / 2, y1 = to.y - rr.top - s / 2;
        const mx = (x0 + x1) / 2, my = Math.min(y0, y1) - bw * 0.25;
        const kf = [];
        for (let i = 0; i <= 12; i++) {
          const t = i / 12, u = 1 - t;
          const x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
          const w = Math.sin(t * Math.PI);
          kf.push({ transform: `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1 - 0.2 * w).toFixed(3)},${(1 + 0.25 * w).toFixed(3)})` });
        }
        let fin = false;
        const end = () => { if (fin) return; fin = true; d.remove(); if (g.alive) done(); };
        try {
          const an = d.animate(kf, { duration: 620, easing: 'ease-in' });
          an.onfinish = end;
          g.timeout(end, 900);
        } catch (e) {
          g.timeout(end, 600);
        }
      }

      function land(jo) {
        inBowl.push(jo);
        const p = paintCenter();
        FX.burst(p.x, p.y, { colors: [jo.c, jo.c, '#ffffff'], count: 16, speed: 320, g: 900, size: [6, 12], kinds: ['circle'], life: [0.4, 0.8] });
        Sound.tone({ freq: 760, slide: 160, dur: 0.16, vol: 0.3 });
        Sound.noise({ dur: 0.08, vol: 0.15, freq: 700, q: 0.8 });
        App.anim(bowl, 'wig', 520);
        if (inBowl.length === 1) {
          setPaint(1, jo.c, jo.c);
          g.say(jo.n);
        } else mix();
      }

      // ---------- mixing ----------
      function mix() {
        mixing = true;
        const [a, b] = inBowl;
        const m = a.k === b.k ? { n: a.n, c: a.c, same: true } : MIX[keyOf(a, b)];
        paint.style.setProperty('--r', m.c);
        setPaint(2, a.c, b.c);
        bowl.classList.add('mixing', 'wowing');
        stir(true);
        Sound.noise({ dur: 1.7, vol: 0.12, freq: 500, sweep: 1500, q: 1.5 });
        for (let i = 0; i < 6; i++) Sound.tone({ freq: rand(300, 700), slide: rand(700, 1200), dur: 0.09, vol: 0.06, delay: 0.15 + i * 0.25 });
        g.timeout(() => paint.classList.add('done'), 850);
        g.timeout(() => reveal(a, b, m), 2050);
      }

      function reveal(a, b, m) {
        stir(false);
        bowl.classList.remove('mixing', 'wowing');
        const p = paintCenter();
        FX.burst(p.x, p.y, { colors: [m.c, m.c, '#ffffff', '#ffd23f'], count: 30, speed: 520 });
        FX.ring(p.x, p.y, '#ffffff', bw * 0.5);
        Sound.sparkle();
        label.querySelector('i').style.setProperty('--c', m.c);
        label.querySelector('b').textContent = m.n;
        label.classList.add('on');
        let line;
        if (m.same) line = `${a.n} و${b.n}… يبقى ${a.n}!`;
        else {
          const k = keyOf(a, b);
          line = `${a.n} و${b.n}… يصبح ${m.n}!`;
          count++;
          g.progress(count % 3 || 3, 3);
          if (count % 3 === 0) celebrateDue = true;
          if (!found.has(k)) {
            found.add(k);
            const d = dots[k];
            if (d) { d.classList.add('got'); App.anim(d, 'new', 700); }
          }
        }
        if (target) {
          if (!m.same && keyOf(a, b) === target.key) {
            line = `نعم! ${a.n} و${b.n} يصنعان ${target.dn}!`;
            g.timeout(() => Sound.good(), 250);
            FX.burst(p.x, p.y, { emojis: ['⭐', '✨', '💖'], count: 8, speed: 420, g: 400 });
            target = null;
            lastWasChallenge = true;
            jars.forEach((j) => j.v.classList.remove('hint'));
          } else {
            line = `هذا ${m.n}! نريد ${target.dn}`;
            hintTarget();
          }
        } else if (m.same) {
          g.timeout(() => g.say('جرّب لونين مختلفين!'), 2600);
        }
        g.say(line);
        g.timeout(empty, 3300);
      }

      function empty() {
        label.classList.remove('on');
        setPaint(0);
        inBowl = [];
        mixing = false;
        if (celebrateDue) {
          celebrateDue = false;
          celebrating = true;
          g.timeout(() => g.celebrate({ emoji: '🎨', text: 'ألوان رائعة!', say: 'واو! ألوان رائعة!', then: afterCelebrate }), 300);
        } else nextTurn();
      }

      function afterCelebrate() {
        celebrating = false;
        g.progress(0, 3);
        if (!whiteOn) {
          whiteOn = true;
          const w = jars.find((j) => j.k === 'w');
          w.on = true;
          placeJars();
          buildFound();
          layout();
          App.popIn(w.v);
          Sound.sparkle();
          g.say('جاء اللون الأبيض! جرّبه');
          g.timeout(nextTurn, 2600);
        } else nextTurn();
      }

      function nextTurn() {
        if (!target && count >= 3 && !lastWasChallenge && Math.random() < 0.5) {
          const pool = mixKeys().filter((k) => k !== 'w+y' && k !== lastTarget);
          const k = pick(pool);
          target = Object.assign({ key: k }, MIX[k]);
          lastTarget = k;
          setBubble(instruction(), target.c);
          g.timeout(() => g.say(instruction()), 300);
        } else {
          if (!target) lastWasChallenge = false;
          setBubble(instruction(), target ? target.c : null);
        }
      }

      function hintTarget() {
        if (!target) return;
        const ks = target.key.split('+');
        jars.forEach((j) => j.v.classList.toggle('hint', ks.includes(j.k) && j.on));
      }

      // tap the bowl itself
      g.on(bowl, 'pointerdown', (e) => {
        e.preventDefault();
        poke();
        App.anim(bowl, 'wig', 520);
        Sound.tap();
        if (mixing) return;
        if (inBowl.length === 1) g.say(`${inBowl[0].n}! اسكب لوناً آخر`);
        else g.say('اسكب الألوان هنا!');
      });

      const poke = g.idle(9000, () => {
        if (mixing || celebrating || inflight) return;
        const vis = visJars();
        let from;
        if (target) {
          g.say(instruction());
          hintTarget();
          const ks = target.key.split('+');
          from = vis.find((j) => ks.includes(j.k) && !inBowl.includes(j)) || vis[0];
        } else if (inBowl.length === 1) {
          g.say('اسكب لوناً آخر!');
          from = pick(vis.filter((j) => j !== inBowl[0]));
        } else {
          g.say('اسكب لونين في الوعاء!');
          from = pick(vis);
        }
        if (from) App.handHint(g, from.node, bowl);
      });

      q.addEventListener('click', () => { Sound.tap(); g.say(instruction()); });
      g.onResize(layout);

      placeJars();
      buildFound();
      setBubble(instruction(), null);
      g.progress(0, 3);
      layout();
      App.popIn(bowl);
      visJars().forEach((j, i) => App.popIn(j.v, 200 + i * 120));
      g.timeout(() => g.say('اختر لونين واسكبهما في الوعاء!'), 300);
    },
  });
})();
