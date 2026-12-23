# Template Diorama Kertas — HTML mandiri

Undangan pernikahan bergaya **diorama kertas potong 3D**. Pembukanya berupa lorong lima
diorama. Tiap diorama tersusun dari 7 lapis kertas (semak depan, gerbang lengkung,
gerbang dalam, dua bukit, langit) pada kedalaman berbeda. Satu usapan ke atas membawa
kamera terbang menembus gerbang ke diorama berikutnya. Saat diam, lapisannya tetap
bergeser mengikuti kemiringan HP (giroskop) atau posisi kursor di desktop.

Semua gaya dan skrip ada di `index.html`. Font ada di `font/`, ilustrasi di `gambar/`.
Tidak butuh build atau server. Dibuka di situs lewat `/diorama-kertas`.

Asal: `undangan-paper-parallax-zoom-mobile.html` (konsep "3D paper parallax zoom"),
ditulis ulang. Masalah di versi asal: kartu konten yang opak menutupi seluruh kedalaman,
gerakannya kontinu dan terlalu sensitif, formulir berada di dalam ruang 3D, dan ada XSS
lewat `?to=`.

## Lorong (pembuka)

0. **Sampul**: nama mempelai, tanggal, nama tamu dari `?to=`, tombol Buka Undangan.
1. **Ayat**: QS. Ar-Rum 21.
2. **Mempelai**: dua potret medali beserta nama orang tua.
3. **Tanggal**: hitung mundur, jam akad & resepsi.
4. **Gerbang**: tombol Masuk ke Undangan. Kamera menembus gerbang terakhir lalu lorong memudar.

Kontrol: usap atas/bawah, roda mouse, panah/PageDown/spasi, titik di kanan, tombol
panah bawah, dan tombol **Lewati** untuk langsung ke halaman.

## Halaman (setelah lorong)

Kepala berlapis (bukit bergeser saat digulir) · Kisah 4 momen · Waktu & tempat (peta,
`.ics`, dress code, siaran langsung) · Galeri 6 foto + lightbox · RSVP per sesi + kartu
kehadiran · Amplop digital (dua rekening, QRIS contoh, alamat kado) · Buku doa · Penutup
dengan diorama mini paralaks + tombol putar ulang pembuka.

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di sampul, kepala halaman, RSVP, dan buku doa. |
| `?mode=umum` | Undangan umum: form RSVP & buku doa dikunci. |

## Catatan teknis

- Lapisan kertas dibuat oleh JS sebagai SVG (`bingkai`, `bukit`, `semak`, `gantung`, `awan`,
  `mentari`). Palet tiap diorama ada di larik `ADEGAN`, jadi ganti warna cukup di situ.
- Bayangan kertas berupa salinan bentuk yang digeser (tanpa filter blur) supaya re-raster
  saat skala berubah tetap murah di HP.
- Kabut kedalaman: satu bidang warna langit transparan di depan tiap diorama, menggantikan
  `opacity` per lapisan. Diorama yang lebih jauh dari dua adegan disembunyikan (`visibility`).
- Loop `requestAnimationFrame` hanya jalan selama ada animasi, seretan, atau kemiringan
  berubah. Loop berhenti setelah lorong ditutup.
- iOS: izin giroskop diminta saat tombol Buka Undangan diketuk.
- `prefers-reduced-motion`: perpindahan adegan instan, tanpa giroskop atau paralaks.
- Font disimpan lokal karena CSP situs (`font-src 'self'`) memblokir Google Fonts.
- Isi dari tamu selalu ditulis lewat `textContent`.
- RSVP dan buku doa masih demo di sisi browser (belum tersambung ke server). QRIS hanya pola contoh.
- Musik: lagu demo `/musik/demo.mp3` (lewat `/musik/demo.js`), ditambah desir kertas saat berpindah adegan.
- Sudah diport ke produksi (2026-12-23): `app/(publik)/u/_template/diorama-kertas.tsx`, migrasi 0030. Ilustrasi dan font dipakai dari folder ini.
