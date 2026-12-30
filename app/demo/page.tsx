import Link from 'next/link';

const CLIPS = [
  { room: 'Living room (design partner, clip 1)', cuts: '15s X cut + 45s vertical' },
  { room: 'Living room (design partner, clip 2)', cuts: '15s X cut + 45s vertical' },
  { room: "Tolu's living room", cuts: '15s X cut + 45s vertical' },
  { room: "Tolu's kitchen", cuts: '15s X cut + 45s vertical' },
];

export default function Demo() {
  return (
    <main className="edge" style={{ paddingBlock: 40 }}>
      <p className="tiny-caps">The same ugly room, six apps</p>
      <h1 style={{ fontSize: 40, marginTop: 8 }}>Demo: real rooms, real proof.</h1>
      <p style={{ marginTop: 16, maxWidth: '56ch', color: 'var(--ink-muted)' }}>
        Four walkthrough clips render from the same photo sets the pipeline stores; the before and
        after strips export straight from proof cards. When v1 is installable, the anchor reply on
        the quinton thread ships with these cuts.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 16, marginTop: 32 }}>
        {CLIPS.map(c => (
          <div key={c.room} style={{ border: '1px solid var(--line)', borderRadius: 12, background: 'var(--bg-sunken)', minHeight: 200, display: 'grid', placeItems: 'center', textAlign: 'center', padding: 24 }}>
            <div>
              <p className="tiny-caps">Clip slot - renders ahead of v2</p>
              <p className="display" style={{ fontSize: 18, marginTop: 8 }}>{c.room}</p>
              <p className="meta">{c.cuts}</p>
            </div>
          </div>
        ))}
      </div>
      <p style={{ marginTop: 32 }}><Link href="/pipeline" className="link-underline">Run the pipeline yourself</Link></p>
    </main>
  );
}
