import { NextResponse } from 'next/server';
import { sesiPengelola } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { rakitIsi, simpanIsi, indeksHapusFoto, DAFTAR_SLOT, SLOT_FOTO, type FotoTunggal, type SlotFoto } from '@/lib/isi';
import { periksaFoto, pathFoto, pathFotoSah, BATAS_FOTO_BYTE, MAKS_FOTO } from '@/lib/unggah';
import { storageSiap, unggahObjek, hapusObjek } from '@/lib/storage';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Simpan "Isi undangan" (teks + foto) ke draft. Hanya pemilik. Satu formulir multipart:
   teks, centang hapus, satu foto galeri baru, dan foto sampul/mempelai (dikecilkan di browser
   supaya seluruh body muat di batas 4,5 MB Vercel). */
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
  const draft = a.draft as unknown as Record<string, unknown>;
  const galeriLama = (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string').slice(0, MAKS_FOTO);

  /* Semua berkas yang baru diunggah dicatat supaya bisa dibatalkan bila ada langkah yang gagal. */
  const terunggah: string[] = [];
  const batalkan = async () => { for (const p of terunggah) await hapusObjek(p); };
  const unggah = async (berkas: FormDataEntryValue | null): Promise<{ path: string } | { alasan: string } | null> => {
    if (!(berkas instanceof File) || berkas.size === 0) return null;
    if (!storageSiap()) return { alasan: 'Penyimpanan berkas belum dikonfigurasi di server' };
    if (berkas.size > BATAS_FOTO_BYTE) return { alasan: `Foto maksimal ${(BATAS_FOTO_BYTE / 1_000_000).toFixed(1)} MB. Kecilkan dulu.` };
    const isi = new Uint8Array(await berkas.arrayBuffer());
    const cek = periksaFoto(isi, berkas.name);
    if (!cek.ok) return { alasan: cek.alasan };
    const path = pathFoto(projectId, cek.ekstensi);
    if (!(await unggahObjek(path, cek.tipe, isi))) return { alasan: 'Gagal mengunggah foto ke penyimpanan. Coba lagi.' };
    terunggah.push(path);
    return { path };
  };

  /* Foto galeri baru (satu per simpan). */
  let fotoBaru: string | null = null;
  if (f.get('foto_baru') instanceof File && (f.get('foto_baru') as File).size > 0) {
    const sisa = galeriLama.length - indeksHapusFoto(f, galeriLama.length).length;
    if (sisa >= MAKS_FOTO) return err(`Galeri maksimal ${MAKS_FOTO} foto. Centang satu foto untuk dihapus dulu.`);
  }
  const g = await unggah(f.get('foto_baru'));
  if (g && 'alasan' in g) { await batalkan(); return err(g.alasan); }
  fotoBaru = g?.path ?? null;

  /* Sampul + foto mempelai. */
  const tunggal: FotoTunggal = { lama: {}, baru: {} };
  for (const slot of DAFTAR_SLOT) {
    const lama = draft[SLOT_FOTO[slot]];
    if (typeof lama === 'string' && lama) tunggal.lama[slot as SlotFoto] = lama;
    const u = await unggah(f.get(`foto_${slot}`));
    if (u && 'alasan' in u) { await batalkan(); return err(u.alasan); }
    if (u) tunggal.baru[slot as SlotFoto] = u.path;
  }

  const r = rakitIsi(f, galeriLama, fotoBaru, tunggal);
  if (!r.ok) { await batalkan(); return err(r.alasan); }
  const simpan = await simpanIsi(s.db, projectId, r).catch(() => null);
  if (!simpan?.ok) { await batalkan(); return err('Gagal menyimpan isi undangan. Coba lagi.'); }

  /* Berkas yang dibuang dihapus dari storage hanya bila tidak dipakai versi terbit. */
  const t = a.terbit as unknown as Record<string, unknown> | null;
  const dipakaiTerbit = new Set<unknown>([...(a.terbit?.galeri ?? []), ...DAFTAR_SLOT.map((sl) => t?.[SLOT_FOTO[sl]])]);
  for (const p of r.dibuang) if (pathFotoSah(p) && !dipakaiTerbit.has(p)) await hapusObjek(p);

  catatLog('info', 'isi.simpan', { projectId, fotoBaru: terunggah.length, dibuang: r.dibuang.length });
  return balik('ok=' + encodeURIComponent('Isi undangan tersimpan. Terbitkan perubahan agar tamu melihatnya.'));
}
