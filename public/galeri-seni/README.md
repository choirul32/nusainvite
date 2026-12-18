# Template Galeri Seni — HTML mandiri

Undangan pernikahan bergaya **pameran seni** "Two Worlds, One Frame". Tamu memegang tiket
pameran; saat tiket dicap, lampu aula menyala satu per satu. Di dalam, tiap karya punya
lampu gambar sendiri yang menyala ketika karya itu dilewati.

Semua gaya dan skrip ada di `index.html`; font di `font/`, ilustrasi di `gambar/`.
Tidak butuh build atau server: cukup buka `index.html`. Dibuka di situs lewat `/galeri-seni`.

Asal: `D:\Undangan\undangan-galeri-seni\undangan-galeri-seni.html`, lalu di-polish.
Font disimpan lokal karena CSP situs (`font-src 'self'`) memblokir Google Fonts.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, tempat mengubah semua teks undangan. |
| `font/` | Cormorant Garamond, Plus Jakarta Sans (variable 400–700), Space Mono. |
| `gambar/` | Ilustrasi pengganti: sampul, gerbang bunga, potret Nadya & Arka, kampus, keluarga. |

## Ruang

0. **Gerbang**: tiket "Admit One" dengan nama tamu dari `?to=`. Tombol mencap tiket,
   melubangi sobekan, lalu tiga lampu sorot menyala bergantian.
1. **Rotunda**: kutipan dinding, karya utama + plakat, papan hitung mundur.
2. **Potret**: kedua mempelai, orang tua, Instagram.
3. **Kisah**: dinding geser berisi 4 karya (scroll-snap, tombol ‹ ›, panah keyboard).
4. **Jadwal**: akad & resepsi, peta, unduh `.ics`, dress code, siaran langsung.
5. **Arsip**: 6 foto bergaya salon hang, lightbox dengan navigasi.
6. **RSVP**: kehadiran per sesi, jumlah tamu, kartu masuk ber-QR yang dicap "TERDAFTAR".
7. **Kotak Patron**: dua rekening (salin), QRIS, alamat kirim kado.
8. **Buku Tamu**: kertas bergaris, ucapan bergaya tulisan tangan.
9. **Penutup**: salam, turut mengundang, bagikan, papan "Exit".

Fitur lain: dok denah ruang di bawah, mode **Malam** (dinding gelap, karya hanya disorot
lampunya), musik piano gubahan sendiri lewat Web Audio (tanpa berkas audio).

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di tiket, form RSVP, dan buku tamu. |
| `?mode=umum` | Undangan umum: nama "Tamu Undangan", form RSVP & buku tamu dikunci. |

## Catatan teknis

- Tanpa `backdrop-filter` dan blend mode; efek lampu hanya animasi `opacity`, supaya
  scroll tetap ringan di HP.
- `prefers-reduced-motion` dihormati: animasi dipersingkat, konten langsung tampil.
- RSVP dan buku tamu masih demo di sisi browser (belum tersambung ke server).

## NEXT: interaksi v2 (hasil grill 2026-12-18)

Arah: **sedang, elegan**. Satu interaksi utama per ruang, tetap tenang khas museum.
Data tamu (lukisan, favorit, paspor) disimpan **lokal di browser** (localStorage, dibungkus
try/catch). Selfie hanya diproses dan diunduh di HP tamu, tidak pernah diunggah. Sambungan
ke server dikerjakan terpisah.

- [ ] **Foto real**: ganti SVG di `gambar/` dengan foto webp. Pakai ulang foto
  `public/tiket-konser/foto/` (pria, wanita, sampul, galeri-1..4) disalin ke `foto/`.
- [ ] **Gerbang → paspor museum**: tiket yang dicap jadi paspor. Tiap ruang yang dimasuki
  pertama kali memberi cap (animasi cap + bunyi `suaraCap`). Indikator paspor kecil di dok
  denah. Ketukan cap tiket sekaligus meminta izin sensor gerak iOS
  (`DeviceOrientationEvent.requestPermission`).
- [ ] **Rotunda: tirai ditarik**: karya utama tertutup kain beludru. Tamu menarik tali
  (seret ke bawah, ketuk, atau Enter), kain jatuh, karya terungkap, dan terdengar tepuk tangan.
- [ ] **Potret: karya miring ikut HP**: bingkai dan pantulan kaca bergeser oleh gyroscope.
  Kalau izin ditolak atau tidak ada sensor, efeknya ikut jari/mouse. Mati bila
  `prefers-reduced-motion`.
- [ ] **Kisah: pemandu audio**: ikon headset bernomor di tiap karya. Narasi kurator diketik
  pelan dan dibacakan `speechSynthesis` (`id-ID`). Ada tombol stop. Musik merunduk selama
  narasi. Teks tetap tampil walau suara tidak tersedia.
- [ ] **Arsip: kaca pembesar + titik merah**: di lightbox, lensa bulat bisa diseret untuk
  memperbesar 2,5×. Stiker titik merah "favorit" per foto, jumlahnya tampil di plakat.
- [ ] **Buku Tamu: lukis karya sendiri**: kanvas kecil, pena dengan 4 warna (hitam, emas,
  merah tua, biru), tombol ulang. Hasilnya dibingkai di samping ucapan.
- [ ] **Penutup: sertifikat + selfie**: paspor lengkap membuka **Sertifikat Patron
  Kehormatan** (nama dari `?to=`, cap emas, tanda tangan mempelai) yang bisa diunduh PNG.
  **Foto bingkai galeri**: kamera depan (`getUserMedia`), dibingkai emas dengan plakat nama,
  diunduh PNG. Kalau kamera ditolak, bisa pilih dari galeri HP.
- [ ] **Gerbang uji**: jalan di 360px, keyboard dan pembaca layar bisa memakai semua
  interaksi, reduced-motion, mode Malam tetap benar, tanpa error console.
