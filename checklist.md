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
| A01.09 | Analisis kompetitor | P2 | TODO | M6 | Belum ada; bandingkan dengan undangan digital populer |

## A02 Brand & Identitas

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A02.01 | Nama produk final | P2 | DONE | M5 | **Nusainvite** (diputuskan 2 Des 2026); "Love Airlines" tetap tema boarding pass |
| A02.02 | Logo dan lockup | P2 | TODO | M3 | Desain memakai wordmark teks + ikon pesawat |
| A02.03 | Favicon 32/180/192/512 | P3 | TODO | M5 | Belum ada |
| A02.04 | Gambar Open Graph undangan | P2 | TODO | M5 | Perlu untuk pratinjau link di WhatsApp |
| A02.05 | Nada bahasa | P2 | DONE | M0 | style-guide.md §Aturan: "kamu" untuk pengelola, "Anda" untuk tamu |

## A03 UX & Desain

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A03.01 | User flow utama | P1 | DONE | M0 | PRD §alur 1–6 + desain 12 layar |
| A03.02 | Struktur halaman | P2 | DONE | M0 | Mini App 4 tab, web 6 halaman, halaman tamu 1 |
| A03.03 | Design system | P1 | DONE | M0 | docs/design/style-guide.md (token dari desain) |
| A03.04 | Desain semua layar rilis pertama | P1 | DONE | M0 | 12 layar di docs/design/mini-app/ (Ringkasan, Tamu, Check-in, Acara, Masuk, Detail, Undangan, RSVP, Tim) |
| A03.05 | Keadaan kosong, loading, error | P0 | TODO | M3 | Desain belum menunjukkan empty state (0 tamu, 0 RSVP) |
| A03.06 | Responsif sampai lebar HP | P0 | TODO | M3 | Desain 390 px; perlu uji 320 px dan layar besar |
| A03.07 | Aksesibilitas WCAG AA | P1 | TODO | M4 | Geser konfirmasi wajib punya tombol alternatif (sudah di desain), kontras perlu diukur |
| A03.08 | UX writing dan pesan error | P1 | TODO | M3 | Contoh: "Baris 7: nama kosong" — perlu katalog pesan |
| A03.09 | Uji ke 5 pengguna | P1 | TODO | M4 | Belum ada |
| A03.10 | Serah terima desain ke kode | P1 | TODO | M1 | Perlu konversi 12 layar jadi komponen; sumber desain berupa HTML lengkap (bukan Figma) |

## FTX Pengalaman Pengguna Pertama

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| FTX.01 | Target time-to-value ditulis | P1 | TODO | M1 | Usulan: acara pertama terbit < 10 menit dari /start |
| FTX.02 | Keadaan kosong mengarah ke aksi | P2 | TODO | M3 | Untuk pemilik baru dan untuk tamu yang belum RSVP |
| FTX.03 | Data contoh atau template | P2 | TODO | M2 | Desain memakai "DATA CONTOH"; belum ada seed acara demo |
| FTX.04 | Checklist onboarding pemilik | P2 | TODO | M3 | Usulan: buat acara, tambah tamu, terbitkan, bagikan |
| FTX.05 | Uji pengamat-diam 5 pengguna baru | P1 | TODO | M4 | Belum ada |

## A04 Arsitektur & Teknologi

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A04.01 | Stack dipilih dengan alasan | P0 | DONE | M0 | Next.js + Supabase per PRD; docs/tech/README.md ADR-01..06 |
| A04.02 | Diagram arsitektur | P1 | DONE | M0 | docs/tech/README.md §Bentuk sistem (teks); gambar menyusul |
| A04.03 | Desain API dan versinya | P1 | TODO | M1 | Belum ada daftar route handler dan bentuk JSON |
| A04.04 | Strategi konfigurasi dan secret | P0 | DONE | M1 | .env.example (Supabase, token bot, SESSION_SECRET); service role diimpor lewat `server-only`, tidak ada key di NEXT_PUBLIC |
| A04.05 | Estimasi biaya server per bulan | P2 | TODO | M5 | Vercel + Supabase; hitung setelah pilot |
| A04.06 | Batas skala yang ditargetkan | P2 | TODO | M1 | 200 tamu/acara, 10 acara/bulan (asumsi) |

