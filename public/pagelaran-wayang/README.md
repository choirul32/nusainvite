# Template Pagelaran Wayang — HTML mandiri

Undangan adat Jawa berbentuk **pagelaran wayang kulit**. Kelir bercahaya api, siluet hitam,
sogan, dan emas. Panggungnya digerakkan scroll dan bisa maju-mundur.

Semua gaya, gambar (SVG), dan skrip ada di `index.html`. Font di `font/`, foto di `foto/`.
Tidak butuh build atau server. Dibuka di situs lewat `/pagelaran-wayang`.

## Halaman

0. **Gerbang**: nama tamu dan tombol "Nyalakan blencong" (gamelan ikut mulai).
1. **Panggung** (`#lakon`, menempel di layar): gunungan menyibak, nama mempelai dan aksara Jawa,
   babak 1 (pasar buku), babak 2 (payung saat hujan), babak 3 (lamaran, melati jatuh),
   lalu senja, pendopo berlentera, dan jadwal acara. Ada tombol "Langsung ke jadwal".
2. **Lakon utama**: dua potret berbingkai gunungan.
3. **Hitung mundur** dan busana tamu.
4. **Album**: 3 foto dengan tampilan besar.
5. **Pesan tempat duduk**: RSVP per sesi, jumlah orang, ucapan.
6. **Pangestu** (ucapan), **Tanda kasih**, dan penutup tancep kayon.

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di gerbang, kalimat undangan, dan form RSVP. |
| `?mode=umum` | Undangan umum: form RSVP dan ucapan dikunci. |

## Mengganti isi

- **Nama dan cerita**: `#asma`, `#c1` sampai `#c4`. Aksara Jawa diganti manual di `.aksara`.
- **Tanggal**: `dina`, perhitungan `pasaran`, tautan Google Calendar (waktu UTC), dan teks tanggal.
- **Gerak**: fungsi `gambar(P)`. `T` waktu panggung 0–1,36; `kf()` memetakan titik waktu ke nilai.
- **Foto**: sudah diwarnai sogan. Foto baru sebaiknya diolah sama (hitam putih lalu dipetakan
  `#1d0a04` → `#b8692c` → `#fff0cf`).

## Catatan teknis

- Ilustrasi gunungan, pendopo, payung, dan badan blencong adalah WebP di `gambar/` (Astrocade, 2026-12-22),
  dipasang sebagai `<image>` di dalam `<symbol>`/`<svg>` lama sehingga `ukur()`, `taruh()`, dan `<use>` tidak berubah.
  Tokoh Damar/Laras, lentera, kober, dan api blencong tetap SVG. Lentera digantung dari y 286 (tepi tritisan pendopo baru).

- Font lokal karena CSP situs: Grenze, Alegreya Sans, Noto Sans Javanese (lisensi OFL).
- Gamelan laras slendro dibuat lewat Web Audio, tanpa berkas mp3. Berhenti saat tab disembunyikan.
- Isi dari tamu selalu ditulis lewat `textContent`. RSVP dan ucapan masih demo di browser
  (`localStorage`, kunci `pagelaran-wayang:*`), belum tersambung ke server.
- `prefers-reduced-motion`: kedip, hujan, dan melati dimatikan; panggung tetap mengikuti scroll.
- Foto demo berasal dari template Poster Tur; sumber dan lisensi ada di `public/poster-tur/README.md`.

## NEXT

- [ ] Cek ejaan bahasa dan aksara Jawa oleh penutur yang paham.
- [x] Port ke produksi (2026-12-22): `app/(publik)/u/_template/pagelaran-wayang.tsx`, migrasi 0027. Demo ini tidak diubah; ilustrasi dan font dipakai dari folder ini.
