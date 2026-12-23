-- 0034: daftarkan template Taman Sari.
--
-- Komponennya sudah ada di app/(publik)/u/_template/taman-sari.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('taman-sari', 'Taman Sari', 'Masuk lewat gapura ke kolam keraton saat senja. Setiap doa tamu menjadi lilin yang mengapung di air.', 49000, 11)
on conflict (kode) do nothing;
