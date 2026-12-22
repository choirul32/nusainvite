/* Fungsi murni kecil untuk template Pop-up Jawa (nomor lembar). */

const ROMAWI: [number, string][] = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];

/** 1 -> "i", 4 -> "iv", 9 -> "ix" (nomor kaki lembar). */
export function romawi(n: number): string {
  let sisa = n;
  let hasil = '';
  for (const [nilai, huruf] of ROMAWI) {
    while (sisa >= nilai) { hasil += huruf; sisa -= nilai; }
  }
  return hasil;
}

const URUTAN = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam', 'Ketujuh', 'Kedelapan', 'Kesembilan', 'Kesepuluh'];

/** Label kepala lembar: "Lembar Kedua"; lembar terakhir selalu "Lembar Terakhir". */
export function labelLembar(indeks: number, terakhir: boolean): string {
  return terakhir ? 'Lembar Terakhir' : `Lembar ${URUTAN[indeks] ?? indeks + 1}`;
}
