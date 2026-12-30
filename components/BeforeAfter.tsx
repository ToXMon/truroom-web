'use client';
import { useRef, useState } from 'react';

export default function BeforeAfter({ before, after, alt, hero }: { before: string; after: string; alt: string; hero?: boolean }) {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  // The hero ships an 800px variant for phones and loads first.
  const set = (src: string) => hero ? { srcSet: `${src.replace('.webp', '-800.webp')} 800w, ${src} 1448w`, sizes: '(min-width: 900px) 1076px, 100vw', fetchPriority: 'high' as const } : {};
  const move = (e: React.PointerEvent) => {
    const b = ref.current!.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((e.clientX - b.left) / b.width) * 100)));
  };
  return (
    <div ref={ref} className="compare"
      onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={e => { if (e.buttons) move(e); }}>
      <img src={before} {...set(before)} alt={`Before: ${alt}`} draggable={false} width={1448} height={1086} />
      <img src={after} {...set(after)} alt={`After: ${alt}`} draggable={false} width={1448} height={1086} className="compare-top" style={{ clipPath: `inset(0 0 0 ${pos}%)` }} />
      <div className="compare-line" style={{ left: `${pos}%` }} aria-hidden="true"><span>‹ ›</span></div>
      <span className="tag" style={{ left: 12 }}>before</span>
      <span className="tag" style={{ right: 12 }}>after</span>
      <input type="range" min={0} max={100} value={Math.round(pos)} onChange={e => setPos(Number(e.target.value))} aria-label="Compare before and after" className="sr-range" />
    </div>
  );
}
