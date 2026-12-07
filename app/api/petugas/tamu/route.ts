import { NextResponse } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { aksesPetugas } from '@/lib/petugas-link';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { gagal } from '@/lib/http';

export const dynamic = 'force-dynamic';

/* Pencarian nama untuk petugas lewat link akses (cadangan saat kamera tidak ada).
   Hanya mengembalikan tamu di acara pemilik link, maksimal 8 baris. */
export async function GET(req: Request) {
  if (!dbSiap()) return gagal('Database belum dikonfigurasi', 503);
  const url = new URL(req.url);
  const token = url.searchParams.get('token') || '';
  const sessionId = url.searchParams.get('sessionId') || '';
  const q = (url.searchParams.get('q') || '').trim();
  if (q.length < 2) return NextResponse.json({ ok: true, tamu: [] });

  const db = await getDb();
  const akses = await aksesPetugas(db, token);
  if (!akses) return gagal('Link petugas tidak berlaku.', 401);
  if (!pembatas.checkin.coba(`petugas-cari:${akses.id}:${kunciIp(req)}`).boleh) {
    return gagal('Terlalu banyak permintaan. Coba lagi sebentar.', 429);
  }

  const rows = await db.query<{ id: string; nama: string; status: string | null }>(
    `select g.id::text, g.nama, r.status
       from guests g
       left join rsvp r on r.guest_id = g.id and r.session_id = $2
       join event_sessions s on s.id = $2 and s.project_id = $1
      where g.project_id = $1 and g.dihapus_pada is null and g.nama ilike $3
      order by g.nama limit 8`,
    [akses.projectId, sessionId, `%${q}%`],
  );
  return NextResponse.json({ ok: true, tamu: rows.map((r) => ({ id: r.id, nama: r.nama, status: r.status || '' })) });
}