## A05 Fondasi Proyek

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A05.01 | Repository git dan strategi branch | P1 | DONE | M1 | `git init` di /opt/data/boardingpass, 23 file terlacak, commit a8bed06; trunk-based (main) |
| A05.02 | Lint dan format otomatis | P2 | TODO | M1 | ESLint + Prettier bawaan Next.js |
| A05.03 | CI menjalankan tes tiap push | P0 | TODO | M1 | Belum ada workflow |
| A05.04 | README cara menjalankan | P1 | DONE | M0 | README.md (tahap perencanaan) |
| A05.05 | Skrip dev satu perintah | P2 | DONE | M1 | npm run dev / build / start / test / typecheck; build lulus 5 route |
| A05.06 | Data seed | P2 | TODO | M2 | Acara contoh 120 tamu untuk uji tampilan |
| A05.07 | Definisi selesai | P2 | TODO | M1 | Usulan: tes lulus + checklist diperbarui + review 1 orang |

## A06 Auth & Akun

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A06.01 | Masuk lewat Telegram Mini App | P0 | REVIEW | M1 | initData → cari members → cookie sesi berisi projectId + peran; ID tak terdaftar ditolak 403 (tes anggota 1). Belum diuji dari klien Telegram sungguhan |
| A06.02 | Masuk lewat bot (link ajaib) | P0 | TODO | M1 | /start <kode> untuk pemilik/petugas; kode 15 menit sekali pakai |
| A06.03 | Tamu tanpa akun | P0 | DONE | M2 | /u/[token] membaca tamu dari token 32 byte tanpa login; token salah → 404 (curl 2 Des) |
| A06.04 | Sesi dan kedaluwarsa | P0 | REVIEW | M1 | Cookie HttpOnly 30 hari bertanda tangan HMAC; pencabutan saat anggota dihapus belum ada |
| A06.05 | Keluar dari semua perangkat | P2 | TODO | M6 | Belum ada rencana |
| A06.06 | Rate limit masuk dan RSVP | P0 | TODO | M4 | RSVP dibatasi per token/IP (PRD §Data, teknis, keamanan) |
| A06.07 | Pencabutan akses petugas | P0 | TODO | M2 | Cabut anggota = sesi langsung mati |

## A07 Peran & Multi-tenant

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A07.01 | Daftar peran dan izin | P0 | DONE | M0 | Tabel hak akses di desain Tim & privasi; F10 |
| A07.02 | Pengecekan izin di backend | P0 | WIP | M1 | `/api/acara` menolak petugas (diuji: redirect err), check-in butuh sesi; endpoint kelola tamu belum ada sehingga belum semua aksi tertutup |
| A07.03 | Isolasi per acara | P0 | TODO | M1 | Semua query difilter project_id dari sesi |
| A07.04 | Undang dan cabut anggota | P1 | TODO | M2 | Tambah petugas by ID Telegram, cabut |
| A07.05 | Isolasi data antar acara diuji | P0 | TODO | M4 | Tes: akun acara A tidak bisa membaca acara B |
| A07.06 | Log audit aksi penting | P1 | TODO | M3 | Terbitkan, tambah/hapus tamu, check-in, cabut akses |

