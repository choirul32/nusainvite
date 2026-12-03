# Checklist Rilis — Undangan Boarding Pass

Sumber kebenaran tunggal. Dibuat: 2026-12-02 dari PRD + 12 layar desain.
Bukti DONE hanya dari file, tes yang lulus, atau uji manual bertanggal.

## A01 Produk & Perencanaan

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A01.01 | Masalah, target pengguna, persona | P0 | DONE | M0 | docs/prd.md §Ringkasan, 3 peran |
| A01.02 | PRD lengkap | P0 | DONE | M0 | docs/prd.md (dari PDF pengguna, 2 Des 2026) |
| A01.03 | Scope MVP vs nanti | P1 | DONE | M0 | §Ruang lingkup: masuk vs ditunda |
| A01.04 | User stories & kriteria selesai | P1 | DONE | M0 | F1–F10 dengan kriteria diterima |
| A01.05 | Metrik sukses | P1 | DONE | M0 | RSVP ≥60%, scan <3 dtk, scan ganda 0 |
| A01.06 | Model bisnis dan harga | P0 | DONE | M0 | Rp49.000 harga perkenalan, asumsi per acara (diputuskan 2 Des 2026); pembayaran manual dulu |
| A01.07 | Roadmap bertanggal | P1 | REVIEW | M0 | roadmap.md ada; tanggal menunggu tanggal acara pilot |
| A01.08 | Daftar risiko dan mitigasi | P1 | DONE | M0 | PRD §Rilis, metrik, risiko (3 baris) |
| A01.09 | Analisis kompetitor | P2 | DONE | M6 | docs/product/kompetitor.md: 7 dimensi + implikasi (menang di check-in hari-H); harga masih kualitatif |

## A02 Brand & Identitas

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A02.01 | Nama produk final | P2 | DONE | M5 | **Nusainvite** (diputuskan 2 Des 2026); "Love Airlines" tetap tema boarding pass |
| A02.02 | Logo dan lockup | P2 | TODO | M3 | Desain memakai wordmark teks + ikon pesawat |
| A02.03 | Favicon 32/180/192/512 | P3 | DONE | M5 | app/icon.tsx (64), app/apple-icon.tsx (180), app/ikon/[ukuran] 192/512, app/manifest.ts |
| A02.04 | Gambar Open Graph undangan | P2 | DONE | M5 | app/og/route.tsx 1200x630 + openGraph.images & twitter summary_large_image di app/layout.tsx |
| A02.05 | Nada bahasa | P2 | DONE | M0 | style-guide.md §Aturan: "kamu" untuk pengelola, "Anda" untuk tamu |

## A03 UX & Desain

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A03.01 | User flow utama | P1 | DONE | M0 | PRD §alur 1–6 + desain 12 layar |
| A03.02 | Struktur halaman | P2 | DONE | M0 | Mini App 4 tab, web 6 halaman, halaman tamu 1 |
| A03.03 | Design system | P1 | DONE | M0 | docs/design/style-guide.md (token dari desain) |
| A03.04 | Desain semua layar rilis pertama | P1 | DONE | M0 | 12 layar di docs/design/mini-app/ (Ringkasan, Tamu, Check-in, Acara, Masuk, Detail, Undangan, RSVP, Tim) |
| A03.05 | Keadaan kosong, loading, error | P0 | DONE | M3 | Empty state: 0 tamu, filter kosong, 0 sesi (ringkasan & check-in), 0 check-in, 0 aktivitas; app/app/loading.tsx + error.tsx; layar belum-masuk & akses dicabut (uji curl 4 tab) |
| A03.06 | Responsif sampai lebar HP | P0 | DONE | M3 | Diukur di dev 320px & 390px: scrollWidth = clientWidth, 0 elemen meluap; media query ≤360px; nav bawah fixed + safe-area |
| A03.07 | Aksesibilitas WCAG AA | P1 | DONE | M4 | Skip-link "Lompat ke isi", fokus terlihat (outline amber 3px), prefers-reduced-motion, aria-live pada hasil scan, label berkas CSV, nav #4b5670 (7.3:1); axe-core WCAG2A/AA: 0 pelanggaran di 7 halaman; `npm run cek:kontras` 8/8 lulus (4 tes) |
| A03.08 | UX writing dan pesan error | P1 | DONE | Contoh: "Baris 7: nama kosong" — perlu katalog pesan | docs/ux/pesan.md: katalog pesan validasi, nada bahasa, 8 aturan penulisan |
| A03.09 | Uji ke 5 pengguna | P1 | WIP | Belum ada | Panduan 5 pengguna baru ada di docs/qa/uji-manual.md §3; butuh peserta |
| A03.10 | Serah terima desain ke kode | P1 | DONE | app/app/dashboard.css: token navy/amber/cream + komponen Kotak, Kartu, badge, nav bawah; 4 layar Mini App selesai; layar tamu & halaman web lain belum | app/ui.css: token navy/amber/cream + komponen Kotak, Kartu, badge, nav bawah, tiket undangan; dipakai 4 layar Mini App, /masuk, beranda, dan /u/[token] |

