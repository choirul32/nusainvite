# Arsitektur & Keputusan Teknis — Undangan Boarding Pass

Diperbarui: 2 Des 2026

## Bentuk sistem

```
Pemilik / Petugas                Tamu
   │ Telegram                     │ link pribadi
   ▼                              ▼
Bot (webhook)  ──────────►  Next.js di Vercel
Mini App (Telegram WebApp) ─┘   ├─ /u/[token]      halaman undangan
                                ├─ /app            Mini App (dashboard)
                                └─ /api/*          route handler
                                       │
                          ┌────────────┴────────────┐
                          ▼                         ▼
                    Supabase Postgres         Supabase Storage
                    (RLS, unique index)       (foto acara)
```

## ADR

**ADR-01 — Next.js App Router, satu proyek.**
Halaman tamu butuh SSR + meta share, Mini App butuh SPA, bot butuh endpoint webhook. Satu deploy mengurangi jumlah layanan yang bisa mati. Konsekuensi: bundle Mini App ikut dalam proyek yang sama → pantau ukuran halaman tamu < 3 MB.

**ADR-02 — Supabase sebagai Postgres + Storage, bukan Supabase Auth.**
Identitas datang dari Telegram (`initData` untuk Mini App, `/start <kode>` untuk bot). Supabase Auth tidak dipakai agar tidak ada dua sumber identitas. Konsekuensi: sesi aplikasi harus dibuat sendiri (cookie HttpOnly bertanda tangan, 30 hari) dan diverifikasi di setiap route handler.

**ADR-03 — Verifikasi `initData` di server, bukan di klien.**
`initData` ditandatangani HMAC-SHA256 dengan kunci `HMAC_SHA256(bot_token, "WebAppData")`; server memeriksa tanda tangan dan `auth_date` (tolak > 1 jam). Data pengguna dari klien tidak pernah dipercaya.

**ADR-04 — Token tamu dan QR berbeda, keduanya acak.**
`guests.token` (32 byte base64url) untuk link undangan; `checkins.qr` tidak menyimpan PII. QR hanya memuat token acak sekali pakai per sesi; penerjemahan token → tamu terjadi di server. Konsekuensi: QR tidak bisa dibaca manusia, jadi selalu ada pencarian nama manual.

**ADR-05 — Draft dan terbit dipisah.**
`projects.draft_config` vs `published_config` + `schema_version`; tamu hanya membaca versi terbit. Konsekuensi: setiap perubahan harus punya alur "Terbitkan perubahan" dan pratinjau.

**ADR-06 — Check-in idempoten lewat unique index.**
`UNIQUE (guest_id, session_id)` pada `checkins`. Scan kedua tidak menulis baris baru dan mengembalikan waktu scan pertama. Ini yang menjamin metrik "check-in ganda lolos = 0".

## Skema data (ringkas)

| Tabel | Kolom penting | Aturan |
| --- | --- | --- |
| projects | id, owner_tg_id, draft_config jsonb, published_config jsonb, schema_version | satu baris per acara |
| event_sessions | id, project_id, nama, mulai, zona, lokasi | urut waktu |
| members | project_id, tg_id, peran (pemilik/petugas) | unik (project_id, tg_id) |
| guests | id, project_id, nama, kategori, kuota, token, dibuka_pada | token unik |
| rsvp | id, guest_id, session_id, status, jumlah_orang, diubah_pada | unik (guest_id, session_id) |
| checkins | id, guest_id, session_id, waktu, petugas_tg_id | unik (guest_id, session_id) |
| audit | project_id, aktor, aksi, entitas, waktu | append-only |

## Aturan RLS

- RLS aktif di semua tabel; tidak ada tabel tanpa policy.
- Akses dari server memakai service role (hanya di route handler, tidak pernah dikirim ke klien).
- Akses langsung dari klien (kalau ada) memakai JWT Supabase berisi `project_id`; policy membatasi ke proyek tersebut.
- Kunci service role hanya di environment Vercel, bukan `NEXT_PUBLIC_*`.

## Database (Supabase terpasang)

- Project ref `qflpfpamuuxhbotcxzda`, region **ap-northeast-2 (Seoul)**.
- Koneksi server memakai **Session pooler** `aws-0-ap-northeast-2.pooler.supabase.com:5432` (host `db.…` hanya IPv6 dan tidak bisa dipakai Vercel/serverless).
- Migrasi: `npm run migrate` (mencatat di `schema_migrations`), saat ini 0001–0003.
- Uji RLS: `npm run uji:rls` — menyisipkan satu baris lewat koneksi server, lalu memastikan anon (key publishable) tidak melihatnya.

## Alur pesanan dan pembayaran (manual)