## A08 Data & Database

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A08.01 | Skema dan relasi | P0 | DONE | M0 | docs/tech/README.md §Skema; 6 tabel + audit |
| A08.02 | Migrasi berversi | P0 | DONE | M1 | `npm run migrate` menerapkan 0001–0003 ke Supabase (schema_migrations); 9 tabel terverifikasi 2 Des |
| A08.03 | Row Level Security di semua tabel | P0 | DONE | M1 | Diterapkan di Supabase; `npm run uji:rls` membuktikan baris ada di server tapi anon melihat 0 baris (status 200, data kosong) |
| A08.04 | Unique index check-in | P0 | DONE | M1 | UNIQUE(guest_id, session_id); tes: scan kedua tidak menambah baris dan mengembalikan waktu pertama |
| A08.05 | Unique index RSVP | P0 | DONE | M1 | Tes: RSVP diubah dua kali tetap satu baris; trigger menolak jumlah > kuota walau lewat SQL langsung |
| A08.06 | Cadangan otomatis | P0 | TODO | M5 | Supabase daily backup; uji restore |
| A08.07 | Uji pemulihan cadangan | P0 | TODO | M5 | Belum pernah |
| A08.08 | Retensi dan hapus data tamu | P1 | TODO | M3 | UU PDP; hapus per tamu dan per acara |
| A08.09 | Ekspor/impor data | P1 | TODO | M3 | CSV tamu masuk; ekspor RSVP dan check-in |

## A09 API & Backend

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A09.01 | Daftar endpoint per fitur | P1 | TODO | M1 | Halaman tamu, RSVP, check-in, unggah foto, bot webhook |
| A09.02 | Validasi input di server | P0 | REVIEW | M1 | RSVP: status/kuota/batas waktu divalidasi + trigger DB; acara: nama wajib, tanggal sah. Skema terpusat (Zod) belum |
| A09.03 | Format error konsisten | P1 | TODO | M2 | Satu bentuk JSON error, pesan bahasa Indonesia |
| A09.04 | Idempotensi aksi penting | P0 | DONE | M2 | RSVP pakai ON CONFLICT update; check-in ON CONFLICT do nothing + kembalikan waktu pertama (tes) |
| A09.05 | Upload file aman | P0 | TODO | M2 | Hanya gambar, batas ukuran, nama file acak |
| A09.06 | Webhook bot aman | P0 | DONE | M2 | /api/telegram menolak tanpa header `x-telegram-bot-api-secret-token` (401, diuji curl 2 Des) |
| A09.07 | Rate limit endpoint publik | P0 | TODO | M4 | Halaman tamu dan RSVP |
| A09.08 | Dokumentasi API | P2 | TODO | M6 | OpenAPI atau tabel route di README |

