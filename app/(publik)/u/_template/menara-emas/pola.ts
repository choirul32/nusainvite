/* Bentuk menara dan pola jendela untuk permainan kota. Hanya hitungan; gambarnya di kota.ts. */

export const KOLOM = 17;
export const BARIS = 19;
/** Puncak tiap kolom (baris pertama yang berjendela): menara berundak di tengah, dua yang lebih rendah di sisi. */
export const PUNCAK = [11, 9, 11, 3, 2, 1, 1, 0, 0, 0, 1, 1, 2, 3, 10, 8, 10];
const TENGAH = [3, 13];
export const berjendela = (x: number, y: number) => x >= 0 && y >= 0 && x < KOLOM && y < BARIS && y >= PUNCAK[x];

const HATI = ['..##...##..', '.####.####.', '###########', '###########', '.#########.', '..#######..', '...#####...', '....###....', '.....#.....'];
const PERMATA = ['.....#.....', '....###....', '...##.##...', '..##...##..', '.##..#..##.', '##..###..##', '.##..#..##.', '..##...##..', '...##.##...', '....###....', '.....#.....'];
const PANAH = ['.....#.....', '....###....', '...##.##...', '..##.#.##..', '.##.###.##.', '##.##.##.##', '..##...##..', '.##.....##.', '##.......##'];

/** Huruf menjadi jendela: digambar kecil di kanvas lalu dibaca pikselnya. */
function huruf(h: string): string[] {
  const el = document.createElement('canvas');
  [el.width, el.height] = [44, 48];
  const c = el.getContext('2d', { willReadFrequently: true });
  if (!c) return HATI;
  c.font = 'bold 60px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const k = c.measureText(h);
  const [l, t] = [k.actualBoundingBoxLeft + k.actualBoundingBoxRight, k.actualBoundingBoxAscent + k.actualBoundingBoxDescent];
  c.setTransform(36 / l, 0, 0, 48 / t, 22 + ((k.actualBoundingBoxLeft - k.actualBoundingBoxRight) / 2) * (36 / l), k.actualBoundingBoxAscent * (48 / t));
  c.fillText(h, 0, 0);
  const p = c.getImageData(0, 0, 44, 48).data;
  return Array.from({ length: 12 }, (_, y) => Array.from({ length: 11 }, (__, x) => {
    let n = 0;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) n += p[((y * 4 + b) * 44 + x * 4 + a) * 4 + 3];
    return n > 255 * 7.4 ? '#' : '.';
  }).join(''));
}

export function pola(i: number, inisial: string[]): Set<number> {
  const isi = [HATI, ...inisial.map(huruf), PERMATA, PANAH];
  const b = isi[i % isi.length];
  const atas = Math.round((BARIS + 2 - b.length) / 2);
  const s = new Set<number>();
  b.forEach((r, y) => [...r].forEach((h, x) => { if (h === '#' && berjendela(TENGAH[0] + x, atas + y)) s.add((atas + y) * KOLOM + TENGAH[0] + x); }));
  /* Kota di sisinya ikut hidup sedikit. */
  for (const x of [0, 1, 2, 14, 15, 16]) for (let y = PUNCAK[x]; y < BARIS; y++) if ((x * 7 + y * 5 + i * 3) % 4 === 0) s.add(y * KOLOM + x);
  return s;
}
