'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara, simpanDraft, tambahSesi, ubahSesi, hapusSesi, simpanMusik, hapusMusik } from '@/lib/acara';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { rakitIsi, simpanIsi, batasiIsi, KUNCI_TEKS } from '@/lib/isi';
import { sembunyikanUcapan, hapusUcapan } from '@/lib/ucapan';
import { ubahMejaTamu } from '@/lib/tamu';
import { ubahSlug } from '@/lib/slug';
import { waktuWibKeIso } from '@/lib/waktu';

/* Semua aksi tulis dashboard tahap 1.5. Satu berkas supaya pemeriksaan sesi dan pola
   redirect/galat seragam. Unggah berkas TIDAK lewat sini (batas body server action 1 MB);
   unggah ditangani app/api/dasbor/undangan/[id]/unggah/route.ts. */

async function siap() {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  return s;
}

/* redirect() melempar. Ditulis sebagai deklarasi fungsi dengan anotasi `never` supaya
   TypeScript ikut menyempitkan tipe setelah pemeriksaan (arrow di dalam `const` tidak). */
function balik(id: number, tab: string, q: string): never {
  redirect(`/dasbor/undangan/${id}?tab=${tab}&${q}`);
}

const ok = (pesan: string) => `ok=${encodeURIComponent(pesan)}`;
const err = (pesan: string) => `err=${encodeURIComponent(pesan)}`;

export async function simpanMempelai(id: number, f: FormData) {
  const s = await siap();
  const a = await ambilAcara(s.db, id);
  if (!a) balik(id, 'mempelai', err('Undangan tidak ditemukan'));

  const galeriLama = (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string');
  const keteranganLama = (a.draft.galeri_keterangan ?? []).filter((x): x is string => typeof x === 'string');
  const r = rakitIsi(f, galeriLama, null, { lama: {}, baru: {} }, keteranganLama);
  if (!r.ok) balik(id, 'mempelai', err(r.alasan));

  /* Tab ini hanya memiliki kolom teks. Amplop, galeri, dan foto punya tab/form
     sendiri; tanpa penyaringan, kolom yang tidak ikut terkirim akan terhapus. */
  const simpan = await simpanIsi(s.db, id, batasiIsi(r, KUNCI_TEKS));
  if (!simpan.ok) balik(id, 'mempelai', err(simpan.alasan || 'Gagal menyimpan'));
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'mempelai', ok('Isi undangan tersimpan'));
}

export async function simpanAcaraSesi(id: number, f: FormData) {
  const s = await siap();
  const aksi = String(f.get('aksi') || '');

  if (aksi === 'tambah') {
    const h = await tambahSesi(s.db, id, {
      nama: String(f.get('nama') || ''),
      mulai: String(f.get('mulai') || ''),
      lokasi: String(f.get('lokasi') || ''),
    });
    revalidatePath(`/dasbor/undangan/${id}`);
    balik(id, 'acara', h.ok ? ok('Sesi ditambahkan') : err(h.alasan));
  }

  if (aksi === 'ubah') {
    const h = await ubahSesi(s.db, id, {
      id: String(f.get('sesiId') || ''),
      nama: String(f.get('nama') || ''),
      mulai: String(f.get('mulai') || ''),
      lokasi: String(f.get('lokasi') || ''),
    });
    revalidatePath(`/dasbor/undangan/${id}`);
    balik(id, 'acara', h.ok ? ok('Sesi diperbarui') : err(h.alasan));
  }

  if (aksi === 'hapus') {
    const h = await hapusSesi(s.db, id, String(f.get('sesiId') || ''));
    revalidatePath(`/dasbor/undangan/${id}`);
    balik(id, 'acara', h.ok ? ok('Sesi dihapus') : err(h.alasan));
  }

  balik(id, 'acara', err('Aksi sesi tidak dikenal'));
}

export async function simpanDetailAcara(id: number, f: FormData) {
  const s = await siap();
  const nama1 = String(f.get('nama1') || '');
  const nama2 = String(f.get('nama2') || '');
  const batasMentah = String(f.get('batas_rsvp') || '');
  const h = await simpanDraft(s.db, id, {
    nama1,
    nama2,
    batasRsvp: batasMentah ? waktuWibKeIso(batasMentah) : null,
  });
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'acara', h.ok ? ok('Detail acara tersimpan') : err(h.alasan));
}

