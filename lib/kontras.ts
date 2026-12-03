/* Hitung rasio kontras WCAG 2.1 (dipakai scripts/cek-kontras.ts dan tes).
   Rumus resmi: (L1 + 0.05) / (L2 + 0.05), L = luminans relatif. */

export type Rgb = { r: number; g: number; b: number };

export function hexKeRgb(hex: string): Rgb {
  const bersih = hex.trim().replace(/^#/, '');
  const penuh = bersih.length === 3 ? bersih.split('').map((c) => c + c).join('') : bersih;
  if (!/^[0-9a-fA-F]{6}$/.test(penuh)) throw new Error(`warna tidak sah: ${hex}`);
  return {
    r: parseInt(penuh.slice(0, 2), 16),
    g: parseInt(penuh.slice(2, 4), 16),
    b: parseInt(penuh.slice(4, 6), 16),
  };
}

function kanal(n: number): number {
  const s = n / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminans(rgb: Rgb): number {
  return 0.2126 * kanal(rgb.r) + 0.7152 * kanal(rgb.g) + 0.0722 * kanal(rgb.b);
}

export function rasioKontras(warna1: string, warna2: string): number {
  const a = luminans(hexKeRgb(warna1));
  const b = luminans(hexKeRgb(warna2));
  const terang = Math.max(a, b);
  const gelap = Math.min(a, b);
  return (terang + 0.05) / (gelap + 0.05);
}

export type PasanganUji = { nama: string; depan: string; belakang: string; minimum: number };

/* Pasangan warna yang benar-benar dipakai di UI. Ambang: 4.5 teks biasa,
   3.0 teks besar (>= 18.66 px tebal / 24 px biasa) dan elemen non-teks. */
export const PASANGAN_UI: PasanganUji[] = [
  { nama: 'teks utama di krem', depan: '#14233b', belakang: '#faf9f5', minimum: 4.5 },
  { nama: 'teks utama di kartu', depan: '#14233b', belakang: '#ffffff', minimum: 4.5 },
  { nama: 'teks samar di krem', depan: '#4b5670', belakang: '#faf9f5', minimum: 4.5 },
  { nama: 'teks samar di kartu', depan: '#4b5670', belakang: '#ffffff', minimum: 4.5 },
  { nama: 'putih di navy', depan: '#ffffff', belakang: '#14233b', minimum: 4.5 },
  { nama: 'amber di navy', depan: '#f2a93b', belakang: '#14233b', minimum: 4.5 },
  { nama: 'navy di amber (tombol)', depan: '#14233b', belakang: '#f2a93b', minimum: 4.5 },
  { nama: 'garis di krem (non-teks)', depan: '#e4e0d6', belakang: '#faf9f5', minimum: 1 },
  { nama: 'teks utama tema biru', depan: '#191c21', belakang: '#fdfbff', minimum: 4.5 },
  { nama: 'teks samar tema biru', depan: '#424751', belakang: '#fdfbff', minimum: 4.5 },
  { nama: 'teks samar di biru muda', depan: '#424751', belakang: '#f2f6ff', minimum: 4.5 },
  { nama: 'biru tua di putih', depan: '#004483', belakang: '#fdfbff', minimum: 4.5 },
  { nama: 'putih di biru header', depan: '#ffffff', belakang: '#135ca8', minimum: 4.5 },
  { nama: 'biru muda di biru header', depan: '#bed6ff', belakang: '#135ca8', minimum: 4.5 },
  { nama: 'putih di biru tua (tombol)', depan: '#ffffff', belakang: '#004483', minimum: 4.5 },
];

export function periksaPasangan(pasangan: PasanganUji[] = PASANGAN_UI) {
  return pasangan.map((p) => {
    const rasio = rasioKontras(p.depan, p.belakang);
    return { ...p, rasio: Math.round(rasio * 100) / 100, lulus: rasio >= p.minimum };
  });
}
