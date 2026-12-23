# Keputusan Produk v2 — Nusainvite

Diperbarui: 7 Des 2026 · hasil sesi grilling (30 keputusan)

Dokumen ini menggantikan asumsi di `docs/prd.md` dan `docs/app-profile.md` yang bertentangan.
Kalau ada perbedaan, dokumen ini yang berlaku sampai kedua dokumen lama diperbarui.

## Ringkasan satu paragraf

Nusainvite tetap produk undangan pernikahan bergaya **boarding pass**, tapi model layanannya
dibalik: **admin mengerjakan seluruh isi undangan** di dashboard web (email + password), klien
**tanpa akun** hanya membuka link pratinjau untuk menyetujui atau minta revisi per bagian.
Pemesanan dan pembayaran manual lewat **bot Telegram untuk klien**. Undangan tampil di
`nusainvite.com/{slug}` dan `/{slug}/to/{token}`, hanya bila **order lunas** dan **klien sudah
menyetujui**. Satu harga **Rp49.000** untuk semua fitur, aktif **12 bulan** lalu diarsipkan.
Template adalah **komponen kode terpisah**; tidak ada editor template dan tidak ada
drag-and-drop.

## Keputusan

### Basis dan peran

| # | Hal | Keputusan | Konsekuensi |
| --- | --- | --- | --- |
| 1 | Basis kerja | Rombak repo **nusainvite** | Tidak ada projek baru; stack Next 16 + TS + Supabase dipertahankan |
| 2 | Pengisi data | **Admin** mengisi; **klien tanpa login** | Semua form kerja ada di dashboard admin |
| 3 | Data lama | Belum ada klien sungguhan | Skema bebas dirombak, tanpa skrip migrasi data |
| 4 | Peran admin | Semua admin di whitelist **setara** | Tidak ada tabel penugasan atau pembatasan per acara |
| 5 | Login admin | **Email + password** | Perlu tabel `admin_users`, hashing sandi, halaman masuk baru |
| 6 | Akun admin | Dibuat **manual lewat script** | Tidak ada pendaftaran publik |
| 7 | Petugas | **Link akses per acara** (token) | Petugas tidak punya akun; token bisa dicabut dengan mengganti |
| 8 | `/app` Mini App | Dipertahankan sebagai **ringkasan read-only** | Jalur auth Telegram tetap ada; tidak ada form input di sana |
| 9 | Notifikasi admin | **Telegram** ke admin | Admin tetap perlu bot untuk menerima notifikasi |

### Pengalaman tamu

| # | Hal | Keputusan |
| --- | --- | --- |
| 10 | Metafora | Tetap **boarding pass** |
| 11 | Navigasi | **Landscape**, geser horizontal per layar (bukan scroll vertikal) |
| 12 | Fitur wajib | Nama tamu personal, mempelai, multi sesi + maps, countdown, love story, galeri, musik, amplop + QRIS, RSVP, ucapan & doa, analitik, nomor meja, QR check-in |
| 13 | Sesi vs kategori | Semua tamu melihat **semua sesi**; kategori hanya untuk pengelompokan dan rekap |
| 14 | Nomor meja/kursi | **Ada, per tamu** |
| 15 | Ucapan | **Langsung tampil**, admin bisa menyembunyikan |
| 16 | Analitik | **Per tamu + agregat** (total buka, tren harian, status sudah membuka) |

### Teknis

| # | Hal | Keputusan | Catatan |
| --- | --- | --- | --- |
| 17 | Penyimpanan | **Hybrid**: konten tampilan di jsonb `draft_config`/`published_config`; data yang perlu query/moderasi di tabel | Tabel baru: `ucapan`, `revisi`, `akses_petugas`; kolom baru di `guests`, `projects`. Katalog template tetap memakai tabel `templates` yang sudah ada |
| 18 | Template | **Komponen kode murni, tanpa `designConfig`** | Membatalkan keputusan awal "config JSON + renderer universal" |
| 19 | Props template | Satu tipe `UndanganProps` baku | Template bebas beda tata letak dan animasi |
| 20 | Template rilis 1 | 2 tema lama dikonversi + 1 baru | Total 3 pilihan |
| 21 | URL | `/{slug}` dan `/{slug}/to/{token}` | Slug dijaga dari daftar kata terpakai |
| 22 | Masa aktif | 12 bulan sejak terbit → **arsip** (data tetap) | Butuh `expires_at` + cron arsip |
| 23 | Brand | Tetap **Nusainvite** | Domain `www.nusainvite.web.id` |
| 24 | Gaya dashboard | Style guide nusainvite (Space Grotesk, kertas/amber/tinta) | Memakai token yang sudah ada di `app/ui.css` |

### Bisnis dan alur

| # | Hal | Keputusan |
| --- | --- | --- |
| 25 | Paket | **Satu paket Rp49.000, semua fitur** |
| 26 | Order | **Lewat bot Telegram**, pembayaran manual (transfer/QRIS), verifikasi admin |
| 27 | Syarat terbit | **Lunas + klien menyetujui versi draft yang sama** |
| 28 | Revisi | Dari **halaman pratinjau**, catatan **per bagian** |
| 29 | Katalog publik | Landing + **demo template bisa diklik** + harga + tombol order. Rincian landing: `docs/product/landing-nusa.md` |
| 30 | Pengerjaan | **Bertahap per lapisan** (7 fase, lihat `docs/arsip/rencana-v2.md`) |

## Yang secara eksplisit TIDAK dibuat

- Editor template (drag ornamen, reorder section, timeline keyframe, palet dinamis).
- `designConfig`, `ornamentExclusions`, `widgets` config, galeri ornamen.
- Pendaftaran akun publik, login klien, dashboard klien.
- Payment gateway otomatis.
- Domain kustom per klien.
- Photobox online.
- Paritas penuh Mini App Telegram dengan dashboard web.

## Pertentangan dokumen lama (perlu diperbarui, jangan dipakai sebagai acuan)

| Dokumen | Klaim lama yang sekarang salah |
| --- | --- |
| `docs/prd.md` | "pemilik mengisi sendiri via Mini App"; perintah `/buat /tamu /sesi /terbit` untuk pemilik |
| `docs/app-profile.md` | G-AUTH Telegram saja; G-PAY "tidak untuk MVP"; G-ADMIN "tidak ada panel admin" |
| `docs/tech/README.md` | ADR-02 "bukan Supabase Auth, identitas dari Telegram"; daftar perintah bot untuk pemilik |
| `docs/api.md` | Hanya 9 dari 22 endpoint, dan belum ada endpoint dashboard v2 |
| `docs/kebutuhan-halaman-undangan.md` | Banyak field ditandai belum ada padahal sudah dirender |
| `README.md` | "Status: fondasi (M1), 11 tes" padahal ~228 tes |

## Pertanyaan yang masih terbuka (bukan blocker fase 1)

1. Tanggal rilis dan acara pilot.
2. Nomor rekening/QRIS tujuan pembayaran yang ditampilkan bot.
3. Apakah template baru (fase 3) perlu nama koleksi sendiri atau cukup nama template.
