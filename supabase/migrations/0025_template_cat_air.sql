-- 0025: daftarkan template Cat Air.
--
-- Komponennya sudah ada di app/u/_template/cat-air.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('cat-air', 'Cat Air', 'Kertas krem dengan sapuan cat air pastel dan rangkaian bunga di setiap pojok.', 49000, 5)
on conflict (kode) do nothing;
