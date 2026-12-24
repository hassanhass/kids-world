"""Sentences that a game builds while playing from two tables at once, so voice.py cannot expand them exactly.
texts(read) → {game id: [Arabic texts]}, read(file name) → its source.  The tables are read from the games
themselves, so a new animal, colour or shape is picked up here too.  GUESSED holds, per game, what the loose
expansion in voice.py gets wrong for these sentences (impossible pairs); the English clips leave those out."""
import itertools
import re

S = r"'([^']*)'"
GUESSED = {
    "feed": r"لا (يأكل|تأكل) ",
    "mixing": r"يصنعان .+[^؟]$|يصبح|يبقى|نريد",
    "moreless": r" من ",
    "fruitveg": r"فاكهة!$|من الخضار!$",
    "oddone": r"والباقي|الأخرى",
    "words": r"^(هذا|هذه) (الخضار|الطعام|الفواكه|المركبات|الملابس|في البيت)",
    "connect": r"وصّل الخطوط؟",
}
NUMS = ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"]


def between(src, a, b):
    i = src.index(a)
    return src[i:src.index(b, i)]


def texts(read):
    out = {}

    s = read("10-feed.js")
    rows = re.findall(r"n: " + S + r",( f: 1,)? food: " + S + ", fn: " + S + r", no: \[([^\]]*)\]", s)
    out["feed"] = [f"لا! {n} لا {'تأكل' if f else 'يأكل'} {name}" for n, f, own, _, never in rows
                   for _, _, food, name, _ in rows if food != own and food not in never]  # `never` is not offered: a bear does eat fish
    out["feed"] += [re.sub("^ال", "", name) for _, _, _, name, _ in rows]

    s = read("12-mixing.js")
    base = dict(re.findall(r"\{ k: '(\w)', n: " + S, s))
    mix = {k: (n, dn) for k, n, dn in re.findall(r"'(\w\+\w)': \{ n: " + S + r", dn: " + S, s)}
    t = []
    for a, b in itertools.product(base, base):
        A, B = base[a], base[b]
        if a == b:
            t.append(f"{A} و{B}… يبقى {A}!"); continue
        n, dn = mix["+".join(sorted((a, b)))]
        t += [f"{A} و{B} يصنعان {n}", f"{A} و{B}… يصبح {n}!", f"نعم! {A} و{B} يصنعان {dn}!"]
    results = [n for n, _ in mix.values()] + list(base.values())
    t += [f"هذا {n}! نريد {dn}" for n in results for m, dn in mix.values() if n != m]
    t += [f"{n}! اسكب لوناً آخر" for n in base.values()] + [f"أي لونين يصنعان {dn}؟" for _, dn in mix.values()]
    out["mixing"] = t

    out["moreless"] = [x for a in range(10) for b in range(a) for x in
                       (f"{NUMS[a]} أكثر من {NUMS[b]}!", f"{NUMS[b]} أقل من {NUMS[a]}!")]

    s = read("40-patterns.js")
    shapes = re.findall(r"\{ n: " + S + r", f: (\d), d:", s)
    cols = re.findall(r"m: " + S + r", f: " + S, between(s, "const COLORS", "];"))
    things = re.findall(r"\['[^']*', " + S + r", (\d)\]", between(s, "const GROUPS", "];"))
    names = [(f"{n} {f_ if f == '1' else m}", f) for n, f in shapes for m, f_ in cols] + things
    out["patterns"] = [x for n, f in names for x in (n, f"{'هذه' if f == '1' else 'هذا'} {n}")]

    s = read("42-oddone.js")
    items = re.findall(r"\['[^']*', " + S + ", " + S + r", (\d), '(\w+)'\]", s)
    group = dict(re.findall(r"(\w+): " + S, between(s, "const GROUP_PL", "};")))
    cols = re.findall(r"m: " + S + ", f: " + S + ", mD: " + S + ", fD: " + S, s)
    objs = re.findall(r"\{ n: " + S + ", ind: " + S + ", pl: " + S + r", f: (\d)", s)
    diff = lambda f: "مختلفة" if f == "1" else "مختلف"
    this = lambda f: "هذه" if f == "1" else "هذا"
    t = [f"{this(f)} {re.sub('^ال', '', n)}" for n, _, f, _ in items]
    t += [f"{n} {diff(f)}، والباقي {pl}" for n, _, f, g in items for n2, pl, _, g2 in items if g == g2 and n != n2]
    t += [f"{n} {diff(f)}، والباقي {pl}" for n, _, f, g in items for g2, pl in group.items() if g != g2]
    for n, ind, pl, f in objs:
        t += [f"{this(f)} {ind} {c[f == '1']}" for c in cols]
        t += [f"{n} {c[2 + (f == '1')]} {diff(f)}، و{pl} الأخرى {d[1]}" for c in cols for d in cols if c != d]
    out["oddone"] = t

    s = read("29-opposites.js")
    t = []
    for line in between(s, "const PAIRS", "\n  ];").split("\n    { ")[1:]:
        w = re.search(r"w: \[" + S + ", " + S, line).groups()
        q = re.search(r"q: \[" + S + ", " + S, line)
        i = re.search(r"is: \(j\) => \(j \? " + S + " : " + S, line)
        one = [i.group(2), i.group(1)] if i else [f"هذا {x}" for x in w]
        t += (list(q.groups()) if q else [f"أين ال{x}؟" for x in w]) + one + [f"{one[0]}، و{one[1]}", f"{one[1]}، و{one[0]}"]
    out["opposites"] = t

    s = read("41-sizes.js")
    rows = re.findall(r"[mf]: \[" + ", ".join([S] * 3) + r"\]", between(s, "const WORDS", ";"))
    out["sizes"] = [x for a, b, c in rows for x in
                    ([w + "!" for w in (a, b, c)] + ["، ".join([a] + [b] * k + [c]) + "!" for k in (1, 2, 3)])]

    s = read("26-firstletter.js")
    W = r"'([\u0621-\u064a]{2,})'"
    rows = re.findall(r"\['.', " + W + ", " + W + ", '[^']*'\\]", s)  # [letter, its name, word, emoji], then [letter, word, emoji]
    letter = {a: n for a, n, _ in re.findall(r"\['(.)', " + W + ", " + W + ", '", s)}
    rows += [(letter[a], w) for a, w in re.findall(r"\['(.)', " + W + ", '[^\u0621-\u064a']*'\\]", s)]
    out["firstletter"] = [x for n, w in rows for x in
                          (f"{w}، {w}! بأيّ حرف تبدأ؟", f"{w}، بأيّ حرف تبدأ؟", f"{w} تبدأ بحرف ال{n}!")]

    s = read("27-words.js")
    t = []
    for n, f, d in re.findall(r"\['[^']*', " + S + r"(?:, (\d)(?:, " + S + r")?)?\]", between(s, "const RAW", "\n  ];")):
        this, d = "هذه" if f == "1" or n.endswith("ة") else "هذا", d or "ال" + n
        t += [f"{this} {n}!", f"{this} {n}", f"أين {d}؟", f"نعم! {this} {d}!"]
    out["words"] = t

    out["phone"] = [f"هذا {d}. اضغط {n}" for d in ["صفر"] + NUMS[:9] for n in NUMS[:9] if d != n]

    s = read("39-jigsaw.js")
    out["jigsaw"] = [f"صورة {n}" + e for n in re.findall(r"\{ e: '[^']*', n: " + S, s) for e in ("", "! هيا نركّبها")]

    s = read("43-ispy.js")
    out["ispy"] = [x for n, f in re.findall(r"\['[^']*', " + S + r", (\d)\]", s) for i in [re.sub(r"(^|\s)ال", r"\1", n)]
                   for x in (i, i + "!", f"{'هذه' if f == '1' else 'هذا'} {i}")]

    out["connect"] = [f"{n}؟ حاول مرة ثانية!" for n in re.findall(r"[ab]n: " + S, read("50-connect.js"))]
    for gid, f in (("squishy", "51-squishy.js"), ("mochi", "56-mochi.js")):
        out[gid] = [n + "!" for n in re.findall(r"^\s*id: '\w+', n: " + S, read(f), re.M)]

    out["ball"] = [f"الدور لك! المس {n}!" for n in re.findall(r"\w+: " + S, between(read("88-ball.js"), "const NAMES", "}"))]
    out["missions"] = [f"أحضر شيئاً لونه {n}!" for n in re.findall(r"\[" + S + r", '#", between(read("91-missions.js"), "const COLORS", ";"))]
    out["*"] = [f"حكاية {re.search(' title: ' + S, read(f))[1]}! المس الكتاب لنبدأ!" for f in ("92-bears.js", "93-hood.js", "94-hare.js", "95-lion.js")]

    s = read("37-fruitveg.js")
    fruit = re.findall(r"d: " + S, between(s, "const FRUITS", "].map"))
    veg = re.findall(r"d: " + S, between(s, "const VEG", "].map"))
    what = [f"{d} فاكهة!" for d in fruit] + [f"{d} من الخضار!" for d in veg]
    out["fruitveg"] = [x for w in what for x in (w, "لا! " + w)]
    return out
