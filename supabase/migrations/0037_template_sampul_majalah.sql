-- 0037: template Sampul Majalah. Foto tanpa latar (potong_mempelai1/2) disimpan di draft_config, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('sampul-majalah', 'Sampul Majalah', 'Majalah terbungkus plastik yang disobek tamu. Nama kalian tampil raksasa di belakang foto, halamannya dibalik satu per satu, dan tamu bisa membuat sampulnya sendiri.', 49000, 14)
on conflict (kode) do nothing;