## A10 Fitur Inti

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| X.01 | F1 Buat dan edit acara lewat /buat | P0 | WIP | M2 | `/buat Rani & Dimas` membuat project + pemilik (tes); edit teks lewat dashboard; foto masih lewat dashboard manual |
| X.02 | F2 Kelola tamu lewat /tamu dan Mini App | P0 | WIP | M2 | `/tamu Nama | kuota` membuat tamu + link pribadi (tes); impor CSV dan daftar/tambah dari dashboard belum |
| X.03 | F3 Pratinjau dan terbit | P0 | WIP | M2 | `/terbit` di bot + layar Acara menerbitkan draft; pratinjau undangan dari sisi pemilik belum |
| X.04 | F4 Halaman undangan per tamu | P0 | REVIEW | M2 | /u/[token] menampilkan nama tamu, sesi, lokasi, kuota (curl); desain boarding pass penuh + foto belum |
| X.05 | F5 RSVP per sesi | P0 | REVIEW | M2 | Tersimpan per sesi, bisa diubah, dibatasi kuota + batas waktu (tes); belum diuji di Supabase |
| X.06 | F6 Boarding pass ber-QR | P0 | REVIEW | M2 | /u/[token]/qr menghasilkan SVG QR dari qr_token (bukan token link, tanpa PII); muncul setelah RSVP hadir |
| X.07 | F7 Notifikasi dan /rekap | P1 | WIP | M3 | `/rekap` di bot memakai fungsi yang sama dengan dashboard (tes); notifikasi RSVP baru belum |
| X.08 | F8 Check-in dan tolak scan ganda | P0 | WIP | M3 | lib checkin + halaman /c/[token]; idempotensi diuji. Kurang: kamera Mini App, cari nama, sesi petugas dari members |
| X.09 | F9 Dashboard Mini App 4 layar | P0 | REVIEW | M3 | 4 layar jalan dengan data nyata (Ringkasan, Tamu, Check-in, Acara); SDK Telegram (expand/back/theme) belum |
| X.10 | F10 Peran ditegakkan | P0 | TODO | M2 | Petugas tidak bisa mengubah data atau menerbitkan |
| X.11 | Daftar cadangan saat internet buruk | P1 | TODO | M3 | Unduh CSV/PDF nama tamu untuk dicatat manual (risiko PRD) |
| X.12 | Batas ubah RSVP | P1 | DONE | M2 | published_config.batas_rsvp; simpanRsvp menolak lewat batas (tes) dan form diganti pesan |
| X.13 | Tagihan Rp49.000 dan pembayaran manual | P1 | WIP | M5 | Katalog + `/pesan` membuat order Rp49.000 berkode NI-XXXXX; bukti foto disimpan, `/lunas` admin membuka akses terbit; teks QRIS/rekening belum diisi |
| X.15 | Katalog template dan pemilihan | P0 | WIP | M5 | Tabel `templates` + `/template` dan `/pesan boarding-pass` (1 template aktif); pratinjau gambar template belum |
| X.16 | Akses undangan mengikuti status bayar | P0 | DONE | M5 | Project tanpa order (buatan admin) tetap aktif; order belum lunas memblokir `/terbit` dan halaman tamu (tes) |
| X.14 | Tambah dan ubah sesi acara | P1 | WIP | M3 | Tambah + hapus sesi dari layar Acara (form + API, owner-only, uji curl); ubah sesi yang ada belum |

## A11 Frontend Web (halaman tamu)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A11.01 | Routing halaman tamu | P0 | REVIEW | M2 | /u/[token] ada: token salah bentuk → 404 (curl), token valid → "Undangan belum terbit"; pencarian token di DB menyusul |
| A11.02 | Form RSVP dan validasi | P0 | REVIEW | M2 | Form radio hadir/tidak + jumlah 1..kuota; POST /api/rsvp 303 → ?rsvp=ok (curl 2 Des); tombol geser belum |
| A11.03 | Loading dan error | P1 | REVIEW | M2 | Pesan galat RSVP tampil di halaman; skeleton/batas waktu jaringan belum |
| A11.04 | Ukuran halaman < 3 MB | P0 | TODO | M4 | PRD; ukur dengan Lighthouse, foto dikompres di server |
| A11.05 | Pratinjau link (OG) | P2 | TODO | M5 | Perlu gambar OG; tanpa PII di judul |
| A11.06 | noindex halaman tamu | P1 | DONE | M2 | metadata robots noindex,nofollow di layout; dicek di / dan /u/[token] (curl) |
| A11.07 | Core Web Vitals | P2 | TODO | M4 | Target LCP < 2.5 dtk di 4G |
| A11.08 | Uji lintas browser | P2 | TODO | M4 | Chrome Android, Safari iOS |

## A12 Mini App Dashboard

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A12.01 | Inisialisasi Telegram WebApp SDK | P0 | TODO | M3 | expand(), theme, tombol back |
| A12.02 | Layar Ringkasan | P0 | REVIEW | M3 | /app?tab=ringkasan: 4 kartu + rekap per sesi dari fungsi ringkasan(); 5 tes. SDK Telegram belum dipasang |
| A12.03 | Layar Tamu | P0 | REVIEW | M3 | /app?tab=tamu: cari nama/kategori, status pill, kuota. Filter status dan salin link belum |
| A12.04 | Layar Check-in | P0 | REVIEW | M3 | Pilih sesi, ScanQR (BarcodeDetector Chrome Android), cari nama manual + tombol check-in, riwayat sesi. Kamera belum diuji di HP sungguhan |
| A12.05 | Layar Acara | P0 | REVIEW | M3 | Edit nama pasangan + batas RSVP (draft), terbitkan; daftar sesi masih baca-saja. Diuji: draft tidak mengubah versi terbit, terbit menyalin, petugas ditolak |
| A12.06 | Safe area dan keyboard | P2 | TODO | M3 | Layar kecil, keyboard tidak menutup tombol |
| A12.07 | Tema terang/gelap Telegram | P3 | TODO | M6 | Ikut tema klien |

