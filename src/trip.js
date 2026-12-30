/* عالم الصغار — «رحلة اليوم»: every day a path with three stops: a game to learn from, one to make something in, one to move or listen.
   Each stop ends with its reward and leads back to the map; after the third a flower is planted that stays, and the app says goodbye.
   The daily limit (src/parents.js sets it) ends just as gently: whatever was begun is finished first.
   App.Trip = { show(root), hide(), back(), limit, extra, setLimit(min), more(min), over(), … } */
(function () {
  const { $, el, rand, pick, Sound, Voice, FX, Who, Learn, Play, store, Girls: G } = App;
  const { TAU, clamp, lerp, star, flower } = App.Doll.util, { lg, PAINT: P, Puffs, chime } = G;
  const today = Learn.today;

  // ---------- which three games? ----------
  const LEARN = { balloons: 'color', colorsort: 'color', shapes: 'shape', count: 'count', pick: 'count', fishing: 'num', letterfind: 'letter', firstletter: 'first', words: 'pic', animals: 'pic', ispy: 'pic', vehicles: 'pic', body: 'body', feelings: 'feel', opposites: 'opp', feed: 'food', homes: 'home', fruitveg: 'kind', weather: 'weather', lettermatch: '', memory: '', shadows: '', moreless: '', train: '', dice: '', patterns: '', sizes: '', oddone: '', maze: '', cups: '', peekaboo: '', jigsaw: '', connect: '', simon: '', myname: '', market: '', floats: '', dino: '', build: '', traffic: '', planets: 'planet' };
  const MAKE = 'draw coloring mirror cake mixing maker slime dough garden bath aquarium xylo fireworks salon dressup nails necklace unicorn baby tea icecream cupcake designer teddy mermaid ice vet dollhouse carwash dishes laundry tidy trunk teeth bigcake tower cakeshop share donut'.split(' ');
  const MOVE = 'ball lift wings missions bears hood hare lion ball lift wings missions drums stars popit bubblewrap ballet cinderella'.split(' '); // the games for two and the stories stand here twice: they come more often
  const T = Object.assign({ day: 0, stops: [], done: [], n: 0, old: [] }, store.get('trip', {}));
  const keep = () => store.set('trip', T);
  const game = (id) => App.games.find((g) => g.id === id);
  const free = (id) => { const g = game(id); return !!g && !App.hidden(g.cat || 'logic') && !(g.cat === 'girls' && Who.me.g === 'm'); };
  // what was missed yesterday wants to come again
  function need(set) {
    if (!set) return 0.8;
    let n = 0;
    for (const k in Learn.items) if (k.startsWith(set + ':')) { const it = Learn.items[k]; if (it[0] < 2 && it[1] <= today()) n += it[0] ? 0.3 : 1; }
    return 0.7 + Math.min(4, n);
  }
  function choose(ids, weight) {
    let list = ids.filter(free);
    const rest = list.filter((id) => !T.old.includes(id)); if (rest.length > 1) list = rest;
    let r = Math.random() * list.reduce((a, id) => a + weight(id), 0);
    return list.find((id) => (r -= weight(id)) <= 0) || list[0];
  }
  function plan() {
    if (T.day === today() && T.stops.length && T.stops.every((id, i) => T.done[i] || free(id))) return;
    const any = App.games.map((g) => g.id).filter((id) => game(id).cat !== 'camera' && id !== 'parrot'), kept = T.day === today() ? T.done : [];
    const s = [choose(Object.keys(LEARN), (id) => need(LEARN[id])), choose(MAKE, () => 1), choose(MOVE, () => 1)].map((id, i) => (kept[i] ? T.stops[i] : id));
    s.forEach((id, i) => { if (!id || s.indexOf(id) !== i) s[i] = choose(any.filter((x) => !s.includes(x)), () => 1); }); // a whole section is hidden: anything else will do
    Object.assign(T, { day: today(), stops: s.filter(Boolean), done: s.map((_, i) => (kept[i] ? 1 : 0)) });
    T.old = T.old.concat(T.stops).slice(-15);
    keep();
  }
  const left = () => T.done.filter((d) => !d).length;
  const finished = () => T.day === today() && T.stops.length > 0 && !left();

  App.style(`
.grid.trip{position:relative;display:block}
#trail{position:absolute;inset:0;width:100%;height:100%;z-index:1;pointer-events:none}
.tr-stop{position:absolute;border-radius:50%;background:linear-gradient(160deg,var(--c1),var(--c2));box-shadow:0 1vmin 0 var(--c3),0 2vmin 3vmin rgba(42,34,87,.26);display:grid;place-items:center;transition:opacity .3s,filter .3s}
.tr-stop .in{position:absolute;inset:7%;border-radius:50%;background:radial-gradient(circle at 50% 34%,#fff 0,#fff 46%,rgba(255,255,255,.82) 100%);display:grid;place-items:center}
.tr-stop .emo{line-height:1;transform:translateY(-6%)}
.tr-stop .emo canvas{display:block;width:1.2em;height:1.2em}
.tr-stop .lbl{position:absolute;bottom:-2%;left:50%;transform:translateX(-50%);background:#fff;color:var(--ink);font-weight:800;border-radius:999px;padding:.08em .8em .12em;white-space:nowrap;box-shadow:0 .5vmin 0 rgba(42,34,87,.16);line-height:1.5}
.tr-stop.next{animation:trnext 1.5s ease-in-out infinite}
@keyframes trnext{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
.tr-stop.next::before{content:"";position:absolute;inset:-6%;border-radius:50%;box-shadow:0 0 0 .9vmin #ffd23f;opacity:.95}
.tr-stop.done{filter:saturate(.75)}
.tr-stop.done .in{opacity:.86}
.tr-stop .ok{position:absolute;top:-7%;inset-inline-end:-4%;width:42%;height:42%;display:none;filter:drop-shadow(0 .5vmin .4vmin rgba(42,34,87,.3))}
.tr-stop.done .ok{display:block}
.tr-stop:active{filter:brightness(1.05)}
.tr-text{position:absolute;left:50%;transform:translateX(-50%);z-index:2;background:rgba(255,255,255,.94);border-radius:999px;font-weight:800;padding:.2em 1.1em;font-size:clamp(17px,3.6vmin,36px);line-height:1.5;white-space:nowrap;text-align:center;box-shadow:0 .8vmin 0 rgba(42,34,87,.14)}
.next-btn{background:#ffd23f;animation:pulse 1.1s ease-in-out infinite}.next-btn svg{width:56%;height:56%}
[dir=ltr] .next-btn svg{transform:scaleX(-1)}
#bye{z-index:72;background:#2b2a6b}
#bye canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none}
#bye .t{position:absolute;left:50%;transform:translateX(-50%);z-index:2;color:#fff;font-weight:800;text-align:center;white-space:nowrap;text-shadow:0 .5vmin 1.6vmin rgba(20,16,70,.7)}
#bye .idea{position:absolute;z-index:2;transform:translate(-50%,-50%);background:#fff;border-radius:5vmin;box-shadow:0 1.2vmin 0 rgba(20,16,70,.3),0 2.4vmin 5vmin rgba(20,16,70,.35);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;font-weight:800;color:var(--ink);line-height:1.35;gap:.15em;padding:.6em .8em .7em;animation:ideain .5s cubic-bezier(.34,1.56,.64,1) both}
@keyframes ideain{from{transform:translate(-50%,-50%) scale(.3);opacity:0}to{transform:translate(-50%,-50%) scale(1);opacity:1}}
#bye .idea i{font-style:normal;line-height:1.1}
#bye .btns{position:absolute;z-index:3;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 2.4vmin);display:flex;justify-content:center;gap:2.4vmin}
#bye .btns button{min-height:clamp(46px,8vmin,66px);border-radius:999px;padding:0 1.2em;background:rgba(255,255,255,.92);font-weight:800;font-size:clamp(16px,2.9vmin,26px);display:flex;align-items:center;gap:.5em;box-shadow:0 .8vmin 0 rgba(20,16,70,.3);color:var(--ink)}
#bye .btns svg{width:1.5em;height:1.5em}
`);
  const STAR = '<svg class="ok" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z" fill="#ffd23f" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M34 51l12 12 21-24" fill="none" stroke="#b26a00" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  // a flower of the garden: i chooses kind and colour, k = how far it has grown (0…1), base at x,y
  const COLS = [['#ff6fa5', '#ffd23f'], ['#ffd23f', '#ff8a1f'], ['#b07bff', '#fff2a8'], ['#ff8a5c', '#fff2a8'], ['#5fb7ff', '#ffe27a'], ['#ff5f6d', '#ffe27a'], ['#ffffff', '#ffc53d'], ['#ff9fd8', '#ff5f9e']];
  function bloom(c, x, y, s, i, k = 1, t = 0) {
    if (k <= 0) return;
    const [a, b] = COLS[(i * 5 + Math.floor(i / 8)) % COLS.length], h = s * (0.8 + P.rnd(i + 3) * 0.35) * Math.min(1, k * 1.5), lean = Math.sin(t * 1.3 + i * 1.7) * s * 0.035 + (P.rnd(i + 9) - 0.5) * s * 0.12, q = clamp((k - 0.45) / 0.55, 0, 1), r = s * 0.27 * q;
    c.lineCap = 'round'; c.strokeStyle = '#3f9a45'; c.lineWidth = s * 0.055;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x, y - h * 0.55, x + lean, y - h); c.stroke();
    const f = clamp(k * 1.6 - 0.25, 0, 1); c.fillStyle = '#55b858';
    for (const d of [-1, 1]) { c.save(); c.translate(x, y - h * (d < 0 ? 0.24 : 0.38)); c.rotate(d * 0.7); c.beginPath(); c.ellipse(d * s * 0.13 * f, 0, s * 0.15 * f, s * 0.06 * f, 0, 0, TAU); c.fill(); c.restore(); }
    if (!q) return;
    const X = x + lean, Y = y - h, kind = i % 4;
    if (kind === 0) flower(c, X, Y, r * 1.15, a, b, 6, i);
    else if (kind === 1) flower(c, X, Y, r * 1.2, a, b, 9, i);
    else if (kind === 2) { c.fillStyle = a; c.beginPath(); c.moveTo(X - r * 0.8, Y - r * 0.75); c.quadraticCurveTo(X - r * 0.35, Y - r * 0.2, X, Y - r * 1.05); c.quadraticCurveTo(X + r * 0.35, Y - r * 0.2, X + r * 0.8, Y - r * 0.75); c.bezierCurveTo(X + r * 1.1, Y + r * 0.9, X - r * 1.1, Y + r * 0.9, X - r * 0.8, Y - r * 0.75); c.fill(); }
    else { flower(c, X, Y, r * 1.2, a, b, 5, i); c.fillStyle = 'rgba(255,255,255,.55)'; for (let j = 0; j < 5; j++) { const w = i + (j * TAU) / 5; c.beginPath(); c.arc(X + Math.cos(w) * r * 0.74, Y + Math.sin(w) * r * 0.74, r * 0.16, 0, TAU); c.fill(); } }
  }

  // ---------- the map ----------
  let map = null, live = -1, since = 0, rounds = 0;
  let closing = false; // the third stop is done, the walk to the garden and the goodbye come next
  function hide() { if (!map) return; map.g.destroy(); map.cv.remove(); map = null; }
  const small = document.createElement('canvas');
  function show(root) {
    hide(); plan();
    const ended = finished() && !closing; // the garden instead of the path
    const g = new App.Game(root, { id: 'trip' }), cv = el('canvas'), c = cv.getContext('2d'), bg = document.createElement('canvas'), D = Who.doll(), puffs = new Puffs(80);
    cv.id = 'trail'; $('#home .home-wrap').before(cv);
    const S = { W: 1, H: 1, d: 1, F: [], k: 1 }, M = (map = { g, cv, S, D, at: T.done.lastIndexOf(1) + 1, busy: false, grow: null });
    const boards = ended ? [] : T.stops.map((id, i) => {
      const G0 = game(id), b = el('button', 'tr-stop', `<span class="in"><span class="emo"></span></span><span class="lbl"></span>${STAR}`);
      b.style.cssText = `--c1:${G0.colors[0]};--c2:${G0.colors[1]};--c3:${G0.colors[2]}`;
      b.querySelector('.emo').append(App.picture(G0)); b.querySelector('.lbl').textContent = App.gameName(G0); b.querySelector('.lbl').setAttribute('data-raw', '');
      b.setAttribute('aria-label', App.gameName(G0));
      b.addEventListener('click', () => tap(i));
      root.append(b);
      return b;
    });
    const text = el('div', 'tr-text', ended ? 'أنهيت رحلة اليوم! رحلة جديدة غداً.' : '');
    if (ended) root.append(text);
    M.boards = boards;
    const mark = () => { const n = T.done.indexOf(0); boards.forEach((b, i) => { b.classList.toggle('done', !!T.done[i]); b.classList.toggle('next', i === n); }); };
    mark();

    function size() {
      const home = $('#home').getBoundingClientRect(), r = root.getBoundingClientRect();
      if (!r.width || !home.width) return;
      S.W = home.width; S.H = home.height; S.d = Math.min(2, window.devicePixelRatio || 1);
      cv.width = bg.width = Math.round(S.W * S.d); cv.height = bg.height = Math.round(S.H * S.d);
      const x = r.left - home.left, y = r.top - home.top, w = r.width, h = r.height, land = w > h * 1.15, rtl = App.lang !== 'en', X = (k) => x + (rtl ? 1 - k : k) * w;
      S.land = land; S.x = x; S.y = y; S.w = w; S.h = h; S.rtl = rtl;
      const B = (S.B = land ? Math.min(w * 0.23, h * 0.58) : Math.min(w * 0.42, h * 0.245)); // the diameter of a board
      S.F = land ? [[X(0.07), y + h * 0.9], [X(0.27), y + h * 0.82], [X(0.52), y + h * 0.95], [X(0.77), y + h * 0.82], [X(0.95), y + h * 0.93]]
        : [[X(0.17), y + h * 0.97], [X(0.7), y + h * 0.985], [X(0.3), y + h * 0.66], [X(0.7), y + h * 0.35], [X(0.17), y + h * 0.2]];
      S.k = (B * (land ? 1.02 : 0.98)) / 540; // the doll is as tall as a board
      boards.forEach((b, i) => {
        const [fx, fy] = S.F[i + 1];
        b.style.left = fx - x - B / 2 + 'px'; b.style.top = fy - y - B * 1.22 + 'px'; b.style.width = b.style.height = B + 'px';
        b.querySelector('.emo').style.fontSize = B * 0.47 + 'px'; b.querySelector('.lbl').style.fontSize = clamp(B * 0.105, 12, 26) + 'px';
      });
      text.style.top = h * 0.05 + 'px';
      M.x = null;
      paint();
    }
    // where the doll stands beside board i (0 = the start, 4 = the garden)
    const spot = (n) => { const [x, y] = S.F[n], o = n > 0 && n < 4 && !ended ? S.B * 0.74 : 0, s = (S.rtl ? 1 : -1) * (S.land ? 1 : n === 2 ? -1 : 1); return [clamp(x + s * o, S.B * 0.3, S.W - S.B * 0.3), y + S.B * 0.05]; };
    function trail(q) { // a soft line through the points
      const p = [[S.F[0][0] * 2 - S.F[1][0], S.F[0][1]], ...S.F, [S.F[4][0] * 2 - S.F[3][0], S.F[4][1]]];
      if (S.land) { p[0][0] = S.rtl ? S.W + 60 : -60; p[6][0] = S.rtl ? -60 : S.W + 60; }
      q.beginPath(); q.moveTo(...p[0]);
      for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; q.bezierCurveTo(b[0] + (d[0] - a[0]) / 5, b[1] + (d[1] - a[1]) / 5, d[0] - (e[0] - b[0]) / 5, d[1] - (e[1] - b[1]) / 5, d[0], d[1]); }
    }
    function paint() {
      const q = bg.getContext('2d'), { W, H, B, F } = S, y0 = S.land ? S.y + S.h * 0.5 : S.y + S.h * 0.02;
      q.setTransform(S.d, 0, 0, S.d, 0, 0); q.clearRect(0, 0, W, H);
      P.hill(q, W, H, (y0 - H * 0.05) / H, 0.05, '#b5e694');
      P.hill(q, W, H, y0 / H, -0.045, lg(q, 0, y0, 0, H, '#93db74', '#5cbd55'));
      const far = (x, y) => F.every(([a, b]) => Math.hypot(a - x, (b - y) * 1.3) > B * 0.62);
      for (let i = 0; i < 26; i++) { const x = P.rnd(i + 40) * W, y = lerp(y0 + H * 0.05, H, P.rnd(i + 80)); if (far(x, y)) { q.fillStyle = 'rgba(40,130,50,.22)'; q.beginPath(); q.ellipse(x, y, B * 0.09, B * 0.03, 0, 0, TAU); q.fill(); } }
      q.lineJoin = q.lineCap = 'round';
      trail(q); q.lineWidth = B * 0.31; q.strokeStyle = 'rgba(60,120,50,.35)'; q.stroke();
      q.lineWidth = B * 0.25; q.strokeStyle = '#ffeabf'; q.stroke();
      q.lineWidth = B * 0.022; q.strokeStyle = 'rgba(190,140,70,.55)'; q.setLineDash([B * 0.09, B * 0.12]); q.stroke(); q.setLineDash([]);
      if (!ended) for (let i = 1; i < 4; i++) { const [x, y] = F[i]; q.fillStyle = 'rgba(40,90,40,.25)'; q.beginPath(); q.ellipse(x, y, B * 0.2, B * 0.055, 0, 0, TAU); q.fill(); q.fillStyle = lg(q, x - B * 0.05, 0, x + B * 0.05, 0, '#c98d52', '#9c6433'); G.rr(q, x - B * 0.045, y - B * 0.36, B * 0.09, B * 0.37, B * 0.03); q.fill(); }
      // the garden: a flower for every finished trip
      const [gx, gy] = F[4];
      garden(q, ended ? { x: W / 2, y: S.y + S.h * 0.96, w: Math.min(W * 0.86, B * 5), rows: 3 } : { x: clamp(gx, B * 0.5, W - B * 0.5), y: gy - B * 0.12, w: B * 0.9, rows: 2 }, B * (ended ? 0.36 : 0.24));
    }
    function garden(q, r, s) {
      const n = Math.min(T.n, r.rows * Math.floor(r.w / (s * 0.52)));
      const per = Math.max(1, Math.floor(r.w / (s * 0.52)));
      for (let row = r.rows - 1; row >= 0; row--) for (let j = 0; j < per; j++) { const i = row * per + j; if (i >= n) continue; const from = T.n - n; bloom(q, r.x + (((j + (row % 2) * 0.5) % per) - (Math.min(n, per) - 1) / 2) * s * 0.52, r.y - row * s * 0.5, s, from + i); }
    }
    let t = 0;
    g.loop((dt) => {
      if ($('#home').hidden || !S.F.length) return;
      t += dt;
      const D = M.D, s = spot(ended ? 2 : M.at);
      if (M.x == null) { M.x = ended ? S.x + S.w * (S.land ? 0.5 : 0.5) : s[0]; M.y = ended ? S.y + S.h * (S.land ? 0.66 : 0.6) : s[1]; }
      if (M.way) {
        const w = M.way, [a, b] = [w.p[w.i], w.p[w.i + 1]], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        w.d += dt * w.v; const k = Math.min(1, w.d / len);
        M.x = lerp(a[0], b[0], k); M.y = lerp(a[1], b[1], k); w.t += dt;
        const foot = Math.floor(w.t / 0.17) % 2; if (foot !== w.foot) { w.foot = foot; D.setPose(foot ? { aL: 0.75, bL: 0.35, aR: 0.1, bR: 0.1, hL: 0.3, kL: -0.3, hR: -0.06, kR: 0 } : { aL: 0.1, bL: 0.1, aR: 0.75, bR: 0.35, hL: -0.06, kL: 0, hR: 0.3, kR: -0.3 }, 0.4, 16); D.jump(150); if (foot) Sound.tone({ freq: 520, type: 'triangle', dur: 0.05, vol: 0.05, slide: 700 }); }
        if (k >= 1) { w.d = 0; w.i++; if (w.i >= w.p.length - 1) { M.way = null; D.setPose('rest'); const f = w.then; if (f) f(); } }
      }
      D.s = S.k * (ended && S.land ? 1.15 : 1); D.x = M.x; D.y = M.y - 410 * D.s; D.update(dt); puffs.step(dt);
      if (!M.way && !M.busy && t > (M.wave || 3)) { M.wave = t + rand(5, 9); D.setPose('wave', 1.4); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.drawImage(bg, 0, 0);
      c.setTransform(S.d, 0, 0, S.d, 0, 0);
      D.draw(c); puffs.draw(c);
    });
    M.walk = (n, then) => {
      if (M.x == null) [M.x, M.y] = spot(M.at); // a tap before the first picture
      const p = [[M.x, M.y]], a = M.at; for (let i = a; i !== n; i += Math.sign(n - a)) if (i !== a) p.push([S.F[i][0], S.F[i][1] + S.B * 0.05]); p.push(spot(n));
      const len = p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
      M.at = n; M.way = { p, i: 0, d: 0, t: 0, foot: -1, v: Math.max(S.B * 1.5, len / 1.5), then };
      if (len < 4) { M.way = null; if (then) then(); }
    };
    function tap(i) {
      if (M.busy || !g.alive) return;
      const G0 = game(T.stops[i]);
      if (Trip.over()) { end(); return; }
      M.busy = true;
      Sound.tap(); boards[i].classList.remove('next'); App.anim(boards[i], 'pulse', 700);
      Voice.say(App.gameName(G0), { id: '*' });
      M.D.mood('happy', 2);
      M.walk(i + 1, () => g.quiet(() => go(i), 150, 1800));
    }
    M.mark = mark; M.puffs = puffs; M.spot = spot; M.size = size;
    g.onResize(size); size();
    boards.forEach((b, i) => { if (!T.done[i]) { b.style.opacity = 0; g.timeout(() => { b.style.opacity = ''; }, 60 + i * 110); } });
    // nobody touches anything: say once more what to do
    const poke = g.idle(9000, () => { if (!$('#home').hidden && !App.covered() && !M.busy && !Voice.busy() && left()) { talk('المس صورة، ونبدأ اللعب!'); const b = boards[T.done.indexOf(0)]; if (b) App.handHint(g, b); poke.n = (poke.n || 0) + 1; } });
    g.on(document, 'pointerdown', poke);
    return map;
  }
  const talk = (text, o) => Voice.say(text, { id: '*', ...o });

  // ---------- a stop: the game, and the way back ----------
  const nextBtn = $('#nextBtn');
  nextBtn.innerHTML = App.Album.ARROW;
  let arrow = 0;
  function go(i) {
    live = i; since = performance.now(); rounds = 0;
    App.open(game(T.stops[i]), true);
    if (map) map.busy = false;
    clearInterval(arrow);
    arrow = setInterval(() => { // free games have no end of their own: after a while an arrow shows the way on
      if (live < 0 || !App.current) { clearInterval(arrow); return; }
      if (App.current.held || document.hidden) { since += 1000; return; }
      if (performance.now() - since < 13e4 || Voice.busy() || !nextBtn.hidden) return;
      nextBtn.hidden = false;
      talk('عندما تنتهي، المس السهم ونكمل الرحلة!');
    }, 1000);
  }
  nextBtn.addEventListener('click', () => { if (live >= 0) { Sound.good(); arrive(); } });
  function leave() { live = -1; clearInterval(arrow); nextBtn.hidden = true; }
  // the reward of a game has been given: back to the map?
  App.arrived = (g) => {
    if (Trip.over()) { if (live >= 0) { T.done[live] = 1; keep(); leave(); } end(); return true; }
    if (live < 0 || g.def.id !== T.stops[live]) return false;
    rounds++;
    if (rounds < 2 && performance.now() - since < 55e3) return false; // that was quick: one more round
    arrive();
    return true;
  };
  function arrive() {
    const i = live; leave();
    if (i < 0) return;
    T.done[i] = 1; keep();
    closing = !left();
    App.home('trip');
    const M = map; if (!M) { if (closing) { T.n++; keep(); goodbye(true); } return; } // the parents have hidden the map
    M.busy = true; M.at = i + 1; M.x = null;
    const b = M.boards[i], n = left();
    M.g.timeout(() => {
      Sound.ding(); App.anim(b, 'pulse', 900);
      const r = App.center(b.getBoundingClientRect()); FX.burst(r.x, r.y, { count: 34, speed: 520 });
      M.D.react('happy');
      if (n) {
        talk(n === 1 ? 'رائع! بقيت محطة واحدة.' : 'رائع! بقيت محطتان.');
        M.busy = false;
      } else {
        talk('وصلنا إلى الحديقة!');
        M.g.timeout(() => M.walk(4, () => M.g.quiet(() => { T.n++; keep(); goodbye(true); }, 500, 2400)), 900);
      }
    }, 450);
  }

  // ---------- goodbye: the evening garden ----------
  const IDEAS = [['🖍️', 'هيا نرسم شجرة على الورق!'], ['🐰', 'هيا نقفز مثل الأرنب عشر قفزات!'], ['🧸', 'هيا نعيد الألعاب إلى صندوقها!'], ['💧', 'هيا نشرب كأساً من الماء!'], ['📖', 'هيا نقرأ قصة معاً!'], ['🧱', 'هيا نبني برجاً عالياً!'], ['🙈', 'هيا نلعب الغميضة!'], ['🪴', 'هيا نسقي النبتة!'], ['🎵', 'هيا نغني أغنية معاً!'], ['💃', 'هيا نرقص معاً!'], ['🍽️', 'هيا نساعد في ترتيب المائدة!'], ['⚽', 'هيا نلعب بالكرة!'], ['🤗', 'هيا نعانق مَن نحبّ!'], ['🌳', 'هيا نخرج ونبحث عن ورقة شجر جميلة!']];
  let bye = null;
  function goodbye(trip) {
    if (bye) return;
    Voice.stop();
    const box = el('section', 'screen over'); box.id = 'bye';
    $('#app').append(box);
    const g = new App.Game(box, { id: 'bye' }), cv = el('canvas'), c = cv.getContext('2d'), bg = document.createElement('canvas'), D = Who.doll(), puffs = new Puffs(160), S = {};
    const title = el('div', 't'), btns = el('div', 'btns'); btns.hidden = true;
    box.append(cv, title, btns);
    bye = { g, box, day: today(), trip };
    let grown = trip ? 0 : 1, growing = false, idea = null, asleep = false, t = 0;
    const night = !trip || Trip.over();
    function size() {
      S.W = innerWidth; S.H = innerHeight; S.d = Math.min(2, window.devicePixelRatio || 1); S.m = Math.min(S.W, S.H); S.land = S.W > S.H * 1.05;
      const i = App.insets(), { W, H, m } = S;
      cv.width = bg.width = Math.round(W * S.d); cv.height = bg.height = Math.round(H * S.d);
      S.gy = H * (S.land ? 0.8 : 0.82); S.k = (S.land ? H * 0.5 : Math.min(H * 0.34, W * 0.72)) / 540;
      S.dx = S.land ? W * (App.lang === 'en' ? 0.3 : 0.7) : W * 0.5; S.px = W * (S.land && App.lang === 'en' ? 0.12 : S.land ? 0.88 : 0.82); S.f = m * 0.17;
      title.style.top = i.top + H * (S.land ? 0.055 : 0.06) + 'px'; title.style.fontSize = Math.min(m * 0.085, W * 0.066) + 'px';
      const q = bg.getContext('2d'); q.setTransform(S.d, 0, 0, S.d, 0, 0);
      P.sky(q, W, H, '#2b2a6b', '#5b4a9e', '#c96f96', '#ffb877');
      for (let j = 0; j < 60; j++) { q.fillStyle = `rgba(255,255,255,${0.35 + P.rnd(j + 5) * 0.6})`; q.beginPath(); q.arc(P.rnd(j) * W, P.rnd(j + 200) * H * 0.42, m * (0.0016 + P.rnd(j + 70) * 0.0028), 0, TAU); q.fill(); }
      const mx = W * (App.lang === 'en' ? 0.86 : 0.14), my = i.top + H * 0.17, r = m * 0.075; q.fillStyle = 'rgba(255,244,200,.16)'; q.beginPath(); q.arc(mx, my, r * 1.7, 0, TAU); q.fill(); G.crescent ? null : 0;
      q.save(); q.beginPath(); q.arc(mx, my, r, 0, TAU); q.fillStyle = '#fff3c4'; q.fill(); q.restore();
      q.fillStyle = 'rgba(232,205,140,.55)'; for (const [a, b, e] of [[-0.3, -0.2, 0.2], [0.25, 0.25, 0.26], [0.3, -0.35, 0.13]]) { q.beginPath(); q.arc(mx + a * r, my + b * r, e * r, 0, TAU); q.fill(); }
      P.hill(q, W, H, 0.6, 0.05, '#5a5aa0'); P.hill(q, W, H, 0.68, -0.05, '#3f7a78'); P.hill(q, W, H, 0.75, 0.03, lg(q, 0, H * 0.72, 0, H, '#4f9c5c', '#2f7048'));
      // the flowers of all trips, the new one is drawn alive in front
      const old = T.n - (trip ? 1 : 0), w = m * 0.088, per = Math.floor((W * 0.94) / w / 2) * 2 - 1, rows = 3, n = Math.min(old, per * rows);
      for (let row = rows - 1; row >= 0; row--) for (let j = 0; j < per; j++) { const e = row * per + j; if (e >= n) continue; const s = (j % 2 ? 1 : -1) * Math.ceil(j / 2), x = W / 2 + (s + (row % 2) * 0.5) * w; bloom(q, x, H * 0.955 - row * m * 0.055 - (S.land ? 0 : m * 0.02), m * 0.115, old - n + e); }
      q.fillStyle = 'rgba(20,16,70,.12)'; q.fillRect(0, 0, W, H);
      place();
    }
    const place = () => {
      if (!idea) return;
      const { W, H, m } = S;
      idea.style.left = (S.land ? W * (App.lang === 'en' ? 0.66 : 0.34) : W / 2) + 'px'; idea.style.top = (S.land ? H * 0.46 : H * 0.31) + 'px';
      idea.style.width = (S.land ? W * 0.4 : W * 0.8) + 'px'; idea.style.fontSize = Math.min(m * 0.058, W * 0.052) + 'px';
      idea.firstChild.style.fontSize = Math.min(m * 0.2, H * 0.16) + 'px';
    };
    g.loop((dt) => {
      t += dt;
      if (growing && grown < 1) { grown = Math.min(1, grown + dt / 1.6); if (Math.random() < 0.3) puffs.add({ kind: 'twinkle', x: S.px + rand(-0.5, 0.5) * S.f, y: S.gy - rand(0, 1) * S.f, r: S.m * 0.014, vy: -20, life: 0.8, col: '#fff2a8' }); }
      D.s = S.k; D.x = S.dx; D.y = S.gy - 410 * S.k; D.update(dt); puffs.step(dt);
      if (asleep && Math.random() < dt * 0.7) puffs.add({ kind: 'note', ch: 'z', x: S.dx + S.k * 90, y: D.y - S.k * 70, vx: 14, vy: -26, r: S.m * 0.016, life: 2.4, col: '#fff', al: 0.8 });
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bg, 0, 0); c.setTransform(S.d, 0, 0, S.d, 0, 0);
      if (trip) {
        c.fillStyle = '#7a4a2e'; c.beginPath(); c.ellipse(S.px, S.gy + S.f * 0.04, S.f * 0.42, S.f * 0.13, 0, 0, TAU); c.fill();
        if (!growing) { const k = 0.5 + Math.sin(t * 4) * 0.5; c.strokeStyle = `rgba(255,226,122,${0.5 + k * 0.5})`; c.lineWidth = S.m * 0.008; c.beginPath(); c.ellipse(S.px, S.gy + S.f * 0.04, S.f * (0.5 + k * 0.1), S.f * (0.18 + k * 0.03), 0, 0, TAU); c.stroke(); }
        bloom(c, S.px, S.gy + S.f * 0.03, S.f * 1.3, T.n - 1, grown, t);
      }
      D.draw(c); puffs.draw(c);
    });
    const plant = () => {
      if (growing) return;
      growing = true;
      [60, 64, 67, 72, 76, 79].forEach((n, i) => chime(n, 0.14, i * 0.2));
      D.react('wow'); D.look(S.px, S.gy);
      g.timeout(() => { g.say('ما أجمل زهرتك! ستبقى في حديقتك.'); D.look(null); D.react('happy'); g.quiet(what, 1600, 4000); }, 1700);
    };
    g.on(cv, 'pointerdown', (e) => {
      if (trip && !growing && Math.hypot(e.clientX - S.px, e.clientY - S.gy) < S.m * 0.24) { plant(); return; }
      if (Math.hypot(e.clientX - S.dx, (e.clientY - S.gy + 200 * S.k) * 0.6) < 200 * S.k) { asleep = false; D.mood('laugh', 1.4); D.setPose('wave', 1.4); Sound.pop(); return; }
      chime(pick([67, 72, 76, 79, 84]), 0.1); for (let i = 0; i < 6; i++) puffs.add({ kind: 'twinkle', x: e.clientX, y: e.clientY, vx: rand(-80, 80), vy: rand(-90, 20), r: S.m * 0.014, life: 0.9, col: '#fff2a8' });
    });
    function what() { // something to do without a screen
      const k = (T.idea = ((T.idea || 0) + 1) % IDEAS.length), [e, text] = IDEAS[k]; keep();
      idea = el('div', 'idea', `<i>${e}</i><span></span>`); idea.lastChild.textContent = text; box.append(idea); place();
      D.setPose('show', 2);
      title.textContent = 'والآن نترك الشاشة';
      g.say('والآن نترك الشاشة.');
      g.quiet(() => { g.say(text); g.quiet(last, 1800, 4200); }, 900, 2600);
    }
    function last() {
      title.textContent = 'إلى اللقاء!';
      D.setPose('wave', 4); D.mood('love', 4);
      g.say('إلى اللقاء! أراك غداً.', { tail: Who.after('bye') });
      g.quiet(() => { asleep = true; D.mood('sleep'); D.setPose('rest'); exits(); }, 2600, 8000);
    }
    function exits() {
      btns.innerHTML = '';
      if (!Trip.over()) { const b = el('button', '', '<span>إلى القائمة</span>'); b.addEventListener('click', () => { Sound.tap(); stopBye(); }); btns.append(b); }
      else { const b = el('button', '', App.Parents.ICON + '<span>للأهل: ١٥ دقيقة أخرى</span>'); b.addEventListener('click', () => { Sound.tap(); App.Parents.gate(() => { Trip.more(15); }); }); btns.append(b); }
      const p = el('button', '', (Trip.over() ? '' : App.Parents.ICON) + '<span>صفحة الأهل</span>'); p.addEventListener('click', () => { Sound.tap(); App.Parents.open(); }); btns.append(p);
      btns.hidden = false; App.popIn(btns);
    }
    bye.exits = () => { if (!btns.hidden) exits(); };
    g.onResize(size); size();
    D.setPose('cheer', 1.6);
    if (trip) {
      title.textContent = 'أنهيت رحلة اليوم!';
      Sound.win(); FX.confetti(90);
      g.say('أحسنت! أنهيت رحلة اليوم.', { tail: Who.after('good') });
      g.quiet(() => { if (!growing) { title.textContent = 'ازرع زهرتك!'; g.say('هذه أرض حديقتك. المسها، وستنمو زهرة!'); g.timeout(plant, 9000); } }, 1900, 5200);
    } else {
      title.textContent = 'انتهى وقت اللعب اليوم';
      Sound.ding();
      g.say('انتهى وقت اللعب اليوم. كان يوماً رائعاً!');
      g.quiet(what, 2200, 5000);
    }
    if (bye.short) last();
  }
  function stopBye() {
    if (!bye) return;
    bye.g.destroy(); bye.box.remove(); bye = null; closing = false;
    Voice.stop();
    App.home('trip');
  }

  // ---------- the daily limit ----------
  const L = Object.assign({ min: 60, day: 0, extra: 0 }, store.get('limit', {}));
  const keepL = () => store.set('limit', L);
  const rest = () => (L.min ? (L.min + Trip.extra) * 60 - Play.day().s : Infinity); // seconds
  let said = 0, touched = 0;
  ['pointerdown', 'pointermove', 'pointerup'].forEach((e) => addEventListener(e, () => { touched = performance.now(); }, true));
  function end() { // the time is over: back to the menu (what the child was making is kept) and goodbye
    leave();
    if (App.current) App.home('trip');
    goodbye(false);
  }
  Play.tick = () => {
    const r = rest();
    if (r <= 150 && r > 0 && said !== today()) { // a word before the end, in a quiet moment
      if (Voice.busy()) return;
      said = today(); talk('بعد قليل نقول: إلى اللقاء!');
    }
    // the round is finished first (App.arrived); games without rounds end after two more minutes, never in the middle of a stroke
    if (r < -120 && App.current && !bye && performance.now() - touched > 1500 && !Voice.busy()) end();
  };
  const Trip = (App.Trip = {
    show, hide, plan, state: T, need, IDEAS, bloom,
    layout: () => { if (map) map.size(); },
    get finished() { return finished(); },
    get limit() { return L.min; },
    get extra() { return L.day === today() ? L.extra : 0; },
    over: () => rest() <= 0,
    rest,
    setLimit(n) { L.min = n; keepL(); check(); },
    more(n) { L.extra = Trip.extra + n; L.day = today(); keepL(); check(); },
    get bye() { return bye; },
    goodbye, end,
    // the menu is shown again: a new day has a new trip, and at the end of the time there is the goodbye
    back() { leave(); if (Trip.over() && !bye) goodbye(false); },
  });
  function check() { // the parents gave more time, or another day has begun
    if (!bye) return;
    if (bye.day !== today() || (!bye.trip && !Trip.over())) stopBye(); else bye.exits();
  }
  setInterval(check, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { check(); if (map && T.day !== today() && !App.current) App.home('trip'); } });
})();
