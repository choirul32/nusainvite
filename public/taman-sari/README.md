# Aset template Taman Sari

Dipakai `app/(publik)/u/_template/taman-sari/`. Demo HTML mandiri yang lama sudah dihapus; `/taman-sari` dialihkan ke `/demo/taman-sari`.

- `font/`: Bellefair dan Mulish (lisensi OFL), lokal karena CSP situs.
- `gambar/`: ilustrasi gouache dibuat dengan AI (Astrocade), 2026-12-23.
  `dinding.webp` (potongan kandidat gapura) dan `air.webp` (derau) adalah ubin tanpa sambungan.
- `bingkai.webp` (704x987) berlubang di x 139..564, y 125..881. Ukuran itu dipakai `gapura.tsx` dan `Potret` di `bagian.tsx`.
- Letak lampu istana ada di `LAMPU` (`air.ts`); ubah bila `istana.webp` diganti.