## A14 Notifikasi

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A14.01 | Notifikasi RSVP baru ke pemilik | P1 | TODO | M3 | Bot DM; jangan spam, gabung per 5 menit bila ramai |
| A14.02 | Notifikasi perubahan RSVP | P2 | TODO | M3 | Bisa dimatikan per acara |
| A14.03 | Rekap harian | P2 | TODO | M3 | Satu pesan per hari selama periode RSVP |
| A14.04 | Pengingat 34 yang belum jawab | P2 | TODO | M3 | Tombol di dashboard; batasi sekali per 3 hari |
| A14.05 | Preferensi notifikasi | P2 | TODO | M3 | Sesuai desain "RSVP dan notifikasi" |

## A16 Integrasi Pihak Ketiga

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A16.01 | Daftar integrasi dan kuota | P1 | DONE | M0 | Telegram Bot API, Supabase, Vercel (PRD) |
| A16.02 | Timeout dan retry ke Telegram | P0 | TODO | M2 | Bot API bisa 429; backoff |
| A16.03 | Mock untuk tes | P1 | TODO | M2 | Bot dan Supabase dipalsukan di tes, seperti di KasChat |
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
| A20.01 | Threat model singkat | P1 | TODO | M1 | Ancaman utama: link bocor, tebak token, RSVP spam |
| A20.02 | OWASP Top 10 dicek | P1 | TODO | M4 | Terutama akses tidak sah dan injeksi |
| A20.03 | HTTPS dan HSTS | P0 | TODO | M5 | Vercel + domain |
| A20.04 | Header keamanan (CSP) | P1 | TODO | M4 | next.config headers |
| A20.05 | Secret hanya di server | P0 | DONE | M1 | lib/supabase-admin.ts `import 'server-only'`; .env.example memisahkan key server dari NEXT_PUBLIC |
| A20.06 | Verifikasi initData & anti-replay | P0 | DONE | M1 | lib/telegram.ts HMAC WebAppData + timingSafeEqual + auth_date ≤ 1 jam; 6 tes (sah, hash salah, token lain, kedaluwarsa, tanpa hash, user rusak) |
| A20.07 | Token acak tidak bisa ditebak | P0 | TODO | M2 | 32 byte; bandingkan constant-time |
| A20.08 | CSRF pada form RSVP | P1 | TODO | M2 | SameSite + origin check |
| A20.09 | Review keamanan sebelum pilot | P1 | TODO | M5 | Checklist manual atau bantuan pihak ketiga |
| A20.10 | Rencana respons insiden | P1 | TODO | M5 | Siapa dihubungi, cara mencabut token |

## A21 Privasi & Legal

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A21.01 | Kebijakan privasi | P0 | TODO | M5 | UU 27/2022; data tamu, tujuan, retensi |
| A21.02 | Syarat dan ketentuan | P1 | TODO | M5 | Termasuk batas tanggung jawab |
| A21.03 | Pemberitahuan privasi di halaman tamu | P1 | TODO | M3 | Sudah ada di desain; perlu teks final |
| A21.04 | Hak hapus data tamu | P0 | TODO | M3 | Desain "Tim & privasi" sudah menyediakan form |
| A21.05 | Pendaftaran PSE Komdigi | P2 | TODO | M5 | Cek kewajiban untuk layanan ini |
| A21.06 | Persetujuan cookie | P3 | N/A | - | N/A: tanpa cookie analitik pihak ketiga (asumsi) |
| A21.07 | Lisensi font dan pustaka | P2 | TODO | M5 | Space Grotesk (OFL) — simpan lisensinya |

