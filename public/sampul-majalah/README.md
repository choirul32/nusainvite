# Template Sampul Majalah — HTML mandiri

Undangan bergaya **sampul majalah**: merah bata, hitam, dan putih. Nama mempelai pertama
setebal judul majalah dan sebagian tertutup kepala mereka; nama kedua berada di depan foto.

Semua gaya dan skrip ada di `index.html`. Font di `font/`, foto di `foto/`.
Tidak butuh build atau server. Dibuka di situs lewat `/sampul-majalah`.

## Halaman

0. **Sampul**: label alamat berisi nama tamu, tombol "Buka majalah" membalik sampul dan menyalakan musik.
1. **Pembuka**: foto berdua, kalimat undangan, daftar isi.
2. **Mempelai**: dua potret, orang tua, Instagram.
3. **Waktu dan tempat**: kartu Akad, Resepsi, Lokasi (Google Calendar dan Maps).
4. **Hitung mundur** dan busana tamu.
5. **Wawancara**: kisah cinta dalam bentuk tanya jawab.
6. **Galeri**: 5 foto, diketuk untuk memperbesar (geser atau tombol panah).
7. **Kartu langganan**: RSVP per sesi, jumlah orang, ucapan.
8. **Surat pembaca** (ucapan), **Tanda kasih** (rekening dan alamat kado), sampul belakang.

## Parameter URL

| Parameter | Efek |
| --- | --- |
| `?to=Nama` (atau `?kepada=`) | Nama tamu di label sampul, kalimat undangan, dan form RSVP. |
| `?mode=umum` | Undangan umum: form RSVP dan ucapan dikunci. |

## Mengganti isi

- **Foto sampul**: `pria-potong.webp` dan `wanita-potong.webp` harus berlatar transparan dan
  sudah hitam putih. Foto lain di `foto/` foto biasa; timpa dengan nama yang sama.
- **Nama di sampul**: `.satu` dan `.dua`. Ukuran pas untuk 5 huruf; nama lebih panjang perlu
  `font-size` lebih kecil di `.mag h1` dan `.dua`.
- **Warna**: `--merah` dan `--tua` di `:root`.
- **Tanggal**: `target` di skrip, tautan Google Calendar (waktu UTC), dan teks tanggal.

## Catatan teknis

- Font lokal karena CSP situs: Abril Fatface dan Instrument Sans (lisensi OFL).
- Musik dibuat lewat Web Audio, tanpa berkas mp3. Berhenti saat tab disembunyikan.
- Isi dari tamu selalu ditulis lewat `textContent`. RSVP dan ucapan masih demo di browser
  (`localStorage`, kunci `sampul-majalah:*`), belum tersambung ke server.
- `prefers-reduced-motion`: animasi dimatikan.
- Foto demo sama dengan template Surat Cinta (`public/surat-cinta/foto/`).
