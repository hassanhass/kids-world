/* 49 — تذكّر الألوان: four singing animal buttons light up in a growing sequence; repeat it (mistakes just replay it) */
(() => {
  const { el, Sound, FX } = App;

  App.style(`
.g-simon .sm-area{position:absolute;top:calc(var(--top) + clamp(58px,11.5vmin,100px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center}
.g-simon .sm-board{position:relative;z-index:0;flex:none;width:var(--bs);height:var(--bs);display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:calc(var(--bs)*.05);direction:ltr}
.g-simon .sm-board::before{content:"";position:absolute;z-index:-1;inset:calc(var(--bs)*-.045);border-radius:15%;background:linear-gradient(160deg,#4b3d8f,#2e2466);box-shadow:inset 0 calc(var(--bs)*.012) 0 rgba(255,255,255,.18),0 calc(var(--bs)*.025) 0 #1d1645,0 calc(var(--bs)*.05) calc(var(--bs)*.08) rgba(42,34,87,.35)}
.g-simon .sm-btn{position:relative;min-width:0;min-height:0;border-radius:24%;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.5),rgba(255,255,255,0) 52%),linear-gradient(160deg,var(--c),var(--d));box-shadow:0 calc(var(--bs)*.022) 0 var(--e),inset 0 calc(var(--bs)*-.012) 0 rgba(0,0,0,.12);display:grid;place-items:center;filter:saturate(.8) brightness(.9);transition:filter .3s,transform .3s,box-shadow .3s;touch-action:none;cursor:pointer}
.g-simon .sm-btn .a{display:block;font-size:calc(var(--bs)*.23);line-height:1;filter:drop-shadow(0 calc(var(--bs)*.01) 0 rgba(0,0,0,.2))}
.g-simon .sm-btn.lit{filter:brightness(1.12) saturate(1.1);transform:scale(1.05);box-shadow:0 0 0 calc(var(--bs)*.018) #fff,0 0 calc(var(--bs)*.12) calc(var(--bs)*.035) var(--c),0 calc(var(--bs)*.022) 0 var(--e);transition:filter .04s,transform .08s,box-shadow .04s}
.g-simon .sm-btn.lit .a{animation:simon-hop .5s cubic-bezier(.34,1.56,.64,1)}
.g-simon .sm-btn.hint{filter:saturate(.95) brightness(1)}
.g-simon .sm-btn.hint .a{animation:pulse .8s ease-in-out infinite}
.g-simon .sm-board.party .sm-btn{filter:none}
.g-simon .sm-board.party .sm-btn .a{animation:simon-party .5s ease-in-out 3}
.g-simon .sm-mid{position:absolute;z-index:2;left:50%;top:50%;width:calc(var(--bs)*.24);height:calc(var(--bs)*.24);margin:calc(var(--bs)*-.12) 0 0 calc(var(--bs)*-.12);border-radius:50%;background:radial-gradient(circle at 40% 32%,#ffffff,#eee8ff);box-shadow:0 0 0 calc(var(--bs)*.022) #2e2466,0 calc(var(--bs)*.018) calc(var(--bs)*.04) rgba(0,0,0,.3);display:grid;place-items:center;font-size:calc(var(--bs)*.12);line-height:1;pointer-events:none}
.g-simon .sm-mid span{display:block}
.g-simon .sm-mid.bump span{animation:bump .45s cubic-bezier(.34,1.56,.64,1)}
.g-simon .q-bubble .ic{font-size:1em;line-height:1}
@keyframes simon-hop{0%{transform:none}40%{transform:translateY(-16%) scale(1.18) rotate(-8deg)}100%{transform:none}}
@keyframes simon-party{0%,100%{transform:translateY(0) rotate(0)}25%{transform:translateY(-14%) rotate(-12deg) scale(1.1)}75%{transform:translateY(-14%) rotate(12deg) scale(1.1)}}
`);

  // order on the board (ltr): top-left, top-right, bottom-left, bottom-right
  const BTNS = [
    { a: '🐸', n: 'ضفدع', c: '#4fe07a', d: '#22a64a', e: '#157a35', f: 392 },
    { a: '🐥', n: 'كتكوت', c: '#ffe14d', d: '#f2b705', e: '#b88600', f: 523.25 },
    { a: '🐞', n: 'دعسوقة', c: '#ff6170', d: '#e0213a', e: '#a3122a', f: 659.25 },
    { a: '🐳', n: 'حوت', c: '#5aa8ff', d: '#2b6fe0', e: '#1a4ba6', f: 783.99 },
  ];
  const GOALS = { 3: '💡', 5: '🌟', 7: '🏆' };
  const TOP = 7;

  function flash(node, cls, ms) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    const key = '_t_' + cls;
    clearTimeout(node[key]);
    node[key] = setTimeout(() => node.classList.remove(cls), ms);
  }

  App.register({
    id: 'simon',
    name: 'تذكّر الألوان',
    emoji: '💡',
    colors: ['#ff9fd8', '#e85bb5', '#a83384'],
    bg: 'radial-gradient(circle at 50% 45%,#fff6fc 0,#ffd9f0 42%,#cdb8ff 100%)',
    cat: 'music',
    start(g) {
      const L = App.Learn.start(g, { board: true }); // step = the longest row that was repeated
      let seq = [], pos = 0, mode = 'idle', wrong = 0, tok = 0;

      const poke = g.idle(10000, () => {
        if (mode !== 'play') return;
        wrong = Math.max(wrong, 2);
        showSeq('again');
      });

      const q = el('button', 'q-bubble', '<span class="spk">🔊</span><span class="ic">👀</span><span class="t">انظر واسمع</span>');
      const area = el('div', 'sm-area');
      const board = el('div', 'sm-board');
      const mid = el('div', 'sm-mid', '<span>👀</span>');
      area.append(board);
      g.root.append(area, q);
      const qIc = q.querySelector('.ic'), qT = q.querySelector('.t');

      const btns = BTNS.map((b, i) => {
        const n = el('div', 'sm-btn', `<span class="a">${b.a}</span>`);
        n.style.cssText = `--c:${b.c};--d:${b.d};--e:${b.e}`;
        n.setAttribute('aria-label', b.n);
        board.append(n);
        App.popIn(n, 150 + i * 90);
        n.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (g.alive) press(i);
        });
        return n;
      });
      board.append(mid);

      function layout() {
        const W = area.clientWidth, H = area.clientHeight;
        if (!W || !H) return;
        const bs = Math.max(160, Math.min(Math.min(W, H) * 0.9, 640));
        board.style.setProperty('--bs', bs + 'px');
      }
      layout();
      g.onResize(layout);

      function setStatus(icon, text) {
        mid.firstChild.textContent = icon;
        flash(mid, 'bump', 460);
        qIc.textContent = icon;
        qT.textContent = text;
      }

      function light(i, speak) {
        const b = BTNS[i];
        Sound.note(b.f, 0.36);
        Sound.tone({ freq: b.f * 2, type: 'triangle', dur: 0.25, vol: 0.05 });
        flash(btns[i], 'lit', 480);
        const c = App.center(btns[i].getBoundingClientRect());
        FX.burst(c.x, c.y, { colors: [b.c, '#ffffff'], count: 10, speed: 320, g: 300, life: [0.4, 0.8] });
        if (speak) g.say(b.n, { rate: 0.95 });
      }

      function clearHint() { btns.forEach((n) => n.classList.remove('hint')); }
      function hint() { clearHint(); if (seq[pos] != null) btns[seq[pos]].classList.add('hint'); }

      function addStep() {
        let n;
        do { n = Math.floor(Math.random() * 4); } while (seq.length && n === seq[seq.length - 1]);
        seq.push(n);
      }

      function showSeq(kind) {
        const my = ++tok;
        mode = 'demo';
        pos = 0;
        clearHint();
        setStatus('👀', 'انظر واسمع');
        g.say(kind === 'first' ? 'انظر واسمع!' : kind === 'again' ? 'انظر مرة ثانية' : 'انظر!');
        const step = seq.length <= 3 ? 1000 : 880;
        let t = kind === 'first' ? 1500 : 1100;
        seq.forEach((i) => {
          g.timeout(() => { if (my === tok) light(i, true); }, t);
          t += step;
        });
        g.timeout(() => {
          if (my !== tok) return;
          mode = 'play';
          pos = 0;
          setStatus('👆', 'دورك!');
          g.say('دورك!');
          if (wrong >= 2) hint();
          poke();
        }, t + 100);
      }

      function press(i) {
        if (mode === 'demo') { flash(mid, 'bump', 460); return; } // watch first
        if (mode !== 'play') return;
        poke();
        light(i, true);
        if (i === seq[pos]) {
          pos++;
          btns[i].classList.remove('hint');
          if (pos >= seq.length) success();
          else if (wrong >= 2) hint();
        } else {
          wrong++;
          if (wrong >= 3 && seq.length > 1) { seq.pop(); wrong = 0; L.setStep(seq.length); } // too long: one less
          mode = 'oops';
          const my = ++tok;
          clearHint();
          App.anim(btns[i], 'shake', 520);
          g.timeout(() => { if (my === tok) Sound.oops(); }, 280);
          g.timeout(() => { if (my === tok) showSeq('again'); }, 1300);
        }
      }

      function success() {
        mode = 'win';
        const my = ++tok;
        const done = seq.length;
        if (done > L.step) L.setStep(done);
        g.progress(Math.min(done, TOP), TOP);
        g.timeout(() => {
          if (my !== tok) return;
          Sound.good();
          setStatus('🌟', g.cheer());
          flash(board, 'party', 1600);
          const r = board.getBoundingClientRect();
          FX.burst(r.left + r.width / 2, r.top + r.height / 2, { count: 34, speed: 600 });
        }, 380);
        const next = () => {
          if (my !== tok) return;
          if (seq.length >= TOP) { seq = []; addStep(); g.progress(0, TOP); }
          addStep();
          wrong = 0;
          showSeq(seq.length === 1 ? 'first' : 'next');
        };
        if (GOALS[done]) {
          g.timeout(() => {
            if (my !== tok) return;
            g.celebrate({ emoji: GOALS[done], text: g.cheer(), say: `${App.NUMS[done]}! ${g.cheer()}`, then: next });
          }, 1000);
        } else {
          g.timeout(() => { if (my === tok) g.say(g.cheer()); }, 380);
          g.timeout(next, 2000);
        }
      }

      q.addEventListener('click', () => {
        Sound.tap();
        poke();
        if (mode === 'play') showSeq('again');
        else if (mode === 'demo') g.say('انظر واسمع!');
      });

      g.progress(0, TOP);
      for (let i = 0; i < Math.max(1, Math.min(L.step - 1, TOP - 2)); i++) addStep();
      g.timeout(() => showSeq('first'), 400);
    },
  });
})();
