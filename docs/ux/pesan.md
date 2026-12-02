# Katalog pesan dan UX writing

Diperbarui: 2 Des 2026 · Berlaku untuk bot Telegram, Mini App, dan halaman tamu.

Dokumen ini adalah kontrak teks yang dilihat pengguna. Kolom `alasan` pada API tetap dipakai untuk log dan debugging, tetapi layar tidak boleh menampilkan `alasan` mentah. Bila teks di kode berbeda dengan tabel ini, ubah teks di kode agar mengikuti tabel.

## Sapaan dan istilah

| Konteks | Sapaan | Contoh |
| --- | --- | --- |
| Pengelola (pemilik, petugas) | **kamu** | "Kamu belum memilih sesi." |
| Tamu | **Anda** | "Undangan Anda sudah siap." |
| Pesan sistem yang tidak ditujukan ke orang | tanpa sapaan | "Kode tidak berlaku." |

Istilah tetap: **acara** (satu pernikahan), **sesi** (rangkaian waktu di acara), **tamu**, **kuota** (jumlah orang yang diundang), **check-in**, **terbitkan**. Jangan berganti-ganti dengan "event", "reservasi", atau "publish".

## Pesan error validasi

| Fitur | Pemicu | Teks yang tampil | Aksi berikutnya |
| --- | --- | --- | --- |
| Impor CSV | Berkas tidak punya baris data | "Berkas ini belum berisi tamu; isi kolom nama dan kuota, lalu impor lagi." | Perbaiki berkas, impor ulang |
| Impor CSV | Nama kosong di baris tertentu | "Baris 12 belum punya nama; lengkapi kolom nama, lalu impor ulang." | Isi nama di baris 12 |
| Impor CSV | Nama lebih dari 120 karakter | "Baris 12: nama terlalu panjang (maksimal 120 karakter)." | Singkatkan nama |
| Impor CSV | Kuota bukan angka 1–20 | "Baris 12: kuota harus 1–20; tulis angka, misalnya 2." | Perbaiki kolom kuota |
| Impor CSV | Lebih dari 1.000 baris | "Impor dibatasi 1.000 baris; pecah berkas menjadi beberapa bagian." | Pecah berkas |
| Impor CSV | Sebagian baris gagal | "18 tamu masuk, 2 baris gagal; baris 12: nama kosong, baris 30: kuota harus 1–20." | Perbaiki dua baris itu |
| RSVP | Jumlah hadir melebihi kuota | "Kuota undangan Anda 2 orang, jadi kurangi jumlah hadir menjadi 2 atau hubungi pemilik acara." | Turunkan jumlah, simpan lagi |
| RSVP | Batas ubah RSVP sudah lewat | "Batas RSVP sudah lewat pada 20 Feb 2027; hubungi pemilik acara bila masih ingin mengubah jawaban." | Hubungi pemilik |
| Check-in | Tamu sudah pernah check-in | "Sari sudah check-in pukul 18.42 di Resepsi; tidak perlu scan lagi." | Lihat daftar check-in |
| Check-in | QR tidak dikenali | "QR ini tidak dikenali; cari nama tamu secara manual atau minta petugas memeriksa." | Cari nama manual |
| Kode masuk | Kode salah, sudah dipakai, atau kedaluwarsa | "Kode tidak berlaku; minta kode baru dari bot lewat /masuk, lalu coba lagi dalam 15 menit." | Minta kode baru |
| Kode masuk | Terlalu banyak percobaan | "Terlalu banyak percobaan; tunggu 60 detik lalu coba lagi." | Tunggu, ulangi |
| Unggah foto | Berkas lebih dari 5 MB | "Foto ini 7,2 MB, melebihi batas 5 MB; kecilkan dulu, lalu unggah lagi." | Kecilkan foto |
| Impor CSV | Berkas lebih dari 512 KB | "Berkas ini 780 KB, melebihi batas 512 KB; pecah atau kecilkan, lalu impor lagi." | Kecilkan berkas |
| Unggah foto | Format bukan JPG, PNG, atau WebP | "Hanya foto JPG, PNG, atau WebP yang bisa diunggah; ubah formatnya dulu." | Ubah format |
| Tidak berhak | Tamu membuka halaman pengelola | "Halaman ini hanya untuk pemilik acara; masuk dengan akun pemilik atau minta akses dari pemilik." | Masuk dengan akun benar |
| Tidak berhak | Sesi pengelola sudah dicabut | "Akses kamu ke acara ini sudah dicabut; hubungi pemilik acara bila ini keliru." | Hubungi pemilik |
| Tidak berhak | Petugas mencoba menerbitkan | "Hanya pemilik yang bisa menerbitkan; minta pemilik menekan Terbitkan." | Minta pemilik |
| Layanan | Basis data belum siap | "Layanan sedang sibuk; coba lagi dalam 1 menit." | Tunggu, muat ulang |

