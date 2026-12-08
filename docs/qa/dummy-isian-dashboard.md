# Dummy isian dashboard — untuk uji manual

Semua nilai di bawah sudah terisi dan konsisten satu cerita (Rani & Dimas).
Tinggal salin ke form dashboard. Urutan bagian = urutan tab yang perlu diisi.

- Dashboard: https://nusainvite.vercel.app/dasbor
- Masuk: `/masuk` di @NusaInviteBot → tempel kode 8 karakter
- Batas panjang kolom dicantumkan supaya tidak ditolak form

---

## 0. Buat undangan (`/dasbor/undangan/baru`)

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Nama klien / pemesan | `Rani Anggraini` | 80 |
| Nomor WhatsApp klien (opsional) | `081234567890` | 20 |
| Nama mempelai 1 | `Rani` | 60 |
| Nama mempelai 2 | `Dimas` | 60 |
| Template | `Biru Senja` | — |

> Order otomatis dibuat dengan status **menunggu bayar** (Rp49.000).
> Undangan baru tampil ke tamu setelah lunas → klien setuju → terbitkan.

---

## 1. Tab Acara

### Detail acara

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Nama mempelai 1 | `Rani` | 60 |
| Nama mempelai 2 | `Dimas` | 60 |
| Batas ubah RSVP (WIB) | `2027-02-13T23:59` | datetime-local |

### Sesi acara

Minimal satu sesi sebelum bisa terbit.

| Nama sesi | Waktu (WIB) | Lokasi |
| --- | --- | --- |
| `Akad nikah` | `2027-02-20T09:00` | `Masjid Al-Ikhlas` |
| `Resepsi` | `2027-02-20T18:00` | `Gedung Serbaguna Melati` |

> Sesi ketiga (opsional, untuk uji daftar panjang): `Ngunduh mantu` · `2027-02-27T10:00` · `Kediaman Bapak Sutrisno`

---

## 2. Tab Mempelai & teks

### Pasangan

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Nama mempelai 1 | `Rani Anggraini, S.Pd.` | 80 |
| Nama mempelai 2 | `Dimas Pratama, S.Kom.` | 80 |
| Orang tua mempelai 1 | `Putri Bapak Sutrisno & Ibu Wati` | 120 |
| Orang tua mempelai 2 | `Putra Bapak Heri & Ibu Lestari` | 120 |
| Instagram mempelai 1 | `@rani` | 40 |
| Instagram mempelai 2 | `@dimas` | 40 |

### Teks undangan

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Tagline | `The Wedding of` | 60 |
| Kutipan pembuka | `Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan.` | 300 |
| Sumber kutipan | `QS. Ar-Rum: 21` | 80 |
| Dress code | `Batik / earth tone` | 80 |
| Tautan Google Maps | `https://maps.app.goo.gl/contoh123` | — |
| Tautan siaran langsung | `https://youtube.com/live/contoh` | — |
| Protokol / catatan tamu | `Mohon datang 15 menit lebih awal.` | 400 |
| Parkir | `Parkir tersedia di sisi timur gedung.` | 200 |
| Kalimat penutup | `Terima kasih atas doa dan kehadiran Anda.` | 200 |

### Turut mengundang (satu per baris, maks 10)

```text
Keluarga Bapak Sutrisno
Keluarga Bapak Heri
Keluarga Bapak Hartono
```

### Kisah (maks 4)

| # | Tahun | Judul | Teks |
| --- | --- | --- | --- |
| 1 | `2020` | `Pertama bertemu` | `Di acara kampus.` |
| 2 | `2021` | `Mulai dekat` | `Sering belajar bareng sampai larut.` |
| 3 | `2024` | `Lamaran` | `Di rumah keluarga.` |
| 4 | `2026` | `Menikah` | `Alhamdulillah, kami menikah.` |

> Batas: tahun 10, judul 60, teks 240.

### Foto (opsional)

