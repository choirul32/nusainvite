import { useId } from 'react';
import type { Motif } from './sulam.ts';

/* Pita motif sebagai SVG berulang, setangkup di tengah layar. Dipakai di luar tirai (tepi halaman,
   pemisah bagian), jadi bisa dirender server tanpa kanvas. */

const KELAS: Record<string, string> = { '#': 'lp-e', o: 'lp-p', r: 'lp-m' };

export default function Pita({ motif, sel = 4, kelas = '' }: { motif: Motif; sel?: number; kelas?: string }) {
  const id = useId();
  const periode = Math.max(...motif.map((b) => b.length));
  const jalur: Record<string, string> = { '#': '', o: '', r: '' };
  motif.forEach((b, y) => {
    for (let x = 0; x < periode; x++) {
      const w = b[x % b.length];
      if (w in jalur) jalur[w] += `M${x} ${y}h.92v.8h-.92z`;
    }
  });
  const lebar = periode * sel;
  const tinggi = motif.length * sel;
  return (
    <svg className={`lp-pita ${kelas}`} height={tinggi} width="100%" aria-hidden="true">
      <defs>
        <pattern id={id} width={lebar} height={tinggi} patternUnits="userSpaceOnUse">
          <g transform={`scale(${sel})`}>
            {Object.entries(jalur).map(([w, d]) => (d ? <path key={w} className={KELAS[w]} d={d} /> : null))}
          </g>
        </pattern>
      </defs>
      <svg x="50%" overflow="visible"><rect x={-lebar * 40} width={lebar * 80} height={tinggi} fill={`url(#${id})`} /></svg>
    </svg>
  );
}
