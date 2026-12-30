// Spend guard for every route that calls a paid model: per-IP rate limit, global daily cap, small queue.
// In memory: counts reset on restart and are per instance. Run one instance, or move these to a shared store.
const PER_IP = Number(process.env.RENDERS_PER_IP_PER_HOUR ?? 3);
const DAILY = Number(process.env.DAILY_RENDER_CAP ?? 40);
const MAX_WAITING = 5;
const hits = new Map<string, number[]>();
let day = '';
let used = 0;
let waiting = 0;
let tail: Promise<unknown> = Promise.resolve();

export class GuardError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export function clientIp(req: Request) {
  // Trustworthy only behind a proxy that overwrites this header. The daily cap holds either way.
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

export async function guarded<T>(req: Request, work: () => Promise<T>): Promise<T> {
  const now = Date.now();
  const today = new Date().toISOString().slice(0, 10);
  if (today !== day) { day = today; used = 0; hits.clear(); }
  const ip = clientIp(req);
  const recent = (hits.get(ip) ?? []).filter(t => now - t < 3_600_000);
  if (recent.length >= PER_IP) throw new GuardError('You have used your renders for this hour. Try again later.', 429);
  if (used >= DAILY) throw new GuardError("Today's render budget is used up. Try again tomorrow.", 429);
  if (waiting >= MAX_WAITING) throw new GuardError('The render queue is full. Try again in a minute.', 429);
  hits.set(ip, [...recent, now]);
  used++;
  waiting++;
  const run = tail.then(work, work);
  tail = run.catch(() => undefined);
  try { return await run; } finally { waiting--; }
}
