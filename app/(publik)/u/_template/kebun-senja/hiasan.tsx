/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import { DAUN, EUKALIPTUS, GANDUM, LAMPU, LAVENDER, MAWAR, SERUNI } from './aset';
import { blok, WARNA } from './perca';

/* Hiasan tanpa interaksi: blok perca, untaian bendera, lampu gantung, dan rangkaian bunga kering. */

const CINCIN = 6;
/** Satu blok perca. Kepingnya dikelompokkan per cincin supaya bisa disusun dari pusat ke tepi. */
export function Perca({ benih, n = 4, kelas = '', warna }: { benih: number; n?: number; kelas?: string; warna?: number[] }) {
  const jalur: Record<number, string>[] = Array.from({ length: CINCIN }, () => ({}));
  for (const k of blok(benih, 80, n, warna)) {
    const c = jalur[Math.min(CINCIN - 1, Math.floor(k.j * CINCIN))];
    c[k.w] = `${c[k.w] ?? ''}M${k.p.replaceAll(' ', 'L')}Z`;
  }
  return (
    <svg className={`kb-perca ${kelas}`} viewBox="0 0 80 80" aria-hidden="true">
      {jalur.map((c, i) => <g key={i} style={{ '--c': i } as CSSProperties}>{Object.entries(c).map(([w, d]) => <path key={w} d={d} fill={WARNA[+w]} stroke={WARNA[+w]} strokeWidth=".25" />)}</g>)}
      <path className="kb-jahit" d="M0 20L20 0M0 40L40 0M0 60L60 0M0 80L80 0M20 80L80 20M40 80L80 40M60 80L80 60" />
    </svg>
  );
}

/** Untaian bendera segitiga di atas bagian. `lendut` = turunnya tali di tengah (px). */
export function Bendera({ jumlah = 8, lendut = 46, kelas = '' }: { jumlah?: number; lendut?: number; kelas?: string }) {
  return (
    <div className={`kb-bendera ${kelas}`} aria-hidden="true" style={{ '--lendut': `${lendut}px` } as CSSProperties}>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q50 200 100 0" vectorEffect="non-scaling-stroke" /></svg>
      {Array.from({ length: jumlah }, (_, i) => {
        const t = (i + 0.5) / jumlah;
        return <img key={i} src={`/kebun-senja/bendera-${(i % 5) + 1}.svg`} alt="" width={64} height={62} draggable={false} style={{ '--t': t, '--y': 4 * t * (1 - t), '--m': (1 - 2 * t).toFixed(3), '--i': i } as CSSProperties} />;
      })}
    </div>
  );
}

/** Lampu ladang tergantung; letaknya diatur CSS per bagian. */
export const Lampu = ({ jumlah = 3 }: { jumlah?: number }) => (
  <div className="kb-lampu" aria-hidden="true">{Array.from({ length: jumlah }, (_, i) => <i key={i} style={{ '--i': i } as CSSProperties}><img src={LAMPU.src} alt="" width={LAMPU.w} height={LAMPU.h} draggable={false} /></i>)}</div>
);

const RANGKAI = [
  [GANDUM, -58, 88], [EUKALIPTUS, -34, 96], [LAVENDER, -10, 84], [GANDUM, 16, 92], [EUKALIPTUS, 44, 82], [DAUN, 70, 46],
] as const;
/** Seikat bunga kering yang diselipkan di sudut bingkai. */
export function Rangkai({ kelas = '' }: { kelas?: string }) {
  return (
    <span className={`kb-rangkai ${kelas}`} aria-hidden="true">
      {RANGKAI.map(([g, r, t], i) => <img key={i} src={g.src} alt="" width={g.w} height={g.h} loading="lazy" draggable={false} style={{ height: t, width: 'auto', rotate: `${r}deg` }} />)}
      <img className="kb-inti" src={MAWAR.src} alt="" width={MAWAR.w} height={MAWAR.h} loading="lazy" draggable={false} />
      <img className="kb-inti kb-inti-2" src={SERUNI.src} alt="" width={SERUNI.w} height={SERUNI.h} loading="lazy" draggable={false} />
    </span>
  );
}
