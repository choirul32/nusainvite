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

/* ---- Musik latar undangan ----
   Batas 4 MB: fungsi serverless Vercel menolak body di atas 4,5 MB, jadi berkas yang lebih
   besar tidak akan pernah sampai ke route. (MP3 128 kbps ≈ 4 menit.) */
export const BATAS_MUSIK_BYTE = 4 * 1000 * 1000;
export type TipeMusik = 'audio/mpeg' | 'audio/mp4' | 'audio/ogg';
const EKSTENSI_MUSIK: Record<TipeMusik, string> = { 'audio/mpeg': 'mp3', 'audio/mp4': 'm4a', 'audio/ogg': 'ogg' };

/* Jenis ditentukan dari isi berkas (tanda di awal), bukan dari MIME/nama kiriman browser. */
export function deteksiMusik(kepala: Uint8Array): TipeMusik | null {
  if (kepala.length < 4) return null;
  const [a, b, c, d] = kepala;
  if (a === 0x4f && b === 0x67 && c === 0x67 && d === 0x53) return 'audio/ogg'; // OggS
  if (kepala.length >= 8 && kepala[4] === 0x66 && kepala[5] === 0x74 && kepala[6] === 0x79 && kepala[7] === 0x70) return 'audio/mp4'; // ftyp
  if (a === 0x49 && b === 0x44 && c === 0x33) return 'audio/mpeg'; // ID3
  if (a === 0xff && (b & 0xe0) === 0xe0 && ((b >> 3) & 3) !== 1 && ((b >> 1) & 3) !== 0) return 'audio/mpeg'; // frame MP3
  return null;
}

export type HasilMusik =
  | { ok: true; tipe: TipeMusik; ekstensi: string; ukuran: number }
  | { ok: false; alasan: string };

export function periksaMusik(isi: Uint8Array, nama?: string | null): HasilMusik {
  if (!String(nama || '').trim()) return { ok: false, alasan: 'Berkas tidak punya nama' };
  if (isi.length === 0) return { ok: false, alasan: 'Berkas kosong' };
  if (isi.length > BATAS_MUSIK_BYTE) {
    return { ok: false, alasan: `Ukuran maksimal ${(BATAS_MUSIK_BYTE / 1_000_000).toFixed(0)} MB (berkas ini ${(isi.length / 1_000_000).toFixed(1)} MB). Kecilkan jadi MP3 128 kbps atau potong lagunya.` };
  }
  const tipe = deteksiMusik(isi.subarray(0, 12));
  if (!tipe) return { ok: false, alasan: 'Hanya berkas musik MP3, M4A, atau OGG yang boleh diunggah' };
  return { ok: true, tipe, ekstensi: EKSTENSI_MUSIK[tipe], ukuran: isi.length };
}

/* Path musik: <project_id>/0/<uuid>.<ext> (0 = milik acara, bukan tamu; lihat docs/ops/storage.md). */
export function pathMusik(projectId: number, ekstensi: string, acak: () => string = () => crypto.randomUUID()): string {
  return `${projectId}/0/${acak()}.${ekstensi}`;
}

const POLA_PATH_MUSIK = /^\d+\/0\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp3|m4a|ogg)$/;
export const pathMusikSah = (p: unknown): p is string => typeof p === 'string' && POLA_PATH_MUSIK.test(p);

/* ---- Foto galeri ----
   Batas 3,5 MB per foto: body fungsi Vercel maks 4,5 MB termasuk field formulir lain.
   Dashboard mengecilkan foto di browser dulu, jadi batas ini jarang tersentuh. */
export const BATAS_FOTO_BYTE = 3_500_000;
export const MAKS_FOTO = 6;

/* Jenis ditentukan dari isi berkas (JPEG FF D8 FF, PNG 89 50 4E 47, WebP RIFF....WEBP). */
export function deteksiGambar(k: Uint8Array): TipeDiizinkan | null {
  if (k.length < 12) return null;
  if (k[0] === 0xff && k[1] === 0xd8 && k[2] === 0xff) return 'image/jpeg';
  if (k[0] === 0x89 && k[1] === 0x50 && k[2] === 0x4e && k[3] === 0x47) return 'image/png';
  if (k[0] === 0x52 && k[1] === 0x49 && k[2] === 0x46 && k[3] === 0x46 && k[8] === 0x57 && k[9] === 0x45 && k[10] === 0x42 && k[11] === 0x50) return 'image/webp';
  return null;
}

export function periksaFoto(isi: Uint8Array, nama?: string | null): HasilValidasi {
  if (!String(nama || '').trim()) return { ok: false, alasan: 'Berkas tidak punya nama' };
  if (isi.length === 0) return { ok: false, alasan: 'Berkas kosong' };
  if (isi.length > BATAS_FOTO_BYTE) {
    return { ok: false, alasan: `Foto maksimal ${(BATAS_FOTO_BYTE / 1_000_000).toFixed(1)} MB (berkas ini ${(isi.length / 1_000_000).toFixed(1)} MB)` };
  }
  const tipe = deteksiGambar(isi.subarray(0, 12));
  if (!tipe) return { ok: false, alasan: 'Hanya gambar JPG, PNG, atau WebP yang boleh diunggah' };
  return { ok: true, ekstensi: EKSTENSI[tipe], tipe, ukuran: isi.length };
}

export function pathFoto(projectId: number, ekstensi: string, acak: () => string = () => crypto.randomUUID()): string {
  return `${projectId}/0/${acak()}.${ekstensi}`;
}

const POLA_PATH_FOTO = /^\d+\/0\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/;
export const pathFotoSah = (p: unknown): p is string => typeof p === 'string' && POLA_PATH_FOTO.test(p);
/* Berkas milik acara di storage yang boleh dialirkan/dihapus aplikasi (musik atau foto). */
export const pathBerkasSah = (p: unknown): p is string => pathMusikSah(p) || pathFotoSah(p);
