# Style Guide — Undangan Boarding Pass

Diekstrak 2 Des 2026 dari 12 layar desain di `docs/design/mini-app/`.

## Token warna

| Token | Nilai | Pakai |
| --- | --- | --- |
| --tinta | #14233B | teks utama, garis boarding pass |
| --tinta-2 | #55617A | teks sekunder |
| --garis | #C9D0E0 | border, pemisah |
| --kertas | #FAF9F5 | latar halaman |
| --krem | #F4F1EA | kartu boarding pass, blok informasi |
| --amber | #F2A93B | aksen utama, status "Hadir"/"Berhasil" |
| --hijau-lembut | #D5EBDD | latar status positif |
| --terakota | #B4533C | status "Tidak"/"Ditolak" |
| --terakota-lembut | #F6DAD3 | latar status negatif |
| --kuning-lembut | #FCEBC9 | status "Belum jawab" |

## Tipografi

- Satu keluarga: **Space Grotesk** (400, 500, 700). Fallback `system-ui, sans-serif`.
- H1 28 px / 700, H2 16 px / 700, body 14–15 px, label 12 px dengan letter-spacing 0.04em.
- Angka besar (jumlah tamu, orang hadir) memakai tabular-nums agar tidak bergeser.

## Komponen

- **Kartu boarding pass**: sudut 14–16 px, border 1 px --garis, latar --krem, garis putus-putus vertikal sebagai pemisah stub.
- **Pill status**: Hadir = --hijau-lembut/--tinta; Tidak = --terakota-lembut/--terakota; Belum = --kuning-lembut.
- **Tombol utama**: latar --tinta, teks putih, radius 10 px, tinggi 44 px (target sentuh).
- **Geser konfirmasi**: track --kertas, knob --amber; wajib ada tombol alternatif "Tidak bisa hadir" dan "Konfirmasi hadir" untuk aksesibilitas.
- **Navigasi Mini App**: tab bawah 4 item (Ringkasan, Tamu, Check-in, Acara), ikon 20 px, label 10 px.

## Aturan

- Bahasa Indonesia santai-profesional; sapaan "kamu" untuk pemilik/petugas, "Anda" untuk tamu.
- Semua status memakai teks, bukan hanya warna (buta warna).
- Kontras teks minimal 4.5:1; --tinta-2 di --kertas lolos (5.9:1).
- Halaman tamu: satu layar utama, tanpa scroll horizontal, tombol minimal 44×44 px.
