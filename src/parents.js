/* عالم الصغار — the parents' page: who plays, the parents' own voice, minutes of play, what was learnt, which sections are
   shown, the pictures, privacy. A small sum stands before it, so that no child gets in: App.Parents.gate(then), App.Parents.open().
   Adults read this page, so its words stand here in both languages (t('عربي', 'English')) and not in src/en.js. */
(function () {
  const { $, el, randi, arNum, Sound, Voice, Keep, Who, Learn, Play, Mic, store } = App;
  const t = (a, e) => (App.lang === 'en' ? e : a);
  const BLUE = '#257de0', DEEP = '#1b64be', SOFT = '#84b9f3', TRACK = '#cce3fd';
  const ICON = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="18" cy="14" r="8.5" fill="#6f57ff"/><path d="M3 42c0-10 6-16 15-16s15 6 15 16z" fill="#6f57ff"/><circle cx="35" cy="24" r="6.5" fill="#ff7fc4" stroke="#fff" stroke-width="2"/><path d="M24 42.5c0-7 4-11.5 11-11.5s11 4.5 11 11.5z" fill="#ff7fc4" stroke="#fff" stroke-width="2"/></svg>';

  App.style(`
.pa-btn svg{width:66%;height:66%;display:block}
.pa-corner{position:absolute;z-index:3;top:calc(env(safe-area-inset-top,0px) + 1.6vmin);right:max(16px,3vmin,env(safe-area-inset-right,0px))}
.home-btns .pa-btn{opacity:.92}
.pa-gate{z-index:82;display:grid;place-items:center;background:rgba(42,34,87,.55);touch-action:none}
.pa-gate .in{width:min(92vw,360px);background:#fff;border-radius:28px;padding:22px 22px 24px;text-align:center;box-shadow:0 18px 50px rgba(42,34,87,.4);max-height:calc(100dvh - 16px);overflow:hidden}
.pa-gate h2{margin:0;font-size:21px;font-weight:800}.pa-gate p{margin:2px 0 10px;font-size:16px;color:#666}
.pa-gate .sum{display:flex;justify-content:center;align-items:center;gap:12px;font-weight:800;font-size:30px;line-height:1.3;margin-bottom:12px}
.pa-gate .sum b{min-width:78px;height:50px;border-radius:14px;background:#efeaff;display:grid;place-items:center;letter-spacing:.06em}
.pa-gate .keys{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}
.pa-gate .keys button{height:52px;border-radius:14px;background:#f4f4f8;font-weight:800;font-size:23px}
.pa-gate .keys button:active{background:#ddd6ff}
@media (max-height:430px){.pa-gate .in{width:min(94vw,560px);padding:12px 18px;display:grid;grid-template-columns:1fr 1.2fr;column-gap:20px;align-items:center}.pa-gate .keys{grid-row:1/4;grid-column:2}.pa-gate .keys button{height:44px}}
#parents{z-index:78;background:#f4f3fa;color:#191919;display:flex;flex-direction:column;font-size:16px;line-height:1.55}
#parents .top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;background:#fff;box-shadow:0 1px 0 #e2e0ee;padding:calc(env(safe-area-inset-top,0px) + 10px) max(18px,env(safe-area-inset-right,0px)) 10px max(18px,env(safe-area-inset-left,0px))}
#parents h2{margin:0;font-size:24px;font-weight:800;line-height:1.3}
#parents .x{width:46px;height:46px;border-radius:50%;background:#efeaff;font-size:20px;font-weight:800;display:grid;place-items:center;flex:none}
#parents .scroll{flex:1;min-height:0;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y;overscroll-behavior:contain;padding:16px max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 28px) max(16px,env(safe-area-inset-left,0px))}
#parents .cols{display:flex;align-items:flex-start;gap:16px;max-width:1120px;margin:0 auto}
#parents .cols>div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:16px}
.pa-card{background:#fff;border-radius:20px;padding:18px 20px 20px;box-shadow:0 1px 3px rgba(42,34,87,.1)}
.pa-card h3{margin:0 0 4px;font-size:19px;font-weight:800;line-height:1.4}
.pa-card p{margin:0 0 12px}
.pa-card p.s,.pa-card .s{color:#666;font-size:14.5px;line-height:1.6}
.pa-card p:last-child{margin-bottom:0}
.pa-b{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 16px;border-radius:13px;background:#efeaff;color:#3b2fa0;font-weight:700;font-size:16px;line-height:1.2;white-space:nowrap;transition:background .15s}
.pa-b:active{background:#ddd6ff}
.pa-b.main{background:#5b45e0;color:#fff}.pa-b.main:active{background:#4733c4}
.pa-b.del{background:#fdeaea;color:#a81f1f}
.pa-b.sure{background:#c62828;color:#fff}
.pa-b svg{width:18px;height:18px;flex:none}
.pa-b.ic{width:44px;padding:0}
.pa-seg{display:flex;gap:6px;padding:4px;border-radius:15px;background:#f0eff6}
.pa-seg button{flex:1;min-height:42px;border-radius:12px;font-weight:700;font-size:16px;white-space:nowrap;padding:0 6px}
.pa-seg button[aria-checked=true]{background:#fff;box-shadow:0 1px 4px rgba(42,34,87,.22);color:#3b2fa0}
.pa-looks{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 14px}
.pa-looks button{border-radius:16px;background:#f3f8ff;aspect-ratio:.78;overflow:hidden;display:grid;place-items:center}
.pa-looks button[aria-checked=true]{box-shadow:0 0 0 3px #5b45e0;background:#eaf4ff}
.pa-looks canvas{width:100%;height:100%;display:block}
.pa-name{display:flex;gap:8px;align-items:center}
.pa-name input{flex:1;min-width:0;height:48px;border:1.5px solid #cfcbe6;border-radius:13px;padding:0 14px;font:inherit;font-weight:700;font-size:18px;color:inherit;background:#fff;-webkit-user-select:text;user-select:text;touch-action:manipulation;outline:none}
.pa-name input:focus{border-color:#5b45e0}
.pa-note{margin-top:8px;font-size:14.5px;color:#666;min-height:1.55em}
.pa-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid #ecebf3}
.pa-row>div{flex:1;min-width:0}.pa-row b{display:block;font-weight:700;line-height:1.4}
.pa-row small{display:block;color:#666;font-size:14px;line-height:1.45}
.pa-lev{display:block;height:8px;border-radius:4px;background:#ffd9d9;overflow:hidden;margin-top:6px}.pa-lev i{display:block;height:100%;width:0;border-radius:4px;background:#d64545;transition:width .08s linear}
.pa-hero{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.pa-hero b{font-size:34px;font-weight:800;line-height:1.25}
.pa-meter{height:8px;border-radius:4px;background:${TRACK};overflow:hidden;margin:6px 0 16px}.pa-meter i{display:block;height:100%;border-radius:4px;background:${BLUE}}
.pa-chart{position:relative;height:150px;margin:26px 0 6px}
.pa-chart .plot{position:absolute;inset:0 0 24px;border-bottom:1px solid #c2c2c2;display:flex}
.pa-chart .d{position:relative;flex:1;height:100%;display:flex;align-items:flex-end;justify-content:center}
.pa-chart .d i{display:block;width:min(24px,60%);background:${BLUE};border-radius:4px 4px 0 0}
.pa-chart .d.sel i{background:${DEEP}}
.pa-chart .d em{position:absolute;left:50%;transform:translateX(-50%);font-style:normal;font-size:13px;font-weight:700;white-space:nowrap;margin-bottom:3px}
.pa-chart .d span{position:absolute;top:100%;left:0;right:0;text-align:center;font-size:13px;line-height:24px;color:#666;white-space:nowrap}
.pa-chart .d.now span{color:#191919;font-weight:700}
.pa-chart .lim{position:absolute;left:0;right:0;border-top:1.5px dashed #666;pointer-events:none}
.pa-chart .lim span{position:absolute;bottom:2px;inset-inline-start:0;font-size:13px;line-height:1.3;color:#666;background:rgba(255,255,255,.86);padding:0 4px;border-radius:4px}
.pa-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 14px}
.pa-chips button{min-height:44px;padding:0 15px;border-radius:13px;background:#f0eff6;font-weight:700;font-size:16px}
.pa-chips button[aria-checked=true]{background:#5b45e0;color:#fff}
.pa-key{display:flex;flex-wrap:wrap;gap:4px 18px;margin:0 0 6px;font-size:14px;color:#666}.pa-key span::before{content:"";display:inline-block;width:12px;height:12px;border-radius:3px;margin-inline-end:6px;vertical-align:-1px;background:var(--k)}
.pa-set{width:100%;display:block;text-align:start;padding:10px 0;border-top:1px solid #ecebf3}
.pa-set .h{display:flex;justify-content:space-between;gap:10px;font-weight:700}.pa-set .h small{color:#666;font-weight:600;font-size:14px;white-space:nowrap}
.pa-set .bar{display:flex;gap:2px;height:8px;margin-top:7px}.pa-set .bar i{display:block;height:100%;min-width:4px}.pa-set .bar i:first-child{border-start-start-radius:4px;border-end-start-radius:4px}.pa-set .bar i:last-child{border-start-end-radius:4px;border-end-end-radius:4px}
.pa-items{padding:2px 0 12px;font-size:15px;line-height:1.7}.pa-items div+div{margin-top:4px}.pa-items b{font-weight:700}
.pa-tip{background:#fff8e2;border-radius:14px;padding:12px 14px;margin:0 0 12px;font-size:15.5px;line-height:1.65}.pa-tip b{font-weight:800}
.pa-sw{width:52px;height:31px;border-radius:16px;background:#c9c6d6;position:relative;flex:none;transition:background .2s}.pa-sw::after{content:"";position:absolute;top:2.5px;inset-inline-start:2.5px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:inset-inline-start .2s}
[aria-checked=true]>.pa-sw{background:#5b45e0}[aria-checked=true]>.pa-sw::after{inset-inline-start:23.5px}
.pa-line{width:100%;display:flex;align-items:center;gap:12px;min-height:50px;border-top:1px solid #ecebf3;text-align:start;font-weight:700}.pa-line .e{font-size:22px;width:30px;text-align:center}.pa-line .n{flex:1}
.pa-pics{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.pa-pics button{aspect-ratio:1;border-radius:12px;overflow:hidden;background:#f0eff6}.pa-pics img{width:100%;height:100%;object-fit:cover;display:block}
.pa-more{margin-top:12px}
.pa-view{position:absolute;inset:0;z-index:5;background:rgba(25,20,50,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 16px)}
.pa-view img{max-width:100%;max-height:calc(100% - 76px);border-radius:12px;background:#fff;object-fit:contain}
.pa-view .row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
`);
  const SVG = {
    play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5z"/></svg>',
    rec: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="8.5" y="2.5" width="7" height="12" rx="3.5" fill="currentColor" stroke="none"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/></svg>',
    stop: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="3"/></svg>',
    del: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/></svg>',
  };
  const btn = (cls, text, fn, icon) => { const b = el('button', 'pa-b ' + cls); if (icon) b.innerHTML = SVG[icon]; if (text) { const s = el('span'); s.textContent = text; b.append(s); } b.addEventListener('click', () => fn(b)); return b; };
  const line = (tag, cls, text) => { const n = el(tag, cls); n.textContent = text; return n; };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- the sum before the page ----------
  function gate(then) {
    Sound.unlock();
    const box = el('section', 'screen over pa-gate'); box.setAttribute('data-raw', '');
    const card = el('div', 'in'), head = el('div'), sum = el('div', 'sum'), keys = el('div', 'keys');
    head.append(line('h2', '', t('للأهل فقط', 'For parents only')), line('p', '', t('اكتبوا ناتج الضرب', 'Type the answer')));
    const ask = el('span'), out = el('b'); sum.dir = 'ltr'; sum.append(ask, out);
    let a = 0, b = 0, typed = '';
    const show = () => { out.textContent = arNum(typed); };
    const next = () => { a = randi(6, 9); b = randi(4, 9); typed = ''; ask.textContent = `${arNum(a)} × ${arNum(b)} =`; show(); };
    const close = () => { box.remove(); removeEventListener('keydown', onKey); };
    function press(k) {
      if (k === 'x') { close(); return; }
      if (k === '<') typed = typed.slice(0, -1); else typed += k;
      show();
      if (typed.length < String(a * b).length) return;
      if (+typed === a * b) { Sound.tap(); close(); then(); return; }
      App.anim(card, 'shake', 500);
      setTimeout(next, 420);
    }
    const onKey = (e) => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('<'); else if (e.key === 'Escape') press('x'); };
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '<', 0, 'x'].forEach((k) => {
      const n = line('button', '', k === '<' ? '⌫' : k === 'x' ? '✕' : arNum(k));
      n.setAttribute('aria-label', k === '<' ? t('حذف', 'Delete') : k === 'x' ? t('إغلاق', 'Close') : String(k));
      n.addEventListener('click', () => press(String(k)));
      keys.append(n);
    });
    keys.dir = 'ltr';
    addEventListener('keydown', onKey);
    card.append(head, sum, keys); box.append(card); next();
    $('#app').append(box);
  }

  // ---------- the page ----------
  let page = null, rec = null;
  function open() { gate(show); }
  function show() {
    if (page) return;
    Voice.stop();
    page = el('section', 'screen over'); page.id = 'parents'; page.setAttribute('data-raw', '');
    $('#app').append(page);
    draw();
    addEventListener('resize', fit);
  }
  function close() {
    if (!page) return;
    if (rec) rec();
    Mic.close();
    page.remove(); page = null;
    removeEventListener('resize', fit);
    try { scrollTo(0, 0); } catch (e) {}
    Who.changed();
    if (Parents.closed) Parents.closed();
  }
  let columns = 0;
  const fit = () => {
    if (!page || rec || (innerWidth >= 820 ? 2 : 1) === columns || document.activeElement?.tagName === 'INPUT') return;
    const v = page.querySelector('.pa-view'); draw(); if (v) page.append(v); // an open picture stays open
  };
  function draw() {
    const old = page.querySelector('.scroll'), at = old ? old.scrollTop : 0;
    page.innerHTML = '';
    const top = el('div', 'top'), x = line('button', 'x', '✕'), body = el('div', 'scroll'), cols = el('div', 'cols');
    x.setAttribute('aria-label', t('إغلاق', 'Close')); x.addEventListener('click', () => { Sound.tap(); close(); });
    top.append(line('h2', '', t('صفحة الأهل', 'For parents')), x);
    columns = innerWidth >= 820 ? 2 : 1;
    const cards = { child: child(), voice: voice(), time: time(), learnt: learnt(), sections: sections(), album: album(), privacy: privacy() };
    const put = (list) => { const d = el('div'); d.append(...list.map((k) => cards[k])); cols.append(d); };
    if (columns === 2) { put(['child', 'voice', 'album', 'privacy']); put(['time', 'learnt', 'sections']); }
    else put(['child', 'time', 'learnt', 'voice', 'sections', 'album', 'privacy']);
    body.append(cols); page.append(top, body);
    body.scrollTop = at;
  }
  function card(title, note) {
    const c = el('div', 'pa-card'); c.append(line('h3', '', title));
    if (note) c.append(line('p', 's', note));
    return c;
  }
  // one of several: a radio group made of buttons
  function choice(cls, list, now, pick) {
    const box = el('div', cls); box.setAttribute('role', 'radiogroup');
    const all = list.map(([v, node]) => {
      const b = el('button'); b.setAttribute('role', 'radio');
      if (typeof node === 'string') b.textContent = node; else b.append(node);
      b.addEventListener('click', () => { Sound.tap(); set(v); pick(v); });
      box.append(b);
      return [v, b];
    });
    const set = (v) => all.forEach(([w, b]) => b.setAttribute('aria-checked', String(w === v)));
    set(now); box.set = set;
    return box;
  }
  function play(buf) {
    if (!buf) return;
    Voice.stop(); Sound.wake();
    const c = Sound.ensure(), s = c.createBufferSource();
    s.buffer = buf; s.connect(Sound.voiceOut()); s.start();
  }

  // ---------- who plays ----------
  function child() {
    const c = card(t('من يلعب؟', 'Who is playing?'));
    let looks = null;
    const dolls = () => {
      const n = choice('pa-looks', [0, 1, 2, 3].map((i) => {
        const cv = document.createElement('canvas'), k = 2; cv.width = 90 * k; cv.height = 115 * k;
        const D = Who.look(Who.me.g || 'm', i); D.s = 0.2 * k; D.x = 45 * k; D.y = 28 * k; D.draw(cv.getContext('2d'));
        return [i, cv];
      }), Who.me.look, (i) => { Who.set({ look: i }); });
      [...n.children].forEach((b, i) => b.setAttribute('aria-label', t('شكل ', 'Look ') + arNum(i + 1)));
      if (looks) looks.replaceWith(n);
      looks = n;
      return n;
    };
    c.append(choice('pa-seg', [['m', t('ولد', 'Boy')], ['f', t('بنت', 'Girl')]], Who.me.g, (g) => { Who.set({ g, asked: true }); dolls(); }), dolls());
    const row = el('div', 'pa-name'), inp = el('input'), note = el('div', 'pa-note');
    inp.type = 'text'; inp.dir = 'auto'; inp.maxLength = 24; inp.placeholder = t('اسم الطفل', 'Child’s name'); inp.value = Who.me.name; inp.autocomplete = 'off'; inp.enterKeyHint = 'done';
    inp.setAttribute('autocorrect', 'off'); inp.setAttribute('spellcheck', 'false'); inp.setAttribute('aria-label', inp.placeholder);
    const listen = btn('ic', '', () => play(Who.nameSound()), 'play'); listen.setAttribute('aria-label', t('استمعوا إلى الاسم', 'Hear the name'));
    const tell = (busy) => {
      const m = Who.me; listen.hidden = !Who.nameSound();
      note.textContent = busy ? t('لحظة…', 'One moment…')
        : !m.name ? t('اختياري. يظهر في القائمة، ويسمعه مع المديح.', 'Optional. It appears in the menu and is heard with the praise.')
        : m.clip === 'yes' ? t('يوجد صوت لهذا الاسم، ويُسمع بعد المديح.', 'There is a voice for this name. It is heard after the praise.')
        : m.clip === 'no' ? t('لا يوجد صوت جاهز لهذا الاسم. سجّلوه بصوتكم في الأسفل.', 'No ready-made voice for this name. Record it in your own voice below.')
        : t('سيُحضر صوت الاسم عند توفر الإنترنت.', 'The voice for the name is fetched once there is internet.');
    };
    let last = Who.me.name;
    const save = async () => { const v = inp.value.trim(); if (v === last) return; last = v; tell(true); await Who.setName(v); if (last === v) tell(); };
    inp.addEventListener('change', save);
    inp.addEventListener('blur', () => { save(); setTimeout(() => { try { scrollTo(0, 0); } catch (e) {} }, 60); });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') inp.blur(); });
    row.append(inp, listen); c.append(row, note);
    tell();
    return c;
  }

  // ---------- the parents' voice ----------
  const MINE = [
    ['my-name', () => t('الاسم', 'The name'), () => t('كما تنادونه في البيت', 'the way you say it at home')],
    ['my-good-0', () => t('مديح', 'Praise') + ' ' + arNum(1), () => t('مثل: أنا فخور بك!', 'like: I’m so proud of you!')],
    ['my-good-1', () => t('مديح', 'Praise') + ' ' + arNum(2), () => t('مثل: ما شاء الله!', 'like: Wonderful, sweetheart!')],
    ['my-good-2', () => t('مديح', 'Praise') + ' ' + arNum(3), () => t(Who.me.g === 'f' ? 'مثل: هذه ابنتي البطلة!' : 'مثل: هذا ابني البطل!', 'like: That’s my champion!')],
    ['my-bye', () => t('وداع', 'Goodbye'), () => t('عند انتهاء وقت اللعب. مثل: يكفي لعباً، تعال أحضنك!', 'when play time is over, like: Time to stop. Come, give me a hug!')],
  ];
  function voice() {
    const c = card(t('صوتكم', 'Your voice'), t('سجّلوا كلمات قصيرة، فيسمعها طفلكم بصوتكم بعد المديح وعند الوداع. تبقى التسجيلات على هذا الجهاز وحده.', 'Record a few short words. Your child hears them in your voice after the praise and at the goodbye. The recordings stay on this device only.'));
    if (!Mic.can) { c.append(line('p', 's', t('هذا الجهاز لا يسمح بالتسجيل هنا.', 'This device does not allow recording here.'))); return c; }
    const list = el('div');
    if (Sound.muted) list.append(line('p', 's', t('الصوت مغلق في البرنامج الآن، فلن تسمعوا شيئاً.', 'The app’s sound is off at the moment, so you will not hear anything.')));
    const rows = MINE.map(([key, name, hint]) => {
      const row = el('div', 'pa-row'), text = el('div'), small = line('small', '', hint()), tools = [];
      text.append(line('b', '', name()), small);
      const R = { key, busy: false };
      const say = (s) => { small.textContent = s; };
      const fresh = async () => {
        const buf = await Who.sound(key);
        tools.splice(0).forEach((n) => n.remove());
        if (buf) {
          const p = btn('ic', '', () => play(buf), 'play'), d = btn('ic del', '', (b) => sure(b, async () => { await Keep.sound.del(key); Who.forget(key); say(hint()); fresh(); }), 'del');
          p.setAttribute('aria-label', t('استمعوا', 'Listen')); d.setAttribute('aria-label', t('حذف', 'Delete'));
          tools.push(p, d);
        }
        const r = btn(buf ? 'ic' : '', buf ? '' : t('سجّلوا', 'Record'), () => record(R), 'rec'); r.setAttribute('aria-label', t('تسجيل', 'Record'));
        tools.push(r); row.append(...tools);
      };
      Object.assign(R, { small, say, hint, fresh, clear: () => tools.splice(0).forEach((n) => n.remove()), row });
      row.append(text); fresh(); list.append(row);
      return R;
    });
    c.append(list);
    const sw = el('button', 'pa-line', '<span class="n"></span><span class="pa-sw"></span>'); // blowing out the candles, the parrot
    sw.firstChild.textContent = t('الميكروفون في الألعاب: نفخ الشموع والببغاء', 'Microphone in the games: blowing out candles, the parrot');
    sw.setAttribute('role', 'switch');
    const paint = () => sw.setAttribute('aria-checked', String(Mic.wanted));
    sw.addEventListener('click', () => { Sound.tap(); Mic.wanted = !Mic.wanted; paint(); });
    paint(); c.append(sw);
    return c;
  }
  // delete: the first touch asks, the second does it
  function sure(b, act) {
    if (b.classList.contains('sure')) { act(); return; }
    b.classList.add('sure');
    setTimeout(() => b.classList.remove('sure'), 3500);
  }
  async function record(R) {
    if (rec) return;
    let ended = false, T = null;
    rec = () => { ended = true; if (T) T.stop(); };
    Voice.stop();
    R.clear();
    const stop = btn('main', t('توقف', 'Stop'), () => rec && rec(), 'stop'), lev = el('span', 'pa-lev', '<i></i>');
    R.say(t('لحظة…', 'One moment…'));
    const ok = await Mic.open();
    let got = null;
    if (ok && !ended) {
      R.row.append(stop);
      await wait(350); // the first moments of a microphone are noise
      R.say(t('تكلموا الآن…', 'Speak now…')); R.small.append(lev);
      let top = 0.02;
      T = Mic.take({ wait: 8, max: 4.5, quiet: 1, level: (x) => { top = Math.max(top, x); lev.firstChild.style.width = Math.min(100, (x / top) * 100) + '%'; } });
      got = await T.done;
    }
    Mic.close();
    rec = null;
    stop.remove();
    if (!page) return;
    if (!ok) R.say(Mic.why === 'no' ? t('لم يُسمح باستخدام الميكروفون. اسمحوا به عندما يسأل الجهاز، أو من إعدادات الجهاز.', 'The microphone was not allowed. Allow it when the device asks, or in the device’s settings.') : t('لم أجد ميكروفوناً يعمل.', 'No working microphone was found.'));
    else if (!got) R.say(t('لم يُسمع شيء. قرّبوا الجهاز، وجرّبوا مرة أخرى.', 'Nothing was heard. Hold the device closer and try again.'));
    else {
      await Keep.sound.set(R.key, Mic.toWav({ data: Mic.louder(got.data, got.rate), rate: got.rate }));
      Who.forget(R.key);
      const buf = await Who.sound(R.key);
      R.say(R.hint());
      await wait(450); // back to the loudspeaker
      play(buf);
    }
    R.fresh();
  }

  // ---------- minutes of play ----------
  const mins = (n) => (App.lang === 'en' ? `${n} min` : n === 1 ? 'دقيقة واحدة' : n === 2 ? 'دقيقتان' : `${arNum(n)} ${n > 2 && n < 11 ? 'دقائق' : 'دقيقة'}`);
  const WEEK = () => (App.lang === 'en' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] : ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت']);
  function time() {
    const Trip = App.Trip, c = card(t('وقت اللعب', 'Play time')), today = Learn.today();
    const week = Array.from({ length: 7 }, (_, i) => { const n = today - 6 + i, d = Play.days[n]; return { n, min: d ? Math.round(d.s / 60) : 0, g: d ? d.g : {} }; });
    const now = week[6].min, limit = Trip ? Trip.limit : 0, extra = Trip ? Trip.extra : 0;
    const hero = el('div', 'pa-hero'); hero.append(line('b', '', mins(now)), line('span', 's', t('اليوم', 'today') + (limit ? t(` من ${arNum(limit + extra)}`, ` of ${limit + extra}`) : '')));
    c.append(hero);
    if (limit) { const m = el('div', 'pa-meter', '<i></i>'); m.firstChild.style.width = Math.min(100, (now / (limit + extra)) * 100) + '%'; c.append(m); }
    // the last seven days
    const top = Math.max(20, limit ? limit * 1.12 : 0, ...week.map((d) => d.min * 1.08)), names = WEEK(), chart = el('div', 'pa-chart'), plot = el('div', 'plot'), most = Math.max(...week.map((d) => d.min));
    chart.setAttribute('role', 'group'); chart.setAttribute('aria-label', t('دقائق اللعب في آخر سبعة أيام', 'Minutes of play in the last seven days'));
    const bars = week.map((d, i) => {
      const b = el('button', 'd' + (i === 6 ? ' now' : ''), '<i></i>'), h = (d.min / top) * 100, name = i === 6 ? t('اليوم', 'today') : names[new Date(d.n * 864e5).getUTCDay()];
      b.firstChild.style.height = h + '%';
      const em = line('em', '', arNum(d.min)); em.style.bottom = h + '%'; em.hidden = !(d.min && (i === 6 || d.min === most));
      const own = !em.hidden;
      b.append(em, line('span', '', name)); b.setAttribute('aria-label', `${name}: ${mins(d.min)}`);
      const on = (y) => { b.classList.toggle('sel', y); em.hidden = !(y || own); };
      b.addEventListener('pointerenter', () => { bars.forEach((x) => x.on(x.b === b)); }); b.addEventListener('pointerleave', () => on(false)); b.addEventListener('focus', () => on(true)); b.addEventListener('blur', () => on(false));
      plot.append(b);
      return { b, on };
    });
    if (limit) { const l = el('div', 'lim'); l.style.bottom = (limit / top) * 100 + '%'; l.append(line('span', '', t('الحد', 'Limit') + ' ' + arNum(limit))); plot.append(l); }
    chart.append(plot); c.append(chart);
    const sums = {}; week.forEach((d) => Object.entries(d.g).forEach(([g, s]) => { sums[g] = (sums[g] || 0) + s; }));
    const fav = Object.entries(sums).filter(([, s]) => s >= 60).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([g, s]) => { const G = App.games.find((x) => x.id === g); return G && `${App.lang === 'en' ? App.EN.name(G) : Who.fix(G.name)} (${mins(Math.round(s / 60))})`; }).filter(Boolean);
    if (fav.length) c.append(line('p', 's', t('أكثر ما لعبه هذا الأسبوع: ', 'Played most this week: ') + fav.join(t('، ', ', '))));
    if (!Trip) return c;
    c.append(line('b', '', t('الحد اليومي', 'Daily limit')));
    c.append(choice('pa-chips', [15, 30, 45, 60].map((n) => [n, mins(n)]).concat([[0, t('بلا حد', 'No limit')]]), limit, (n) => { Trip.setLimit(n); c.replaceWith(time()); }));
    if (limit) {
      const more = btn('', t('١٥ دقيقة إضافية اليوم', '15 more minutes today'), () => { Trip.more(15); c.replaceWith(time()); });
      c.append(more);
      const p = line('p', 's', t('عند انتهاء الوقت لا ينقطع اللعب فجأة: يكمل طفلكم ما بدأه، ثم يودّعه البرنامج. وتنصح منظمة الصحة العالمية بألا يزيد وقت الشاشة جلوساً على ساعة في اليوم لعمر ثلاث وأربع سنوات، والأقل أفضل.', 'Play does not stop suddenly: your child finishes what they began, then the app says goodbye. For ages 3 and 4 the World Health Organization advises no more than one hour of sedentary screen time a day; less is better.')); p.style.marginTop = '12px';
      c.append(p);
    }
    return c;
  }

  // ---------- what was learnt ----------
  // set of the memory → name, the game in whose words the things are written (src/en.js), an idea for the day
  const SETS = [
    ['color', 'الألوان', 'Colours', 'balloons', 'اسألوه في الطريق: أين شيء أحمر؟', 'On the way, ask: where is something red?'],
    ['shape', 'الأشكال', 'Shapes', 'shapes', 'ابحثوا معه عن دوائر ومربعات في المطبخ.', 'Look for circles and squares in the kitchen together.'],
    ['count', 'العد', 'Counting', 'count', 'عدّوا معه درجات السلم بصوت عالٍ.', 'Count the stairs out loud together.'],
    ['num', 'الأعداد المكتوبة', 'Written numbers', 'fishing', 'أروه الأعداد على الأبواب والسيارات.', 'Point out the numbers on doors and cars.'],
    ['letter', 'الحروف', 'Letters', 'letterfind', 'ابحثوا معه عن الحرف نفسه على علبة أو لافتة.', 'Look for the same letter on a box or a sign.'],
    ['first', 'أول حرف في الكلمة', 'First letters', 'firstletter', 'اسألوه: بأي حرف يبدأ اسمك؟', 'Ask: which letter does your name begin with?'],
    ['pic', 'أسماء الأشياء', 'Names of things', 'words', 'سمّوا معه ما على المائدة.', 'Name the things on the table together.'],
    ['body', 'أجزاء الجسم', 'Parts of the body', 'body', 'اسألوه وقت الحمّام: أين ركبتك؟', 'At bath time ask: where is your knee?'],
    ['feel', 'المشاعر', 'Feelings', 'feelings', 'اسألوه مساءً: ما الذي أفرحك اليوم؟', 'In the evening ask: what made you happy today?'],
    ['opp', 'الأضداد', 'Opposites', 'opposites', 'قارنوا معه: هذا كبير، وهذا صغير.', 'Compare together: this one is big, that one is small.'],
    ['food', 'طعام الحيوانات', 'What animals eat', 'feed', 'اسألوه: ماذا يأكل الأرنب؟', 'Ask: what does the rabbit eat?'],
    ['home', 'بيوت الحيوانات', 'Animal homes', 'homes', 'ابحثوا معه عن عش أو بيت نمل.', 'Look for a nest or an ant hill together.'],
    ['kind', 'الفواكه والخضار', 'Fruit and vegetables', 'fruitveg', 'دعوه يرتب الفواكه والخضار بعد السوق.', 'Let your child sort the fruit and vegetables after shopping.'],
    ['weather', 'الطقس والملابس', 'Weather and clothes', 'weather', 'اسألوه قبل الخروج: ماذا نلبس اليوم؟', 'Before going out ask: what shall we wear today?'],
    ['planet', 'الكواكب', 'The planets', 'planets', 'انظروا معه مساءً إلى السماء، وعدّوا النجوم.', 'In the evening look at the sky together and count the stars.'],
  ];
  // everything in the memory, by set: { knows, learns, again }
  function report() {
    return SETS.map(([set, ar, en, game, tipAr, tipEn]) => {
      const nm = (k) => { const it = Learn.items[set + ':' + k], n = String((it && it[6]) || k); return App.lang === 'en' ? App.EN.show(game, n) : n; };
      const all = Object.keys(Learn.items).filter((k) => k.startsWith(set + ':')).map((k) => { const it = Learn.items[k], key = k.slice(set.length + 1); return { key, name: nm(key), box: it[0], asked: it[2], missed: it[3], day: it[4], mix: it[5] && it[0] < 2 ? nm(it[5]) : '' }; }).filter((x) => x.asked);
      return { set, name: t(ar, en), tip: t(tipAr, tipEn), all, knows: all.filter((x) => x.box >= 2), again: all.filter((x) => x.box < 2 && x.missed && x.box === 0), learns: all.filter((x) => x.box === 1 || (!x.box && !x.missed)) };
    }).filter((s) => s.all.length);
  }
  function learnt() {
    const list = report(), c = card(t('ماذا تعلّم؟', 'What was learnt?'));
    if (!list.length) { c.append(line('p', 's', t('هنا يظهر ما يعرفه طفلكم وما يحتاج إلى إعادة، بعد أن يلعب ألعاب التعلّم.', 'After playing the learning games, you see here what your child knows and what needs repeating.'))); return c; }
    // the freshest mix-ups, and something to do about them away from the screen
    const missed = list.flatMap((s) => s.again.map((x) => ({ ...x, s }))).sort((a, b) => b.day - a.day || b.missed - a.missed);
    if (missed.length) {
      const tip = el('div', 'pa-tip'), few = missed.slice(0, 4);
      tip.append(line('b', '', t('يحتاج إلى إعادة: ', 'Needs repeating: ')), document.createTextNode(few.map((x) => x.name + (x.mix ? t(` (يخلطه مع ${x.mix})`, ` (mixed up with ${x.mix})`) : '')).join(t('، ', ', ')) + '. '), el('br'), line('b', '', t('بعيداً عن الشاشة: ', 'Away from the screen: ')), document.createTextNode(few[0].s.tip));
      c.append(tip);
    }
    const key = el('div', 'pa-key'); key.innerHTML = '<span></span><span></span>';
    [[DEEP, t('يعرفه', 'knows')], [SOFT, t('يتعلّمه', 'learning')]].forEach(([k, n], i) => { key.children[i].style.setProperty('--k', k); key.children[i].textContent = n; });
    c.append(key);
    const most = Math.max(...list.map((s) => s.all.length));
    list.sort((a, b) => b.all.length - a.all.length).forEach((s) => {
      const b = el('button', 'pa-set'), h = el('div', 'h'), bar = el('div', 'bar'), k = s.knows.length, l = s.all.length - k;
      h.append(line('span', '', s.name), line('small', '', t(`يعرف ${arNum(k)} من ${arNum(s.all.length)}`, `knows ${k} of ${s.all.length}`)));
      [[DEEP, k], [SOFT, l]].forEach(([col, n]) => { if (n) { const i = el('i'); i.style.cssText = `width:${(n / most) * 100}%;background:${col}`; bar.append(i); } });
      b.append(h, bar); b.setAttribute('aria-expanded', 'false');
      const items = el('div', 'pa-items'); items.hidden = true;
      [[t('يعرف: ', 'Knows: '), s.knows], [t('يتعلّم: ', 'Learning: '), s.learns], [t('للإعادة: ', 'To repeat: '), s.again]].forEach(([n, xs]) => { if (xs.length) { const d = el('div'); d.append(line('b', '', n), document.createTextNode(xs.map((x) => x.name + (x.mix ? ` (↔ ${x.mix})` : '')).join(t('، ', ', ')))); items.append(d); } });
      b.addEventListener('click', () => { items.hidden = !items.hidden; b.setAttribute('aria-expanded', String(!items.hidden)); });
      c.append(b, items);
    });
    c.append(line('p', 's', t('«يعرفه» يعني أنه أصاب من أول مرة في يومين مختلفين على الأقل. ما أخطأ فيه يعود إليه في اليوم التالي.', '“Knows” means right at the first try on at least two different days. Whatever was missed comes back the next day.')));
    return c;
  }

  // ---------- the sections of the menu ----------
  function sections() {
    const c = card(t('أقسام القائمة', 'Sections of the menu'), t('أطفئوا القسم الذي لا تريدونه، فيختفي من القائمة.', 'Switch off a section and it disappears from the menu.'));
    const list = (App.CATS || []).filter((x) => x.id === 'trip' || App.games.some((g) => (g.cat || 'logic') === x.id));
    list.forEach((x) => {
      const b = el('button', 'pa-line', '<span class="e"></span><span class="n"></span><span class="pa-sw"></span>');
      b.children[0].textContent = x.emoji; b.children[1].textContent = App.lang === 'en' ? App.EN.show('*', x.name) : x.name;
      b.setAttribute('role', 'switch');
      const paint = () => b.setAttribute('aria-checked', String(!App.hidden(x.id)));
      b.addEventListener('click', () => {
        const off = !App.hidden(x.id);
        if (off && list.filter((y) => !App.hidden(y.id)).length < 2) { App.anim(b, 'shake', 500); return; } // one section has to stay
        Sound.tap(); App.hide(x.id, off); paint();
      });
      paint(); c.append(b);
    });
    return c;
  }

  // ---------- the pictures ----------
  let shown = 12;
  function album() {
    const c = card(t('الرسومات والصور', 'Drawings and pictures')), grid = el('div', 'pa-pics');
    Keep.load().then((list) => {
      if (!list.length) { c.append(line('p', 's', t('هنا تظهر رسوماته وصوره لتشاركوها أو تحذفوها.', 'The drawings and pictures appear here, to share or to delete.'))); return; }
      c.append(line('p', 's', t('المسوا صورة لتشاركوها أو تحفظوها أو تحذفوها.', 'Touch a picture to share, save or delete it.')), grid);
      list.slice(0, shown).forEach((w) => {
        const b = el('button'), im = new Image(); im.alt = ''; b.append(im); b.setAttribute('aria-label', t('صورة', 'Picture'));
        Keep.thumb(w.id).then((s) => { if (s) im.src = s; });
        b.addEventListener('click', () => view(w, c)); grid.append(b);
      });
      if (list.length > shown) c.append(btn('pa-more', t('المزيد', 'More'), () => { shown += 24; c.replaceWith(album()); }));
    });
    return c;
  }
  async function view(w, c) {
    const v = el('div', 'pa-view'), im = new Image(), row = el('div', 'row'), blob = await Keep.pic(w.id), url = blob && URL.createObjectURL(blob);
    im.alt = ''; im.src = url || (await Keep.thumb(w.id));
    const gone = () => { v.remove(); if (url) setTimeout(() => URL.revokeObjectURL(url), 2000); };
    const file = blob && new File([blob], `kids-world-${w.id}.jpg`, { type: 'image/jpeg' });
    if (file) {
      const can = navigator.canShare && navigator.canShare({ files: [file] });
      row.append(btn('main', can ? t('مشاركة أو حفظ', 'Share or save') : t('حفظ', 'Save'), () => {
        if (can) navigator.share({ files: [file] }).catch(() => {});
        else { const a = el('a'); a.href = url; a.download = file.name; a.click(); }
      }));
    }
    row.append(btn('del', t('حذف', 'Delete'), (b) => {
      if (!b.classList.contains('sure')) { b.lastChild.textContent = t('اضغطوا مرة أخرى للحذف', 'Touch again to delete'); sure(b); setTimeout(() => { b.lastChild.textContent = t('حذف', 'Delete'); }, 3500); return; }
      Keep.remove(w.id).then(() => { gone(); if (c.isConnected) c.replaceWith(album()); else if (page) draw(); });
    }), btn('', t('إغلاق', 'Close'), gone));
    v.append(im, row); page.append(v);
  }

  // ---------- privacy, and starting again ----------
  function privacy() {
    const c = card(t('الخصوصية', 'Privacy'));
    c.append(line('p', '', t('كل شيء يبقى على هذا الجهاز: الاسم والرسومات والصور والتسجيلات وما تعلّمه طفلكم. لا يُرسل منه شيء إلى أي مكان. وإذا كان للاسم صوت جاهز، يُنزَّل مقطعه مرة واحدة من موقع التطبيق نفسه.', 'Everything stays on this device: the name, drawings, pictures, recordings and what your child has learnt. None of it is sent anywhere. If there is a ready voice for the name, its sound is downloaded once from the app’s own site.')),
      line('p', '', t('تعمل الكاميرا والميكروفون فقط داخل اللعبة التي تحتاجهما وبعد سماحكم، ولا يُحفظ منهما إلا الصورة التي يلتقطها طفلكم لألبومه وما تسجّلونه هنا.', 'The camera and the microphone work only inside a game that needs them and after you allow it. Nothing from them is kept except a picture your child takes for the album and what you record here.')),
      line('p', 's', t('إذا حذفتم التطبيق من الشاشة الرئيسية أو بيانات الموقع، حُذف كل ذلك معه.', 'If you delete the app from the home screen or clear the website data, all of this is deleted too.')));
    const again = t('ابدؤوا ذاكرة التعلّم من جديد', 'Start the learning memory again');
    c.append(btn('del', again, (b) => {
      if (!b.classList.contains('sure')) { b.lastChild.textContent = t('اضغطوا مرة أخرى للتأكيد', 'Touch again to confirm'); sure(b); setTimeout(() => { b.lastChild.textContent = again; }, 3500); return; }
      for (const o of [Learn.items, Learn.games]) for (const k of Object.keys(o)) delete o[k];
      store.set('learn', Learn.items); store.set('levels', Learn.games);
      draw();
    }));
    const v = document.documentElement.dataset.version;
    if (v) { const p = line('p', 's', t('الإصدار ', 'Version ') + v); p.style.marginTop = '12px'; c.append(p); }
    return c;
  }

  const Parents = (App.Parents = { gate, open, close, show, report, ICON, closed: null, get isOpen() { return !!page; } });
})();
