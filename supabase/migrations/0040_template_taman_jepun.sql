-- 0040: template Bali Taman Jepun. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('taman-jepun', 'Bali Taman Jepun', 'Kuncup jepun ditahan sampai mekar, menara terbelah menjadi candi bentar, dan tamu masuk ke taman bergaya lukisan Ubud. Nama tamu yang hadir tergores di daun lontar.', 49000, 17)
on conflict (kode) do nothing;
