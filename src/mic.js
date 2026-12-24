/* عالم الصغار — the microphone: blowing out candles, the parrot, and the parents' own voice (src/parents.js).
   It is opened only after a touch on a microphone button, and closed as soon as it is not needed. What it hears is
   measured or played back on this device; nothing is ever sent anywhere, and only a parent's recording is kept.
   App.Mic.open() → true, or false (App.Mic.why: 'no' = not allowed, 'none' = no microphone)
   App.Mic.hear(fn) → stop();  fn({ rms, voice, dt, data, rate }) about 23 times a second */
(function () {
  const { Sound, Voice } = App;
  const AC = window.AudioContext || window.webkitAudioContext;
  const can = !!(AC && navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
  // iOS: a page that listens needs another kind of audio session than one that only plays (App.Sound asks Mic.on, too)
  const session = (type) => { try { if (navigator.audioSession) navigator.audioSession.type = type; } catch (e) {} };
  let stream = null, ctx = null, node = null, opening = null;
  const ears = new Set();
  const Mic = (App.Mic = {
    can, on: false, why: '', open, close, hear, take, toWav, toBuffer, louder,
    // may the games use it? Yes, until somebody answers the device's question with no; the parents' page can change it
    get wanted() { return can && App.store.get('mic', 1) === 1; },
    set wanted(y) { App.store.set('mic', y ? 1 : 0); },
  });

  function open() {
    if (Mic.on) return Promise.resolve(true);
    if (!can) { Mic.why = 'none'; return Promise.resolve(false); }
    return (opening = opening || begin().finally(() => { opening = null; }));
  }
  async function begin() {
    Mic.why = '';
    session('play-and-record');
    Mic.on = true; // from now on nobody sets the session back to «playback»
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false }, video: false });
      ctx = new AC(); // a new one: it follows the sound hardware as it is now that the microphone runs
      if (ctx.state !== 'running') await Promise.race([ctx.resume(), new Promise((r) => setTimeout(r, 1500))]).catch(() => {});
      const src = ctx.createMediaStreamSource(stream), mute = ctx.createGain();
      node = ctx.createScriptProcessor(2048, 1, 1);
      mute.gain.value = 0;
      src.connect(node); node.connect(mute); mute.connect(ctx.destination);
      node.onaudioprocess = (e) => {
        if (!ears.size) return;
        const data = e.inputBuffer.getChannelData(0), h = measure(data, ctx.sampleRate);
        ears.forEach((f) => { try { f(h); } catch (err) { console.error(err); } });
      };
      stream.getAudioTracks().forEach((t) => { t.onended = close; });
      // iOS may have stopped our loudspeaker while it changed over
      setTimeout(() => { if (Mic.on && (!Sound.ctx || Sound.ctx.state !== 'running')) { Sound.reset(); Sound.ensure(); } }, 80);
      return true;
    } catch (e) {
      Mic.why = /NotAllowed|Security/.test(e.name) ? 'no' : 'none';
      if (Mic.why === 'no') Mic.wanted = false; // do not ask a child again and again
      close();
      return false;
    }
  }
  function close() {
    if (stream) stream.getTracks().forEach((t) => { t.onended = null; t.stop(); });
    if (node) { node.onaudioprocess = null; try { node.disconnect(); } catch (e) {} }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) {} }
    stream = ctx = node = null;
    if (Mic.on) { Mic.on = false; session('playback'); }
  }
  function hear(fn) { ears.add(fn); return () => ears.delete(fn); }
  // nobody listens while the app is in the background
  document.addEventListener('visibilitychange', () => { if (document.hidden) close(); });
  addEventListener('pagehide', close);

  // How loud is it, and is it a voice? A voice repeats itself 80 to 500 times a second, blown air does not.
  // Only what lies above about 800 Hz is compared: the rumble of wind in a microphone would look like a tone.
  function measure(d, rate) {
    let sum = 0, y = 0, last = 0, acc = 0, n = 0;
    const step = Math.max(1, Math.round(rate / 12000)), x = new Float32Array(Math.floor(d.length / step));
    for (let i = 0; i < d.length; i++) {
      const v = d[i];
      sum += v * v;
      y = v - last + 0.9 * y; last = v;
      acc += y;
      if ((i + 1) % step === 0 && n < x.length) { x[n++] = acc; acc = 0; }
    }
    const r = rate / step, from = Math.round(r / 500), to = Math.min(Math.round(r / 80), n >> 1), len = n - to;
    let best = 0;
    for (let lag = from; lag <= to; lag++) {
      let a = 0, b = 0, c = 0;
      for (let i = 0; i < len; i += 1) { const p = x[i], q = x[i + lag]; a += p * q; b += p * p; c += q * q; }
      const k = a / Math.sqrt(b * c + 1e-12);
      if (k > best) best = k;
    }
    return { rms: Math.sqrt(sum / d.length), voice: best, dt: d.length / rate, data: d, rate };
  }
  // our own loudspeaker must not be taken for the child
  const own = () => Voice.busy() || performance.now() < Sound.until + 250;

  // Blowing: fn(strength 0…1, done). The strength bends the flames; `done` comes once, after about a third of a second of
  // steady air. A small child blows softly and often with a voice in it, so with every try it becomes easier.
  Mic.blow = (fn) => {
    let bg = 0.004, run = 0, tries = 0, loud = 0, over = false;
    return hear((h) => {
      if (over) return;
      if (own()) { run = 0; fn(0, false); return; }
      const ratio = h.rms / Math.max(bg, 0.0012);
      const air = h.voice < 0.42 + Math.min(0.4, tries * 0.06) && ratio > 2.4 && h.rms > 0.0035;
      if (!air) bg += (h.rms - bg) * (h.rms < bg ? 0.25 : Math.min(1, h.dt * 0.25));
      if (ratio > 2.4 && h.rms > 0.0035) loud += h.dt; else if (loud) { if (loud > 0.25) tries++; loud = 0; }
      run = air ? run + h.dt : Math.max(0, run - h.dt * 2);
      const s = Math.min(1, Math.log2(Math.max(1, ratio)) / 4) * (air ? 1 : 0.35);
      over = run > Math.max(0.2, 0.34 - tries * 0.02);
      fn(s, over);
    });
  };

  // One utterance: waits up to `wait` seconds for a sound, records it until it has been quiet for `quiet` seconds.
  // → { done: promise of { data, rate } or null, stop() }
  function take({ wait = 8, max = 5, quiet = 0.7, level = null, begun = null } = {}) {
    let bg = 0.004, t = 0, state = 0, still = 0, hits = 0, size = 0, end = null, off = null, rate = 48000;
    const parts = [], KEEP = 0.3; // the third of a second before the start belongs to it, too
    const done = new Promise((res) => { end = res; });
    const finish = () => {
      if (!off) return;
      off(); off = null;
      if (!state || size / rate < 0.2) { end(null); return; }
      const all = new Float32Array(size); let i = 0;
      parts.forEach((p) => { all.set(p, i); i += p.length; });
      end({ data: trim(all, rate), rate });
    };
    off = hear((h) => {
      rate = h.rate; t += h.dt;
      if (level) level(h.rms);
      if (!state && own()) { t = Math.min(t, wait - 1); return; }
      const limit = Math.max(0.009, bg * 2.6);
      if (!state) {
        parts.push(Float32Array.from(h.data)); size += h.data.length;
        while (size - parts[0].length > KEEP * rate) size -= parts.shift().length;
        if (h.rms > limit) { if (++hits >= 2) { state = 1; t = 0; if (begun) begun(); } }
        else { hits = 0; bg += (h.rms - bg) * (h.rms < bg ? 0.3 : 0.05); if (t > wait) finish(); }
        return;
      }
      parts.push(Float32Array.from(h.data)); size += h.data.length;
      still = h.rms < limit * 0.75 ? still + h.dt : 0;
      if (still > quiet || t > max) finish();
    });
    return { done, stop: finish };
  }
  // cut the silence at both ends
  function trim(d, rate) {
    const n = Math.round(rate * 0.02), e = [];
    let top = 0;
    for (let i = 0; i + n <= d.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += d[j] * d[j]; s = Math.sqrt(s / n); e.push(s); top = Math.max(top, s); }
    const min = Math.max(0.003, top * 0.09), a = e.findIndex((x) => x > min); let b = e.length - 1;
    while (b > a && e[b] <= min) b--;
    return a < 0 ? d : d.slice(Math.max(0, (a - 4) * n), Math.min(d.length, (b + 7) * n));
  }
  // as loud as the other voices, with soft ends
  function louder(d, rate) {
    let peak = 0, sum = 0, n = 0;
    for (const v of d) peak = Math.max(peak, Math.abs(v));
    for (const v of d) if (Math.abs(v) > peak * 0.1) { sum += v * v; n++; }
    const k = Math.min(0.94 / (peak || 1), 0.19 / (Math.sqrt(sum / (n || 1)) || 1) * 1.6, 40), out = new Float32Array(d.length), f = Math.round(rate * 0.015);
    for (let i = 0; i < d.length; i++) out[i] = d[i] * k * Math.min(1, i / f, (d.length - 1 - i) / f);
    return out;
  }
  function toBuffer({ data, rate }) {
    const c = Sound.ensure(); if (!c) return null;
    const b = c.createBuffer(1, data.length, rate);
    b.getChannelData(0).set(data);
    return b;
  }
  // a small WAV file: every browser can read it again, on every iOS version
  function toWav({ data, rate }) {
    const k = Math.max(1, Math.round(rate / 24000)), n = Math.floor(data.length / k), r = Math.round(rate / k), v = new DataView(new ArrayBuffer(44 + n * 2));
    const text = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    text(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); text(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, r, true); v.setUint32(28, r * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); text(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j++) s += data[i * k + j]; v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, s / k)) * 32767, true); }
    return new Blob([v.buffer], { type: 'audio/wav' });
  }
})();
