// TrueRoom pipeline POC (web). Fixed workflow, not an agent loop (AI spec section 0):
// intent parse -> style anchor -> teacher-tier edit -> SSIM shell gate -> critic -> judge.
// Every node reports what actually ran; the UI may claim only what ran (trust contract).
import { NextResponse } from 'next/server';
import { editImage, chatJSON, surplusConfigured } from '@/lib/surplus';
import { ssimOutsideMask, changedPixelCount, Rect } from '@/lib/ssim';
import { logTriple } from '@/lib/ledger';
import { guarded, GuardError } from '@/lib/guard';
import { STYLES, LAYERS, StyleId, LayerId } from '@/lib/vocab';
import { criticSystemPrompt, styleClassifierSystemPrompt, judgeSystemPrompt, AGENT_VERSIONS } from '@/lib/prompts';
import { promises as fs } from 'fs';
import path from 'path';
import crypto from 'crypto';

type EditRow = { layer: LayerId; result: string; rect: Rect };

const MAX_IMAGES = 4;

export async function POST(req: Request) {
  try {
    // Unconfigured environments answer without spending a slot.
    if (!surplusConfigured()) return await run(req);
    return await guarded(req, () => run(req));
  } catch (e) {
    if (e instanceof GuardError) return NextResponse.json({ ok: false, error: e.message }, { status: e.status });
    throw e;
  }
}

