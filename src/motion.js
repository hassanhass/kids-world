/* عالم الصغار — camera engine (App.Motion).
   A mirror view of the child, body tracking (MediaPipe Pose, which runs on the device: the picture never
   leaves it), and a cheap motion map (frame difference) that works even before the tracker has loaded.
   Every frame a game gets the child's hands, head, shoulders, hips, knees… in screen pixels, plus ready
   moves: jump, crouch, arms up, arms wide, clap, flap, standing still. Without a camera the games can be
   played by touch: fingers act as hands. */
(function () {
  const { el, Sound, Voice } = App;
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MAXP = 3; // people followed at once (siblings, a parent and a child…)
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
  const GW = 64, GH = 48; // motion map size

  App.style(`
.mo-wrap{position:absolute;inset:0;overflow:hidden;background:radial-gradient(circle at 50% 40%,#5b3fa8 0,#2a1d63 70%);touch-action:none}
.mo-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1);filter:saturate(1.15) contrast(1.04) brightness(1.06)}
.mo-wrap.nocam .mo-video{display:none}
.mo-fx{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.mo-frame{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 0 1.2vmin rgba(255,255,255,.55),inset 0 0 8vmin rgba(42,34,87,.35)}
.mo-msg{position:absolute;z-index:20;left:50%;top:55%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1.4vmin;padding:2.4vmin 4vmin;border-radius:5vmin;background:rgba(255,255,255,.94);box-shadow:0 1.4vmin 0 rgba(42,34,87,.18),0 3vmin 6vmin rgba(42,34,87,.25);text-align:center;max-width:86%;pointer-events:auto}
.mo-msg .ic{font-size:clamp(54px,13vmin,120px);line-height:1;animation:mo-bob 1.6s ease-in-out infinite}
.mo-msg .tx{font-weight:800;font-size:clamp(20px,4.6vmin,40px);line-height:1.35;color:#2a2257}
.mo-msg .note{font-weight:500;font-size:clamp(12px,2vmin,17px);line-height:1.6;color:#5a5480;max-width:34em}
.mo-msg .row{display:flex;gap:2vmin;flex-wrap:wrap;justify-content:center}
.mo-btn{min-width:clamp(120px,24vmin,220px);padding:.35em 1em;border-radius:999px;font-weight:800;font-size:clamp(20px,4.4vmin,38px);color:#fff;background:radial-gradient(circle at 35% 30%,#9dffbf,#2fd16b 55%,#169c48);box-shadow:0 1vmin 0 #0f7a37}
.mo-btn.alt{background:radial-gradient(circle at 35% 30%,#ffe1a8,#ffb03a 55%,#d07d12);box-shadow:0 1vmin 0 #a35e08}
.mo-btn:active{transform:translateY(.6vmin)}
@keyframes mo-bob{50%{transform:translateY(-1.2vmin) scale(1.06)}}
.mo-ask{position:absolute;z-index:6;top:var(--top);left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.4em;white-space:nowrap;background:rgba(255,255,255,.94);border-radius:999px;padding:.12em .9em .12em .7em;font-weight:800;font-size:clamp(20px,4.8vmin,42px);box-shadow:0 .9vmin 0 rgba(42,34,87,.16),0 2vmin 4vmin rgba(42,34,87,.2);max-width:92%}
.mo-ask:active{transform:translateX(-50%) scale(.96)}
.mo-ask .ic{font-size:1.15em;line-height:1}
.mo-ask .dot{width:1em;height:1em;border-radius:50%;background:var(--c,#ccc);box-shadow:inset 0 -.12em .2em rgba(0,0,0,.2)}
`);

  // ---------------------------------------------------------------- shared camera + tracker
  let lastTs = 0;
  const stamp = () => (lastTs = Math.max(lastTs + 1, performance.now()));
  let stream = null, stopTimer = null, landmarkerP = null, landmarker = null, delegate = 'GPU', wantGPU = true, trackerFailed = false;
  async function getCamera() {
    if (stopTimer) { clearTimeout(stopTimer); stopTimer = null; }
    if (stream && stream.getVideoTracks().some((t) => t.readyState === 'live')) return stream;
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } }, audio: false });
    return stream;
  }
  // keep the camera a little after leaving a camera game (the next one starts at once), then switch it off
  function releaseCamera() {
    if (stopTimer) clearTimeout(stopTimer);
    stopTimer = setTimeout(() => { if (stream) stream.getTracks().forEach((t) => t.stop()); stream = null; stopTimer = null; }, 15000);
  }
  // keep the screen on while a camera game runs: the child plays without touching it (often watching a TV the
  // iPad is mirrored to), so auto-lock would otherwise switch the screen, and the camera, off mid-game
  let wakeLock = null, wakeWanted = false;
  async function keepAwake(on) {
    wakeWanted = on;
    try {
      if (on && !wakeLock && 'wakeLock' in navigator && document.visibilityState === 'visible') {
        const l = await navigator.wakeLock.request('screen');
        if (!wakeWanted) { l.release(); return; }
        wakeLock = l;
        l.addEventListener('release', () => { if (wakeLock === l) wakeLock = null; });
      } else if (!on && wakeLock) { const l = wakeLock; wakeLock = null; await l.release(); }
    } catch (e) {}
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
  });
  function loadTracker() {
    if (!landmarkerP) {
      landmarkerP = (async () => {
        const vision = await import(CDN + '/vision_bundle.mjs');
        const files = await vision.FilesetResolver.forVisionTasks(CDN + '/wasm');
        const make = (d) => vision.PoseLandmarker.createFromOptions(files, {
          baseOptions: { modelAssetPath: MODEL, delegate: d },
          runningMode: 'VIDEO', numPoses: MAXP,
          minPoseDetectionConfidence: 0.45, minPosePresenceConfidence: 0.45, minTrackingConfidence: 0.45,
        });
        let lm = null;
        if (wantGPU) { try { lm = await make('GPU'); delegate = 'GPU'; } catch (e) { wantGPU = false; } }
        if (!lm) { lm = await make('CPU'); delegate = 'CPU'; }
        await new Promise((r) => setTimeout(r, 60)); // let the "one moment" message paint first
        try {
          const c = document.createElement('canvas');
          c.width = 320; c.height = 240;
          c.getContext('2d').fillRect(0, 0, 320, 240);
          lm.detectForVideo(c, stamp());
        } catch (e) {}
        landmarker = lm;
        return landmarker;
      })().then((l) => { trackerFailed = false; return l; }).catch((e) => { landmarkerP = null; trackerFailed = true; throw e; });
    }
    return landmarkerP;
  }

  // ---------------------------------------------------------------- one camera game
  function start(g, opts = {}) {
    const wrap = el('div', 'mo-wrap');
    const video = document.createElement('video');
    video.className = 'mo-video';
    video.setAttribute('playsinline', '');
    video.muted = true; video.autoplay = true; video.playsInline = true;
    const cv = el('canvas', 'mo-fx');
    const frame = el('div', 'mo-frame');
    wrap.append(video, cv, frame);
    g.root.prepend(wrap);
    const ctx = cv.getContext('2d');
    const sim = App.Motion.sim;
    let mode = sim ? 'pose' : 'start', W = 1, H = 1, dpr = 1, lastVideoTime = -1, detectMs = 0, skip = 0, errors = 0;
    let fpsAcc = 60, noHandsFor = 0, msgEl = null, msgKind = '', noPersonFor = 0, notFullFor = 0, lastNag = -9999, started = false;

    // motion map (frame difference), works with any camera image
    const small = document.createElement('canvas');
    small.width = GW; small.height = GH;
    const sctx = small.getContext('2d', { willReadFrequently: true });
    let prevGray = null;
    const motion = new Float32Array(GW * GH);

    // state handed to the game every frame
    const S = {
      mode: 'start', ok: false, full: false, W: 1, H: 1, scale: 0, energy: 0,
      hands: [], touches: [], taps: [], pokers: [], head: null, nose: null, sh: null, hip: null, knees: [], ankles: [],
      lm: new Array(33).fill(null), is: {}, events: {}, counts: { jump: 0, clap: 0, flap: 0 }, people: [],
      motionAt, toScreen,
    };

    function layout() {
      const r = wrap.getBoundingClientRect();
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S.W = W; S.H = H;
    }
    // video (normalised, as the camera sees it) → screen (mirrored, like object-fit: cover)
    function cover() {
      const vw = video.videoWidth || 4, vh = video.videoHeight || 3;
      const s = Math.max(W / vw, H / vh);
      return { vw, vh, s, ox: (W - vw * s) / 2, oy: (H - vh * s) / 2 };
    }
    function toScreen(nx, ny) {
      if (sim) return { x: (1 - nx) * W, y: ny * H };
      const c = cover();
      return { x: W - (c.ox + nx * c.vw * c.s), y: c.oy + ny * c.vh * c.s };
    }
    function toVideo(x, y) {
      if (sim) return { nx: 1 - x / W, ny: y / H };
      const c = cover();
      return { nx: (W - x - c.ox) / (c.vw * c.s), ny: (y - c.oy) / (c.vh * c.s) };
    }
    // how much movement there is around a screen point (0..1)
    function motionAt(x, y, r) {
      const a = toVideo(x - r, y - r), b = toVideo(x + r, y + r);
      // mirrored: the motion map is drawn mirrored too, so screen-left is map-left
      const gx0 = Math.max(0, Math.floor((1 - Math.max(a.nx, b.nx)) * GW)), gx1 = Math.min(GW - 1, Math.ceil((1 - Math.min(a.nx, b.nx)) * GW));
      const gy0 = Math.max(0, Math.floor(Math.min(a.ny, b.ny) * GH)), gy1 = Math.min(GH - 1, Math.ceil(Math.max(a.ny, b.ny) * GH));
      let sum = 0, n = 0;
      for (let gy = gy0; gy <= gy1; gy++) for (let gx = gx0; gx <= gx1; gx++) { sum += motion[gy * GW + gx]; n++; }
      return n ? Math.min(1, (sum / n) * 3) : 0;
    }

    // ---- messages for the child (big picture + words) and for the parent (small note)
    function message(kind) {
      if (kind === msgKind) return;
      msgKind = kind;
      if (msgEl) { msgEl.remove(); msgEl = null; }
      if (!kind) return;
      const M = {
        start: { ic: '📷', tx: 'هيا نلعب بالكاميرا!', note: 'للأهل: ضعوا الجهاز على حامل أو طاولة. الكاميرا ترى حركة الطفل فقط، والصورة تبقى على الجهاز ولا تُرسل ولا تُحفظ.', btn: 'ابدأ' },
        loading: { ic: '🪄', tx: 'لحظة… أجهّز السحر' },
        denied: { ic: '🙈', tx: 'الكاميرا مغلقة', note: 'للأهل: اسمحوا للكاميرا من الإعدادات ← Safari ← الكاميرا، ثم اضغطوا «حاول مرة ثانية». أو العبوا باللمس.', btn: 'حاول مرة ثانية', alt: 'العب باللمس' },
        nocam: { ic: '🙈', tx: 'لا توجد كاميرا', note: 'يمكنكم اللعب باللمس.', alt: 'العب باللمس' },
        noperson: { ic: '👋', tx: 'قف أمام الكاميرا!' },
        back: { ic: '🚶', tx: 'ارجع للخلف قليلاً حتى أرى قدميك' },
        hands: { ic: '🙌', tx: 'ارفع يديك لأراهما!' },
        nopose: { ic: '📶', tx: 'أحتاج الإنترنت أول مرة', note: 'للأهل: هذه اللعبة تحمّل أداة تتبّع الحركة مرة واحدة (حوالي ١٥ ميغابايت)، ثم تعمل بدون إنترنت.', btn: 'حاول مرة ثانية', alt: 'العب باللمس' },
      }[kind];
      msgEl = el('div', 'mo-msg', `<div class="ic">${M.ic}</div><div class="tx">${M.tx}</div>${M.note ? `<div class="note">${M.note}</div>` : ''}<div class="row"></div>`);
      const row = msgEl.querySelector('.row');
      if (M.btn) { const b = el('button', 'mo-btn', M.btn); b.addEventListener('click', () => { Sound.tap(); begin(); }); row.append(b); }
      if (M.alt && opts.touch !== false) { const b = el('button', 'mo-btn alt', M.alt); b.addEventListener('click', () => { Sound.tap(); touchMode(); }); row.append(b); }
      if (M.alt && opts.touch === false) msgEl.querySelector('.tx').textContent += ' — هذه اللعبة تحتاج الكاميرا';
      if (kind === 'noperson' || kind === 'back' || kind === 'loading' || kind === 'hands') msgEl.style.pointerEvents = 'none';
      if (kind === 'noperson' || kind === 'back' || kind === 'hands') { msgEl.style.top = '22%'; msgEl.style.padding = '1.4vmin 3vmin'; }
      wrap.append(msgEl);
    }
    function nag(text) {
      const now = performance.now();
      if (now - lastNag < 7000) return;
      lastNag = now;
      g.say(text);
    }

    async function begin() {
      if (sim) { mode = 'pose'; message(''); ready(); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { mode = 'touch'; message('nocam'); return; }
      message('loading');
      try {
        const st = await getCamera();
        if (!g.alive) return;
        video.srcObject = st;
        await video.play().catch(() => {});
        App.Motion._granted = true;
        wrap.classList.remove('nocam');
        mode = 'motion';
        keepAwake(true);
        message('loading');
        // the first time, wait for the body tracker (it loads once, then is instant); never more than 9 s
        const tracked = await Promise.race([loadTracker().then(() => true, () => false), new Promise((r) => setTimeout(() => r(null), 9000))]);
        if (!g.alive) return;
        if (tracked) mode = 'pose';
        else if (tracked === null) loadTracker().then(() => { if (g.alive && mode === 'motion') mode = 'pose'; }).catch(() => {});
        ready();
      } catch (e) {
        if (!g.alive) return;
        mode = 'touch';
        message(e && e.name === 'NotFoundError' ? 'nocam' : 'denied');
      }
    }
    function touchMode() {
      mode = 'touch';
      wrap.classList.add('nocam');
      message('');
      ready();
    }
    function ready() {
      if (!msgKind || msgKind === 'loading' || msgKind === 'start') message('');
      if (!started) { started = true; if (opts.onReady) g.timeout(() => opts.onReady(mode), 0); }
    }

    // ---- touches (fingers work as hands everywhere, and are the only hands in touch mode)
    const touches = new Map();
    const tapQ = []; // every new finger since the last frame, even a tap shorter than a frame
    const tp = (e) => { const r = wrap.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    g.on(wrap, 'pointerdown', (e) => { if (e.target.closest('button')) return; const p = tp(e); touches.set(e.pointerId, { x: p.x, y: p.y, px: p.x, py: p.y, id: 't' + e.pointerId }); tapQ.push({ x: p.x, y: p.y, id: 't' + e.pointerId }); });
    g.on(wrap, 'pointermove', (e) => { const t = touches.get(e.pointerId); if (t) { const p = tp(e); t.x = p.x; t.y = p.y; } });
    const tu = (e) => touches.delete(e.pointerId);
    g.on(wrap, 'pointerup', tu);
    g.on(wrap, 'pointercancel', tu);

    // ---- per-frame tracking
    function updateMotion() {
      if (mode === 'touch' || sim || video.readyState < 2) return;
      sctx.save();
      sctx.translate(GW, 0); sctx.scale(-1, 1);
      sctx.drawImage(video, 0, 0, GW, GH);
      sctx.restore();
      const d = sctx.getImageData(0, 0, GW, GH).data;
      const gray = new Float32Array(GW * GH);
      let tot = 0;
      for (let i = 0; i < GW * GH; i++) {
        gray[i] = d[i * 4] * 0.3 + d[i * 4 + 1] * 0.59 + d[i * 4 + 2] * 0.11;
        const diff = prevGray ? Math.abs(gray[i] - prevGray[i]) : 0;
        const v = diff > 14 ? Math.min(1, (diff - 14) / 50) : 0;
        motion[i] = Math.max(motion[i] * 0.8, v);
        tot += motion[i];
      }
      prevGray = gray;
      S.flow = tot / (GW * GH);
    }
    function detect(now) {
      if (sim) {
        const out = sim(now / 1000);
        rawPoses = !out ? [] : Array.isArray(out[0]) ? out.slice(0, MAXP) : [out];
        fresh = true;
        return;
      }
      if (mode !== 'pose' || !landmarker || video.readyState < 2) { rawPoses = []; fresh = true; return; }
      if (video.currentTime === lastVideoTime) return;
      if (detectMs > 45 && (skip = (skip + 1) % 2)) return;
      lastVideoTime = video.currentTime;
      const t0 = performance.now();
      try {
        const res = landmarker.detectForVideo(video, stamp());
        rawPoses = (res && res.landmarks) || [];
        fresh = true;
        errors = 0;
      } catch (e) {
        if (++errors > 5 && delegate === 'GPU') { landmarkerP = null; landmarker = null; wantGPU = false; mode = 'motion'; loadTracker().then(() => { if (g.alive) mode = 'pose'; }).catch(() => {}); }
      }
      detectMs = detectMs * 0.8 + (performance.now() - t0) * 0.2;
    }

    // ---- people. The tracker sees up to MAXP people. Each keeps its own smoothed points and move detectors
    // (matched frame to frame by where they stand). Games get each person in S.people, and one merged view
    // in S for single-player games: the main player's body, a move by anyone counts, and "still" needs
    // everyone still.
    let rawPoses = [], fresh = false, people = [], nextPid = 1, primaryPid = 0, mStill = 0;
    const vis = (p) => p && p.v > 0.5;
    const SLOT_COLORS = ['#ff4fa0', '#ffa31a', '#7d5cff'];
    function newBody() {
      const used = new Set(people.map((b) => b.P.slot));
      let slot = 0;
      while (used.has(slot)) slot++;
      const pid = nextPid++;
      return {
        pid, sm: new Array(33).fill(null), raw: null, lost: 0,
        st: { prevC: null, base: null, air: false, airT: 0, stillT: 0, clapOpen: false, clapT: 0, flapUp: false, crouched: false, hiT: 0, loT: 0 },
        P: {
          pid, slot, color: SLOT_COLORS[slot % 3], ok: false, full: false, scale: 0, energy: 0, stillT: 0, hands: [], head: null, nose: null,
          sh: null, hip: null, knees: [], ankles: [], lm: new Array(33).fill(null), is: {}, events: {}, counts: { jump: 0, clap: 0, flap: 0 },
        },
      };
    }
    // where a person stands: between the shoulders (else the nose), and their size
    function poseCenter(L) {
      const a = L[11], b = L[12], n = L[0];
      if (a && b) { const q = toScreen(a.x, a.y), r = toScreen(b.x, b.y); return { x: (q.x + r.x) / 2, y: (q.y + r.y) / 2, s: Math.hypot(q.x - r.x, q.y - r.y) }; }
      if (n) { const q = toScreen(n.x, n.y); return { x: q.x, y: q.y, s: 100 }; }
      return null;
    }
    function bodyCenter(b) {
      const a = b.sm[11], c = b.sm[12], n = b.sm[0];
      if (a && c && a.v > 0.3 && c.v > 0.3) return { x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, s: Math.hypot(a.x - c.x, a.y - c.y) };
      return n && n.v > 0.3 ? { x: n.x, y: n.y, s: 100 } : null;
    }
    function matchPeople() {
      const dets = rawPoses.map((L) => ({ L, c: poseCenter(L) })).filter((d) => d.c);
      const pairs = [];
      people.forEach((b) => {
        const c = bodyCenter(b);
        if (c) dets.forEach((d, j) => pairs.push({ b, j, d: Math.hypot(c.x - d.c.x, c.y - d.c.y), lim: Math.max(90, 1.6 * Math.max(c.s, d.c.s)) }));
      });
      pairs.sort((x, y) => x.d - y.d);
      const usedB = new Set(), usedD = new Set();
      pairs.forEach((q) => { if (q.d < q.lim && !usedB.has(q.b) && !usedD.has(q.j)) { usedB.add(q.b); usedD.add(q.j); q.b.raw = dets[q.j].L; q.b.lost = 0; } });
      people.forEach((b) => { if (!usedB.has(b)) b.raw = null; });
      dets.forEach((d, j) => { if (!usedD.has(j) && people.length < MAXP) { const b = newBody(); b.raw = d.L; people.push(b); } });
    }
    function updatePeople(dt) {
      if (fresh) { matchPeople(); fresh = false; }
      people.forEach((b) => { if (!b.raw) b.lost += dt; updateBody(b, dt); });
      people = people.filter((b) => b.lost < 0.8 || b.P.ok);
      // a far-away "person" (a photo on the wall, someone passing far behind) is not a player
      const ok = people.filter((b) => b.P.ok), big = ok.length ? Math.max(...ok.map((b) => b.P.scale)) : 0;
      const live = ok.filter((b) => b.P.scale >= big * 0.3);
      let prim = live.find((b) => b.pid === primaryPid);
      if (!prim && live.length) { prim = live.reduce((a, b) => (b.P.scale > a.P.scale ? b : a)); primaryPid = prim.pid; }
      S.people = live.map((b) => b.P);
      const M = prim ? prim.P : null;
      S.ok = !!M; S.full = !!(M && M.full); S.scale = M ? M.scale : 0;
      S.head = M ? M.head : null; S.nose = M ? M.nose : null; S.sh = M ? M.sh : null; S.hip = M ? M.hip : null;
      S.knees = M ? M.knees : []; S.ankles = M ? M.ankles : []; S.lm = M ? M.lm : new Array(33).fill(null);
      S.hands = [].concat(...live.map((b) => b.P.hands));
      const ev = {};
      live.forEach((b) => Object.keys(b.P.events).forEach((k) => { if (b.P.events[k]) ev[k] = true; }));
      S.events = ev;
      Object.keys(ev).forEach((k) => { if (k in S.counts) S.counts[k]++; });
      const is = {};
      ['air', 'crouch', 'handUp', 'up', 'wide'].forEach((k) => { is[k] = live.some((b) => b.P.is[k]); });
      is.still = live.length > 0 && live.every((b) => b.P.is.still);
      S.is = is;
      S.energy = live.length ? Math.max(...live.map((b) => b.P.energy)) : S.energy * 0.9;
      S.stillT = live.length ? Math.min(...live.map((b) => b.P.stillT || 0)) : 0;
    }
    function updateBody(B, dt) {
      const P = B.P, sm = B.sm, raw = B.raw;
      let { prevC, base, air, airT, stillT, clapOpen, clapT, flapUp, crouched, hiT, loT } = B.st;
      let seen = 0;
      for (let i = 0; i < 33; i++) {
        const r = raw ? raw[i] : null;
        if (!r || (r.visibility != null && r.visibility < 0.35)) { if (sm[i]) sm[i].v *= 0.8; continue; }
        const p = toScreen(r.x, r.y);
        const a = i >= 11 && i <= 22 ? 0.6 : 0.45;
        if (!sm[i] || sm[i].v < 0.3) sm[i] = { x: p.x, y: p.y, vx: 0, vy: 0, v: r.visibility == null ? 1 : r.visibility };
        else {
          const nx = sm[i].x + (p.x - sm[i].x) * a, ny = sm[i].y + (p.y - sm[i].y) * a;
          sm[i].vx = (nx - sm[i].x) / Math.max(dt, 0.008); sm[i].vy = (ny - sm[i].y) / Math.max(dt, 0.008);
          sm[i].x = nx; sm[i].y = ny; sm[i].v = r.visibility == null ? 1 : r.visibility;
        }
        seen++;
      }
      for (let i = 0; i < 33; i++) P.lm[i] = vis(sm[i]) ? sm[i] : null;
      const L = P.lm;
      P.ok = !!(L[11] && L[12]) || !!(L[0] && (L[11] || L[12]));
      const ev = P.events = {};
      if (!P.ok) { P.hands = []; P.head = null; P.full = false; P.is = {}; P.events = {}; P.energy *= 0.9; return; }
      // shoulders, hips, scale
      const ls = L[11], rs = L[12];
      const shMid = ls && rs ? { x: (ls.x + rs.x) / 2, y: (ls.y + rs.y) / 2 } : (ls || rs);
      let sw = ls && rs ? Math.hypot(ls.x - rs.x, ls.y - rs.y) : (L[7] && L[8] ? Math.hypot(L[7].x - L[8].x, L[7].y - L[8].y) * 2.2 : 120);
      sw = Math.max(30, sw);
      P.scale = sw;
      P.sh = { l: ls, r: rs, mid: shMid, w: sw };
      const lh = L[23], rh = L[24];
      const hipMid = lh && rh ? { x: (lh.x + rh.x) / 2, y: (lh.y + rh.y) / 2 } : null;
      P.hip = hipMid ? { l: lh, r: rh, mid: hipMid } : null;
      P.knees = [L[25], L[26]].filter(Boolean);
      P.ankles = [L[27], L[28]].filter(Boolean);
      P.full = !!(hipMid && P.knees.length);
      // head
      const nose = L[0];
      P.nose = nose;
      if (nose) {
        const r = Math.max(sw * 0.42, L[7] && L[8] ? Math.hypot(L[7].x - L[8].x, L[7].y - L[8].y) * 0.75 : 0);
        P.head = { x: nose.x, y: nose.y - r * 0.25, r, tilt: L[2] && L[5] ? Math.atan2(L[2].y - L[5].y, L[2].x - L[5].x) : 0 };
      } else P.head = null;
      // hands: a little beyond the wrist, towards the fingers
      P.hands = [];
      [[15, 19, 'L'], [16, 20, 'R']].forEach(([w, f, id]) => {
        const a = L[w];
        if (!a) return;
        const b = L[f];
        const x = b ? a.x + (b.x - a.x) * 1.2 : a.x, y = b ? a.y + (b.y - a.y) * 1.2 : a.y;
        P.hands.push({ x, y, vx: a.vx, vy: a.vy, speed: Math.hypot(a.vx, a.vy) / sw, id: id + B.pid, side: id, pid: B.pid, slot: P.slot });
      });
      // ---- moves
      // Jumps and crouches are only judged when the hips are visible, and only when the body keeps its
      // size: leaning towards or away from the camera changes the size, a jump does not.
      P.is = P.is || {};
      const torso = hipMid ? Math.max(sw * 0.8, Math.hypot(hipMid.x - shMid.x, hipMid.y - shMid.y)) : sw * 1.5;
      if (hipMid) {
        const hy = hipMid.y, sy = shMid.y;
        const vy = prevC == null ? 0 : (hy - prevC) / Math.max(dt, 0.008);
        prevC = hy;
        if (!base || Math.abs(sw - base.sw) / base.sw > 0.3) base = { hy, sy, sw, knee: P.knees.length ? P.knees.reduce((a, k) => a + k.y, 0) / P.knees.length - hy : null };
        const sizeOk = Math.abs(sw - base.sw) / base.sw < 0.18;
        const hipRise = (base.hy - hy) / torso, shRise = (base.sy - sy) / torso;
        // follow slow drifts while standing calmly
        if (!air && !crouched && Math.abs(vy) < torso * 0.5 && Math.abs(hipRise) < 0.1) {
          const k = Math.min(1, dt * 1.0);
          base.hy += (hy - base.hy) * k; base.sy += (sy - base.sy) * k; base.sw += (sw - base.sw) * k;
          if (P.knees.length) { const kg = P.knees.reduce((a, q) => a + q.y, 0) / P.knees.length - hy; base.knee = base.knee == null ? kg : base.knee + (kg - base.knee) * k; }
        }
        // a wrong standing height (first seen in mid-air, or while crouching) must not last: standing calmly
        // well above it for a while, or well below it with straight legs, means it is stale — move it quickly
        const calm = Math.abs(vy) < torso * 0.5;
        const kgNow = P.knees.length ? P.knees.reduce((a, q) => a + q.y, 0) / P.knees.length - hy : null;
        const straight = kgNow != null && base.knee != null && kgNow >= base.knee * 0.92;
        // legs much straighter than at the baseline: it was taken while crouching, and this is standing up, not a jump
        const unbent = kgNow != null && base.knee != null && kgNow > base.knee * 1.25;
        hiT = calm && !crouched && hipRise > 0.1 ? hiT + dt : Math.max(0, hiT - dt * 2);
        loT = calm && !crouched && straight && hipRise < -0.12 ? loT + dt : Math.max(0, loT - dt * 2);
        if (hiT > (unbent ? 0.3 : 1.2) || loT > 0.35) {
          const k = Math.min(1, dt * 4);
          base.hy += (hy - base.hy) * k; base.sy += (sy - base.sy) * k;
          if (unbent) base.knee += (kgNow - base.knee) * k;
          if (Math.abs(hipRise) < 0.04) { hiT = 0; loT = 0; }
        }
        if (!air && sizeOk && !unbent && hipRise > 0.12 && shRise > 0.09 && vy < -torso * 0.45) { air = true; airT = 0; ev.jump = true; P.counts.jump++; }
        if (air) { airT += dt; if (hipRise < 0.05 || airT > 1.4) air = false; }
        // crouch: hips and shoulders go down together, knees come up towards the hips (when seen)
        let bent = true;
        if (P.knees.length && base.knee != null) { const kg = P.knees.reduce((a, q) => a + q.y, 0) / P.knees.length - hy; bent = kg < base.knee * 0.75; }
        const down = -hipRise, shDown = -shRise;
        const nowCrouch = sizeOk && bent && (crouched ? down > 0.14 : down > 0.24 && shDown > 0.2);
        if (nowCrouch && !crouched) ev.crouch = true;
        crouched = nowCrouch;
      } else {
        air = false; crouched = false; prevC = null; base = null; hiT = 0; loT = 0;
      }
      P.is.air = air;
      P.is.crouch = crouched;
      // arms: only wrists the tracker is sure about
      const sure = (p) => p && p.v > 0.65 ? p : null;
      const wL = sure(L[15]), wR = sure(L[16]);
      const topRef = nose ? nose.y : shMid.y - sw * 0.6;
      // an arm is up when its wrist is above the head, or, when the wrist has left the picture at the top,
      // when its elbow is well above the shoulder
      const armUp = (w, e, s) => !!(w ? w.y < topRef - sw * 0.1 : e && s && e.v > 0.6 && e.y < s.y - sw * 0.35);
      const upL = armUp(wL, L[13], ls), upR = armUp(wR, L[14], rs);
      P.is.handUp = upL || upR;
      P.is.up = upL && upR;
      // arms wide: each wrist well outside its own shoulder, at about shoulder height
      P.is.wide = !!(wL && wR && ls && rs && wL.x < ls.x - sw * 0.55 && wR.x > rs.x + sw * 0.55 &&
        Math.abs(wL.y - ls.y) < sw * 0.75 && Math.abs(wR.y - rs.y) < sw * 0.75);
      if (wL && wR) {
        const d = Math.hypot(wL.x - wR.x, wL.y - wR.y), now = performance.now();
        // clap: hands meet in front of the body (or above the head), coming from apart within a moment;
        // small children clap with small movements
        if (d > sw * 0.65) { clapOpen = true; clapT = now; }
        const my = (wL.y + wR.y) / 2;
        const front = Math.abs((wL.x + wR.x) / 2 - shMid.x) < sw * 1.1 && (!hipMid || my < hipMid.y + sw * 0.3);
        if (clapOpen && d < sw * 0.38 && front && now - clapT < 1200) { clapOpen = false; ev.clap = true; P.counts.clap++; }
        // flap: arms out to the sides and up to about shoulder height, then down again (the arms come in
        // to the body on the way down, so only the way up needs them out)
        const out = ls && rs && wL.x < ls.x - sw * 0.2 && wR.x > rs.x + sw * 0.2;
        if (out && my < shMid.y + sw * 0.05 && !flapUp) flapUp = true;
        if (my > shMid.y + sw * 0.45 && flapUp) { flapUp = false; ev.flap = true; P.counts.flap++; }
      }
      // energy: how much the body moves (0 still … 1 dancing). The tracker's own trembling (bigger, measured
      // against the body, when the child is far away) is taken off each point, so standing still reads as still.
      let sp = 0, n = 0;
      [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26].forEach((i) => {
        const p = L[i];
        if (!p || p.v < 0.6) return;
        sp += Math.max(0, Math.hypot(p.vx, p.vy) / sw - 0.3); n++;
      });
      const e = n ? Math.min(1, sp / n / 1.8) : 0;
      P.energy += (e - P.energy) * Math.min(1, dt * 6);
      // stillness grows while calm, shrinks slowly on a small wobble, and is lost on a real move
      stillT = P.energy < 0.1 ? stillT + dt : P.energy < 0.22 ? Math.max(0, stillT - dt * 1.5) : 0;
      P.is.still = stillT > 0.5;
      P.stillT = stillT;
      Object.assign(B.st, { prevC, base, air, airT, stillT, clapOpen, clapT, flapUp, crouched, hiT, loT });
    }

    // magic glow on the hands so the child sees what is "touching" (each person has their own two colours)
    const HAND_RGB = [['255,140,220', '120,210,255'], ['255,190,80', '110,240,150'], ['190,140,255', '255,120,120']];
    const handRGB = (h) => HAND_RGB[(h.slot || 0) % 3][h.side === 'R' ? 1 : 0];
    const trail = [];
    function drawHands(now) {
      if (opts.hands === false) return;
      S.pokers.forEach((h) => {
        if (h.touch) return;
        trail.push({ x: h.x, y: h.y, t: now, c: handRGB(h) });
      });
      while (trail.length && now - trail[0].t > 380) trail.shift();
      trail.forEach((p) => {
        const k = 1 - (now - p.t) / 380;
        ctx.fillStyle = `rgba(${p.c},${0.35 * k})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, 6 + 16 * k, 0, Math.PI * 2); ctx.fill();
      });
      S.pokers.forEach((h) => {
        if (h.touch) return;
        const r = Math.max(22, S.scale * 0.22);
        const gr = ctx.createRadialGradient(h.x, h.y, 0, h.x, h.y, r * 1.6);
        gr.addColorStop(0, 'rgba(255,255,255,.95)');
        gr.addColorStop(0.35, `rgba(${handRGB(h)},.7)`);
        gr.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(h.x, h.y, r * 1.6, 0, Math.PI * 2); ctx.fill();
      });
    }
    // with only motion (tracker not ready / unavailable): the strongest moving spots act as hands
    function motionPokers() {
      const out = [];
      const used = new Uint8Array(GW * GH);
      for (let k = 0; k < 3; k++) {
        let best = 0.35, bi = -1;
        for (let i = 0; i < GW * GH; i++) if (!used[i] && motion[i] > best) { best = motion[i]; bi = i; }
        if (bi < 0) break;
        const gx = bi % GW, gy = Math.floor(bi / GW);
        for (let y = Math.max(0, gy - 6); y <= Math.min(GH - 1, gy + 6); y++) for (let x = Math.max(0, gx - 6); x <= Math.min(GW - 1, gx + 6); x++) used[y * GW + x] = 1;
        const p = toScreen(1 - (gx + 0.5) / GW, (gy + 0.5) / GH);
        out.push({ x: p.x, y: p.y, id: 'm' + k, speed: best, motion: true });
      }
      return out;
    }

    g.loop((dt, now) => {
      if (!g.alive) return;
      ctx.clearRect(0, 0, W, H);
      if (mode === 'start' || mode === 'loading') return;
      updateMotion();
      detect(now);
      if (mode === 'pose') updatePeople(dt);
      else { people = []; S.people = []; S.ok = false; S.events = {}; S.hands = []; S.energy += ((S.flow || 0) * 4 - S.energy) * Math.min(1, dt * 4); S.is = {}; mStill = S.energy < 0.12 ? mStill + dt : 0; S.is.still = mStill > 0.5; S.stillT = mStill; }
      S.mode = mode;
      S.touches = [...touches.values()].map((t) => ({ x: t.x, y: t.y, id: t.id, touch: true, speed: 1 }));
      S.taps = tapQ.splice(0);
      S.pokers = (mode === 'pose' ? S.hands : mode === 'motion' ? motionPokers() : []).concat(S.touches);
      // the camera stops when the app goes to the background: offer to start it again
      if (!sim && (mode === 'pose' || mode === 'motion') && (!stream || !stream.active)) { mode = 'start'; message('start'); return; }
      if (opts.needPose && mode === 'motion') message(trackerFailed ? 'nopose' : 'loading');
      else if (mode === 'pose' && (msgKind === 'loading' || msgKind === 'nopose')) message('');
      // guidance
      if (mode === 'pose') {
        noPersonFor = S.ok ? 0 : noPersonFor + dt;
        const wantBody = typeof opts.body === 'function' ? !!opts.body() : !!opts.body;
        notFullFor = !wantBody || S.full || !S.ok ? 0 : notFullFor + dt;
        noHandsFor = opts.body || opts.hands === false || !S.ok || S.hands.length ? 0 : noHandsFor + dt;
        if (noPersonFor > 1.6) { message('noperson'); nag('قف أمام الكاميرا!'); }
        else if (notFullFor > 2.5) { message('back'); nag('ارجع للخلف قليلاً!'); }
        else if (noHandsFor > 3.5) { message('hands'); nag('ارفع يديك لأراهما!'); }
        else if (msgKind === 'noperson' || msgKind === 'back' || msgKind === 'hands') message('');
      }
      if (opts.onFrame) opts.onFrame(dt, S, ctx, now);
      drawHands(now);
      // diagnostics (App.Motion.debug = true): skeleton, timings and recognised moves, plus a log
      fpsAcc = fpsAcc * 0.9 + (dt > 0 ? 1 / dt : 0) * 0.1;
      if (App.Motion.debug) {
        const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28], [0, 2], [0, 5], [2, 7], [5, 8]];
        ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,255,170,.9)';
        S.people.forEach((Q) => {
          ctx.strokeStyle = Q.color;
          BONES.forEach(([a, b]) => { const p = Q.lm[a], q = Q.lm[b]; if (p && q) { ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); } });
          ctx.fillStyle = '#ffffff';
          Q.lm.forEach((p) => { if (p) { ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill(); } });
        });
        const flags = Object.keys(S.is || {}).filter((k) => S.is[k]).join(' ');
        const lines = [
          `mode ${mode}  tracker ${delegate}${trackerFailed ? ' FAILED' : ''}  fps ${fpsAcc.toFixed(0)}  detect ${detectMs.toFixed(0)}ms`,
          `people ${S.people.length}  full ${S.full ? 'yes' : 'no'}  hands ${S.hands.length}  scale ${Math.round(S.scale || 0)}  energy ${(S.energy || 0).toFixed(2)}  flow ${(S.flow || 0).toFixed(3)}`,
          `now: ${flags || '-'}   jumps ${S.counts.jump}  claps ${S.counts.clap}  flaps ${S.counts.flap}`,
        ];
        ctx.font = '600 14px ui-monospace, Menlo, monospace';
        ctx.fillStyle = 'rgba(0,0,0,.6)';
        ctx.fillRect(8, H - 74, Math.min(W - 16, 640), 66);
        ctx.fillStyle = '#9fffd0';
        lines.forEach((l, i) => ctx.fillText(l, 16, H - 54 + i * 20));
      }
      if (App.Motion.log) {
        const L = App.Motion.log;
        L.push({ t: Math.round(now), mode, ok: S.ok, full: S.full, hands: S.hands.length, e: +(S.energy || 0).toFixed(2), dm: Math.round(detectMs), fps: Math.round(fpsAcc), is: Object.keys(S.is || {}).filter((k) => S.is[k]).join(','), ev: Object.keys(S.events || {}).join(','), msg: msgKind, n: S.people.length });
        if (L.length > 3000) L.splice(0, L.length - 3000);
      }
    });

    layout();
    g.onResize(layout);
    const prev = g.cleanup;
    g.cleanup = () => { if (prev) prev(); video.srcObject = null; keepAwake(false); if (!sim) releaseCamera(); };

    // first time: a big start button (also needed so iOS asks for the camera from a tap)
    if (sim) { wrap.classList.add('nocam'); begin(); }
    else if (App.Motion._granted && stream) begin();
    else { mode = 'start'; message('start'); g.say('هيا نلعب بالكاميرا!'); }

    // what is on the screen now, as a picture: the mirror view and what the game painted over it (null without a camera)
    function shot() {
      if (mode !== 'pose' && mode !== 'motion') return null;
      const k = el('canvas'), c = k.getContext('2d'); k.width = cv.width; k.height = cv.height;
      if (sim) { c.fillStyle = '#5b3fa8'; c.fillRect(0, 0, k.width, k.height); } else {
        const q = cover(); c.save(); c.setTransform(-dpr, 0, 0, dpr, W * dpr, 0); c.drawImage(video, q.ox, q.oy, q.vw * q.s, q.vh * q.s); c.restore();
      }
      c.drawImage(cv, 0, 0);
      return k;
    }

    const api = {
      S, ctx, wrap, video, shot, get dpr() { return dpr; },
      get mode() { return mode; },
      toScreen,
      message,
    };
    App.Motion.last = api;
    return api;
  }

  App.Motion = { start, sim: null, debug: false, log: null, _granted: false, loadTracker, get delegate() { return delegate; } };
})();
