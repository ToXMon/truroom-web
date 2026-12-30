// Render ledger: JSONL store for training triples + waitlist (AI spec section 5).
// Supabase is the deploy target (env); local JSONL is the dev/POC fallback.
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

const DATA = path.join(process.cwd(), 'data');
async function appendJSONL(file: string, row: unknown) {
  await fs.mkdir(DATA, { recursive: true });
  await fs.appendFile(path.join(DATA, file), JSON.stringify({ ...row as object, ts: new Date().toISOString(), id: crypto.randomUUID() }) + '\n');
}
export async function readJSONL(file: string): Promise<unknown[]> {
  try {
    const text = await fs.readFile(path.join(DATA, file), 'utf8');
    return text.split('\n').filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return { malformed: l }; } });
  } catch { return []; }
}
export const logWaitlist = (row: { email: string; source?: string }) => appendJSONL('waitlist.jsonl', { kind: 'waitlist', ...row });
export type Triple = {
  kind: 'triple'; room: string; intent: string; mask: unknown[]; style: string;
  input_photo: string; teacher_model: string; params: Record<string, unknown>;
  output_render: string; critique: unknown; rubric: unknown; ssim_outside_mask: number;
  human_action: 'kept' | 'tossed' | 're-run' | 'pending'; cost_usd?: number;
};
export const logTriple = (t: Triple) => appendJSONL('renders.jsonl', t);
export const logSample = (row: Record<string, unknown>) => appendJSONL('sample-renders.jsonl', { kind: 'sample', ...row });
export const readTriples = () => readJSONL('renders.jsonl');
export const readWaitlist = () => readJSONL('waitlist.jsonl');
