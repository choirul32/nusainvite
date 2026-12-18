-- 0023: daftarkan template Tiket Konser.
--
-- Komponennya sudah ada di app/(publik)/u/_template/tiket-konser.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('tiket-konser', 'Tiket Konser', 'Undangan sebagai tiket konser: tirai panggung, tiket disobek, lampu sorot, dan setlist acara.', 49000, 3)
on conflict (kode) do nothing;
