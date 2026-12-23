// Bağımlılıksız derleme: kaynakları denetler, dist/ klasörüne kopyalar.
import { cpSync, mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { STEPS, TALK, POS, PEOPLE, SHARDS } from '../src/story.js';
import * as M from '../src/world.js';
for (const f of readdirSync('src')) execFileSync(process.execPath, ['--check', `src/${f}`]);
const fail = m => { console.error('HATA: ' + m); process.exit(1); };
for (const s of STEPS) if (s.at && !POS[s.at]) fail(`bilinmeyen konum: ${s.at}`);
for (const [k, l] of Object.entries(TALK)) for (const [who, t] of l) if (!PEOPLE[who] || !t) fail(`bozuk diyalog: ${k}`);
// Her hedefe iskeleden yürüyerek ulaşılabiliyor mu?
const goals = [...Object.values(POS), ...SHARDS.map(s => [s.x, s.y]), ...M.CANS, ...M.LAMPS.map(l => [l.x, l.y])];
M.plant([...Object.values(POS), ...SHARDS.map(s => [s.x, s.y])]);
const q = [[900, 1425]], seen = new Set(['900,1425']);
while (q.length) { const [x, y] = q.pop(); for (const [a, b] of [[15, 0], [-15, 0], [0, 15], [0, -15]]) { const k = `${x + a},${y + b}`; if (!seen.has(k) && M.walkable(x + a, y + b)) { seen.add(k); q.push([x + a, y + b]); } } }
const pts = [...seen].map(s => s.split(',').map(Number));
for (const [x, y] of goals) if (!pts.some(p => Math.hypot(p[0] - x, p[1] - y) < 24)) fail(`ulaşılamayan nokta: ${x},${y}`);
rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
for (const f of ['index.html', 'style.css', 'src']) cpSync(f, `dist/${f}`, { recursive: true });
writeFileSync('dist/.nojekyll', '');
console.log(`Derleme tamam: ${goals.length} hedefin hepsine ulaşılabiliyor.`);
