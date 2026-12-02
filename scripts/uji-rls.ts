import crypto from 'node:crypto';
import postgres from 'postgres';

/* Uji RLS di project Supabase sungguhan: baris ada di database, tapi anon tidak melihatnya.
   Jalankan: node --env-file=.env.local scripts/uji-rls.ts */
const url = process.env.DATABASE_URL;
const rest = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
if (!url || !rest || !anon) { console.error('DATABASE_URL / NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY belum lengkap'); process.exit(1); }

const sql = postgres(url, { prepare: false, max: 1, connect_timeout: 20 });
const tg = 999_000_000 + Math.floor(Math.random() * 9000);

try {
  const [p] = await sql<{ id: string }[]>`
    insert into projects (owner_tg_id, draft_config, published_config, published_at)
    values (${tg}, '{"nama1":"Uji","nama2":"RLS"}'::jsonb, '{"nama1":"Uji","nama2":"RLS"}'::jsonb, now())
    returning id::text`;
  const token = crypto.randomBytes(32).toString('base64url');
  await sql`insert into guests (project_id, nama, kuota, token) values (${p.id}, 'Tamu Uji RLS', 1, ${token})`;

  const langsun = (await sql`select count(*)::int as n from guests where token = ${token}`)[0].n;
  const jawab = await fetch(`${rest}/rest/v1/guests?select=nama&token=eq.${token}`, {
    headers: { apikey: anon, Authorization: `Bearer ${anon}` },
  });
  const baris = await jawab.json() as unknown[];

  console.log('baris di database (server):', langsun);
  console.log('baris terlihat oleh anon:', baris.length, 'status', jawab.status);

  await sql`delete from projects where id = ${p.id}`;
  console.log(langsun === 1 && baris.length === 0 ? 'LULUS: RLS menolak anon' : 'GAGAL: anon bisa melihat data');
  process.exitCode = langsun === 1 && baris.length === 0 ? 0 : 1;
} catch (e) {
  console.error('gagal:', (e as Error).message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
