-- 0049: template Pasar Malam Bunga. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('pasar-malam', 'Pasar Malam Bunga', 'Tamu menarik tuas dan lampu pasar malam menyala. Potret berputar bersama komidi putar, foto naik bianglala, kisah dibawa kereta mini, dan nama tamu yang hadir menyala di papan lampu. Ada lempar gelang, pancing bebek, dan mesin capit.', 49000, 26)
on conflict (kode) do nothing;
