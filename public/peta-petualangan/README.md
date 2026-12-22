# Template Peta Petualangan — HTML mandiri

Undangan pernikahan bergaya **game petualangan** "Quest: Happily Ever After". Tamu
menerima gulungan peta bersegel lilin. Saat segel diketuk, segel terbelah, gulungan
terbuka, dan jejak merah tergambar dari kampus sampai kastil sementara bidak berjalan.
Di dalam, tiap stage yang dilewati mendapat cap **CHECKPOINT** dan +10 XP; bidak di peta
mini HUD ikut berpindah, dan jejak kaki muncul di antara stage.

Semua gaya dan skrip ada di `index.html`; font di `font/`, ilustrasi di `gambar/`.
Tidak butuh build atau server. Dibuka di situs lewat `/peta-petualangan`.

Asal: `D:\Undangan\undangan-peta-petualangan\undangan-peta-petualangan.html`, lalu di-polish.
Font disimpan lokal karena CSP situs (`font-src 'self'`) memblokir Google Fonts.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, tempat mengubah semua teks undangan. |
| `font/` | Cinzel (variable 600–800), Plus Jakarta Sans (variable), Space Mono. |
| `gambar/*.webp` | Ilustrasi Astrocade (2026-12-22): `peta` (latar `#peta-dekor`, tepi dipudarkan mask `#m-peta`), `bidak`, `peti-tutup`/`peti-buka` (kanvas sama 300×269, crossfade `.terbuka`), `nadya`/`arka`, `bab1`–`bab4` (16:10, juga dipakai slot relik). Kandidat yang tidak dipilih ada di `marketing/sumber-template/peta-petualangan/kandidat/` (tidak di-commit). |
| `gambar/*.svg` | Ilustrasi lama yang dipakai bersama template Galeri Seni; jangan dihapus. |

## Stage

0. **Gulungan peta**: nama tamu dari `?to=`, segel N&A, jejak + bidak, tombol mulai.
1. **Prolog**: kutipan, peta interaktif 4 titik, hitung mundur.
2. **Karakter**: kedua mempelai, orang tua, bar statistik, Instagram.
3. **Kisah**: 4 bab yang digeser (scroll-snap, tombol ‹ ›, panah keyboard).
4. **Lokasi**: akad & resepsi, peta, unduh `.ics`, dress code, siaran langsung.
5. **Relik**: 6 foto bergaya slot inventori dengan kelangkaan, lightbox.
6. **Gabung Party (RSVP)**: per sesi, jumlah tamu, Party Pass ber-QR dicap "Joined!" (+10 XP).
7. **Peti Tanda Kasih**: peti yang dibuka (koin keluar), dua rekening, QRIS, alamat kado.
8. **Papan Guild**: ucapan ditempel sebagai kertas berpin.
9. **Quest Complete**: penutup, turut mengundang, bagikan.

XP: 9 checkpoint × 10 + RSVP 10 = 100 (LEVEL UP). BGM harpa gubahan sendiri lewat Web
Audio (tanpa berkas audio).

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di gulungan, RSVP, dan papan guild. |
| `?mode=umum` | Undangan umum: nama "Tamu Undangan", form RSVP & papan guild dikunci. |

## Catatan teknis

- Tanpa `backdrop-filter`; animasi hanya `transform`/`opacity`/`clip-path` sekali jalan.
- `prefers-reduced-motion` dihormati: kunang-kunang mati, animasi dipersingkat.
- Isi dari tamu selalu ditulis lewat `textContent`.
- RSVP dan papan guild masih demo di sisi browser (belum tersambung ke server).
- Sudah diport ke produksi (2026-12-22): `app/(publik)/u/_template/peta-petualangan.tsx`, migrasi 0028. Ilustrasi dan font dipakai dari folder ini.
