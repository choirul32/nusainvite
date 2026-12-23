/* Hitungan murni untuk cetak poster (tanpa DOM, diuji di tests/poster-tur.test.ts). */

const jepit = (x: number) => Math.min(1, Math.max(0, x));

/** Pecah nama menjadi baris pendek supaya hurufnya bisa besar. Kata tidak pernah dipotong. */
export function barisNama(nama: string, maks = 9): string[] {
  const kata = nama.trim().split(/\s+/).filter(Boolean);
  const batas = Math.max(maks, ...kata.map((k) => k.length));
  const baris: string[] = [];
  for (const k of kata) {
    const akhir = baris[baris.length - 1];
    if (akhir !== undefined && akhir.length + 1 + k.length <= batas) baris[baris.length - 1] = `${akhir} ${k}`;
    else baris.push(k);
  }
  return baris.length > 0 ? baris : ['Mempelai'];
}

/** Lebar tulisan dalam em, dibulatkan ke atas dari metrik font Anton (huruf kapital). */
export const lebarTulisan = (teks: string) =>
  [...teks.toUpperCase()].reduce((n, c) => n + (/[MW]/.test(c) ? 0.75 : /[I .'’]/.test(c) ? 0.24 : /[EFLTZ]/.test(c) ? 0.41 : 0.52), 0);

/** Lebar baris terpanjang (em) dan jumlah baris kedua nama; "& " di depan nama kedua ikut dihitung. */
export function ukuranNama(satu: string[], dua: string[]): { lebar: number; baris: number } {
  const semua = [...satu, `& ${dua[0]}`, ...dua.slice(1)];
  return { lebar: Number(Math.max(2.6, ...semua.map(lebarTulisan)).toFixed(2)), baris: semua.length };
}

/** Batas gelap dan terang foto dari histogram 256 kotak, membuang 2% ujungnya.
    Foto pucat atau gelap jadi memakai rentang tinta yang sama. */
export function rentang(histogram: ArrayLike<number>): [number, number] {
  let jumlah = 0;
  for (let i = 0; i < 256; i++) jumlah += histogram[i];
  const cari = (batas: number) => {
    let n = 0;
    for (let i = 0; i < 256; i++) { n += histogram[i]; if (n > batas) return i; }
    return 255;
  };
  const a = cari(jumlah * 0.02);
  const b = cari(jumlah * 0.98);
  return b - a < 24 ? [0, 255] : [a, b];
}

/** Banyaknya tinta merah dan hitam untuk kegelapan 0..1. */
export const tintaMerah = (gelap: number) => jepit(gelap * 1.35 - 0.12);
export const tintaHitam = (gelap: number) => jepit((gelap - 0.5) * 2.1);

/** Kemajuan tarikan rakel: hanya bertambah, 0..1. */
export const tarik = (sekarang: number, mulai: number, geser: number, tinggi: number) =>
  Math.max(sekarang, jepit(mulai + geser / Math.max(1, tinggi)));

/** Gaya stiker dari id ucapan: tetap sama di server, klien, dan saat dimuat ulang. */
export function gayaStiker(id: string): { rupa: number; miring: number } {
  let h = 7;
  for (const c of id) h = (h * 31 + (c.codePointAt(0) ?? 0)) >>> 0;
  return { rupa: h % 4, miring: ((h >>> 3) % 9) - 4 };
}
