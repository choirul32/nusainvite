import type { Isi, Resep } from './glasir';
import { pecahkan, type Keping, type Pecahan } from './retak';

/* Bidang porselen sampul. Pembuka dan panggung memakai hitungan yang sama, jadi saat pembuka memudar,
   retak dan motifnya tidak bergeser. */

/** Kelebihan di tiap sisi supaya tepi yang bergoyang tidak terlihat. */
export const LEBIH = 14;
export const EMAS = 7;
const TEPI: Isi[] = ['sulur', 'kisi', 'ombak', 'bambu', 'koral', 'awan'];
export const MOTIF_SAMPUL: Isi[] = [...TEPI, 'burung'];

export function bidangSampul(l: number, t: number): { p: Pecahan; resep: Resep; tengah: (k: Keping) => boolean; /** Keping di belakang wajah mempelai: memucat di sampul. */ pucat: (k: Keping) => number } {
  const [w, h] = [l + LEBIH * 2, t + LEBIH * 2];
  const n = Math.max(12, Math.min(30, Math.round(11 + (w * h) / 62000)));
  const p = pecahkan({ w, h, n, benih: w > h ? 5 : 1, pusat: [0.5, 0.4] });
  /* Dua burung berada di keping tengah; lukisannya setinggi bidang. */
  const lebar = Math.max(h * 0.56, Math.min(w * 1.14, h * 0.62));
  const tinggi = lebar * 1.8167;
  const tengah = (k: Keping) => Math.hypot((k.x - w / 2) / (lebar * 0.31), (k.y - h * 0.33) / (h * 0.21)) < 1;
  const pucat = (k: Keping) => { const d = Math.hypot((k.x - w / 2) / (lebar * 0.42), (k.y - h * 0.44) / (h * 0.3)); return d < 1 ? 0.76 : 0; };
  return { p, tengah, pucat, resep: { isi: (k, i) => (tengah(k) ? 'burung' : TEPI[i % 6]), bentang: [w / 2 - lebar / 2, -h * 0.01, lebar, tinggi], lebar: Math.max(320, h * 0.4) } };
}
