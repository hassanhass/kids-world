#!/usr/bin/env python3
"""Natural voice clips for every phrase the games speak, in Arabic and English (Azure neural text-to-speech).

    python3 tools/voice.py --list            # collect phrases, print counts (no network)
    python3 tools/voice.py                   # generate missing clips into docs/voice/ and docs/voice-en/
    python3 tools/voice.py --lang en         # only one language

Reads the key from ~/.kids-world-azure.env (AZURE_TTS_KEY=…, AZURE_TTS_REGION=…); it is never printed.

Arabic phrases come from three places:
  1. every Arabic string / template literal in src/ (templates are expanded from the data tables
     in the same file, e.g. `أين ${a.n}؟` × every `n: '…'`),
  2. tools/extra.py — sentences built from two tables at once, and
  3. tools/voice-harvest.json — clauses recorded while actually playing the games (App.voiceLog).
Each phrase is split into clauses with the same rules as App.vclauses in src/core.js.
A clip is found by its text without vowel marks, but the voice reads the marks written in the source (لوّني) and,
for words that are often misread without them (الذرة, العظمة, عقد …), the spelling in tools/voice-lexicon.json.
English phrases are those same texts passed through src/en.js, plus src/abc.js (tools/english.mjs).
The sound of a letter («بَ،», «Buh!») is a clip of its own, said slower than the rest: see letter_sound.
"""
import argparse
import array
import hashlib
import http.client
import io
import itertools
import json
import os
import pathlib
import re
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
import wave
from concurrent.futures import ThreadPoolExecutor

import extra

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
HARVEST = ROOT / "tools" / "voice-harvest.json"
LEXICON = ROOT / "tools" / "voice-lexicon.json"
NAMES = ROOT / "tools" / "names.txt"
ENV = pathlib.Path.home() / ".kids-world-azure.env"
VOICES = {
    "ar": {"out": ROOT / "docs" / "voice", "voice": "ar-SA-HamedNeural", "rate": "-8%", "pitch": "+4%", "batch": 20},
    "en": {"out": ROOT / "docs" / "voice-en", "voice": "en-US-EmmaNeural", "rate": "-8%", "pitch": "+4%", "batch": 40},
}
# English words that need another spelling to be said right (names)
SAY_EN = {"Jood": "Jude"}

# ---------- normalisation: keep identical to vnorm / vclauses in src/core.js ----------
DIAC = re.compile("[ً-ْٰـ]")
NON = re.compile("[^؀-ۿ\\s!?.…]")
CLAUSE = re.compile("[^!?.…؟،]+[!?.…؟،]*")
ARABIC_LETTER = re.compile("[ء-ي]")
WORD = re.compile("[\u0621-\u0652\u0670]+")  # letters with their vowel marks


def vnorm(s):
    s = DIAC.sub("", s)
    s = NON.sub(" ", s)
    return re.sub(r"\s+", " ", s).strip()


def vclauses(text):
    return [c.strip() for c in CLAUSE.findall(vnorm(text)) if ARABIC_LETTER.search(c)]


def marked(text):
    """The same clauses as [(clip key, the clause with the vowel marks written in the source)]; «اً» needs no help."""
    s = NON.sub(" ", re.sub("[ـً]", "", text))
    return [(vnorm(c), re.sub(r"\s+", " ", c).strip()) for c in CLAUSE.findall(s) if ARABIC_LETTER.search(c)]


