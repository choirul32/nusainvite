-- 0027: daftarkan template Pagelaran Wayang.
--
-- Komponennya sudah ada di app/u/_template/pagelaran-wayang.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('pagelaran-wayang', 'Pagelaran Wayang', 'Blencong dinyalakan, gunungan menyibak, dua wayang kulit bertemu, lalu pendopo berlentera menampilkan jadwal acara mengikuti gulir.', 49000, 7)
on conflict (kode) do nothing;
