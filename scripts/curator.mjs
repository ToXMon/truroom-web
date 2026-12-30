// Nightly background agent entrypoint: dataset export + pass-rate note to the ledger.
import { execSync } from 'child_process';
import { appendFileSync, readFileSync, existsSync } from 'fs';
import path from 'path';
const out = execSync('node scripts/export-dataset.mjs', { encoding: 'utf8' }).trim();
const src = path.join(process.cwd(), 'data', 'renders.jsonl');
const rows = existsSync(src) ? readFileSync(src, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const kept = rows.filter(r => r.human_action === 'kept').length;
const graded = rows.filter(r => r.human_action !== 'pending').length;
appendFileSync(path.join(process.cwd(), 'data', 'curator-log.jsonl'), JSON.stringify({ ts: new Date().toISOString(), note: out, kept, graded, keep_rate: graded ? kept / graded : null }) + '\n');
console.log(out);