## FTX Pengalaman Pengguna Pertama

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| FTX.01 | Target time-to-value ditulis | P1 | DONE | M1 | docs/product/onboarding.md: target <5 menit dari /start sampai tautan dibagikan |
| FTX.02 | Keadaan kosong mengarah ke aksi | P2 | DONE | M3 | Daftar tamu kosong → tombol "Isi form tambah tamu" (jangkar #tambah-tamu); keadaan kosong lain sudah punya aksi (tambah tamu / atur acara / hapus filter) |
| FTX.03 | Data contoh atau template | P2 | DONE | Desain memakai "DATA CONTOH"; belum ada seed acara demo | scripts/seed-dev.ts: 120 tamu, 2 sesi, 60% sudah RSVP, sebagian sudah check-in, 1 petugas |
| FTX.04 | Checklist onboarding pemilik | P2 | DONE | M3 | docs/product/onboarding.md: 9 langkah + keadaan kosong + checklist dukungan |
| FTX.05 | Uji pengamat-diam 5 pengguna baru | P1 | TODO | M4 | Belum ada |

## A04 Arsitektur & Teknologi

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A04.01 | Stack dipilih dengan alasan | P0 | DONE | M0 | Next.js + Supabase per PRD; docs/tech/README.md ADR-01..06 |
| A04.02 | Diagram arsitektur | P1 | DONE | M0 | docs/tech/README.md §Bentuk sistem (teks); gambar menyusul |
| A04.03 | Desain API dan versinya | P1 | DONE | M1 | docs/api.md: daftar endpoint + kebijakan versi (v2 untuk perubahan memutus) |
| A04.04 | Strategi konfigurasi dan secret | P0 | DONE | M1 | .env.example (Supabase, token bot, SESSION_SECRET); service role diimpor lewat `server-only`, tidak ada key di NEXT_PUBLIC |
| A04.05 | Estimasi biaya server per bulan | P2 | DONE | M5 | docs/ops/biaya.md: ~Rp15.000/bulan untuk pilot, rincian Vercel/Supabase/domain |
| A04.06 | Batas skala yang ditargetkan | P2 | DONE | M1 | docs/ops/biaya.md: 200 tamu/acara, 50 acara aktif, 60 check-in/menit per instance |

## A05 Fondasi Proyek

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A05.01 | Repository git dan strategi branch | P1 | DONE | M1 | `git init` di /opt/data/boardingpass, 23 file terlacak, commit a8bed06; trunk-based (main) |
| A05.02 | Lint dan format otomatis | P2 | DONE | ESLint + Prettier bawaan Next.js | eslint.config.mjs (next core-web-vitals) + .prettierrc.json; npm run lint 0 error, npm run format |
| A05.03 | CI menjalankan tes tiap push | P0 | DONE | Belum ada workflow | .github/workflows/ci.yml: npm ci, typecheck, test, lint, build pada push/PR ke main |
| A05.04 | README cara menjalankan | P1 | DONE | M0 | README.md (tahap perencanaan) |
| A05.05 | Skrip dev satu perintah | P2 | DONE | M1 | npm run dev / build / start / test / typecheck; build lulus 5 route |
| A05.06 | Data seed | P2 | DONE | M2 | scripts/seed-dev.ts: 1 acara, 2 sesi, 2 tamu, RSVP contoh |
| A05.07 | Definisi selesai | P2 | DONE | M1 | docs/engineering/dod.md: 6 syarat, termasuk tes + tsc + build |

## A06 Auth & Akun

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A06.01 | Masuk lewat Telegram Mini App | P0 | REVIEW | M1 | initData → cari members → cookie sesi berisi projectId + peran; ID tak terdaftar ditolak 403 (tes anggota 1). Belum diuji dari klien Telegram sungguhan |
| A06.02 | Masuk lewat bot (link ajaib) | P0 | DONE | M1 | /masuk di bot → kode 4-4 (15 menit, sekali pakai, hash SHA-256); halaman /masuk + POST /api/auth/kode; tes kode-masuk.test.ts (9) + bot |
| A06.03 | Tamu tanpa akun | P0 | DONE | M2 | /u/[token] membaca tamu dari token 32 byte tanpa login; token salah → 404 (curl 2 Des) |
| A06.04 | Sesi dan kedaluwarsa | P0 | DONE | M1 | Cookie HttpOnly 30 hari, HMAC-SHA256, exp di payload; sesiSah() mencocokkan ulang ke members tiap request (tes kode-masuk.test.ts) |
| A06.05 | Keluar dari semua perangkat | P2 | TODO | M6 | Belum ada rencana |
| A06.06 | Rate limit masuk dan RSVP | P0 | DONE | M4 | lib/rate-limit.ts dipakai /api/auth/telegram (20/menit/IP) dan /api/rsvp (12/menit/token) |
| A06.07 | Pencabutan akses petugas | P0 | DONE | M2 | Hapus baris members / ubah peran → sesiSah() menolak di /app, /c/[token], api tamu, sesi, acara, checkin |

## A07 Peran & Multi-tenant

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A07.01 | Daftar peran dan izin | P0 | DONE | M0 | Tabel hak akses di desain Tim & privasi; F10 |
| A07.02 | Pengecekan izin di backend | P0 | DONE | M1 | Peran dicek di setiap route; checkinScope mengunci project_id (tes checkin-scope) |
| A07.03 | Isolasi per acara | P0 | DONE | M1 | Semua query memakai project_id dari sesi, bukan dari input |
| A07.04 | Undang dan cabut anggota | P1 | DONE | Tambah petugas by ID Telegram, cabut | API POST /api/anggota (tambah/cabut) + perintah bot /petugas <id> dan /petugas hapus <id> + kartu Petugas di tab Acara; 6 tes anggota.test.ts |
| A07.05 | Isolasi data antar acara diuji | P0 | DONE | M4 | Tes isolasi: sesi/acara lain tidak bisa check-in atau membaca tamu |
| A07.06 | Log audit aksi penting | P1 | DONE | M3 | Tabel audit + tampilan Aktivitas di layar Acara (8 terakhir) |

## A08 Data & Database

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A08.01 | Skema dan relasi | P0 | DONE | M0 | docs/tech/README.md §Skema; 6 tabel + audit |
| A08.02 | Migrasi berversi | P0 | DONE | M1 | `npm run migrate` menerapkan 0001–0003 ke Supabase (schema_migrations); 9 tabel terverifikasi 2 Des |
| A08.03 | Row Level Security di semua tabel | P0 | DONE | M1 | Diterapkan di Supabase; `npm run uji:rls` membuktikan baris ada di server tapi anon melihat 0 baris (status 200, data kosong) |
| A08.04 | Unique index check-in | P0 | DONE | M1 | UNIQUE(guest_id, session_id); tes: scan kedua tidak menambah baris dan mengembalikan waktu pertama |
| A08.05 | Unique index RSVP | P0 | DONE | M1 | Tes: RSVP diubah dua kali tetap satu baris; trigger menolak jumlah > kuota walau lewat SQL langsung |
| A08.06 | Cadangan otomatis | P0 | DONE | M5 | lib/cadangan.ts + npm run cadangkan (JSON.gz semua tabel, simpan 14 berkas) dan npm run pulihkan; scripts/backup.sh jatuh ke cadangan logis bila pg_dump tidak ada. Cadangan nyata 2 Des: 1,0 KB, 10 tabel |
| A08.07 | Uji pemulihan cadangan | P0 | DONE | M5 | Tes cadangan.test.ts: ekspor → kosongkan → pulihkan; jsonb, timestamp, dan sequence id kembali benar (3 tes) |
| A08.08 | Retensi dan hapus data tamu | P1 | DONE | Hapus per tamu sudah permanen (hapusdata, cascade) + kebijakan docs/security/retensi-data.md; pembersihan otomatis per acara/bulanan belum dibuat | Hapus per tamu permanen + npm run bersihkan (lib/retensi.ts: tamu acara selesai >12 bulan, audit >24 bulan, dry run default); 3 tes retensi + docs/security/retensi-data.md |
| A08.09 | Ekspor/impor data | P1 | DONE | M3 | Ekspor CSV /api/tamu (GET) dan impor CSV dengan laporan baris gagal |

## A09 API & Backend

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A09.01 | Daftar endpoint per fitur | P1 | DONE | M1 | docs/api.md: tabel 9 endpoint, akses, dan perilaku |
| A09.02 | Validasi input di server | P0 | REVIEW | M1 | RSVP: status/kuota/batas waktu divalidasi + trigger DB; acara: nama wajib, tanggal sah. Skema terpusat (Zod) belum |
| A09.03 | Format error konsisten | P1 | DONE | Sebagian route memakai {ok,alasan}, sebagian {ok,error}; perlu diseragamkan | lib/http.ts gagal()/berhasil(): { ok, alasan, error } seragam; dipakai rsvp, checkin, auth, unggah, anggota (dokumentasi di docs/api.md) |
| A09.04 | Idempotensi aksi penting | P0 | DONE | M2 | RSVP pakai ON CONFLICT update; check-in ON CONFLICT do nothing + kembalikan waktu pertama (tes) |
| A09.05 | Upload file aman | P0 | WIP | Hanya gambar, batas ukuran, nama file acak | lib/unggah.ts (JPG/PNG/WebP, 5 MB, ekstensi dari MIME) + POST /api/unggah ke bucket privat + signed URL 10 menit; belum bisa diuji karena SUPABASE_SERVICE_ROLE_KEY belum diisi |
| A09.06 | Webhook bot aman | P0 | DONE | M2 | /api/telegram menolak tanpa header `x-telegram-bot-api-secret-token` (401, diuji curl 2 Des) |
| A09.07 | Rate limit endpoint publik | P0 | DONE | M4 | Pembatas laju di RSVP, check-in, masuk, webhook; 429 + Retry-After |
| A09.08 | Dokumentasi API | P2 | DONE | M6 | docs/api.md |

## A10 Fitur Inti

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| X.01 | F1 Buat dan edit acara lewat /buat | P0 | WIP | M2 | `/buat Rani & Dimas` membuat project + pemilik (tes); edit teks lewat dashboard; foto masih lewat dashboard manual |
| X.02 | F2 Kelola tamu lewat /tamu dan Mini App | P0 | DONE | M2 | Uji di Supabase: impor 3 baris → '2 tamu masuk, 1 gagal (kuota 1–20)'; ekspor CSV 200; tambah/hapus dari Mini App | kuota` membuat tamu + link pribadi (tes); impor CSV dan daftar/tambah dari dashboard belum |
| X.03 | F3 Pratinjau dan terbit | P0 | WIP | `/terbit` di bot + layar Acara menerbitkan draft; pratinjau undangan dari sisi pemilik belum | Pratinjau: layar Acara menampilkan teks yang akan dilihat tamu + tautan undangan dari daftar tamu; halaman pratinjau khusus pemilik belum |
| X.04 | F4 Halaman undangan per tamu | P0 | REVIEW | M2 | /u/[token] menampilkan nama tamu, sesi, lokasi, kuota (curl); desain boarding pass penuh + foto belum |
| X.05 | F5 RSVP per sesi | P0 | REVIEW | M2 | Tersimpan per sesi, bisa diubah, dibatasi kuota + batas waktu (tes); belum diuji di Supabase |
| X.06 | F6 Boarding pass ber-QR | P0 | REVIEW | M2 | /u/[token]/qr menghasilkan SVG QR dari qr_token (bukan token link, tanpa PII); muncul setelah RSVP hadir |
| X.07 | F7 Notifikasi dan /rekap | P1 | WIP | M3 | `/rekap` di bot memakai fungsi yang sama dengan dashboard (tes); notifikasi RSVP baru belum |
| X.08 | F8 Check-in dan tolak scan ganda | P0 | WIP | M3 | lib checkin + halaman /c/[token]; idempotensi diuji. Kurang: kamera Mini App, cari nama, sesi petugas dari members |
| X.09 | F9 Dashboard Mini App 4 layar | P0 | REVIEW | M3 | 4 layar jalan dengan data nyata (Ringkasan, Tamu, Check-in, Acara); SDK Telegram (expand/back/theme) belum |
| X.10 | F10 Peran ditegakkan | P0 | DONE | Petugas tidak bisa mengubah data atau menerbitkan | Setiap route memeriksa peran + sesiSah(); bot menolak /tamu /sesi /terbit /petugas dari petugas (tes bot + anggota) |
| X.11 | Daftar cadangan saat internet buruk | P1 | DONE | M3 | Ekspor CSV daftar tamu dari /api/tamu untuk cadangan saat internet buruk |
| X.12 | Batas ubah RSVP | P1 | DONE | M2 | published_config.batas_rsvp; simpanRsvp menolak lewat batas (tes) dan form diganti pesan |
| X.13 | Tagihan Rp49.000 dan pembayaran manual | P1 | WIP | M5 | Katalog + `/pesan` membuat order Rp49.000 berkode NI-XXXXX; bukti foto disimpan, `/lunas` admin membuka akses terbit; teks QRIS/rekening belum diisi |
| X.15 | Katalog template dan pemilihan | P0 | WIP | M2 | Dua tema siap: `boarding` (navy/amber) dan `biru` (desain kiriman pengguna, animasi `motion`); pilih lewat `/tema`. Halaman katalog bergambar + harga belum ada |
| X.16 | Akses undangan mengikuti status bayar | P0 | DONE | M5 | Project tanpa order (buatan admin) tetap aktif; order belum lunas memblokir `/terbit` dan halaman tamu (tes) |
| X.14 | Tambah dan ubah sesi acara | P1 | DONE | Tambah + hapus sesi dari layar Acara (form + API, owner-only, uji curl); ubah sesi yang ada belum | Tambah, ubah (form Ubah sesi di tab Acara + aksi=ubah), dan hapus sesi; RSVP lama tetap menempel (tes e2e-alur.test.ts) |

## A11 Frontend Web (halaman tamu)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A11.01 | Routing halaman tamu | P0 | REVIEW | M2 | /u/[token] ada: token salah bentuk → 404 (curl), token valid → "Undangan belum terbit"; pencarian token di DB menyusul |
| A11.02 | Form RSVP dan validasi | P0 | REVIEW | M2 | Form radio hadir/tidak + jumlah 1..kuota; POST /api/rsvp 303 → ?rsvp=ok (curl 2 Des); tombol geser belum |
| A11.03 | Loading dan error | P1 | REVIEW | M2 | Pesan galat RSVP tampil di halaman; skeleton/batas waktu jaringan belum |
| A11.04 | Ukuran halaman < 3 MB | P0 | DONE | M4 | Diukur: respons /u/<token> 19 KB (tanpa gambar eksternal) |
| A11.05 | Pratinjau link (OG) | P2 | DONE | M4 | generateMetadata per undangan: judul "Rani & Dimas — Undangan", gambar /og 1200×630, twitter large image, noindex |
| A11.06 | noindex halaman tamu | P1 | DONE | M2 | metadata robots noindex,nofollow di layout; dicek di / dan /u/[token] (curl) |
| A11.07 | Core Web Vitals | P2 | TODO | M4 | Target LCP < 2.5 dtk di 4G |
| A11.08 | Uji lintas browser | P2 | TODO | M4 | Chrome Android, Safari iOS |

## A12 Mini App Dashboard

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A12.01 | Inisialisasi Telegram WebApp SDK | P0 | DONE | M3 | app/app/layout.tsx memuat SDK Telegram, ready() + expand() |
| A12.02 | Layar Ringkasan | P0 | DONE | M3 | /app?tab=ringkasan: hero TAG + progress RSVP, 4 tile, rekap per sesi, empty state acara kosong; SDK Telegram dimuat di layout; visual dicek di 390 & 320 px |
| A12.03 | Layar Tamu | P0 | DONE | M3 | /app?tab=tamu: cari nama/kategori, chip status, daftar badge; tambah tamu, impor CSV, unduh CSV (pemilik); empty state dengan aksi |
| A12.04 | Layar Check-in | P0 | DONE | M3 | Pilih sesi, ScanQR (BarcodeDetector Chrome Android + tutup kamera saat keluar), cari nama manual + tombol check-in, riwayat sesi; kamera tetap perlu uji HP sungguhan |
| A12.05 | Layar Acara | P0 | DONE | M3 | Detail acara & draft, sesi bisa tambah/hapus, penerbitan, aktivitas 8 terakhir; diuji: draft tidak mengubah versi terbit, terbit menyalin, petugas ditolak |
| A12.06 | Safe area dan keyboard | P2 | DONE | M3 | Padding env(safe-area-inset-*) di layout Mini App |
| A12.07 | Tema terang/gelap Telegram | P3 | DONE | M6 | Warna mengikuti themeParams Telegram (bg_color, text_color) |

## A14 Notifikasi

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A14.01 | Notifikasi RSVP baru ke pemilik | P1 | DONE | M3 | beriTahu() dipanggil setelah RSVP tersimpan; teks teksRsvpBaru |
| A14.02 | Notifikasi perubahan RSVP | P2 | DONE | M3 | RSVP yang diubah mengirim teksRsvpBerubah (tes unit alur) |
| A14.03 | Rekap harian | P2 | DONE | Satu pesan per hari selama periode RSVP | lib/rekap-harian.ts: sekali sehari setelah 08.00 WIB, hanya bila ada aktivitas, penanda audit per hari; dipanggil bot-poll tiap 15 menit; 4 tes |
| A14.04 | Pengingat 34 yang belum jawab | P2 | DONE | Tombol di dashboard; batasi sekali per 3 hari | Kartu Pengingat di tab Ringkasan: daftar tamu belum menjawab + teks siap tempel (link pribadi), POST /api/pengingat dibatasi 3 hari; 3 tes |
| A14.05 | Preferensi notifikasi | P2 | DONE | M3 | `/notif` di bot (lihat/ubah: rekap, rsvp on\|off); kolom `projects.notif` (migrasi 0007); rekap harian dan notifikasi RSVP menghormati pilihan; 6 tes |

## A16 Integrasi Pihak Ketiga

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A16.01 | Daftar integrasi dan kuota | P1 | DONE | M0 | Telegram Bot API, Supabase, Vercel (PRD) |
| A16.02 | Timeout dan retry ke Telegram | P0 | DONE | M2 | lib/telegram-api.ts: timeout 8 dtk, retry 5xx, hormati retry_after 429 |
| A16.03 | Mock untuk tes | P1 | DONE | M2 | fetchImpl disuntik di semua tes bot/notifikasi/Telegram |
| A16.04 | Pemantauan error integrasi | P2 | TODO | M4 | Log + alarm |
| A16.05 | Rencana bila Supabase/Vercel terganggu | P2 | TODO | M5 | Halaman status + daftar cadangan |

## A19 Admin & Operasional

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A19.01 | Panel admin internal | P3 | N/A | - | N/A (G-ADMIN: tanpa panel admin terpisah) |
| A19.02 | Alat bantu support | P2 | TODO | M6 | Melihat acara bermasalah tanpa masuk sebagai pengguna |

## A20 Keamanan

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A20.01 | Threat model singkat | P1 | DONE | M1 | docs/security/threat-model.md (9 aset, batas kepercayaan) |
| A20.02 | OWASP Top 10 dicek | P1 | DONE | M4 | docs/security/owasp.md (A01–A10 + sisa risiko) |
| A20.03 | HTTPS dan HSTS | P0 | DONE | M5 | HSTS 2 tahun + includeSubDomains; produksi lewat HTTPS Vercel |
| A20.04 | Header keamanan (CSP) | P1 | DONE | M4 | CSP di next.config.ts (script telegram.org, frame-ancestors none) |
| A20.05 | Secret hanya di server | P0 | DONE | M1 | lib/supabase-admin.ts `import 'server-only'`; .env.example memisahkan key server dari NEXT_PUBLIC |
| A20.06 | Verifikasi initData & anti-replay | P0 | DONE | M1 | lib/telegram.ts HMAC WebAppData + timingSafeEqual + auth_date ≤ 1 jam; 6 tes (sah, hash salah, token lain, kedaluwarsa, tanpa hash, user rusak) |
| A20.07 | Token acak tidak bisa ditebak | P0 | DONE | M2 | Token tamu & QR 32 byte crypto.randomBytes; tes duplikat token |
| A20.08 | CSRF pada form RSVP | P1 | DONE | M2 | Cek origin pada /api/rsvp, /api/checkin, /api/tamu |
| A20.09 | Review keamanan sebelum pilot | P1 | DONE | M5 | docs/security/review-pilot.md + tes kepala HTTP (3 tes: CSP, HSTS, XFO, cache /u); 0 critical/high terbuka; 3 syarat sebelum pilot dicatat |
| A20.10 | Rencana respons insiden | P1 | DONE | M5 | docs/security/insiden.md (6 langkah, kontak, eskalasi) |

## A21 Privasi & Legal

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A21.01 | Kebijakan privasi | P0 | DONE | M5 | docs/legal/privasi.md + halaman /privasi |
| A21.02 | Syarat dan ketentuan | P1 | DONE | M5 | docs/legal/syarat.md + halaman /syarat |
| A21.03 | Pemberitahuan privasi di halaman tamu | P1 | DONE | M3 | Footer halaman tamu: 'Data kamu dipakai hanya untuk undangan dan check-in' + tautan privasi |
| A21.04 | Hak hapus data tamu | P0 | DONE | Desain "Tim & privasi" sudah menyediakan form | Aksi hapusdata di /api/tamu: hapus tamu + RSVP + check-in (cascade), audit tetap; tombol "Hapus data" hanya untuk pemilik; diuji di e2e-alur.test.ts |
| A21.05 | Pendaftaran PSE Komdigi | P2 | TODO | M5 | Cek kewajiban untuk layanan ini |
| A21.06 | Persetujuan cookie | P3 | N/A | - | N/A: tanpa cookie analitik pihak ketiga (asumsi) |
| A21.07 | Lisensi font dan pustaka | P2 | DONE | M5 | docs/legal/lisensi.md: MIT/Unlicense/Apache/OFL |

## A22 Analitik & Monitoring

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A22.01 | Rencana event | P2 | DONE | M4 | Tabel `metrik` (migrasi 0006) + lib/metrik.ts: buka_undangan (halaman tamu), rsvp_hadir/rsvp_tidak, check_in; kartu "Aktivitas 7 hari" di Ringkasan; 3 tes |
| A22.02 | Error tracking | P1 | DONE | M4 | instrumentation.ts onRequestError: setiap error server jadi satu baris JSON (jalur, metode, digest, pesan) di stderr |
| A22.03 | Log terstruktur | P1 | DONE | M4 | lib/log.ts: satu baris JSON (waktu, tingkat, aksi, data) di checkin, rsvp, masuk-kode, anggota, unggah, hapus data; tanpa nama/token |
| A22.04 | Uptime dan alarm | P2 | DONE | M5 | `npm run uptime` cek /api/health, exit 1 + pesan Telegram bila gagal; docs/ops/uptime.md berisi cron 5 menit; 2 tes |
| A22.05 | Dashboard internal | P3 | TODO | M6 | Belum perlu |

## A23 Testing & QA

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A23.01 | Test plan | P1 | DONE | M1 | docs/qa/test-plan.md: 4 lapisan + 9 kasus wajib |
| A23.02 | Unit test | P1 | DONE | M2 | 41 tes: auth/sesi 11, RSVP+check-in+RLS 10, dashboard+anggota 5, acara+sesi+scope 10, bot 7 (termasuk update ganda & escape) |
| A23.03 | Integration test | P1 | DONE | M2 | tests/undangan.test.ts menjalankan migrasi asli di PGlite dan menguji RSVP, check-in, RLS |
| A23.04 | E2E alur utama | P0 | DONE | Buka link → RSVP → QR → scan → tercatat | tests/e2e-alur.test.ts: buka link -> RSVP (kuota ditolak) -> QR -> scan -> scan ganda -> ringkasan; 4 tes lulus |
| A23.05 | Uji scan QR di HP nyata | P0 | WIP | Kamera Mini App, cahaya rendah | Alur scan siap diuji: panduan langkah + kriteria lulus ada di docs/qa/uji-manual.md §1; butuh HP nyata |
| A23.06 | Uji beban 200 tamu | P1 | WIP | RSVP serentak di menit terakhir | Panduan uji beban (200 RSVP + 60 check-in) dengan perintah curl ada di docs/qa/uji-manual.md §2; belum dijalankan di jaringan nyata |
| A23.07 | Uji aksesibilitas | P1 | DONE | M4 | axe-core 4.x (wcag2a+wcag2aa) di beranda, /masuk, halaman tamu, dan 4 tab Mini App: 0 pelanggaran (2 Des 2026). Prosedur di docs/qa/uji-manual.md |
| A23.08 | UAT dengan pemilik acara | P1 | WIP | Sebelum pilot | Panduan UAT pemilik ada di docs/qa/uji-manual.md §4; butuh calon pengguna |
| A23.09 | Uji jaringan buruk | P0 | WIP | M4 | Target dan cara uji ditulis; pengukuran di jaringan nyata belum |

## A24 DevOps & Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A24.01 | Hosting | P0 | WIP | M5 | Vercel diputuskan (2 Des 2026); Hobby hanya untuk uji, acara pelanggan butuh Pro. Deploy pertama belum |
| A24.02 | Deploy otomatis | P1 | WIP | Vercel + GitHub | CI siap (ci.yml) + langkah deploy Vercel dan env di docs/qa/uji-manual.md §5; akun Vercel pengguna belum dihubungkan |
| A24.03 | Staging terpisah | P1 | WIP | Preview deployment + Supabase project terpisah | Langkah staging (preview + Supabase terpisah) di docs/qa/uji-manual.md §5; belum dibuat |
| A24.04 | Domain dan SSL | P0 | WIP | M5 | www.nusainvite.web.id sudah dimiliki; DNS ke Vercel + HTTPS belum dipasang |
| A24.05 | Migrasi saat deploy | P1 | WIP | M1 | `npm run migrate` + `npm run deploy:cek` (cek 14 tabel & 6 migrasi, exit 1 bila kurang / DB tak terjangkau); lolos lokal, belum dijalankan pada deployment nyata |
| A24.06 | Rollback | P1 | WIP | M5 | Prosedur rollback ditulis; belum diuji karena belum ada deployment |
| A24.07 | Halaman status | P3 | DONE | M5 | `/status`: web, database, build, migrasi terakhir, agregat acara/tamu/RSVP, cadangan terakhir; noindex, tanpa data pribadi; 2 tes (lib/status.ts) |

## A25 Peluncuran & Pasca Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A25.01 | Dokumentasi bantuan pemilik | P2 | DONE | M5 | docs/ops/bantuan-pemilik.md: mulai 5 menit, tabel semua perintah bot, 4 tab dashboard, 5 pertanyaan umum |
| A25.02 | Kanal support | P1 | TODO | M5 | Bot atau WhatsApp pribadi |
| A25.03 | Kumpulkan masukan setelah pilot | P1 | TODO | M6 | Pertanyaan tetap ke pemilik dan petugas |
| A25.04 | Tinjauan KPI mingguan | P2 | DONE | M6 | docs/product/kpi.md: 8 KPI + target, query SQL pengambil angka, template catatan mingguan, aturan tinjauan |
| A25.05 | Catatan utang teknis | P2 | DONE | M5 | docs/engineering/utang-teknis.md: 8 utang dengan alasan tunda + pemicu bayar, 3 keputusan terbuka |
| A25.06 | Rencana penghentian layanan | P3 | TODO | M6 | Ekspor data tamu bila layanan ditutup |

## S-NEXT Modul Stack (Next.js)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-NEXT.01 | Versi Next.js dan Node dipatok | P1 | DONE | M1 | next 16.4.6 / react 19.3.1 / ts 5.9.3 exact + package-lock |
| S-NEXT.02 | Server vs client component dipisah | P1 | TODO | M1 | Service role hanya di server |
| S-NEXT.03 | Variabel NEXT_PUBLIC_ minimal | P0 | DONE | M1 | Hanya URL Supabase dan username bot; key/service role di sisi server |
| S-NEXT.04 | Route handler tervalidasi | P0 | WIP | M2 | Rate limit & validasi ada; belum semua handler memakai ambilForm() |
| S-NEXT.05 | Cache dan revalidate | P2 | DONE | M3 | next.config: /u/* Cache-Control private,no-store; halaman force-dynamic; dicek curl |
| S-NEXT.06 | Ukuran bundle Mini App | P1 | DONE | Analisis bundle; target < 200 KB JS | Diukur dari build produksi: 11 chunk JS, 581 KB mentah / 181 KB gzip total — di bawah target 200 KB; tidak ada dependensi UI tambahan |
| S-NEXT.07 | Gambar lewat next/image | P2 | WIP | M6 | Galeri tema biru memakai `<img loading="lazy">`; next/image menunggu daftar `images.remotePatterns` resmi (domain foto belum ditetapkan) |
| S-NEXT.08 | Metadata dan noindex | P1 | DONE | M2 | Sama dengan A11.06: meta robots noindex,nofollow terkirim |

## S-SUPA Modul Stack (Supabase)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-SUPA.01 | RLS aktif di setiap tabel | P0 | DONE | M1 | Uji lewat PostgREST dengan key publishable: anon dapat 0 baris walau data ada |
| S-SUPA.02 | Service role key hanya server | P0 | DONE | M1 | lib/supabase-admin.ts memakai `server-only`; build lulus tanpa key di bundle |
| S-SUPA.03 | Migrasi di repo | P1 | DONE | M1 | 0001–0003 diterapkan lewat `npm run migrate` (postgres.js), bukan CLI supabase; tercatat di schema_migrations |
| S-SUPA.04 | Storage bucket privat | P0 | WIP | Foto acara bukan public bucket; signed URL | Rencana bucket privat + signed URL di docs/ops/storage.md dan POST /api/unggah; bucket & policy Supabase belum dibuat (butuh akun) |
| S-SUPA.05 | Batas ukuran upload | P1 | DONE | Misal 5 MB; kompres di server | Batas 5 MB ditegakkan validasiUnggahan + rate limit 20/menit; 4 tes unggah.test.ts |
| S-SUPA.06 | Koneksi pooler untuk serverless | P1 | DONE | M1 | DATABASE_URL memakai session pooler aws-0-ap-northeast-2 (host db. hanya IPv6) |
| S-SUPA.07 | Backup dan restore | P0 | WIP | M5 | Dokumen + skrip ada; uji restore belum karena pg_dump tidak tersedia |
| S-SUPA.08 | Kuota paket gratis dipantau | P1 | TODO | M5 | Baris, storage, bandwidth |

## S-TG Modul Stack (Telegram Bot & Mini App)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-TG.01 | Webhook dengan secret_token | P0 | DONE | M2 | /api/telegram: 401 tanpa header benar (uji curl); daftarkan setelah token bot ada |
| S-TG.02 | Escape HTML pada semua teks pengguna | P0 | DONE | M2 | `esc()` di lib/bot.ts; tes nama `Budi <b>x</b>` terkirim sebagai `&lt;b&gt;` |
| S-TG.03 | Tangani 429 retry_after | P1 | DONE | M2 | 429 ditangani: tunggu retry_after (maks 30 dtk) lalu ulang, tes unit |
| S-TG.04 | Idempotensi update_id | P0 | DONE | M2 | Tabel bot_updates (migrasi 0003) + tes: update yang sama kedua kali tidak dibalas |
| S-TG.05 | Perintah terdaftar (setMyCommands) | P2 | DONE | M3 | Didaftarkan saat bot mulai: start, rekap, tamu, terbit, bantuan; /buat & /sesi menyusul di daftar |
| S-TG.06 | Deep link /start <kode> | P1 | DONE | M1 | /start <token tamu> mengirim tombol buka undangan; /start NI-XXXXX menampilkan status |
| S-TG.07 | Mini App dibuka dari tombol | P1 | DONE | M3 | Tombol web_app di /start (hanya bila APP_URL https) |
| S-TG.08 | Batas 4096 karakter | P2 | DONE | M3 | pecahPesan() memotong di batas baris <4000 karakter, tes unit |
