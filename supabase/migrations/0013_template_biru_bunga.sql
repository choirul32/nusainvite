-- 0013: daftarkan template yang komponennya sudah ada.
--
-- Baris template hanya boleh masuk katalog SETELAH komponen rendernya tersedia, karena
-- `/template` di bot membaca tabel ini untuk dijual. Migrasi 0011 sengaja menunda baris
-- biru/bunga; sekarang komponennya ada di app/u/_template/{biru,bunga}.tsx.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('biru',  'Biru Senja',   'Nuansa terang dan bergerak, geser per layar.',        49000, 1),
  ('bunga', 'Bunga Klasik', 'Tipografi serif, palet krem dan terakota, tenang.',   49000, 2)
on conflict (kode) do nothing;

update templates set urutan = 0 where kode = 'boarding-pass';
