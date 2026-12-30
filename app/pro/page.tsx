import Link from 'next/link';

export default function Pro() {
  return (
    <main className="edge" style={{ paddingBlock: 40 }}>
      <p className="tiny-caps">Contractor preview seats</p>
      <h1 style={{ fontSize: 40, marginTop: 8 }}>Prove the plan before you quote it.</h1>
      <p style={{ marginTop: 16, maxWidth: '52ch', color: 'var(--ink-muted)' }}>
        Walk a client's room through six styles, then hand over the proof sheet: the after photo
        with provenance chips burned in, plus the ledger of what changed, what did not, and what
        each line costs. Preview seats are $49-99 per month while the seat is in preview; final
        pricing lands with v2.
      </p>
      <p className="meta" style={{ marginTop: 24 }}>
        Preview seats open with v1. Join the general list and mark it, or write to us.
      </p>
      <p style={{ marginTop: 32 }}><Link href="/" className="link-underline">Back to TrueRoom</Link></p>
    </main>
  );
}
