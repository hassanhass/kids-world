/* عالم الصغار — the child who plays here: a boy or a girl, the name, the doll that looks like the child, and the parents' own voice.
   Arabic speaks differently to a boy and to a girl. The games are written for a boy and the girls' section for a girl:
   App.Who.fix(text) turns any Arabic sentence, spoken or on the screen, into the form for the child of this device.
   (tools/who.mjs runs this file, too, to find out which voice clips are needed.) */
(function () {
  const App = window.App;

  // ---------- words: for a boy = for a girl  («<» only from the girl's form to the boy's, «>» only the other way) ----------
  const WORDS = `
ابحث=ابحثي ابدأ=ابدئي اتبع=اتبعي اتّصل=اتّصلي اجلس=اجلسي اجمع=اجمعي احضن=احضني احضنه=احضنيه احفر=احفري اختر=اختاري اخلط=اخلطي ادفع=ادفعي ارجع=ارجعي
ارسم=ارسمي ارفع=ارفعي ارقص=ارقصي اركض=اركضي ارمِ=ارمي ازرع=ازرعي استعدّ=استعدّي استمرّ=استمرّي استمع=استمعي اسحب=اسحبي اسحبه=اسحبيه
اسقِ=اسقي اسكب=اسكبي اسكبهما=اسكبيهما اسمع=اسمعي اشطف=اشطفي اصطد=اصطادي اصنع=اصنعي اضرب=اضربي اضغط=اضغطي اضغطه=اضغطيه اضغطني=اضغطيني
اعزف=اعزفي اغسل=اغسلي اغسلها=اغسليها افتح=افتحي افرك=افركي افقع=افقعي افقعها=افقعيها اقطف=اقطفي اقفز=اقفزي اقلب=اقلبي التقط=التقطي امسح=امسحي
انزل=انزلي انطلق=انطلقي انظر=انظري انفخ=انفخي اهدأ=اهدئي العب=العبي المس=المسي المسني>المسيني أحضر=أحضري أسرع>أسرعي أضئ=أضيئي أضف=أضيفي
أطعم=أطعمي أطعمه=أطعميه أطفئ=أطفئي أعطِ=أعطي أعطه=أعطيه أكمل=أكملي ألبسه=ألبسيه أيقظ=أيقظي جرّب=جرّبي جرّبه=جرّبيه جفّف=جفّفي جفّفه=جفّفيه
حاول=حاولي حرّك=حرّكي خذ=خذي خذها=خذيها دغدغ=دغدغي دوّرها<دوّريها ذُق=ذوقي راقب=راقبي رتّب=رتّبي ركّب=ركّبي زيّن=زيّني زيّنه=زيّنيه زيّنها=زيّنيها
ساعد=ساعدي ساعدها=ساعديها ساعده=ساعديه شاهد=شاهدي صفّق=صفّقي صوّرني=صوّريني ضع=ضعي ضعها=ضعيها ضعه=ضعيه طِر=طيري عانق=عانقي عدّ=عدّي عدّه=عدّيه عدّها=عدّيها
غنّ=غنّي فاجئني=فاجئيني فرقع=فرقعي رفرف=رفرفي قرّب=قرّبي قف=قفي قل=قولي قلّد=قلّدي قلّدني=قلّديني لبّس<لبّسي لبّسه=لبّسيه لوّن<لوّني لوّنها<لوّنيها مرّ<مرّي
مشّط=مشّطي مشّطه=مشّطيه نظّف=نظّفي نظّفه=نظّفيه نظّفها=نظّفيها نوّمه=نوّميه هات=هاتي هزّ=هزّي هزّها=هزّيها تعال=تعالي تفضّل=تفضّلي تذكّر=تذكّري تكلّم=تكلّمي اقترب=اقتربي ابتسم=ابتسمي
لتأخذ<لتأخذي لتخيط<لتخيطي لتضع<لتضعي لتطفئها<لتطفئيها لتقدّمها<لتقدّميها لتقلب<لتقلبي لتكسرها<لتكسريها لتلتقط<لتلتقطي لتملأها<لتملئيها تحبّ<تحبّين تصبح<تصبحين
لتلتقطها>لتلتقطيها لتفتحها>لتفتحيها لتفتح>لتفتحي لتكتشفه>لتكتشفيه لتصنع>لتصنعي لتطلق>لتطلقي لتغيّر>لتغيّري لتملأ>لتملئي لتركض>لتركضي لتقفز>لتقفزي لتنطلق>لتنطلقي
اربح=اربحي اشرب=اشربي اضحك=اضحكي أضحك=أضحكي أرسل=أرسلي أغمض=أغمضي امشِ=امشي دُر>دُوري مرّر=مرّري لتلوّنه>لتلوّنيه المسها=المسيها توقظ=توقظي وعدّ>وعدّي ادهن=ادهني اقطع=اقطعي رشّ=رشّي صُبّ=صُبّي أبعد=أبعدي أخرج=أخرجي انشر=انشري اشفط=اشفطي أعطها=أعطيها تمهّل=تمهّلي لتسمع>لتسمعي تسمع>تسمعين ترى>ترين تحبه>تحبّينه
بطل=بطلة شاطر=شاطرة خبّاز<خبّازة مصمّم<مصمّمة مصفّف<مصفّفة طبيب<طبيبة دكتور<دكتورة`;
  // whole sentences that are different (without the mark at the end): for a girl …
  const GIRL = `
كن صغيراً مثل الفأر=كوني صغيرةً مثل الفأر
انزل للأسفل واجلس صغيراً=انزلي للأسفل واجلسي صغيرةً
ابحث وجد=ابحثي وجِدي
اعزف كما تحب=اعزفي كما تحبّين
اعزف أي لون تحبه=اعزفي أيّ لون تحبّينه
أنت تستطيع=أنتِ تستطيعين
أنت تعرف الطقس=أنتِ تعرفين الطقس
تصبح على خير=تصبحين على خير
صياد ماهر=صيّادة ماهرة
عازف رائع=عازفة رائعة
أنت عازف رائع=أنتِ عازفة رائعة
وجدت كل الحيوانات=وجدتِ كل الحيوانات
وجدت الصوص=وجدتِ الصوص
وجدتني=وجدتِني
رتبت كل الفواكه والخضار=رتّبتِ كل الفواكه والخضار
نظفت النافذة=نظّفتِ النافذة
اتصلت بأصدقائك=اتّصلتِ بأصدقائكِ
تذكر الألوان=تذكّري الألوان
أحسنت=أحسنتِ
أنهيت رحلة اليوم=أنهيتِ رحلة اليوم
أتممت خمس مهمات=أتممتِ خمس مهمات
هل وجدته=هل وجدتِه
هل فعلتها=هل فعلتِها
هل أنت ولد أم بنت=هل أنتَ ولد أم بنت
أنا أسرع منك=أنا أسرع منكِ
قال الأرنب أنا أسرع منك=قال الأرنب أنا أسرع منكِ
أنت لست جدتي=أنتَ لستَ جدتي
أنت الذئب=أنتَ الذئب
أنت صغير جداً=أنتَ صغير جداً
أنت أفضل صديق=أنتَ أفضل صديق
بطل خارق=بطلة خارقة
ابن بالأشكال=ابني بالأشكال
دور الملابس بإصبعك=دوّري الملابس بإصبعكِ
زين الكعكة كما تحب=زيّني الكعكة كما تحبّين
ضع إصبعك هنا لتسير=ضعي إصبعكِ هنا لتسيري
أنت تكتب=أنتِ تكتبين
كاتب صغير=كاتبة صغيرة
أفضل مساعد=أفضل مساعِدة
اشتريت كل شيء=اشتريتِ كل شيء
جربت كل شيء=جرّبتِ كل شيء
أنت عالم صغير=أنتِ عالِمة صغيرة
عالم صغير=عالِمة صغيرة
أنت مكتشف رائع=أنتِ مكتشفة رائعة
بنيت ثلاثة أشياء=بنيتِ ثلاثة أشياء
أنت مهندس رائع=أنتِ مهندسة رائعة
مهندس صغير=مهندسة صغيرة
أنت سائق ماهر=أنتِ سائقة ماهرة
سائق ماهر=سائقة ماهرة
أنت رائد فضاء رائع=أنتِ رائدة فضاء رائعة
رائد فضاء صغير=رائدة فضاء صغيرة
شكراً يا رائد الفضاء=شكراً يا رائدة الفضاء
أمهر بائع كيك=أمهر بائعة كيك
أحسنت يا أمهر خباز=أحسنتِ يا أمهر خبّازة
شكراً يا أمهر خباز=شكراً يا أمهر خبّازة
أحسنت البناء=أحسنتِ البناء`;
  // (the last ones are said to somebody in a story: they stay as they are)
  // … and for a boy in the girls' section
  const BOY = `
أسرعي إلى البيت يا سندريلا=أسرعي إلى البيت يا سندريلا
دوري المضرب=دوّر المضرب
طيري يا فراشة=طيري يا فراشة
أنا أسرع منك=أنا أسرع منكِ
أهلاً بك في بيتنا=أهلاً بكِ في بيتنا
حتى أراك جيداً=حتى أراكِ جيداً
وقالت ما أكبر أذنيك يا جدتي=وقالت: ما أكبر أذنيكِ يا جدتي
ما أكبر أذنيك يا جدتي=ما أكبر أذنيكِ يا جدتي
وما أكبر عينيك=وما أكبر عينيكِ
وما أكبر فمك=وما أكبر فمكِ
أنت ملكة البحر=أنتَ ملك البحر
أنت أميرة الجليد=أنتَ أمير الجليد
أنت مصففة شعر رائعة=أنتَ مصفّف شعر رائع
أنقذت السلحفاة=أنقذتَ السلحفاة
وجدت العظمة المكسورة=وجدتَ العظمة المكسورة`;
  // words that end in «you»: only the last vowel changes
  const YOU = new Set(`أنت لك بك منك معك إليك عليك عندك فضلك أحبك أعطتك يدك يديك بيدك بيديك رأسك أنفك أذنك بطنك ركبتك كتفك قدميك بقدميك فمك بفمك إصبعك بإصبعك
جناحيك بجناحيك مكانك أمامك حيوانك رقصتك بأصدقائك يشبهك تشبهك اسمك صوتك ملصقك ألبومك رحلتك صديقك بيتك نفسك وقتك زهرتك
حديقتك كعكتك سيارتك لمساعدتك أعجبتك أراك مهلك حذاءك كفك بكفك أذنيك عينيك بجانبك ساعدك كلامك`.split(/\s+/));

  const strip = (s) => s.replace(/[ً-ْٰـ]/g, '');
  const RUN = /[ء-ْٰـ]+(?:[ \u00a0]+[ء-ْٰـ]+)*/g, WORD = /[ء-ْٰـ]+/g;
  const MAP = { f: new Map(), m: new Map() }, ALL = { f: new Map(), m: new Map() };
  WORDS.trim().split(/\s+/).forEach((p) => {
    const [, m, how, f] = /^(.+?)([=<>])(.+)$/.exec(p);
    if (how !== '<') MAP.f.set(strip(m), f);
    if (how !== '>') MAP.m.set(strip(f), m);
  });
  [[GIRL, ALL.f], [BOY, ALL.m]].forEach(([t, all]) => t.trim().split('\n').forEach((l) => { const i = l.indexOf('='); all.set(strip(l.slice(0, i)), l.slice(i + 1)); }));

  function word(w, ws, i, g) {
    const k = ws[i], next = ws[i + 1] || '';
    // «لوّن الحرف» colours the letter, «لون أحمر» is a colour; «وصّل كل صورة» joins, «وصل الضفدع» has arrived
    if (g === 'f' && i === 0 && k === 'لون' && /^ال/.test(next)) return 'لوّني';
    if (g === 'f' && i === 0 && k === 'وصل' && /^(كل|الخطوط)$/.test(next)) return 'وصّلي';
    if (k === 'ركب' && !/ّ/.test(w)) return w; // «ركّب الصورة» puts together, «ركب الدب» got on
    const and = k[0] === 'و' && k.length > 3 ? k.slice(1) : '';
    const m = MAP[g].get(k);
    if (m) return m;
    if (and && MAP[g].has(and)) return 'و' + MAP[g].get(and);
    if (YOU.has(k) || YOU.has(and)) {
      if (g === 'f') return w.replace(/[َُِ]$/, '') + 'ِ';
      if (/ِ$/.test(w)) return w.slice(0, -1) + 'َ';
    }
    return w;
  }
  function run(t, g) {
    const key = strip(t).replace(/[ \u00a0]+/g, ' '), all = ALL[g].get(key);
    if (all) return all;
    const ws = key.split(' ');
    let i = 0;
    return t.replace(WORD, (w) => word(w, ws, i++, g));
  }
  const memo = new Map();
  function fix(text, g = me.g) {
    if (!g || !text || !/[ء-ي]/.test(text)) return text;
    const k = g + text;
    if (memo.has(k)) return memo.get(k);
    const r = String(text).replace(RUN, (t) => run(t, g));
    if (memo.size > 3000) memo.clear();
    memo.set(k, r);
    return r;
  }

  // ---------- the profile ----------
  const me = Object.assign({ g: '', look: 0, name: '', en: '', asked: false }, App.store ? App.store.get('who', {}) : {});
  // is this clip («clause», or «clause#f» where only a vowel differs) one that this child will hear?
  const need = (c, files) => {
    const i = c.indexOf('#');
    if (!me.g) return true;
    if (i >= 0) return c.slice(i + 1) === me.g;
    return !files[c + '#' + me.g] && strip(fix(c)).replace(/[^؀-ۿ\s!?.…]/g, ' ').replace(/\s+/g, ' ').trim() === c;
  };
  const Who = (App.Who = { me, fix, strip, need });
  if (!App.el) return; // tools/who.mjs needs the words only

  const { el, pick, Sound, Voice, FX, store } = App;
  const keep = () => store.set('who', me);
  const GOOD = { m: ['أحسنت!', 'رائع!', 'ممتاز!', 'شاطر!', 'برافو!', 'يا سلام!', 'أنت بطل!', 'عمل جميل!'], f: ['أحسنتِ!', 'رائعة!', 'ممتازة!', 'شاطرة!', 'برافو!', 'يا سلام!', 'أنتِ بطلة!', 'عمل جميل!'] };
  // praise that fits the child; as long as nobody has said who it is, the girls' section speaks to a girl
  Who.cheers = (def) => GOOD[me.g || (def && def.cat === 'girls' ? 'f' : 'm')];

  // the four dolls to choose from
  const shirt = (...a) => App.Doll.shirt(...a), item = (k, n) => App.Doll.item(k, n);
  const LOOKS = {
    m: [
      () => ({ boy: 1, skin: 'fair', eyes: '#6b4226', hair: { color: '#4a2f22', length: 0, fringe: 'side' }, wear: { dress: shirt('#5fb7ff', '#3f5fa8', 'rocket'), shoes: { type: 'sneaker', a: '#ff5f6d' } } }),
      () => ({ boy: 1, skin: 'warm', eyes: '#4a3020', hair: { color: '#2b1d1a', length: 0, fringe: 'bangs' }, wear: { dress: shirt('#ffcf4a', '#3f8f7a', 'stripes', '#ff9a3d'), shoes: { type: 'sneaker', a: '#3f8fd0' } } }),
      () => ({ boy: 1, skin: 'fair', eyes: '#3f7fbf', hair: { color: '#d9a04a', length: 0, fringe: 'side' }, wear: { dress: shirt('#b8a2ff', '#5a4f9a', 'rocket', '#ffe27a', { shorts: 1 }), shoes: { type: 'sneaker', a: '#ffb02e' } } }),
      () => ({ boy: 1, skin: 'deep', eyes: '#4a2c1a', hair: { color: '#17110f', length: 0, fringe: 'bangs' }, wear: { dress: shirt('#ff7a6b', '#4a5f9a', 'star'), shoes: { type: 'sneaker', a: '#3fae8f' } } }),
    ],
    f: [
      () => ({ skin: 'fair', eyes: '#7a4a2c', hair: { color: '#7a4a2c', fringe: 'bangs' }, wear: { dress: item('dress', 'sun'), shoes: item('shoes', 'pink'), head: item('head', 'bow') } }),
      () => ({ skin: 'tan', eyes: '#6b4226', hair: { color: '#33242f', fringe: 'curtain' }, wear: { dress: item('dress', 'dots'), shoes: item('shoes', 'gold') } }),
      () => ({ skin: 'warm', eyes: '#3f7fbf', hair: { color: '#e2a94f', fringe: 'side' }, wear: { dress: item('dress', 'snow'), shoes: item('shoes', 'boots') } }),
      () => ({ skin: 'deep', eyes: '#5b3a26', hair: { color: '#3a2530', fringe: 'curtain' }, wear: { dress: item('dress', 'rainbow'), shoes: item('shoes', 'gold'), head: item('head', 'wreath') } }),
    ],
  };
  Who.LOOKS = LOOKS;
  Who.look = (g, i) => new App.Doll(LOOKS[g][((i % 4) + 4) % 4]());
  Who.doll = () => Who.look(me.g || 'm', me.look); // the child on the map of today's trip, in the goodbye …

  // ---------- the parents' voice and the name ----------
  // sounds kept on this device (App.Keep.sound): my-name, my-good-0…2, my-bye = recorded by the parents; name-ar, name-en = a clip that came with the app
  const bufs = new Map();
  async function sound(key) { // → an AudioBuffer, or null
    if (bufs.has(key)) return bufs.get(key);
    const blob = await App.Keep.sound.get(key).catch(() => null);
    if (!blob) { bufs.set(key, null); return null; }
    const c = Sound.ensure(), ab = await blob.arrayBuffer();
    const buf = c ? await new Promise((res) => { try { c.decodeAudioData(ab, res, () => res(null)); } catch (e) { res(null); } }) : null;
    if (buf) bufs.set(key, buf);
    return buf;
  }
  Who.sound = sound;
  Who.forget = (key) => bufs.delete(key);
  const ready = async () => { for (const k of ['my-name', 'my-bye', 'my-good-0', 'my-good-1', 'my-good-2', 'name-ar', 'name-en']) await sound(k); };
  const have = (k) => bufs.get(k) || null;
  const nameNow = () => have('my-name') || have(App.lang === 'en' ? 'name-en' : 'name-ar');
  Who.nameSound = nameNow;
  // what is heard after a sentence of praise: now and then the name, now and then the mother or the father
  let turn = Math.floor(Math.random() * 3), voiceNo = Math.floor(Math.random() * 3);
  Who.after = (kind) => {
    const n = nameNow();
    if (kind === 'bye') return [have('my-bye') || n].filter(Boolean);
    if (kind === 'hello') return [n].filter(Boolean);
    const own = [0, 1, 2].map((i) => have('my-good-' + i)).filter(Boolean);
    turn = (turn + 1) % 3;
    if (own.length && turn === 0) return [own[voiceNo++ % own.length]];
    return n && (turn === 1 || (!own.length && turn === 0)) ? [n] : [];
  };
  // the names that have a clip: names/index.json → { v, n: { «name without marks»: [clip, English name, English clip] } }
  const bare = (s) => strip(String(s || '')).replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^ء-ي ]/g, '').replace(/\s+/g, ' ').trim();
  let list = null;
  Who.names = () => (list = list || fetch('names/index.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).catch(() => null).then((j) => { if (!j) list = null; return j; }));
  Who.setName = async (name) => {
    me.name = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 24);
    me.en = ''; me.clip = '';
    keep(); Who.changed();
    await getName();
  };
  async function getName() { // fetch the clips of the name, once
    if (!me.name || me.clip) { if (!me.name) for (const k of ['name-ar', 'name-en']) { await App.Keep.sound.del(k); bufs.delete(k); } return; }
    const j = await Who.names(), hit = j && (j.n[bare(me.name)] || j.n[bare(me.name).split(' ')[0]]), who = me.name;
    if (!j) return; // no network now: again at the next start
    for (const [k, f] of [['name-ar', hit && hit[0]], ['name-en', hit && hit[2]]]) {
      if (!f) { await App.Keep.sound.del(k); bufs.delete(k); continue; }
      const r = await fetch('names/' + f).catch(() => null);
      if (!r || !r.ok || me.name !== who) return;
      await App.Keep.sound.set(k, await r.blob()); bufs.delete(k);
      await sound(k);
    }
    me.en = hit ? hit[1] : ''; me.clip = hit ? 'yes' : 'no';
    keep(); Who.changed();
  }
  Who.changed = () => {}; // the menu writes the name on its sign (app.js)
  Who.set = (o) => { Object.assign(me, o); keep(); memo.clear(); if (App.EN) App.EN.apply(); Who.changed(); };
  Who.sign = () => (!me.name ? '' : App.lang === 'en' ? (me.en ? `${me.en}’s World` : '') : `عالم ${me.name}`);
  Who.start = () => { const p = ready().catch(() => {}); p.then(getName).catch(() => {}); return p; }; // after the first touch

  // ---------- the first question: a boy or a girl? and which doll looks like you? ----------
  App.style(`
#who{z-index:75;background:radial-gradient(circle at 50% 118%,#fff6cf 0,#ffd98a 34%,rgba(255,217,138,0) 62%),linear-gradient(180deg,#7fd2ff 0,#c9efff 60%,#fff3cf 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.4vmin;padding:calc(env(safe-area-inset-top,0px) + 2vmin) max(16px,env(safe-area-inset-right,0px)) calc(env(safe-area-inset-bottom,0px) + 2vmin) max(16px,env(safe-area-inset-left,0px))}
#who h2{margin:0;font-weight:800;font-size:clamp(28px,6.4vmin,66px);line-height:1.25;color:#fff;text-shadow:0 .6vmin 0 rgba(30,90,150,.35),0 0 2vmin rgba(30,90,150,.25);text-align:center}
#who .row{display:flex;justify-content:center;align-items:stretch;gap:3vmin;flex:none}
#who .row.four{flex-wrap:wrap}
.who-b{position:relative;border-radius:5vmin;background:linear-gradient(180deg,#fff,#eaf7ff);box-shadow:0 1.2vmin 0 rgba(30,90,150,.25),0 2.4vmin 4vmin rgba(30,90,150,.2);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;overflow:hidden;transition:transform .15s,opacity .3s}
.who-b canvas{display:block}
.who-b span{width:100%;padding:.12em 0 .22em;font-weight:800;font-size:clamp(26px,6vmin,60px);line-height:1.3;color:#fff;text-align:center}
.who-b.m span{background:#2f9fe8}.who-b.f span{background:#f0609f}
.who-b:active{transform:scale(.95)}
.who-b.off{opacity:0;transform:scale(.8)}
.who-b.on{transform:scale(1.06)}
#who p{margin:0;font-weight:700;font-size:clamp(14px,2.5vmin,24px);color:#2f5f86;text-align:center}
`);
  Who.ask = (done, again = false) => {
    const box = el('section', 'screen over'); box.id = 'who';
    (document.getElementById('app') || document.body).append(box);
    const g = new App.Game(box, { id: 'who' });
    let cards = [], busy = true, step = 1;
    const title = el('h2'), row = el('div', 'row'), foot = el('p', '', 'للأهل: يمكنكم كتابة الاسم وتسجيل صوتكم في صفحة الأهل.');
    box.append(title, row, foot);
    function size() {
      const W = innerWidth, H = innerHeight, m = Math.min(W, H), n = cards.length;
      if (!n) return;
      const gap = m * 0.03, room = H - title.offsetHeight - foot.offsetHeight - m * 0.14 - App.insets().top - App.insets().bottom;
      const cols = n === 4 && W < H * 1.15 ? 2 : n, rows = n / cols, label = step === 1 ? row.querySelector('span').offsetHeight : 0;
      let w = Math.min((W * 0.92 - gap * (cols - 1)) / cols, m * 0.62), h = Math.min((room - gap * (rows - 1)) / rows - label, w * 1.45);
      w = Math.min(w, h * 0.95);
      row.style.width = cols * w + gap * (cols - 1) + 2 + 'px';
      cards.forEach((c) => {
        const d = Math.min(2, window.devicePixelRatio || 1);
        c.cv.width = Math.round(w * d); c.cv.height = Math.round(h * d); c.cv.style.width = w + 'px'; c.cv.style.height = h + 'px';
        c.k = (h * d * 0.92) / 540; c.x = (w * d) / 2; c.y = h * d * 0.955 - 410 * c.k; c.floor = h * d * 0.955;
      });
    }
    function show(list, onTap) {
      row.innerHTML = ''; row.classList.toggle('four', list.length > 2);
      cards = list.map((it, i) => {
        const b = el('button', 'who-b ' + it.g, '<canvas></canvas>' + (it.label ? `<span>${it.label}</span>` : ''));
        b.setAttribute('aria-label', it.label || String(i + 1));
        const c = { ...it, b, cv: b.firstChild, d: Who.look(it.g, it.i) };
        b.addEventListener('click', () => { if (!busy) onTap(c); });
        row.append(b); App.popIn(b, i * 90);
        return c;
      });
      size();
      busy = false;
    }
    g.loop((dt, t) => cards.forEach((c, i) => {
      const x = c.cv.getContext('2d'), D = c.d;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.cv.width, c.cv.height);
      D.s = c.k; D.x = c.x; D.y = c.y + (D.jumpY || 0); D.update(dt);
      if (!c.wave || t - c.wave > 5200 + i * 900) { c.wave = t; D.setPose('wave', 1.5); }
      D.draw(x);
    }));
    g.onResize(size);
    function one() {
      step = 1; title.textContent = again ? 'مَن سيلعب؟' : 'أهلاً! مَن يلعب هنا؟';
      show([{ g: 'm', i: 0, label: 'ولد' }, { g: 'f', i: 0, label: 'بنت' }], (c) => {
        busy = true;
        Sound.good(); Voice.stop();
        me.g = c.g; me.asked = true; Who.set({});
        c.b.classList.add('on'); cards.forEach((o) => { if (o !== c) o.b.classList.add('off'); });
        c.d.react('wow'); c.d.setPose('cheer', 1.6);
        const r = App.center(c.b.getBoundingClientRect()); FX.burst(r.x, r.y, { count: 40, speed: 640 });
        g.say('أهلاً يا بطل!');
        g.quiet(two, 1300, 2600);
      });
      g.timeout(() => g.say('هل أنت ولد أم بنت؟'), 350);
    }
    function two() {
      step = 2; title.textContent = me.g === 'f' ? 'أيّهن تشبهك؟' : 'أيّهم يشبهك؟';
      show([0, 1, 2, 3].map((i) => ({ g: me.g, i })), (c) => {
        busy = true;
        Sound.win(); Who.set({ look: c.i }); // (the doll on the map behind changes, too)
        c.b.classList.add('on'); cards.forEach((o) => { if (o !== c) o.b.classList.add('off'); });
        c.d.react('happy'); c.d.setPose('cheer', 2);
        FX.confetti(70);
        g.say('رائع! هيا نلعب!');
        g.quiet(end, 1500, 3200);
      });
      g.say(title.textContent);
    }
    function end() { g.destroy(); box.remove(); if (done) done(); }
    one();
    return end;
  };
})();
