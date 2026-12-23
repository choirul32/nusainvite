-- 0036: template Galeri Seni dan lukisan tamu.
--
-- Lukisan disimpan sebagai teks koordinat di baris ucapannya (format: lib/lukisan.ts), jadi ikut
-- tersembunyi atau terhapus bersama ucapannya dan tidak butuh storage.

alter table ucapan add column if not exists lukisan text
  check (length(lukisan) <= 4000 and lukisan ~ '^[a-f][0-9a-z]+([.][a-f][0-9a-z]+)*$');

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('galeri-seni', 'Galeri Seni', 'Tamu menyusuri museum gelap dengan senter sampai menemukan lukisan kalian, lalu lampu menyala. Tamu bisa ikut melukis di buku tamu.', 49000, 13)
on conflict (kode) do nothing;
