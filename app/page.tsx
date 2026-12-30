import Link from 'next/link';
import BeforeAfter from '@/components/BeforeAfter';
import LazyVideo from '@/components/LazyVideo';
import SampleRoom from '@/components/SampleRoom';
import StylePicker from '@/components/StylePicker';
import Tour from '@/components/Tour';
import WaitlistForm from '@/components/WaitlistForm';
import { FLAGS } from '@/lib/flags';

export default function Landing() {
  return (
    <main>
      <div className="hero">
        <LazyVideo className="hero-bg" src="/tirage/loop/morph.mp4" media="(min-width: 900px)" label="AI-generated demo room changing finishes" />
        <header className="edge bar">
          <span className="display" style={{ fontSize: 22 }}>Tirage</span>
          <nav className="meta" style={{ display: 'flex', gap: 20 }}>
            <Link href="/pipeline" className="link-underline">Your photo</Link>
            <Link href="/pro" className="link-underline">For contractors</Link>
          </nav>
        </header>
        <div className="edge hero-copy">
          <h1>Your room, printed true.</h1>
          <p>See a room restyled, in a style you can name.</p>
          <a className="btn-primary" href="#sample">Try a sample room</a>
        </div>
      </div>

      <section className="edge section" style={{ paddingTop: 24 }}>
        <BeforeAfter before="/tirage/hero/before.webp" after="/tirage/hero/after.webp" alt="AI-generated demo living room" hero />
        <p className="meta">AI-generated demo room. Drag to compare.</p>
        <LazyVideo className="photo mobile-only" src="/tirage/hero/before-after.mp4" media="(max-width: 899px)" label="AI-generated demo room, before and after" />
      </section>

      <section id="sample" className="edge section">
        <h2>Try a sample room</h2>
        <p className="meta">No signup. Pick a room. AI-generated demo rooms.</p>
        <SampleRoom />
      </section>

      {FLAGS.tour_3d && (
        <section className="edge section">
          <h2>Step inside your render.</h2>
          <p className="meta">AI-generated demo room in 3D. Drag to look around.</p>
          <Tour />
        </section>
      )}

      <section className="edge section split">
        <div>
          <h2>One room, four finishes.</h2>
          <p className="meta">AI-generated demo room.</p>
          <StylePicker />
        </div>
        <div>
          <h2>Every render is a numbered pull.</h2>
          <p className="meta">A card for your room. AI-generated demo shown.</p>
          <img className="card" src="/tirage/cards/pull-card.webp" alt="Tirage pull card No. 001 of an AI-generated demo living room" loading="lazy" width={1200} height={1500} />
        </div>
      </section>

      <section className="edge section">
        <h2>Pieces, from every side.</h2>
        <p className="meta">Built in 48 hours. AI-generated furniture.</p>
        <LazyVideo className="proof" src="/tirage/proof/turntables.mp4" poster="/tirage/proof/turntables-poster.webp" label="AI-generated furniture turning" />
      </section>

      <section id="waitlist" className="edge section">
        <h2>Want it for your own room?</h2>
        <div style={{ maxWidth: 420, marginTop: 16 }}><WaitlistForm /></div>
        <p className="meta" style={{ marginTop: 12 }}>The first 100 emails get their own room walked in 3D, free, before v2 ships publicly.</p>
      </section>

      <footer className="edge meta" style={{ paddingBlock: 32 }}>Built in the open by Moluzo Technologies. Demo images on this page are AI-generated.</footer>
    </main>
  );
}