# ---------- tiny JS scanner: string literals and template literals ----------
def scan_literals(src):
    out, i, n = [], 0, len(src)
    prev = ""

    def read_string(i, q):
        j, buf = i + 1, []
        while j < n and src[j] != q:
            if src[j] == "\\" and j + 1 < n:
                buf.append(src[j + 1]); j += 2; continue
            if src[j] == "\n":
                break
            buf.append(src[j]); j += 1
        return "".join(buf), j + 1

    def read_template(i):
        j, parts, buf = i + 1, [], []
        while j < n and src[j] != "`":
            if src[j] == "\\" and j + 1 < n:
                buf.append(src[j + 1]); j += 2; continue
            if src[j] == "$" and j + 1 < n and src[j + 1] == "{":
                parts.append(("t", "".join(buf))); buf = []
                j += 2; depth, start = 1, j
                while j < n and depth:
                    ch = src[j]
                    if ch in "'\"":
                        _, j = read_string(j, ch); continue
                    if ch == "`":
                        _, j = read_template(j); continue
                    if ch == "{": depth += 1
                    elif ch == "}": depth -= 1
                    j += 1
                parts.append(("e", src[start:j - 1]))
                continue
            buf.append(src[j]); j += 1
        parts.append(("t", "".join(buf)))
        return parts, j + 1

    while i < n:
        ch = src[i]
        if ch == "/" and i + 1 < n and src[i + 1] == "/":
            i = src.find("\n", i); i = n if i < 0 else i; continue
        if ch == "/" and i + 1 < n and src[i + 1] == "*":
            i = src.find("*/", i + 2); i = n if i < 0 else i + 2; continue
        if ch == "/" and prev in "(,=:[!&|?{};+-*%<>~^" + "\n":
            j = i + 1
            while j < n and src[j] != "/" and src[j] != "\n":
                if src[j] == "\\": j += 1
                elif src[j] == "[":
                    while j < n and src[j] != "]": j += 1
                j += 1
            i = j + 1; prev = "/"; continue
        if ch in "'\"":
            s, i = read_string(i, ch); out.append(("s", s)); prev = "a"; continue
        if ch == "`":
            parts, i = read_template(i); out.append(("tpl", parts)); prev = "a"; continue
        if not ch.isspace():
            prev = ch
        i += 1
    return out


# ---------- data tables in a file, used to expand ${…} in templates ----------
QSTR = r"'((?:[^'\\\n]|\\.)*)'"


def data_tables(src):
    records = []
    for body in re.findall(r"\{([^{}]*)\}", src):
        rec = {k: v for k, v in re.findall(r"(\w+)\s*:\s*" + QSTR, body)}
        for k, v in re.findall(r"(\w+)\s*:\s*(\d+|true|false)\b", body):
            rec.setdefault(k, v)
        if rec:
            records.append(rec)
    rows = []
    for body in re.findall(r"\[([^\[\]{}]*)\]", src):
        items = [x.strip() for x in re.split(r",(?=(?:[^']*'[^']*')*[^']*$)", body) if x.strip()]
        if len(items) < 2 or not any(x.startswith("'") for x in items):
            continue
        row = []
        for x in items:
            lit = re.fullmatch(QSTR, x)
            row.append(lit.group(1) if lit else (x if re.fullmatch(r"-?\d+(?:\.\d+)?|true|false", x) else None))
        if all(v is not None for v in row):
            rows.append(row)
    named = {}
    for name, body in re.findall(r"(?:const|let)\s+(\w+)\s*=\s*\[([^\]]*)\]", src):
        vals = re.findall(QSTR, body)
        if vals:
            named[name] = vals
    helpers = {name: (param, body.strip()) for name, param, body in
               re.findall(r"^[ \t]*const[ \t]+(\w+)[ \t]*=[ \t]*\(?[ \t]*(\w+)[ \t]*\)?[ \t]*=>[ \t]*(.+?);[ \t]*$", src, re.M)}
    for name, body in re.findall(r"^[ \t]*const[ \t]+(\w+)[ \t]*=[ \t]*([^;=>\n]+\?[^;\n]+);[ \t]*$", src, re.M):
        helpers.setdefault(name, ("\0", body.strip()))
    return records, rows, named, helpers


CHEERS = ["أحسنت!", "رائع!", "ممتاز!", "شاطر!", "برافو!", "يا سلام!", "أنت بطل!", "عمل جميل!"]
NUMS = ["واحد", "اثنان", "ثلاثة", "أربعة", "خمسة", "ستة", "سبعة", "ثمانية", "تسعة", "عشرة"]
DIGITS = ["١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩", "١٠"]


def no_al(v):
    return re.sub(r"(^|\s)ال", r"\1", v)


def balanced(e):
    d = 0
    for ch in e:
        d += ch == "("
        d -= ch == ")"
        if d < 0:
            return False
    return d == 0


def inline_helpers(parts, tables):
    """Replace ${helper(arg)} with the helper's body (param → arg), so it can be expanded like the rest."""
    helpers = tables[3]
    out = []
    for kind, val in parts:
        if kind == "e" and val.strip() in helpers and helpers[val.strip()][0] == "\0":
            out.append(("e", helpers[val.strip()][1])); continue
        m = re.fullmatch(r"\s*(\w+)\((.+)\)\s*", val) if kind == "e" else None
        if not m or m.group(1) not in helpers or helpers[m.group(1)][0] == "\0":
            out.append((kind, val)); continue
        param, body = helpers[m.group(1)]
        body = re.sub(r"\b%s\b" % re.escape(param), m.group(2).strip(), body)
        if body.startswith("`") and body.endswith("`"):
            lits = scan_literals(body)
            out.extend(inline_helpers(lits[0][1], tables) if lits and lits[0][0] == "tpl" else [("e", body)])
        elif "+" in body and not re.search(r"[?:]", body):
            for piece in body.split("+"):
                lit = literal_value(piece)
                out.append(("t", lit) if lit is not None else ("e", piece.strip()))
        else:
            out.append(("e", body))
    return out


