# Penyimpanan berkas (Supabase Storage)

Diperbarui: 2 Des 2026 · Berlaku untuk foto acara dan foto yang diunggah lewat undangan.

Bucket `acara` adalah satu-satunya tempat berkas pengguna. Bucket bersifat privat; tidak ada URL publik. Aplikasi hanya mengaksesnya dari server memakai service role, lalu memberi tautan bertanda tangan berumur pendek kepada browser.

## Aturan dasar

| Hal | Aturan |
| --- | --- |
| Nama bucket | `acara` |
| Akses | Privat; tanpa policy untuk `anon` atau `authenticated` |
| Path | `<project_id>/<guest_id>/<uuid>.<ext>` |
| Format | Hanya `image/jpeg`, `image/png`, `image/webp` |
| Ukuran | Maksimal 5 MB per berkas (5.242.880 byte) |
| Tampilan | Signed URL 10 menit, dibuat ulang setiap kali halaman dibuka |
| Hapus | Mengikuti acara; objek dihapus sebelum baris acara dihapus |
| Nama berkas | UUID v4 dari server; nama asli dari pengguna tidak dipakai |

Bucket ini tidak menyimpan bukti transfer. Bukti transfer adalah berkas Telegram (`orders.bukti_file_id`), bukan objek Storage.

## Musik latar

| Hal | Aturan |
| --- | --- |
| Path | `<project_id>/0/<uuid>.<mp3\|m4a\|ogg>` (tingkat guest = `0`, milik acara) |
| Ukuran | Maksimal 4 MB: fungsi serverless Vercel menolak body di atas 4,5 MB, jadi berkas lebih besar tidak pernah sampai |
| Validasi | Jenis dari isi berkas (OggS, `ftyp`, ID3/frame MP3), bukan dari MIME atau nama berkas |
| Unggah | Hanya pemilik, lewat dashboard (`/api/musik`); disimpan ke `draft_config.musik_path`, berlaku untuk tamu setelah terbit |
| Penayangan | `/u/<token>/musik` (tamu) dan `/api/musik` (pratinjau pemilik) mengalirkan berkas dengan dukungan Range; tautan Supabase tidak pernah sampai ke browser |
| Hapus | Objek lama dihapus saat diganti/dilepas **hanya bila tidak dipakai versi terbit**; saat terbit, lagu terbit sebelumnya disapu bila sudah tidak dipakai |

## Foto undangan

Foto galeri (maks 6), sampul, dan satu foto per mempelai memakai pola path yang sama (`<project_id>/0/<uuid>.<jpg\|png\|webp>`), maksimal 3,5 MB, jenis dicek dari isi berkas. Dashboard mengecilkan foto di browser dulu (sampul 1200 px, mempelai 800 px, galeri 1600 px). Dialirkan lewat `/u/<token>/foto/<indeks\|sampul\|m1\|m2>` (tamu) dan `/api/foto?n=…` (pratinjau draft). Penyapuan objek yatim berlaku seperti musik. Potongan tanpa latar mempelai (`p1`, `p2`) memakai aturan yang sama dan ikut dibuang saat foto mempelainya diganti.

## Struktur path

```
acara/
  12/
    0/
      6f1c2a9e-4b7d-4c1e-9a02-3f5d8c7b1a44.webp
    87/
      a3d9e0b2-1c4f-4a6b-8e7d-2b9c0f1a6d33.jpg
```

- `project_id` dan `guest_id` adalah ID numerik dari basis data, bukan nama orang.
- `guest_id = 0` dipakai untuk foto milik acara (foto pasangan atau lokasi) yang tidak terikat tamu.
- Satu objek hanya boleh berada tepat tiga tingkat di bawah bucket. Jangan membuat folder tambahan seperti `thumb/` atau `original/`.
- Simpan **path relatif** di `projects.draft_config.foto`, bukan signed URL. URL akan kedaluwarsa dan tidak boleh menjadi sumber kebenaran.
- Objek lama yang masih memakai path dua tingkat (`<project_id>/<uuid>.<ext>`) tetap boleh dibaca; unggahan baru wajib tiga tingkat. Sapu yatim memperlakukan objek dua tingkat sebagai milik acara.

## Validasi sebelum unggah

Lakukan berurutan di route handler server; jangan percaya `Content-Type` dari browser.

1. Periksa sesi dan peran. Hanya pemilik atau petugas yang boleh mengunggah; tamu hanya boleh mengunggah foto miliknya bila fitur itu diaktifkan.
2. Pastikan `project_id` berasal dari sesi, bukan dari input form.
3. Bila ada `guest_id`, pastikan tamu tersebut milik proyek itu dan belum di-soft delete.
4. Tolak `file.size > 5 * 1024 * 1024` sebelum membaca seluruh isi berkas.
5. Baca 12 byte pertama dan cocokkan tanda berkas: JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`. Tolak bila tanda tidak cocok, meskipun MIME mengatakan `image/jpeg`.
6. Tentukan ekstensi dari hasil deteksi: `jpg`, `png`, atau `webp`. Jangan memakai ekstensi dari nama berkas pengguna.
7. Buat nama `crypto.randomUUID()`, susun path, lalu unggah dengan `upsert: false`.
8. Simpan path ke basis data. Bila penyimpanan basis data gagal, panggil `remove([path])` agar tidak ada objek yatim.

Contoh unggah:
```ts
const path = `${projectId}/${guestId}/${crypto.randomUUID()}.${ext}`;
const { error } = await supabaseAdmin().storage.from('acara').upload(path, buffer, {
  contentType: mime,
  upsert: false,
  cacheControl: '3600',
});
if (error) throw new Error(`unggah gagal: ${error.message}`);
```
## Signed URL untuk tampilan

```ts
const { data, error } = await supabaseAdmin()
  .storage.from('acara')
  .createSignedUrl(path, 600);
