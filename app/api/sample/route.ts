// The landing page's sample render. Seeded renders by default (free, no model call).
// With SAMPLE_LIVE=1 and Surplus configured it runs the real edit model behind the spend guard and shell gate.
import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { PNG } from 'pngjs';
import { SAMPLES, SAMPLE_PROMPT, PROMPT_VERSION } from '@/lib/samples';
import { guarded, GuardError } from '@/lib/guard';
import { editImage, surplusConfigured } from '@/lib/surplus';
import { decodeImage, ssimOutsideMask } from '@/lib/ssim';
import { logSample } from '@/lib/ledger';

const MIN_SSIM = Number(process.env.SAMPLE_SSIM_MIN ?? 0.99);
const pub = (...p: string[]) => path.join(process.cwd(), 'public', 'tirage', ...p);

async function watermarked(render: Buffer) {
  const img = decodeImage(render);
  const mark = PNG.sync.read(await fs.readFile(pub('sample', 'watermark.png')));
  const out = new PNG({ width: img.width, height: img.height });
  out.data = Buffer.from(img.data);
  const scale = img.width / 1448;
  const w = Math.round(mark.width * scale), h = Math.round(mark.height * scale);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const s = (Math.floor(y / scale) * mark.width + Math.floor(x / scale)) * 4;
    const d = ((img.height - h + y) * img.width + (img.width - w + x)) * 4;
    const a = mark.data[s + 3] / 255;
    for (let c = 0; c < 3; c++) out.data[d + c] = Math.round(mark.data[s + c] * a + out.data[d + c] * (1 - a));
  }
  return PNG.sync.write(out);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const room = SAMPLES.find(s => s.id === body?.room);
  if (!room) return NextResponse.json({ error: 'Pick one of the sample rooms.' }, { status: 400 });
  const seeded = { image: `/tirage/sample/${room.id}.webp`, source: 'seeded' };
  const live = process.env.SAMPLE_LIVE === '1' && surplusConfigured() && process.env.SURPLUS_EDIT_MODEL;
  if (!live) return NextResponse.json(seeded);

  const cache = path.join(process.cwd(), 'data', 'samples', `${room.id}-${PROMPT_VERSION}.png`);
  const asUrl = (b: Buffer) => `data:image/png;base64,${b.toString('base64')}`;
  try {
    return NextResponse.json({ image: asUrl(await fs.readFile(cache)), source: 'live' });
  } catch { /* not rendered yet */ }

  try {
    return await guarded(req, async () => {
      const before = await fs.readFile(pub('sample', `${room.id}-before.jpg`));
      const after = await editImage({ imageB64: before.toString('base64'), prompt: SAMPLE_PROMPT });
      const { ssim } = ssimOutsideMask(before, after, room.change);
      const passed = ssim >= MIN_SSIM;
      await logSample({ room: room.id, prompt_version: PROMPT_VERSION, model: process.env.SURPLUS_EDIT_MODEL, ssim_outside_mask: ssim, passed });
      if (!passed) return NextResponse.json({ retry: true, error: 'That render moved the room itself, so we are not showing it. Try again.' }, { status: 422 });
      const png = await watermarked(after);
      await fs.mkdir(path.dirname(cache), { recursive: true });
      await fs.writeFile(cache, png);
      return NextResponse.json({ image: asUrl(png), source: 'live' });
    });
  } catch (e) {
    if (e instanceof GuardError) return NextResponse.json({ error: e.message }, { status: e.status });
    return NextResponse.json({ retry: true, error: 'The render did not finish. Try again.' }, { status: 502 });
  }
}
