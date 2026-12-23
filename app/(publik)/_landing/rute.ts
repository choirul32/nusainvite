/* Hitungan murni untuk peta: posisi pulau, dermaga, kapal, dan kamera. */

export type Titik = [number, number];
export type Ukuran = { W: number; H: number; lebar: boolean };

/** Letak menyamping tiap pulau (-1 kiri .. 1 kanan) supaya rutenya berkelok. */
const KELOK = [-0.5, 0.6, -0.35, 0.7, -0.6, 0.4];

export const halus = (x: number, a = 0, b = 1) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const lebarPulau = ({ W, H, lebar }: Ukuran) => (lebar ? Math.min(W * 0.4, H * 0.6, 580) : Math.min(W * 0.76, H * 0.4));

export function letakPulau(i: number, u: Ukuran): Titik {
  return [KELOK[i % KELOK.length] * (u.lebar ? 460 : u.W * 0.42), i * u.H * (u.lebar ? 0.98 : 0.8)];
}

/** Tempat kapal bersandar di sisi pulau yang menghadap pulau berikutnya. */
export function dermaga(i: number, u: Ukuran, jumlah: number): Titik {
  const [x, y] = letakPulau(i, u);
  const [bx] = letakPulau(i < jumlah - 1 ? i + 1 : i - 1, u);
  const w = lebarPulau(u);
  return [x + (bx > x ? 1 : -1) * w * (u.lebar ? 0.56 : 0.42), y + w * (u.lebar ? 0.34 : 0.4)];
}

const antara = (a: Titik, b: Titik, k: number): Titik => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/** `p` = 0..jumlah-1. Kapal berangkat lebih dulu, kamera menyusul. */
export function perjalanan(p: number, u: Ukuran, jumlah: number): { kamera: Titik; kapal: Titik; arah: 1 | -1; aktif: number } {
  const i = Math.min(jumlah - 2, Math.max(0, Math.floor(p)));
  const t = Math.min(1, Math.max(0, p - i));
  const d0 = dermaga(i, u, jumlah);
  const d1 = dermaga(i + 1, u, jumlah);
  return {
    kamera: antara(letakPulau(i, u), letakPulau(i + 1, u), halus(t, 0.2, 0.85)),
    kapal: antara(d0, d1, halus(t, 0.12, 0.8)),
    arah: d1[0] >= d0[0] ? 1 : -1,
    aktif: Math.min(jumlah - 1, Math.max(0, Math.round(p))),
  };
}
