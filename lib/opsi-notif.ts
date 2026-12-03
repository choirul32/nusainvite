import type { Db } from './db.ts';
import { bacaJson } from './db.ts';

/* Preferensi notifikasi per acara. Semua aktif secara bawaan supaya
   pemilik yang tidak pernah menyentuh pengaturan tidak kehilangan pesan. */

export type OpsiNotif = { rekap: boolean; rsvp: boolean };

export const OPSI_BAWAAN: OpsiNotif = { rekap: true, rsvp: true };

export function bacaOpsi(raw: unknown): OpsiNotif {
  const isi = bacaJson<Record<string, unknown>>(raw) ?? {};
  return {
    rekap: typeof isi.rekap === 'boolean' ? isi.rekap : true,
    rsvp: typeof isi.rsvp === 'boolean' ? isi.rsvp : true,
  };
}

export async function ambilOpsi(db: Db, projectId: number | string): Promise<OpsiNotif> {
  const [r] = await db.query<{ notif: unknown }>(`select notif from projects where id = $1`, [projectId]);
  return bacaOpsi(r?.notif);
}

export async function simpanOpsi(db: Db, projectId: number | string, opsi: OpsiNotif): Promise<void> {
  await db.query(`update projects set notif = $2::text::jsonb where id = $1`, [projectId, JSON.stringify(opsi)]);
}

export async function setOpsi(
  db: Db,
  projectId: number | string,
  kunci: keyof OpsiNotif,
  nilai: boolean,
): Promise<OpsiNotif> {
  const sekarang = await ambilOpsi(db, projectId);
  const baru = { ...sekarang, [kunci]: nilai };
  await simpanOpsi(db, projectId, baru);
  return baru;
}

export function jadikanTeks(opsi: OpsiNotif): string {
  const t = (v: boolean) => (v ? 'aktif' : 'mati');
  return `Rekap harian: <b>${t(opsi.rekap)}</b>\nNotifikasi RSVP: <b>${t(opsi.rsvp)}</b>`;
}
