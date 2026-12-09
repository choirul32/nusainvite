# Template Biru Senja — HTML mandiri

Hasil ekstraksi template undangan **Biru Senja** (`biru`) dari project Nusainvite
menjadi HTML + CSS + JS biasa. **Tidak butuh Node, build, atau server** — cukup buka
`index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama. Buka ini. |
| `data.js` | **Semua isi undangan.** Ubah di sini. |
| `gaya.css` | Tampilan (hasil port `app/tema-biru.css`). |
| `app.js` | Logika korsel, pintu masuk, RSVP, lightbox. |
| `animasi.css` / `animasi.js` | Lapisan animasi: awan, pesawat lepas landas, cap CONFIRMED, pemindai QR, pesawat penunjuk halaman. |
| `pas.css` / `pas.js` | Auto-fit: mengecilkan tiap halaman agar muat satu layar, dan menata isi jadi 2 kolom di landscape pendek. |
| `gambar/` | Foto contoh (SVG pengganti). |
| `audio/` | Musik latar bawaan (`biru-senja.mp3`). |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `data.js` lalu muat ulang halaman.

Berjalan offline. Tidak perlu install apa pun.

## Halaman

Template ini bergaya **boarding pass pesawat**, dibaca **landscape**:

1. **Boarding pass** — tiket dengan stub QR di sisi kanan, hitung mundur, rute AKD → RSP
2. **Itinerary & profil** — kutipan, kedua mempelai, jadwal sesi, tombol Maps & kalender
3. **Kisah & galeri** — timeline kisah, galeri yang bisa diketuk (lightbox)
4. **Lokasi & protokol** — alamat tiap sesi, catatan tamu, turut mengundang, live streaming
5. **Amplop digital** — rekening (bisa disalin) & alamat kirim kado
6. **Konfirmasi RSVP** — form per sesi + QR check-in + confetti setelah kirim
7. **Ucapan & doa** — buku tamu: daftar ucapan + form kirim (tersimpan di memori)

Halaman 2, 3, dan 5 **otomatis hilang** bila datanya kosong, sama seperti template aslinya.

## Mengubah data

```js
window.UNDANGAN = {
  acara: {
    nama1: 'Rani',           // mempelai 1
    nama2: 'Dimas',          // mempelai 2
    tagline: 'The Wedding of',
    fotoSampul: 'gambar/sampul.svg',   // foto bulat di pintu masuk
    mempelai1: { nama, ortu, ig, foto, label },
    mempelai2: { nama, ortu, ig, foto, label },
    kisah: [{ tahun, judul, teks }],
    galeri: ['gambar/a.jpg'],
    galeriKeterangan: ['Siraman'],
    rekening: { bank, nomor, atasNama },
    kadoAlamat: '...',
  },
  sesi: [{ id, nama, mulai, zona, lokasi }],
  ucapan: [{ nama, pesan, waktu }],
  tamu: { nama, kategori, kuota, rsvp, qrToken, qrUrl },
  musik: 'audio/biru-senja.mp3',
};
```

Beberapa hal yang perlu diketahui:

- **`sesi` menentukan kode rute.** `"Akad nikah"` jadi **AKD**, `"Resepsi"` jadi **RSP**.
  Sesi pertama juga yang dipakai untuk hitung mundur.
- **`tamu: null`** membuat undangan jadi mode umum: tanpa nama tamu, dan form RSVP
  terkunci dengan penjelasan. Halaman ikut menyusut otomatis.
- **`tamu.kategori`** tampil di strip "Seat" (mis. `VIP`).
- **`tamu.rsvp`** mengisi jawaban awal form, mis. `{ '1': { status: 'hadir', jumlah: 2 } }`.
- **`acara.mempelai1.label`** untuk teks di atas nama (default: "Mempelai Pria" /
  "Mempelai Wanita"). Isi eksplisit bila ingin dibalik atau diganti.

Foto bisa berupa path lokal (`gambar/foto.jpg`) atau URL penuh (`https://...`).

## Catatan

- **Navigasi**: geser/swipe, tombol `‹ ›`, panah keyboard, atau klik titik di bawah.
- **Pintu masuk dua langkah**: pertama tombol **"Mode mendatar & layar penuh"**
  (meminta layar penuh + kunci landscape), lalu baru **"Buka undangan"** muncul.
  Bila peramban menolak layar penuh (iPhone, sebagian webview), tombol "Buka
  undangan" langsung tampil dengan ajakan memutar HP manual.
- **RSVP & ucapan** hanya tersimpan di memori — tanpa backend, jadi hilang saat
  halaman dimuat ulang.
- **QR** adalah contoh yang dibuat otomatis dari `qrToken`. Isi `tamu.qrUrl` dengan
  path gambar untuk QR sungguhan.
- **Tombol "Salin nomor"** memakai clipboard peramban. Bila peramban memblokir
  (umumnya saat dibuka lewat `file://`), muncul pesan untuk menekan lama nomornya.
- **Musik latar**: sudah terisi lagu instrumental bawaan (`audio/biru-senja.mp3`).
  Ganti path-nya untuk memakai lagu lain, atau isi `null` bila tidak ingin musik.
  Tombol putar/jeda muncul di kiri bawah setelah undangan dibuka.
