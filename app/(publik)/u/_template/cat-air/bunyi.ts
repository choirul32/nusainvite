import { desis, dentum } from '../popup-jawa/bunyi';

/* Efek bunyi Cat Air di atas mesin Web Audio Pop-up Jawa (ikut tombol bisu `efek.aktif`). */

/** Bulu kuas basah menyapu kertas. */
export function suaraKuas(): void {
  desis(0.32, 1500 + Math.random() * 900, 0.13, 'bandpass', 0.7);
}

/** Kuas dicelup ke gelas air: dua tetes dan riak pendek. */
export function suaraAir(): void {
  dentum(980, 0.09, 0.16);
  setTimeout(() => dentum(1380, 0.08, 0.11), 110);
  setTimeout(() => desis(0.4, 700, 0.12, 'lowpass'), 60);
}
