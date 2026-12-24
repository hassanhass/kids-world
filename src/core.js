'use strict';
/* عالم الصغار — core: utilities, sound, voice, effects, game lifecycle */
(function () {
  const App = (window.App = {});

  // ---------- utilities ----------
  const $ = (s, r = document) => r.querySelector(s);
  const rand = (a, b) => a + Math.random() * (b - a);
  const randi = (a, b) => Math.floor(rand(a, b + 1));
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const shuffle = (arr) => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const DIG = '٠١٢٣٤٥٦٧٨٩';
  // digits for the screen: ١ ٢ ٣ in Arabic, 1 2 3 in English
  const arNum = (n) => (App.lang === 'en' ? String(n) : String(n).replace(/\d/g, (d) => DIG[+d]));
  const NUMS = ['صفر', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة'];
  const center = (r) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const PALETTE = ['#ff4d6d', '#ffd23f', '#3ddc84', '#4dabff', '#b06bff', '#ff8fd1', '#ff9f43', '#ffffff'];
  Object.assign(App, { $, rand, randi, pick, shuffle, el, arNum, NUMS, center, dist, PALETTE });

  App.style = (css) => {
    const s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  };

  // ---------- storage (always optional) ----------
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem('kw_' + k);
        return v == null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('kw_' + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  App.store = store;

  // ---------- language: Arabic (default) or English ----------
  // The games are written in Arabic; src/en.js turns what they say and show into English.
  App.lang = store.get('lang', 'ar') === 'en' ? 'en' : 'ar';
  App.setLang = (l) => {
    App.lang = l === 'en' ? 'en' : 'ar';
    store.set('lang', App.lang);
    Voice.stop();
    Voice.use();
    if (App.EN) App.EN.apply();
  };

  // ---------- sound (synthesised, no files) ----------
  const Sound = (() => {
    let ctx = null, master = null, noiseBuf = null, voiceGain = null;
    let until = 0; // when the last of our own sounds ends: the microphone (src/mic.js) must not listen to them
    const heard = (sec) => { until = Math.max(until, performance.now() + sec * 1000); };
    let muted = store.get('muted', false);
    function ensure() {
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = new AC(); }
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14; comp.knee.value = 12; comp.ratio.value = 6;
        comp.attack.value = 0.003; comp.release.value = 0.2;
        master = ctx.createGain();
        master.gain.value = muted ? 0 : 0.85;
        master.connect(comp);
        comp.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
      return ctx;
    }
    // iOS can leave a context "interrupted" — or "running" but silent — after the app was in the
    // background, or after a call, Siri or the device voice. The cure that always works is a brand-new
    // context created inside a tap: drop the context when the app is hidden (reset), and on every tap
    // rebuild it unless it is running (wake).
    function reset() {
      const old = ctx;
      ctx = null; master = null; voiceGain = null; noiseBuf = null;
      if (old) { try { old.close().catch(() => {}); } catch (e) {} }
    }
    function wake() {
      if (ctx && ctx.state === 'running') return;
      if (ctx) reset();
      unlock();
    }
    function unlock() {
      try { if (navigator.audioSession && !(App.Mic && App.Mic.on)) navigator.audioSession.type = 'playback'; } catch (e) {} // «playback» would end listening
      const c = ensure();
      if (!c) return;
      const s = c.createBufferSource();
      s.buffer = c.createBuffer(1, 1, 22050);
      s.connect(c.destination);
      s.start(0);
    }
    function tone(o) {
      const c = ensure();
      if (!c || muted) return;
      const { freq = 440, type = 'sine', dur = 0.3, vol = 0.3, attack = 0.005, slide = null, delay = 0 } = o;
      heard(delay + dur);
      const t = c.currentTime + delay + 0.005;
      const osc = c.createOscillator(), g = c.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t);
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(g); g.connect(master);
      osc.start(t); osc.stop(t + dur + 0.03);
    }
    function noise(o) {
      const c = ensure();
      if (!c || muted) return;
      const { dur = 0.2, vol = 0.2, freq = 1000, q = 1, type = 'bandpass', delay = 0, sweep = null, attack = 0 } = o;
      heard(delay + dur);
      const t = c.currentTime + delay + 0.005;
      const s = c.createBufferSource();
      s.buffer = noiseBuf;
      const f = c.createBiquadFilter();
      f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
      if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + dur);
      const g = c.createGain();
      if (attack > 0) {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(vol, t + attack);
      } else g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
      s.connect(f); f.connect(g); g.connect(master);
      s.start(t, Math.random() * 0.4); s.stop(t + dur + 0.03);
    }
    return {
      unlock, ensure, reset, wake, tone, noise, heard,
      get until() { return until; },
      out() { ensure(); return master; },
      get ctx() { return ctx; },
      get muted() { return muted; },
      setMuted(m) {
        muted = !!m;
        store.set('muted', muted);
        if (master) master.gain.value = muted ? 0 : 0.85;
      },
      suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
      voiceOut() {
        ensure();
        if (!voiceGain) { voiceGain = ctx.createGain(); voiceGain.gain.value = 1.25; voiceGain.connect(master); }
        return voiceGain;
      },
      tap() { tone({ freq: 660, dur: 0.09, vol: 0.18, slide: 990 }); },
      pop() { tone({ freq: 900, dur: 0.13, vol: 0.5, slide: 140 }); noise({ dur: 0.07, vol: 0.35, freq: 2600, q: 0.8 }); },
      ding() { tone({ freq: 1318.5, dur: 0.7, vol: 0.22 }); tone({ freq: 1975.5, dur: 0.55, vol: 0.12, delay: 0.07 }); },
      good() { [784, 987.8, 1174.7, 1568].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.28, vol: 0.22, delay: i * 0.075 })); },
      win() {
        const n = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5];
        n.forEach((f, i) => tone({ freq: f, type: 'triangle', dur: i === n.length - 1 ? 0.8 : 0.2, vol: 0.25, delay: i * 0.11 }));
        for (let i = 0; i < 8; i++) tone({ freq: rand(2000, 3400), dur: 0.12, vol: 0.06, delay: 0.75 + i * 0.05 });
      },
      oops() { tone({ freq: 392, dur: 0.22, vol: 0.28, slide: 330 }); tone({ freq: 330, dur: 0.32, vol: 0.24, slide: 262, delay: 0.16 }); },
      whoosh() { noise({ dur: 0.45, vol: 0.3, freq: 300, sweep: 3500, q: 1.2 }); },
      flip() { noise({ dur: 0.06, vol: 0.3, freq: 3000, q: 2 }); tone({ freq: 420, type: 'triangle', dur: 0.08, vol: 0.12, slide: 700 }); },
      pick() { tone({ freq: 500, type: 'triangle', dur: 0.12, vol: 0.2, slide: 820 }); },
      drop() { tone({ freq: 520, type: 'triangle', dur: 0.16, vol: 0.25, slide: 260 }); noise({ dur: 0.05, vol: 0.15, freq: 900 }); },
      chomp() {
        for (let i = 0; i < 3; i++) {
          noise({ dur: 0.1, vol: 0.55, freq: 700, q: 0.7, type: 'lowpass', delay: i * 0.17 });
          tone({ freq: 210, type: 'square', dur: 0.06, vol: 0.05, slide: 110, delay: i * 0.17 });
        }
      },
      sparkle() { for (let i = 0; i < 6; i++) tone({ freq: rand(1800, 3400), dur: 0.14, vol: 0.07, delay: i * 0.05 }); },
      note(freq, vol = 0.38) {
        tone({ freq, dur: 1.4, vol, attack: 0.004 });
        tone({ freq: freq * 4, dur: 0.16, vol: vol * 0.22, attack: 0.002 });
        tone({ freq: freq * 2, type: 'triangle', dur: 0.45, vol: vol * 0.12 });
      },
      blip(freq, vol = 0.08) { tone({ freq, dur: 0.35, vol }); tone({ freq: freq * 2, dur: 0.2, vol: vol * 0.4 }); },
    };
  })();
  App.Sound = Sound;

  // ---------- voice: natural pre-recorded clips (voice/), device text-to-speech as fallback ----------
  // Text is split into clauses at Arabic/Latin punctuation; each clause has its own clip keyed by its
  // normalised text. tools/voice.py uses the exact same normalisation, so keep the two in sync.
  const vnorm = (s) => String(s)
    .replace(/[ً-ْٰـ]/g, '')
    .replace(/[^؀-ۿ\s!?.…]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const vclauses = (text) => (vnorm(text).match(/[^!?.…؟،]+[!?.…؟،]*/g) || [])
    .map((c) => c.trim())
    .filter((c) => /[ء-ي]/.test(c));
  App.vnorm = vnorm;
  App.vclauses = vclauses;
  App.voiceLog = new Set(); // clips asked for, and the texts they came from («game|text»), for tools/voice.py
  App.sayLog = new Set();

  const Voice = (() => {
    const synth = window.speechSynthesis;
    let token = 0, playing = [];
    // per language: the clip folder, the clip list once loaded, and the best device voice as a fallback
    const LANGS = {
      ar: { base: 'voice/', code: 'ar-SA', re: /^ar/i, names: /maged|majed|laila|tarik|hamed|mariam|zariyah|salma|hoda|naayf/i, region: /SA|001/i },
      en: { base: 'voice-en/', code: 'en-US', re: /^en/i, names: /samantha|ava|allison|zoe|susan|jenny|aria|karen|google us/i, region: /US/i },
    };
    for (const l of Object.values(LANGS)) Object.assign(l, { pack: null, load: null, last: 0, device: null });
    const cur = () => LANGS[App.lang];
    const bufs = new Map();

    function chooseDevice() {
      for (const l of Object.values(LANGS)) {
        try {
          const vs = synth.getVoices().filter((v) => l.re.test(v.lang));
          if (!vs.length) continue;
          const score = (v) => (/premium|enhanced|neural/i.test(v.name + ' ' + v.voiceURI) ? 4 : 0) + (l.names.test(v.name) ? 2 : 0) + (l.region.test(v.lang) ? 1 : 0);
          vs.sort((a, b) => score(b) - score(a));
          l.device = vs[0];
        } catch (e) {}
      }
    }
    if (synth) {
      chooseDevice();
      try { synth.addEventListener('voiceschanged', chooseDevice); } catch (e) { synth.onvoiceschanged = chooseDevice; }
    }

    // the clip pack is optional: without it (or offline before first load) the device voice is used.
    // It is re-checked when the app comes back to the front and whenever a phrase has no clip, so a
    // home-screen app that stays open in the background still picks up newly published clips.
    function loadPack(l = cur()) {
      l.last = Date.now();
      const stop = window.AbortController ? new AbortController() : null;
      if (stop) setTimeout(() => stop.abort(), 20000); // a network that never answers: give up, and ask again later
      l.load = fetch(l.base + 'index.json', { cache: 'no-cache', signal: stop ? stop.signal : undefined })
        .then((r) => (r.ok ? r.json() : null))
        .then((j) => {
          if (j && j.files && (!l.pack || j.v !== l.pack.v)) { l.pack = j; setTimeout(warm, 8000); }
        })
        .catch(() => {});
      return l.load;
    }
    loadPack();
    const refresh = (minMs) => { if (Date.now() - cur().last > minMs) loadPack(); };
    const use = () => { if (cur().pack) setTimeout(warm, 8000); else loadPack(); }; // after a change of language
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(60 * 1000); });

    // download every clip of the current language once in the background so the app keeps talking offline
    let waited = 0;
    function warm() {
      const { pack, base } = cur();
      if (!pack || !navigator.onLine || !('serviceWorker' in navigator) || !navigator.serviceWorker.controller) return;
      const me = App.Who.me, flag = 'voiceWarm_' + pack.v + (base === LANGS.ar.base ? me.g : '');
      if (store.get(flag, false)) return;
      if (!me.g && base === LANGS.ar.base && waited++ < 10) { setTimeout(warm, 30000); return; } // a boy or a girl? Not everything is needed then
      const files = [...new Set(Object.keys(pack.files).filter((c) => base !== LANGS.ar.base || App.Who.need(c, pack.files)).map((c) => pack.files[c]))];
      let i = 0, active = 0, lost = 0;
      const next = () => {
        while (active < 3 && i < files.length && cur().pack === pack) {
          active++;
          fetch(base + files[i++]).then((r) => { if (!r.ok) lost++; }, () => { lost++; })
            .finally(() => { active--; i >= files.length && !active ? store.set(flag, !lost) : next(); }); // some did not come: try again the next time
        }
      };
      next();
    }

    function getBuf(file) { // file = folder + name
      if (bufs.has(file)) { const b = bufs.get(file); bufs.delete(file); bufs.set(file, b); return b; }
      const c = Sound.ensure();
      const p = fetch(file)
        .then((r) => { if (!r.ok) throw new Error('clip ' + r.status); return r.arrayBuffer(); })
        .then((ab) => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)));
      p.catch(() => bufs.delete(file));
      bufs.set(file, p);
      if (bufs.size > 140) bufs.delete(bufs.keys().next().value);
      return p;
    }

    function stopAll() {
      playing.forEach((s) => { try { s.stop(); } catch (e) {} });
      playing = [];
      try { synth && (synth.speaking || synth.pending) && synth.cancel(); } catch (e) {}
    }

    // A clip is normally on the device already. When it still has to come over a weak network, wait a moment and then
    // let the device voice say this one sentence: a question must be heard. The clip is kept for the next time.
    const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('late')), ms))]);

    // Is a sentence being said? «work»: its clips are still being fetched, «until»: when the last one ends (Game.quiet).
    let work = 0, until = 0;
    const busy = () => (work && work === token) || performance.now() < until || !!(synth && synth.speaking);

    // opts.tail: sounds that follow the sentence (the child's name, a parent's voice: src/who.js)
    // opts.tune: another voice in a story: 0.8 = a big bear, 1.35 = a mouse
    async function playClips(files, my, text, opts) {
      const c = Sound.ensure();
      if (!c) return speakDevice(text, opts, my);
      const loads = files.map(getBuf).concat((opts && opts.tail) || []), tune = (opts && opts.tune) || 1;
      let t = 0;
      for (const load of loads) {
        let buf;
        try { buf = await soon(load, 3000); } catch (e) { if (my === token) speakDevice(text, opts, my); return; }
        if (my !== token) return;
        if (Sound.ctx !== c) return; // audio was rebuilt meanwhile (app went to the background)
        try {
          const src = c.createBufferSource();
          src.buffer = buf;
          src.playbackRate.value = tune;
          src.connect(Sound.voiceOut());
          t = Math.max(t, c.currentTime + 0.02);
          src.start(t);
          playing.push(src);
          src.onended = () => { playing = playing.filter((x) => x !== src); };
          t += buf.duration / tune + 0.06;
          until = performance.now() + (t - c.currentTime) * 1000;
        } catch (e) { return; }
      }
      work = 0;
    }

    function speakDevice(text, opts, my) {
      work = 0;
      if (!synth) return;
      until = performance.now() + 300; // it starts a moment later
      const { rate = 0.88, tune = 1, pitch = Math.max(0.3, Math.min(2, 1.18 * tune)) } = opts || {};
      try {
        const u = new SpeechSynthesisUtterance(text);
        const { device, code } = cur();
        if (device) { u.voice = device; u.lang = device.lang; } else u.lang = code;
        u.rate = rate; u.pitch = pitch; u.volume = 1;
        if (synth.speaking || synth.pending) {
          synth.cancel();
          setTimeout(() => { if (my === token) synth.speak(u); }, 60);
        } else synth.speak(u);
        if (synth.paused) synth.resume();
      } catch (e) {}
    }

    const filesOf = (parts) => { const { pack } = cur(), g = App.lang === 'ar' ? '#' + App.Who.me.g : '#'; return pack ? parts.map((c) => pack.files[c + g] || pack.files[c]) : []; };
    // the sounds of a sentence, to be played in another way (the parrot): a promise of AudioBuffers, empty when there is no clip
    async function buffers(text, id = current ? current.def.id : '*') {
      const files = filesOf(App.lang === 'en' && App.EN ? App.EN.clauses(id, text) : vclauses(App.Who.fix(text)));
      if (!files.length || !files.every(Boolean) || !Sound.ensure()) return [];
      return Promise.all(files.map((f) => getBuf(cur().base + f))).catch(() => []);
    }
    function route(parts, text, opts, my) {
      const { pack, base } = cur(), files = filesOf(parts);
      if (pack && parts.length && files.every(Boolean)) return playClips(files.map((f) => base + f), my, text, opts);
      if (parts.length) refresh(pack ? 2 * 60 * 1000 : 25 * 1000); // no list yet, or maybe a newer one has this phrase
      speakDevice(text, opts, my);
    }
    function say(text, opts = {}) {
      if (!text) return;
      const en = App.lang === 'en' && App.EN;
      const id = opts.id || (current ? current.def.id : '*');
      App.sayLog.add(id + '|' + text);
      if (!en) text = App.Who.fix(text);
      const parts = en ? App.EN.clauses(id, text) : vclauses(text);
      if (en) text = parts.join(' ');
      if (en && !parts.length) return;
      parts.forEach((c) => App.voiceLog.add(c));
      if (Sound.muted) return;
      const my = ++token;
      stopAll();
      work = my; until = 0;
      const left = cur().last + 5000 - Date.now();
      if (!cur().pack && cur().load && left > 0) {
        // the first seconds on a new device: wait for the clip list instead of using the device voice
        Promise.race([cur().load, new Promise((r) => setTimeout(r, left))]).then(() => { if (my === token) route(parts, text, opts, my); });
        return;
      }
      route(parts, text, opts, my);
    }
    function stop() { token++; work = until = 0; stopAll(); }
    return { say, stop, use, busy, buffers, get pack() { return cur().pack; } };
  })();
  App.Voice = Voice;

  // ---------- real recorded sounds (sfx/): animals, vehicles, drums ----------
  // App.SFX.play(name) starts a recording and returns its length in seconds, or 0 when there is no
  // recording (the caller then uses its synthesised sound). Lengths come from sfx/index.json so a game
  // can time the next phrase without waiting.
  const SFX = (() => {
    let list = null;
    const bufs = new Map();
    fetch('sfx/index.json', { cache: 'no-cache' })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.files) list = j.files; })
      .catch(() => {});
    const has = (name) => !!(list && list[name]);
    function load(name) {
      if (bufs.has(name)) return bufs.get(name);
      const c = Sound.ensure();
      const p = fetch('sfx/' + list[name].f)
        .then((r) => { if (!r.ok) throw new Error('sfx ' + r.status); return r.arrayBuffer(); })
        .then((ab) => new Promise((res, rej) => c.decodeAudioData(ab, res, rej)));
      p.catch(() => bufs.delete(name));
      bufs.set(name, p);
      return p;
    }
    function play(name, opts = {}) {
      if (!has(name) || Sound.muted) return 0;
      const { vol = 1, rate = 1, delay = 0 } = opts;
      load(name).then((buf) => {
        const c = Sound.ctx;
        if (!c || Sound.muted) return;
        try {
          const src = c.createBufferSource(), gn = c.createGain();
          src.buffer = buf;
          src.playbackRate.value = rate;
          gn.gain.value = vol;
          src.connect(gn); gn.connect(Sound.out());
          src.start(c.currentTime + delay + 0.01);
          Sound.heard(delay + buf.duration / rate);
        } catch (e) {}
      }).catch(() => {});
      return list[name].d / rate + delay;
    }
    function preload() { if (list) Object.keys(list).forEach((n) => load(n).catch(() => {})); }
    return { has, play, preload };
  })();
  App.SFX = SFX;

  // ---------- particle effects on one overlay canvas ----------
  const FX = (() => {
    let cv, c, W = 0, H = 0, dpr = 1, running = false, last = 0;
    const parts = [];
    const cache = new Map();
    function init() {
      cv = $('#fx');
      c = cv.getContext('2d');
      resize();
      addEventListener('resize', resize);
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function emojiImg(e) {
      if (cache.has(e)) return cache.get(e);
      const s = 96, k = document.createElement('canvas');
      k.width = k.height = s;
      const x = k.getContext('2d');
      x.font = `${s * 0.78}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(e, s / 2, s / 2 + s * 0.05);
      cache.set(e, k);
      return k;
    }
    function starPath(ctx, r) {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? r * 0.45 : r, a = -Math.PI / 2 + (i * Math.PI) / 5;
        ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
    }
    function add(p) {
      parts.push(p);
      if (parts.length > 800) parts.splice(0, parts.length - 800);
      if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); }
    }
    function tick(t) {
      const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); // the first frame may carry an earlier time than `last`
      last = t;
      c.clearRect(0, 0, W, H);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t += dt;
        if (p.t >= p.life) { parts.splice(i, 1); continue; }
        const dr = Math.pow(p.drag, dt * 60);
        p.vx *= dr; p.vy = p.vy * dr + p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.wob) p.x += Math.sin(p.t * p.wob + p.ph) * p.wa * dt;
        const k = p.t / p.life;
        c.globalAlpha = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3;
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.rot);
        const s = p.size;
        switch (p.kind) {
          case 'circle': c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, s / 2, 0, Math.PI * 2); c.fill(); break;
          case 'rect': c.fillStyle = p.color; c.scale(1, Math.cos(p.t * p.flip)); c.fillRect(-s / 2, -s * 0.3, s, s * 0.6); break;
          case 'star': c.fillStyle = p.color; starPath(c, s / 2); c.fill(); break;
          case 'ring': c.strokeStyle = p.color; c.lineWidth = Math.max(1, 7 * (1 - k)); c.beginPath(); c.arc(0, 0, s * (0.15 + k * 0.85), 0, Math.PI * 2); c.stroke(); break;
          case 'emoji': c.drawImage(emojiImg(p.emoji), -s / 2, -s / 2, s, s); break;
        }
        c.restore();
      }
      c.globalAlpha = 1;
      if (parts.length) requestAnimationFrame(tick);
      else { running = false; c.clearRect(0, 0, W, H); }
    }
    const P = (o) => Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, drag: 1, rot: 0, vr: 0, t: 0, life: 1, size: 10, kind: 'circle', color: '#fff', flip: 0 }, o);
    function burst(x, y, o = {}) {
      const { colors = PALETTE, count = 26, speed = 520, size = [8, 16], kinds = ['circle', 'star', 'rect'], emojis = null, life = [0.7, 1.2], g = 900 } = o;
      for (let i = 0; i < count; i++) {
        const a = rand(0, Math.PI * 2), v = rand(speed * 0.3, speed);
        const em = emojis ? pick(emojis) : null;
        add(P({
          x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - speed * 0.25, g, drag: 0.985,
          rot: em ? rand(-0.3, 0.3) : rand(0, 6), vr: em ? rand(-1.5, 1.5) : rand(-8, 8), life: rand(life[0], life[1]),
          size: em ? rand(size[0] * 2.6, size[1] * 2.6) : rand(size[0], size[1]),
          kind: em ? 'emoji' : pick(kinds), emoji: em, color: pick(colors), flip: rand(4, 12),
        }));
      }
    }
    function confetti(n = 120) {
      for (let i = 0; i < n; i++) {
        add(P({
          x: rand(0, W), y: rand(-H * 0.5, -10), vx: rand(-60, 60), vy: rand(120, 320), g: 140, drag: 0.995,
          rot: rand(0, 6), vr: rand(-6, 6), life: rand(2.4, 3.6), size: rand(9, 17),
          kind: pick(['rect', 'rect', 'circle', 'star']), color: pick(PALETTE), flip: rand(5, 12), wob: rand(2, 4), wa: rand(40, 90), ph: rand(0, 6),
        }));
      }
    }
    function fireworks(n = 3) {
      for (let i = 0; i < n; i++) {
        setTimeout(() => {
          const x = rand(W * 0.15, W * 0.85), y = rand(H * 0.15, H * 0.5);
          burst(x, y, { count: 40, speed: 620, g: 500, kinds: ['circle', 'star'], life: [0.8, 1.4] });
          add(P({ x, y, kind: 'ring', size: 130, life: 0.6, color: '#fff' }));
          Sound.tone({ freq: rand(900, 1500), dur: 0.25, vol: 0.08, type: 'triangle' });
        }, i * 260);
      }
    }
    function sparkle(x, y, color) {
      add(P({ x: x + rand(-12, 12), y: y + rand(-12, 12), vx: rand(-60, 60), vy: rand(-90, -20), g: 120, life: rand(0.4, 0.8), size: rand(7, 13), kind: 'star', color: color || pick(PALETTE), vr: rand(-4, 4) }));
    }
    function ring(x, y, color = '#fff', size = 120) { add(P({ x, y, kind: 'ring', size, life: 0.55, color })); }
    function emojiRain(emojis, n = 20) {
      for (let i = 0; i < n; i++) {
        add(P({ x: rand(0, W), y: rand(-H * 0.4, -20), vy: rand(160, 320), g: 200, life: rand(2.2, 3.2), size: rand(34, 64), kind: 'emoji', emoji: pick(emojis), vr: rand(-1, 1), wob: rand(1, 3), wa: rand(30, 80), ph: rand(0, 6) }));
      }
    }
    function floatUp(x, y, emojis, n = 3) {
      for (let i = 0; i < n; i++) {
        add(P({ x: x + rand(-20, 20), y, vx: rand(-50, 50), vy: rand(-260, -160), g: -40, life: rand(1, 1.5), size: rand(30, 48), kind: 'emoji', emoji: pick(emojis), vr: rand(-1.5, 1.5), wob: 3, wa: 40, ph: rand(0, 6) }));
      }
    }
    return { init, burst, confetti, fireworks, sparkle, ring, emojiRain, floatUp, emojiImg };
  })();
  App.FX = FX;

  // ---------- the reward ----------
  App.reward = () => {}; // (x, y): a new sticker for the album, see src/album.js

  // ---------- small helpers ----------
  App.anim = (node, cls, ms = 600) => {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), ms);
  };
  App.popIn = (node, delay = 0) => {
    try {
      node.animate(
        [{ transform: 'scale(0)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }],
        { duration: 480, delay, easing: 'ease-out', fill: 'backwards' }
      );
    } catch (e) {}
  };
  App.fitGrid = (n, W, H, gap, aspect = 1) => {
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      const w = Math.min((W - (cols - 1) * gap) / cols, (H - (rows - 1) * gap) / rows / aspect);
      if (!best || w > best.w + 0.5) best = { cols, rows, w, h: w * aspect };
    }
    return best;
  };
  App.insets = () => {
    const cs = getComputedStyle($('#insetProbe'));
    return { top: parseFloat(cs.paddingTop) || 0, right: parseFloat(cs.paddingRight) || 0, bottom: parseFloat(cs.paddingBottom) || 0, left: parseFloat(cs.paddingLeft) || 0 };
  };
  App.topSpace = () => {
    const bar = $('.stage-top');
    return bar ? bar.getBoundingClientRect().bottom + 8 : 80;
  };
  App.progress = (done, total) => {
    const p = $('#progress');
    if (!total) { p.innerHTML = ''; return; }
    if (total > 8) {
      if (!p.querySelector('.pbar')) p.innerHTML = '<span class="pbar"><span></span></span>';
      p.querySelector('.pbar span').style.width = (100 * done) / total + '%';
      return;
    }
    if (p.querySelector('.pbar')) p.innerHTML = '';
    if (p.children.length !== total) {
      p.innerHTML = '';
      for (let i = 0; i < total; i++) p.appendChild(document.createElement('i'));
    }
    [...p.children].forEach((n, i) => {
      const on = i < done;
      if (on && !n.classList.contains('on')) { n.classList.add('on'); n.textContent = '⭐'; }
      else if (!on && n.classList.contains('on')) { n.classList.remove('on'); n.textContent = ''; }
    });
  };

  // ---------- small fingers ----------
  // A browser sends «click» only for a short, still touch with nothing else on the glass. A child of three keeps the
  // button pressed, slides a little on it, or rests the other thumb on the screen, and then nothing happens at all.
  // So the finger itself presses the button: when no click has come shortly after it left the button it started on, the
  // click is made here, and a late one from the browser is ignored. Works for every <button> and [data-tap].
  (() => {
    const down = new Map(), lifted = new Set();
    const NEAR = 14, REST = 4000; // a little beside the button still counts; a thumb that rested there does not
    let made = null;
    const btn = (n) => (n && n.closest ? n.closest('button,[data-tap]') : null);
    const passive = { capture: true, passive: true };
    document.addEventListener('pointerdown', (e) => {
      const b = e.button ? null : btn(e.target);
      if (b) down.set(e.pointerId, { b, t: performance.now() }); else down.delete(e.pointerId);
    }, passive);
    document.addEventListener('pointercancel', (e) => down.delete(e.pointerId), passive);
    document.addEventListener('pointerup', (e) => {
      const p = down.get(e.pointerId);
      down.delete(e.pointerId);
      if (!p || performance.now() - p.t > REST) return;
      const r = p.b.getBoundingClientRect(), x = e.clientX, y = e.clientY;
      if (x < r.left - NEAR || x > r.right + NEAR || y < r.top - NEAR || y > r.bottom + NEAR) return;
      p.id = setTimeout(() => {
        lifted.delete(p);
        if (p.b.disabled || !p.b.isConnected || !p.b.getClientRects().length) return;
        made = { t: performance.now(), x, y };
        p.b.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y }));
      }, 90);
      lifted.add(p);
    }, passive);
    document.addEventListener('click', (e) => {
      if (!e.isTrusted || !e.detail) return; // made here, or by a keyboard
      const b = btn(e.target);
      for (const p of lifted) if (p.b === b) { clearTimeout(p.id); lifted.delete(p); return; }
      if (made && performance.now() - made.t < 700 && Math.hypot(e.clientX - made.x, e.clientY - made.y) < 40) { made = null; e.stopImmediatePropagation(); e.preventDefault(); }
    }, true);
  })();

  // ---------- drag & drop (pointer events, one finger per piece) ----------
  App.draggable = (g, node, opts = {}) => {
    let pid = null, sx = 0, sy = 0, dx = 0, dy = 0, locked = false;
    const lift = opts.lift || 1.12;
    const apply = (s = lift) => { node.style.transform = `translate(${dx}px,${dy}px) scale(${s})`; };
    const st = {
      get locked() { return locked; },
      lock() { locked = true; },
      back() {
        dx = dy = 0;
        node.classList.remove('dragging');
        node.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)';
        node.style.transform = '';
        g.timeout(() => { if (pid === null) node.style.zIndex = ''; }, 500);
      },
      snapTo(pt, scale = 1, ms = 380) {
        const r = node.getBoundingClientRect();
        const home = { x: r.left + r.width / 2 - dx, y: r.top + r.height / 2 - dy };
        dx = pt.x - home.x; dy = pt.y - home.y;
        node.classList.remove('dragging');
        node.style.transition = `transform ${ms}ms cubic-bezier(.34,1.4,.64,1)`;
        apply(scale);
      },
    };
    g.on(node, 'pointerdown', (e) => {
      if (locked || pid !== null) return;
      pid = e.pointerId;
      try { node.setPointerCapture(pid); } catch (_) {}
      sx = e.clientX; sy = e.clientY; dx = dy = 0;
      node.classList.add('dragging');
      node.style.transition = 'transform .12s';
      node.style.zIndex = 60;
      apply();
      Sound.pick();
      if (opts.onStart) opts.onStart();
      e.preventDefault();
    });
    g.on(node, 'pointermove', (e) => {
      if (e.pointerId !== pid) return;
      dx = e.clientX - sx; dy = e.clientY - sy;
      node.style.transition = 'none';
      apply();
    });
    const up = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      const r = node.getBoundingClientRect();
      const p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      const ok = opts.onDrop ? opts.onDrop(p, st) : false;
      if (!ok) st.back();
    };
    g.on(node, 'pointerup', up);
    g.on(node, 'pointercancel', up);
    return st;
  };

  // pointing-hand hint that glides from one element to another
  App.handHint = (g, from, to) => {
    if (!from || !to) return;
    const a = center(from.getBoundingClientRect()), b = center(to.getBoundingClientRect());
    const h = el('div', 'hand-hint', '👆');
    h.style.left = a.x + 'px';
    h.style.top = a.y + 'px';
    document.body.appendChild(h);
    g.extra.push(h);
    const dx = b.x - a.x, dy = b.y - a.y;
    try {
      const an = h.animate(
        [
          { transform: 'translate(0,0) scale(1.1)', opacity: 0 },
          { transform: 'translate(0,0) scale(.95)', opacity: 1, offset: 0.15 },
          { transform: `translate(${dx}px,${dy}px) scale(.95)`, opacity: 1, offset: 0.75 },
          { transform: `translate(${dx}px,${dy}px) scale(1.1)`, opacity: 0 },
        ],
        { duration: 1700, easing: 'ease-in-out' }
      );
      an.onfinish = () => h.remove();
    } catch (e) {
      setTimeout(() => h.remove(), 1500);
    }
  };

  // ---------- game lifecycle ----------
  const CHEER_EMO = ['🌟', '🏆', '🥳', '🎉', '👏', '💖', '🌈', '🚀', '👑', '🦄'];
  const cheersFor = (def) => App.Who.cheers(def);

  class Game {
    constructor(root, def) {
      this.root = root; this.def = def; this.alive = true;
      this.T = new Set(); this.I = new Set(); this.L = []; this.raf = 0; this.extra = [];
      this.held = false; this.waiting = []; this.works = null;
    }
    // something lies over the game (the album, the goodbye): everything stands still until it is gone again
    hold(on) {
      if (this.held === !!on || !this.alive) return;
      this.held = !!on;
      if (this.paused) this.paused(this.held); // a game that listens to the microphone stops listening
      if (on) Voice.stop(); else this.waiting.splice(0).forEach((fn) => { if (this.alive) fn(); });
    }
    timeout(fn, ms = 0) {
      const id = setTimeout(() => { this.T.delete(id); if (this.held) this.waiting.push(fn); else if (this.alive) fn(); }, ms);
      this.T.add(id);
      return id;
    }
    clear(id) { clearTimeout(id); this.T.delete(id); }
    interval(fn, ms) { const id = setInterval(() => { if (this.alive && !this.held) fn(); }, ms); this.I.add(id); return id; }
    on(t, ev, fn, o) { t.addEventListener(ev, fn, o); this.L.push([t, ev, fn, o]); }
    loop(fn) {
      let last = performance.now();
      const step = (t) => {
        if (!this.alive) return;
        const dt = Math.max(0, Math.min(0.05, (t - last) / 1000)); // the first frame may carry an earlier time than `last`
        last = t;
        if (!this.held) { try { fn(dt, t); } catch (e) { if (!this.failed) console.error(e); this.failed = true; } } // one bad picture must not freeze the game
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
    onResize(fn) {
      let id = null;
      this.on(window, 'resize', () => { if (id) this.clear(id); id = this.timeout(fn, 200); });
    }
    say(text, o) { if (this.alive && !this.held) Voice.say(text, o); }
    // go on when the sentence has been said to its end, after at least min and at most max milliseconds
    quiet(fn, min, max) {
      const t0 = performance.now();
      const look = () => (Voice.busy() && performance.now() - t0 < max ? this.timeout(look, 80) : fn());
      return this.timeout(look, min);
    }
    // play a real recording (App.SFX) and call `then` once it has finished; returns its length (0 = none)
    sound(name, then, opts) {
      const d = name ? App.SFX.play(name, opts) : 0;
      if (then) this.timeout(then, d ? d * 1000 + 120 : 0);
      return d;
    }
    // calls fn after `ms` of no activity (and again every `ms` while idle); returns poke() to reset
    idle(ms, fn) {
      let id = null;
      const poke = () => { if (id) this.clear(id); id = this.timeout(() => { if (this.learn) this.learn.shown = true; fn(); poke(); }, ms); }; // (a hint: what is answered now was not known)
      poke();
      return poke;
    }
    progress(d, t) { App.progress(d, t); }
    cheer() { return pick(cheersFor(this.def)); }
    // o.prize: false = the party without a new sticker (a board that was only finished by trying everything)
    // o.work = the picture the child made (g.work): it is shown instead of the emoji and then flies into the album
    celebrate(o = {}) {
      const text = o.text || pick(cheersFor(this.def));
      const ch = $('#cheer');
      const big = ch.querySelector('.cheer-emoji');
      const W = o.work, now = W && W.save(), shot = W && (now && !now.then ? now : W.last), paid = W && W.paid;
      if (W) W.paid = true;
      big.textContent = shot ? '' : o.emoji || pick(CHEER_EMO);
      big.classList.toggle('is-text', /^[\u0600-\u06FF0-9\s]+$/.test(big.textContent) && !shot);
      if (shot) big.append(App.polaroid(shot, Math.min(innerWidth * 0.62, innerHeight * 0.5)));
      const words = ch.querySelector('.cheer-text');
      words.textContent = text; words.style.fontSize = '';
      ch.hidden = false;
      requestAnimationFrame(() => { // a long sentence shrinks to the width of the screen (English arrives translated by then)
        const w = words.scrollWidth, max = innerWidth * 0.94;
        if (w > max) words.style.fontSize = (parseFloat(getComputedStyle(words).fontSize) * max) / w + 'px';
      });
      ch.classList.remove('show'); void ch.offsetWidth; ch.classList.add('show');
      Sound.win();
      FX.confetti(o.confetti != null ? o.confetti : 130);
      FX.fireworks(o.fireworks != null ? o.fireworks : 3);
      const tail = App.Who.after('good');
      this.say(o.say || text, { tail });
      if (!paid && o.prize !== false) this.timeout(() => App.reward(), 650);
      this.quiet(() => {
        if (shot) App.toAlbum(big.firstChild);
        ch.hidden = true;
        this.finished(o.then);
      }, o.ms || 2400, (o.ms || 2400) + (tail.length ? 5200 : 1800));
    }
    // a round is over and its reward given. On today's trip this is where the child goes back to the map (src/trip.js).
    finished(then) { if (!App.arrived(this) && then) then(); }
    destroy() {
      if (this.works) { // leaving a picture that is not finished: it is kept, too
        const cv = this.works.save();
        if (cv) Promise.resolve(cv).then((k) => { if (k) App.toAlbum(k); });
      }
      this.alive = false;
      this.T.forEach(clearTimeout); this.I.forEach(clearInterval);
      cancelAnimationFrame(this.raf);
      this.L.forEach(([t, e, f, o]) => t.removeEventListener(e, f, o));
      this.extra.forEach((n) => n.remove());
      Voice.stop();
      $('#cheer').hidden = true;
      if (this.cleanup) { try { this.cleanup(); } catch (e) {} }
    }
  }

  App.Game = Game;
  App.arrived = () => false;

  // a picture as a paper photo; `long` = its longer side on the screen
  App.polaroid = (src, long) => {
    const k = long / Math.max(src.width, src.height), dpr = Math.min(2, window.devicePixelRatio || 1);
    const box = el('span', 'polaroid'), cv = document.createElement('canvas');
    cv.width = Math.round(src.width * k * dpr); cv.height = Math.round(src.height * k * dpr);
    cv.style.width = Math.round(src.width * k) + 'px'; cv.style.height = Math.round(src.height * k) + 'px';
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, cv.width, cv.height);
    box.append(cv);
    return box;
  };
  App.toAlbum = () => {}; // (picture or its element): it flies into the album, see src/album.js

  App.games = [];
  App.register = (def) => App.games.push(def);
  let current = null;
  Object.defineProperty(App, 'current', { get: () => current });
  App.open = (def) => {
    if (current) current.destroy();
    $('#home').hidden = true;
    $('#stage').hidden = false;
    const root = $('#gameRoot');
    root.innerHTML = '';
    root.removeAttribute('style'); // games set CSS variables on the root; never let them leak into the next game
    root.className = 'game-root g-' + def.id;
    root.style.background = def.bg || '#fff';
    App.progress(0, 0);
    current = new Game(root, def);
    Sound.whoosh();
    try { def.start(current); } catch (e) { console.error(e); }
  };
  App.home = () => {
    if (current) { current.destroy(); current = null; }
    $('#gameRoot').innerHTML = '';
    $('#gameRoot').removeAttribute('style');
    $('#stage').hidden = true;
    $('#home').hidden = false;
    Sound.whoosh();
  };
})();
