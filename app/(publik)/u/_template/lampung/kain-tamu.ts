import { bagiBaris, lebarSulam, motifTeks } from './huruf.ts';
import { anyam, garis, jeda, ketupat, pucukRebung } from './motif.ts';
import { gambarTusuk, type Motif, type Tusuk } from './sulam.ts';

/* Kain kecil bernama pasangan dan nama tamu. Dipakai sebagai adegan RSVP dan gambar yang disimpan. */

export const KOLOM_KAIN = 91;
export const BARIS_KAIN = 124;
const HURUF_MAKS = 14;
const TINGGI_BARIS = 9;

function pita(ke: Tusuk[], m: Motif, y0: number): number {
  const tengah = (KOLOM_KAIN - 1) / 2;
  m.forEach((b, r) => {
    for (let x = 0; x < KOLOM_KAIN; x++) {
      const w = b[Math.abs(x - tengah) % b.length];
      if (w !== '.') ke.push({ x, y: y0 + r, w });
    }
  });
  return y0 + m.length;
}

function tulis(ke: Tusuk[], teks: string, warna: string, atas: number, tinggi: number): void {
  const baris = bagiBaris(teks, HURUF_MAKS, 3);
  const y0 = atas + Math.floor((tinggi - (baris.length * TINGGI_BARIS - 2)) / 2);
  baris.forEach((b, i) => {
    const x0 = Math.floor((KOLOM_KAIN - lebarSulam(b)) / 2);
    motifTeks(b, warna).forEach((s, r) => [...s].forEach((w, x) => { if (w !== '.') ke.push({ x: x0 + x, y: y0 + i * TINGGI_BARIS + r, w }); }));
  });
}

/** `dasar` = kain yang sudah jadi; `nama` = tusukan nama tamu, urut kiri ke kanan per baris. */
export function susunKainTamu(pasangan: string, tamu: string): { dasar: Tusuk[]; nama: Tusuk[] } {
  const dasar: Tusuk[] = [];
  const nama: Tusuk[] = [];
  const atas: Motif = [...garis(2), ...jeda(1), ...anyam, ...jeda(1), ...garis(1, 'r'), ...jeda(1), ...pucukRebung(14), ...garis(2)];
  const y = pita(dasar, atas, 0);
  tulis(dasar, pasangan, '#', y + 1, 29);
  const y2 = pita(dasar, [...garis(1, 'r'), ...jeda(1), ...ketupat(3), ...jeda(1), ...garis(1, 'r')], y + 31);
  const atasNama = y2 + 1;
  tulis(nama, tamu, 'o', atasNama, 27);
  pita(dasar, [...atas].reverse(), BARIS_KAIN - atas.length);
  const awal = Math.min(...nama.map((t) => t.y));
  const baris = (t: Tusuk) => Math.floor((t.y - awal) / TINGGI_BARIS);
  nama.sort((a, b) => baris(a) - baris(b) || a.x - b.x || a.y - b.y);
  return { dasar, nama };
}

export function lukisDasar(c: CanvasRenderingContext2D, dasar: Tusuk[], u: number): void {
  c.fillStyle = '#2a0a10';
  c.fillRect(0, 0, KOLOM_KAIN * u, BARIS_KAIN * u);
  c.fillStyle = 'rgba(0,0,0,.22)';
  for (let y = 0; y < BARIS_KAIN; y += 4) c.fillRect(0, y * u, KOLOM_KAIN * u, Math.max(1, u * 0.3));
  for (const t of dasar) gambarTusuk(c, t, u);
}

/** Gambar PNG 1092 x 1488 untuk disimpan tamu. */
export function gambarKain(pasangan: string, tamu: string): Promise<Blob> {
  const u = 12;
  const k = document.createElement('canvas');
  k.width = KOLOM_KAIN * u;
  k.height = BARIS_KAIN * u;
  const c = k.getContext('2d');
  if (!c) return Promise.reject(new Error('Kanvas tidak tersedia'));
  const { dasar, nama } = susunKainTamu(pasangan, tamu);
  lukisDasar(c, dasar, u);
  for (const t of nama) gambarTusuk(c, t, u);
  return new Promise((jadi, gagal) => k.toBlob((b) => (b ? jadi(b) : gagal(new Error('Gambar gagal dibuat'))), 'image/png'));
}
