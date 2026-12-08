import { NextResponse } from 'next/server';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara } from '@/lib/acara';
import { rakitIsi, simpanIsi, indeksHapusFoto, batasiIsi, KUNCI_FOTO, DAFTAR_SLOT, SLOT_FOTO, type FotoTunggal, type SlotFoto } from '@/lib/isi';
import { periksaFoto, periksaMusik, pathFoto, pathMusik, pathFotoSah, BATAS_FOTO_BYTE } from '@/lib/unggah';
import { storageSiap, unggahObjek, hapusObjek } from '@/lib/storage';
import { pembatas, kunciIp } from '@/lib/rate-limit';
import { catatLog } from '@/lib/log';

export const dynamic = 'force-dynamic';

/* Unggah berkas dashboard v2. Dipisah dari Server Action karena body Server Action dibatasi
   1 MB sedangkan foto boleh sampai 3,5 MB. Form ditolak lebih awal bila melewati batas. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const projectId = Number(id);
  const balik = (q: string) => NextResponse.redirect(new URL(`/dasbor/undangan/${id}?${q}`, req.url), 303);
  const err = (tab: string, m: string) => balik(`tab=${tab}&err=${encodeURIComponent(m)}`);

  const asal = req.headers.get('origin') || '';
  const host = req.headers.get('host') || '';
  if (asal && !asal.endsWith(host)) return new Response('origin tidak cocok', { status: 403 });

  const s = await sesiAdminBaru();
  if (!s) return balik('err=' + encodeURIComponent('Sesi berakhir, masuk lagi'));
  if (!Number.isInteger(projectId) || projectId <= 0) return err('mempelai', 'Undangan tidak dikenal');
  if (!pembatas.unggah.coba(`dasbor:${kunciIp(req)}`).boleh) return err('mempelai', 'Terlalu banyak unggahan. Coba lagi sebentar.');

  const f = await req.formData().catch(() => null);
  if (!f) return err('mempelai', 'Form tidak terbaca (berkas mungkin terlalu besar)');

  const tab = String(f.get('tab') || 'mempelai');
  const a = await ambilAcara(s.db, projectId);
  if (!a) return err(tab, 'Undangan tidak ditemukan');
  const draft = a.draft as unknown as Record<string, unknown>;
  const galeriLama = (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string');

  const terunggah: string[] = [];
  const batalkan = async () => { for (const p of terunggah) await hapusObjek(p); };
  const unggahFoto = async (berkas: FormDataEntryValue | null): Promise<{ path: string } | { alasan: string } | null> => {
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

  /* ---- Musik: hanya satu slot, langsung disimpan ke draft. ---- */
  if (tab === 'musik') {
    const berkas = f.get('musik');
    if (!(berkas instanceof File) || berkas.size === 0) return err('musik', 'Pilih berkas musik dulu');
    if (!storageSiap()) return err('musik', 'Penyimpanan berkas belum dikonfigurasi di server');
    const isi = new Uint8Array(await berkas.arrayBuffer());
    const cek = periksaMusik(isi, berkas.name);
    if (!cek.ok) return err('musik', cek.alasan);
    const path = pathMusik(projectId, cek.ekstensi);
    if (!(await unggahObjek(path, cek.tipe, isi))) return err('musik', 'Gagal mengunggah musik. Coba lagi.');
    const { simpanMusik } = await import('@/lib/acara');
    const h = await simpanMusik(s.db, projectId, { path, label: String(f.get('musik_label') || '') });
    if (!h.ok) { await hapusObjek(path); return err('musik', h.alasan); }
    /* simpanMusik hanya mengembalikan path lama bila path itu tidak dipakai versi terbit. */
    if (h.lama) await hapusObjek(h.lama);
    catatLog('info', 'dasbor.musik', { projectId });
    return balik('tab=musik&ok=' + encodeURIComponent('Musik tersimpan'));
  }

  /* ---- Foto: sampul, mempelai, QRIS, dan galeri. ---- */
  const galeriBaruBerkas = f.get('foto_baru');
  if (galeriBaruBerkas instanceof File && galeriBaruBerkas.size > 0) {
    const sisa = galeriLama.length - indeksHapusFoto(f, galeriLama.length).length;
    if (sisa >= 6) return err(tab, 'Galeri maksimal 6 foto. Centang satu foto untuk dihapus dulu.');
  }
  const g = await unggahFoto(galeriBaruBerkas);
  if (g && 'alasan' in g) { await batalkan(); return err(tab, g.alasan); }
  const fotoBaru = g?.path ?? null;

  const tunggal: FotoTunggal = { lama: {}, baru: {} };
  for (const slot of DAFTAR_SLOT) {
    const lama = draft[SLOT_FOTO[slot]];
    if (typeof lama === 'string' && lama) tunggal.lama[slot as SlotFoto] = lama;
    const u = await unggahFoto(f.get(`foto_${slot}`));
    if (u && 'alasan' in u) { await batalkan(); return err(tab, u.alasan); }
    if (u) tunggal.baru[slot as SlotFoto] = u.path;
  }

  const keteranganLama = (a.draft.galeri_keterangan ?? []).filter((x): x is string => typeof x === 'string');
  const r = rakitIsi(f, galeriLama, fotoBaru, tunggal, keteranganLama);
  if (!r.ok) { await batalkan(); return err(tab, r.alasan); }
  /* Form unggah hanya mengirim berkas. Tanpa penyaringan, kolom teks yang tidak ikut
     terkirim akan dianggap dikosongkan dan seluruh isi undangan ikut terhapus. */
  const simpan = await simpanIsi(s.db, projectId, batasiIsi(r, KUNCI_FOTO));
  if (!simpan.ok) { await batalkan(); return err(tab, simpan.alasan || 'Gagal menyimpan'); }

  const t = a.terbit as unknown as Record<string, unknown> | null;
  const dipakaiTerbit = new Set<unknown>([
    ...(a.terbit?.galeri ?? []),
    ...DAFTAR_SLOT.map((sl) => t?.[SLOT_FOTO[sl]]),
    t?.musik_path,
  ]);
  for (const p of r.dibuang) if (pathFotoSah(p) && !dipakaiTerbit.has(p)) await hapusObjek(p);

  catatLog('info', 'dasbor.unggah', { projectId, tab, jumlah: terunggah.length });
  return balik(`tab=${tab}&ok=` + encodeURIComponent('Foto tersimpan'));
}
