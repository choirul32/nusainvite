import { getDb } from '../lib/db.ts';
import { DAFTAR_TABEL } from '../lib/cadangan.ts';

/* Pemeriksaan sebelum/sesudah deploy (A24.05).
   Pakai: npm run deploy:cek
   Exit 1 bila koneksi database gagal atau ada tabel wajib yang hilang. */

const wajib = [...DAFTAR_TABEL, 'schema_migrations'];
let db;
try {
  db = await getDb();
} catch (e) {
  console.error(JSON.stringify({ tingkat: 'error', aksi: 'deploy.cek', alasan: 'koneksi database gagal', pesan: (e as Error).message.slice(0, 200) }));
  process.exit(1);
}

let ada: { table_name: string }[] = [];
try {
  ada = await db.query<{ table_name: string }>(
    `select table_name from information_schema.tables where table_schema = 'public'`,
  );
} catch (e) {
  console.error(JSON.stringify({ tingkat: 'error', aksi: 'deploy.cek', alasan: 'kueri gagal', pesan: (e as Error).message.slice(0, 200) }));
  process.exit(1);
}
const punya = new Set(ada.map((r) => r.table_name));
const hilang = wajib.filter((t) => !punya.has(t));

const migrasi = punya.has('schema_migrations')
  ? await db.query<{ nama: string; diterapkan: string }>(`select nama, diterapkan::text from schema_migrations order by nama`)
  : [];

const [berkas] = await db.query<{ n: string }>(`select count(*)::text n from schema_migrations`).catch(() => [{ n: '0' }]);

console.log(JSON.stringify({
  tingkat: hilang.length ? 'error' : 'info',
  aksi: 'deploy.cek',
  tabel: ada.length,
  migrasi_tercatat: Number(berkas?.n ?? 0),
  migrasi: migrasi.map((m) => m.nama),
  hilang,
}));

if (hilang.length) {
  console.error(`Tabel wajib belum ada: ${hilang.join(', ')} — jalankan "npm run migrate".`);
  process.exit(1);
}
