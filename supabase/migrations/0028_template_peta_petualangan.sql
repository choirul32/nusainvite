-- 0028: daftarkan template Peta Petualangan.
--
-- Komponennya sudah ada di app/u/_template/peta-petualangan.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('peta-petualangan', 'Peta Petualangan', 'Gulungan peta bersegel dibuka, jejak tergambar sampai kastil, lalu tiap bagian undangan menjadi stage game dengan cap checkpoint dan XP.', 49000, 8)
on conflict (kode) do nothing;
