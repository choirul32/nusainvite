import type { Db } from './db';

/* Cadangan logis (JSON) tanpa pg_dump — cukup memakai driver yang sudah ada.
   Urutan tabel mengikuti foreign key supaya pemulihan bisa insert berurutan. */

export const DAFTAR_TABEL = [
  'projects',
  'event_sessions',
  'members',
  'guests',
  'rsvp',
  'checkins',
  'audit',
  'bot_updates',
  'templates',
  'orders',
  'login_codes',
  'relay_pesan',
] as const;

export type NamaTabel = (typeof DAFTAR_TABEL)[number];
export type IsiCadangan = {
  versi: 1;
  dibuat: string;
  tabel: Partial<Record<NamaTabel, Record<string, unknown>[]>>;
};

export async function eksporCadangan(db: Db, sekarang: Date = new Date()): Promise<IsiCadangan> {
  const tabel: IsiCadangan['tabel'] = {};
  for (const nama of DAFTAR_TABEL) {
    const ada = await db.query<{ n: string }>(`select count(*)::text n from information_schema.tables where table_name = $1 and table_schema = 'public'`, [nama]);
    if (Number(ada[0]?.n ?? 0) === 0) continue; // tabel belum ada di instalasi lama
    tabel[nama] = await db.query<Record<string, unknown>>(`select * from ${nama}`);
  }
  return { versi: 1, dibuat: sekarang.toISOString(), tabel };
}

export function ringkasCadangan(isi: IsiCadangan): Record<string, number> {
  const hasil: Record<string, number> = {};
  for (const [nama, baris] of Object.entries(isi.tabel)) hasil[nama] = (baris || []).length;
  return hasil;
}

/* Pulihkan: kosongkan dulu (cascade) lalu isi per tabel menggunakan
   json_populate_recordset, sehingga tipe kolom (jsonb, timestamptz) diurus Postgres. */
export async function pulihkanCadangan(db: Db, isi: IsiCadangan): Promise<Record<string, number>> {
  if (isi?.versi !== 1) throw new Error('versi berkas cadangan tidak dikenal');

  const urut = DAFTAR_TABEL.filter((t) => t in isi.tabel);
  if (urut.length === 0) throw new Error('berkas cadangan tidak berisi tabel apa pun');

  await db.query(`truncate ${DAFTAR_TABEL.join(', ')} restart identity cascade`);

  const hasil: Record<string, number> = {};
  for (const nama of urut) {
    const baris = isi.tabel[nama] || [];
    if (baris.length === 0) {
      hasil[nama] = 0;
      continue;
    }
    const [r] = await db.query<{ n: string }>(
      `with masuk as (
         insert into ${nama} select * from json_populate_recordset(null::${nama}, $1::json)
         returning 1
       )
       select count(*)::text n from masuk`,
      [JSON.stringify(baris)],
    );
    hasil[nama] = Number(r?.n ?? 0);
  }

  // Sinkronkan sequence supaya insert berikutnya tidak bentrok primary key.
  for (const nama of urut) {
    try {
      await db.query(`select setval(pg_get_serial_sequence('${nama}','id'), greatest((select coalesce(max(id),1) from ${nama}), 1))`);
    } catch {
      // tabel tanpa kolom id berurutan (mis. bot_updates) — abaikan
    }
  }

  return hasil;
}
