# Template Galeri Seni — HTML mandiri

Undangan pernikahan bergaya **pameran seni** "Two Worlds, One Frame". Tamu memegang tiket
pameran; saat tiket dicap, lampu aula menyala satu per satu. Di dalam, tiap karya punya
lampu gambar sendiri yang menyala ketika karya itu dilewati.

Semua gaya dan skrip ada di `index.html`; font di `font/`, foto contoh di `foto/`.
Tidak butuh build atau server: cukup buka `index.html`. Dibuka di situs lewat `/galeri-seni`.

Asal: `D:\Undangan\undangan-galeri-seni\undangan-galeri-seni.html`, lalu di-polish.
Font disimpan lokal karena CSP situs (`font-src 'self'`) memblokir Google Fonts.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, tempat mengubah semua teks undangan. |
| `font/` | Cormorant Garamond, Plus Jakarta Sans (variable 400–700), Space Mono. |
| `foto/` | Foto contoh (WebP), disalin dari `public/tiket-konser/foto/`. Sumber & lisensi: lihat README tiket-konser, bagian "Foto demo" (Pexels License). |

## Ruang

0. **Gerbang**: tiket "Admit One" dengan nama tamu dari `?to=`. Tombol mencap tiket,
   melubangi sobekan, lalu tiga lampu sorot menyala bergantian. Ketukan ini juga meminta
   izin sensor gerak (iOS) untuk efek miring di Potret.
1. **Rotunda**: kutipan dinding, karya utama tertutup **tirai beludru** (tarik tali ke bawah,
   ketuk, atau Enter → tirai membuka + tepuk tangan), papan hitung mundur.
2. **Potret**: kedua mempelai (foto tegak 3:4). Bingkai **miring ikut HP** (gyroscope),
   atau ikut jari/mouse bila sensor tidak ada/ditolak.
3. **Kisah**: dinding geser berisi 4 karya. Tiap karya punya **pemandu audio**: narasi
   (`data-narasi` di `.slot`) diketik pelan dan dibacakan `speechSynthesis` bila ada suara
   Indonesia di perangkat; tanpa suara tetap tampil sebagai teks. Musik merunduk selama narasi.
4. **Jadwal**: akad & resepsi, peta, unduh `.ics`, dress code, siaran langsung.
5. **Arsip**: 6 foto gaya salon. **Titik merah favorit** per foto (angka dasar di
   `data-suka`). Lightbox punya **kaca pembesar** 2,5× (tekan & seret; di HP lensa di atas jari).
6. **RSVP**: kehadiran per sesi, jumlah tamu, kartu masuk ber-QR yang dicap "TERDAFTAR".
7. **Kotak Patron**: dua rekening (salin), QRIS, alamat kirim kado.
8. **Buku Tamu**: ucapan + **kanvas lukis** (4 warna, ulang). Lukisan dibingkai di samping ucapan.
9. **Penutup**: **Sertifikat Patron Kehormatan** (terbuka bila paspor 9/9, nama dari `?to=`,
   diunduh PNG) dan **foto bingkai galeri** (kamera depan atau pilih dari galeri, dibingkai
   emas + plakat nama, diunduh JPG), lalu salam, turut mengundang, bagikan, papan "Exit".

Fitur lain: **paspor museum** (tiap ruang dicap setelah tamu singgah ±1 detik; tombol
paspor di bilah atas, titik merah di denah), dok denah ruang di bawah, mode **Malam** (dinding gelap, karya hanya disorot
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
- RSVP masih demo di sisi browser. Paspor, favorit, dan buku tamu (maks. 12 entri + lukisan)
  disimpan di `localStorage` dengan awalan `galeri-seni:`; belum tersambung ke server.
- Selfie diproses di canvas di HP tamu dan tidak pernah diunggah. Kamera butuh
  `Permissions-Policy: camera=(self)` (sudah di `next.config.ts`).

## Status interaksi v2 (grill 2026-12-18, dikerjakan 2026-12-18)

Arah: sedang dan elegan, satu interaksi utama per ruang. Semua butir di bawah sudah dipasang
dan diuji di Chrome dalam bingkai 360px.

- [x] Foto real (`foto/`, dipakai ulang dari tiket-konser)
- [x] Paspor museum + izin sensor saat tiket dicap
- [x] Rotunda: tirai ditarik + tepuk tangan
- [x] Potret: miring ikut HP / jari / mouse
- [x] Kisah: pemandu audio (teks diketik + suara browser)
- [x] Arsip: kaca pembesar lightbox + titik merah favorit
- [x] Buku Tamu: kanvas lukis 4 warna
- [x] Penutup: sertifikat Patron + foto bingkai galeri
- [ ] Uji di HP asli: gyroscope iPhone (izin), kamera depan, suara pemandu Android/iOS
- [ ] Sambungkan buku tamu, favorit, dan RSVP ke server (tugas terpisah)
