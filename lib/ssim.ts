// Shell-preservation gate (AI spec section 2, hard gate): deterministic code,
// server-side only. Decodes JPEG/PNG, downsamples, computes SSIM on luma OUTSIDE
// the union of edit rects. Target > 0.99 outside the mask.
import jpeg from 'jpeg-js';
import { PNG } from 'pngjs';

export type Rect = { x: number; y: number; w: number; h: number }; // normalized 0..1

export function decodeImage(buf: Buffer): { width: number; height: number; data: Uint8Array } {
  // JPEG signature
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8) {
    const raw = jpeg.decode(buf, { useTArray: true, formatAsRGBA: true });
    return { width: raw.width, height: raw.height, data: raw.data };
  }
  const png = PNG.sync.read(buf);
  return { width: png.width, height: png.height, data: png.data };
}

function downscale(img: { width: number; height: number; data: Uint8Array }, size = 256) {
  const scale = Math.min(size / img.width, size / img.height);
  const w = Math.max(8, Math.round(img.width * scale));
  const h = Math.max(8, Math.round(img.height * scale));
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

export function ssimOutsideMask(aBuf: Buffer, bBuf: Buffer, rects: Rect[], size = 256) {
  const a = downscale(decodeImage(aBuf), size);
  const b = downscale(decodeImage(bBuf), size);
  // Align scales by re-normalizing rects to each grid; compare full-frame SSIM on
  // pixels outside the scaled rect union.
  const inside = new Uint8Array(a.w * a.h);
  for (const r of rects) {
    const x0 = Math.floor(r.x * a.w), y0 = Math.floor(r.y * a.h);
    const x1 = Math.min(a.w - 1, Math.ceil((r.x + r.w) * a.w));
    const y1 = Math.min(a.h - 1, Math.ceil((r.y + r.h) * a.h));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) inside[y * a.w + x] = 1;
  }
  const C1 = 6.5025, C2 = 58.5225; // (0.01*255)^2, (0.03*255)^2
  const win = 8;
  let n = 0, sum = 0;
  for (let y = win; y < a.h - win; y++) {
    for (let x = win; x < a.w - win; x++) {
      if (inside[y * a.w + x]) continue;
      let ma = 0, mb = 0;
      for (let dy = -win; dy <= win; dy += 2) for (let dx = -win; dx <= win; dx += 2) {
        ma += a.luma[(y + dy) * a.w + (x + dx)]; mb += b.luma[(y + dy) * a.w + (x + dx)];
      }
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
  }
  if (n === 0) return { ssim: 1, compared: 0 };
  return { ssim: sum / n, compared: n };
}

export function changedPixelCount(aBuf: Buffer, bBuf: Buffer, rects: Rect[], threshold = 18) {
  const a = decodeImage(aBuf), b = decodeImage(bBuf);
  if (a.width !== b.width || a.height !== b.height) return { changed: -1 };
  let changed = 0;
  for (let y = 0; y < a.height; y++) {
    for (let x = 0; x < a.width; x++) {
      const i = (y * a.width + x) * 4;
      const d = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
      const inRect = rects.some(r => x / a.width >= r.x && x / a.width <= r.x + r.w && y / a.height >= r.y && y / a.height <= r.y + r.h);
      if (inRect && d > threshold * 3) changed++;
    }
  }
  return { changed };
}
