# Template Tiket Konser — HTML mandiri

Undangan pernikahan bergaya **tiket konser VIP**. Seluruhnya ada dalam satu berkas
`index.html`: markup, gaya, skrip, dan ilustrasi SVG (base64). **Tidak butuh Node,
build, atau server** — cukup buka `index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, sekaligus tempat mengubah semua isi undangan. |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `index.html` lalu muat ulang halaman.

Berjalan offline. Tidak perlu install apa pun.

## Halaman

1. **Sampul tiket** — tiket VIP dengan nama pemegang tiket dan tombol "Sobek & Buka Tiket".
2. **Tiket utama** — judul, ilustrasi, strip Tanggal/Gate Open/Section/Seat, dan hitung mundur.
3. **Headliner** — profil kedua mempelai dengan peran panggung, orang tua, dan Instagram.
4. **Setlist** — jadwal tiap sesi (akad/resepsi) dengan tombol Maps dan Simpan Kalender.
5. **Kisah & galeri** — timeline perjalanan dan galeri yang bisa diketuk (lightbox).
6. **Dress code & kado digital** — palet warna dan kartu rekening dengan tombol salin.
7. **RSVP & ucapan** — form konfirmasi + daftar ucapan, ditutup stub barcode.

## Menyesuaikan data

Cari teks contoh lalu ganti langsung di `index.html`:

- **Nama mempelai**: cari `Raisa` dan `Dimas` (ada di sampul, tiket, profil, dan form).
- **Tanggal**: hitung mundur memakai `const targetDate = new Date('2026-12-20T08:00:00+07:00')`.
  Tanggal di teks jadwal dan stub juga perlu disesuaikan manual.
- **Rekening**: cari `gift-rek`; nomor yang disalin ada di pemanggilan `copyText('...')`.
- **Galeri**: ganti `src` gambar dan nilai `openLightbox('...')` dengan URL yang sama.
  Ilustrasi bawaan berupa data URI SVG; bisa diganti path lokal, mis. `gambar/foto.jpg`.
- **Personaliasi tamu**: buka `index.html?to=Nama%20Tamu`. Nama tampil di sampul dan
  otomatis terisi di kolom nama form RSVP.
- **Musik**: backsound disintesis lewat Web Audio (tanpa berkas MP3) dan baru berbunyi
  setelah tiket dibuka atau tombol musik ditekan.

## Catatan

- **RSVP & ucapan** hanya tersimpan di memori — tanpa backend, jadi hilang saat halaman
  dimuat ulang.
- **Font** memakai cadangan sistem (Georgia / system-ui / monospace), bukan Google Fonts,
  supaya tetap jalan offline dan tidak melanggar CSP situs.
- Tombol **Simpan Kalender** mengunduh berkas `.ics`; tanggal mulai/selesai masih
  ditulis tetap di pemanggilan `downloadICS(...)`.
- Versi situs dibuka di `/tiket-konser` (dialihkan ke `/tiket-konser/index.html`).