def split_ternary(e):
    depth, q = 0, None
    qpos = cpos = None
    for k, ch in enumerate(e):
        if q:
            if ch == q: q = None
            continue
        if ch in "'\"`": q = ch; continue
        if ch in "([{": depth += 1
        elif ch in ")]}": depth -= 1
        elif ch == "?" and depth == 0 and qpos is None and e[k + 1:k + 2] not in ".?": qpos = k
        elif ch == ":" and depth == 0 and qpos is not None: cpos = k; break
    if qpos is None or cpos is None:
        return None
    return e[:qpos], e[qpos + 1:cpos], e[cpos + 1:]


def literal_value(e):
    e = e.strip()
    m = re.fullmatch(r"'((?:[^'\\]|\\.)*)'|\"((?:[^\"\\]|\\.)*)\"", e)
    if m:
        return m.group(1) if m.group(1) is not None else m.group(2)
    return None


def candidates(expr, tables):
    """→ ('free', [values]) | ('corr', base, spec) | None"""
    records, rows, named, helpers = tables
    e = expr.strip()
    while e.startswith('(') and e.endswith(')') and balanced(e[1:-1]):
        e = e[1:-1].strip()
    strip_al = False
    m = re.fullmatch(r"(.+)\.replace\(/(?:\^|\(\^\|\\s\))ال/g?,\s*'(?:\$1)?'\)", e)
    if m:
        e, strip_al = m.group(1).strip(), True
    if re.fullmatch(r"(?:\w+\.)?cheer\(\)", e):
        return ("free", CHEERS)
    if re.fullmatch(r"(?:App\.)?NUMS\[.+\]", e):
        return ("free", NUMS)
    if re.fullmatch(r"(?:App\.)?arNum\(.+\)", e):
        return ("free", DIGITS)
    lit = literal_value(e)
    if lit is not None:
        return ("free", [lit])
    t = split_ternary(e)
    if t:
        vals = []
        for side in t[1:]:
            c = candidates(side, tables)
            if not c or c[0] != "free":
                return None
            vals += c[1]
        return ("free", vals)
    m = re.fullmatch(r"(?:\w+\.)?pick\((\w+)\)", e)
    if m and m.group(1) in named:
        return ("free", named[m.group(1)])
    m = re.fullmatch(r"([\w.]+(?:\[[^\]]+\])?(?:\(\))?)\[(\d+)\]", e)
    if m:
        return ("corr", m.group(1), ("idx", int(m.group(2)), strip_al))
    m = re.fullmatch(r"([\w.]+(?:\[[^\]]+\])?(?:\(\))?)\.(\w+)", e)
    if m and m.group(2) not in ("length",):
        return ("corr", m.group(1), ("prop", m.group(2), strip_al))
    return None


def expand_template(parts, tables, limit=600):
    records, rows, _, _ = tables
    parts = inline_helpers(parts, tables)
    exprs = [p[1] for p in parts if p[0] == "e"]
    if not exprs:
        return ["".join(p[1] for p in parts)]
    cands = [candidates(e, tables) for e in exprs]
    if any(c is None for c in cands):
        return None
    groups, order = {}, []
    for k, c in enumerate(cands):
        key = ("free", k) if c[0] == "free" else ("corr", c[1])
        if key not in groups:
            groups[key] = []; order.append(key)
        groups[key].append((k, c))
    slot_lists = []
    for key in order:
        items = groups[key]
        if key[0] == "free":
            k, c = items[0]
            slot_lists.append([{k: v} for v in dict.fromkeys(c[1])])
            continue
        specs = [(k, c[2]) for k, c in items]
        kinds = {s[0] for _, s in specs}
        combos = []
        if kinds == {"prop"}:
            for rec in records:
                if all(s[1] in rec for _, s in specs):
                    combos.append({k: (no_al(rec[s[1]]) if s[2] else rec[s[1]]) for k, s in specs})
        elif kinds == {"idx"}:
            for row in rows:
                if all(len(row) > s[1] for _, s in specs):
                    combos.append({k: row[s[1]] for k, s in specs})
        if len(specs) == 1:
            # one value from this object: also take every same-named property in the file (nested data
            # tables) and, when none exists, the Arabic strings of the data rows
            k, spec = specs[0]
            pool = list(PROPS.get(spec[1], [])) if spec[0] == "prop" else []
            if not pool and not combos:
                pool = [v for row in rows for v in row if isinstance(v, str) and ARABIC_LETTER.search(v)]
            combos += [{k: (no_al(v) if spec[2] else v)} for v in dict.fromkeys(pool)]
        if not combos:
            return []
        uniq = {json.dumps(c, ensure_ascii=False, sort_keys=True): c for c in combos}
        slot_lists.append(list(uniq.values()))
    total = 1
    for sl in slot_lists:
        total *= len(sl)
    if total > limit:
        return None
    out = []
    for combo in itertools.product(*slot_lists):
        vals = {}
        for d in combo:
            vals.update(d)
        k, s = 0, []
        for p in parts:
            if p[0] == "t":
                s.append(p[1])
            else:
                s.append(str(vals[k])); k += 1
        out.append("".join(s))
    return out


