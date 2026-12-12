'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara, simpanDraft, tambahSesi, ubahSesi, hapusSesi, simpanMusik, hapusMusik } from '@/lib/acara';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { tandaiLunasUndangan } from '@/lib/undangan-admin';
import { rakitIsi, simpanIsi, batasiIsi, KUNCI_TEKS } from '@/lib/isi';
import { sembunyikanUcapan, hapusUcapan } from '@/lib/ucapan';
import { ubahMejaTamu } from '@/lib/tamu';
import { ubahSlug } from '@/lib/slug';
import type { Hasil } from './format';

/* Aksi tulis editor undangan. Aksi simpan MENGEMBALIKAN Hasil (bukan redirect) supaya
   FormSimpan bisa menampilkan toast tanpa memuat ulang/melompat. Unggah berkas TIDAK lewat
   sini (batas body server action 1 MB); unggah lewat ./unggah/route.ts. */

async function siap() {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  return s;
}

const segarkan = (id: number) => revalidatePath(`/dasbor/undangan/${id}`);
const berhasil = (id: number, pesan: string): Hasil => (segarkan(id), { ok: true, pesan });
const gagal = (pesan: string): Hasil => ({ ok: false, pesan: pesan.charAt(0).toUpperCase() + pesan.slice(1) });

/* Aksi yang memakai redirect (lunas, terbit, aksi tab lama) kembali ke layar asalnya. */
function balik(id: number, tab: string | null, q: string): never {
  redirect(`/dasbor/undangan/${id}?${tab ? `tab=${tab}&` : ''}${q}`);
}
const ok = (pesan: string) => `ok=${encodeURIComponent(pesan)}`;
const err = (pesan: string) => `err=${encodeURIComponent(pesan)}`;

export async function simpanMempelai(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const a = await ambilAcara(s.db, id);
  if (!a) return gagal('Undangan tidak ditemukan');

  const galeriLama = (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string');
  const keteranganLama = (a.draft.galeri_keterangan ?? []).filter((x): x is string => typeof x === 'string');
  const r = rakitIsi(f, galeriLama, null, { lama: {}, baru: {} }, keteranganLama);
  if (!r.ok) return gagal(r.alasan);

  /* Form ini hanya memiliki kolom teks. Amplop, galeri, dan foto punya form sendiri;
     tanpa penyaringan, kolom yang tidak ikut terkirim akan terhapus. */
  const simpan = await simpanIsi(s.db, id, batasiIsi(r, KUNCI_TEKS));
  if (!simpan.ok) return gagal(simpan.alasan || 'Gagal menyimpan');
  return berhasil(id, 'Tersimpan');
}

export async function simpanAcaraSesi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const aksi = String(f.get('aksi') || '');
  const isi = { nama: String(f.get('nama') || ''), mulai: String(f.get('mulai') || ''), lokasi: String(f.get('lokasi') || '') };

  if (aksi === 'tambah') {
    const h = await tambahSesi(s.db, id, isi);
    return h.ok ? berhasil(id, 'Sesi ditambahkan') : gagal(h.alasan);
  }
  if (aksi === 'ubah') {
    const h = await ubahSesi(s.db, id, { id: String(f.get('sesiId') || ''), ...isi });
    return h.ok ? berhasil(id, 'Sesi tersimpan') : gagal(h.alasan);
  }
  if (aksi === 'hapus') {
    const h = await hapusSesi(s.db, id, String(f.get('sesiId') || ''));
    return h.ok ? berhasil(id, 'Sesi dihapus') : gagal(h.alasan);
  }
  return gagal('Aksi sesi tidak dikenal');
}

/* Nama panggilan (layar Mempelai) dan batas RSVP (layar Acara) ada di dua form berbeda
   tapi satu fungsi simpanDraft; kolom yang tidak dikirim form diisi dari draf sekarang. */
