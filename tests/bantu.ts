import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import type { Db } from '../lib/db.ts';

/* Satu tempat untuk menyiapkan database tes.

   Sebelumnya 31 berkas mengulang tiga baris yang sama (buat PGlite, bungkus jadi Db,
   jalankan semua migrasi). Kalau cara migrasi berubah, 31 berkas itu harus disunting.
   Sekarang cukup `const { pg, db } = await siapkanDb();`.

   PGlite dibuat di memori per berkas tes, jadi tidak ada state yang bocor antar berkas
   (node --test menjalankan tiap berkas di proses terpisah). */
export async function siapkanDb(): Promise<{ pg: PGlite; db: Db }> {
  const pg = new PGlite();
  const db: Db = {
    query: async (sql, params = []) => (await pg.query(sql, params as never[])).rows as never,
  };

  const dir = new URL('../supabase/migrations/', import.meta.url);
  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
    await pg.exec(fs.readFileSync(new URL(f, dir), 'utf8'));
  }

  return { pg, db };
}
