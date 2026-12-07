import type { Db } from './db.ts';
import { periksaSandi } from './sandi.ts';

/* Kredensial admin (email + sandi). Pesan galat pemanggil sengaja tidak membedakan
   "email tidak ada" dan "sandi salah" supaya tidak bisa dipakai menebak email. */

export type Admin = { id: string; email: string; nama: string };

export async function cekKredensial(db: Db, email: string, sandi: string): Promise<Admin | null> {
  const surel = String(email || '').trim().toLowerCase();
  if (!surel || !sandi) return null;
  const [a] = await db.query<{ id: string; email: string; nama: string; kata_sandi: string }>(
    `select id::text, email, nama, kata_sandi from admin_users where lower(email) = $1 and aktif`,
    [surel],
  );
  if (!a || !periksaSandi(sandi, a.kata_sandi)) return null;
  await db.query(`update admin_users set masuk_terakhir = now() where id = $1`, [a.id]);
  return { id: a.id, email: a.email, nama: a.nama };
}

export async function ambilAdmin(db: Db, id: string): Promise<Admin | null> {
  const [a] = await db.query<Admin>(
    `select id::text, email, nama from admin_users where id = $1 and aktif`,
    [id],
  );
  return a || null;
}

export async function daftarAdmin(db: Db): Promise<(Admin & { aktif: boolean; masukTerakhir: string | null })[]> {
  return db.query(
    `select id::text, email, nama, aktif, masuk_terakhir::text as "masukTerakhir"
       from admin_users order by aktif desc, email`,
  );
}
