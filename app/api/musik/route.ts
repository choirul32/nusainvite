import { NextResponse } from 'next/server';
import { sesiAdmin } from '@/lib/pengelola';
import { ambilAcara, simpanMusik, hapusMusik } from '@/lib/acara';
import { getDb } from '@/lib/db';
import { acaraDariTokenPratinjau } from '@/lib/persetujuan';
import { periksaMusik, pathMusik, pathMusikSah, BATAS_MUSIK_BYTE } from '@/lib/unggah';
import { storageSiap, unggahObjek, hapusObjek, alirkanBerkas } from '@/lib/storage';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Pratinjau musik draft untuk admin di dashboard (tamu memakai /u/<token>/musik). */
export async function GET(req: Request) {
  const tokenP = new URL(req.url).searchParams.get('p');
  let a;
  if (tokenP) {
    a = await acaraDariTokenPratinjau(await getDb(), tokenP);
    if (!a) return new Response('', { status: 404 });
  } else {
    const s = await sesiAdmin();
    if (!s) return new Response('', { status: 401 });
    a = await ambilAcara(s.db, s.sesi.projectId);
  }
  const path = a?.draft.musik_path;
  if (!path) return new Response('', { status: 404 });
  return alirkanBerkas(path, req.headers.get('range'));
}

/* Unggah / hapus musik latar. Hanya admin. Berkas dikirim lewat form biasa dan dibaca penuh
   di server (maks 4 MB), jadi isi bisa diperiksa sebelum disimpan. */
export async function POST(req: Request) {
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}`, req.url), 303);
  const err = (m: string) => balik('err=' + encodeURIComponent(m));

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdmin();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (!pembatas.unggah.coba(`musik:${kunciIp(req)}`).boleh) return err('Terlalu banyak unggahan. Coba lagi sebentar.');
  if (!storageSiap()) return err('Penyimpanan berkas belum dikonfigurasi di server');

  const { projectId } = s.sesi;
  const lepas = async (lama: string | null) => { if (lama && pathMusikSah(lama)) await hapusObjek(lama); };

  const f = await req.formData().catch(() => null);
  if (!f) return err('Form tidak terbaca (berkas mungkin terlalu besar)');
  const aksi = String(f.get('aksi') || 'unggah');

  if (aksi === 'hapus') {
    const h = await hapusMusik(s.db, projectId);
    if (!h.ok) return err(h.alasan);
    await lepas(h.lama);
    return balik('ok=' + encodeURIComponent('Musik dilepas. Berlaku untuk tamu setelah diterbitkan.'));
  }

  const berkas = f.get('berkas');
  const label = String(f.get('label') || '');
  if (!(berkas instanceof File) || berkas.size === 0) return err('Pilih berkas musik dulu');
  if (berkas.size > BATAS_MUSIK_BYTE) return err(`Ukuran maksimal ${BATAS_MUSIK_BYTE / 1_000_000} MB. Kecilkan dulu (MP3 128 kbps ≈ 4 menit).`);

  const isi = new Uint8Array(await berkas.arrayBuffer());
  const cek = periksaMusik(isi, berkas.name);
  if (!cek.ok) return err(cek.alasan);

  const path = pathMusik(projectId, cek.ekstensi);
  if (!(await unggahObjek(path, cek.tipe, isi))) return err('Gagal mengunggah ke penyimpanan. Coba lagi.');

  const h = await simpanMusik(s.db, projectId, { path, label }).catch(() => null);
  if (!h || !h.ok) {
    await hapusObjek(path); // jangan tinggalkan objek yatim (docs/ops/storage.md)
    return err('Gagal menyimpan musik. Coba lagi.');
  }
  await lepas(h.lama);
  catatLog('info', 'musik.unggah', { projectId, ukuran: cek.ukuran, tipe: cek.tipe });
  return balik('ok=' + encodeURIComponent('Musik terunggah. Terbitkan perubahan agar tamu bisa mendengarnya.'));
}
