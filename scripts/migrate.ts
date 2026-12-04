import fs from 'node:fs';
import path from 'node:path';
import postgres from 'postgres';

/* Jalankan migrasi SQL berurutan dan catat di schema_migrations.
   Pakai: node --env-file=.env.local scripts/migrate.ts */
/* --jika-produksi: dipakai build Vercel (npm run vercel-build). Hanya build Production yang
   punya env database dari integrasi Supabase; build Preview dilewati. */
if (process.argv.includes('--jika-produksi') && process.env.VERCEL_ENV !== 'production') {
  console.log('migrasi dilewati (bukan build produksi)');
  process.exit(0);
}
const mentah = process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!mentah) { console.error('DATABASE_URL belum diset'); process.exit(1); }
const u = new URL(mentah);
u.searchParams.delete('supa');
const url = u.toString();

const sql = postgres(url, { prepare: false, max: 1, connect_timeout: 20 });
const dir = path.join(process.cwd(), 'supabase', 'migrations');

try {
  await sql`create table if not exists schema_migrations (
    nama text primary key,
    diterapkan timestamptz not null default now()
  )`;

  const sudah = new Set((await sql<{ nama: string }[]>`select nama from schema_migrations`).map((r) => r.nama));

  for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
    if (sudah.has(f)) { console.log('lewati', f); continue; }
    const isi = fs.readFileSync(path.join(dir, f), 'utf8');
    await sql.begin(async (tx) => {
      await tx.unsafe(isi);
      await tx`insert into schema_migrations (nama) values (${f})`;
    });
    console.log('diterapkan', f);
  }

  const tabel = await sql<{ tabel: string }[]>`
    select tablename as tabel from pg_tables where schemaname = 'public' order by tablename`;
  console.log('tabel:', tabel.map((t) => t.tabel).join(', '));
} catch (e) {
  console.error('gagal:', (e as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
