// The English side of the voice clips: runs src/en.js and src/abc.js (the same code as in the app) over the
// Arabic texts of every game.
//   stdin:  {"texts": {"game id or *": ["Arabic text", …]}, "names": {"game id": "its Arabic name"}}
//   stdout: {"clauses": [English clips], "letters": [clips that name a single letter], "sounds": {clip: phonetic signs},
//            "missing": [untranslated]}
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const window = { App: { lang: 'en' }, addEventListener() {} };
const box = vm.createContext({ window, App: window.App, console });
for (const f of ['en.js', 'abc.js']) vm.runInContext(fs.readFileSync(path.join(src, f), 'utf8'), box, { filename: f });
const { EN, ABC } = window.App;

const { texts, names = {} } = JSON.parse(fs.readFileSync(0, 'utf8'));
const clips = new Set(), missing = new Set();
const ids = Object.keys(texts).filter((id) => id !== '*');
const LETTER_GAMES = ['letters', 'letterfind', 'firstletter', 'lettermatch']; // in English they use src/abc.js
for (const [id, list] of Object.entries(texts)) {
  for (const t of list) {
    if (LETTER_GAMES.includes(id) && !EN.own(id, t)) continue;
    if (/<\w/.test(t)) { // page markup: shown, never spoken
      for (const s of t.split(/<[^>]*>/)) if (/[ء-ي]/.test(s) && /[؀-ۿ]/.test(EN.show(id, s))) missing.add(`${id}: ${s} (screen)`);
      continue;
    }
    if (/#[0-9a-f]{3,8}\b|صورة !/.test(t)) continue; // a colour or an empty value put into a sentence by the static expansion
    const r = EN.tr(id, t);
    if (!r.ok) missing.add(`${id}: ${t}   ⟵ ${r.miss.join(' ¦ ')}`);
    // shared lines (cheers, camera help) can be spoken in any game, where a game may word them its own way
    for (const g of id === '*' ? ['*', ...ids] : [id]) EN.clauses(g, t).forEach((c) => clips.add(c));
  }
}
// the name of a game is spoken on the map of today's trip and in the album
for (const [id, name] of Object.entries(names)) EN.split(EN.name({ id, name })).forEach((c) => clips.add(c));
const letters = new Set(ABC.phrases().flatMap((t) => EN.split(t)));
letters.forEach((c) => clips.add(c));
const sounds = Object.fromEntries(Object.values(ABC.SOUND).filter((s) => s[1]).map(([s, ipa]) => [ABC.cap(s) + '!', ipa]));
process.stdout.write(JSON.stringify({ sounds, clauses: [...clips].sort(), letters: [...letters].filter((c) => /(^|\s)[A-Z]([\s!?.]|$)/.test(c)).sort(), missing: [...missing].sort() }));
