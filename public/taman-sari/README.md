# Template Taman Sari — HTML mandiri

Undangan Jawa bertema **taman air keraton** menjelang malam. Biru kolam, bata, gading, dan cahaya lilin.
Bangunannya terinspirasi Taman Sari Yogyakarta, bukan salinan.

Semua gaya, gambar (SVG), dan skrip ada di `index.html`. Font di `font/`, foto di `foto/`.
Tidak butuh build atau server. Dibuka di situs lewat `/taman-sari`.

## Halaman

0. **Gapura**: nama tamu dan tombol "Masuk ke taman" (kamera menembus gapura, suara mulai).
1. **Kolam** (`#taman`, menempel di layar, digerakkan scroll): nama mempelai saat senja, jadwal acara
   saat malam, lalu pandangan turun ke air berisi lilin doa. Ketuk lilin untuk membaca, ketuk air untuk riak.
2. **Mempelai**, **hitung mundur** dan busana, **kisah** (3 momen), **galeri** geser (4 foto).
3. **Konfirmasi hadir**: RSVP per sesi dan jumlah orang. Ucapan ditulis lewat lilin di kolam.
4. **Tanda kasih** dan penutup.

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di gapura, kalimat undangan, form RSVP, dan form doa. |
| `?mode=umum` | Undangan umum: form RSVP dan tombol menulis doa dikunci. |

## Mengganti isi

- **Nama**: `#nama`. Nama panjang akan mengecil mengikuti lebar layar lewat `#nama h1`.
- **Tanggal**: `hari` di skrip, tautan Google Calendar (waktu UTC), dan teks tanggal.
- **Doa contoh**: `CONTOH`; posisi lilin di `TITIK`.
- **Gerak**: fungsi `lukis()`. `wl` tinggi garis air, `malam` 0 (senja) sampai 1 (malam).
- **Bangunan**: konstanta `BANGUNAN` (gambar) dan `LAMPU` (bagian yang menyala malam hari).

## Catatan teknis

- Air, pantulan, dan langit digambar satu shader WebGL. Tanpa WebGL, latar menjadi gradasi biasa
  dan lilin tetap berfungsi. Resolusi dibatasi 1,75x; penggambaran berhenti saat kolam di luar layar.
- Font lokal karena CSP situs: Bellefair dan Mulish (lisensi OFL).
- Suara air lewat Web Audio; musik: lagu demo `/musik/demo.mp3` (lewat `/musik/demo.js`).
- Isi dari tamu selalu ditulis lewat `textContent`. RSVP dan doa masih demo di browser
  (`localStorage`, kunci `taman-sari:*`), belum tersambung ke server.
- `prefers-reduced-motion`: air dan lilin diam, adegan tetap mengikuti scroll.
- Foto demo sama dengan template Surat Cinta (`public/surat-cinta/foto/`).
