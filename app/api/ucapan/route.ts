import { NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { getDb, dbSiap } from '@/lib/db';
import { ambilUndangan } from '@/lib/undangan';
import { tautanTamu } from '@/lib/tautan-tamu';
import { tambahUcapan } from '@/lib/ucapan';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Kirim ucapan dari halaman tamu (POST biasa, tanpa JS).
   - token tamu wajib: ucapan selalu terikat ke satu undangan, bukan "dinding publik";
   - nama diambil dari data tamu, jadi tidak bisa dipalsukan lewat form;
   - IP tidak disimpan mentah, hanya hash (untuk mendeteksi spam massal);
   - setelah tersimpan, redirect kembali ke layar ucapan dengan ?ucapan=ok. */

function hashIp(ip: string): string {
  if (!ip) return '';
  return createHash('sha256').update(`ucapan:${ip}`).digest('hex').slice(0, 64);
}

export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });
  if (!dbSiap()) return NextResponse.json({ ok: false, alasan: 'Database belum dikonfigurasi' }, { status: 503 });

  const f = await req.formData().catch(() => null);
  if (!f) return NextResponse.json({ ok: false, alasan: 'Form tidak terbaca' }, { status: 400 });

  const token = String(f.get('token') || '');
  /* Slug dipakai untuk menyusun URL tujuan redirect. Bisa kosong untuk data lama. */
  const slug = String(f.get('slug') || '');
  const kembali = (q: string) => {
    return NextResponse.redirect(new URL(`${tautanTamu('', slug || null, token)}?${q}#ucapan`, req.url), 303);
  };

  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) {
    return NextResponse.json({ ok: false, alasan: 'Tautan tidak sah' }, { status: 400 });
  }
  if (!pembatas.ucapan.coba(`ucapan:${token}:${kunciIp(req)}`).boleh) {
    return kembali('ucapan=' + encodeURIComponent('Terlalu banyak ucapan. Coba lagi sebentar.'));
  }

  const db = await getDb();
  const u = await ambilUndangan(db, token).catch(() => null);
  if (!u) return kembali('ucapan=' + encodeURIComponent('Undangan tidak ditemukan'));

  const h = await tambahUcapan(db, {
    projectId: u.projectId,
    guestId: u.guest.id,
    /* Nama dari data tamu, bukan dari input — mencegah ucapan atas nama orang lain. */
    nama: u.guest.nama,
    pesan: String(f.get('pesan') || ''),
    ipHash: hashIp(kunciIp(req)),
  });

  if (!h.ok) {
    catatLog('warn', 'ucapan.gagal', { alasan: h.alasan });
    return kembali('ucapan=' + encodeURIComponent(h.alasan));
  }

  catatLog('info', 'ucapan.simpan', { projectId: u.projectId });
  return kembali('ucapan=ok');
}
