// Nightly dataset curator: validates the day's training triples, quarantines
// malformed rows, exports accepted JSONL (AI spec sections 3 + 5).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';

const src = path.join(process.cwd(), 'data', 'renders.jsonl');
const rows = existsSync(src) ? readFileSync(src, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return { malformed: true, raw: l }; } }) : [];
const REQUIRED = ['intent', 'style', 'input_photo', 'teacher_model', 'output_render', 'ssim_outside_mask'];
const good = [], quarantine = [];
for (const r of rows) {
  const bad = r.malformed || REQUIRED.some(k => r[k] === undefined || r[k] === null || r[k] === '');
  (bad ? quarantine : good).push(r);
}
const day = new Date().toISOString().slice(0, 10);
mkdirSync(path.join(process.cwd(), 'data', 'exports'), { recursive: true });
writeFileSync(path.join(process.cwd(), 'data', 'exports', `dataset-${day}.jsonl`), good.map(r => JSON.stringify(r)).join('\n'));
if (quarantine.length) writeFileSync(path.join(process.cwd(), 'data', 'exports', `quarantine-${day}.jsonl`), quarantine.map(r => JSON.stringify(r)).join('\n'));
console.log(`curator: ${good.length} accepted, ${quarantine.length} quarantined -> data/exports/dataset-${day}.jsonl`);