PROPS = {}
SHOWN = re.compile("^(للأهل: |صفحة الأهل$|عالم( الصغار)?$|عالم $)")  # for the parents' eyes


def say_args(src):
    """Arguments of every say(…) call, as text (balanced parentheses, strings skipped)."""
    out = []
    for m in re.finditer(r"\bsay\(", src):
        i, depth, q = m.end(), 1, None
        while i < len(src) and depth:
            ch = src[i]
            if q:
                if ch == "\\": i += 1
                elif ch == q: q = None
            elif ch in "'\"`": q = ch
            elif ch == "(": depth += 1
            elif ch == ")": depth -= 1
            i += 1
        arg = src[m.end():i - 1]
        # drop a trailing options object: say(text, { rate: … })
        depth, q, cut = 0, None, len(arg)
        for k, ch in enumerate(arg):
            if q:
                if ch == q: q = None
                continue
            if ch in "'\"`": q = ch
            elif ch in "([{": depth += 1
            elif ch in ")]}": depth -= 1
            elif ch == "," and depth == 0: cut = k; break
        out.append(arg[:cut].strip())
    return out


def split_plus(e):
    parts, depth, q, start = [], 0, None, 0
    for k, ch in enumerate(e):
        if q:
            if ch == q: q = None
            continue
        if ch in "'\"`": q = ch
        elif ch in "([{": depth += 1
        elif ch in ")]}": depth -= 1
        elif ch == "+" and depth == 0:
            parts.append(e[start:k]); start = k + 1
    parts.append(e[start:])
    return [x.strip() for x in parts]


def fullest(variants):
    """The spelling with the most vowel marks; a last vowel that another text leaves out is dropped (أحسنتِ, also said to boys)."""
    last = re.compile("[\u064e-\u0650](?=[^\u0621-\u0652]*$)")
    words = max(sorted(variants), key=len).split(" ")
    for v in variants:
        words = [last.sub("", a) if last.search(a) and not last.search(b) and not LONE.match(a) else a for a, b in zip(words, v.split(" "))]
    return " ".join(words)


LONE = re.compile("([\u0621-\u064a]\u064e)،$")  # the sound of one letter: «بَ،»


def letter_sound(clause):
    """«بَ» alone is too short to be heard, and «با» sounds like the letter's name. «بَهْ», said slowly and cut where the
    voice stops (cut_breath), is the clean short sound."""
    m = LONE.match(clause)
    return m and f'<prosody rate="-30%">{m[1]}ه</prosody>،'