export async function simpanDetailAcara(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const a = await ambilAcara(s.db, id);
  if (!a) return gagal('Undangan tidak ditemukan');
  const h = await simpanDraft(s.db, id, {
    nama1: f.has('nama1') ? String(f.get('nama1')) : a.draft.nama1 || '',
    nama2: f.has('nama2') ? String(f.get('nama2')) : a.draft.nama2 || '',
    batasRsvp: f.has('batas_rsvp') ? String(f.get('batas_rsvp')) || null : undefined,
  });
  if (!h.ok) return gagal(h.alasan);
  revalidatePath('/dasbor/undangan');
  return berhasil(id, 'Tersimpan');
}

export async function simpanSlug(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const h = await ubahSlug(s.db, id, String(f.get('slug') || ''));
  if (!h.ok) return gagal(h.alasan);
  revalidatePath('/dasbor/undangan');
  return berhasil(id, h.dialihkan && h.lama
    ? `Alamat diganti ke /${h.slug}. Tautan lama /${h.lama} tetap jalan.`
    : `Alamat disimpan: /${h.slug}`);
}

export async function simpanRekening(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const a = await ambilAcara(s.db, id);
  if (!a) return gagal('Undangan tidak ditemukan');

  const r = rakitIsi(f, (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string'), null, { lama: {}, baru: {} });
  if (!r.ok) return gagal(r.alasan);
  /* Hanya kunci amplop, supaya form ini tidak menimpa isi form lain. */
  const kunci = ['rekening', 'kado_alamat'];
  const set: Record<string, unknown> = {};
  for (const k of kunci) if (k in r.set) set[k] = r.set[k];
  const hapus = r.hapus.filter((k) => kunci.includes(k));
  const simpan = await simpanIsi(s.db, id, { set, hapus });
  if (!simpan.ok) return gagal(simpan.alasan || 'Gagal menyimpan');
  return berhasil(id, 'Amplop tersimpan');
}

export async function simpanMusikAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  if (String(f.get('aksi') || '') === 'hapus') {
    const h = await hapusMusik(s.db, id);
    return h.ok ? berhasil(id, 'Musik dihapus') : gagal(h.alasan);
  }
  /* Unggah musik lewat route handler; di sini hanya label untuk musik yang sudah ada. */
  const path = String(f.get('musik_path') || '');
  if (!path) return gagal('Unggah berkas musik lewat tombol unggah');
  const h = await simpanMusik(s.db, id, { path, label: String(f.get('musik_label') || '') });
  return h.ok ? berhasil(id, 'Label musik tersimpan') : gagal(h.alasan);
}

export async function setMeja(id: number, f: FormData) {
  const s = await siap();
  const h = await ubahMejaTamu(s.db, id, String(f.get('tamuId') || ''), String(f.get('nomorMeja') || ''));
  segarkan(id);
  balik(id, 'tamu', h.ok ? ok('Nomor meja diperbarui') : err(h.alasan));
}

export async function ubahUcapan(id: number, f: FormData) {
  const s = await siap();
  const ucapanId = String(f.get('ucapanId') || '');
  const aksi = String(f.get('aksi') || '');
  const jadi = aksi === 'hapus'
    ? await hapusUcapan(s.db, id, ucapanId)
    : await sembunyikanUcapan(s.db, id, ucapanId, aksi === 'sembunyikan');
  segarkan(id);
  balik(id, 'ucapan', jadi ? ok('Ucapan diperbarui') : err('Ucapan tidak ditemukan'));
}

export async function tandaiLunas(id: number) {
  const s = await siap();
  await tandaiLunasUndangan(s.db, id, s.admin.id);
  segarkan(id);
  balik(id, null, ok('Order ditandai lunas'));
}

/* Terbitkan. Syarat (lunas, slug, sesi, ACC) ditegakkan di lib/acara.terbitkan.
   tanpaAcc = tombol darurat "Terbitkan tanpa ACC": admin menyetujui atas nama klien. */
export async function terbitkanUndangan(id: number, tanpaAcc: boolean) {
  const s = await siap();
  const h = await terbitkanDanSapuMusik(s.db, id, undefined, { olehAdmin: tanpaAcc });
  segarkan(id);
  revalidatePath('/dasbor/undangan');
  balik(id, null, h.ok ? ok('Undangan diterbitkan') : err(h.alasan));
}
