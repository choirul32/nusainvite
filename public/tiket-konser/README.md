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

1. **Sampul tirai panggung** — tiket VIP di depan tirai beludru. Tamu menarik (atau mengetuk) sobekan tiket:
   sobekan jatuh dengan tepi bergerigi, bunyi kertas + getar, tirai terbuka, tiga lampu sorot menyala dengan dentuman.
   Sobekan lalu menempel di top bar sebagai "ADMIT ONE · nama tamu".
2. **Tiket utama** — poster gelap, panggung SVG (siluet mempelai, lampu, penonton ber-lightstick), strip
   Tanggal/Gate/Section/Seat, dan hitung mundur papan LED.
3. **Headliner** — profil kedua mempelai dengan peran panggung, orang tua, dan Instagram.
4. **Setlist** (layar gelap, gaya tracklist 01/02) — jadwal tiap sesi (akad/resepsi) dengan tombol Maps dan Simpan Kalender.
5. **Kisah & galeri** — "tour dates" perjalanan (babak terakhir dicap SOLD OUT) dan galeri yang bisa diketuk (lightbox).
6. **Dress code & kado digital** — palet warna dan kartu rekening dengan tombol salin.
7. **RSVP & ucapan** — form konfirmasi, LED fan chant berjalan, daftar ucapan. Setelah kirim, stub barcode
   dicap "CHECKED IN" (atau "DOA TERKIRIM" bila berhalangan) dan chip di top bar ikut berubah.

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
- **Font** di-host sendiri di `font/` (Anton, Space Mono, Cormorant Garamond italic, PT Sans; semua OFL),
  jadi tetap jalan offline dan lolos CSP situs (`font-src 'self'`).
- Gerakan dikurangi otomatis bila perangkat memakai `prefers-reduced-motion`.
- Tombol **Simpan Kalender** mengunduh berkas `.ics`; tanggal mulai/selesai masih
  ditulis tetap di pemanggilan `downloadICS(...)`.
- Versi situs dibuka di `/tiket-konser` (dialihkan ke `/tiket-konser/index.html`).
