# Profil Aplikasi — Undangan Boarding Pass

Diperbarui: 2 Des 2026 · sumber: PRD pengguna + pembacaan 12 layar desain (`docs/design/mini-app/`)

## Gerbang

| Gerbang | Jawaban | Sumber |
| --- | --- | --- |
| G-TYPE | Web app + dashboard Mini App + bot Telegram | PRD |
| G-AUTH | Identitas Telegram: Mini App `initData` diverifikasi server; bot lewat `/start <kode>`; tamu lewat link token tanpa login | PRD + desain "Masuk" |
| G-ROLE | Pemilik, Petugas, Tamu | PRD F10 |
| G-MULTI | Ya — satu acara = satu ruang data; pemilik bisa punya beberapa acara (asumsi) | PRD tabel projects |
| G-PAY | Tidak untuk MVP; harga belum diputuskan | PRD "ditunda" |
| G-NOTIF | Hanya notifikasi Telegram (tanpa email/SMS) | PRD F7 + desain "RSVP dan notifikasi" |
| G-REALTIME | Tidak wajib; data disegarkan saat layar dibuka | (asumsi, konfirmasi) |
| G-OFFLINE | Tidak; tersedia daftar cadangan untuk dicatat manual | PRD risiko |
| G-AI | Tidak | PRD |
| G-INTEG | Telegram Bot API, Supabase (DB + Storage), Vercel | PRD |
| G-ADMIN | Tidak ada panel admin terpisah | (asumsi, konfirmasi) |
| G-PII | Ya — nama tamu, jumlah orang, status kehadiran | PRD |
| G-LANG | Indonesia saja | PRD + desain |
| G-SCALE | 1 acara pilot, ±200 tamu/acara, ±10 acara/bulan di tahun pertama (asumsi, konfirmasi) | PRD |
| G-PUBLIC | Tidak — halaman tamu privat, `noindex` | (asumsi, konfirmasi) |

## Stack terpilih

| Lapisan | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Next.js (App Router) + TypeScript | PRD; satu proyek untuk halaman tamu, Mini App, dan webhook bot |
| Database | Supabase Postgres | PRD; RLS, relasi, dan replika baca |
| File | Supabase Storage | PRD; foto pasangan + foto lokasi |
| Bot | Telegram Bot API (webhook di route handler) | PRD; Mini App dibuka dari bot |
| Auth | `initData` Telegram + cookie sesi bertanda tangan | PRD "data Mini App diverifikasi di server" |
| Hosting | Vercel (Hobby saat pengembangan, Pro saat komersial) | PRD risiko paket gratis |
| Styling | Tailwind CSS | mengikuti desain yang ada (Space Grotesk, palet navy/amber) |

## Keputusan yang masih terbuka

1. Harga jual dan model bayar (per acara vs langganan) — `[KEPUTUSAN DIBUTUHKAN]`.
2. Tanggal rilis dan acara pilot pertama — `[KEPUTUSAN DIBUTUHKAN]`.
3. Siapa yang mengembangkan (solo, agensi, atau saya lanjutkan) — `[KEPUTUSAN DIBUTUHKAN]`.
4. Nama produk final — desain memakai "Love Airlines" sebagai contoh, bukan nama jual.