def collect(texts_by_game=None, marks=None):
    """→ ({clause: file}, [templates that could not be expanded]).
    texts_by_game, when given, is filled with {game id or "*": {full Arabic text}} for the English translation,
    and marks with {clause: the same clause with the vowel marks of its source}."""
    exact = extra.texts(lambda name: (SRC / "games" / name).read_text(encoding="utf-8"))
    global PROPS
    clauses, skipped = {}, []

    def add(text, f, gid):
        if re.search(r"<\w", text) or SHOWN.search(text):
            return  # page markup: written, never said
        if gid == "*" and len(DIAC.sub("", text).strip()) == 1:
            return  # a letter in a table of the program (the letters that are said belong to the letter games)
        if gid == "myname" and not re.search("[ !]", text):
            return  # its tables of letters and of the words that are only written
        cs = vclauses(text)
        for c in cs:
            clauses.setdefault(c, f.name)
        if marks is not None:
            for c, m in marked(text):
                marks.setdefault(c, set()).add(m)
        guessed = gid in extra.GUESSED and re.search(extra.GUESSED[gid], text) and text not in exact.get(gid, [])
        if cs and texts_by_game is not None and not guessed:
            texts_by_game.setdefault(gid, set()).add(text)

    files = [SRC / f"{n}.js" for n in ("core", "squish", "motion", "doll", "dollwear", "girls", "learn", "who", "story", "album", "trip", "app")] + sorted((SRC / "games").glob("*.js"))
    for f in files:
        src = f.read_text(encoding="utf-8")
        if f.name == "who.js":
            src = src[src.index("// ---------- the profile"):]  # above it: tables of single words for a boy and a girl
        if f.name == "learn.js":
            src = re.search(r"SLOW = \[[^\]]*\]", src)[0]  # the rest is for the parents' page
        src = re.sub(r"\blabel: '[^']*'|'aria-label', (?:[^;]*?\? )?'[^']*'(?: : '[^']*')?", "''", src)  # only written, never said
        gid = (re.search(r"(?:App\.register|Story\.make)\(\{\s*id: '(\w+)'", src) or re.search(r"^\s*id: '(\w+)',\s*$", src, re.M) or [None, "*"])[1]
        tables = data_tables(src)
        PROPS = {}
        for k, v in re.findall(r"(\w+)\s*:\s*" + QSTR, src):
            if ARABIC_LETTER.search(v):
                PROPS.setdefault(k, []).append(v)
        # say(expr) where expr is not just a literal: `a.n + '!'`, `t.n`, `PAINTS[k].n` …
        for arg in say_args(src):
            if not arg or arg[0] in "'\"`" and len(split_plus(arg)) == 1:
                continue
            tparts = []
            for piece in split_plus(arg):
                lit = literal_value(piece)
                if lit is not None:
                    tparts.append(("t", lit))
                elif piece.startswith("`"):
                    lits = scan_literals(piece)
                    tparts.extend(lits[0][1] if lits and lits[0][0] == "tpl" else [("e", piece)])
                else:
                    tparts.append(("e", piece))
            texts = expand_template(tparts, tables)
            if texts is None:
                skipped.append(f"{f.name}: say({arg[:70]})")
                continue
            for t in texts:
                add(t, f, gid)
        for kind, val in scan_literals(src):
            if kind == "s":
                texts = [val]
            else:
                texts = expand_template(val, tables)
                if texts is None:
                    if not any(ARABIC_LETTER.search(p[1]) for p in val if p[0] == "t"):
                        continue
                    skipped.append(f"{f.name}: `{''.join(p[1] if p[0]=='t' else '${'+p[1]+'}' for p in val)[:80]}`")
                    continue
            for t in texts:
                add(t, f, gid)
    for gid, ts in exact.items():
        for t in ts:
            add(t, SRC / "games" / gid, gid)
    if HARVEST.exists():
        for c in json.loads(HARVEST.read_text(encoding="utf-8")):
            for cc in vclauses(c):
                clauses.setdefault(cc, "harvest")
    for c in marks or {}:
        marks[c] = fullest(marks[c])
    return clauses, skipped


def variants(texts, marks):
    """The same sentences as they are said to a girl and to a boy (src/who.js) → {clip key: how it is spelled}.
    Another word («المسي») makes a clip with a text of its own; where only a vowel differs, the key is «clause#f» or «clause#m»."""
    r = subprocess.run(["node", str(ROOT / "tools" / "who.mjs")], capture_output=True, text=True, input=json.dumps(sorted(texts)))
    if r.returncode:
        sys.exit(r.stderr)
    out = {}
    for g, forms in json.loads(r.stdout).items():
        for text, form in forms.items():
            for (k0, m0), (k, m) in zip(marked(text), marked(form)):
                if m == m0:
                    continue
                if k != k0:
                    if k not in marks:
                        out.setdefault(k, set()).add(m)
                elif m != marks.get(k):
                    out.setdefault(f"{k}#{g}", set()).add(m)
    return {k: fullest(v) for k, v in out.items()}