## A22 Analitik & Monitoring

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A22.01 | Rencana event | P2 | TODO | M4 | buka_undangan, rsvp_hadir, check_in |
| A22.02 | Error tracking | P1 | TODO | M4 | Sentry free tier |
| A22.03 | Log terstruktur | P1 | TODO | M3 | Tanpa PII di log |
| A22.04 | Uptime dan alarm | P2 | TODO | M5 | Cek /api/health tiap 5 menit |
| A22.05 | Dashboard internal | P3 | TODO | M6 | Belum perlu |

## A23 Testing & QA

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A23.01 | Test plan | P1 | TODO | M1 | Alur tamu, check-in, izin |
| A23.02 | Unit test | P1 | DONE | M2 | 41 tes: auth/sesi 11, RSVP+check-in+RLS 10, dashboard+anggota 5, acara+sesi+scope 10, bot 7 (termasuk update ganda & escape) |
| A23.03 | Integration test | P1 | DONE | M2 | tests/undangan.test.ts menjalankan migrasi asli di PGlite dan menguji RSVP, check-in, RLS |
| A23.04 | E2E alur utama | P0 | TODO | M3 | Buka link → RSVP → QR → scan → tercatat |
| A23.05 | Uji scan QR di HP nyata | P0 | TODO | M4 | Kamera Mini App, cahaya rendah |
| A23.06 | Uji beban 200 tamu | P1 | TODO | M4 | RSVP serentak di menit terakhir |
| A23.07 | Uji aksesibilitas | P1 | TODO | M4 | axe-core di halaman tamu dan Mini App |
| A23.08 | UAT dengan pemilik acara | P1 | TODO | M5 | Sebelum pilot |
| A23.09 | Uji jaringan buruk | P0 | TODO | M4 | Throttle 3G; daftar cadangan bekerja |

## A24 DevOps & Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A24.01 | Hosting | P0 | WIP | M5 | Vercel diputuskan (2 Des 2026); Hobby hanya untuk uji, acara pelanggan butuh Pro. Deploy pertama belum |
| A24.02 | Deploy otomatis | P1 | TODO | M1 | Vercel + GitHub |
| A24.03 | Staging terpisah | P1 | TODO | M2 | Preview deployment + Supabase project terpisah |
| A24.04 | Domain dan SSL | P0 | WIP | M5 | www.nusainvite.web.id sudah dimiliki; DNS ke Vercel + HTTPS belum dipasang |
| A24.05 | Migrasi saat deploy | P1 | TODO | M1 | supabase db push di CI |
| A24.06 | Rollback | P1 | TODO | M5 | Vercel instant rollback + migrasi mundur |
| A24.07 | Halaman status | P3 | TODO | M6 | Belum perlu |

## A25 Peluncuran & Pasca Rilis

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| A25.01 | Dokumentasi bantuan pemilik | P2 | TODO | M5 | Cara /buat, /tamu, /terbit |
| A25.02 | Kanal support | P1 | TODO | M5 | Bot atau WhatsApp pribadi |
| A25.03 | Kumpulkan masukan setelah pilot | P1 | TODO | M6 | Pertanyaan tetap ke pemilik dan petugas |
| A25.04 | Tinjauan KPI mingguan | P2 | TODO | M6 | Bandingkan dengan target PRD |
| A25.05 | Catatan utang teknis | P2 | TODO | M5 | Mulai dari keputusan yang ditunda |
| A25.06 | Rencana penghentian layanan | P3 | TODO | M6 | Ekspor data tamu bila layanan ditutup |

