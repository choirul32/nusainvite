import type { Db } from './db';

/* Mode uji /modeklien: akun admin diperlakukan sebagai klien supaya alur
   klien <-> admin bisa dites dengan satu akun Telegram.
   Hanya berlaku kalau ALLOW_TEST_MODE=1; selain itu semua fungsi diam. */

export type DepsModeUji = { db: Db; adminTgId?: number; allowTestMode?: boolean };

export const modeUjiDiizinkan = (env: NodeJS.ProcessEnv = process.env) => env.ALLOW_TEST_MODE === '1';

export async function modeKlienAktif(deps: DepsModeUji, tgId: number): Promise<boolean> {
  if (!deps.allowTestMode || deps.adminTgId === undefined || tgId !== deps.adminTgId) return false;
  const [r] = await deps.db.query<{ ada: number }>(`select 1 as ada from mode_uji where tg_id = $1`, [tgId]).catch(() => []);
  return Boolean(r);
}

export async function setModeKlien(deps: DepsModeUji, tgId: number, aktif: boolean): Promise<void> {
  if (aktif) await deps.db.query(`insert into mode_uji (tg_id) values ($1) on conflict (tg_id) do nothing`, [tgId]);
  else await deps.db.query(`delete from mode_uji where tg_id = $1`, [tgId]);
}

/* Dalam mode klien, reply admin hanya dianggap balasan relay kalau yang di-reply
   memang pesan terusan; reply lain dianggap pesan klien. */
export async function adaPetaRelay(db: Db, adminMsgId: number): Promise<boolean> {
  const [r] = await db.query<{ ada: number }>(`select 1 as ada from relay_pesan where admin_msg_id = $1`, [adminMsgId]);
  return Boolean(r);
}

/* /resetuji: hapus acara + pesanan yang dibuat akun admin saat berperan klien, supaya
   bisa pesan ulang dari awal. Hanya acara yang pemiliknya admin DAN admin tercatat
   sebagai klien di sana (acara klien asli tidak tersentuh). Tabel turunan ikut
   terhapus lewat on delete cascade. File di storage tidak ikut dihapus.
   modes: biarkan baris mode_uji (dikelola /modeklien, /modeadmin), kalau ikut dihapus
   pengguna mendadak kembali jadi admin dan alur klien tidak bisa dites lagi.
   keanggotaan: hapus sisa baris members milik admin di acara orang lain; baris itu
   membuat bot mengira admin masih punya acara berjalan sehingga /pesan ditolak. */
export async function hapusDataUji(
  db: Db,
  tgId: number,
  opsi: { modes?: boolean } = {},
): Promise<{ acara: number; pesanan: number; keanggotaan: number }> {
  const pesanan = await db.query<{ id: string }>(`delete from orders where tg_id = $1 returning id::text as id`, [tgId]);
  if (opsi.modes) await db.query(`delete from mode_uji where tg_id = $1`, [tgId]);
  const acara = await db.query<{ id: string }>(
    `delete from projects p
      where p.owner_tg_id = $1
        and exists (select 1 from members m where m.project_id = p.id and m.tg_id = $1 and m.peran = 'klien')
     returning p.id::text as id`,
    [tgId],
  );
  // Sisa keanggotaan klien di acara orang lain (mis. demo) — bukan acara sungguhan admin.
  const keanggotaan = await db.query<{ id: string }>(
    `delete from members m using projects p
      where p.id = m.project_id and m.tg_id = $1 and m.peran = 'klien' and p.owner_tg_id <> $1
      returning m.id::text as id`,
    [tgId],
  );
  return { acara: acara.length, pesanan: pesanan.length, keanggotaan: keanggotaan.length };
}
