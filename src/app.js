/* عالم الصغار — boot: menu, splash, global touch guards */
(function () {
  const { $, el, Sound, Voice, FX } = App;
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';

  FX.init();
  App.renderStars();

  // menu: category tabs, each showing its own grid of game tiles
  const CATS = [
    { id: 'squishy', name: 'سكويشي', emoji: '🍡', c: '#12b5a5' },
    { id: 'camera', name: 'الكاميرا', emoji: '📷', c: '#ff6a3d' },
    { id: 'colors', name: 'ألوان وفن', emoji: '🎨', c: '#ff4f8b' },
    { id: 'numbers', name: 'أرقام', emoji: '🧮', c: '#f5a300' },
    { id: 'words', name: 'حروف وكلمات', emoji: '📖', c: '#6f57ff' },
    { id: 'nature', name: 'حيوانات وطبيعة', emoji: '🐾', c: '#2fae45' },
    { id: 'logic', name: 'ذكاء وألغاز', emoji: '🧩', c: '#2f86ff' },
    { id: 'music', name: 'موسيقى وحركة', emoji: '🎵', c: '#a63fff' },
  ];
  App.CATS = CATS;
  const grid = $('#grid');
  const catsEl = $('#cats');
  let cat = App.store.get('cat', CATS[0].id);
  if (!CATS.some((c) => c.id === cat)) cat = CATS[0].id;
  const gamesIn = (id) => App.games
    .map((g, i) => ({ g, i }))
    .filter((o) => (o.g.cat || 'logic') === id)
    .sort((a, b) => (a.g.rank || 99) - (b.g.rank || 99) || a.i - b.i)
    .map((o) => o.g);

  const tabs = CATS.filter((c) => gamesIn(c.id).length).map((c) => {
    const b = el('button', 'cat', `<span class="ic">${c.emoji}</span><span class="lb">${c.name}</span>`);
    b.style.setProperty('--cc', c.c);
    b.setAttribute('aria-label', c.name);
    b.addEventListener('click', () => {
      if (cat === c.id) return;
      Sound.tap();
      Voice.say(c.name);
      showCat(c.id);
    });
    catsEl.appendChild(b);
    return { c, b };
  });

  function layoutGrid() {
    const n = grid.children.length;
    const W = grid.clientWidth, H = grid.clientHeight;
    if (!n || !W) return;
    const land = W > H;
    const cols = land ? Math.min(n, Math.max(3, Math.ceil(n / 2))) : 2;
    const rows = Math.ceil(n / cols);
    const gap = parseFloat(getComputedStyle(grid).rowGap) || 16;
    const max = Math.max(160, Math.min(W, H) * 0.55);
    const cw = Math.min((W - gap * (cols - 1)) / cols, max);
    const rh = Math.min((H - gap * (rows - 1)) / rows, max);
    grid.style.gridTemplateColumns = `repeat(${cols},${cw}px)`;
    grid.style.gridTemplateRows = `repeat(${rows},${rh}px)`;
  }
  function showCat(id, animate = true) {
    cat = id;
    App.store.set('cat', id);
    tabs.forEach((t) => t.b.classList.toggle('on', t.c.id === id));
    grid.innerHTML = '';
    gamesIn(id).forEach((g, i) => {
      const b = el('button', 'tile');
      b.style.cssText = `--c1:${g.colors[0]};--c2:${g.colors[1]};--c3:${g.colors[2]};--i:${i}`;
      b.setAttribute('aria-label', g.name);
      b.innerHTML = `<span class="emo">${g.emoji}</span><span class="lbl">${g.name}</span>`;
      b.addEventListener('click', () => {
        Sound.tap();
        b.classList.add('press');
        setTimeout(() => { b.classList.remove('press'); App.open(g); }, 180);
      });
      grid.appendChild(b);
      if (animate) App.popIn(b, i * 45);
    });
    layoutGrid();
  }
  addEventListener('resize', layoutGrid);
  showCat(cat, false);
  const goHome = App.home;
  App.home = () => { goHome(); layoutGrid(); };

  // splash → menu
  let started = false;
  function start() {
    if (started) return;
    started = true;
    Sound.unlock();
    Sound.win();
    setTimeout(() => App.SFX.preload(), 1500);
    Voice.say('أهلاً يا بطل! اختر لعبة');
    $('#splash').hidden = true;
    $('#home').hidden = false;
    layoutGrid();
    FX.confetti(90);
  }
  $('#playBtn').addEventListener('click', start);

  $('#homeBtn').addEventListener('click', () => { Sound.tap(); App.home(); });

  const sb = $('#soundBtn');
  const renderSound = () => { sb.textContent = Sound.muted ? '🔇' : '🔊'; };
  renderSound();
  sb.addEventListener('click', () => {
    Sound.setMuted(!Sound.muted);
    if (Sound.muted) Voice.stop();
    else { Sound.tap(); Voice.say('الصوت يعمل'); }
    renderSound();
  });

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
  document.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  // every tap makes sure the sound engine is alive (rebuilt if iOS left it stopped or silent)
  ['pointerdown', 'touchend', 'click'].forEach((t) => document.addEventListener(t, () => { if (started) Sound.wake(); }, true));
  const away = () => { Voice.stop(); Sound.reset(); };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) away();
    else { try { speechSynthesis.cancel(); } catch (e) {} }
  });
  addEventListener('pagehide', away);

  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  if (standalone) $('.parent-tip').hidden = true;
})();
