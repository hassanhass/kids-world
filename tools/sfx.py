#!/usr/bin/env python3
"""Real recorded sounds (animals, vehicles, drums) from Freesound.org — CC0 only.

    python3 tools/sfx.py search      # find the best CC0 candidate for every sound → tools/sfx-picks.json
    python3 tools/sfx.py fetch       # download the picked previews, trim + normalise → docs/sfx/

Reads FREESOUND_KEY from ~/.kids-world-freesound.env (never printed). Only sounds licensed
Creative Commons 0 are considered, so no attribution is legally required; docs/sfx/CREDITS.md
still names every author and links the original.
"""
import hashlib
import json
import pathlib
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "sfx"
PICKS = ROOT / "tools" / "sfx-picks.json"
ENV = pathlib.Path.home() / ".kids-world-freesound.env"
API = "https://freesound.org/apiv2/search/text/"
UA = "kids-sound-picker/1.0"

# name: (search queries, longest clip we keep in seconds, what it is in Arabic for the approval list)
SOUNDS = {
    "cat": (["cat meow", "kitten meow"], 2.0, "مواء قطة"),
    "dog": (["dog bark", "dog barking"], 2.0, "نباح كلب"),
    "cow": (["cow moo", "cow mooing"], 2.5, "خوار بقرة"),
    "lion": (["lion roar"], 3.0, "زئير أسد"),
    "sheep": (["sheep bleat", "sheep baa"], 2.0, "ثغاء خروف"),
    "duck": (["duck quack", "duck quacking"], 2.0, "بطة"),
    "hen": (["hen clucking", "chicken clucking", "hens clucking"], 2.5, "دجاجة"),
    "rooster": (["rooster crow", "rooster crowing"], 3.0, "صياح ديك"),
    "chick": (["chick peep", "baby chicks chirping"], 2.0, "صوص"),
    "frog": (["frog croak", "frog croaking"], 2.0, "نقيق ضفدع"),
    "elephant": (["elephant trumpet", "elephant"], 3.0, "نفير فيل"),
    "horse": (["horse neigh", "horse whinny"], 2.5, "صهيل حصان"),
    "monkey": (["monkey", "chimpanzee"], 2.5, "قرد"),
    "bee": (["bee buzz", "bee buzzing"], 2.5, "طنين نحلة"),
    "owl": (["owl hoot", "owl hooting"], 2.5, "بومة"),
    "bird": (["bird chirp", "sparrow chirping"], 2.5, "عصفور"),
    "car_horn": (["car horn", "car horn honk"], 1.5, "بوق سيارة"),
    "bus_horn": (["bus horn", "city bus horn", "bus honk"], 2.0, "بوق حافلة"),
    "ambulance": (["ambulance siren"], 3.5, "صفارة إسعاف"),
    "police": (["police siren"], 3.5, "صفارة شرطة"),
    "firetruck": (["fire truck siren", "fire engine siren"], 3.5, "صفارة إطفاء"),
    "train": (["train horn", "steam train whistle"], 3.0, "قطار"),
    "tractor": (["tractor engine"], 3.0, "جرار"),
    "airplane": (["airplane flyby", "plane passing"], 3.5, "طائرة"),
    "helicopter": (["helicopter"], 3.0, "طائرة مروحية"),
    "boat": (["ship horn", "boat horn"], 3.0, "بوق سفينة"),
    "bike_bell": (["bicycle bell"], 1.5, "جرس دراجة"),
    "kick": (["kick drum one shot", "bass drum hit"], 1.0, "طبل كبير"),
    "snare": (["snare drum one shot", "snare hit"], 1.0, "طبل صغير"),
    "tom": (["tom drum one shot", "tom hit"], 1.2, "طبل متوسط"),
    "cymbal": (["crash cymbal one shot", "crash cymbal"], 2.5, "صنج"),
    "tambourine": (["tambourine hit", "tambourine shake"], 1.2, "دف"),
    "squeak": (["squeaky toy", "rubber toy squeak", "dog toy squeak"], 0.8, "صرير لعبة مطاطية"),
    "slime": (["slime squish", "slime squelch", "squelch"], 0.6, "سلايم"),
    "popit": (["pop it fidget", "pop it toy", "silicone pop"], 0.35, "فقاعة بوب إت"),
    "bubblewrap": (["bubble wrap pop", "bubble wrap single"], 0.3, "فقاعة تغليف"),
    "dough": (["play dough squish", "dough squish", "clay squish"], 0.6, "عجين"),
    "foam": (["foam squeeze", "sponge squeeze", "squishy toy squeeze", "memory foam squeeze"], 0.7, "ضغط إسفنج"),
    "mochi": (["squishy squish", "jelly squish", "silicone squish", "wet squish"], 0.5, "ضغط جيلي"),
}


ANIMAL_BAN = ["dragon", "monster", "robot", "cartoon", "toy", "synth", "imitat", "impression", "human", "voice", "mouth",
              "kid", "child", "fx design", "creature", "zombie", "alien", "game", "loop", "music"]
DRUM_BAN = ["loop", "reverse", "roll", "fill", "kit", "beat", "riser", "drop", "stinger", "stab", "808", "electronic", "synth",
            "processed", "reverb"]
