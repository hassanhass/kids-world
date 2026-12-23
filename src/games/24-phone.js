/* 24 — الهاتف: a toy phone; keys say their number and show that many stars, or dial an animal friend */
(() => {
  const { el, pick, arNum, NUMS, Sound, FX } = App;

  App.style(`
.g-phone .ph-modes{position:absolute;z-index:6;top:var(--top);left:50%;transform:translateX(-50%);display:flex;gap:2vmin;padding:1vmin 1.6vmin;background:rgba(255,255,255,.45);border-radius:999px}
.g-phone .ph-mode{width:clamp(52px,10vmin,86px);aspect-ratio:1;border-radius:50%;background:#fff;display:grid;place-items:center;font-size:clamp(26px,5.2vmin,46px);line-height:1;box-shadow:0 .7vmin 0 rgba(42,34,87,.2);transition:transform .15s,background .2s}
.g-phone .ph-mode.on{background:#ffd23f;box-shadow:0 0 0 .6vmin #fff,0 .7vmin 0 .6vmin rgba(42,34,87,.2);transform:scale(1.08)}
.g-phone .ph-mode:active{transform:scale(.92)}
.g-phone .ph-wrap{position:absolute;top:calc(var(--top) + clamp(68px,13vmin,112px));bottom:var(--bot);left:var(--side);right:var(--side);display:flex;align-items:center;justify-content:center;gap:var(--gap,4vmin)}
.g-phone .ph-body{position:relative;flex:none;width:var(--pw);height:var(--ph);border-radius:calc(var(--pw)*.14);background:linear-gradient(160deg,#ffa6d6,#b67cff 70%,#9a5cff);box-shadow:inset 0 calc(var(--pw)*.02) 0 rgba(255,255,255,.4),inset 0 calc(var(--pw)*-.03) 0 rgba(0,0,0,.12),0 calc(var(--pw)*.035) 0 #7a3fd0,0 2.4vmin 4vmin rgba(42,34,87,.25);padding:calc(var(--pw)*.06) calc(var(--pw)*.07) calc(var(--pw)*.06);display:flex;flex-direction:column;gap:calc(var(--pw)*.035)}
.g-phone .ph-body.wide{width:var(--wbw);flex-direction:row;padding:calc(var(--ph)*.05);gap:calc(var(--ph)*.05);border-radius:calc(var(--ph)*.1)}
.g-phone .ph-body.wide .ph-ear{display:none}
.g-phone .ph-body.wide .ph-screen{flex:1;height:auto}
.g-phone .ph-body.wide .ph-keys{flex:none;width:var(--kw)}
.g-phone .ph-ear{align-self:center;flex:none;display:flex;gap:calc(var(--pw)*.03);align-items:center}
.g-phone .ph-ear i{display:block;width:calc(var(--pw)*.24);height:calc(var(--pw)*.025);border-radius:999px;background:rgba(42,34,87,.35)}
.g-phone .ph-ear b{display:block;width:calc(var(--pw)*.035);height:calc(var(--pw)*.035);border-radius:50%;background:#2a2257}
.g-phone .ph-ear.buzz{animation:phone-buzz .12s linear infinite}
.g-phone .ph-screen{position:relative;flex:none;height:calc(var(--ph)*.31);border-radius:calc(var(--pw)*.06);background:linear-gradient(160deg,#effcff,#c9ecff);box-shadow:inset 0 0 0 calc(var(--pw)*.018) #2a2257,inset 0 calc(var(--pw)*.03) calc(var(--pw)*.05) rgba(42,34,87,.18);overflow:hidden;display:flex;align-items:center;justify-content:center;gap:4%;padding:0 5%;cursor:pointer}
.g-phone .ph-screen.ring{background:linear-gradient(160deg,#fff4c9,#ffd9a0)}
.g-phone .ph-screen.talk{background:linear-gradient(160deg,#e3ffe0,#b5f2b0)}
.g-phone .ph-big{font-weight:800;font-size:calc(var(--pw)*.3);line-height:1;color:#7a3fd0;padding-top:.08em;text-shadow:0 calc(var(--pw)*.012) 0 rgba(42,34,87,.18)}
.g-phone .ph-stars{display:grid;grid-template-columns:repeat(3,calc(var(--pw)*.12));grid-auto-rows:calc(var(--pw)*.12);gap:calc(var(--pw)*.01);direction:rtl;font-size:calc(var(--pw)*.1);line-height:1}
.g-phone .ph-stars span{display:grid;place-items:center}
.g-phone .ph-zero{width:calc(var(--pw)*.3);height:calc(var(--pw)*.3);border-radius:50%;border:calc(var(--pw)*.014) dashed rgba(122,63,208,.45)}
.g-phone .ph-hi{font-size:calc(var(--pw)*.22);line-height:1;animation:phone-bob 1.4s ease-in-out infinite}
.g-phone .ph-av{position:relative;font-size:calc(var(--pw)*.27);line-height:1}
.g-phone .ph-av .tag{position:absolute;right:-12%;bottom:-6%;width:calc(var(--pw)*.13);height:calc(var(--pw)*.13);border-radius:50%;background:#7a3fd0;color:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--pw)*.09);line-height:1;padding-top:.08em;box-shadow:0 0 0 calc(var(--pw)*.01) #fff}
.g-phone .ph-info{display:flex;flex-direction:column;align-items:center;gap:calc(var(--pw)*.02)}
.g-phone .ph-nm{font-weight:800;font-size:calc(var(--pw)*.075);line-height:1.2;color:#2a2257;white-space:nowrap}
.g-phone .ph-dial{min-width:calc(var(--pw)*.22);height:calc(var(--pw)*.15);border-radius:999px;background:#fff;display:grid;place-items:center;font-weight:800;font-size:calc(var(--pw)*.11);line-height:1;padding-top:.08em;color:#b9b2d6;box-shadow:inset 0 calc(var(--pw)*.008) calc(var(--pw)*.02) rgba(42,34,87,.2)}
.g-phone .ph-dial.ok{color:#169c48;box-shadow:0 0 0 calc(var(--pw)*.012) #2fd16b}
.g-phone .ph-dial.bad{color:#ff4d5e}
.g-phone .ph-rings{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.g-phone .ph-rings i{position:absolute;width:calc(var(--pw)*.3);height:calc(var(--pw)*.3);border-radius:50%;border:calc(var(--pw)*.012) solid rgba(255,138,0,.6);animation:phone-ripple 1.2s ease-out infinite}
.g-phone .ph-rings i:nth-child(2){animation-delay:.4s}
.g-phone .ph-rings i:nth-child(3){animation-delay:.8s}
.g-phone .ph-screen.ring .ph-av{opacity:.55;animation:phone-shake .25s linear infinite}
.g-phone .ph-talk{position:relative;font-size:calc(var(--pw)*.3);line-height:1;animation:phone-hello .6s ease-in-out infinite alternate}
.g-phone .ph-say{position:relative;background:#fff;border-radius:calc(var(--pw)*.05);padding:.15em .5em .05em;font-weight:800;font-size:calc(var(--pw)*.08);line-height:1.3;color:#2a2257;box-shadow:0 calc(var(--pw)*.01) 0 rgba(42,34,87,.15);white-space:nowrap}
.g-phone .ph-say::after{content:"";position:absolute;left:calc(var(--pw)*-.045);top:32%;border:calc(var(--pw)*.025) solid transparent;border-right-color:#fff}
.g-phone .ph-keys{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:calc(var(--pw)*.025);direction:ltr}
.g-phone .ph-key{place-self:center;width:var(--ks);height:var(--ks);border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#f3eeff 60%,#ddd2ff);box-shadow:0 calc(var(--ks)*.08) 0 #8f6ad8,0 calc(var(--ks)*.14) calc(var(--ks)*.18) rgba(42,34,87,.25);font-weight:800;font-size:calc(var(--ks)*.52);line-height:1;color:#2a2257;display:grid;place-items:center;padding-top:.1em;transition:transform .08s,box-shadow .08s;touch-action:none}
.g-phone .ph-key.call{background:radial-gradient(circle at 35% 30%,#9dffbf,#2fd16b 55%,#169c48);box-shadow:0 calc(var(--ks)*.08) 0 #0f7a37,0 calc(var(--ks)*.14) calc(var(--ks)*.18) rgba(42,34,87,.25);padding:0}
.g-phone .ph-key.end{background:radial-gradient(circle at 35% 30%,#ffb3bd,#ff4d5e 55%,#c21d3a);box-shadow:0 calc(var(--ks)*.08) 0 #8f1027,0 calc(var(--ks)*.14) calc(var(--ks)*.18) rgba(42,34,87,.25);padding:0}
.g-phone .ph-key svg{width:50%;height:50%;fill:#fff;filter:drop-shadow(0 .3vmin 0 rgba(0,0,0,.2))}
.g-phone .ph-key.end svg{transform:rotate(135deg)}
.g-phone .ph-key.dn{transform:translateY(calc(var(--ks)*.06)) scale(.94);box-shadow:0 calc(var(--ks)*.02) 0 #8f6ad8}
.g-phone .ph-key.call.dn{box-shadow:0 calc(var(--ks)*.02) 0 #0f7a37}
.g-phone .ph-key.end.dn{box-shadow:0 calc(var(--ks)*.02) 0 #8f1027}
.g-phone .ph-key.glow{animation:phone-glow .6s ease-in-out infinite alternate}
.g-phone .ph-book{flex:none;display:grid;grid-template-columns:repeat(3,var(--cs));grid-auto-rows:var(--cs);gap:calc(var(--cs)*.16);direction:rtl}
[dir=ltr] .g-phone .ph-stars,[dir=ltr] .g-phone .ph-book{direction:ltr}
.g-phone .ph-card{position:relative;border-radius:22%;background:#fffaf0;box-shadow:0 calc(var(--cs)*.06) 0 #e4d6bd,0 calc(var(--cs)*.12) calc(var(--cs)*.2) rgba(42,34,87,.15);display:grid;place-items:center;font-size:calc(var(--cs)*.56);line-height:1;transition:transform .2s}
.g-phone .ph-card b{position:absolute;left:-8%;top:-8%;width:38%;height:38%;border-radius:50%;background:#7a3fd0;color:#fff;display:grid;place-items:center;font-size:calc(var(--cs)*.24);font-weight:800;line-height:1;padding-top:.08em;box-shadow:0 0 0 calc(var(--cs)*.03) #fff}
.g-phone .ph-card.on{box-shadow:0 0 0 calc(var(--cs)*.07) #ffd23f,0 calc(var(--cs)*.06) 0 calc(var(--cs)*.07) #e0a800,0 0 calc(var(--cs)*.4) rgba(255,210,63,.7);transform:scale(1.06)}
.g-phone .ph-card:active{transform:scale(.94)}
@keyframes phone-glow{from{box-shadow:0 0 0 0 rgba(255,210,63,.9),0 calc(var(--ks)*.08) 0 rgba(0,0,0,.25)}to{box-shadow:0 0 0 calc(var(--ks)*.14) rgba(255,210,63,.9),0 0 calc(var(--ks)*.5) calc(var(--ks)*.12) rgba(255,210,63,.6)}}
@keyframes phone-ripple{from{transform:scale(.6);opacity:1}to{transform:scale(2.2);opacity:0}}
@keyframes phone-shake{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
@keyframes phone-hello{from{transform:translateY(0) rotate(-6deg) scale(1)}to{transform:translateY(-8%) rotate(6deg) scale(1.08)}}
@keyframes phone-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-12%)}}
@keyframes phone-buzz{0%,100%{transform:translateX(0)}25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}
`);

  const FRIENDS = [
    null,
    { e: '🐱', n: 'القطة', x: 'cat', s: 'مياو' },
    { e: '🐶', n: 'الكلب', x: 'dog', s: 'هاو هاو' },
    { e: '🐮', n: 'البقرة', x: 'cow', s: 'مووو' },
    { e: '🦁', n: 'الأسد', x: 'lion', s: 'غرررر' },
    { e: '🐸', n: 'الضفدع', x: 'frog', s: 'نق نق' },
    { e: '🐑', n: 'الخروف', x: 'sheep', s: 'ماااء' },
    { e: '🦆', n: 'البطة', x: 'duck', s: 'كواك كواك' },
    { e: '🐔', n: 'الدجاجة', x: 'hen', s: 'كاك كاك' },
    { e: '🐵', n: 'القرد', x: 'monkey', s: 'أو أو آ آ' },
  ];
  const DTMF_R = [697, 770, 852, 941], DTMF_C = [1209, 1336, 1477];
  const HANDSET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z"/></svg>';
  const SET = 3;

  App.register({
    id: 'phone',
    name: 'الهاتف',
    emoji: '📞',
    colors: ['#c9a3ff', '#9a5cff', '#6a2fd0'],
    bg: 'radial-gradient(rgba(255,255,255,.55) 2px,transparent 2.5px) 0 0/30px 30px,linear-gradient(160deg,#ffe3f1 0%,#e6dcff 100%)',
    cat: 'numbers',
    start(g) {
      let mode = 'free', state = 'idle', lastDigit = -1, presses = 0, friendN = 1, lastFriend = 0, wrong = 0, calls = 0, made = 0, tok = 0, holdT = null;

      const modes = el('div', 'ph-modes');
      const freeBtn = el('button', 'ph-mode', '🔢');
      const callBtn = el('button', 'ph-mode', '🐶');
      freeBtn.setAttribute('aria-label', 'الأرقام');
      callBtn.setAttribute('aria-label', 'اتصل بصديق');
      modes.append(freeBtn, callBtn);
      const wrap = el('div', 'ph-wrap');
      const body = el('div', 'ph-body', '<div class="ph-ear"><i></i><b></b></div>');
      const ear = body.firstChild;
      const screen = el('div', 'ph-screen');
      screen.setAttribute('role', 'button');
      const keysEl = el('div', 'ph-keys');
      body.append(screen, keysEl);
      const book = el('div', 'ph-book');
      wrap.append(body, book);
      g.root.append(wrap, modes);

      // keypad (always left-to-right like a real phone): 1 2 3 / 4 5 6 / 7 8 9 / end 0 call
      const keys = {};
      const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 'end', 0, 'call'];
      order.forEach((k, i) => {
        const b = el('button', 'ph-key' + (k === 'end' ? ' end' : k === 'call' ? ' call' : ''), typeof k === 'number' ? arNum(k) : HANDSET);
        b.setAttribute('aria-label', typeof k === 'number' ? NUMS[k] : k === 'call' ? 'اتصال' : 'إنهاء');
        b.addEventListener('pointerdown', (e) => {
          e.preventDefault();
          if (!g.alive) return;
          b.classList.add('dn');
          g.timeout(() => b.classList.remove('dn'), 140);
          dtmf(Math.floor(i / 3), i % 3);
          poke();
          if (k === 'call') pressCall();
          else if (k === 'end') pressEnd();
          else pressDigit(k);
        });
        keysEl.append(b);
        keys[k] = b;
      });
      const cards = {};
      for (let n = 1; n <= 9; n++) {
        const c = el('button', 'ph-card', `${FRIENDS[n].e}<b>${arNum(n)}</b>`);
        c.setAttribute('aria-label', FRIENDS[n].n);
        c.addEventListener('pointerdown', (e) => { e.preventDefault(); if (g.alive) tapCard(n); });
        book.append(c);
        cards[n] = c;
      }

      // ---------- layout ----------
      function layout() {
        const W = wrap.clientWidth, H = wrap.clientHeight;
        if (!W || !H) return;
        let ph = Math.min(H, 760), pw = ph * 0.56;
        if (pw > W * 0.96) { pw = W * 0.96; ph = pw / 0.56; }
        const gap = Math.min(W, H) * 0.05;
        // short, wide screens (phone on its side): screen and keypad side by side
        const wide = Math.min((pw * 0.86) / 3, (ph * 0.5) / 4) < 58 && W > H * 1.3;
        body.classList.toggle('wide', wide);
        if (wide) {
          ph = H;
          const kw = ph * 0.7, bw = Math.min(W * 0.96, ph * 1.95), pad = ph * 0.05;
          pw = Math.min((ph - pad * 2) / 0.55, (bw - kw - pad * 3) / 0.86);
          wrap.style.setProperty('--wbw', bw + 'px');
          wrap.style.setProperty('--kw', kw + 'px');
        }
        const room = W - pw - gap;
        const cs = Math.min(room / 3.5, ph / 3.6, 130);
        const showBook = !wide && cs >= 62;
        book.hidden = !showBook;
        wrap.style.setProperty('--gap', gap + 'px');
        wrap.style.setProperty('--pw', pw + 'px');
        wrap.style.setProperty('--ph', ph + 'px');
        wrap.style.setProperty('--cs', cs + 'px');
        const kw = keysEl.clientWidth, kh = keysEl.clientHeight;
        const kg = pw * 0.025;
        const ks = Math.max(36, Math.min((kw - kg * 2) / 3, (kh - kg * 3) / 4) * 0.94);
        wrap.style.setProperty('--ks', ks + 'px');
      }

      // ---------- sounds ----------
      function dtmf(r, c) {
        if (r === 3 && c !== 1) { Sound.tone({ freq: c === 2 ? 1046 : 392, dur: 0.12, vol: 0.12, type: 'triangle' }); return; }
        Sound.tone({ freq: DTMF_R[r], dur: 0.16, vol: 0.07 });
        Sound.tone({ freq: DTMF_C[c], dur: 0.16, vol: 0.07 });
      }
      function ringTone() {
        const burst = (t0) => { for (let i = 0; i < 16; i++) Sound.tone({ freq: i % 2 ? 1250 : 1000, type: 'triangle', dur: 0.05, vol: 0.09, attack: 0.003, delay: t0 + i * 0.05 }); };
        burst(0); burst(1.2);
      }
      const busyTone = () => { Sound.tone({ freq: 480, dur: 0.22, vol: 0.1 }); Sound.tone({ freq: 480, dur: 0.22, vol: 0.1, delay: 0.4 }); };
      const hangTone = () => { Sound.tone({ freq: 660, dur: 0.12, vol: 0.12, type: 'triangle' }); Sound.tone({ freq: 440, dur: 0.16, vol: 0.12, type: 'triangle', delay: 0.15 }); };

      // ---------- screens ----------
      function showIdle() {
        screen.className = 'ph-screen';
        screen.innerHTML = '<span class="ph-hi">👆</span>';
      }
      function showStars(d) {
        screen.className = 'ph-screen';
        screen.innerHTML = '';
        const big = el('b', 'ph-big', arNum(d));
        const box = d ? el('div', 'ph-stars') : el('div', 'ph-zero');
        screen.append(big, box);
        App.popIn(big);
        for (let i = 0; i < d; i++) {
          const s = el('span', '', '⭐');
          box.append(s);
          App.popIn(s, 120 + i * 80);
          Sound.tone({ freq: 1200 + i * 110, dur: 0.08, vol: 0.05, delay: 0.12 + i * 0.08 });
        }
      }
      function showPrompt() {
        const F = FRIENDS[friendN];
        screen.className = 'ph-screen';
        screen.innerHTML = `<span class="ph-av">${F.e}<b class="tag">${arNum(friendN)}</b></span><span class="ph-info"><span class="ph-nm">${F.n}</span><span class="ph-dial">؟</span></span>`;
        App.popIn(screen.firstChild);
      }
      function showRing(F) {
        screen.className = 'ph-screen ring';
        screen.innerHTML = `<span class="ph-rings"><i></i><i></i><i></i></span><span class="ph-av">${F.e}</span>`;
      }
      function showTalk(F) {
        screen.className = 'ph-screen talk';
        screen.innerHTML = `<span class="ph-say">${F.s}! مرحباً!</span><span class="ph-talk">${F.e}</span>`;
        App.popIn(screen.lastChild);
        App.popIn(screen.firstChild, 200);
      }
      const dialEl = () => screen.querySelector('.ph-dial');
      const clearGlow = () => order.forEach((k) => keys[k].classList.remove('glow'));
      const markCard = () => { for (let n = 1; n <= 9; n++) cards[n].classList.toggle('on', mode === 'call' && n === friendN && state !== 'idle'); };

      const askCall = () => g.say(`اتصل ب${FRIENDS[friendN].n}! اضغط ${NUMS[friendN]}`);
      const busyNow = () => state === 'ring' || state === 'talk';

      // ---------- play ----------
      function pressDigit(d) {
        if (busyNow()) return;
        if (mode === 'free') {
          lastDigit = d;
          showStars(d);
          g.say(NUMS[d]);
          presses++;
          if (presses === 8) invite();
          return;
        }
        if (state === 'idle') return;
        const dl = dialEl();
        if (d === friendN) {
          state = 'dialed';
          if (holdT) { g.clear(holdT); holdT = null; }
          clearGlow();
          if (dl) { dl.textContent = arNum(d); dl.className = 'ph-dial ok'; App.popIn(dl); }
          keys.call.classList.add('glow');
          g.say(`${NUMS[d]}! اضغط الزر الأخضر`);
        } else {
          state = 'prompt';
          wrong++;
          keys.call.classList.remove('glow');
          if (dl) { dl.textContent = arNum(d); dl.className = 'ph-dial bad'; App.anim(dl, 'shake', 450); }
          g.say(`هذا ${NUMS[d]}. اضغط ${NUMS[friendN]}`);
          if (wrong >= 2) keys[friendN].classList.add('glow');
          if (holdT) g.clear(holdT);
          holdT = g.timeout(() => { holdT = null; const x = dialEl(); if (x && state === 'prompt') { x.textContent = '؟'; x.className = 'ph-dial'; } }, 1300);
        }
      }

      function pressCall() {
        if (busyNow()) return;
        if (mode === 'call') {
          if (state === 'dialed') startCall(friendN, true);
          else {
            busyTone();
            keys[friendN].classList.add('glow');
            g.say(`اضغط ${NUMS[friendN]} أولاً`);
          }
          return;
        }
        if (lastDigit >= 1) startCall(lastDigit, false);
        else { busyTone(); g.say('اضغط رقماً أولاً'); }
      }

      function pressEnd() {
        if (busyNow()) return;
        hangTone();
        if (mode === 'free') { lastDigit = -1; showIdle(); }
        else if (state !== 'idle') { state = 'prompt'; keys.call.classList.remove('glow'); showPrompt(); }
      }

      function startCall(n, counts) {
        const my = ++tok;
        const F = FRIENDS[n];
        state = 'ring';
        clearGlow();
        showRing(F);
        ear.classList.add('buzz');
        ringTone();
        g.timeout(() => { if (my === tok) answer(F, counts, my); }, 2500);
      }

      function answer(F, counts, my) {
        state = 'talk';
        ear.classList.remove('buzz');
        showTalk(F);
        Sound.tone({ freq: 880, dur: 0.08, vol: 0.15 });
        Sound.good();
        // the friend answers with its real voice, then says hello
        const d = App.SFX.play(F.x);
        g.timeout(() => g.say(d ? 'مرحباً!' : `${F.s}! مرحباً!`), d ? d * 1000 + 100 : 0);
        const c = App.center(screen.getBoundingClientRect());
        FX.burst(c.x, c.y, { emojis: ['💖', '✨', '💕'], count: 8, speed: 380, g: 300 });
        FX.burst(c.x, c.y, { count: 20, speed: 420 });
        g.timeout(() => { if (my === tok) hangUp(F, counts); }, 3000 + d * 1000);
      }

      function hangUp(F, counts) {
        hangTone();
        if (!counts) { state = 'idle'; lastDigit = -1; showIdle(); return; }
        calls++; made++;
        g.progress(calls, SET);
        if (calls >= SET) {
          calls = 0;
          state = 'idle';
          g.celebrate({ emoji: F.e, text: 'مكالمات رائعة!', say: `${g.cheer()} اتصلت بأصدقائك!`, then: () => { g.progress(0, SET); if (mode === 'call') newCall(); } });
        } else {
          state = 'idle';
          g.timeout(() => { if (mode === 'call' && state === 'idle') newCall(); }, 700);
        }
      }

      function newCall(n) {
        const max = made < 6 ? 5 : 9;
        if (!n) {
          const opts = [];
          for (let i = 1; i <= max; i++) if (i !== lastFriend) opts.push(i);
          n = pick(opts);
        }
        friendN = n; lastFriend = n; wrong = 0; state = 'prompt';
        clearGlow();
        showPrompt();
        markCard();
        g.timeout(askCall, 250);
      }

      function tapCard(n) {
        poke();
        App.anim(cards[n], 'shake', 450);
        if (mode === 'call' && !busyNow()) {
          // choose who to call
          Sound.pick();
          newCall(n);
          return;
        }
        Sound.tap();
        g.say(`${FRIENDS[n].n}، رقم ${NUMS[n]}`);
        keys[n].classList.add('glow');
        g.timeout(() => { if (!(mode === 'call' && n === friendN)) keys[n].classList.remove('glow'); }, 1600);
      }

      function setMode(m) {
        tok++;
        mode = m;
        ear.classList.remove('buzz');
        callBtn.classList.remove('pulse');
        freeBtn.classList.toggle('on', m === 'free');
        callBtn.classList.toggle('on', m === 'call');
        clearGlow();
        if (holdT) { g.clear(holdT); holdT = null; }
        Sound.flip();
        if (m === 'free') {
          state = 'idle'; lastDigit = -1;
          showIdle();
          markCard();
          g.progress(0, 0);
          g.say('اضغط على الأرقام!');
        } else {
          calls = 0;
          g.progress(0, SET);
          newCall();
        }
      }

      function invite() {
        if (mode !== 'free') return;
        callBtn.classList.add('pulse');
        g.say('هيا نتصل بصديق! اضغط على الكلب');
      }

      const poke = g.idle(10000, () => {
        if (busyNow()) return;
        if (mode === 'free') { if (presses >= 3) invite(); else g.say('اضغط على الأرقام!'); }
        else { askCall(); keys[state === 'dialed' ? 'call' : friendN].classList.add('glow'); }
      });

      screen.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!g.alive || busyNow()) return;
        poke();
        Sound.tap();
        if (mode === 'call') askCall();
        else if (lastDigit >= 0) g.say(NUMS[lastDigit]);
        else g.say('اضغط على الأرقام!');
      });
      freeBtn.addEventListener('click', () => { if (g.alive && mode !== 'free') setMode('free'); });
      callBtn.addEventListener('click', () => { if (g.alive) { if (mode !== 'call') setMode('call'); else askCall(); } });
      g.onResize(layout);
      layout();
      freeBtn.classList.add('on');
      showIdle();
      g.timeout(() => g.say('هاتف الأرقام! اضغط على الأرقام'), 300);
    },
  });
})();
