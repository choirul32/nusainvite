import type { CSSProperties, ReactNode } from 'react';
import { DELAPAN, EMPAT, segitiga, type Gambar } from './rasi';

type PropsBintang = { x: number; y: number; r: number; kelas?: string; delapan?: boolean; ke?: number };
export const Bintang = ({ x, y, r, kelas = '', delapan, ke }: PropsBintang) => (
  <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${r})`}><path className={`rk-bt ${kelas}`} d={delapan ? DELAPAN : EMPAT} style={ke === undefined ? undefined : ({ '--i': ke } as CSSProperties)} /></g>
);

/** Rasi: bidang prisma, garis yang tergambar satu per satu, dan bintang di tiap titiknya. Geraknya di CSS lewat --i dan --n. */
export function Rasi({ g, r = 4, kelas = '', kotak, children }: { g: Gambar; r?: number; kelas?: string; /** viewBox */ kotak: string; children?: ReactNode }) {
  const t = (k: number) => g.titik[k].map((v) => v.toFixed(1)).join(' ');
  return (
    <svg className={`rk-rasi ${kelas}`} viewBox={kotak} aria-hidden="true" style={{ '--n': g.garis.length } as CSSProperties}>
      {segitiga(g.garis).map((s, i) => <polygon key={s.join()} className={`rk-bidang rk-w${i % 5}`} style={{ '--i': i } as CSSProperties} points={s.map(t).join(' ')} />)}
      {g.garis.map(([a, b], i) => <path key={i} className="rk-garis" pathLength={1} style={{ '--i': i } as CSSProperties} d={`M${t(a)}L${t(b)}`} />)}
      {g.titik.map(([x, y], i) => <Bintang key={i} x={x} y={y} r={i % 3 ? r : r * 1.45} delapan={i % 3 === 0} ke={i} />)}
      {children}
    </svg>
  );
}

const PANJANG = [118, 62, 150, 84, 44, 72, 40, 96, 132, 58, 108];
/** Untaian bintang yang menggantung dari tepi atas. */
export const Untai = () => (
  <div className="rk-untai" aria-hidden="true">
    {PANJANG.map((p, i) => (
      <svg key={i} viewBox="0 0 30 164" style={{ '--i': i } as CSSProperties}>
        <path d={`M15 0V${p}`} stroke="currentColor" strokeWidth=".8" />
        {Array.from({ length: Math.floor(p / 34) }, (_, k) => <path key={k} d="M-4 0L0 -5L4 0L0 5Z" fill={k % 2 ? '#e0a070' : 'currentColor'} transform={`translate(15 ${20 + k * 30})`} />)}
        <path d={i % 2 ? EMPAT : DELAPAN} fill="currentColor" transform={`translate(15 ${p}) scale(${i % 2 ? 9 : 12})`} />
      </svg>
    ))}
  </div>
);
