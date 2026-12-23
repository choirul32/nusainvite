-- 0035: daftarkan template Poster Tur.
--
-- Komponennya sudah ada di app/(publik)/u/_template/poster-tur.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('poster-tur', 'Poster Tur', 'Tamu menyablon poster kalian sendiri: tinta merah, lalu hitam. Ucapan menjadi stiker di dinding.', 49000, 12)
on conflict (kode) do nothing;
