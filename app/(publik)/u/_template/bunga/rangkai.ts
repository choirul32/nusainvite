/* Data rangkaian buket: satu sumber untuk tampilan (buket.tsx) dan gambar unduhan (gambar.ts).
   Bidang gambar 400×540; semua tangkai diputar di titik ikat (200, 425). */

export type Jenis = 'eukaliptus' | 'peoni' | 'sedap-malam' | 'anggrek' | 'krisan' | 'lili' | 'baby';

export const BIDANG = { l: 400, t: 540, ikatX: 200, ikatY: 425, ekor: 110 };

/** Nama, arti (teks tetap template), dan lebar berkas (tinggi semua berkas 820 px). */
export const BUNGA: Record<Jenis, { nama: string; arti: string; lebar: number }> = {
  eukaliptus: { nama: 'Eukaliptus', arti: 'untuk rumah yang teduh', lebar: 247 },
  peoni: { nama: 'Peoni', arti: 'untuk pernikahan yang bahagia', lebar: 350 },
  'sedap-malam': { nama: 'Sedap malam', arti: 'untuk hari yang selalu dikenang', lebar: 193 },
  anggrek: { nama: 'Anggrek', arti: 'untuk cinta yang bertahan', lebar: 272 },
  krisan: { nama: 'Krisan', arti: 'untuk kenangan yang riang', lebar: 341 },
  lili: { nama: 'Lili', arti: 'untuk rasa terima kasih', lebar: 360 },
  baby: { nama: "Baby's breath", arti: 'untuk kehadiranmu', lebar: 472 },
};

/** Ukuran huruf nama tamu menurut panjangnya, supaya label dan kartu tidak memenuhi layar. */
export const kelasNama = (nama: string) => (nama.length > 34 ? 'bk-nama-panjang' : nama.length > 20 ? 'bk-nama-sedang' : undefined);

/** Panjang kata terpanjang (minimal 6); dipakai CSS untuk mengecilkan nama yang tidak bisa dipatahkan. */
export const kataTerpanjang = (teks: string) => Math.max(6, ...teks.split(/\s+/).map((k) => k.length));

export const TINGGI_BERKAS = 820;
export const berkas = (j: Jenis) => `/bunga/${j}.webp`;

export type Tangkai = { jenis: Jenis; sudut: number; tinggi: number };

/** Urutan = dari belakang ke depan. */
export const TANGKAI: Tangkai[] = [
  { jenis: 'eukaliptus', sudut: -34, tinggi: 430 },
  { jenis: 'eukaliptus', sudut: 33, tinggi: 430 },
  { jenis: 'eukaliptus', sudut: 0, tinggi: 520 },
  { jenis: 'baby', sudut: -20, tinggi: 440 },
  { jenis: 'baby', sudut: 22, tinggi: 450 },
  { jenis: 'sedap-malam', sudut: -11, tinggi: 500 },
  { jenis: 'sedap-malam', sudut: 13, tinggi: 490 },
  { jenis: 'anggrek', sudut: -27, tinggi: 430 },
  { jenis: 'anggrek', sudut: 28, tinggi: 420 },
  { jenis: 'lili', sudut: 4, tinggi: 440 },
  { jenis: 'krisan', sudut: -17, tinggi: 375 },
  { jenis: 'krisan', sudut: 21, tinggi: 350 },
  { jenis: 'peoni', sudut: -3, tinggi: 350 },
];

export const WARNA = { kertas: '#f9bfd2', kertasTua: '#f2a3bd', pita: '#c9145c', pitaTua: '#9c0d46' };

type Bentuk = { d: string; warna: string };

export const KERTAS_BELAKANG: Bentuk = {
  d: 'M22 268C78 226 132 258 200 214C268 258 326 224 378 262L258 484H144Z', warna: WARNA.kertasTua,
};
export const KERTAS_DEPAN: Bentuk[] = [
  { d: 'M44 300C96 330 176 374 250 440L240 502H160Z', warna: WARNA.kertasTua },
  { d: 'M356 300C304 330 224 374 150 440L160 502H240Z', warna: WARNA.kertas },
];
export const PITA: Bentuk[] = [
  { d: 'M194 440C186 472 172 494 152 522L172 519L182 534C198 504 206 474 208 442Z', warna: WARNA.pitaTua },
  { d: 'M206 440C214 472 228 490 250 514L230 515L222 530C204 502 196 474 194 442Z', warna: WARNA.pitaTua },
  { d: 'M155 430C185 424 215 424 245 430L244 450C215 445 185 445 156 450Z', warna: WARNA.pita },
  { d: 'M200 438C172 394 112 386 108 418C105 452 166 462 200 438Z', warna: WARNA.pita },
  { d: 'M200 438C228 394 288 386 292 418C295 452 234 462 200 438Z', warna: WARNA.pita },
  { d: 'M200 438C178 416 140 408 130 421C132 438 172 446 200 438Z', warna: WARNA.pitaTua },
  { d: 'M200 438C222 416 260 408 270 421C268 438 228 446 200 438Z', warna: WARNA.pitaTua },
  { d: 'M187 426C196 422 206 422 214 426C218 434 217 444 213 451C205 454 195 454 187 451C183 444 183 434 187 426Z', warna: WARNA.pita },
];
