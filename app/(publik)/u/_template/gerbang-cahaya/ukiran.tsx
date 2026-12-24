import { bintang, bintangGaris, cincin, lekuk } from './pola';

/* Medali pintu: satu pola bintang delapan yang diiris menjadi tiga cincin. Bila tiap cincin berputar
   kelipatan 45 derajat, semua garisnya menyambung lagi. Kayu dulu, menjadi kaca berwarna saat pas. */

export const IRIS = [0, 36, 68, 100] as const;
const A8 = Math.PI / 8;
const HIJAU = bintangGaris(8, 3, 100);
const KREM = bintangGaris(8, 2, 100, A8);
const TENGAH = bintang(8, 41, lekuk(8, 3, 41), A8);
const INTI = bintang(8, 18, lekuk(8, 3, 18));
const GARIS = HIJAU + KREM + bintangGaris(8, 3, 41, A8) + INTI;
const RONA = {
  kaca: { dasar: '#1f4f9a', hijau: '#0f7a5e', krem: '#fff0c4', tengah: '#e09a2f', inti: '#fff6dc', bawah: '#6b4a14', atas: '#f6dc98' },
  kayu: { dasar: '#74441c', hijau: '#99612e', krem: '#d3a263', tengah: '#7d4b20', inti: '#c99657', bawah: '#472508', atas: '#f0cd95' },
};

function Pola({ r }: { r: keyof typeof RONA }) {
  const w = RONA[r];
  return (
    <g className={`gc-${r}`}>
      <circle r="100" fill={w.dasar} />
      <path d={HIJAU} fill={w.hijau} fillRule="evenodd" />
      <path d={KREM} fill={w.krem} fillRule="evenodd" />
      <path d={TENGAH} fill={w.tengah} /><path d={INTI} fill={w.inti} />
      <path d={GARIS} fill="none" stroke={w.bawah} strokeWidth="3.6" /><path d={GARIS} fill="none" stroke={w.atas} strokeWidth="1.9" />
    </g>
  );
}

/** Definisi irisan; cukup sekali per halaman. */
export const Irisan = () => (
  <svg width="0" height="0" aria-hidden="true" className="gc-irisan"><defs>{[0, 1, 2].map((i) => <clipPath key={i} id={`gc-iris-${i}`}><path d={i ? cincin(IRIS[i], IRIS[i + 1]) : `M0-36A36 36 0 1 1 0 36A36 36 0 1 1 0-36Z`} clipRule="evenodd" /></clipPath>)}</defs></svg>
);

export function Cincin({ ke, sudut = 0, jadi = false }: { ke: 0 | 1 | 2; sudut?: number; jadi?: boolean }) {
  return (
    <g className={`gc-cincin${jadi ? ' gc-pas' : ''}`} transform={`rotate(${sudut})`}>
      <g clipPath={`url(#gc-iris-${ke})`}>{jadi ? null : <Pola r="kayu" />}<Pola r="kaca" /></g>
      <circle r={IRIS[ke + 1] - 0.6} fill="none" stroke="#6b4a14" strokeWidth="3.4" /><circle r={IRIS[ke + 1] - 0.6} fill="none" stroke="#e9c579" strokeWidth="1.8" />
    </g>
  );
}
