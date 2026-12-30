'use client';

import { useRef, useState } from 'react';
import { STYLES, LAYERS, StyleId, LayerId } from '@/lib/vocab';

type Rect = { x: number; y: number; w: number; h: number };
type EditRow = { layer: LayerId; result: string; rect: Rect };
type Chip = { id: string; layer: LayerId; label: string; hue: string; rect: Rect };
type Proof = {
  before: string | null; after: string | null; chips: Chip[];
  shellBadge: string | null;
  critique: { holding_up: string[]; would_change: string[] } | null;
  gates: Record<string, { ran: boolean; passed?: boolean; note?: string }>;
};
type RunResult = { ok: boolean; renderId?: string; vocabNote?: string; proof?: Proof; error?: string; gateFailed?: string; explanation?: string };

const DEFAULT_RECTS: Record<LayerId, Rect> = {
  paint: { x: 0.08, y: 0.05, w: 0.84, h: 0.5 },
  floor: { x: 0.05, y: 0.68, w: 0.9, h: 0.3 },
  furnish: { x: 0.25, y: 0.4, w: 0.5, h: 0.4 },
  light: { x: 0.3, y: 0.1, w: 0.4, h: 0.25 },
  keep: { x: 0, y: 0, w: 1, h: 1 },
};

export default function PipelineClient() {
  const [images, setImages] = useState<string[]>([]);
  const [styleId, setStyleId] = useState<StyleId | null>(null);
  const [rows, setRows] = useState<EditRow[]>([{ layer: 'paint', result: '', rect: DEFAULT_RECTS.paint }]);
  const [drawing, setDrawing] = useState(false);
  const [rectStart, setRectStart] = useState<{ x: number; y: number } | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<RunResult | null>(null);
  const [slider, setSlider] = useState(50);
  const stageRef = useRef<HTMLDivElement>(null);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    const picked: string[] = [];
    for (const f of Array.from(files).slice(0, 4)) {
      if (!/image\/(jpe?g|png)/.test(f.type)) continue;
      picked.push(await new Promise<string>(res => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.readAsDataURL(f); }));
    }
    setImages(picked);
  }

  function rectFromEvent(e: React.MouseEvent | React.TouchEvent, imgEl: HTMLElement): Rect {
    const box = imgEl.getBoundingClientRect();
    const client = 'touches' in e ? e.touches[0] : e;
    const cx = client.clientX, cy = client.clientY;
    const x = Math.min(1, Math.max(0, (cx - box.left) / box.width));
    const y = Math.min(1, Math.max(0, (cy - box.top) / box.height));
    const s = rectStart ?? { x, y };
    return { x: s.x, y: s.y, w: 0, h: 0 };
  }

  async function run() {
    setRunning(true); setResult(null);
    const res = await fetch('/api/pipeline/run', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ images, styleId, edits: rows.filter(r => r.result.trim()) }),
    });
    const data: RunResult = await res.json();
    setResult(data); setRunning(false); setSlider(50);
  }

  const canRun = images.length > 0 && styleId && rows.some(r => r.result.trim()) && !running;
  const proof = result?.proof;
  const afterReady = proof?.after;

  return (
    <div style={{ marginTop: 24, display: 'grid', gap: 32 }}>
      {/* 1. Capture */}
      <section>
        <h2 className="display" style={{ fontSize: 22 }}>1. Your room, 1-4 photos</h2>
        <p className="meta">JPEG or PNG. Originals are stored unaltered.</p>
        <input type="file" accept="image/jpeg,image/png" multiple onChange={e => onFiles(e.target.files)} aria-label="Room photos" style={{ marginTop: 12 }} />
        {images.length > 0 && (
          <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
            {images.map((src, i) => (
              <img key={i} src={src} alt={`Room photo ${i + 1}`} style={{ width: 96, height: 72, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--line)' }} />
            ))}
          </div>
        )}
      </section>

      {/* 2. Style */}
      <section>
        <h2 className="display" style={{ fontSize: 22 }}>2. Pick the style</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 12, marginTop: 12 }}>
          {STYLES.map(s => (
            <button key={s.id} className="style-card" aria-pressed={styleId === s.id} onClick={() => setStyleId(s.id)} style={{ padding: 14 }}>
              <span className="display" style={{ fontSize: 18, display: 'block' }}>{s.name}</span>
              <span className="meta" style={{ display: 'block', marginTop: 4 }}>{s.vocab}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Edits + region */}
      <section>
        <h2 className="display" style={{ fontSize: 22 }}>3. What should change</h2>
        <p className="meta">Name the change, then mark the region on the first photo (drag a rectangle, or use the layer default).</p>
        {images[0] && (
          <div ref={stageRef} style={{ position: 'relative', maxWidth: 560, marginTop: 12 }}
            onMouseDown={e => { setDrawing(true); setRectStart(rectFromEvent(e, stageRef.current!)); }}
            onMouseMove={e => { if (drawing && rectStart) updateRect(rectFromEvent(e, stageRef.current!)); }}
            onMouseUp={() => setDrawing(false)}>
            <img src={images[0]} alt="Region marking" style={{ width: '100%', borderRadius: 12, border: '1px solid var(--line)', display: 'block', pointerEvents: 'none' }} />
            {rows.map((r, i) => (
              <div key={i} style={{ position: 'absolute', border: `2px solid ${LAYERS.find(l => l.id === r.layer)?.hue}`, borderRadius: 4, left: `${r.rect.x * 100}%`, top: `${r.rect.y * 100}%`, width: `${r.rect.w * 100}%`, height: `${r.rect.h * 100}%`, pointerEvents: 'none' }} />
            ))}
          </div>
        )}
        {rows.map((row, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <select className="field" style={{ width: 160 }} value={row.layer}
              onChange={e => { const layer = e.target.value as LayerId; setRows(rs => rs.map((r, j) => j === i ? { ...r, layer, rect: r.rect.w ? r.rect : DEFAULT_RECTS[layer] } : r)); }}>
              {LAYERS.filter(l => l.id !== 'keep').map(l => <option key={l.id} value={l.id}>{l.label}</option>)}
            </select>
            <input className="field" style={{ flex: 1, minWidth: 220 }} placeholder={row.layer === 'paint' ? 'walls → Chantilly Lace' : row.layer === 'floor' ? 'floor → white oak wide plank' : 'what changes here'} value={row.result}
              onChange={e => setRows(rs => rs.map((r, j) => j === i ? { ...r, result: e.target.value } : r))} />
            {rows.length > 1 && <button className="btn-quiet" onClick={() => setRows(rs => rs.filter((_, j) => j !== i))}>Remove</button>}
          </div>
        ))}
        <button className="btn-quiet" style={{ marginTop: 12 }} onClick={() => setRows(rs => [...rs, { layer: 'furnish', result: '', rect: DEFAULT_RECTS.furnish }])}>Add an edit</button>
      </section>

      <button className="btn-primary" style={{ justifySelf: 'start', fontSize: 17 }} disabled={!canRun} onClick={run}>
        {running ? 'Rendering…' : 'Render the proof'}
      </button>

      {result && !result.ok && (
        <section role="alert" style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 20, background: 'var(--bg-elevated)' }}>
          <p className="display" style={{ fontSize: 20 }}>{result.explanation ?? result.error}</p>
          {result.gateFailed && <p className="meta" style={{ marginTop: 8 }}>Gate that stopped it: {result.gateFailed}. Your original photo and the ledger stand.</p>}
          {proof?.before && <img src={proof.before} alt="Your original room, unchanged" style={{ maxWidth: 480, borderRadius: 12, marginTop: 12 }} />}
        </section>
      )}

      {result?.ok && proof && (
        <section className="fade-rise" aria-label="Proof view">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 className="display" style={{ fontSize: 22 }}>The proof</h2>
            {proof.shellBadge && <span className="badge-shell">{proof.shellBadge}</span>}
          </div>
          {result.vocabNote && <p className="meta" style={{ marginTop: 6 }}>{result.vocabNote}</p>}

          <div style={{ position: 'relative', maxWidth: 560, marginTop: 12 }}>
            {proof.before && <img src={proof.before} alt="Before: your room" style={{ width: '100%', borderRadius: 12, display: 'block' }} />}
            {afterReady && (
              <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', clipPath: `inset(0 0 0 ${slider}%)`, borderRadius: 12 }}>
                <img src={proof.after!} alt="After: restyled" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </div>
            )}
            {afterReady && (
              <input type="range" min={0} max={100} value={slider} aria-label="Before and after compare" onChange={e => setSlider(Number(e.target.value))}
                style={{ position: 'absolute', left: 0, right: 0, bottom: 8, width: '100%' }} />
            )}
            {afterReady && <span className="display" style={{ position: 'absolute', top: 10, left: 12, fontSize: 13, fontStyle: 'italic' }}>before</span>}
            {afterReady && <span className="display" style={{ position: 'absolute', top: 10, right: 12, fontSize: 13, fontStyle: 'italic' }}>after</span>}
            {proof.chips.map((c, i) => (
              <span key={c.id} className="chip chip-stagger" style={{ position: 'absolute', left: `${c.rect.x * 100}%`, top: `${c.rect.y * 100}%`, borderColor: c.hue, color: c.hue, animationDelay: `${i * 40}ms` }}>
                <span className="dot" />{c.label}
              </span>
            ))}
          </div>

          {proof.critique && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 24, marginTop: 24 }}>
              <div><span className="tiny-caps">What's holding up</span>
                <ul style={{ paddingLeft: 18, marginTop: 8 }}>{proof.critique.holding_up.map((l, i) => <li key={i}>{l}</li>)}</ul></div>
              <div><span className="tiny-caps">What I'd change</span>
                <ul style={{ paddingLeft: 18, marginTop: 8 }}>{proof.critique.would_change.map((l, i) => <li key={i}>{l}</li>)}</ul></div>
            </div>
          )}

          <div style={{ marginTop: 24 }}>
            <span className="tiny-caps">What ran</span>
            {Object.entries(proof.gates).map(([name, g]) => (
              <p key={name} className="meta" style={{ marginTop: 4 }}>
                {name}: {g.ran ? (g.passed ? 'passed' : 'failed') : 'did not run'}{g.note ? ` - ${g.note}` : ''}
              </p>
            ))}
          </div>
          <p className="meta" style={{ marginTop: 16 }}>
            Kept this render? It becomes training data for the v2 model. Tossed? Tell us why in the ledger note.
          </p>
        </section>
      )}
    </div>
  );

  function updateRect(r: Rect) {
    const s = rectStart!;
    setRows(rs => rs.map((row, j) => j === rs.length - 1 ? {
      ...row,
      rect: { x: Math.min(s.x, r.x), y: Math.min(s.y, r.y), w: Math.abs(r.x - s.x), h: Math.abs(r.y - s.y) },
    } : row));
  }
}