1. `/template` — daftar template aktif (`templates`) dan harga.
2. `/pesan boarding-pass` — membuat project kosong + anggota pemilik + order `menunggu_bayar` berkode `NI-XXXXX`.
3. Pelanggan transfer, lalu **kirim foto bukti**; order jadi `menunggu_verifikasi`.
4. Admin (`ADMIN_TG_ID`) memeriksa dengan `/pesanan`, lalu `/lunas NI-XXXXX` — pelanggan diberi tahu.
5. Pemilik melengkapi data di Mini App, lalu `/terbit`. `/terbit` dan halaman tamu hanya jalan kalau order `lunas`.

Project tanpa order (dibuat admin lewat `/buat`) dianggap aktif, supaya data lama tidak terkunci.
Teks pembayaran diatur lewat `PAYMENT_INFO` di `.env.local`.

## Bot

Webhook: `POST /api/telegram`, header `x-telegram-bot-api-secret-token` harus sama dengan `TELEGRAM_WEBHOOK_SECRET`.
Daftarkan sekali setelah token ada:

```bash
curl "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/setWebhook" \
  -d url=https://<domain>/api/telegram -d secret_token=$TELEGRAM_WEBHOOK_SECRET
```

Perintah: `/start`, `/buat Rani & Dimas` (acara pertama), `/sesi Nama | 2027-02-20 18:30 | Lokasi`,
`/tamu Nama | kuota`, `/rekap`, `/terbit` (pemilik), `/bantuan`.

Mode pengembangan tanpa domain: `npm run bot` menjalankan long polling (tidak perlu HTTPS/webhook).
Tombol Mini App hanya dikirim kalau `APP_URL` https; kalau http, bot mengirim tautan teks.
Update ganda diabaikan lewat tabel `bot_updates` (migrasi 0003).

## Definisi KPI

| KPI | Rumus | Sumber |
| --- | --- | --- |
| Tamu diundang | COUNT(guests) | guests |
| Sudah membuka | COUNT(guests.dibuka_pada NOT NULL) | guests |
| Sudah menjawab | jumlah tamu dengan ≥1 baris rsvp (dihitung sekali walau ikut 2 sesi) | rsvp |
| Hadir / Tidak / Belum | per tamu: hadir bila ada sesi berstatus hadir; tidak bila ada rsvp tapi tidak ada hadir; sisanya belum | rsvp + guests |
| Akan datang | SUM(jumlah_orang) status hadir pada **sesi terakhir** (resepsi) | rsvp |
| Sudah check-in | COUNT(checkins) per sesi | checkins |

## Menjalankan

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

## Script

Satu baris per npm script (wajib untuk script baru, lihat `docs/rules/tokens.md`).

- `cek:ukuran`: cek ukuran berkas (peringatan > 250 baris, gagal > 400); ikut `lint`.
- `dev`: jalankan server pengembangan Next.js (`next dev`).
- `build`: build produksi Next.js.
- `start`: jalankan hasil build produksi.
- `test`: jalankan semua tes `tests/**/*.test.ts` dengan `node --test` (satu per satu).
- `typecheck`: cek tipe TypeScript tanpa menghasilkan berkas (`tsc --noEmit`).
- `lint`: ESLint plus cek ukuran berkas.
- `format`: rapikan seluruh berkas dengan Prettier.
- `format:check`: cek format Prettier tanpa mengubah berkas.
- `dev:local`: server pengembangan dengan database PGlite lokal (tanpa Supabase).
- `seed`: isi database PGlite lokal dengan data contoh (`scripts/seed-dev.ts`).
- `bersihkan`: bersihkan data lama sesuai retensi; tanpa `--terapkan` hanya menghitung (dry run).
- `migrate`: jalankan migrasi SQL berurutan dan catat di `schema_migrations`.
- `deploy:cek`: cek koneksi database dan tabel wajib sebelum/sesudah deploy.
- `uji:rls`: uji RLS di project Supabase sungguhan.
- `bot`: jalankan bot Telegram lewat long polling (gagal bila webhook terpasang).
- `backup`: cadangan harian database lewat `scripts/backup.sh`.
- `cadangkan`: ekspor cadangan JSON.gz seluruh tabel.
- `pulihkan`: pulihkan cadangan JSON.gz (menghapus isi tabel dulu).
- `uptime`: ping `/api/health` dan kirim Telegram bila gagal.
- `cek:kontras`: periksa kontras warna UI terhadap WCAG 2.1 AA.
- `video:sfx`: buat efek suara video promosi (`marketing/video/make-sfx.mjs`).
- `video:frames`: render frame video promosi ke `.cache/frames`.
- `video:encode`: gabungkan frame, SFX, dan musik jadi mp4 di `release/promo/`.
- `webhook`: pasang webhook Telegram produksi dan daftar perintah bot (`-- --lepas` untuk melepas).
- `admin:tambah`: tambah atau perbarui admin dasbor.
- `vercel-build`: build di Vercel, migrasi dulu bila produksi lalu `next build`.
