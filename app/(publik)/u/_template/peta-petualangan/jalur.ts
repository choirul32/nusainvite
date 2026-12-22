/* Geometri jejak di peta (viewBox 340x220), dipakai gerbang dan stage Prolog. */

export const JALUR = 'M40 170 C 80 110, 120 190, 150 140 S 220 60, 250 100 S 290 150, 300 66';

export const SIMPUL = [
  { x: 40, y: 170, warna: '#267356', ikon: 'buku' },
  { x: 150, y: 140, warna: '#3b7ea1', ikon: 'kopi' },
  { x: 250, y: 100, warna: '#d49b2a', ikon: 'cincin' },
  { x: 300, y: 66, warna: '#b83b3b', ikon: 'kastil' },
] as const;
