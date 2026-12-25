import { acak, geserSel, sel, WOL, type Warna } from './wol';

/* Pola buatan tamu: kisi 13 x 13 yang selalu dicerminkan kiri-kanan, lalu ditenun berulang menjadi kain berlis. */
export const N = 13;
/** Warna benang, urut seperti gambar untaiannya. */
export const PALET: { nama: string; w: Warna }[] = [
  { nama: 'Merah', w: WOL.merah }, { nama: 'Biru malam', w: WOL.malam }, { nama: 'Hijau lumut', w: WOL.lumut }, { nama: 'Mustar', w: WOL.mustar }, { nama: 'Krem', w: WOL.krem }, { nama: 'Merah muda', w: WOL.mawar },
];
/** Warna dasar kain: nomor palet. */
export const DASAR = [1, 0, 4, 2];
/** Paruh kiri tiap contoh (tujuh kolom, yang ketujuh = sumbu cermin). Angka = nomor benang mulai 1, titik = dasar. */
const CONTOH = [
  ['.......', '....1.1', '....111', '....111', '.....41', '......1', '......3', '...3..3', '..333.3', '...3333', '.....33', '......3', '.......'],
  ['......5', '...5..5', '....5.5', '.....55', '..55554', '.....55', '....5.5', '...5..3', '......3', '..3...3', '...33.3', '.....33', '......3'],
  ['......4', '.....46', '....461', '...4613', '..46135', '.461354', '4613541', '.461354', '..46135', '...4613', '....461', '.....46', '......4'],
  ['..6....', '.646...', '..6...4', '..3..46', '..3...4', '.33...3', '..33..3', '...33.3', '....333', '.....33', '......3', '.....33', '....333'],
];
export const BANYAK_CONTOH = CONTOH.length;
/** Kisi kosong berisi 0; warna benang disimpan sebagai nomor palet + 1. */
export const kosong = () => new Uint8Array(N * N);
export const cermin = (k: number) => N - 1 - k;
export function contoh(i: number): Uint8Array {
  const g = kosong();
  CONTOH[i % CONTOH.length].forEach((b, r) => { for (let k = 0; k <= N >> 1; k++) { const v = b[k] === '.' ? 0 : Number(b[k]); g[r * N + k] = v; g[r * N + cermin(k)] = v; } });
  return g;
}
export function isiSel(g: Uint8Array, r: number, k: number, v: number): boolean {
  if (r < 0 || k < 0 || r >= N || k >= N || g[r * N + k] === v) return false;
  g[r * N + k] = v; g[r * N + cermin(k)] = v;
  return true;
}
/** Warna di titik kain hasil: pola berulang, kolom ganjil turun setengah pola. */
export function warnaKain(g: Uint8Array, dasar: number, kolom: number, baris: number): Warna {
  const m = Math.floor(kolom / N);
  const v = g[((baris + (m % 2 ? N >> 1 : 0)) % N) * N + (kolom % N)];
  return PALET[v ? v - 1 : dasar].w;
}

/** Gambar satu kotak kisi sebagai beberapa benang. */
export function kotak(c: CanvasRenderingContext2D, x: number, y: number, s: number, w: Warna, benih: number) {
  const r = acak(benih);
  const [sw, sh] = [s / 3, s / 6];
  for (let b = 0; b < 6; b++) for (let a = 0; a < 3; a++) sel(c, Math.round(x + a * sw), Math.round(y + b * sh), Math.ceil(sw), Math.ceil(sh), w, 0.95 + r() * 0.1);
}

/** Ukuran kain hasil dalam sel: 4 x 5 pola, tiap kotak pola 2 sel x 4 baris, ditambah lis. */
export const HASIL = { K: N * 4 * 2 + 12, R: N * 5 * 4 + 24 };
/** Tenun satu baris kain hasil; 0 = paling bawah. */
export function tenunHasil(c: CanvasRenderingContext2D, g: Uint8Array, dasar: number, b: number, sw: number, sh: number, x0 = 0, y0 = 0) {
  const { K, R } = HASIL;
  const y = R - 1 - b;
  const r = acak(y * 31 + 5);
  const lis = PALET[dasar === 0 ? 1 : 0].w;
  c.save(); c.beginPath(); c.rect(x0, y0, K * sw, R * sh); c.clip();
  for (let k = 0; k <= K; k++) {
    const kk = Math.min(k, K - 1);
    const t = Math.min(kk, K - 1 - kk, Math.min(y, R - 1 - y) / 2);
    const w = t < 1 ? WOL.coklat : t < 5 ? ((kk + (y >> 1)) % 4 < 2 && t >= 2 && t < 4 ? WOL.mustar : lis) : t < 6 ? WOL.mustar : warnaKain(g, dasar, Math.floor((kk - 6) / 2), Math.floor((y - 12) / 4));
    sel(c, x0 + k * sw + geserSel(y, sw), y0 + y * sh, sw, sh, w, 0.95 + r() * 0.1);
  }
  c.restore();
}
