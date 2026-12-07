import { getDb, dbSiap } from '../lib/db.ts';
import { pastikanSlug } from '../lib/slug.ts';

/* Isi slug untuk proyek lama yang belum punya (proyek dari masa sebelum rute /{slug}).

   npm run slug:isi            → tampilkan rencana saja
   npm run slug:isi -- --tulis → simpan

   Slug diambil dari nama pasangan di draft; kalau kosong dipakai "undangan".
   Slug yang sudah ada tidak diubah, jadi aman dijalankan berulang. */

const tulis = process.argv.includes('--tulis');

if (!dbSiap()) {
  console.error('DATABASE_URL belum diatur.');
  process.exit(1);
}

const db = await getDb();
const rows = await db.query<{ id: string; slug: string | null; nama1: string | null; nama2: string | null; terbit: string | null }>(
  `select id::text, slug, draft_config->>'nama1' as nama1, draft_config->>'nama2' as nama2,
          published_at::text as terbit
     from projects where slug is null order by id`,
);

if (!rows.length) {
  console.log('Semua proyek sudah punya slug. Tidak ada yang perlu diisi.');
  process.exit(0);
}

for (const r of rows) {
  const nama = [r.nama1, r.nama2].filter(Boolean).join(' & ') || '(tanpa nama)';
  if (!tulis) {
    console.log(`rencana  #${r.id}  ${nama}${r.terbit ? '  [terbit]' : ''}`);
    continue;
  }
  const slug = await pastikanSlug(db, Number(r.id));
  console.log(`diisi    #${r.id}  ${slug}  ${nama}${r.terbit ? '  [terbit]' : ''}`);
}

if (!tulis) console.log('\nJalankan ulang dengan -- --tulis untuk menyimpan.');
