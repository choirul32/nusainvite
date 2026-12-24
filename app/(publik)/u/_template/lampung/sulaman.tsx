import type { Motif } from './sulam.ts';

/* Satu motif (huruf atau medali) sebagai SVG. Hiasan saja; teks aslinya selalu ada di HTML. */
export default function Sulaman({ motif, kelas = '' }: { motif: Motif; kelas?: string }) {
  const jalur: Record<string, string> = { '#': '', o: '', r: '' };
  motif.forEach((b, y) => [...b].forEach((w, x) => { if (w in jalur) jalur[w] += `M${x} ${y}h.9v.8h-.9z`; }));
  return (
    <svg className={`lp-sulaman ${kelas}`} viewBox={`0 0 ${motif[0]?.length ?? 1} ${motif.length}`} aria-hidden="true">
      <path className="lp-e" d={jalur['#']} /><path className="lp-p" d={jalur.o} /><path className="lp-m" d={jalur.r} />
    </svg>
  );
}
