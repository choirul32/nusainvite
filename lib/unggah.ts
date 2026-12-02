import crypto from 'node:crypto';

/* Aturan unggahan berkas (foto acara / bukti transfer yang disimpan di storage).
   Dipakai route /api/unggah dan diuji terpisah dari jaringan. */

export const BATAS_UNGGah_BYTE = 5 * 1024 * 1024; // 5 MB
export const TIPE_DIIZINKAN = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type TipeDiizinkan = (typeof TIPE_DIIZINKAN)[number];

const EKSTENSI: Record<TipeDiizinkan, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

export type HasilValidasi =
  | { ok: true; ekstensi: string; tipe: TipeDiizinkan; ukuran: number }
  | { ok: false; alasan: string };

/* Ekstensi diambil dari MIME yang dilaporkan browser, bukan dari nama berkas:
   nama seperti "foto.jpg.php" tidak bisa lolos jadi berkas .php. */
export function validasiUnggahan(input: { tipe?: string | null; ukuran?: number | null; nama?: string | null }): HasilValidasi {
  const tipe = String(input.tipe || '').toLowerCase().split(';')[0].trim();
  const ukuran = Math.trunc(Number(input.ukuran ?? 0));
  const nama = String(input.nama || '').trim();

  if (!nama) return { ok: false, alasan: 'Berkas tidak punya nama' };
  if (!Number.isFinite(ukuran) || ukuran <= 0) return { ok: false, alasan: 'Berkas kosong' };
  if (ukuran > BATAS_UNGGah_BYTE) {
    return { ok: false, alasan: `Ukuran maksimal ${Math.round(BATAS_UNGGah_BYTE / (1024 * 1024))} MB (berkas ini ${(ukuran / (1024 * 1024)).toFixed(1)} MB)` };
  }
  if (!TIPE_DIIZINKAN.includes(tipe as TipeDiizinkan)) {
    return { ok: false, alasan: 'Hanya gambar JPG, PNG, atau WebP yang boleh diunggah' };
  }
  return { ok: true, ekstensi: EKSTENSI[tipe as TipeDiizinkan], tipe: tipe as TipeDiizinkan, ukuran };
}

/* Nama berkas acak: tidak membocorkan nama asli tamu, tidak bisa ditebak. */
export function namaBerkasBaru(ekstensi: string, acak: () => string = () => crypto.randomUUID()): string {
  const aman = String(ekstensi || 'bin').replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 5) || 'bin';
  return `${acak()}.${aman}`;
}

/* Path di bucket: dikelompokkan per acara supaya menghapus acara = menghapus satu folder. */
export function pathSimpan(projectId: number, namaBerkas: string): string {
  return `${projectId}/${namaBerkas}`;
}
