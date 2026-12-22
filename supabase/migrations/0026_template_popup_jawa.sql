-- 0026: daftarkan template Pop-up Jawa.
--
-- Komponennya sudah ada di app/u/_template/popup-jawa.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('popup-jawa', 'Pop-up Jawa', 'Amplop bersegel lalu diorama cat air sawah, pendopo, dan pengantin Jawa yang berdiri seperti buku pop-up.', 49000, 6)
on conflict (kode) do nothing;
