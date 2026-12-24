-- 0046: template Ladang Matahari. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('ladang-matahari', 'Ladang Matahari', 'Tamu menarik matahari naik dari balik bukit sampai seluruh ladang mendongak dan mekar. Hitung mundurnya tersusun dari biji bunga matahari, foto dijemur di tali bunga, dan doa tamu terbang sebagai benih dandelion.', 49000, 23)
on conflict (kode) do nothing;
