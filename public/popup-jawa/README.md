# Template Pop-up Jawa — HTML mandiri

Undangan Jawa bergaya **buku pop-up cat air**: amplop bersegel lilin, lalu diorama sawah, pendopo joglo,
dan pengantin yang berdiri lapis demi lapis. Setiap bagian berikutnya terbuka seperti halaman pop-up saat di-scroll.

Semua gaya, ikon (SVG), dan skrip ada di `index.html`. Ilustrasi `l1`–`l5` dan `kamboja.webp` ada di folder ini,
font di `font/`, foto contoh di `foto/`. Tidak butuh build atau server. Dibuka di situs lewat `/popup-jawa`.

## Halaman

0. **Amplop**: "Kepada Yth." + nama tamu. Segel lilin diketuk/ditarik, lalu tutup amplop terbuka, kartu naik,
   dan suara mulai. Tombol "Buka undangan" untuk yang tidak menemukan segelnya.
1. **Diorama** (`#panggung`): lima lapisan naik bergantian (`--i`), parallax ringan saat scroll, kamboja melayang.
2. Lembar **ayat**, **mempelai** + orang tua, **hari bahagia** (hitung mundur, dua sesi, peta, `.ics`, parkir, busana),
   **kisah** (4 momen), **kenangan** (polaroid terselip di diorama + lightbox).
3. **Taburan doa**: tiap ucapan menjadi kamboja di diorama mini. Kirim ucapan, bunga jatuh, ketuk untuk membaca.
4. **Konfirmasi hadir** per sesi dan jumlah orang, ditutup animasi stempel. **Tanda kasih**: amplop kecil terbuka,
   salin rekening/alamat. **Penutup** + turut mengundang.

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di amplop, form doa, dan form RSVP. |
| `?mode=umum` | Undangan umum: form RSVP dan form doa dikunci dengan penjelasan. |

## Mengganti isi

- **Data** di objek `DATA` dalam skrip: sesi (waktu ISO), lokasi, batas RSVP, kuota, galeri + keterangan, contoh doa.
- Teks mempelai, ayat, kisah, rekening, dan turut mengundang ditulis langsung di HTML.
- **Posisi lapisan diorama** pakai satuan `cqw` (lebar diorama) di `.l2`–`.l5`, jadi komposisi tetap sama di semua HP.
- **Posisi polaroid**: `POSISI` (x%, y%, rotasi). Posisi kamboja doa: `posisiDoa()`.

## Catatan teknis

- Gamelan pelog (saron, bonang imbal, kempul, gong) dan SFX kertas/segel/stempel dibuat lewat Web Audio,
  tanpa berkas mp3. Suara baru mulai setelah amplop dibuka. Tombol bisu mematikan semuanya.
- Getar halus (`navigator.vibrate`) saat segel pecah, stempel, dan salin. Dimatikan bila `prefers-reduced-motion`.
- `prefers-reduced-motion`: semua transisi praktis instan, kamboja melayang dan parallax mati.
- Muatan awal ±1,2 MB (5 lapisan ±0,9 MB + font). Foto galeri/mempelai `loading="lazy"`.
- Isi dari tamu selalu ditulis lewat `textContent`. RSVP dan doa masih demo di browser
  (`localStorage`, kunci `popup-jawa:*`), belum tersambung ke server. Versi produksi (`app/(publik)/u/_template/popup-jawa.tsx`) sudah mengirim RSVP/ucapan ke server dan menampilkan QR check-in dari data tamu.
- Ilustrasi dibuat dengan Astrocade `generate_image`. Kandidat aslinya ada di `marketing/sumber-template/popup-jawa/kandidat/`.
