import type { Rect } from './ssim';

export const PROMPT_VERSION = 'sample@1';
export const SAMPLE_PROMPT = 'Restyle this room as a warm editorial interior: oak, linen, oatmeal and terracotta accents, soft warm lamps, clutter cleared. Keep walls, windows, doors, floor, ceiling, fixed cabinetry and camera framing exactly as they are.';

// `change` marks where edits are allowed. The shell gate scores everything outside it.
export const SAMPLES: { id: string; name: string; change: Rect[] }[] = [
  { id: 'living', name: 'Living room', change: [{ x: 0, y: 0.38, w: 1, h: 0.62 }, { x: 0.4, y: 0, w: 0.22, h: 0.18 }, { x: 0, y: 0.08, w: 0.2, h: 0.4 }] },
  { id: 'bedroom', name: 'Bedroom', change: [{ x: 0, y: 0.35, w: 1, h: 0.65 }, { x: 0.36, y: 0, w: 0.22, h: 0.18 }, { x: 0, y: 0.08, w: 0.22, h: 0.35 }] },
  { id: 'kitchen', name: 'Kitchen', change: [{ x: 0.1, y: 0.4, w: 0.82, h: 0.18 }, { x: 0.3, y: 0.75, w: 0.4, h: 0.25 }, { x: 0.4, y: 0, w: 0.2, h: 0.24 }] },
  { id: 'office', name: 'Home office', change: [{ x: 0, y: 0.38, w: 1, h: 0.62 }, { x: 0, y: 0.1, w: 0.2, h: 0.4 }, { x: 0.78, y: 0.1, w: 0.22, h: 0.4 }] },
];
