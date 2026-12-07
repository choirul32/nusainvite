# API Nusainvite (v1, tanpa prefix versi di URL)

Semua respons JSON memakai bentuk `{ ok, ... }`; kegagalan memakai `{ ok:false, alasan }` atau `{ ok:false, error }`.
Autentikasi: cookie admin `nx_admin` (HMAC, 7 hari) untuk dashboard, token di URL untuk tamu/pratinjau/petugas, atau header rahasia untuk webhook.

| Metode | Path | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/api/health` | publik | `{ ok, db, waktu }` |
| POST | `/api/auth/masuk` | publik | Form email + kata sandi → cookie `nx_admin`; 303 ke `/dasbor`, 429 bila terlalu sering |
| POST | `/api/auth/keluar` | admin | Hapus cookie lalu 303 ke `/masuk` |
| POST | `/api/rsvp` | tamu | Form RSVP per sesi; 303 kembali ke tautan undangan tamu |
| POST | `/api/ucapan` | tamu | Form ucapan; 303 ke `#ucapan` |
| POST | `/api/pratinjau` | klien | `aksi=setuju|revisi` untuk draft; token pratinjau di body |
| POST | `/api/petugas/checkin` | petugas (link) | JSON/form `{token, sessionId, qrToken|guestId}`; idempoten, 401 link dicabut, 429 |
| GET | `/api/petugas/tamu` | petugas (link) | Cari nama tamu di acara pemilik link, maks 8 hasil |
| GET | `/api/gambar` | publik | Proksi gambar eksternal (batas ukuran) |
| POST | `/api/telegram` | Telegram | Webhook bot; header `x-telegram-bot-api-secret-token` |
| GET | `/api/cron/rekap` | rahasia | Rekap harian ke admin |

Aksi dashboard (tambah tamu, sesi, petugas, kirim pratinjau, unggah) memakai
Server Action / route di bawah `/dasbor/...`, bukan `/api`. Tidak ada API Mini App lagi.

Perubahan yang memutus kompatibilitas akan memakai `/api/v2/...`; saat ini semua dianggap v1.
Batas laju: masuk 20/menit/IP, RSVP 12/menit/token, check-in petugas 60/menit/IP+link, webhook 120/menit/IP.

Bentuk respons seragam (`lib/http.ts`): sukses `{ ok: true, ... }`, gagal `{ ok: false, alasan, error }` — `alasan` dan `error` berisi kalimat yang sama supaya klien lama tetap kompatibel.
