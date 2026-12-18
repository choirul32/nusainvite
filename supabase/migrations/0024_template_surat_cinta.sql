-- 0024: daftarkan template Surat Cinta.
--
-- Komponennya sudah ada di app/(publik)/u/_template/surat-cinta.tsx (didaftarkan lewat daftar.ts),
-- jadi barisnya aman masuk katalog yang dibaca bot dan halaman /template.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('surat-cinta', 'Surat Cinta', 'Amplop bersegel lilin dibuka jadi bundel surat: polaroid mempelai, kartu pos, dan balasan surat.', 49000, 4)
on conflict (kode) do nothing;
