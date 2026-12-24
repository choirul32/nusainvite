-- 0039: template Sunda "Payung Geulis". Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('payung-geulis', 'Sunda Payung Geulis', 'Payung lukis Tasikmalaya diputar tamu sampai mekar, lalu sawer jatuh dan kalian berdiri di depannya. Tamu yang hadir mendapat payung bertuliskan namanya.', 49000, 16)
on conflict (kode) do nothing;
