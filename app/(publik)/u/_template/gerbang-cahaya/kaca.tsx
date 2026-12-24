import { bintang, bintangGaris, lekuk, lengkung } from './pola';

/* Mawar geometris bersimetri n: lapisan warna dari garis bintang yang saling melewati (aturan genap-ganjil),
   lalu garis timah di atasnya. Dipakai di jendela kisah, bintang inisial, dan pintu. */

export type Warna = readonly [string, string, string, string, string];
export const PAGI: Warna = ['#1f4f9a', '#0f7a5e', '#fbe9b8', '#d98a2b', '#c44a63'];
export const LAUT: Warna = ['#0f7a5e', '#2a86a8', '#fdf3d6', '#e0a63a', '#1f4f9a'];
export const MAWAR: Warna = ['#7a3f8f', '#c44a63', '#fbe3c0', '#e6953a', '#2a86a8'];
const SETENGAH = (n: number) => Math.PI / n;

export function lapisMawar(n: number, w: Warna) {
  const k = Math.floor(n / 2) - 1;
  return [
    { d: bintangGaris(n, k, 100), w: w[1] },
    { d: bintangGaris(n, k - 1, 100, SETENGAH(n)), w: w[2] },
    { d: bintang(n, 41, lekuk(n, k, 41), SETENGAH(n)), w: w[3] },
    { d: bintang(n, 19, lekuk(n, k, 19)), w: w[4] },
  ];
}
export const garisMawar = (n: number) => { const k = Math.floor(n / 2) - 1; return bintangGaris(n, k, 100) + bintangGaris(n, k - 1, 100, SETENGAH(n)) + bintangGaris(n, k, 41, SETENGAH(n)) + bintang(n, 19, lekuk(n, k, 19)); };

export function Mawar({ n, w, timah = '#4a3414', tebal = 2.2 }: { n: number; w: Warna; timah?: string; tebal?: number }) {
  return (
    <>
      <circle r="100" fill={w[0]} />
      {lapisMawar(n, w).map((l) => <path key={l.d} d={l.d} fill={l.w} fillRule="evenodd" />)}
      <path d={garisMawar(n)} fill="none" stroke={timah} strokeWidth={tebal} />
      <circle r="100" fill="none" stroke={timah} strokeWidth={tebal * 2} />
    </>
  );
}

/** Jendela lengkung berisi kaca patri: mawar di atas, bilah bintang di bawahnya. */
export function Jendela({ id, n, w }: { id: string; n: number; w: Warna }) {
  const kecil = bintang(8, 21, lekuk(8, 3, 21));
  return (
    <svg className="gc-kaca" viewBox="0 0 120 200" aria-hidden="true">
      <clipPath id={id}><path d={lengkung(120, 200, 86)} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M0 0H120V200H0Z" fill={w[0]} />
        <path d="M0 0H60V120H0ZM60 120H120V200H60Z" fill={w[1]} opacity=".55" />
        <g transform="translate(60 78) scale(.56)"><Mawar n={n} w={w} tebal={2.8} /></g>
        {[[30, 160], [90, 160]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><path d="M-30-24H30V40H-30Z" fill={w[i ? 3 : 4]} stroke="#4a3414" strokeWidth="1.6" /><path d={kecil} fill={w[2]} stroke="#4a3414" strokeWidth="1.4" transform="translate(0 8)" /><path d={bintang(8, 9, 5)} fill={w[i ? 1 : 0]} transform="translate(0 8)" /></g>)}
      </g>
      <path d={lengkung(120, 200, 86)} fill="none" stroke="#caa04a" strokeWidth="5" />
    </svg>
  );
}