def spell(word, lex):
    """How a word is written for the voice: as in the lexicon (found with its marks, «ركّب», or without, «ركب»), but with
    the last vowel that the sentence asks for (لكِ); a word that is fully marked in the source («العُقَد») stays as it is."""
    spelled = lex.get(word) or (word if len(re.findall("[\u064e-\u0650]", word[:-1])) > 1 else lex.get(DIAC.sub("", word), word))
    a = re.search("[\u064e-\u0650]$", word)
    return re.sub("[\u064e-\u0650]$", "", spelled) + a[0] if a else spelled


def collect_en():
    """→ (sorted English clips, clips that name a single letter, untranslated texts, {letter sound: its phonetic signs})."""
    texts = {}
    collect(texts)
    names = dict(re.findall(r"\bid: '(\w+)',\s*name: '([^']+)'", "\n".join(f.read_text(encoding="utf-8") for f in (SRC / "games").glob("*.js"))))
    r = subprocess.run(["node", str(ROOT / "tools" / "english.mjs")], capture_output=True, text=True,
                       input=json.dumps({"texts": {k: sorted(v) for k, v in texts.items()}, "names": names}))
    if r.returncode:
        sys.exit(r.stderr)
    o = json.loads(r.stdout)
    return o["clauses"], set(o["letters"]), o["missing"], o["sounds"]


# ---------- Azure ----------
def load_env():
    if not ENV.exists():
        sys.exit(f"Missing {ENV}. Put AZURE_TTS_KEY=… and AZURE_TTS_REGION=… in it.")
    env = dict(re.findall(r"^\s*(\w+)\s*=\s*(.+?)\s*$", ENV.read_text(), re.M))
    key, region = env.get("AZURE_TTS_KEY", "").strip("'\""), env.get("AZURE_TTS_REGION", "").strip("'\"")
    if not key or not region:
        sys.exit(f"{ENV} needs both AZURE_TTS_KEY and AZURE_TTS_REGION.")
    return key, region


def xml_escape(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def ssml(texts, voice, rate, pitch, gap_ms):
    """texts are ready-made SSML. One silence rule for the whole request keeps the billed characters low."""
    body = "".join(f"<s>{t}</s>" for t in texts)
    return (f'<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
            f'xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="{voice[:5]}">'
            f'<voice name="{voice}"><mstts:silence type="Sentenceboundary-exact" value="{gap_ms}ms"/>'
            f'<prosody rate="{rate}" pitch="{pitch}">{body}</prosody></voice></speak>')


def azure(key, region, body):
    url = f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1"
    for attempt in range(8):
        req = urllib.request.Request(url, data=body.encode("utf-8"), method="POST", headers={
            "Ocp-Apim-Subscription-Key": key,
            "Content-Type": "application/ssml+xml",
            "X-Microsoft-OutputFormat": "riff-24khz-16bit-mono-pcm",
            "User-Agent": "kids-voice-build",
        })
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 500, 502, 503):
                wait = float(e.headers.get("Retry-After") or 0) or min(60, 5 * (attempt + 1))
                print(f"  Azure busy ({e.code}), waiting {wait:.0f}s…", flush=True)
                time.sleep(wait)
                continue
            msg = e.read().decode("utf-8", "replace")[:300]
            sys.exit(f"Azure error {e.code}: {msg}")
        except (urllib.error.URLError, http.client.HTTPException, ConnectionError, TimeoutError) as e:
            print(f"  network error ({type(e).__name__}), retrying…", flush=True)
            time.sleep(5 * (attempt + 1))
    sys.exit("Azure kept failing; try again later.")


def pcm_from_wav(data):
    with wave.open(io.BytesIO(data)) as w:
        assert w.getsampwidth() == 2 and w.getnchannels() == 1
        sr = w.getframerate()
        a = array.array("h"); a.frombytes(w.readframes(w.getnframes()))
    return a, sr


def segments(a, sr, expected, min_gap_s=0.7):
    hop = sr // 100
    rms = []
    for k in range(0, len(a), hop):
        fr = a[k:k + hop]
        rms.append((sum(x * x for x in fr) / max(1, len(fr))) ** 0.5)
    peak = max(rms) if rms else 0
    if not peak:
        return None
    th = max(120.0, peak * 0.02)
    loud = [r > th for r in rms]
    segs, start, quiet = [], None, 0
    for k, l in enumerate(loud):
        if l:
            if start is None: start = k
            quiet = 0; end = k
        elif start is not None:
            quiet += 1
            if quiet >= int(min_gap_s * 100):
                segs.append((start, end)); start = None
    if start is not None:
        segs.append((start, end))
    if len(segs) != expected:
        return None
    return [(max(0, (s - 5) * hop), min(len(a), (e + 12) * hop)) for s, e in segs]