## S-NEXT Modul Stack (Next.js)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-NEXT.01 | Versi Next.js dan Node dipatok | P1 | DONE | M1 | next 16.4.6 / react 19.3.1 / ts 5.9.3 exact + package-lock |
| S-NEXT.02 | Server vs client component dipisah | P1 | TODO | M1 | Service role hanya di server |
| S-NEXT.03 | Variabel NEXT_PUBLIC_ minimal | P0 | DONE | M1 | Hanya URL Supabase dan username bot; key/service role di sisi server |
| S-NEXT.04 | Route handler tervalidasi | P0 | TODO | M2 | Body, origin, sesi |
| S-NEXT.05 | Cache dan revalidate | P2 | DONE | M3 | next.config: /u/* Cache-Control private,no-store; halaman force-dynamic; dicek curl |
| S-NEXT.06 | Ukuran bundle Mini App | P1 | TODO | M4 | Analisis bundle; target < 200 KB JS |
| S-NEXT.07 | Gambar lewat next/image | P2 | TODO | M3 | Foto acara dikompres, ukuran terbatas |
| S-NEXT.08 | Metadata dan noindex | P1 | DONE | M2 | Sama dengan A11.06: meta robots noindex,nofollow terkirim |

## S-SUPA Modul Stack (Supabase)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-SUPA.01 | RLS aktif di setiap tabel | P0 | DONE | M1 | Uji lewat PostgREST dengan key publishable: anon dapat 0 baris walau data ada |
| S-SUPA.02 | Service role key hanya server | P0 | DONE | M1 | lib/supabase-admin.ts memakai `server-only`; build lulus tanpa key di bundle |
| S-SUPA.03 | Migrasi di repo | P1 | DONE | M1 | 0001–0003 diterapkan lewat `npm run migrate` (postgres.js), bukan CLI supabase; tercatat di schema_migrations |
| S-SUPA.04 | Storage bucket privat | P0 | TODO | M2 | Foto acara bukan public bucket; signed URL |
| S-SUPA.05 | Batas ukuran upload | P1 | TODO | M2 | Misal 5 MB; kompres di server |
| S-SUPA.06 | Koneksi pooler untuk serverless | P1 | TODO | M1 | Transaction pooler, bukan koneksi langsung |
| S-SUPA.07 | Backup dan restore | P0 | TODO | M5 | Uji restore di project staging |
| S-SUPA.08 | Kuota paket gratis dipantau | P1 | TODO | M5 | Baris, storage, bandwidth |

## S-TG Modul Stack (Telegram Bot & Mini App)

| ID | Item | Prio | Status | MS | Catatan |
| --- | --- | --- | --- | --- | --- |
| S-TG.01 | Webhook dengan secret_token | P0 | DONE | M2 | /api/telegram: 401 tanpa header benar (uji curl); daftarkan setelah token bot ada |
| S-TG.02 | Escape HTML pada semua teks pengguna | P0 | DONE | M2 | `esc()` di lib/bot.ts; tes nama `Budi <b>x</b>` terkirim sebagai `&lt;b&gt;` |
| S-TG.03 | Tangani 429 retry_after | P1 | TODO | M2 | Backoff, maksimal 2 kali |
| S-TG.04 | Idempotensi update_id | P0 | DONE | M2 | Tabel bot_updates (migrasi 0003) + tes: update yang sama kedua kali tidak dibalas |
| S-TG.05 | Perintah terdaftar (setMyCommands) | P2 | DONE | M3 | Didaftarkan saat bot mulai: start, rekap, tamu, terbit, bantuan; /buat & /sesi menyusul di daftar |
| S-TG.06 | Deep link /start <kode> | P1 | TODO | M1 | Untuk masuk pemilik dan petugas |
| S-TG.07 | Mini App dibuka dari tombol | P1 | TODO | M3 | web_app button, bukan URL biasa |
| S-TG.08 | Batas 4096 karakter | P2 | TODO | M3 | /rekap panjang dipotong rapi |
