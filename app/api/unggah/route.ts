import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah } from '@/lib/anggota';
import { getDb, dbSiap } from '@/lib/db';
import { gagal, berhasil } from '@/lib/http';
import { validasiUnggahan, namaBerkasBaru, pathSimpan } from '@/lib/unggah';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

const BUCKET = 'acara';

/* Unggah foto acara ke bucket privat Supabase Storage.
   Yang bisa mengunggah hanya pemilik/petugas acara; hasilnya tautan bertanda tangan
   berlaku 10 menit, bukan URL publik permanen. */
export async function POST(req: Request) {
  if (!pembatas.unggah.coba(`unggah:${kunciIp(req)}`).boleh) return gagal('Terlalu banyak unggahan. Coba lagi sebentar.', 429);

  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  if (!sesi) return gagal('Belum masuk', 401);
  if (!dbSiap()) return gagal('Database belum dikonfigurasi', 503);

  const db = await getDb();
  if (!(await sesiSah(db, sesi))) return gagal('Akses ke acara ini sudah dicabut', 401);

  const tipe = req.headers.get('content-type') || '';
  if (!tipe.includes('multipart/form-data')) return gagal('Kirim berkas lewat form multipart', 415);

  const f = await req.formData();
  const berkas = f.get('berkas');
  if (!(berkas instanceof File)) return gagal('Pilih berkas dulu');

  const cek = validasiUnggahan({ tipe: berkas.type, ukuran: berkas.size, nama: berkas.name });
  if (!cek.ok) return gagal(cek.alasan, 413);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const kunci = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !kunci) return gagal('Penyimpanan berkas belum dikonfigurasi di server', 503);

  const nama = namaBerkasBaru(cek.ekstensi);
  const path = pathSimpan(sesi.projectId, nama);
  const isi = Buffer.from(await berkas.arrayBuffer());

  const naik = await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      authorization: `Bearer ${kunci}`,
      'content-type': cek.tipe,
      'x-upsert': 'false',
      'cache-control': 'max-age=31536000',
    },
    body: isi,
  });
  if (!naik.ok) return gagal('Gagal mengunggah berkas ke penyimpanan', 502);

  const tanda = await fetch(`${url}/storage/v1/object/sign/${BUCKET}/${path}`, {
    method: 'POST',
    headers: { authorization: `Bearer ${kunci}`, 'content-type': 'application/json' },
    body: JSON.stringify({ expiresIn: 600 }),
  });
  const hasil = (await tanda.json().catch(() => ({}))) as { signedURL?: string };

  await db.query(
    `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id, detail)
     values ($1::bigint, $2::bigint, 'berkas.unggah', 'storage', $3, $4::text::jsonb)`,
    [sesi.projectId, sesi.tgId, path, JSON.stringify({ ukuran: cek.ukuran, tipe: cek.tipe })],
  );

  catatLog('info', 'berkas.unggah', { projectId: sesi.projectId, ukuran: cek.ukuran, tipe: cek.tipe });

  return berhasil({ path, url: hasil.signedURL ? `${url}/storage/v1${hasil.signedURL}` : null, kedaluwarsaDetik: 600 });
}
