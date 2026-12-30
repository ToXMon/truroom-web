import { promises as fs } from 'fs';
import path from 'path';
export async function GET(_req: Request, { params }: { params: { id: string; frame: string } }) {
  const safeId = params.id.replace(/[^a-f0-9-]/gi, '');
  const safeFrame = params.frame.replace(/[^a-z]/gi, '');
  try {
    const buf = await fs.readFile(path.join(process.cwd(), 'data', 'renders', safeId, `${safeFrame}.jpg`));
    return new Response(new Uint8Array(buf), { headers: { 'content-type': 'image/jpeg', 'cache-control': 'private, max-age=3600' } });
  } catch { return new Response('Not found', { status: 404 }); }
}
