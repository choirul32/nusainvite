-- 0030: daftarkan template Diorama Kertas.
--
-- Komponennya sudah ada di app/(publik)/u/_template/diorama-kertas.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('diorama-kertas', 'Diorama Kertas', 'Lorong diorama kertas potong 3D: tiap usapan menembus gerbang ke adegan berikutnya, lalu masuk ke halaman undangan berbab.', 49000, 10)
on conflict (kode) do nothing;
