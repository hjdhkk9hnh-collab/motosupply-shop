'use client';
import { useState } from 'react';
import Thumb from './Thumb';

export default function Gallery({ images, alt, noImg }: { images: string[]; alt: string; noImg: string }) {
  const [i, setI] = useState(0);
  return (
    <div>
      <Thumb src={images[i]} alt={alt} noImg={noImg} ratio="aspect-square" eager className="rounded border border-line" />
      {images.length > 1 && (
        <ul className="mt-2 flex gap-2 overflow-x-auto pb-1">
          {images.map((s, n) => (
            <li key={s}><button type="button" onClick={() => setI(n)} aria-label={`${n + 1}`} aria-current={n === i} className={`block h-16 w-16 overflow-hidden rounded border-2 ${n === i ? 'border-ink' : 'border-line'}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s} alt="" loading="lazy" className="h-full w-full object-contain" /></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}
