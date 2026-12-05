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
