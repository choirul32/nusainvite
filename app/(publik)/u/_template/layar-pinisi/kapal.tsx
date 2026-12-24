import { useId, type CSSProperties } from 'react';
import { KAPAL, LAYAR } from './aset';

/* Kapal pinisi: lambung dan tiang berupa gambar, tujuh layarnya jalur SVG tembus pandang. Banyaknya layar
   yang naik diatur satu variabel CSS --naik (0 sampai 7), diisi pembuka saat tali ditarik. */
export default function Kapal({ kelas = '' }: { kelas?: string }) {
  const id = useId();
  return (
    <div className={`pn-kapal ${kelas}`} aria-hidden="true">
      <div className="pn-oleng">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={KAPAL.src} alt="" width={KAPAL.w} height={KAPAL.h} draggable={false} />
        <svg viewBox="0 0 1501 920">
          <defs>
            {LAYAR.map((l, i) => (
              <linearGradient key={i} id={`${id}w${i}`} x1="0" y1="0" x2="1" y2=".9"><stop offset="0" stopColor={l.warna[0]} /><stop offset="1" stopColor={l.warna[1]} /></linearGradient>
            ))}
            <linearGradient id={`${id}k`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity=".04" /><stop offset=".38" stopColor="#fff" stopOpacity=".42" /><stop offset=".72" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#3a0a2a" stopOpacity=".32" /></linearGradient>
          </defs>
          {LAYAR.map((l, i) => (
            <g key={i} className="pn-layar" style={{ '--i': i, transformOrigin: `${l.poros[0]}px ${l.poros[1]}px` } as CSSProperties}>
              <g className="pn-gembung" style={{ transformOrigin: `${l.poros[0]}px ${l.poros[1]}px`, '--fase': `${-i * 0.6}s` } as CSSProperties}>
                <path d={l.d} fill={`url(#${id}w${i})`} fillOpacity=".9" />
                <path d={l.d} fill={`url(#${id}k)`} />
                <path d={l.jahit} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" />
                <path d={l.d} fill="none" stroke="#fff3d6" strokeOpacity=".75" strokeWidth="4" strokeLinejoin="round" />
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
