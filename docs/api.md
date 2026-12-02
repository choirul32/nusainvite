# API Nusainvite (v1, tanpa prefix versi di URL)

Semua respons JSON memakai bentuk `{ ok, ... }`; kegagalan memakai `{ ok:false, alasan }` atau `{ ok:false, error }`.
Autentikasi: cookie sesi `bp_sesi` (HMAC, 30 hari) atau header rahasia untuk webhook.

| Metode | Path | Akses | Keterangan |
| --- | --- | --- | --- |
| GET | `/api/health` | publik | `{ ok, db, waktu }` |
| POST | `/api/auth/telegram` | publik | Tukar `initData` Mini App jadi cookie; 401/403/429 |
| POST | `/api/auth/kode` | publik | Tukar kode `/masuk` dari bot jadi cookie; form (303) atau JSON; sekali pakai, 15 menit |
| POST | `/api/rsvp` | tamu | Form RSVP per sesi; 303 ke `/u/<token>?rsvp=ok` |
| POST | `/api/checkin` | petugas/pemilik | JSON atau form; idempoten, 400 bila ganda |
| POST | `/api/anggota` | pemilik | `aksi=tambah|cabut`, `tgId`, `nama` (opsional) |
| POST | `/api/pengingat` | pemilik | Catat pengingat ke tamu yang belum RSVP; dibatasi sekali per 3 hari |
| POST | `/api/unggah` | pemilik/petugas | Multipart `berkas`; JPG/PNG/WebP maks 5 MB; balikan path + signed URL 10 menit |
| POST | `/api/acara` | pemilik | `aksi=draft|terbit` |
| POST | `/api/sesi` | pemilik | `aksi=tambah|hapus` |
| GET | `/api/tamu` | pemilik | Unduh CSV tamu |
| POST | `/api/tamu` | pemilik | `aksi=tambah|impor|hapus` (multipart) |
| POST | `/api/telegram` | Telegram | Webhook bot; header `x-telegram-bot-api-secret-token` |

Perubahan yang memutus kompatibilitas akan memakai `/api/v2/...`; saat ini semua dianggap v1.
Batas laju: masuk 20/menit/IP, RSVP 12/menit/token, check-in 60/menit/IP+acara, webhook 120/menit/IP, unggah 20/menit/IP.

Bentuk respons seragam (`lib/http.ts`): sukses `{ ok: true, ... }`, gagal `{ ok: false, alasan, error }` — `alasan` dan `error` berisi kalimat yang sama supaya klien lama tetap kompatibel.
