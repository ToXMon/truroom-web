import { NextResponse } from 'next/server';
import { logWaitlist, readWaitlist } from '@/lib/ledger';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const email = String(body?.email ?? '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'Enter a valid email.' }, { status: 400 });
  const rows = (await readWaitlist()) as { email?: string }[];
  const existing = rows.some(r => (r.email ?? '').toLowerCase() === email);
  if (!existing) await logWaitlist({ email, source: String(body?.source ?? 'landing') });
  const position = existing ? rows.findIndex(r => (r.email ?? '').toLowerCase() === email) + 1 : rows.length + 1;
  return NextResponse.json({
    ok: true,
    position,
    offer: position <= 100
      ? 'You are in the first 100: we will walk your own room in 3D, free, before v2 ships.'
      : 'You are on the list. We will send your invite when v1 opens.',
  });
}

export async function GET() {
  const rows = (await readWaitlist()) as unknown[];
  return NextResponse.json({ count: rows.length });
}
