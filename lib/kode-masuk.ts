import crypto from 'node:crypto';
import type { Db } from './db';

/* Kode masuk sekali pakai untuk admin/petugas yang membuka web di luar Mini App.
   Alurnya: bot membuat kode (hanya hash yang disimpan) -> pengguna menempel kode di
   /masuk -> kode ditukar jadi cookie sesi -> kode langsung hangus. */

const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa I, O, 0, 1 supaya tidak salah baca
export const UMUR_KODE_MENIT = 15;

export function acakKode(panjang = 8): string {
  let isi = '';
  for (let i = 0; i < panjang; i += 1) isi += ALFABET[crypto.randomInt(ALFABET.length)];
  return `${isi.slice(0, 4)}-${isi.slice(4)}`;
}

/* Buang spasi, tanda hubung, dan huruf kecil: "abcd-efgh" == "ABCDEFGH". */
export function normalisasiKode(kode: string): string {
  return String(kode || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase();
}

export function hashKode(kode: string): string {
  return crypto.createHash('sha256').update(normalisasiKode(kode)).digest('hex');
}

export type KodeMasuk = { kode: string; kedaluwarsaPada: string };

/* Buat kode baru untuk satu anggota. Kode lama yang belum dipakai dimatikan dulu
   supaya hanya tautan terakhir di chat yang berlaku. */
export async function buatKodeMasuk(
  db: Db,
  opsi: { tgId: number; projectId: number | null; umurMenit?: number; acak?: () => string; sekarang?: number },
): Promise<KodeMasuk> {
  const umur = opsi.umurMenit ?? UMUR_KODE_MENIT;
  const kode = (opsi.acak ?? acakKode)();
  const kedaluwarsaPada = new Date((opsi.sekarang ?? Date.now()) + umur * 60000).toISOString();
  await db.query(
    `update login_codes set dipakai_pada = now() where tg_id = $1 and dipakai_pada is null`,
    [opsi.tgId],
  );
  await db.query(
    `insert into login_codes (kode_hash, tg_id, project_id, kedaluwarsa_pada) values ($1, $2, $3, $4)`,
    [hashKode(kode), opsi.tgId, opsi.projectId, kedaluwarsaPada],
  );
  return { kode, kedaluwarsaPada };
}

/* Tukar kode menjadi identitas. Satu UPDATE atomik: kode hanya bisa dipakai sekali,
   termasuk saat dua permintaan datang bersamaan. */
export async function tukarKodeMasuk(
  db: Db,
  kode: string,
): Promise<{ tgId: number; projectId: number | null } | null> {
  if (normalisasiKode(kode).length < 6) return null;
  const [baris] = await db.query<{ tg_id: string; project_id: string | null }>(
    `update login_codes
        set dipakai_pada = now()
      where kode_hash = $1 and dipakai_pada is null and kedaluwarsa_pada > now()
      returning tg_id::text, project_id::text`,
    [hashKode(kode)],
  );
  if (!baris) return null;
  return { tgId: Number(baris.tg_id), projectId: baris.project_id === null ? null : Number(baris.project_id) };
}
