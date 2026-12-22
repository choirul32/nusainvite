-- 0029: stiker ucapan + daftarkan template Rapor Cinta.
--
-- ucapan.stiker berisi "jenis:x:y" (lihat lib/stiker.ts); null untuk ucapan dari template lain
-- dan ucapan lama. Kolom opsional, jadi aman dijalankan sebelum kode baru aktif.

alter table ucapan add column if not exists stiker text
  check (stiker ~ '^[a-z]{1,12}:[0-9]{1,2}:[0-9]{1,2}$');

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('rapor-cinta', 'Rapor Cinta', 'Sampul rapor dibuka, lalu undangan berupa buku tulis: foto dulu dan sekarang, ulangan harian, papan tulis hitung mundur, dan stiker ucapan yang ditempel tamu.', 49000, 9)
on conflict (kode) do nothing;
