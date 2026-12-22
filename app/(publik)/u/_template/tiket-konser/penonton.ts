/* Siluet penonton konser (dilihat dari belakang) sebagai data path SVG; r = jari-jari kepala. */

export type GayaPenonton = 'pendek' | 'hijab' | 'panjang' | 'cepol';
export type Penonton = [cx: number, cy: number, r: number, gaya: GayaPenonton];

/** Baris belakang: lebih kecil dan lebih terang, memberi kedalaman. */
export const BARIS_BELAKANG: Penonton[] = [
  [4, 233, 5.8, 'panjang'], [25, 231, 6, 'pendek'], [46, 234, 5.6, 'hijab'], [66, 232, 6.1, 'pendek'], [87, 234, 5.7, 'cepol'],
  [107, 231, 6, 'pendek'], [127, 233, 5.8, 'hijab'], [149, 232, 6, 'panjang'], [169, 234, 5.6, 'pendek'], [190, 232, 6, 'pendek'],
  [209, 234, 5.7, 'hijab'], [229, 231, 6, 'pendek'], [249, 233, 5.8, 'cepol'], [270, 232, 6, 'pendek'], [291, 234, 5.7, 'panjang'],
  [311, 231, 6, 'pendek'], [331, 233, 5.8, 'hijab'], [352, 232, 6, 'pendek'], [373, 234, 5.7, 'pendek'], [394, 232, 6, 'panjang'],
];
export const BARIS_DEPAN: Penonton[] = [
  [8, 241, 8.2, 'hijab'], [38, 243, 8.6, 'pendek'], [70, 240, 8.2, 'panjang'], [103, 243, 8.5, 'pendek'], [137, 241, 8.4, 'cepol'],
  [165, 244, 8.2, 'pendek'], [196, 241, 8.5, 'hijab'], [227, 243, 8.4, 'pendek'], [258, 241, 8.3, 'panjang'], [289, 244, 8.6, 'pendek'],
  [321, 241, 8.3, 'hijab'], [353, 243, 8.5, 'pendek'], [386, 241, 8.3, 'cepol'],
];

/** Lengan terangkat [bahu x, bahu y, tangan x, tangan y]; tangan tepat di pangkal lightstick. */
export const LENGAN: [number, number, number, number][] = [
  [50, 257, 41.6, 201], [150, 256, 143.3, 202], [177, 258, 169.5, 205], [183, 257, 189.2, 210],
  [213, 258, 206.4, 211], [247, 256, 263.8, 205], [277, 258, 267.3, 211], [365, 257, 366.8, 211],
];

const n = (v: number) => Number(v.toFixed(1));

export function jalurPenonton([cx, cy, r, gaya]: Penonton): string {
  const p = (x: number, y: number) => `${n(cx + x * r)} ${n(cy + y * r)}`;
  const oval = (x: number, y: number, rx: number, ry: number) =>
    `M${p(x - rx, y)}A${n(rx * r)} ${n(ry * r)} 0 1 1 ${p(x + rx, y)}A${n(rx * r)} ${n(ry * r)} 0 1 1 ${p(x - rx, y)}Z`;
  const badan = `M${p(-0.36, 0.6)}L${p(-0.4, 1.2)}C${p(-0.9, 1.5)} ${p(-1.7, 1.5)} ${p(-1.9, 2.4)}L${p(-2, 5)}L${p(2, 5)}L${p(1.9, 2.4)}C${p(1.7, 1.5)} ${p(0.9, 1.5)} ${p(0.4, 1.2)}L${p(0.36, 0.6)}Z`;
  const kepala = oval(0, 0, 0.8, 1);
  if (gaya === 'hijab') {
    return `${badan}M${p(-0.9, 0)}C${p(-0.95, -1.42)} ${p(0.95, -1.42)} ${p(0.9, 0)}C${p(1, 0.9)} ${p(1.5, 1.3)} ${p(1.4, 2.3)}L${p(-1.4, 2.3)}C${p(-1.5, 1.3)} ${p(-1, 0.9)} ${p(-0.9, 0)}Z`;
  }
  if (gaya === 'panjang') {
    return `${badan}M${p(-0.88, 0)}C${p(-0.95, -1.4)} ${p(0.95, -1.4)} ${p(0.88, 0)}C${p(0.9, 0.7)} ${p(1.1, 1.3)} ${p(0.9, 2)}C${p(0.4, 2.2)} ${p(-0.4, 2.2)} ${p(-0.9, 2)}C${p(-1.1, 1.3)} ${p(-0.9, 0.7)} ${p(-0.88, 0)}Z`;
  }
  if (gaya === 'cepol') return badan + kepala + oval(0.1, -1.2, 0.42, 0.38);
  return badan + kepala + oval(-0.82, 0.12, 0.14, 0.24) + oval(0.82, 0.12, 0.14, 0.24);
}

/** Lengan sedikit menekuk di siku. */
export function jalurLengan([bx, by, tx, ty]: (typeof LENGAN)[number]): string {
  const luar = bx >= tx ? 4 : -4;
  return `M${bx} ${by}Q${n((bx + tx) / 2 + luar)} ${n((by + ty) / 2)} ${tx} ${ty}`;
}
