'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ambilAcara, simpanDraft, tambahSesi, ubahSesi, hapusSesi, simpanMusik, hapusMusik, gantiTemplate } from '@/lib/acara';
import { aturArsip } from '@/lib/arsip';
import { terbitkanDanSapuMusik } from '@/lib/terbit';
import { tandaiLunasUndangan, ambilUndanganAdmin } from '@/lib/undangan-admin';
import { rakitIsi, simpanIsi, batasiIsi, KUNCI_TEKS } from '@/lib/isi';
import { sembunyikanUcapan, hapusUcapan } from '@/lib/ucapan';
import {
  tambahTamu, ubahTamu, hapusTamu, pulihkanTamu, hapusSemuaTamu, hapusBanyakTamu, pulihkanBanyakTamu, tempelTamu, tandaiWa,
} from '@/lib/tamu';
import { cekTemplate } from '@/lib/pesan-wa';
import { ubahSlug } from '@/lib/slug';
import { pathMusikSah } from '@/lib/unggah';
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
  return gagal('Aksi sesi tidak dikenal');
}

/* Dipanggil browser setelah toast "Urungkan" lewat (hapus sesi permanen, ikut RSVP-nya). */
export async function hapusSesiAksi(id: number, sesiId: string): Promise<Hasil> {
  const s = await siap();
  const h = await hapusSesi(s.db, id, sesiId);
  return h.ok ? berhasil(id, 'Sesi dihapus') : gagal(h.alasan);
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

/* Hapus musik hanya melepasnya dari draf; berkasnya tetap di storage supaya Urungkan
   (pulihkanMusikAksi) bisa memasangnya lagi. */
export async function hapusMusikAksi(id: number): Promise<Hasil> {
  const s = await siap();
  const h = await hapusMusik(s.db, id);
  return h.ok ? berhasil(id, 'Musik dihapus') : gagal(h.alasan);
}

export async function pulihkanMusikAksi(id: number, path: string, labelMusik: string): Promise<Hasil> {
  const s = await siap();
  if (!pathMusikSah(path) || !path.startsWith(`${id}/`)) return gagal('Musik tidak bisa dikembalikan');
  const h = await simpanMusik(s.db, id, { path, label: labelMusik });
  return h.ok ? berhasil(id, 'Musik dikembalikan') : gagal(h.alasan);
}

export async function simpanMusikAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  /* Unggah musik lewat route handler; di sini hanya label untuk musik yang sudah ada. */
  const path = String(f.get('musik_path') || '');
  if (!path) return gagal('Unggah berkas musik lewat tombol unggah');
  const h = await simpanMusik(s.db, id, { path, label: String(f.get('musik_label') || '') });
  return h.ok ? berhasil(id, 'Label musik tersimpan') : gagal(h.alasan);
}

/* ---------- Tamu (T3) ---------- */

const dataTamu = (f: FormData) => ({
  nama: String(f.get('nama') || ''),
  kuota: Number(f.get('kuota') || 1),
  hp: String(f.get('hp') || ''),
  nomorMeja: String(f.get('nomorMeja') || ''),
  kategori: String(f.get('kategori') || ''),
});

export async function tambahTamuAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const h = await tambahTamu(s.db, id, dataTamu(f));
  return h.ok ? berhasil(id, `${h.tamu.nama} ditambahkan`) : gagal(h.alasan);
}

export async function ubahTamuAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const h = await ubahTamu(s.db, id, String(f.get('tamuId') || ''), dataTamu(f));
  return h.ok ? berhasil(id, 'Data tamu tersimpan') : gagal(h.alasan);
}

/* Hapus satu tamu = hapus lunak; toast di browser menawarkan Urungkan (pulihkanTamuAksi). */
export async function hapusTamuAksi(id: number, tamuId: string): Promise<Hasil> {
  const s = await siap();
  const nama = await hapusTamu(s.db, id, tamuId);
  return nama ? berhasil(id, `${nama} dihapus`) : gagal('Tamu tidak ditemukan');
}

