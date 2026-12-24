import type { Motif } from './sulam.ts';

/* Pita motif kain Pepadun. Pucuk rebung (segitiga tunas bambu) adalah motif utamanya; pita lain hanya
   pengisi geometris, sengaja tanpa nama atau makna adat. Motif kapal tidak dipakai di sini karena lebih
   dekat dengan tradisi pesisir. Tiap motif setangkup terhadap kolom 0, jadi kain bisa dicerminkan. */

function kisi(tinggi: number, periode: number, isi: (d: number, r: number) => string): Motif {
  return Array.from({ length: tinggi }, (_, r) =>
    Array.from({ length: periode }, (_, x) => isi(Math.min(x, periode - x), r)).join(''));
}

export const garis = (tebal: number, warna = '#'): Motif => Array.from({ length: tebal }, () => warna);
export const jeda = (tinggi: number): Motif => Array.from({ length: tinggi }, () => '.');

/** Segitiga tunas bambu. `balik` membuat puncaknya menghadap ke bawah. */
export function pucukRebung(tinggi: number, balik = false): Motif {
  const m = kisi(tinggi, tinggi + 2, (d, r) => {
    const tepi = Math.floor(r / 2);
    if (d > tepi) return '.';
    if (d === tepi || r === tinggi - 1) return '#';
    if (tepi - d === 1) return '.';
    return d === 0 ? 'r' : (r + d) % 3 === 0 ? 'o' : '#';
  });
  return balik ? [...m].reverse() : m;
}

export function ketupat(jari: number): Motif {
  return kisi(jari * 2 + 1, jari * 2 + 2, (d, r) => {
    const n = d + Math.abs(r - jari);
    if (n > jari) return '.';
    return n === jari || n === jari - 1 ? '#' : n === 0 ? 'r' : n % 2 === 0 ? 'o' : '.';
  });
}

export const bintik: Motif = kisi(3, 6, (d, r) => ((d === 0 || (d === 1 && r === 1)) ? '#' : d === 3 && r === 1 ? 'o' : '.'));
export const anyam: Motif = kisi(4, 4, (d, r) => ((d + r) % 2 === 0 ? '#' : '.'));

/** Susunan pita dari atas ke bawah untuk tirai pembuka. */
export const KAIN_PEMBUKA: readonly Motif[] = [
  garis(2), jeda(1), anyam, jeda(1), garis(1), jeda(2), pucukRebung(16), garis(2), jeda(2), bintik, jeda(2), garis(1, 'r'), garis(1),
  jeda(2), ketupat(6), jeda(2), garis(1), garis(1, 'r'), jeda(2), bintik, jeda(2), garis(2), pucukRebung(16, true), jeda(2),
];

export const PITA_UTAMA: Motif = [...garis(2), ...jeda(1), ...pucukRebung(14, true)];
export const PITA_KETUPAT: Motif = [...garis(1), ...jeda(2), ...ketupat(5), ...jeda(2), ...garis(1)];
export const PITA_ANYAM: Motif = [...garis(1, 'r'), ...jeda(1), ...anyam, ...jeda(1), ...bintik, ...jeda(1), ...anyam, ...jeda(1), ...garis(1, 'r')];

export const SISI_MEDALI = 13;

/** Motif belah ketupat yang berbeda untuk tiap kunci (isi ucapan), selalu sama untuk kunci yang sama. */
export function medali(kunci: string): Motif {
  let h = 2166136261;
  for (const c of kunci) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15;
  const t = (SISI_MEDALI - 1) / 2;
  return Array.from({ length: SISI_MEDALI }, (_, y) => Array.from({ length: SISI_MEDALI }, (_, x) => {
    const a = Math.max(Math.abs(x - t), Math.abs(y - t));
    const b = Math.min(Math.abs(x - t), Math.abs(y - t));
    if (a + b > t) return '.';
    if (a + b === t) return '#';
    if (a === 0) return 'r';
    const bit = (h >>> ((a * 5 + b * 3) % 30)) & 3;
    return bit === 0 ? '.' : bit === 1 ? 'r' : bit === 2 ? 'o' : '#';
  }).join(''));
}
