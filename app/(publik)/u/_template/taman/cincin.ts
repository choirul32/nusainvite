import type { Gambar, Helai } from '../adat/rumpun';

/* Lingkaran bunga di sekeliling bingkai (persen kotak rumpun). Murni dan tetap, supaya hasil render server
   dan peramban sama. */

export type OpsiCincin = { n: number; /** Tinggi kotak dibagi lebarnya. */ rasio: number; /** Jari-jari dalam persen lebar/tinggi. */ rx?: number; ry?: number; besar?: [number, number]; /** Bagian lingkar yang diisi, derajat (0 = kanan, searah jarum jam). */ dari?: number; sampai?: number };

export function cincin(bunga: Gambar[], daun: Gambar, { n, rasio, rx = 50, ry = 50, besar = [13, 23], dari = 0, sampai = 360 }: OpsiCincin): Helai[] {
  const hasil: Helai[] = [];
  const bulat = (v: number) => Math.round(v * 100) / 100;
  const letak = (g: Gambar, sudut: number, t: number, keluar: number, r: number, ayun: number) => {
    const x = 50 + Math.cos(sudut) * (rx + keluar);
    const y = 50 + Math.sin(sudut) * (ry + keluar / rasio);
    hasil.push({ g, x: bulat(x), y: bulat(y + t / 2 / rasio), t: bulat(t), r: bulat(r), ayun, poros: '50% 50%' });
  };
  const busur = ((sampai - dari) * Math.PI) / 180;
  const penuh = sampai - dari >= 360;
  /* Daun lebih sedikit dan diam (ayun 0): puluhan lapisan yang bergerak bersama memberatkan HP. */
  const m = Math.round(n * 0.75);
  for (let i = 0; i < m; i++) {
    const s = (dari * Math.PI) / 180 + (busur * (i + 0.5)) / m;
    letak(daun, s, besar[1] * 1.12, 6 + ((i * 7) % 5), (s * 180) / Math.PI + 90 + ((i * 53) % 40) - 20, 0);
  }
  for (let i = 0; i < n; i++) {
    const s = (dari * Math.PI) / 180 + (busur * i) / (penuh ? n : n - 1);
    const t = besar[0] + ((besar[1] - besar[0]) * ((i * 5 + 2) % 7)) / 6;
    letak(bunga[(i * 3 + (i >> 2)) % bunga.length], s, t, ((i * 11) % 7) - 3, (i * 67) % 360, 4);
  }
  return hasil;
}