def cut_breath(a, sr):
    """«بَهْ» → «بَ»: keep it up to the last moment the voice is heard (a period of 1/70–1/320 s), with a soft end."""
    k = sr // 8000
    x, r = a[::k], sr // k
    n, hop, last, peak = r * 3 // 100, r // 100, 0, 1
    rows = []
    for i in range(0, len(x) - n, hop):
        f = x[i:i + n]
        e = sum(v * v for v in f)
        c = max(sum(f[j] * f[j + d] for j in range(0, n - d, 2)) /
                ((sum(f[j] ** 2 for j in range(0, n - d, 2)) * sum(f[j + d] ** 2 for j in range(0, n - d, 2))) ** 0.5 + 1)
                for d in range(r // 320, r // 70)) if e else 0
        rows.append((e, c)); peak = max(peak, e)
    for i, (e, c) in enumerate(rows):
        if e > peak * 0.03 and c > 0.6:
            last = i
    end, fade = min(len(a), int((last * 0.01 + 0.03) * sr)), sr // 20
    out = a[:end]
    for j in range(min(fade, end)):
        out[-1 - j] = out[-1 - j] * j // fade
    return out + array.array("h", [0] * (sr // 20))


def encode_mp3(samples, sr, path):
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(sr), "-ac", "1", "-i", "-",
                    "-af", "afade=t=in:d=0.008", "-c:a", "libmp3lame", "-b:a", "48k", str(path)],
                   input=samples.tobytes(), check=True)


def plan(lang, keys, spoken):
    """→ ({clip key: file name}, [clip keys whose file is missing]).  The name follows what is really said."""
    cfg = VOICES[lang]
    files = {c: hashlib.sha1(f"{cfg['voice']}|{cfg['rate']}|{cfg['pitch']}|{spoken(c)}".encode()).hexdigest()[:12] + ".mp3" for c in keys}
    todo = [c for c in dict.fromkeys(files) if not (cfg["out"] / files[c]).exists()]
    print(f"{lang}: {len(todo)} clips to generate with {cfg['voice']}, {sum(len(spoken(c)) for c in todo)} characters", flush=True)
    return files, todo


def generate(lang, keys, spoken, args):
    """Make the missing clips of one language and write its index.json."""
    files, todo = plan(lang, keys, spoken)
    if args.list:
        return
    make_clips(lang, files, todo, spoken, args)
    out, voice = VOICES[lang]["out"], VOICES[lang]["voice"]
    used = set(files.values())
    removed = 0
    for f in out.glob("*.mp3"):
        if f.name not in used:
            f.unlink(); removed += 1
    version = hashlib.sha1(json.dumps(files, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:10]
    (out / "index.json").write_text(json.dumps({"v": version, "voice": voice, "files": files}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    size = sum(f.stat().st_size for f in out.glob("*.mp3"))
    print(f"{lang}: index.json written: {len(files)} clips, {size / 1e6:.1f} MB, removed {removed} unused")


def bare_name(s):
    """The same as bare() in src/who.js: a name without marks and without the ways of writing that differ."""
    s = re.sub("[أإآٱ]", "ا", DIAC.sub("", s)).replace("ة", "ه").replace("ى", "ي")
    return re.sub(r"\s+", " ", re.sub("[^ء-ي ]", "", s)).strip()


def generate_names(args):
    """tools/names.txt → docs/names: «يا سارة!» and “Sarah!” for the name that the parents write, and index.json"""
    rows = [l.strip().split(" = ") for l in NAMES.read_text(encoding="utf-8").splitlines() if l.strip() and l[0] != "#"]
    out, made, used = ROOT / "docs" / "names", {}, set()
    for lang, texts in (("ar", [f"يا {ar.split('|')[0]}!" for ar, _ in rows]), ("en", [f"{en}!" for _, en in rows])):
        VOICES["names-" + lang] = {**VOICES[lang], "out": out}
        files, todo = plan("names-" + lang, texts, xml_escape)
        made[lang] = [files[t] for t in texts]
        used |= set(files.values())
        if not args.list:
            make_clips("names-" + lang, files, todo, xml_escape, args)
    if args.list:
        return
    n = {}
    for (ar, en), a, e in zip(rows, made["ar"], made["en"]):
        for w in ar.split("|"):
            n.setdefault(bare_name(w), [a, en, e])
    for f in out.glob("*.mp3"):
        if f.name not in used:
            f.unlink()
    version = hashlib.sha1(json.dumps(n, sort_keys=True, ensure_ascii=False).encode()).hexdigest()[:10]
    (out / "index.json").write_text(json.dumps({"v": version, "n": n}, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"names: {len(n)} spellings of {len(rows)} names, {sum(f.stat().st_size for f in out.glob('*.mp3')) / 1e6:.1f} MB")


def make_clips(lang, files, todo, spoken, args):
    if not todo:
        return
    cfg = VOICES[lang]
    out, voice, rate, pitch = cfg["out"], cfg["voice"], cfg["rate"], cfg["pitch"]
    key, region = load_env()
    out.mkdir(parents=True, exist_ok=True)
    done, lock = [0], threading.Lock()

    def make(batch):
        """One request; when the pauses do not give one piece per clip, try again in halves."""
        a, sr = pcm_from_wav(azure(key, region, ssml([spoken(c) for c in batch], voice, rate, pitch, 1500)))
        time.sleep(args.pause)
        cuts = segments(a, sr, len(batch)) if len(batch) > 1 else (segments(a, sr, 1, min_gap_s=5) or [(0, len(a))])
        if cuts is None:
            print(f"  pauses do not match, splitting a batch of {len(batch)}", flush=True)
            h = len(batch) // 2
            make(batch[:h]); make(batch[h:])
            return
        for c, (s_, e_) in zip(batch, cuts):
            encode_mp3(cut_breath(a[s_:e_], sr) if "ه</prosody>،" in spoken(c) else a[s_:e_], sr, out / files[c])
        with lock:
            done[0] += len(batch)
            print(f"  {lang} {done[0]}/{len(todo)}", flush=True)

    n = cfg["batch"]
    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        for fut in [pool.submit(make, todo[b:b + n]) for b in range(0, len(todo), n)]:
            fut.result()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--lang", choices=["ar", "en", "both", "names"], default="both", help="names: the children's names of tools/names.txt")
    ap.add_argument("--list", action="store_true", help="only collect and count phrases")
    ap.add_argument("--pause", type=float, default=3.2, help="seconds between requests (free tier: 20/min)")
    ap.add_argument("--workers", type=int, default=3, help="parallel requests (free tier allows 20 per minute)")
    ap.add_argument("--dump", help="write the phrase lists to this JSON file")
    args = ap.parse_args()
    dump = {}

    if args.lang == "names":
        generate_names(args)
        return
    if args.lang != "en":
        marks, texts = {}, {}
        clauses, skipped = collect(texts, marks)
        more = variants({t for ts in texts.values() for t in ts} | set(json.loads(HARVEST.read_text(encoding="utf-8")) if HARVEST.exists() else []), marks)
        marks.update(more)
        keys = dump["ar"] = sorted({*clauses, *more})
        print(f"ar: {len(more)} clips for the other form (boy / girl), {sum(k.count('#') for k in more)} of them differ in a vowel only")
        print(f"ar: {len(keys)} clips, {sum(map(len, keys))} characters")
        if skipped and args.list:
            print(f"{len(skipped)} templates could not be expanded statically (covered by extra.py / harvest / device voice):")
            for s in skipped:
                print("   ", s)
        lex = json.loads(LEXICON.read_text(encoding="utf-8")) if LEXICON.exists() else {}
        generate("ar", keys, lambda c: letter_sound(marks.get(c, c)) or
                 xml_escape(WORD.sub(lambda m: spell(m[0], lex), marks.get(c, c))), args)

    if args.lang != "ar":
        keys, letters, missing, sounds = collect_en()
        dump["en"] = keys
        print(f"en: {len(keys)} clips, {sum(map(len, keys))} characters")
        if missing:
            print(f"{len(missing)} texts without an English translation (add them to src/en.js):")
            for m in missing:
                print("   ", m)
        names = re.compile(r"\b(%s)\b" % "|".join(SAY_EN))

        def spoken(c):
            if c in sounds:
                return f'<prosody rate="-40%"><phoneme alphabet="ipa" ph="{sounds[c]}">{c[:-1]}</phoneme></prosody>.'
            t = names.sub(lambda m: SAY_EN[m[1]], xml_escape(c))
            # the letter A must not be read as the article «a»
            return re.sub(r"\bA\b", '<say-as interpret-as="characters">A</say-as>', t) if c in letters else t
        generate("en", keys, spoken, args)

    if args.dump:
        pathlib.Path(args.dump).write_text(json.dumps(dump, ensure_ascii=False), encoding="utf-8")


if __name__ == "__main__":
    main()