Catatan keamanan: pesan kode masuk, QR, dan izin tidak boleh menyebut apakah suatu data ada. Jangan menampilkan nama tamu lain, token, atau alasan teknis. Untuk kode, satu pesan generik menutup salah, terpakai, dan kedaluwarsa.

## Contoh pesan sukses

| Fitur | Teks | Kapan |
| --- | --- | --- |
| Impor CSV | "18 tamu masuk; semua baris terbaca." | Semua baris sah |
| Impor CSV parsial | "18 tamu masuk, 2 baris dilewati; perbaiki baris 12 dan 30, lalu impor ulang." | Sebagian gagal |
| RSVP tamu | "Terima kasih, Anda tercatat hadir 2 orang di Resepsi." | RSVP tersimpan |
| RSVP tidak hadir | "Terima kasih, kami catat Anda tidak hadir; jawaban bisa diubah sampai 20 Feb 2027." | Status tidak hadir |
| Check-in | "Sari berhasil check-in di Resepsi pukul 18.42." | Scan pertama |
| Kode masuk | "Kamu masuk sebagai pemilik; sesi berlaku 30 hari." | Kode ditukar |
| Terbitkan | "Perubahan diterbitkan; tamu sekarang melihat versi terbaru." | Terbit sukses |
| Hapus tamu | "Tamu dihapus dari daftar; tautan undangannya tidak berlaku lagi." | Soft delete |
| Unggah foto | "Foto tersimpan; tamu melihatnya setelah acara diterbitkan." | Unggah sukses |

Pesan sukses menyebut akibat yang penting bagi pengguna, bukan sekadar "Berhasil". Kalau tindakan tidak bisa dibatalkan, katakan apa yang tidak bisa dipulihkan.

## Delapan aturan penulisan

1. **Satu pesan, satu kalimat.** Bila perlu konteks tambahan, taruh di baris bantuan, bukan di kalimat error.
2. **Sebut aksi berikutnya.** Setiap error diakhiri dengan langkah yang bisa dilakukan sekarang.
3. **Jangan menyalahkan pengguna.** Tulis "Kode tidak berlaku", bukan "Kamu memasukkan kode yang salah".
4. **Pakai angka konkret.** Sebut baris, ukuran, kuota, waktu, dan batas; hindari "terlalu besar" tanpa angka.
5. **Sebut objek yang bermasalah.** "Baris 12", "foto 7,2 MB", atau "Sari" lebih menolong daripada "data tidak valid".
6. **Tenang dan aktif.** Hindari "error", "gagal sistem", "invalid", huruf kapital semua, tanda seru, dan emoji.
7. **Konsisten dengan istilah baku.** Acara, sesi, tamu, kuota, check-in, terbitkan; jangan memakai sinonim berbeda di layar berbeda.
8. **Jangan bocorkan data.** Pesan izin, kode, dan QR bersifat umum; jangan mengonfirmasi keberadaan tamu atau acara kepada pihak yang tidak berhak.

## Cara memakai katalog ini

Saat menulis atau mengubah teks, cari baris fitur di tabel, salin teks apa adanya, lalu sesuaikan hanya angka dan nama. Setelah perubahan, jalankan `npm test` dan periksa layar dengan satu kasus gagal serta satu kasus sukses. Teks baru yang belum ada di tabel harus ditambahkan ke tabel pada perubahan yang sama, supaya katalog tetap menjadi satu sumber.
