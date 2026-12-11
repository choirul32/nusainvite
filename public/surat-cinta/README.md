# Template Surat Cinta — HTML mandiri

Undangan pernikahan bergaya **surat fisik**: amplop dengan segel lilin yang dibuka
menjadi lembaran surat. Semua gaya dan skrip ada di `index.html`; font dan gambar
disimpan di folder sebelahnya. **Tidak butuh Node, build, atau server** — cukup buka
`index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama, tempat mengubah semua teks undangan. |
| `font/` | Font lokal (Pinyon Script, Cormorant Garamond, PT Sans, Spline Sans Mono). Ikon berupa SVG inline. |
| `gambar/` | Ilustrasi pengganti: potret mempelai, 6 foto galeri, sampul video. |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `index.html` lalu muat ulang halaman.

Berjalan offline. Tidak perlu install apa pun.

## Halaman

1. **Sampul amplop** — segel lilin "N & B", nama tamu, tombol buka surat.
2. **Kutipan** — ayat/quote dengan sumber.
3. **Hitung mundur** — menuju sesi pertama.
4. **Mempelai** — profil kedua mempelai, orang tua, Instagram.
5. **Waktu & tempat** — kartu per sesi, tombol Google Maps dan `.ics`, live streaming.
6. **Dress code & protokol** — palet warna, info parkir.
7. **Kisah** — timeline 4 momen.
8. **Galeri & video** — grid 6 foto dengan lightbox, sampul video pre-wedding.
9. **RSVP "Balas Surat"** — kehadiran per sesi, jumlah tamu, QR check-in.
10. **Amplop digital** — dua rekening, QRIS, alamat kirim kado.
11. **Ucapan & doa** — daftar ucapan + form kirim.
12. **Penutup** — turut mengundang, kredit, tombol bagikan.

## Menyesuaikan data

Cari teks contoh lalu ganti langsung di `index.html`:

- **Nama & tanggal**: cari `Nadira`, `Baskara`, dan `14 Februari 2027`.
- **Hitung mundur**: `var targetDate = new Date('2027-02-14T08:00:00+07:00')`.
- **Rekening**: cari `1370 0192 8471 0`; nomor yang disalin ada di `copyText('...')`.
- **QR**: dua blok `<svg>` dengan `aria-label` QR Check-in dan QRIS masih contoh.
- **Kalender**: rentang tanggal UTC ada di `openCalendarModal(...)` tiap sesi.
- **Gambar**: ganti berkas di `gambar/` (atau ubah `src`). Foto asli dari sumber awal
  tidak bisa diunduh, jadi diganti ilustrasi SVG bergaya yang sama.
- **Personaliasi tamu**: buka `index.html?to=Nama%20Tamu`. Nama tampil di sampul dan
  otomatis mengisi form RSVP serta ucapan.
- **Mode umum**: `index.html?mode=umum` mengunci kedua form dan menampilkan penjelasan.
  Tombol "Mode Tamu" di pojok kanan atas bisa membuka/mengunci form saat dilihat.

## Catatan

- **RSVP & ucapan** hanya tersimpan di memori — tanpa backend, jadi hilang saat halaman
  dimuat ulang.
- **Musik** kotak musik disintesis lewat Web Audio (tanpa MP3), mulai otomatis saat
  amplop dibuka, dan berhenti saat tab ditinggalkan. Tombol segel di pojok kanan bawah
  untuk jeda/putar.
- **Membuka amplop**: segel retak, tutup terbuka, surat naik lalu membesar (± 2 detik,
  dipersingkat bila perangkat meminta gerak minimal).
- **Font & ikon** disimpan lokal; tidak ada CDN atau Google Fonts, jadi aman terhadap CSP
  situs dan tetap jalan offline.
- **Lisensi font**: Pinyon Script, Cormorant Garamond, PT Sans,
  Spline Sans Mono (semua SIL OFL).
- Versi situs dibuka di `/surat-cinta` (dialihkan ke `/surat-cinta/index.html`).
