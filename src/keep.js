/* عالم الصغار — what stays on this device: the child's pictures and the parents' recordings (IndexedDB).
   Nothing in here is ever sent anywhere. Without a database (private browsing) things last until the app is closed. */
(function () {
  const NAME = 'kids-world', STORES = ['works', 'thumbs', 'pics', 'sounds'];
  const MAX = 300, BIG = 1280, SMALL = 440; // pictures in the album; the longer side of a picture and of its small copy

  // ---------- the database: get, put, del, all ----------
  const ram = Object.fromEntries(STORES.map((s) => [s, new Map()]));
  let opening = null, broken = false;
  function open() {
    if (!opening) {
      opening = new Promise((ok, no) => {
        const r = indexedDB.open(NAME, 1);
        r.onupgradeneeded = () => STORES.forEach((s) => { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); });
        r.onsuccess = () => {
          const d = r.result, lost = () => { opening = null; };
          d.onversionchange = () => { d.close(); lost(); };
          d.onclose = lost;
          ok(d);
        };
        r.onerror = () => no(r.error);
        setTimeout(() => no(new Error('no answer')), 4000);
      });
      opening.catch(() => { opening = null; });
    }
    return opening;
  }
  const once = async (store, mode, ask) => {
    const d = await open();
    return new Promise((ok, no) => {
      const t = d.transaction(store, mode), r = ask(t.objectStore(store));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => no(t.error || r.error);
    });
  };
  // iOS closes the connection of an app that was in the background: open it again and ask once more
  async function run(store, mode, ask, instead) {
    if (!broken) {
      for (let i = 0; i < 2; i++) {
        try { return await once(store, mode, ask); } catch (e) {
          opening = null;
          if (e && e.name === 'QuotaExceededError') throw e;
        }
      }
      if (!window.indexedDB) broken = true;
    }
    return instead(ram[store]);
  }
  const get = (s, k) => run(s, 'readonly', (o) => o.get(k), (m) => m.get(k));
  const put = (s, k, v) => run(s, 'readwrite', (o) => o.put(v, k), (m) => { m.set(k, v); });
  const del = (s, k) => run(s, 'readwrite', (o) => o.delete(k), (m) => { m.delete(k); });
  const all = (s) => run(s, 'readonly', (o) => o.getAll(), (m) => [...m.values()]);

  // ---------- pictures ----------
  // works: { id, t: time, g: game, w, h, fav }  ·  thumbs: a small copy as a data URL  ·  pics: the JPEG itself
  let list = null, loading = null, seq = 0;
  const load = () => {
    if (!loading) loading = all('works').catch(() => []).then((a) => { const have = new Set((list || []).map((w) => w.id)); list = (list || []).concat((a || []).filter((w) => !have.has(w.id))).sort((x, y) => y.t - x.t); });
    return loading.then(() => list); // the list as it is now, also after something was deleted
  };
  const newId = () => Date.now().toString(36) + (seq++ % 1296).toString(36).padStart(2, '0');
  function shrink(src, side) {
    const k = Math.min(1, side / Math.max(src.width, src.height)), cv = document.createElement('canvas');
    cv.width = Math.max(1, Math.round(src.width * k)); cv.height = Math.max(1, Math.round(src.height * k));
    const c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, cv.width, cv.height);
    return cv;
  }
  const bytes = (cv, q) => new Promise((ok) => {
    const old = () => { const s = atob(cv.toDataURL('image/jpeg', q).split(',')[1]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); ok(a.buffer); };
    try { cv.toBlob((b) => (b ? b.arrayBuffer().then(ok, old) : old()), 'image/jpeg', q); } catch (e) { old(); }
  });
  // the picture on the canvas goes into the album; the same id again replaces it. The copy is made at once, so the caller may go on painting.
  function save({ canvas, game, id = newId() }) {
    const big = shrink(canvas, BIG), thumb = shrink(big, SMALL).toDataURL('image/jpeg', 0.8);
    const w = { id, t: Date.now(), g: game, w: big.width, h: big.height, fav: 0 };
    fresh.set(id, thumb);
    const done = load().then(async () => {
      const i = list.findIndex((x) => x.id === id);
      if (i >= 0) { w.fav = list[i].fav; list.splice(i, 1); }
      list.unshift(w);
      Keep.changed();
      const jpg = await bytes(big, 0.84);
      for (let k = 0; ; k++) {
        try { await put('pics', id, jpg); await put('thumbs', id, thumb); await put('works', id, w); break; } catch (e) { if (k > 2 || !(await drop(12))) return null; } // the device is full: the oldest ones make room
      }
      if (list.length > MAX) await drop(list.length - MAX);
      return w;
    }).catch(() => null);
    done.id = id;
    return wait(done);
  }
  // everything that is still on its way into the database; settled() → when all of it has arrived
  const under = new Set(), wait = (p) => { under.add(p); const off = () => under.delete(p); p.then(off, off); return p; };
  const settled = async () => { while (under.size) await Promise.all([...under].map((p) => p.catch(() => {}))); };
  // the oldest pictures without a heart go first
  async function drop(n) {
    const old = list.filter((w) => !w.fav).slice(1).slice(-n);
    for (const w of old) await remove(w.id);
    return old.length;
  }
  async function remove(id) {
    await load();
    list = list.filter((w) => w.id !== id);
    fresh.delete(id);
    Keep.changed();
    for (const s of ['works', 'thumbs', 'pics']) await del(s, id).catch(() => {});
  }
  async function fav(id, on) {
    const w = (await load()).find((x) => x.id === id);
    if (w) { w.fav = on ? 1 : 0; await put('works', id, w).catch(() => {}); }
  }
  const fresh = new Map(); // small copies of this session, shown without asking the database
  const thumb = async (id) => { if (!fresh.has(id)) fresh.set(id, await get('thumbs', id).catch(() => '')); return fresh.get(id) || ''; };
  const pic = async (id) => { const b = await get('pics', id).catch(() => null); return b ? new Blob([b], { type: 'image/jpeg' }) : null; };

  // ---------- recordings: name → Blob (a small WAV or MP3 file) ----------
  const sounds = new Map();
  const sound = {
    async get(k) { if (!sounds.has(k)) { const b = await get('sounds', k).catch(() => null); sounds.set(k, b ? new Blob([b]) : null); } return sounds.get(k); },
    async set(k, blob) { sounds.set(k, blob); await put('sounds', k, await blob.arrayBuffer()); }, // bytes: some iOS versions lose Blobs
    async del(k) { sounds.set(k, null); await del('sounds', k); },
  };

  const Keep = (App.Keep = { load, save, remove, fav, thumb, pic, sound, newId, settled, changed: () => {}, get list() { return list || []; }, db: { get, put, del, all } });

  // a drawing given as SVG text, painted on a canvas of w×h → promise
  App.svgPic = (svg, w, h, back) => new Promise((ok, no) => {
    const im = new Image();
    im.onload = () => {
      const cv = document.createElement('canvas'), c = cv.getContext('2d'); cv.width = w; cv.height = h;
      if (back) back(c, w, h);
      const k = Math.min(w / im.width, h / im.height); c.drawImage(im, (w - im.width * k) / 2, (h - im.height * k) / 2, im.width * k, im.height * k);
      ok(cv);
    };
    im.onerror = no;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });

  // ---------- the picture a child is making in a game ----------
  // const W = g.work(paint): paint() returns a canvas with the finished picture, or a promise of one. W.touch() after every change; the
  // picture is kept when the game is left, when the app goes to the background and before a new sheet (W.next()), as one and the same work.
  App.Game.prototype.work = function (paint) {
    let id = null, dirty = false, last = null;
    const g = this, W = {
      get dirty() { return dirty; },
      touch() { dirty = true; },
      save() { // → the canvas (or its promise) when there was something new
        if (!dirty) return null;
        dirty = false;
        const mine = (id = id || newId());
        const done = (cv) => { if (!cv || !cv.width || !cv.height) return null; if (id === mine) last = cv; save({ canvas: cv, game: g.def.id, id: mine }); return cv; };
        try { const p = paint(); return p && p.then ? wait(p.then(done).catch(() => null)) : done(p); } catch (e) { console.error(e); return null; }
      },
      next() { const cv = W.save(); id = null; last = null; W.paid = false; return cv; },
      get last() { return last; },
      get id() { return id; },
      paid: false, // has this sheet earned its sticker?
    };
    g.on(document, 'visibilitychange', () => { if (document.hidden) W.save(); });
    g.on(window, 'pagehide', () => W.save());
    g.works = W;
    return W;
  };
})();
