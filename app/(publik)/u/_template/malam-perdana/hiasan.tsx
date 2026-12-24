import type { CSSProperties } from 'react';
import { bidang, WARNA, type Ragam } from './bidang';

/** Komposisi abstrak dari bidang.ts. `sketsa` = garis pensilnya saja. */
export function Bidang({ ragam, benih, kelas = '', sketsa = false }: { ragam: Ragam; benih: number; kelas?: string; sketsa?: boolean }) {
  return (
    <svg className={`mp-bidang ${kelas}`} viewBox="0 0 120 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {bidang(ragam, benih).map((k, i) => (k.g || sketsa
        ? <polyline key={i} points={k.p} fill={sketsa && !k.g ? '#f8e7c6' : 'none'} stroke={sketsa ? '#6a5a52' : WARNA[k.w]} strokeWidth={sketsa ? 0.5 : k.g} />
        : <polygon key={i} points={k.p} fill={WARNA[k.w]} stroke={WARNA[k.w]} strokeWidth=".25" />))}
    </svg>
  );
}

/** Lampu kanopi persegi yang berkejaran di tepi kotak. */
export function Lampu({ jarak = 16, kelas = '' }: { jarak?: number; kelas?: string }) {
  const u = jarak * 0.44;
  return (
    <i className={`mp-lampu ${kelas}`} aria-hidden="true">
      {[0, 1].map((i) => <svg key={i}><rect x="0" y="0" width="100%" height="100%" strokeWidth={u} strokeDasharray={`${u} ${jarak * 2 - u}`} strokeDashoffset={i * jarak} /></svg>)}
    </i>
  );
}

/** Butiran film di atas gambar. */
export const Butiran = () => <i className="mp-butiran" aria-hidden="true" />;

/** Teks judul besar; ukurannya mengikuti kata terpanjang. */
export const besar = (teks: string) => ({ '--n': Math.max(...teks.split(/\s+/).map((k) => k.length), 4) }) as CSSProperties;
