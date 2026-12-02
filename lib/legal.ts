/* Teks legal dipakai halaman /privasi dan /syarat. Salinan manusia ada di docs/legal/.
   Kalau isi diubah, ubah keduanya (md + konstanta ini). */

export const PRIVASI = `# Kebijakan Privasi Nusainvite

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
`;

export const SYARAT = `# Syarat dan Ketentuan Nusainvite

Terakhir diperbarui: 2 Desember 2026

## Layanan
Nusainvite menyediakan undangan pernikahan digital yang dapat diakses lewat tautan pribadi per tamu, dengan RSVP dan check-in QR.

## Pesanan dan pembayaran
- Harga perkenalan **Rp49.000 per acara**, dibayar sekali di muka.
- Pembayaran dilakukan manual (QRIS/transfer) dan diverifikasi admin.
- Undangan baru aktif setelah pembayaran diverifikasi.
- Pesanan yang belum dibayar dalam 7 hari dapat dibatalkan.

## Pengembalian dana
Karena undangan bersifat digital dan langsung dapat dipakai, dana tidak dikembalikan setelah undangan diterbitkan. Kalau terjadi gangguan teknis dari pihak kami yang membuat undangan tidak dapat dipakai selama hari acara, dana dikembalikan penuh.

## Kewajiban pemilik acara
- Bertanggung jawab atas isi undangan dan kebenaran daftar tamu.
- Tidak memakai layanan untuk konten yang melanggar hukum atau menyinggung pihak lain.
- Menjaga tautan dashboard; akses diberikan lewat akun Telegram.

## Batasan
Kami berupaya menjaga layanan tetap tersedia, tetapi tidak menjamin bebas gangguan sepenuhnya. Pemilik acara disarankan menyimpan daftar tamu (ekspor CSV) sebagai cadangan.

## Perubahan
Ketentuan dapat berubah; perubahan penting diberitahukan lewat bot sebelum berlaku.

## Kontak
Pertanyaan: hubungi admin lewat bot Telegram Nusainvite.
`;
