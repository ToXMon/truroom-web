'use client';
import { useState } from 'react';

const FINISHES = [['warm', 'Warm oak'], ['modern', 'Modern'], ['industrial', 'Industrial'], ['coastal', 'Coastal']];

export default function StylePicker() {
  const [on, setOn] = useState('warm');
  return (
    <div>
      <img className="photo" src={`/tirage/styles/${on}.webp`} alt={`AI-generated demo living room, ${on} finish`} loading="lazy" width={1448} height={1086} />
      <div className="finishes">
        {FINISHES.map(([id, name]) => <button key={id} className="btn-quiet" aria-pressed={on === id} onClick={() => setOn(id)}>{name}</button>)}
      </div>
    </div>
  );
}
