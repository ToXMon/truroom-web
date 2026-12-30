'use client';
import { useState } from 'react';
import { SAMPLES } from '@/lib/samples';
import BeforeAfter from './BeforeAfter';

export default function SampleRoom() {
  const [room, setRoom] = useState<string | null>(null);
  const [image, setImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pick(id: string) {
    setRoom(id); setImage(null); setError(''); setBusy(true);
    try {
      const res = await fetch('/api/sample', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ room: id }) });
      const data = await res.json();
      if (res.ok) setImage(data.image); else setError(data.error ?? 'Try again.');
    } catch { setError('The render did not finish. Try again.'); }
    setBusy(false);
  }

  return (
    <>
      <div className="picker">
        {SAMPLES.map(s => (
          <button key={s.id} className="style-card" aria-pressed={room === s.id} disabled={busy} onClick={() => pick(s.id)}>
            <img src={`/tirage/rooms/${s.id}-thumb.webp`} alt="" loading="lazy" width={480} height={360} />
            <span>{s.name}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" style={{ marginTop: 20 }}>
        {busy && <p className="meta">Rendering…</p>}
        {error && room && <p>{error} <button className="btn-quiet" onClick={() => pick(room)}>Retry</button></p>}
        {image && room && (
          <div className="result fade-rise">
            <BeforeAfter before={`/tirage/rooms/${room}-before.webp`} after={image} alt={`${room} sample`} />
            <p className="meta">AI-generated demo room. <a className="link-underline" href="#waitlist">Save your own room: join the list</a></p>
          </div>
        )}
      </div>
    </>
  );
}
