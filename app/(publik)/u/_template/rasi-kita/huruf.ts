/* Huruf dan angka dari bintang: tiap garis berupa daftar titik "x y x y …" di kotak 4 x 6, garis lain dipisah "|".
   Semua sudutnya patah; setiap titik menjadi sebuah bintang. */

export type Titik = [number, number];

const LUKIS: Record<string, string> = {
  A: '0 6 2 0 4 6|0.8 3.9 3.2 3.9', B: '0 0 0 6 3 6 4 4.6 3 3 0 3|0 0 2.6 0 3.6 1.5 3 3', C: '4 1 2.4 0 0 1.8 0 4.2 2.4 6 4 5',
  D: '0 0 0 6 2.2 6 4 4.2 4 1.8 2.2 0 0 0', E: '3.6 0 0 0 0 3 0 6 3.6 6|0 3 2.8 3', F: '3.6 0 0 0 0 3 0 6|0 3 2.8 3',
  G: '4 1 2.4 0 0 1.8 0 4.2 2.4 6 4 4.8 4 3.2 2.2 3.2', H: '0 0 0 3 0 6|4 0 4 3 4 6|0 3 4 3', I: '0.6 0 0.6 6', J: '3.2 0 3.2 4.4 1.7 6 0 4.8',
  K: '0 0 0 3.6 0 6|3.8 0 0 3.6|1.4 2.3 4 6', L: '0 0 0 6 3.4 6', M: '0 6 0.4 0 2.4 3.8 4.4 0 4.8 6', N: '0 6 0 0 4 6 4 0',
  O: '2 0 0 1.8 0 4.2 2 6 4 4.2 4 1.8 2 0', P: '0 6 0 0 2.6 0 4 1.7 2.6 3.4 0 3.4', Q: '2 0 0 1.8 0 4.2 2 6 4 4.2 4 1.8 2 0|2.5 4 4.2 6.4',
  R: '0 6 0 0 2.6 0 4 1.7 2.6 3.4 0 3.4|1.7 3.4 4 6', S: '3.8 1 2.2 0 0.2 1.4 3.8 4.4 2 6 0 5', T: '0 0 2 0 4 0|2 0 2 6', U: '0 0 0 4.4 2 6 4 4.4 4 0',
  V: '0 0 2 6 4 0', W: '0 0 1 6 2.6 2.2 4.2 6 5.2 0', X: '0 0 4 6|4 0 0 6', Y: '0 0 2 2.8 4 0|2 2.8 2 6', Z: '0 0 4 0 0 6 4 6',
  0: '2 0 0 1.8 0 4.2 2 6 4 4.2 4 1.8 2 0', 1: '0.8 1.4 2.4 0 2.4 6', 2: '0 1.5 1.7 0 3.8 1.5 0 6 4 6', 3: '0 0 3.8 0 1.6 2.4 4 4.2 2.2 6 0 5', 4: '3 6 3 0 0 4.2 4 4.2',
  5: '3.6 0 0.4 0 0.2 2.7 2.6 2.3 4 4.2 2.3 6 0 5.1', 6: '3.4 0 1.2 1.6 0 4.2 1.8 6 4 4.6 2.6 2.8 0.4 3.4', 7: '0 0 4 0 1.4 6', 8: '2 0 0.3 1.5 4 4.5 2 6 0 4.5 3.7 1.5 2 0', 9: '0.8 6 2.9 4.4 4 1.8 2.2 0 0 1.4 1.4 3.2 3.6 2.6',
  '.': '0.4 6', ',': '0.6 5.4 0 6.8', '-': '0.4 3.2 2.4 3.2', "'": '0.6 0 0.2 1.4', '/': '0 6.4 2.6 -0.4', '&': '4 6 0.8 1.4 1.9 0 3 1.2 0.2 4.2 1.5 6 4 3.6',
};

const urai = (s: string): Titik[][] => s.split('|').map((g) => { const n = g.split(' ').map(Number); return n.flatMap((x, i): Titik[] => (i % 2 ? [] : [[x, n[i + 1]]])); });
const LEBAR = (h: string) => Math.max(...urai(LUKIS[h]).flat().map((t) => t[0]));

/** Angka sebagai satu garis berisi tepat 8 titik, supaya angka yang berganti bisa meluncur dari bentuk lama. */
export function angka(h: string): Titik[] {
  const t = urai(LUKIS[h] ?? LUKIS['-'])[0].slice();
  while (t.length < 8) t.push(t[t.length - 1]);
  return t;
}

export type GarisNama = { titik: Titik[]; /** Urutan huruf, untuk menunda gerak. */ ke: number };
/** Susunan nama: garis per huruf, lebar baris (satuan kotak huruf), dan jumlah huruf. Aksen dilepas; huruf tak dikenal dilewati. */
export function susunNama(baris: string[]): { garis: GarisNama[]; w: number; h: number; n: number } {
  const garis: GarisNama[] = [];
  let ke = 0;
  const lebar: number[] = [];
  const mulai: number[] = [];
  baris.forEach((b, r) => {
    let x = 0;
    mulai.push(garis.length);
    for (const h of b.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase()) {
      if (h === ' ') { x += 2.6; continue; }
      if (!LUKIS[h]) continue;
      for (const g of urai(LUKIS[h])) garis.push({ ke, titik: g.map(([a, c]) => [a + x, c + r * 9.4]) });
      x += LEBAR(h) + 1.7; ke++;
    }
    lebar.push(Math.max(0, x - 1.7));
  });
  const w = Math.max(4, ...lebar);
  /* Tiap baris rata tengah. */
  baris.forEach((_, r) => { const s = (w - lebar[r]) / 2; for (let i = mulai[r]; i < (mulai[r + 1] ?? garis.length); i++) garis[i].titik = garis[i].titik.map(([a, c]) => [a + s, c]); });
  return { garis, w, h: baris.length * 9.4 - 3.4, n: ke };
}
