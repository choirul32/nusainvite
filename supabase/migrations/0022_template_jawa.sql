-- 0022: daftarkan template Jawa Klasik.
--
-- Komponennya sudah ada di app/u/_template/jawa.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('jawa', 'Jawa Klasik', 'Nuansa keraton: marun, krem, dan emas dengan gunungan dan joglo.', 49000, 2)
on conflict (kode) do nothing;
