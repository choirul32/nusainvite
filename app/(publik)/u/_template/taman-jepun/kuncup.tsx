import type { CSSProperties } from 'react';
import { KELOPAK } from './aset';

/* Jepun lima kelopak yang mekar memutar. Kemekaran diatur satu variabel CSS: --p 0 kuncup, 1 mekar. */
export default function Kuncup({ kelas = '' }: { kelas?: string }) {
  return (
    <span className={`tj-kuncup ${kelas}`} aria-hidden="true">
      {[0, 1, 2, 3, 4].map((n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <i key={n} style={{ '--n': n } as CSSProperties}><img src={KELOPAK.src} alt="" width={KELOPAK.w} height={KELOPAK.h} draggable={false} /></i>
      ))}
    </span>
  );
}
