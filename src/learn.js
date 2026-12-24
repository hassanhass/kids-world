/* عالم الصغار — what the child knows, kept on this device.
   Every letter, number, colour, animal … has a box from 0 (missed or new) to 5 (known for long) and a day on which it comes again:
   what was missed comes back after two other questions, and again tomorrow. Every game remembers how difficult it had become.
   The learning games use App.Learn.start(g, …); App.Play counts the minutes. */
(function () {
  const { el, Sound, store } = App;
  const GAP = [0, 1, 2, 4, 8, 16]; // days until a thing comes again, by box
  const today = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };

  // items: «set:key» → [box, day it is due, times asked, times missed at first, day it last moved, key of the last mix-up, name]
  const items = store.get('learn', {}), games = store.get('levels', {});
  let timer = 0;
  const flush = () => { if (!timer) return; clearTimeout(timer); timer = 0; store.set('learn', items); store.set('levels', games); };
  const keep = () => { if (!timer) timer = setTimeout(flush, 1500); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  addEventListener('pagehide', flush);

  const item = (k, name) => items[k] || (items[k] = [0, today(), 0, 0, 0, '', name]);
  function right(k, name) { // found at the first try
    const t = today(), it = item(k, name);
    it[2]++;
    if (it[4] !== t) { it[0] = Math.min(5, it[0] + 1); it[4] = t; } // one step a day: knowing takes nights
    it[1] = t + GAP[it[0]];
    keep();
  }
  function wrong(k, name, mix) {
    const t = today(), it = item(k, name);
    it[2]++; it[3]++; it[0] = Math.max(0, it[0] - 2); it[1] = t; it[4] = t; // it can only go up again tomorrow
    if (mix) it[5] = mix;
    keep();
  }

  function seen(k, name) { item(k, name)[2]++; keep(); } // found, but only after the hint: neither known nor missed

  const SLOW = ['على مهلك!', 'اسمع جيداً!', 'انظر جيداً!'];
  let slowNo = 0;
  // set: what the memory calls these things («color», «letter» …; none = only the difficulty is remembered);
  // key(x), name(x): the short key and the readable name of a thing; board: the game counts whole boards, not single questions
  function start(g, { set = null, key = (x) => x, name = key, board = false } = {}) {
    const id = g.def.id, saved = games[id] || [0, 0], away = today() - saved[1];
    let step = Math.max(0, saved[0] - (away > 0 ? 1 : 0) - (away > 7 ? 2 : 0)); // begin a little below where the child stopped
    let now = null, last = null, before = null, t0 = 0, row = 0, wild = 0, fresh = 3, shade = null, asked = 0;
    const tries = new Map(); // wrong answers for each thing since it was asked
    const again = []; // missed a moment ago: [key, questions to wait]
    const full = (x) => set + ':' + key(x), of = (x) => (x == null ? '' : key(x));
    const setStep = (n) => { step = Math.max(0, Math.min(60, n)); games[id] = [step, today()]; keep(); };
    // for a moment no finger reaches the game: the question can be heard, and hammering on the screen leads nowhere
    function still(ms) {
      if (!shade) { shade = el('div'); shade.style.cssText = 'position:absolute;inset:0;z-index:25;touch-action:none'; shade.addEventListener('pointerdown', (e) => e.stopPropagation()); }
      const until = performance.now() + ms;
      if (shade.isConnected && shade.until > until) return;
      shade.until = until;
      if (!shade.isConnected) g.root.append(shade);
      g.timeout(() => { if (shade.until <= until) shade.remove(); }, ms);
    }
    const L = {
      get step() { return step; },
      get tries() { return tries.get(of(now)) || 0; },
      // the next thing to ask from a list
      next(list) {
        const t = today(), ks = list.map(key), can = (k) => ks.length < 3 || (k !== last && k !== of(now) && (ks.length < 6 || k !== before));
        again.forEach((a) => a[1]--);
        const back = again.findIndex((a) => a[1] <= 0 && ks.includes(a[0]) && a[0] !== of(now));
        let i = -1;
        if (back >= 0) i = ks.indexOf(again.splice(back, 1)[0][0]);
        else {
          // first something easy, then whatever was missed the last time, then the rest of what is due; new things only a few at a time
          const w = list.map((x, j) => {
            if (!can(ks[j])) return 0;
            const it = set && items[full(x)];
            if (!it) return fresh > 0 || !set ? 2.5 : 0.15;
            if (it[1] > t || it[4] === t) return it[0] > 2 ? 0.4 : 1;
            return it[0] ? 4 : asked ? 400 : 1;
          });
          let r = Math.random() * w.reduce((a, b) => a + b, 0);
          i = Math.max(0, w.findIndex((x) => x > 0 && (r -= x) < 0));
        }
        if (set && !items[full(list[i])]) fresh--;
        asked++;
        L.ask(list[i]);
        return list[i];
      },
      // n things for a whole board, the ones that are due or were missed before the others
      some(list, n) {
        const t = today(), left = list.map((x) => { const it = set && items[full(x)]; return [x, Math.random() * (!it ? 2 : it[1] <= t && it[4] !== t ? 3.4 : 1.2)]; });
        return App.shuffle(left.sort((a, b) => b[1] - a[1]).slice(0, n).map((a) => a[0]));
      },
      // n other things to choose from besides the asked one: now and then the one it was mixed up with
      others(list, n) {
        const k = of(now), mix = set && now != null && (items[full(now)] || [])[5], rest = App.shuffle(list.filter((x) => key(x) !== k)), i = mix ? rest.findIndex((x) => key(x) === mix) : -1;
        if (i > 0 && step > 1 && Math.random() < 0.5) rest.unshift(rest.splice(i, 1)[0]);
        return rest.slice(0, n);
      },
      // a question begins (next() does this; games that choose the thing themselves call it)
      ask(x = null) {
        before = last; last = of(now); now = x; tries.clear(); t0 = performance.now(); L.shown = false;
        if (wild < 4) { still(550); return; }
        wild = 0; still(3300); // one answer after the other without listening: a quiet moment, and the question once more
        g.timeout(() => g.say(SLOW[slowNo++ % SLOW.length]), 1700);
        g.timeout(() => { if (L.repeat) L.repeat(); }, 2850);
      },
      // the right answer → does it earn a dot on the way to the reward? Only at the first try, and not when the finger was quicker than the question.
      good(x = now) {
        const n = tries.get(of(x)) || 0, quick = !board && performance.now() - t0 < 900, hinted = L.shown;
        L.shown = false;
        if (quick) wild++; else {
          wild = 0;
          if (set && x != null) {
            if (!n && !hinted) { right(full(x), name(x)); fresh++; } else { if (!n) seen(full(x), name(x)); if (!again.some((a) => a[0] === key(x))) again.push([key(x), 3]); }
          }
          if (!n) { row = 0; if (!board && !hinted) setStep(step + 1); }
        }
        tries.delete(of(x)); t0 = performance.now();
        return !n && !quick;
      },
      // a wrong answer: `other` was taken for x
      bad(other = null, x = now) {
        const n = (tries.get(of(x)) || 0) + 1, t = performance.now(), quick = t - t0 < 1500;
        tries.set(of(x), n); row++; t0 = t;
        if (n === 1 && set && x != null) wrong(full(x), name(x), other == null ? '' : key(other));
        if (row >= 3 && !board) { row = 0; setStep(step - 2); }
        wild = quick ? wild + 1 : 0;
        still(wild >= 3 ? 2600 : 900);
        return n;
      },
      // a whole board is finished with this many slips → was it done with care, so that it earns a sticker?
      board(slips, few = 1, many = 4) { if (slips <= few) setStep(step + 1); else if (slips >= many) setStep(step - 1); return slips < many; },
      still,
      repeat: null, // says the question again
      shown: false, // the child waited so long that the answer began to glow (g.idle sets it)
      setStep,
    };
    return (g.learn = L);
  }

  // ---------- minutes of play: day → { s: seconds, g: { game: seconds }, trip } ----------
  const days = store.get('days', {});
  let touched = Date.now(), sinceKept = 0;
  addEventListener('pointerdown', () => { touched = Date.now(); }, true);
  const day = (n = today()) => days[n] || (days[n] = { s: 0, g: {} });
  const keepDays = () => { const old = Object.keys(days).map(Number).sort((a, b) => a - b); while (old.length > 60) delete days[old.shift()]; store.set('days', days); };
  setInterval(() => { // somebody is playing: a game is open, and the screen was touched or it is a camera game
    if (document.hidden || !App.current || App.current.held) return;
    if (Date.now() - touched > (App.current.def.cat === 'camera' ? 6e5 : 12e4)) return;
    const d = day(), id = App.current.def.id;
    d.s += 5; d.g[id] = (d.g[id] || 0) + 5;
    if (++sinceKept >= 4) { sinceKept = 0; keepDays(); }
    if (App.Play.tick) App.Play.tick(d.s);
  }, 5000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keepDays(); });
  addEventListener('pagehide', keepDays);

  App.Learn = { start, items, games, today, right, wrong, flush };
  App.Play = { days, day, keep: keepDays, tick: null };
})();
