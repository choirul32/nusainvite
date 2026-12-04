import { getDb, dbSiap } from '@/lib/db';
import { DAFTAR_TABEL } from '@/lib/cadangan';

export const dynamic = 'force-dynamic';

/* Cek kesehatan untuk uptime & setelah deploy. ?db=1 juga memeriksa koneksi database
   dan tabel wajib (hanya jumlah dan nama tabel yang hilang, tanpa data). */
export async function GET(req: Request) {
  const dasar = { ok: true, layanan: 'undangan-boarding-pass', waktu: new Date().toISOString() };
  if (new URL(req.url).searchParams.get('db') !== '1') return Response.json(dasar);

  if (!dbSiap()) return Response.json({ ...dasar, ok: false, db: 'belum diset' }, { status: 503 });
  try {
    const db = await getDb();
    const ada = await db.query<{ table_name: string }>(
      `select table_name from information_schema.tables where table_schema = 'public'`,
    );
    const punya = new Set(ada.map((r) => r.table_name));
    const hilang = [...DAFTAR_TABEL, 'schema_migrations'].filter((t) => !punya.has(t));
    const migrasi = punya.has('schema_migrations')
      ? (await db.query<{ nama: string }>(`select nama from schema_migrations order by nama`)).map((r) => r.nama)
      : [];
    const sehat = hilang.length === 0;
    return Response.json({ ...dasar, ok: sehat, db: 'terhubung', migrasi, hilang }, { status: sehat ? 200 : 503 });
  } catch {
    return Response.json({ ...dasar, ok: false, db: 'gagal terhubung' }, { status: 503 });
  }
}
