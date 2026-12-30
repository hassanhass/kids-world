/* عالم الصغار — boot: menu, splash, global touch guards */
(function () {
  const { $, el, Sound, Voice, FX } = App;

  FX.init();

  // menu: category tabs, each showing its own grid of game tiles
  const CATS = [ // label, en: the short name under the picture; the voice says the whole one
    { id: 'trip', name: 'رحلة اليوم', label: 'رحلة اليوم', en: 'Trip', emoji: '🗺️', c: '#ff8a1f' }, // no games of its own: src/trip.js
    { id: 'learn', name: 'نتعلّم ونلعب', label: 'تعلّم', en: 'Learn', emoji: '🎓', c: '#3f7ff0' },
    { id: 'clean', name: 'ألعاب التنظيف', label: 'تنظيف', en: 'Clean', emoji: '🧼', c: '#14a3cf' },
    { id: 'cakes', name: 'صنع الكيك', label: 'كيك', en: 'Cakes', emoji: '🍰', c: '#e8557f' },
    { id: 'together', name: 'نلعب معاً', label: 'معاً', en: 'Together', emoji: '🤝', c: '#16a34a' },
    { id: 'stories', name: 'قصص', label: 'قصص', en: 'Stories', emoji: '📚', c: '#c2571a' },
    { id: 'squishy', name: 'سكويشي', label: 'سكويشي', en: 'Squishy', emoji: '🍡', c: '#12b5a5' },
    { id: 'camera', name: 'الكاميرا', label: 'كاميرا', en: 'Camera', emoji: '📷', c: '#ff6a3d' },
    { id: 'girls', name: 'ألعاب بنات', label: 'بنات', en: 'Girls', emoji: '👸', c: '#ef5fb4' },
    { id: 'colors', name: 'ألوان وفن', label: 'ألوان', en: 'Art', emoji: '🎨', c: '#ff4f8b' },
    { id: 'numbers', name: 'أرقام', label: 'أرقام', en: 'Numbers', emoji: '🧮', c: '#f5a300' },
    { id: 'words', name: 'حروف وكلمات', label: 'حروف', en: 'Letters', emoji: '📖', c: '#6f57ff' },
    { id: 'nature', name: 'حيوانات وطبيعة', label: 'حيوانات', en: 'Animals', emoji: '🐾', c: '#2fae45' },
    { id: 'logic', name: 'ذكاء وألغاز', label: 'ألغاز', en: 'Puzzles', emoji: '🧩', c: '#2f86ff' },
    { id: 'music', name: 'موسيقى وحركة', label: 'موسيقى', en: 'Music', emoji: '🎵', c: '#a63fff' },
  ];
  App.CATS = CATS;
  const grid = $('#grid');
  const catsEl = $('#cats');
  let cat = App.store.get('cat', CATS[0].id);
  if (!CATS.some((c) => c.id === cat)) cat = CATS[0].id;
  const gamesIn = (id) => App.games // a game can also be shown in a second section: also: { stories: 5 } (its place there)
    .map((g, i) => ({ g, i, r: (g.cat || 'logic') === id ? g.rank || 99 : (g.also || {})[id] }))
    .filter((o) => o.r)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((o) => o.g);

  // names in the current language
  const gameName = (g) => (App.lang === 'en' ? App.EN.name(g) : g.name);
  const catName = (c) => (App.lang === 'en' ? App.EN.show('*', c.name) : c.name);
  const catLabel = (c) => (App.lang === 'en' ? c.en : c.label);
  App.gameName = (g) => (App.lang === 'en' ? App.EN.name(g) : App.Who.fix(g.name));

  // sections that the parents have switched off (src/parents.js)
  const off = new Set(App.store.get('hide', []));
  App.hidden = (id) => off.has(id);
  App.hide = (id, yes) => {
    if (yes) off.add(id); else off.delete(id);
    App.store.set('hide', [...off]);
    showTabs();
  };
  const showTabs = () => {
    tabs.forEach(({ c, b }) => { b.hidden = off.has(c.id); });
    if (off.has(cat)) { const t = tabs.find((x) => !x.b.hidden); if (t) showCat(t.c.id, false); }
  };
  const tabs = CATS.filter((c) => c.id === 'trip' || gamesIn(c.id).length).map((c) => {
    const b = el('button', 'cat', `<span class="ic">${c.emoji}</span><span class="lb"></span>`);
    b.style.setProperty('--cc', c.c);
    b.addEventListener('click', () => {
      if (cat === c.id) return;
      Sound.tap();
      Voice.say(c.name);
      showCat(c.id);
    });
    catsEl.appendChild(b);
    return { c, b };
  });
  const nameTabs = () => tabs.forEach(({ c, b }) => { b.lastChild.textContent = catLabel(c); b.setAttribute('aria-label', catName(c)); });

  // the picture on a tile: an emoji, or the game's own drawing (g.pic, around 0,0 in a square of 100)
  const pics = new Map();
  function picture(g) {
    if (!g.pic) return g.emoji;
    if (!pics.has(g.id)) {
      const cv = document.createElement('canvas'), c = cv.getContext('2d');
      cv.width = cv.height = 400;
      c.setTransform(4, 0, 0, 4, 200, 200);
      g.pic(c);
      pics.set(g.id, cv);
    }
    return pics.get(g.id);
  }
  App.picture = (g) => { // a copy of it, for the map of the trip
    const p = picture(g);
    if (typeof p === 'string') return p;
    const cv = document.createElement('canvas'); cv.width = p.width; cv.height = p.height; cv.getContext('2d').drawImage(p, 0, 0);
    return cv;
  };

  let opening = false;
  function layoutGrid() {
    if (cat === 'trip') { App.Trip.layout(); return; }
    const n = grid.children.length;
    const W = grid.clientWidth, H = grid.clientHeight;
    if (!n || !W) return;
    const land = W > H;
    const gap = parseFloat(getComputedStyle(grid).rowGap) || 16;
    const max = Math.max(160, Math.min(W, H) * 0.55);
    let cols = land ? Math.min(n, Math.max(3, Math.ceil(n / 2))) : 2;
    if (n === 4) cols = land && W > H * 2.2 ? 4 : 2; // no single tile in a second row
    if (n > 12) { // a big section: the arrangement with the largest, squarest tiles and few empty places
      const size = (c) => { const r = Math.ceil(n / c); return Math.min((W - gap * (c - 1)) / c, ((H - gap * (r - 1)) / r) * 1.2) * (1 - 0.08 * (c * r - n)); };
      for (let c = 2; c <= Math.ceil(n / 2); c++) if (size(c) > size(cols)) cols = c;
    }
    const rows = Math.ceil(n / cols);
    const cw = Math.min((W - gap * (cols - 1)) / cols, max);
    const rh = Math.min((H - gap * (rows - 1)) / rows, max);
    grid.style.gridTemplateColumns = `repeat(${cols},${cw}px)`;
    grid.style.gridTemplateRows = `repeat(${rows},${rh}px)`;
    grid.style.setProperty('--eh', rh * 0.45 + 'px'); // pictures never stick out of a low tile
    // long names shrink to fit their tile instead of being cut
    const lbls = [...grid.querySelectorAll('.lbl')];
    lbls.forEach((l) => { l.style.fontSize = ''; });
    lbls.map((l) => [l, l.clientWidth / l.scrollWidth, parseFloat(getComputedStyle(l).fontSize)])
      .forEach(([l, k, fs]) => { if (k < 1) l.style.fontSize = Math.max(10, fs * k * 0.97) + 'px'; });
  }
  function showCat(id, animate = true) {
    cat = id;
    App.store.set('cat', id);
    tabs.forEach((t) => t.b.classList.toggle('on', t.c.id === id));
    App.Trip.hide();
    grid.innerHTML = '';
    grid.classList.toggle('trip', id === 'trip');
    if (id === 'trip') { grid.removeAttribute('style'); App.Trip.show(grid); return; }
    gamesIn(id).forEach((g, i) => {
      const b = el('button', 'tile');
      b.style.cssText = `--c1:${g.colors[0]};--c2:${g.colors[1]};--c3:${g.colors[2]};--i:${i}`;
      b.setAttribute('aria-label', gameName(g));
      b.innerHTML = `<span class="emo"></span><span class="lbl">${gameName(g)}</span>`;
      b.firstChild.append(picture(g));
      b.addEventListener('click', () => {
        if (opening) return; // two fingers on two games: the first one wins
        opening = true;
        Sound.tap();
        b.classList.add('press');
        setTimeout(() => { opening = false; b.classList.remove('press'); App.open(g); }, 180);
      });
      grid.appendChild(b);
      if (animate) App.popIn(b, i * 45);
    });
    layoutGrid();
  }
  addEventListener('resize', layoutGrid);
  // the sign over the menu: «عالم الصغار», or the name of the child
  const signs = [...document.querySelectorAll('.logo')];
  function sign() {
    const own = App.Who.sign();
    signs.forEach((n) => {
      n.style.fontSize = '';
      n.toggleAttribute('data-raw', !!own);
      n.textContent = own || (App.lang === 'en' ? 'Kids World' : 'عالم الصغار');
      const w = n.scrollWidth, max = n.clientWidth;
      if (max && w > max + 1) n.style.fontSize = (parseFloat(getComputedStyle(n).fontSize) * max) / w + 'px';
    });
  }
  addEventListener('resize', sign);
  App.EN.apply();
  nameTabs();
  showCat(cat, false);
  showTabs();
  sign();
  App.Who.changed = () => { nameTabs(); showCat(cat, false); sign(); };
  const goHome = App.home, openGame = App.open;
  App.home = (id) => { // id: the section to show
    goHome();
    if (id && !App.hidden(id)) showCat(id, false); else layoutGrid();
    if (App.stale && !App.covered()) renew();
    App.Trip.back();
  };
  App.open = (def) => { if (App.Trip.over()) App.Trip.end(); else openGame(def); }; // the time for today is used up (src/trip.js)
  // a newer version is ready on the device: change to it now, as soon as everything the child made is stored
  let renewing = false;
  function renew() {
    if (renewing) return;
    renewing = true;
    App.Keep.settled().then(() => {
      try { sessionStorage.setItem('kw_menu', '1'); } catch (e) {}
      location.reload();
    });
  }
  // does something lie over the menu (the album, the parents' page …)?
  App.covered = () => [...document.querySelectorAll('.over')].some((n) => !n.hidden);

  // Buttons that must not work by accident. One touch on the house used to close the game, and one on the loudspeaker
  // to silence the app for good. The first touch now only asks («لمسة أخرى للعودة»), the second one does it.
  let asking = null; // one question at a time
  function askFirst(btn, question, act) {
    let at = 0, timer = 0;
    const calm = () => { at = 0; clearTimeout(timer); btn.classList.remove('ask'); if (asking === calm) asking = null; };
    btn.addEventListener('click', () => {
      const text = question(), now = performance.now();
      if (at && now - at < 350) return; // still the same touch
      if (at || !text) { calm(); act(); return; }
      if (asking) asking();
      asking = calm;
      at = now;
      Sound.tap();
      Voice.say(text);
      btn.dataset.ask = App.lang === 'en' ? App.EN.show('*', text) : text;
      btn.classList.add('ask');
      timer = setTimeout(calm, 5000);
    });
  }

  // Arabic or English: a pill with both on the splash, and one button in the menu that switches to the other
  const langBtn = $('#langBtn'), langPill = $('#langPill');
  const renderLang = () => {
    langBtn.textContent = App.lang === 'en' ? 'ع' : 'EN';
    langBtn.setAttribute('aria-label', App.lang === 'en' ? 'العربية' : 'English');
    [...langPill.children].forEach((b) => b.classList.toggle('on', b.dataset.l === App.lang));
  };
  function setLang(l) {
    if (l === App.lang) return;
    App.setLang(l);
    nameTabs();
    showCat(cat);
    sign();
    renderLang();
    Voice.say('هيا نلعب بالعربية!');
  }
  renderLang();
  askFirst(langBtn, () => (App.lang === 'en' ? 'لمسة أخرى للعربية' : 'لمسة أخرى للإنجليزية'), () => { Sound.tap(); setLang(App.lang === 'en' ? 'ar' : 'en'); });
  [...langPill.children].forEach((b) => b.addEventListener('click', () => { Sound.unlock(); Sound.tap(); setLang(b.dataset.l); }));

  // splash → menu
  let started = false;
  function start() {
    if (started) return;
    started = true;
    Sound.unlock();
    Sound.win();
    setTimeout(() => App.SFX.preload(), 1500);
    const known = App.Who.start();
    $('#splash').hidden = true;
    $('#home').hidden = false;
    first();
    if (!App.Who.me.asked) { App.Who.ask(welcome); return; }
    FX.confetti(90);
    Promise.race([known, new Promise((r) => setTimeout(r, 700))]).then(welcome);
  }
  // the menu begins with the trip of the day, as long as it is not finished
  function first() {
    if (!App.hidden('trip') && !App.Trip.finished) showCat('trip', false); else layoutGrid();
    sign();
  }
  function welcome() {
    if (App.current || App.covered()) return;
    if (App.Trip.over()) { App.Trip.back(); return; }
    const name = App.Who.after('hello'), t0 = performance.now();
    Voice.say(name.length ? 'أهلاً!' : 'أهلاً يا بطل!', { tail: name });
    const go = () => {
      if (App.current || App.covered()) return;
      if (performance.now() - t0 < 900 || (Voice.busy() && performance.now() - t0 < 4500)) { setTimeout(go, 100); return; }
      Voice.say(cat === 'trip' && !App.Trip.finished ? 'هيا إلى رحلة اليوم! المس صورة، ونبدأ اللعب!' : 'اختر لعبة');
    };
    go();
  }
  $('#playBtn').addEventListener('click', start);
  // back in the menu after changing to a newer version: no first screen again
  try {
    if (sessionStorage.getItem('kw_menu')) {
      sessionStorage.removeItem('kw_menu');
      started = true;
      $('#splash').hidden = true;
      $('#home').hidden = false;
      first();
      document.addEventListener('touchend', () => { App.SFX.preload(); App.Who.start(); if (!App.Who.me.asked) App.Who.ask(welcome); }, { once: true });
    }
  } catch (e) {}

  askFirst($('#homeBtn'), () => 'لمسة أخرى للعودة', () => { Sound.tap(); App.home(); });
  document.querySelectorAll('.pa-btn').forEach((b) => { b.innerHTML = App.Parents.ICON; b.addEventListener('click', () => { Sound.tap(); App.Parents.open(); }); });

  // the sound: off takes two touches, on takes one, and when it is off the first screen says so
  const sb = $('#soundBtn'), soundOn = $('#soundOn');
  const renderSound = () => { sb.textContent = Sound.muted ? '🔇' : '🔊'; soundOn.hidden = !Sound.muted; };
  renderSound();
  function setMuted(m) {
    Sound.setMuted(m);
    if (m) Voice.stop();
    else { Sound.tap(); Voice.say('الصوت يعمل'); }
    renderSound();
  }
  askFirst(sb, () => (Sound.muted ? '' : 'لمسة أخرى لإيقاف الصوت'), () => setMuted(!Sound.muted));
  soundOn.addEventListener('click', () => { Sound.unlock(); setMuted(false); });

  // tapping the sky on the menu makes a little burst
  $('#home').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    Sound.pop();
    FX.burst(e.clientX, e.clientY, { count: 16, speed: 380 });
  });

  // keep the page still: no zoom, no scroll bounce, no long-press menus
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  document.addEventListener('contextmenu', (e) => e.preventDefault());
  document.addEventListener('touchmove', (e) => { if (e.touches.length > 1 || !(e.target.closest && e.target.closest('.scroll'))) e.preventDefault(); }, { passive: false }); // only the parents' page scrolls
  // every tap makes sure the sound engine is alive (rebuilt if iOS left it stopped or silent)
  ['pointerdown', 'touchend', 'click'].forEach((t) => document.addEventListener(t, () => { if (started) Sound.wake(); }, true));
  const away = () => { Voice.stop(); Sound.reset(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) away();
    else { try { speechSynthesis.cancel(); } catch (e) {} }
  });
  addEventListener('pagehide', away);

  // The copy on the device (src/sw.js) opens the app at once and looks for a newer version in the background. When one
  // has arrived it is shown right away on the first screen, in a still moment of the menu, or at the next return from a game.
  App.install = () => {
    const sw = navigator.serviceWorker, mine = document.documentElement.dataset.version;
    if (!sw || !mine) return;
    let reg = null, asked = Date.now(), touched = 0;
    sw.addEventListener('message', (e) => {
      const v = e.data && e.data.version;
      if (!v || v === mine || App.stale) return;
      if (!started) { location.reload(); return; }
      App.stale = true;
      setInterval(() => { if (!App.current && !App.covered() && !document.hidden && !Voice.busy() && performance.now() - touched > 4000) renew(); }, 1000);
    });
    addEventListener('pointerdown', () => { touched = performance.now(); }, true);
    sw.register('sw.js').then((r) => { reg = r; }).catch(() => {});
    // the app often stays open in the background for days instead of being opened again: ask when it comes back, too
    document.addEventListener('visibilitychange', () => {
      if (document.hidden || !reg || Date.now() - asked < 3e5) return;
      asked = Date.now();
      reg.update().catch(() => {});
    });
    try { navigator.storage.persist().catch(() => {}); } catch (e) {} // ask the device not to clear the games when space runs low
  };

  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  if (standalone) $('.parent-tip').hidden = true;
})();
