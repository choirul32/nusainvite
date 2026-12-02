# Kebijakan Privasi Nusainvite

Terakhir diperbarui: 2 Desember 2026

Nusainvite adalah layanan undangan pernikahan digital. Kami hanya mengumpulkan data yang diperlukan untuk menjalankan undangan.

## Data yang kami proses
- **Pemilik acara**: ID Telegram, nama tampilan, nama pasangan, detail acara (tanggal, lokasi), dan alamat email bila diberikan.
- **Tamu**: nama, kategori, kuota orang, status RSVP, jumlah orang yang hadir, waktu check-in, dan waktu undangan dibuka.
- **Teknis**: log akses terbatas (waktu, kode status) untuk keamanan dan pemecahan masalah.

Kami **tidak** meminta nomor telepon, NIK, alamat rumah, atau data pembayaran sensitif. Bukti transfer yang dikirim lewat bot disimpan sebagai berkas Telegram, bukan nomor kartu.

## Dasar dan tujuan
Data dipakai untuk menampilkan undangan, mencatat RSVP, menjalankan check-in QR di hari acara, dan memberi rekap kepada pemilik acara.

## Penyimpanan dan pihak ketiga
- Basis data: Supabase (Postgres) di region Asia.
- Bot dan penyimpanan berkas: Telegram Bot API.
- Hosting aplikasi: Vercel.

Kami tidak menjual data dan tidak memakai data tamu untuk iklan.

## Masa simpan
Data acara disimpan selama akun aktif. Setelah acara selesai lebih dari 12 bulan, pemilik dapat meminta penghapusan. Data tamu dihapus permanen paling lambat 30 hari setelah permintaan.

## Hak kamu
Pemilik acara dapat menghapus tamu kapan saja dari dashboard. Tamu dapat meminta penghapusan datanya lewat pemilik acara atau ke alamat kontak di bawah.

## Keamanan
Token undangan 32 byte acak, akses basis data dibatasi per acara (Row Level Security), dan tautan undangan tidak diindeks mesin pencari.

## Kontak
Untuk pertanyaan privasi: hubungi admin lewat bot Telegram Nusainvite.
