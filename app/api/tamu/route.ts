import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { sesiSah } from '@/lib/anggota';
import { getDb, dbSiap } from '@/lib/db';
import { tambahTamu } from '@/lib/tamu';
import { validasiTamuCsv, keCsv } from '@/lib/csv';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

async function sesiPemilik() {
  const c = await cookies();
  const s = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  return s && s.peran === 'pemilik' ? s : null;
}

export async function GET() {
  if (!dbSiap()) return NextResponse.json({ ok: false, alasan: 'database belum siap' }, { status: 503 });
  const s = await sesiPemilik();
  if (!s) return NextResponse.json({ ok: false, alasan: 'belum masuk sebagai pemilik' }, { status: 401 });

  const db = await getDb();
  if (!(await sesiSah(db, s))) return NextResponse.json({ ok: false, alasan: 'akses sudah dicabut' }, { status: 401 });
  const baris = await db.query<{ nama: string; kuota: number; token: string; kategori: string }>(
    `select nama, kuota, token, kategori from guests
      where project_id = $1 and dihapus_pada is null order by nama`,
    [s.projectId],
  );
  const csv = keCsv([
    ['nama', 'kuota', 'kategori', 'link'],
    ...baris.map((b) => [b.nama, b.kuota, b.kategori || '', `/u/${b.token}`]),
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
  if (!dbSiap()) return NextResponse.json({ ok: false, alasan: 'database belum siap' }, { status: 503 });
  const s = await sesiPemilik();
  if (!s) return NextResponse.json({ ok: false, alasan: 'belum masuk sebagai pemilik' }, { status: 401 });

  const asal = req.headers.get('origin') || '';
  if (asal && !asal.endsWith(req.headers.get('host') || '')) {
    return NextResponse.json({ ok: false, alasan: 'origin tidak cocok' }, { status: 403 });
  }
  const batas = pembatas.rsvp.coba(`tamu:${kunciIp(req)}`);
  if (!batas.boleh) return NextResponse.json({ ok: false, alasan: 'terlalu sering, coba lagi nanti' }, { status: 429 });

  const fd = await req.formData();
  const aksi = String(fd.get('aksi') || '');
  const db = await getDb();
  if (!(await sesiSah(db, s))) {
    return NextResponse.json({ ok: false, alasan: 'akses sudah dicabut' }, { status: 401 });
  }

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
      [s.projectId, s.tgId, id, JSON.stringify({ alasan: 'permintaan pemilik' })],
    );
    catatLog('info', 'tamu.hapusdata', { projectId: s.projectId, aktor: s.tgId });
    return NextResponse.redirect(new URL('/app?tab=tamu&ok=' + encodeURIComponent('Data tamu dihapus permanen'), req.url), 303);
  }

  return NextResponse.json({ ok: false, alasan: 'aksi tidak dikenal' }, { status: 400 });
}