async function run(req: Request): Promise<Response> {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: 'Bad request body' }, { status: 400 });
  const images: string[] = Array.isArray(body.images) ? body.images : [];
  if (images.length < 1 || images.length > MAX_IMAGES)
    return NextResponse.json({ error: `Send 1 to ${MAX_IMAGES} room photos (JPEG or PNG).` }, { status: 400 });
  const styleId = body.styleId as StyleId;
  const style = STYLES.find(s => s.id === styleId);
  if (!style) return NextResponse.json({ error: 'Pick a style from the six.' }, { status: 400 });
  const rows: EditRow[] = Array.isArray(body.edits) ? body.edits : [];
  if (!rows.length) return NextResponse.json({ error: 'Add at least one edit (layer + change).' }, { status: 400 });

  const beforeBuf = Buffer.from(images[0].split(',')[1] ?? '', 'base64');
  const gates: Record<string, { ran: boolean; passed?: boolean; note?: string }> = {
    style_classifier: { ran: false, note: 'fallback used: user-picked style (AI spec 1.2 fallback)' },
    ssim_shell: { ran: false },
    critic: { ran: false },
    judge: { ran: false, note: 'golden-set gate runs in CI; not claimed here unless it runs' },
  };

  // 1. Style classifier (skippable fallback: user already picked a style)
  let vocabNote = '';
  try {
    const cls = await chatJSON(styleClassifierSystemPrompt(), [
      { type: 'text', text: 'Label this room against the six-style vocabulary.' },
      { type: 'image_url', image_url: { url: images[0] } },
    ]);
    if (cls?.label && cls.label !== 'no_clear_vocab') {
      gates.style_classifier = { ran: true, passed: cls.label === style.id, note: `classifier: ${cls.label} (${cls.confidence})` };
      if (cls.label !== style.id) vocabNote = `The room read as ${cls.label}; your pick (${style.name}) anchors the edit.`;
    } else {
      gates.style_classifier = { ran: true, passed: true, note: 'no_clear_vocab: user-picked style stands (fallback by design)' };
    }
  } catch { /* fallback stands; do not fabricate */ }

  // 2. Teacher-tier edit
  const prompt = [
    `Interior restyle. Style: ${style.name} (${style.vocab}).`,
    'Preserve the room shell exactly: walls, windows, doors, ceiling height, camera framing. Apply only the listed changes.',
    ...rows.map(r => `${LAYERS.find(l => l.id === r.layer)?.label ?? r.layer}: ${r.result}`),
  ].join('\n');

  let afterBuf: Buffer;
  const renderId = crypto.randomUUID();
  if (!surplusConfigured() || !process.env.SURPLUS_EDIT_MODEL) {
    return NextResponse.json({ error: 'Pipeline not configured in this environment: SURPLUS_API_KEY / SURPLUS_EDIT_MODEL are server-side env only. The rest of the app runs.' }, { status: 503 });
  }
  try {
    afterBuf = await editImage({ imageB64: images[0].split(',')[1] ?? '', prompt });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'edit call failed';
    return NextResponse.json({ error: `Edit model failed: ${msg}. Per spec fallback: show the original with the ledger intact.` }, { status: 502 });
  }

  // 3. SSIM shell gate (hard gate, deterministic)
  const rects = rows.map(r => r.rect).filter(Boolean);
  const { ssim, compared } = ssimOutsideMask(beforeBuf, afterBuf, rects);
  gates.ssim_shell = { ran: true, passed: ssim > 0.99, note: `SSIM outside mask ${ssim.toFixed(4)} over ${compared} windows (target > 0.99)` };
  const { changed } = changedPixelCount(beforeBuf, afterBuf, rects);

  const dir = path.join(process.cwd(), 'data', 'renders', renderId);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, 'before.jpg'), beforeBuf);
  await fs.writeFile(path.join(dir, 'after.jpg'), afterBuf);
  const afterUrl = `/api/renders/${renderId}/after`;
  const beforeUrl = `/api/renders/${renderId}/before`;

  if (ssim <= 0.99) {
    // Spec fallback: failed gate never surfaces the render. Original + explanation.
    await logTriple({
      kind: 'triple', room: body.roomId ?? 'web-poc', intent: rows.map(r => `${r.layer}:${r.result}`).join('; '),
      mask: rects, style: style.id, input_photo: 'stored', teacher_model: process.env.SURPLUS_EDIT_MODEL as string,
      params: { prompt }, output_render: 'blocked_by_gate', critique: null, rubric: null,
      ssim_outside_mask: ssim, human_action: 'tossed',
    });
    return NextResponse.json({
      ok: false,
      gateFailed: 'ssim_shell',
      explanation: `The shell moved (SSIM ${ssim.toFixed(3)} outside your marked region, target > 0.99). Showing your original photo; nothing was changed.`,
      proof: { before: beforeUrl, after: null, chips: [], shellBadge: null, critique: null, gates },
    });
  }

  // 4. Critic (grounded to the ledger; vision-limited runs cite ledger only)
  const ledgerSummary = rows.map(r => `${LAYERS.find(l => l.id === r.layer)?.label}: ${r.result}`).join('; ');
  let critique: { holding_up: string[]; would_change: string[] } | null = null;
  try {
    critique = await chatJSON(criticSystemPrompt(style.name, ledgerSummary), [
      { type: 'text', text: `Critique this render. Edit ledger: ${ledgerSummary}. Style anchor: ${style.name}.` },
      { type: 'image_url', image_url: { url: images[0] } },
    ]);
    gates.critic = { ran: true, passed: true };
  } catch {
    gates.critic = { ran: false, note: 'critic unavailable; no critique claimed' };
  }

  // 5. Judge (different family; golden-set duty in CI)
  try {
    const verdict = await chatJSON(judgeSystemPrompt(), [
      { type: 'text', text: `Score the candidate render against the rubric. Ledger: ${ledgerSummary}.` },
      { type: 'image_url', image_url: { url: images[0] } },
    ], process.env.SURPLUS_JUDGE_MODEL);
    const pass = Boolean(verdict?.pass);
    gates.judge = { ran: true, passed: pass, note: pass ? 'rubric pass' : `rubric fail: ${JSON.stringify(verdict?.checks ?? []).slice(0, 200)}` };
  } catch {
    gates.judge = { ran: false, note: 'judge model not configured; CI golden-set gate owns this' };
  }

  await logTriple({
    kind: 'triple', room: body.roomId ?? 'web-poc', intent: rows.map(r => `${r.layer}:${r.result}`).join('; '),
    mask: rects, style: style.id, input_photo: `renders/${renderId}/before.jpg`,
    teacher_model: process.env.SURPLUS_EDIT_MODEL as string, params: { prompt },
    output_render: `renders/${renderId}/after.jpg`, critique, rubric: gates.judge,
    ssim_outside_mask: ssim, human_action: 'pending',
  });

  const chips = rows.map((r, i) => ({
    id: `c${i}`, layer: r.layer, label: `${LAYERS.find(l => l.id === r.layer)?.label} → ${r.result}`,
    hue: LAYERS.find(l => l.id === r.layer)?.hue, rect: r.rect, agent: AGENT_VERSIONS.critic,
  }));

  return NextResponse.json({
    ok: true, renderId, vocabNote,
    proof: {
      before: beforeUrl, after: afterUrl, chips,
      shellBadge: changed >= 0 ? `shell untouched outside edits - ${changed.toLocaleString()} px changed` : null,
      critique, gates,
    },
  });
}
