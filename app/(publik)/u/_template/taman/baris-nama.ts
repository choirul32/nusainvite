/** Bagi nama menjadi paling banyak tiga baris dengan panjang berimbang. */
export function barisNama(nama: string, maks = 15): string[] {
  const kata = nama.trim().split(/\s+/);
  const banyak = Math.min(3, Math.max(1, Math.ceil(nama.length / maks)));
  const target = nama.length / banyak;
  const baris: string[] = [''];
  for (const k of kata) {
    const kini = baris[baris.length - 1];
    if (kini && baris.length < banyak && kini.length + k.length / 2 > target) baris.push(k);
    else baris[baris.length - 1] = kini ? `${kini} ${k}` : k;
  }
  return baris;
}
