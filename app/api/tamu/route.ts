import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { tambahTamu } from '@/lib/tamu';
import { validasiTamuCsv, keCsv } from '@/lib/csv';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';
import { tautanTamu } from '@/lib/tautan-tamu';

export const dynamic = 'force-dynamic';

export async function GET() {
  const a = await sesiAdmin();
  if (!a) return NextResponse.json({ ok: false, alasan: 'belum masuk sebagai admin' }, { status: 401 });
  const { sesi: s, db } = a;
  const baris = await db.query<{ nama: string; kuota: number; token: string; kategori: string; slug: string | null }>(
    `select g.nama, g.kuota, g.token, g.kategori, p.slug
       from guests g join projects p on p.id = g.project_id
      where g.project_id = $1 and g.dihapus_pada is null order by g.nama`,
    [s.projectId],
  );
  const dasar = (process.env.APP_URL || 'http://localhost:3000').replace(/\/+$/, '');
  const csv = keCsv([
    ['nama', 'kuota', 'kategori', 'link'],
    ...baris.map((b) => [b.nama, b.kuota, b.kategori || '', tautanTamu(dasar, b.slug, b.token)]),
  ]);
  return new NextResponse(csv, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="tamu-acara-${s.projectId}.csv"`,
      'cache-control': 'no-store',
    },
  });
}

export async function POST(req: Request) {
  const a = await sesiAdmin();
  if (!a) return NextResponse.json({ ok: false, alasan: 'belum masuk sebagai admin' }, { status: 401 });
  const { sesi: s, db } = a;

  const asal = req.headers.get('origin') || '';
  if (asal && !asal.endsWith(req.headers.get('host') || '')) {
    return NextResponse.json({ ok: false, alasan: 'origin tidak cocok' }, { status: 403 });
  }
  const batas = pembatas.rsvp.coba(`tamu:${kunciIp(req)}`);
  if (!batas.boleh) return NextResponse.json({ ok: false, alasan: 'terlalu sering, coba lagi nanti' }, { status: 429 });

  const fd = await req.formData();
  const aksi = String(fd.get('aksi') || '');

  if (aksi === 'impor') {
    const berkas = fd.get('berkas');
    if (!(berkas instanceof File)) {
      return NextResponse.redirect(new URL('/app?tab=tamu&err=' + encodeURIComponent('Pilih berkas CSV dulu'), req.url), 303);
    }
    if (berkas.size > 512 * 1024) {
      return NextResponse.redirect(new URL('/app?tab=tamu&err=' + encodeURIComponent('Berkas maksimal 512 KB'), req.url), 303);
    }
    const { sah, galat } = validasiTamuCsv(await berkas.text());
    let sukses = 0;
    for (const t of sah) {
      const h = await tambahTamu(db, s.projectId, { nama: t.nama, kuota: t.kuota });
      if (h.ok) sukses++;
      else galat.push({ baris: 0, pesan: `${t.nama}: ${h.alasan}` });
    }
    const pesan = `${sukses} tamu masuk` + (galat.length ? `, ${galat.length} gagal (${galat.slice(0, 3).map((g) => g.pesan).join('; ')})` : '');
    return NextResponse.redirect(new URL(`/app?tab=tamu&ok=${encodeURIComponent(pesan)}`, req.url), 303);
  }

  if (aksi === 'tambah') {
    const nama = String(fd.get('nama') || '');
    const kuota = Number(fd.get('kuota') || 1);
    const h = await tambahTamu(db, s.projectId, { nama, kuota });
    const q = h.ok ? `ok=${encodeURIComponent('Tamu ditambahkan')}` : `err=${encodeURIComponent(h.alasan)}`;
    return NextResponse.redirect(new URL(`/app?tab=tamu&${q}`, req.url), 303);
  }

  if (aksi === 'hapus') {
    const id = String(fd.get('id') || '');
    await db.query(`update guests set dihapus_pada = now() where id = $1::bigint and project_id = $2`, [id, s.projectId]);
    await db.query(`insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id) values ($1::bigint, $2::bigint, 'tamu.hapus', 'guests', $3)`, [s.projectId, s.tgId, id]);
    return NextResponse.redirect(new URL('/app?tab=tamu&ok=' + encodeURIComponent('Tamu dihapus'), req.url), 303);
  }

  if (aksi === 'hapusdata') {
    // Hak hapus (UU PDP): hapus tamu beserta RSVP dan check-in-nya (cascade),
    // jejak aksi tetap ada di audit tanpa data pribadi.
    const id = String(fd.get('id') || '');
    const [terhapus] = await db.query<{ id: string }>(
      `delete from guests where id = $1::bigint and project_id = $2 returning id::text`,
      [id, s.projectId],
    );
    if (!terhapus) {
      return NextResponse.redirect(new URL('/app?tab=tamu&err=' + encodeURIComponent('Tamu tidak ditemukan'), req.url), 303);
    }
    await db.query(
      `insert into audit (project_id, aktor_tg_id, aksi, entitas, entitas_id, detail)
       values ($1::bigint, $2::bigint, 'tamu.hapusdata', 'guests', $3, $4::text::jsonb)`,
      [s.projectId, s.tgId, id, JSON.stringify({ alasan: 'permintaan admin' })],
    );
    catatLog('info', 'tamu.hapusdata', { projectId: s.projectId, aktor: s.tgId });
    return NextResponse.redirect(new URL('/app?tab=tamu&ok=' + encodeURIComponent('Data tamu dihapus permanen'), req.url), 303);
  }

  return NextResponse.json({ ok: false, alasan: 'aksi tidak dikenal' }, { status: 400 });
}