export async function pulihkanTamuAksi(id: number, tamuId: string): Promise<Hasil> {
  const s = await siap();
  return (await pulihkanTamu(s.db, id, tamuId)) ? berhasil(id, 'Tamu dikembalikan') : gagal('Tamu tidak bisa dikembalikan');
}

/* Hapus pilihan di tabel. Id yang benar-benar terhapus dikembalikan untuk Urungkan. */
export async function hapusBanyakTamuAksi(id: number, ids: string[]): Promise<Hasil & { ids: string[] }> {
  const s = await siap();
  const kena = await hapusBanyakTamu(s.db, id, Array.isArray(ids) ? ids.map(String) : []);
  return kena.length ? { ...berhasil(id, `${kena.length} tamu dihapus`), ids: kena } : { ...gagal('Tidak ada tamu yang dihapus'), ids: [] };
}

export async function pulihkanBanyakTamuAksi(id: number, ids: string[]): Promise<Hasil> {
  const s = await siap();
  const n = await pulihkanBanyakTamu(s.db, id, Array.isArray(ids) ? ids.map(String) : []);
  return n ? berhasil(id, `${n} tamu dikembalikan`) : gagal('Tamu tidak bisa dikembalikan');
}

export async function tempelTamuAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const h = await tempelTamu(s.db, id, String(f.get('daftar') || ''));
  if (h.masuk === 0) return gagal('Tidak ada tamu baru yang bisa disimpan');
  return berhasil(id, `${h.masuk} tamu ditambahkan${h.lewat ? `, ${h.lewat} baris dilewati` : ''}`);
}

/* Hapus semua tamu: browser meminta admin mengetik nama acara; server mencocokkan ulang. */
export async function hapusSemuaTamuAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const u = await ambilUndanganAdmin(s.db, id);
  if (!u) return gagal('Undangan tidak ditemukan');
  const harus = [u.nama1, u.nama2].filter(Boolean).join(' & ').trim().toLowerCase();
  if (!harus || String(f.get('konfirmasi') || '').trim().toLowerCase() !== harus) return gagal('Nama acara tidak cocok');
  const n = await hapusSemuaTamu(s.db, id);
  return berhasil(id, `${n} tamu dihapus`);
}

export async function tandaiWaAksi(id: number, tamuId: string, jenis: 'undang' | 'ingat'): Promise<void> {
  const s = await siap();
  await tandaiWa(s.db, id, tamuId, jenis === 'ingat' ? 'ingat' : 'undang');
  segarkan(id);
}

export async function simpanPesanWa(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const undang = cekTemplate(String(f.get('pesan_wa') || ''));
  if (!undang.ok) return gagal(undang.alasan);
  const ingat = cekTemplate(String(f.get('pesan_pengingat') || ''));
  if (!ingat.ok) return gagal(`Pengingat: ${ingat.alasan}`);
  await s.db.query(`update projects set pesan_wa = $2, pesan_pengingat = $3 where id = $1`, [id, undang.nilai, ingat.nilai]);
  return berhasil(id, 'Pesan WhatsApp tersimpan');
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

/* Ganti template (menu ⋯): hanya draft; berlaku untuk tamu setelah ACC + terbit ulang. */
export async function gantiTemplateAksi(id: number, f: FormData): Promise<Hasil> {
  const s = await siap();
  const h = await gantiTemplate(s.db, id, String(f.get('kode') || ''));
  if (!h.ok) return gagal(h.alasan);
  revalidatePath('/dasbor/undangan');
  return berhasil(id, 'Template diganti. Kirim pratinjau ke klien, lalu terbitkan ulang.');
}

export async function arsipkanAksi(id: number, arsip: boolean) {
  const s = await siap();
  const jadi = await aturArsip(s.db, id, arsip);
  segarkan(id);
  revalidatePath('/dasbor/undangan');
  revalidatePath('/dasbor');
  balik(id, null, jadi ? ok(arsip ? 'Undangan diarsipkan' : 'Undangan dikeluarkan dari arsip') : err('Undangan tidak ditemukan'));
}
