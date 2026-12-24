// Which Arabic sentences sound different for a girl or for a boy: runs src/who.js (the same code as in the app).
//   stdin:  ["Arabic text", …]    stdout: { f: {text: "as said to a girl"}, m: {text: "as said to a boy"} } (only where something changes)
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const src = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
const window = { App: {} };
vm.runInContext(fs.readFileSync(path.join(src, 'who.js'), 'utf8'), vm.createContext({ window }), { filename: 'who.js' });
const { fix } = window.App.Who, out = { f: {}, m: {} };
for (const t of JSON.parse(fs.readFileSync(0, 'utf8'))) for (const g of ['f', 'm']) { const r = fix(t, g); if (r !== t) out[g][t] = r; }
process.stdout.write(JSON.stringify(out));
