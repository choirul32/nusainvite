# Panduan pemilik acara

Diperbarui: 2 Des 2026 · Untuk pengelola acara (bukan tamu).

## Mulai dalam 5 menit

1. Buka bot: `https://t.me/NusaInviteBot`, tekan **Start**.
2. Kirim `/buat` → isi nama mempelai, tanggal, dan lokasi.
3. Kirim `/tamu` → tambahkan tamu satu per satu, atau
   `/impor` lalu kirim berkas CSV (`nama,kuota` per baris, maks 1000 baris).
4. Kirim `/terbit` → tautan undangan aktif dan boarding pass ber-QR dibuat.
5. Bagikan tautan per tamu (lihat `/tamu` → tombol **Tautan**).

## Perintah bot

Kirim `/start` atau `/menu` untuk memunculkan **menu inline bertingkat** di dalam chat (Acara, Tamu, Tampilan, Akun → submenu → perintah; ada tombol « Menu utama) (Buat acara, Tamu, Rekap, Terbit, Tema, Notifikasi, Masuk, Petugas, Template, Bantuan).

| Perintah | Kegunaan |
| --- | --- |
| `/buat` | Membuat acara baru |
| `/tamu [cari]` | Daftar tamu, tautan pribadi, kuota |
| `/impor` | Impor tamu dari CSV |
| `/sesi` | Daftar sesi (akad, resepsi) |
| `/template` | Pilih tampilan undangan |
| `/pesan` | Ubah teks sambutan |
| `/rekap` | Ringkasan RSVP dan check-in sekarang |
| `/terbit` | Terbitkan undangan (bisa diulang untuk pembaruan) |
| `/lunas` | Tandai tagihan Rp49.000 sudah dibayar |
| `/notif` | Atur notifikasi: `/notif rekap off`, `/notif rsvp off` |
| `/tema` | Ganti tampilan undangan: `/tema biru` atau `/tema boarding` |
| `/masuk` | Kode sekali pakai untuk membuka dashboard |
| `/petugas <id> [nama]` | Tambah petugas; `/petugas hapus <id>` cabut akses |
| `/bantuan` | Daftar perintah ini |

## Dashboard (Mini App)

Buka `/masuk`, tempel kode 8 karakter dari `/masuk`. Empat tab:

- **Ringkasan** — angka RSVP, aktivitas 7 hari, pengingat tamu yang belum jawab.
- **Tamu** — cari, tambah, impor CSV, hapus data tamu (permanen).
- **Check-in** — pindai QR dengan kamera atau cari nama; hasil muncul langsung.
- **Acara** — nama, tanggal, batas RSVP, sesi, petugas, unggah foto.

## Hal yang sering ditanyakan

**Tamu bilang tautannya kosong.** Pastikan `/terbit` sudah dijalankan dan
tagihan sudah `/lunas` bila acara berbayar.

**Kuota tamu salah.** Tombol **Ubah** di tab Tamu. Kuota tidak bisa lebih kecil
dari jumlah RSVP yang sudah masuk.

**Petugas tidak bisa masuk.** Minta dia kirim `/masuk` sendiri — kode tidak bisa
dipakai orang lain. Pemilik bisa mencabut lewat `/petugas hapus <id>`.

**Mau hapus data tamu.** Tab Tamu → **Hapus data**. RSVP dan check-in ikut
terhapus; catatan audit tetap ada tanpa data pribadi (sesuai UU PDP).

**Lupa kode.** Kirim `/masuk` lagi; kode lama otomatis mati.