| Slot | Saran berkas |
| --- | --- |
| Foto sampul (layar pembuka) | `sampul.jpg` — potret/kotak, ≤ 3,5 MB |
| Foto mempelai 1 | `rani.jpg` — wajah jelas, akan dipotong bulat |
| Foto mempelai 2 | `dimas.jpg` — wajah jelas, akan dipotong bulat |

Tipe: JPG / PNG / WebP. Perlu `SUPABASE_SERVICE_ROLE_KEY` aktif di server.

---

## 3. Tab Galeri

Maksimal **6 foto**. Satu foto per simpan.

| # | Berkas | Keterangan | Batas ket. |
| --- | --- | --- | --- |
| 1 | `galeri-1.jpg` | `Siraman` | 60 |
| 2 | `galeri-2.jpg` | `Prewedding` | 60 |
| 3 | `galeri-3.jpg` | `Keluarga` | 60 |

> Foto pertama tidak otomatis menjadi sampul — atur sampul di tab Mempelai.

---

## 4. Tab Amplop digital

### Rekening

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Nama bank / e-wallet | `BCA` | 30 |
| Nomor rekening | `1234567890` | 30 |
| Atas nama | `Rani Anggraini` | 60 |
| Alamat kirim kado (opsional) | `Jl. Melati No. 7, Bandung` | 240 |

### QRIS

Unggah `qris.png` (satu gambar per undangan). Tanpa QRIS, tamu hanya melihat rekening bank.

> Kosongkan semua kolom rekening lalu simpan untuk menghapus bagian amplop.

---

## 5. Tab Musik (opsional)

| Kolom | Isi dummy | Batas |
| --- | --- | --- |
| Berkas musik | `lagu.mp3` | ≤ 4 MB |
| Label | `Akustik — Nadin Amizah` | 80 |

> Musik baru berlaku untuk tamu setelah undangan diterbitkan ulang.

---

## 6. Tab Tamu

Isi minimal 3 tamu untuk menguji RSVP, kuota, dan nomor meja.

| Nama tamu | Kategori | Kuota | Nomor meja | Batas nama |
| --- | --- | --- | --- | --- |
| `Budi Santoso` | `Keluarga` | 2 | `Meja 7` | 120 |
| `Sari Wulandari` | `Teman kantor` | 1 | `Meja 3` | 120 |
| `Andi Pratama` | `Sahabat` | 4 | `Meja 1` | 120 |

Batas kategori 60, kuota 1–20 (default 2), nomor meja 20.

---

## 7. Ucapan

Tidak perlu diisi — muncul otomatis setelah tamu mengirim lewat undangan.
Untuk menguji tanpa menunggu: buka tautan tamu, isi ucapan, kirim, lalu cek tab ini.

---

## Alur uji singkat

1. **Buat undangan** (bagian 0) → catat nomor order `NI-XXXXX`
2. Isi **Acara** (bagian 1) — nama + minimal 1 sesi
3. Isi **Mempelai & teks** (bagian 2)
4. (Opsional) **Galeri**, **Amplop**, **Musik**
5. Tambah **Tamu** (bagian 6)
6. Tandai order **lunas** — `/lunas NI-XXXXX` di bot (sebagai admin)
7. **Terbitkan** — tombol terbit / `/terbit`
8. Buka tautan tamu dari tab Tamu → uji RSVP hadir 2 orang → QR muncul
9. Scan QR di tab Check-in, lalu scan lagi untuk uji "sudah check-in"
10. Kirim ucapan dari halaman tamu → cek tab Ucapan

## Yang perlu dicek saat uji

- [ ] Undangan sebelum lunas tidak bisa dibuka tamu
- [ ] Sebelum terbit, tamu melihat halaman "belum tersedia"
- [ ] Kuota RSVP dihormati (tamu kuota 1 tidak bisa pilih 2 orang)
- [ ] Nomor meja tampil di tiket
- [ ] Ganti template (`boarding-pass` / `biru` / `bunga`) tampil beda
- [ ] Undangan dengan galeri kosong tidak menampilkan halaman galeri
- [ ] Ucapan tamu muncul di halaman undangan, bukan hanya di dashboard
