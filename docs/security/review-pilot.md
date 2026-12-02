# Review keamanan sebelum pilot

Diperbarui: 2 Des 2026 · Lingkup: kode dan konfigurasi repo, bukan pentest pihak ketiga.

## Ringkasan

Tidak ada temuan `critical`/`high` yang terbuka. Tiga hal wajib diselesaikan
sebelum pilot dengan pengguna nyata tercatat di bagian "Wajib sebelum pilot".

## Yang diperiksa

**Kepala HTTP** — diuji otomatis di `tests/keamanan.test.ts`:

- CSP `default-src 'self'`, tanpa `unsafe-eval`, `frame-ancestors 'none'`
- `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`
- HSTS `max-age=63072000; includeSubDomains`
- `/u/:path*` → `Cache-Control: private, no-store` (undangan tidak boleh di-cache bersama)

**Sesi dan hak akses**

- Cookie sesi ditandatangani HMAC (`SESSION_SECRET`), dibaca ulang setiap request
- `sesiSah()` dipanggil di setiap route dan halaman dashboard; cabut petugas
  langsung berlaku (diuji)
- Peran diperiksa per aksi: unggah, impor, hapus data, `/petugas`, `/notif` hanya pemilik
- Kode masuk sekali pakai, kedaluwarsa 10 menit, kode baru mematikan yang lama

**Input dan injeksi**

- Semua kueri memakai parameter posisi (`$1`, `$2`); tidak ada string SQL yang
  disusun dari input pengguna
- Batas laju per IP: auth/telegram 20/menit, rsvp 12/menit, checkin 60/menit,
  unggah 20/menit
- Unggahan: hanya `image/jpeg|png|webp`, maks 5 MB, nama berkas dibuat ulang di
  server, bucket privat + signed URL 10 menit

**Data pribadi (UU PDP)**

- Hapus data tamu menghapus RSVP dan check-in lewat cascade; audit tetap ada
  tanpa nama/token
- Log terstruktur tidak pernah memuat nama tamu, token, atau isi pesan
- `/status` hanya menampilkan angka agregat

**Rahasia**

- `.env.local` tidak masuk git; hanya nilai contoh di `.env.example`
- Log dan pesan kesalahan tidak mencetak token bot atau kunci Supabase

## Wajib sebelum pilot

1. Ganti `SESSION_SECRET` dan token bot yang pernah tampil di chat/log.
2. Buat bucket `acara` **privat** dan pasang policy RLS — tanpa itu unggah
   hanya mengembalikan error, tetapi jangan sampai bucket dibuat publik.
3. Pasang HTTPS + domain tetap (bukan tunnel sementara).

## Catatan

- Belum ada proteksi CSRF berbasis token; aksi POST mengandalkan pemeriksaan
  `Origin` dan cookie `SameSite`. Cukup untuk pilot, tetapi ulang sebelum
  menambah aksi destruktif baru.
- Belum ada pemindaian dependensi otomatis (`npm audit` manual). Jalankan
  `npm audit --omit=dev` sebelum rilis.
