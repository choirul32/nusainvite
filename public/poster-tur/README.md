# Template Poster Tur — HTML mandiri

Undangan pernikahan bergaya **poster gig / merch tur**. Kertas krem bertekstur, tinta hitam,
satu warna aksen merah risograph, dan foto yang diolah duotone + halftone. Penerus visual
`tiket-konser` (template lama tetap ada dan tidak diubah).

Semua gaya dan skrip ada di `index.html`. Font di `font/`, foto di `foto/`.
Tidak butuh build atau server. Dibuka di situs lewat `/poster-tur`.

## Halaman

0. **Gerbang**: gelang festival "All access" berisi nama tamu. Tamu menggeser pengait
   (atau mengetuknya) untuk memasang gelang: bunyi klik + getar, kilat lampu, sorak penonton,
   lalu musik mulai.
1. **Poster**: foto pasangan duotone, nama besar menimpa foto, baris tanggal, billing
   tempat/jam, stiker "Tiket atas nama" (dari `?to=`), dan hitung mundur.
2. **Line-up**: salam pembuka dan dua potret mempelai (selang-seling, diberi selotip).
3. **Setlist**: kertas setlist tulisan tangan berisi susunan acara, lalu tempat akad & resepsi
   dengan tombol Maps dan `.ics`.
4. **The Love Tour**: kisah ditulis seperti daftar tanggal di punggung kaos tur.
5. **Galeri**: 4 foto hitam-putih bertitik halftone. Diketuk → lightbox versi berwarna
   (geser/panah untuk pindah).
6. **Dress code & amplop digital**: tiga swatch warna, dua rekening dengan tombol salin.
7. **Check-in (RSVP)**: form, lalu stub tiket dengan barcode dicap "Checked in" / "Doa terkirim".
   Daftar ucapan di bawahnya.
8. **Penutup**: blok merah "Terima kasih".

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di gelang, stiker poster, dan form RSVP. |
| `?mode=umum` | Undangan umum: form RSVP & ucapan dikunci. |

## Mengganti isi

- **Foto**: timpa berkas di `foto/` dengan nama yang sama (`hero`, `wanita`, `pria`,
  `galeri-1..4`, format `.webp`, sisi panjang ±1000 px). Olahan duotone dibuat oleh CSS
  (`.duo`, `.duo.kertas`), jadi foto berwarna biasa langsung menyatu. Latar foto yang gelap
  memberi hasil paling tegas.
- **Warna aksen**: `--red` dan `--red-deep` di `:root`.
- **Tanggal**: hitung mundur memakai `new Date('2026-12-20T08:00:00+07:00')`; data kalender di
  objek `EVENTS` (waktu UTC). Teks tanggal di poster, setlist, dan gerbang diganti manual.

## Catatan teknis

- Font lokal karena CSP situs (`font-src 'self'`): Anton, Archivo (variable), Space Mono,
  Permanent Marker (semuanya lisensi OFL).
- Musik digubah lewat Web Audio (pad A–E–F#m–D 84 bpm + kick/hi-hat pelan), tanpa berkas mp3.
  Berhenti saat tab disembunyikan.
- Isi dari tamu selalu ditulis lewat `textContent`. RSVP & ucapan masih demo di browser
  (`localStorage`, dibungkus try/catch).
- `prefers-reduced-motion`: animasi dan efek muncul dimatikan.

## Foto demo

Semua dari Pexels, **Pexels License** (bebas untuk komersial, tanpa atribusi):

| Berkas | Sumber | Fotografer |
| --- | --- | --- |
| hero | https://www.pexels.com/photo/14348498/ | Trần Long |
| wanita | https://www.pexels.com/photo/14348499/ | Trần Long |
| pria | https://www.pexels.com/photo/14348501/ | Trần Long |
| galeri-1 | https://www.pexels.com/photo/36190374/ | Kaman Abdullah |
| galeri-2 | https://www.pexels.com/photo/34476062/ | Caleb Oquendo |
| galeri-3 | https://www.pexels.com/photo/20664465/ | papatya films |
| galeri-4 | https://www.pexels.com/photo/14348502/ | Trần Long |
