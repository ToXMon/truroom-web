'use client';
// Walkable 3D room (.sog) on PlayCanvas. Engine and 12 MB scene load only after the visitor asks.
import { useEffect, useRef, useState } from 'react';

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export default function Tour() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [state, setState] = useState<'idle' | 'loading' | 'ready' | 'video'>('idle');
  const view = useRef({ yaw: 0, pitch: -21, z: 0 });
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);

  async function enter() {
    setState('loading');
    try {
      if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no webgl2');
      const pc = await import('playcanvas');
      const el = canvas.current!;
      const app = new pc.Application(el, { graphicsDeviceOptions: { antialias: false } });
      app.setCanvasFillMode(pc.FILLMODE_NONE);
      app.setCanvasResolution(pc.RESOLUTION_AUTO);
      const camera = new pc.Entity('camera');
      camera.addComponent('camera', { fov: 88, horizontalFov: true, nearClip: 0.05, clearColor: new pc.Color(0.93, 0.9, 0.84) });
      app.root.addChild(camera);
      app.on('update', () => {
        const v = view.current;
        camera.setLocalEulerAngles(v.pitch, v.yaw, 0);
        camera.setLocalPosition(0, 0, -v.z);
      });
      const asset = new pc.Asset('room', 'gsplat', { url: '/tirage/tour/room.sog' });
      asset.on('error', () => setState('video'));
      asset.ready(() => {
        const room = new pc.Entity('room');
        room.addComponent('gsplat', { asset });
        room.setLocalEulerAngles(180, 0, 0); // scene is y-down, z-forward
        app.root.addChild(room);
        setState('ready');
      });
      app.assets.add(asset);
      app.assets.load(asset);
      app.start();
      stop.current = () => app.destroy();
    } catch { setState('video'); }
  }

  // Stay close to the captured viewpoint: the scene falls apart far from it.
  const look = (dx: number, dy: number, dz = 0) => {
    const v = view.current;
    v.yaw = clamp(v.yaw + dx, -25, 25); v.pitch = clamp(v.pitch + dy, -30, -12); v.z = clamp(v.z + dz, 0, 0.3);
  };
  const last = useRef<{ x: number; y: number } | null>(null);

  if (state === 'video') return <video className="photo" src="/tirage/tour/room-move.mp4" poster="/tirage/tour/room-poster.webp" autoPlay muted loop playsInline controls />;
  return (
    <div className="tour">
      <canvas ref={canvas} tabIndex={0} aria-label="3D room. Drag to look around, arrow keys to move."
        onPointerDown={e => { last.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId); }}
        onPointerMove={e => { if (!e.buttons || !last.current) return; look((e.clientX - last.current.x) * 0.12, (e.clientY - last.current.y) * 0.1); last.current = { x: e.clientX, y: e.clientY }; }}
        onKeyDown={e => {
          const k: Record<string, [number, number, number]> = { ArrowLeft: [3, 0, 0], ArrowRight: [-3, 0, 0], ArrowUp: [0, 0, 0.04], ArrowDown: [0, 0, -0.04] };
          if (k[e.key]) { e.preventDefault(); look(...k[e.key]); }
        }} />
      {state !== 'ready' && (
        <div className="tour-cover">
          <img src="/tirage/tour/room-poster.webp" alt="" loading="lazy" />
          <button className="btn-primary" onClick={enter} disabled={state === 'loading'}>{state === 'loading' ? 'Loading the room…' : 'Step inside (12 MB)'}</button>
        </div>
      )}
    </div>
  );
}
