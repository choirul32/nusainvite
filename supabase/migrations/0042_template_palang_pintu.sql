-- 0042: template Betawi Palang Pintu. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('palang-pintu', 'Betawi Palang Pintu', 'Jawara menjaga pintu dan melempar pantun; tamu membalas, petasan renceng meledak, lalu ondel-ondel menyambut. Bergaya label petasan lawas, lengkap dengan arak-arakan dan roti buaya bernama tamu.', 49000, 19)
on conflict (kode) do nothing;