RULES = {
    "cat": (["meow", "miaow"], ANIMAL_BAN), "dog": (["bark"], ANIMAL_BAN), "cow": (["moo", "cow"], ANIMAL_BAN),
    "lion": (["lion"], ANIMAL_BAN + ["sea lion"]), "sheep": (["sheep", "baa", "bleat"], ANIMAL_BAN),
    "duck": (["quack", "duck"], ANIMAL_BAN), "hen": (["cluck"], ANIMAL_BAN + ["rooster", "alarm", "crow", "scream", "squawk"]),
    "rooster": (["rooster", "cock"], ANIMAL_BAN), "chick": (["chick"], ANIMAL_BAN + ["chicken alarm"]),
    "frog": (["frog", "croak"], ANIMAL_BAN + ["toad"]), "elephant": (["elephant"], ANIMAL_BAN),
    "horse": (["neigh", "whinny", "horse"], ANIMAL_BAN + ["gallop", "hooves", "trot"]),
    "monkey": (["monkey", "chimp", "macaque", "ape"], ANIMAL_BAN + ["swipe", "throw"]),
    "bee": (["bee"], ANIMAL_BAN + ["beep", "beer"]), "owl": (["owl"], ANIMAL_BAN + ["howl"]),
    "bird": (["sparrow", "songbird", "chirp", "tweet"], ANIMAL_BAN + ["crow", "raven", "seagull", "parrot"]),
    "car_horn": (["car horn", "horn"], ["air horn", "train", "ship", "music", "loop", "brass", "trumpet"]),
    "bus_horn": (["bus"], ["truck", "air horn", "airhorn", "industrial", "train", "ship", "engine idle", "music", "loop", "interior", "door"]),
    "ambulance": (["ambulance"], ["music", "loop", "synth"]), "police": (["police"], ["music", "loop", "synth", "radio"]),
    "firetruck": (["fire"], ["fireworks", "fireplace", "gun", "music", "loop", "synth", "crackl"]),
    "train": (["train"], ["music", "loop", "synth", "toy", "station announcement"]),
    "tractor": (["tractor"], ["lawn", "music", "loop"]),
    "airplane": (["airplane", "plane", "aircraft", "jet"], ["paper", "music", "loop", "synth", "whoosh"]),
    "helicopter": (["helicopter"], ["toy", "music", "loop", "synth", "bomb", "explosion"]),
    "boat": (["ship", "boat", "foghorn", "fog horn"], ["epic", "inception", "music", "loop", "synth", "space"]),
    "bike_bell": (["bicycle", "bike"], ["music", "loop"]),
    "kick": (["kick", "bass drum"], DRUM_BAN), "snare": (["snare"], DRUM_BAN),
    "tom": (["tom"], DRUM_BAN + ["tomato", "tomb", "custom", "bottom", "atom"]),
    "cymbal": (["cymbal", "crash"], DRUM_BAN + ["car crash", "glass"]), "tambourine": (["tambourine"], DRUM_BAN),
    "squeak": (["squeak"], ["door", "shoe", "floor", "mouse", "brake", "chair", "bed", "loop", "music", "hinge", "wood"]),
    "slime": (["slime", "squelch", "squish"], ["monster", "zombie", "gore", "body", "loop", "music", "foot", "mud walk"]),
    "popit": (["pop it", "popit", "fidget"], ["music", "loop"]),
    "bubblewrap": (["bubble wrap", "bubblewrap"], ["loop", "music", "many", "lots", "sequence"]),
    "dough": (["dough", "clay", "plasticine", "squish"], ["bread", "kneading machine", "monster", "gore", "loop", "music"]),
    "foam": (["foam", "sponge", "squishy", "squeeze"], ["fire", "extinguisher", "shaving", "spray", "monster", "gore", "blood", "loop", "music", "rubber duck", "squeak"]),
    "mochi": (["squish", "jelly", "silicone", "squelch"], ["monster", "gore", "blood", "body", "zombie", "loop", "music", "foot", "mud", "fart"]),
}


def relevant(name, r):
    must, ban = RULES[name]
    text = " ".join([r.get("name", "")] + r.get("tags", [])).lower()
    return any(m in text for m in must) and not any(b in text for b in ban)


def key():
    if not ENV.exists():
        sys.exit(f"Missing {ENV}: put FREESOUND_KEY=… in it.")
    m = re.search(r"^\s*FREESOUND_KEY\s*=\s*(\S+)", ENV.read_text(), re.M)
    if not m:
        sys.exit(f"{ENV} needs FREESOUND_KEY=…")
    return m.group(1).strip("'\"")


def get(url, token=None, binary=False):
    headers = {"User-Agent": UA}
    if token:
        headers["Authorization"] = "Token " + token
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=60) as r:
                data = r.read()
                return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code == 429 or e.code >= 500:
                time.sleep(5 * (attempt + 1)); continue
            if e.code == 401:
                sys.exit("Freesound refused the key (401). Check FREESOUND_KEY.")
            raise
        except urllib.error.URLError:
            time.sleep(5)
    raise RuntimeError("Freesound kept failing")


