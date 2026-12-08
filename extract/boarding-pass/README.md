# Template Boarding Pass — HTML mandiri

Hasil ekstraksi template undangan `boarding-pass` dari project Nusainvite menjadi
HTML + CSS + JS biasa. **Tidak butuh Node, build, atau server** — cukup buka
`index.html` di browser.

## Isi

| Berkas | Fungsi |
| --- | --- |
| `index.html` | Halaman utama. Buka ini. |
| `data.js` | **Semua isi undangan.** Ubah di sini. |
| `gaya.css` | Tampilan (hasil port `boarding-pass.css`). |
| `app.js` | Logika layar, geser, hitung mundur, RSVP. |
| `gambar/` | Foto & galeri contoh (SVG pengganti). |

## Cara pakai

1. Ekstrak zip.
2. Buka `index.html` (klik dua kali).
3. Untuk mengganti isi, edit `data.js` lalu muat ulang halaman.

Tidak perlu install apa pun. Berjalan offline.

## Mengubah data

Semua yang terlihat di undangan berasal dari `data.js`:

```js
window.UNDANGAN = {
  acara: {
    nama1: 'Rani',        // mempelai 1
    nama2: 'Dimas',       // mempelai 2
    tagline: 'The Wedding of',
    quoteTeks: '...',
    mempelai1: { nama, ortu, ig, foto },
    kisah: [{ tahun, judul, teks }],
    galeri: ['gambar/a.jpg', 'gambar/b.jpg'],
    galeriKeterangan: ['Siraman', 'Prewedding'],
    rekening: { bank, nomor, atasNama },
    qris: '',             // isi path gambar QRIS asli
    // ...
  },
  sesi: [{ id, nama, mulai, zona, lokasi, jawaban }],
  tamu: { nama, kategori, kuota, nomorMeja, qrToken },
  ucapan: [{ id, nama, pesan, waktu }],
  musik: null,
};
```

Foto: ganti berkas di `gambar/` atau arahkan `foto`/`galeri` ke URL/path lain.
Bisa juga pakai URL penuh (`https://...`).

## Cara kerja layar

Urutan layar mengikuti aturan template asli: **layar kosong tidak ditampilkan**.

1. **Undangan** (cover) — selalu ada
2. **Mempelai** — selalu ada
3. **Acara** — bila ada `sesi`
4. **Hitung mundur** — bila masih ada sesi di masa depan
5. **Kisah** — bila `kisah` ada isinya
6. **Galeri** — bila `galeri` ada isinya
7. **Amplop** — bila `rekening` / `qris` / `kadoAlamat` terisi
8. **RSVP** — bila ada `sesi`
9. **Ucapan** — bila sudah ada ucapan atau ada `tamu`

Jadi kalau `kisah`, `galeri`, dan amplop dikosongkan, undangan otomatis hanya
menampilkan layar yang relevan.

## Catatan

- **Navigasi**: geser/swipe, tombol `‹ ›`, panah keyboard, atau klik titik di bawah.
- **Landscape** disarankan di HP (muncul ajakan memutar bila masih portrait).
- **RSVP & ucapan** hanya tersimpan selama halaman terbuka (tanpa backend).
  Kirim ucapan akan langsung tampil di daftar sebagai simulasi.
- **QR** di layar RSVP dan QRIS di layar Amplop adalah contoh yang dibuat
  otomatis dari `qrToken`/nama. Untuk QR sungguhan, isi `tamu.qrUrl` atau
  `acara.qris` dengan path gambar.
- Isi `tamu: null` untuk mode undangan umum (tanpa nama tamu & nomor meja).
