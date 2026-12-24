import type { Motif } from './sulam.ts';

/* Huruf sulam 5x7: tiap huruf lima kolom, bit terendah di baris teratas. */

const KOLOM: Record<string, string> = {
  0: '3E4141413E', 1: '00427F4000', 2: '4261514946', 3: '2141454B31', 4: '1814127F10', 5: '2745454539', 6: '3C4A494930',
  7: '0171090503', 8: '3649494936', 9: '064949291E',
  A: '7E1111117E', B: '7F49494936', C: '3E41414122', D: '7F4141221C', E: '7F49494941', F: '7F09090901', G: '3E4149497A',
  H: '7F0808087F', I: '00417F4100', J: '2040413F01', K: '7F08142241', L: '7F40404040', M: '7F020C027F', N: '7F0408107F',
  O: '3E4141413E', P: '7F09090906', Q: '3E4151215E', R: '7F09192946', S: '4649494931', T: '01017F0101', U: '3F4040403F',
  V: '1F2040201F', W: '3F4038403F', X: '6314081463', Y: '0708700807', Z: '6151494543',
  '&': '3649552250', '-': '0808080808', '.': '0060600000', "'": '0005030000', ',': '0050300000', '/': '2010080402',
};

export const TINGGI_HURUF = 7;
const LANGKAH = 6;

/** Huruf kapital tanpa tanda diakritik; karakter yang tidak punya pola menjadi spasi. */
export function rapikan(teks: string): string {
  return teks.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[‘’]/g, "'").toUpperCase()
    .split('').map((h) => (KOLOM[h] ? h : ' ')).join('').replace(/\s+/g, ' ').trim();
}

/** Bagi teks menjadi baris berisi paling banyak `maks` huruf; kata yang terlalu panjang dipotong. */
export function bagiBaris(teks: string, maks: number, barisMaks: number): string[] {
  const kata = rapikan(teks).split(' ').filter(Boolean)
    .flatMap((k) => Array.from({ length: Math.ceil(k.length / maks) }, (_, i) => k.slice(i * maks, (i + 1) * maks)));
  const baris: string[] = [];
  for (const k of kata) {
    const akhir = baris[baris.length - 1];
    if (akhir !== undefined && akhir.length + 1 + k.length <= maks) baris[baris.length - 1] = `${akhir} ${k}`;
    else baris.push(k);
  }
  return baris.slice(0, barisMaks);
}

export const lebarSulam = (teks: string) => Math.max(0, teks.length * LANGKAH - 1);

/** Satu baris teks sebagai kisi motif. */
export function motifTeks(teks: string, warna = '#'): Motif {
  return Array.from({ length: TINGGI_HURUF }, (_, y) => {
    let s = '';
    for (const [i, h] of [...teks].entries()) {
      const k = KOLOM[h];
      for (let x = 0; x < 5; x++) s += k && (parseInt(k.slice(x * 2, x * 2 + 2), 16) >> y) & 1 ? warna : '.';
      if (i < teks.length - 1) s += '.';
    }
    return s;
  });
}