def search(only=None):
    tok = key()
    picks = json.loads(PICKS.read_text(encoding="utf-8")) if only and PICKS.exists() else {}
    for name, (queries, maxd, ar) in SOUNDS.items():
        if only and name not in only:
            continue
        best = {}
        for q in queries:
            params = {
                "query": q,
                "filter": f'license:"Creative Commons 0" duration:[0.3 TO {max(6, maxd * 4)}]',
                "sort": "score",
                "page_size": 40,
                "fields": "id,name,tags,license,duration,username,avg_rating,num_ratings,num_downloads,previews,url",
            }
            res = get(API + "?" + urllib.parse.urlencode(params), tok)
            for r in res.get("results", []):
                if relevant(name, r):
                    best[r["id"]] = r
            time.sleep(1.1)
        def score(r):
            return (r.get("avg_rating") or 3) * min(r.get("num_ratings") or 0, 30) + (r.get("num_downloads") or 0) / 400
        ranked = sorted(best.values(), key=score, reverse=True)
        picks[name] = {"ar": ar, "max": maxd, "choices": [
            {"id": r["id"], "name": r["name"], "user": r["username"], "url": r["url"], "dur": round(r["duration"], 1),
             "rating": r.get("avg_rating"), "ratings": r.get("num_ratings"), "downloads": r.get("num_downloads"),
             "preview": r["previews"]["preview-hq-mp3"], "license": r["license"]} for r in ranked[:3]]}
        top = picks[name]["choices"][0] if picks[name]["choices"] else None
        print(f"{name:11} {ar:14} " + (f"#{top['id']} “{top['name'][:40]}” by {top['user']} · {top['dur']}s · ★{top['rating']} ({top['ratings']}) · {top['downloads']} downloads" if top else "— nothing found"), flush=True)
    PICKS.write_text(json.dumps(picks, ensure_ascii=False, indent=1), encoding="utf-8")


def fetch():
    picks = json.loads(PICKS.read_text(encoding="utf-8"))
    OUT.mkdir(parents=True, exist_ok=True)
    tmp = ROOT / "tools" / ".sfx-download"
    tmp.mkdir(exist_ok=True)
    index, credits = {}, ["# Sound credits", "", "All sounds come from [Freesound](https://freesound.org) under Creative Commons 0 (public domain).", ""]
    for name, p in picks.items():
        if not p["choices"]:
            continue
        c = p["choices"][p.get("use", 0)]
        raw = tmp / f"{name}-{c['id']}.mp3"
        if not raw.exists():
            raw.write_bytes(get(c["preview"], binary=True))
            time.sleep(0.5)
        out = tmp / f"{name}.out.mp3"
        maxd = p["max"]
        # trim leading silence, keep at most maxd seconds, fade out, even loudness, mono 44.1 kHz
        af = (f"silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02,"
              f"atrim=0:{maxd},afade=t=out:st={max(0.05, maxd - 0.35)}:d=0.35,"
              f"loudnorm=I=-16:TP=-1.5:LRA=11")
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(raw), "-af", af, "-ac", "1", "-ar", "44100",
                        "-c:a", "libmp3lame", "-b:a", "80k", str(out)], check=True)
        # loudnorm cannot lift very short clips: bring the peak up to about −1.5 dB if it is still quiet
        vd = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(out), "-af", "volumedetect", "-f", "null", "-"],
                            capture_output=True, text=True).stderr
        m = re.search(r"max_volume: (-?[\d.]+) dB", vd)
        if m and float(m.group(1)) < -4:
            boosted = out.with_suffix(".boost.mp3")
            subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(out), "-af", f"volume={-1.5 - float(m.group(1)):.1f}dB",
                            "-c:a", "libmp3lame", "-b:a", "80k", str(boosted)], check=True)
            boosted.replace(out)
        dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)],
                                   capture_output=True, text=True, check=True).stdout.strip())
        # name the file after its content, so devices that cached an older recording fetch the new one
        data = out.read_bytes()
        final = OUT / f"{name}-{hashlib.sha1(data).hexdigest()[:8]}.mp3"
        final.write_bytes(data)
        out.unlink()
        out = final
        index[name] = {"f": out.name, "d": round(dur, 2)}
        credits.append(f"- **{name}** — “{c['name']}” by {c['user']}: {c['url']}")
        print(f"{name:11} {dur:4.1f}s {out.stat().st_size // 1024} KB", flush=True)
    keep = {v["f"] for v in index.values()}
    for f in OUT.glob("*.mp3"):
        if f.name not in keep:
            f.unlink()
    (OUT / "index.json").write_text(json.dumps({"files": index}, separators=(",", ":")), encoding="utf-8")
    (OUT / "CREDITS.md").write_text("\n".join(credits) + "\n", encoding="utf-8")
    print(f"{len(index)} sounds ready in docs/sfx/")


if __name__ == "__main__":
    cmd, names = (sys.argv[1] if len(sys.argv) > 1 else ""), sys.argv[2:]
    if cmd == "search":
        search(set(names) or None)
    elif cmd == "fetch":
        fetch()
    else:
        sys.exit(__doc__)
