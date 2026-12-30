// SSIM helper shared by the eval runner (mirrors lib/ssim.ts logic).
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

export function decodeImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) {
    const raw = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true });
    return { width: raw.width, height: raw.height, data: raw.data };
  }
  const png = PNG.sync.read(buf);
  return { width: png.width, height: png.height, data: png.data };
}
function downscale(img, size = 256) {
  const scale = Math.min(size / img.width, size / img.height);
  const w = Math.max(8, Math.round(img.width * scale)), h = Math.max(8, Math.round(img.height * scale));
  const out = new Float64Array(w * h);
  for (let y = 0; y < h; y++) {
    const sy = Math.min(img.height - 1, Math.floor(y / scale));
    for (let x = 0; x < w; x++) {
      const sx = Math.min(img.width - 1, Math.floor(x / scale));
      const i = (sy * img.width + sx) * 4;
      out[y * w + x] = 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
    }
  }
  return { w, h, luma: out };
}
export function ssimOutsideMask(aBuf, bBuf, rects, size = 256) {
  const a = downscale(decodeImage(aBuf), size), b = downscale(decodeImage(bBuf), size);
  const inside = new Uint8Array(a.w * a.h);
  for (const r of rects) {
    const x0 = Math.floor(r.x * a.w), y0 = Math.floor(r.y * a.h);
    const x1 = Math.min(a.w - 1, Math.ceil((r.x + r.w) * a.w));
    const y1 = Math.min(a.h - 1, Math.ceil((r.y + r.h) * a.h));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) inside[y * a.w + x] = 1;
  }
  const C1 = 6.5025, C2 = 58.5225, win = 8;
  let n = 0, sum = 0;
  for (let y = win; y < a.h - win; y++) for (let x = win; x < a.w - win; x++) {
    if (inside[y * a.w + x]) continue;
    let ma = 0, mb = 0;
    for (let dy = -win; dy <= win; dy += 2) for (let dx = -win; dx <= win; dx += 2) { ma += a.luma[(y + dy) * a.w + (x + dx)]; mb += b.luma[(y + dy) * a.w + (x + dx)]; }
    const k = 81; ma /= k; mb /= k;
    let va = 0, vb = 0, cov = 0;
    for (let dy = -win; dy <= win; dy += 2) for (let dx = -win; dx <= win; dx += 2) {
      const da = a.luma[(y + dy) * a.w + (x + dx)] - ma, db = b.luma[(y + dy) * a.w + (x + dx)] - mb;
      va += da * da; vb += db * db; cov += da * db;
    }
    va /= k - 1; vb /= k - 1; cov /= k - 1;
    sum += ((2 * ma * mb + C1) * (2 * cov + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2));
    n++;
  }
  return n ? sum / n : 1;
}
