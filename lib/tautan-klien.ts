import crypto from 'node:crypto';
import type { Db } from './db.ts';

/* Jembatan antara dashboard web dan bot Telegram.

   Admin membuat undangan di web (klien tidak punya akun), sedangkan fitur klien
   (/rekap, /link, /pratinjau, /notif) hidup di bot dan butuh identitas Telegram.
   Tautan ini yang menyambungkan keduanya:

   - admin menekan "Buat kode undangan klien" di tab Persetujuan;
   - kode dikirim ke klien lewat WhatsApp/Telegram lain;
   - klien menjalankan /mulai KODE-XXXX di bot;
   - bot mencatat klien sebagai anggota acara, lalu semua perintah klien bekerja.

   Kode disimpan sebagai hash (SHA-256), hanya ditampilkan sekali, dan hanya bisa
   dipakai satu kali. */

const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa I, O, 0, 1

export function acakKode(acak: () => number = () => crypto.randomInt(ALFABET.length)): string {
  let isi = '';
  for (let i = 0; i < 8; i += 1) isi += ALFABET[acak()];
  return `${isi.slice(0, 4)}-${isi.slice(4)}`;
}

export function normalisasiKode(kode: string): string {
  return String(kode || '').replace(/[^0-9A-Za-z]/g, '').toUpperCase();
}

export function hashKode(kode: string): string {
  return crypto.createHash('sha256').update(normalisasiKode(kode)).digest('hex');
}

/* Buat kode baru untuk sebuah acara. Kode lama yang belum dipakai dimatikan supaya hanya
   tautan terakhir yang berlaku — mencegah admin mengirim dua kode aktif tanpa sadar. */
export async function buatKodeKlien(
  db: Db,
  projectId: number,
  opsi: { acak?: () => string } = {},
): Promise<{ kode: string }> {
  const kode = (opsi.acak ?? acakKode)();
  await db.query(`delete from tautan_klien where project_id = $1 and dipakai_pada is null`, [projectId]);
  await db.query(
    `insert into tautan_klien (project_id, kode_hash) values ($1, $2)`,
    [projectId, hashKode(kode)],
  );
  return { kode };
}

/* Kode yang masih berlaku untuk acara ini (untuk ditampilkan ulang di dashboard). */
export async function kodeAktif(db: Db, projectId: number): Promise<boolean> {
  const rows = await db.query(`select 1 from tautan_klien where project_id = $1 and dipakai_pada is null`, [projectId]);
  return rows.length > 0;
}

export type HasilTukarKode =
  | { ok: true; projectId: number }
  | { ok: false; alasan: string };

/* Tukar kode menjadi keanggotaan acara. Satu UPDATE atomik: kode hanya bisa dipakai sekali,
   termasuk bila dua orang mengetik bersamaan. */
export async function tukarKodeKlien(
  db: Db,
  input: { kode: string; tgId: number; nama?: string },
): Promise<HasilTukarKode> {
  const bersih = normalisasiKode(input.kode);
  if (bersih.length < 6) return { ok: false, alasan: 'Kode terlalu pendek' };
  const tgId = Math.trunc(Number(input.tgId));
  if (!Number.isFinite(tgId) || tgId <= 0) return { ok: false, alasan: 'ID Telegram tidak sah' };

  const [baris] = await db.query<{ project_id: string }>(
    `update tautan_klien
        set dipakai_pada = now(), dipakai_oleh = $2
      where kode_hash = $1 and dipakai_pada is null
      returning project_id::text`,
    [hashKode(bersih), tgId],
  );
  if (!baris) return { ok: false, alasan: 'Kode tidak dikenali atau sudah dipakai' };

  const projectId = Number(baris.project_id);
  const nama = String(input.nama || '').replace(/\s+/g, ' ').trim().slice(0, 80);

  /* Klien menjadi anggota acara. Kalau ia sudah terdaftar (mis. sebagai petugas), peran
     klien tidak menimpa petugas — petugas hanya bisa check-in, dan menaikkannya jadi klien
     akan memberi akses lebih dari yang dimaksud admin. */
  await db.query(
    `insert into members (project_id, tg_id, nama, peran) values ($1, $2, $3, 'klien')
     on conflict (project_id, tg_id) do nothing`,
    [projectId, tgId, nama],
  );
  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, $2::bigint, 'klien.taut', 'members', $2::text, '{"sumber":"kode"}'::jsonb)`,
    [projectId, tgId],
  );
  return { ok: true, projectId };
}
