import type { CSSProperties } from 'react';

/* Potongan kecil yang dipakai banyak bagian: ikon sprite, hiasan kawung, dan gaya custom property. */

/** Custom property CSS (--d, --x, ...) sebagai style React. */
export const gaya = (o: Record<string, string | number>) => o as CSSProperties;

export function Ikon({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" focusable="false">
      <use href={`#pj-i-${id}`} />
    </svg>
  );
}

export function Hias({ pop = false }: { pop?: boolean }) {
  return (
    <div className={`pj-hias${pop ? ' pj-pop' : ''}`} style={pop ? gaya({ '--d': 0 }) : undefined}>
      <svg aria-hidden="true" focusable="false"><use href="#pj-kawung" /></svg>
    </div>
  );
}