if (error || !data) return null;
return data.signedUrl;
```

- Umur 600 detik (10 menit). Jangan menaikkan tanpa alasan; tautan yang bocor hanya berlaku singkat.
- Buat saat halaman dirender, jangan simpan di basis data, cache, atau log.
- Bila objek tidak ada, kembalikan gambar kosong dan pesan umum; jangan membedakan "tidak ada" dan "tidak berhak" kepada tamu.
- Jangan memakai `getPublicUrl()` untuk bucket ini.

## Langkah setup

1. Buka dashboard Supabase → Storage → **New bucket**. Nama `acara`, **Public bucket mati**.
2. Batasi bucket pada ukuran dan tipe berkas. Cara paling pasti lewat SQL Editor:
```sql
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('acara', 'acara', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
```
3. Jangan membuat policy `select`, `insert`, `update`, atau `delete` untuk role `anon` dan `authenticated` pada bucket `acara`. Service role melewati RLS, jadi server tetap bisa membaca dan menulis. Tidak adanya policy berarti akses langsung dari klien ditolak.
4. Periksa bucket: `select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'acara';` — `public` harus `false`.
5. Atur `NEXT_PUBLIC_SUPABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` di environment server (Vercel → Settings → Environment Variables). Kunci service role **tidak boleh** memakai awalan `NEXT_PUBLIC_` dan tidak boleh dikirim ke browser.
6. Pastikan kode server mengimpor `supabaseAdmin()` dari `lib/supabase-admin.ts`; modul itu sudah memakai `server-only`. Jangan membuat klien Supabase baru di komponen klien.
7. Uji: buka URL publik objek (`https://<ref>.supabase.co/storage/v1/object/public/acara/...`) — harus 400/403. Lalu unggah satu JPEG 1 MB lewat sesi pemilik — harus 200 dan signed URL bisa dibuka.
8. Bila kunci pernah terekspos di log atau repo, putar kunci di dashboard Supabase, perbarui environment, lalu deploy ulang.

## Hapus ikut acara

- **Soft delete tamu** (`guests.dihapus_pada` diisi): objek tidak dihapus saat itu juga. Undangan dan dashboard berhenti menampilkannya, tetapi berkas tetap privat. Objek dibersihkan oleh sapu yatim setelah purge tamu, yaitu 30 hari kemudian.
- **Hapus permanen tamu** (cron retensi): cron menghapus baris `guests`; sapu yatim setelahnya menghapus semua objek berawalan `<project_id>/<guest_id>/`. Bila sapu gagal, jalankan ulang; path tetap ada sampai berhasil dihapus.
- **Hapus permanen acara**: untuk permintaan manual, hapus seluruh awalan `<project_id>/` sebelum `delete from projects`. Untuk purge otomatis, cron menghapus baris lebih dulu dan sapu yatim membersihkan sisanya. Bila ada objek yang gagal dihapus, ulangi sampai bersih; jangan biarkan berkas tanpa pemilik.
- **Ganti foto**: unggah objek baru dengan UUID baru, simpan path baru, lalu hapus path lama. Jangan menimpa dengan `upsert: true` karena cache CDN bisa menyajikan versi lama.
- **Sapu yatim bulanan**: setelah cron retensi, daftar folder tingkat pertama di bucket; untuk setiap `project_id` yang tidak ada di `projects`, hapus seluruh isinya. Lakukan juga untuk `guest_id` yang tidak ada di `guests`. Jalankan lewat Storage API, bukan `delete from storage.objects`, agar berkas fisik ikut terhapus.

`remove()` menerima maksimal 1.000 path per panggilan. Untuk acara besar, kumpulkan path per 500–1.000 lalu panggil berulang; periksa `error` setiap kali dan catat jumlah yang terhapus.

## Operasi dan pemecahan masalah

| Gejala | Sebab umum | Tindakan |
| --- | --- | --- |
| `400 InvalidMimeType` | Tipe tidak ada di `allowed_mime_types` | Ubah ke JPG/PNG/WebP; jangan longgarkan daftar |
| `413 Payload too large` | Berkas > 5 MB | Kecilkan; batas bucket dan validasi server harus sama |
| `403 new row violates row-level security` | Memakai anon key, bukan service role | Perbaiki environment server; jangan tambah policy longgar |
| Signed URL langsung kedaluwarsa | Umur terlalu pendek atau jam server meleset | Pakai 600 detik; pastikan waktu server benar |
| Unggah sukses tetapi tampilan kosong | Path salah atau `contentType` tidak cocok | Periksa path tiga tingkat dan tipe yang tersimpan |
| Objek menumpuk setelah acara dihapus | Penghapusan Storage dilewati | Jalankan sapu yatim; perbaiki urutan hapus |

Pantau ukuran bucket di dashboard Supabase. Perkiraan kasar: 200 tamu × satu foto 4 MB = 800 MB, sudah mendekati kuota gratis 1 GB. Bila acara ramai, kurangi jumlah foto per tamu atau naikkan paket sebelum musim acara.
