'use client';
import { useEffect, useRef, useState } from 'react';

// Poster first. The file is fetched only when visible (and matching `media`), and never for reduced motion.
export default function LazyVideo({ src, poster, className, label, media }: { src: string; poster?: string; className?: string; label: string; media?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || (media && !window.matchMedia(media).matches)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { rootMargin: '100px' });
    io.observe(ref.current!);
    return () => io.disconnect();
  }, [media]);
  return <video ref={ref} className={className} poster={poster} src={on ? src : undefined} preload="none" autoPlay muted loop playsInline aria-label={label} />;
}
