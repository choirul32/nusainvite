import { NextResponse, after } from 'next/server';
import { getDb, dbSiap } from '@/lib/db';
import { setujuiLewatToken, mintaRevisiLewatToken } from '@/lib/persetujuan';
import { BAGIAN, type Bagian } from '@/lib/revisi';
import { catatLog } from '@/lib/log';
import { beriTahuAdmin, teksPersetujuanWeb } from '@/lib/notifikasi';
import { pembatas, kunciIp } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

/* Persetujuan klien lewat tautan pratinjau. Klien tidak punya akun; token pratinjau adalah
   bukti kepemilikan. JANGAN tambahkan pemeriksaan sesi admin di sini — jalan ini justru
   untuk pihak luar. Mengirim pratinjau (admin) ada di /dasbor/undangan/[id]/kirim-pratinjau. */
export async function POST(req: Request) {
  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });
  if (!dbSiap()) return NextResponse.json({ ok: false, alasan: 'Database belum dikonfigurasi' }, { status: 503 });

  const f = await req.formData().catch(() => null);
  if (!f) return NextResponse.json({ ok: false, alasan: 'Form tidak terbaca' }, { status: 400 });

  const token = String(f.get('token') || '');
  const hash16 = String(f.get('h') || '');
  const aksi = String(f.get('aksi') || '');
  const balik = (q: string) => NextResponse.redirect(new URL(`/p/${encodeURIComponent(token)}?${q}`, req.url), 303);

  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) {
    return NextResponse.json({ ok: false, alasan: 'Tautan pratinjau tidak sah' }, { status: 400 });
  }

  const batas = pembatas.pratinjau.coba(`${kunciIp(req)}:${token.slice(0, 8)}`);
  if (!batas.boleh) {
    return NextResponse.json({ ok: false, alasan: 'Terlalu banyak permintaan. Coba lagi sebentar.' }, { status: 429 });
  }

  const db = await getDb();

  if (aksi === 'setuju') {
    const h = await setujuiLewatToken(db, { token, hashAwal: hash16 });
    catatLog(h.ok ? 'info' : 'warn', 'pratinjau.setuju', { ok: h.ok });
    if (h.ok && h.projectId) {
      const pid = h.projectId;
      after(async () => { await beriTahuAdmin(db, await teksPersetujuanWeb(db, pid, { jenis: 'setuju' })); });
    }
    return h.ok ? balik('setuju=ok') : balik('err=' + encodeURIComponent(h.alasan));
  }

  if (aksi === 'revisi') {
    /* Klien boleh mengisi catatan untuk beberapa bagian sekaligus. Bagian kosong dilewati. */
    const bagian: { bagian: Bagian; catatan: string }[] = [];
    for (const b of BAGIAN) {
      const catatan = String(f.get(`revisi_${b}`) || '').trim();
      if (catatan) bagian.push({ bagian: b, catatan });
    }
    if (bagian.length === 0) return balik('err=' + encodeURIComponent('Tulis dulu apa yang perlu diubah.'));

    const h = await mintaRevisiLewatToken(db, { token, bagian });
    catatLog(h.ok ? 'info' : 'warn', 'pratinjau.revisi', { ok: h.ok, jumlah: bagian.length });
    if (h.ok && h.projectId) {
      const pid = h.projectId;
      after(async () => { await beriTahuAdmin(db, await teksPersetujuanWeb(db, pid, { jenis: 'revisi', bagian })); });
    }
    return h.ok
      ? balik('revisi=ok&n=' + encodeURIComponent(String(h.jumlah ?? bagian.length)))
      : balik('err=' + encodeURIComponent(h.alasan));
  }

  return balik('err=' + encodeURIComponent('Aksi tidak dikenal'));
}