export async function simpanSlug(id: number, f: FormData) {
  const s = await siap();
  const h = await ubahSlug(s.db, id, String(f.get('slug') || ''));
  revalidatePath(`/dasbor/undangan/${id}`);
  revalidatePath('/dasbor/undangan');
  if (!h.ok) balik(id, 'acara', err(h.alasan));
  balik(id, 'acara', ok(
    h.dialihkan && h.lama
      ? `Alamat publik diganti ke /${h.slug}. Tautan lama /${h.lama} tetap jalan.`
      : `Alamat publik disimpan: /${h.slug}`,
  ));
}

export async function simpanRekening(id: number, f: FormData) {
  const s = await siap();
  const a = await ambilAcara(s.db, id);
  if (!a) balik(id, 'amplop', err('Undangan tidak ditemukan'));

  const r = rakitIsi(f, (a.draft.galeri ?? []).filter((x): x is string => typeof x === 'string'), null, { lama: {}, baru: {} });
  if (!r.ok) balik(id, 'amplop', err(r.alasan));
  /* Hanya kunci amplop yang diambil, supaya tab ini tidak menimpa isi tab lain
     (form amplop tidak membawa kolom teks lain). */
  const kunci = ['rekening', 'kado_alamat'];
  const set: Record<string, unknown> = {};
  for (const k of kunci) if (k in r.set) set[k] = r.set[k];
  const hapus = r.hapus.filter((k) => kunci.includes(k));
  const simpan = await simpanIsi(s.db, id, { set, hapus });
  if (!simpan.ok) balik(id, 'amplop', err(simpan.alasan || 'Gagal menyimpan'));
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'amplop', ok('Amplop digital tersimpan'));
}

export async function simpanMusikAksi(id: number, f: FormData) {
  const s = await siap();
  const aksi = String(f.get('aksi') || '');
  if (aksi === 'hapus') {
    const h = await hapusMusik(s.db, id);
    revalidatePath(`/dasbor/undangan/${id}`);
    balik(id, 'musik', h.ok ? ok('Musik dihapus') : err(h.alasan));
  }
  /* Unggah musik lewat route handler; di sini hanya label untuk musik yang sudah ada. */
  const path = String(f.get('musik_path') || '');
  const label = String(f.get('musik_label') || '');
  if (!path) balik(id, 'musik', err('Unggah berkas musik lewat tombol unggah'));
  const h = await simpanMusik(s.db, id, { path, label });
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'musik', h.ok ? ok('Label musik tersimpan') : err(h.alasan));
}

export async function setMeja(id: number, f: FormData) {
  const s = await siap();
  const h = await ubahMejaTamu(s.db, id, String(f.get('tamuId') || ''), String(f.get('nomorMeja') || ''));
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'tamu', h.ok ? ok('Nomor meja diperbarui') : err(h.alasan));
}

export async function ubahUcapan(id: number, f: FormData) {
  const s = await siap();
  const ucapanId = String(f.get('ucapanId') || '');
  const aksi = String(f.get('aksi') || '');
  let berhasil = false;
  if (aksi === 'hapus') berhasil = await hapusUcapan(s.db, id, ucapanId);
  else berhasil = await sembunyikanUcapan(s.db, id, ucapanId, aksi === 'sembunyikan');
  revalidatePath(`/dasbor/undangan/${id}`);
  balik(id, 'ucapan', berhasil ? ok('Ucapan diperbarui') : err('Ucapan tidak ditemukan'));
}

/* Terbitkan undangan. Semua syarat (lunas, disetujui, slug, sesi) ditegakkan di
   lib/acara.terbitkan; di sini hanya meneruskan hasilnya ke halaman. */
export async function terbitkanUndangan(id: number) {
  const s = await siap();
  /* Admin yang menekan tombol = menyetujui atas nama klien bila pratinjau belum disetujui. */
  const h = await terbitkanDanSapuMusik(s.db, id, undefined, { olehAdmin: true });
  revalidatePath(`/dasbor/undangan/${id}`);
  revalidatePath('/dasbor/undangan');
  balik(id, 'mempelai', h.ok ? ok('Undangan diterbitkan') : err(h.alasan));
}
