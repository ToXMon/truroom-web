import Link from 'next/link';
import WaitlistForm from '@/components/WaitlistForm';

export default function Landing() {
  return (
    <main>
      <header className="edge" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBlock: 20 }}>
        <span className="display" style={{ fontSize: 22 }}>TrueRoom</span>
        <nav className="meta" style={{ display: 'flex', gap: 20 }}>
          <Link href="/pipeline" className="link-underline">Try the pipeline</Link>
          <Link href="/demo" className="link-underline">Demo</Link>
          <Link href="/pro" className="link-underline">For contractors</Link>
        </nav>
      </header>

      <section className="edge fade-rise" style={{ paddingBlock: '48px 32px' }}>
        <h1 style={{ fontSize: 'clamp(40px,6vw,56px)', lineHeight: 1.02, maxWidth: '18ch' }}>
          See your room restyled.<br />Prove nothing else changed.
        </h1>
        <p style={{ marginTop: 20, maxWidth: '52ch', color: 'var(--ink-muted)' }}>
          Pick one of six styles you can name. We render the change and mark every pixel the
          model touched, so you can act on the picture instead of arguing with it.
        </p>
        <div style={{ marginTop: 28, maxWidth: 420 }}>
          <WaitlistForm />
        </div>
        <p className="meta" style={{ marginTop: 12 }}>
          The first 100 emails get their own room walked in 3D, free, before v2 ships publicly.
        </p>
      </section>

      <section className="edge" style={{ paddingBlock: 24 }}>
        <div className="hairline" />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 24, paddingBlock: 32 }}>
          <div>
            <span className="tiny-caps">The shell badge</span>
            <p style={{ marginTop: 8 }}>Every render carries a count: exactly how many pixels changed outside your edits. If a region has no chip, it is untouched, and that absence is a claim we keep true.</p>
          </div>
          <div>
            <span className="tiny-caps">Provenance chips</span>
            <p style={{ marginTop: 8 }}>Walls, floor, furniture, lighting: each change is one chip, one tap from what changed, what did not, how it was done, and what it costs to do for real.</p>
          </div>
          <div>
            <span className="tiny-caps">Before and after, one frame</span>
            <p style={{ marginTop: 8 }}>The compare is same-frame, one-to-one: drag the handle, the room stays registered. No cross-fades, no tricks, no miniature comparisons.</p>
          </div>
        </div>
        <div className="hairline" />
      </section>

      <footer className="edge meta" style={{ paddingBlock: 32 }}>
        Built in the open by Moluzo Technologies. Photos stay yours: originals are stored unaltered, and every claim on this page maps to a gate that runs.
      </footer>
    </main>
  );
}
