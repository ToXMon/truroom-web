'use client';
import { useState } from 'react';

export default function WaitlistForm() {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState('sending');
    const res = await fetch('/api/waitlist', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email }) });
    const data = await res.json();
    if (res.ok) { setState('done'); setMessage(`${data.offer} (you are #${data.position})`); }
    else { setState('error'); setMessage(data.error ?? 'Something went wrong.'); }
  }

  if (state === 'done') return <p style={{ padding: 16, border: '1px solid var(--line)', borderRadius: 12, background: 'var(--bg-elevated)' }}>{message}</p>;

  return (
    <form onSubmit={submit} style={{ display: 'flex', gap: 8 }}>
      <input className="field" type="email" required placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} aria-label="Email for the waitlist" />
      <button className="btn-primary" disabled={state === 'sending'}>{state === 'sending' ? 'Joining…' : 'Join the list'}</button>
      {state === 'error' && <p className="meta" style={{ color: 'var(--fail)' }}>{message}</p>}
    </form>
  );
}
