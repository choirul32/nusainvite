-- 0020: daftarkan Tiket Konser setelah komponen rendernya ada.
--
-- Aturannya sama seperti 0013: baris katalog hanya boleh masuk setelah template bisa
-- dirender, karena `/template` di bot membaca tabel ini untuk dijual. Komponennya ada di
-- app/u/_template/tiket-konser.tsx (demo mandiri tetap hidup di public/tiket-konser).

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('tiket-konser', 'Tiket Konser', 'Sampul tiket VIP yang disobek, hitung mundur showtime, dan galeri bergaya panggung.', 49000, 3)
on conflict (kode) do nothing;

update templates set urutan = 0 where kode = 'boarding-pass';
