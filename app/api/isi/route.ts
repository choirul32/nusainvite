import { NextResponse } from 'next/server';
import { sesiPengelola } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { rakitIsi, simpanIsi, indeksHapusFoto } from '@/lib/isi';
import { periksaFoto, pathFoto, pathFotoSah, BATAS_FOTO_BYTE, MAKS_FOTO } from '@/lib/unggah';
import { storageSiap, unggahObjek, hapusObjek } from '@/lib/storage';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Simpan "Isi undangan" (teks + galeri foto) ke draft. Hanya pemilik. Satu formulir multipart:
   teks, centang hapus foto, dan paling banyak satu foto baru per simpan (batas body Vercel 4,5 MB). */
export async function POST(req: Request) {
  const balik = (q: string) => NextResponse.redirect(new URL(`/app?tab=acara&${q}#isi-undangan`, req.url), 303);
  const err = (m: string) => balik('err=' + encodeURIComponent(m));

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiPengelola();
  if (!s) return NextResponse.redirect(new URL('/app', req.url), 303);
  if (s.sesi.peran !== 'pemilik') return err('Hanya pemilik yang bisa mengubah isi undangan');
  if (!pembatas.unggah.coba(`isi:${kunciIp(req)}`).boleh) return err('Terlalu banyak permintaan. Coba lagi sebentar.');

  const f = await req.formData().catch(() => null);
  if (!f) return err('Form tidak terbaca (berkas mungkin terlalu besar)');

  const { projectId } = s.sesi;
  const a = await ambilAcara(s.db, projectId);
  if (!a) return err('Acara tidak ditemukan');
  const galeriLama = (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string').slice(0, MAKS_FOTO);

  let fotoBaru: string | null = null;
  const berkas = f.get('foto_baru');
  if (berkas instanceof File && berkas.size > 0) {
    const sisa = galeriLama.length - indeksHapusFoto(f, galeriLama.length).length;
    if (sisa >= MAKS_FOTO) return err(`Galeri maksimal ${MAKS_FOTO} foto. Centang satu foto untuk dihapus dulu.`);
    if (!storageSiap()) return err('Penyimpanan berkas belum dikonfigurasi di server');
    if (berkas.size > BATAS_FOTO_BYTE) return err(`Foto maksimal ${(BATAS_FOTO_BYTE / 1_000_000).toFixed(1)} MB. Kecilkan dulu.`);
    const isi = new Uint8Array(await berkas.arrayBuffer());
    const cek = periksaFoto(isi, berkas.name);
    if (!cek.ok) return err(cek.alasan);
    const path = pathFoto(projectId, cek.ekstensi);
    if (!(await unggahObjek(path, cek.tipe, isi))) return err('Gagal mengunggah foto ke penyimpanan. Coba lagi.');
    fotoBaru = path;
  }

  const r = rakitIsi(f, galeriLama, fotoBaru);
  if (!r.ok) {
    if (fotoBaru) await hapusObjek(fotoBaru);
    return err(r.alasan);
  }
  const simpan = await simpanIsi(s.db, projectId, r).catch(() => null);
  if (!simpan?.ok) {
    if (fotoBaru) await hapusObjek(fotoBaru); // jangan tinggalkan objek yatim
    return err('Gagal menyimpan isi undangan. Coba lagi.');
  }

  /* Foto yang dibuang dihapus dari storage hanya bila tidak dipakai versi terbit. */
  const dipakaiTerbit = new Set(a.terbit?.galeri ?? []);
  for (const p of r.dibuang) if (pathFotoSah(p) && !dipakaiTerbit.has(p)) await hapusObjek(p);

  catatLog('info', 'isi.simpan', { projectId, fotoBaru: Boolean(fotoBaru), dibuang: r.dibuang.length });
  return balik('ok=' + encodeURIComponent('Isi undangan tersimpan. Terbitkan perubahan agar tamu melihatnya.'));
}
