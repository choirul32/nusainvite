-- 0052: template Kebun Senja. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('kebun-senja', 'Kebun Senja', 'Tamu menggeser pintu lumbung sampai cahaya sore masuk ke meja jamuan. Foto dijepit di tali, kisah dijahit jadi selimut perca, doa digantung di pohon, dan kartu nama tamu yang hadir diletakkan di piringnya. Sambil menunggu, ia menuang limun, memanggang roti, dan menata meja.', 49000, 29)
on conflict (kode) do nothing;
