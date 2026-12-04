/* عالم الصغار — boot: menu, splash, global touch guards */
(function () {
  const { $, el, Sound, Voice, FX } = App;
  document.documentElement.lang = 'ar';
  document.documentElement.dir = 'rtl';

  FX.init();
  App.renderStars();

  // menu tiles
  const grid = $('#grid');
  App.games.forEach((g, i) => {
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
  });

  // splash → menu
  let started = false;
  function start() {
    if (started) return;
    started = true;
    Sound.unlock();
    Sound.win();
    Voice.say('أهلاً يا بطل! هيا نلعب ونتعلم');
    $('#splash').hidden = true;
    $('#home').hidden = false;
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
  ['pointerdown', 'touchend', 'click'].forEach((t) => document.addEventListener(t, () => { if (started) Sound.ensure(); }, true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) { Voice.stop(); Sound.suspend(); } });

  const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  if (standalone) $('.parent-tip').hidden = true;
})();
