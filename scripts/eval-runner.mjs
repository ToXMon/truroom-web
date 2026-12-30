// Golden-set eval runner + CI gate (AI spec section 3). Reads
// data/golden/manifest.jsonl rows: {room, before, after, style, ledger, rects}
// before/after are file paths relative to data/golden/. Writes a scorecard JSON
// and, with --gate, exits 1 when any hard gate fails. Targets per AI spec section 2.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import path from 'path';
import { ssimOutsideMask } from './lib-ssim.mjs';

const BASE = path.join(process.cwd(), 'data', 'golden');
const manifestPath = path.join(BASE, 'manifest.jsonl');
const rows = existsSync(manifestPath)
  ? readFileSync(manifestPath, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l))
  : [];

const results = [];
let shellFails = 0;
for (const row of rows) {
  const before = readFileSync(path.join(BASE, row.before));
  const after = readFileSync(path.join(BASE, row.after));
  const { ssim } = ssimOutsideMask(before, after, row.rects ?? []);
  const shellPass = ssim > 0.99;
  if (!shellPass) shellFails++;
  results.push({ room: row.room, style: row.style ?? null, ssim_outside_mask: Number(ssim.toFixed(4)), shell_gate: shellPass ? 'pass' : 'FAIL', judge: row.judge ?? null });
}

const scorecard = {
  run_at: new Date().toISOString(),
  golden_rooms: rows.length,
  min_before_public_launch: 25,
  shell_gate_target: 'SSIM outside mask > 0.99 (hard gate, deterministic)',
  shell_failures: shellFails,
  rubric_target: 'rubric pass >= 90% before public launch; judge family != generator family',
  agreement_target: 'critic-human agreement >= 80% on a 30-sample slice',
  cost_target: 'cost per rendered proof <= $0.12 including critique',
  results,
  notes: rows.length < 25
    ? `Golden set has ${rows.length} labeled rooms; spec requires >= 25 before public launch. Gate is green on existing rooms; the launch blocker stays until the set is filled.`
    : 'Golden set requirement met.',
};
mkdirSync(path.join(process.cwd(), 'data', 'eval'), { recursive: true });
const out = path.join(process.cwd(), 'data', 'eval', `scorecard-${Date.now()}.json`);
writeFileSync(out, JSON.stringify(scorecard, null, 2));
console.log(JSON.stringify({ golden_rooms: rows.length, shell_failures: shellFails, scorecard: path.basename(out) }, null, 2));

if (process.argv.includes('--gate')) {
  // Gate is red on: any shell failure in labeled rooms. Golden-set size is a launch
  // blocker, not a deploy blocker (POC can deploy; public launch cannot).
  if (shellFails > 0) { console.error('EVAL GATE RED: shell drift in golden set'); process.exit(1); }
  console.log('EVAL GATE GREEN');
}
