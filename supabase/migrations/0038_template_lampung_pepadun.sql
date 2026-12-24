-- 0038: template Lampung Pepadun "Kain Tapis". Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('lampung-pepadun', 'Lampung Pepadun', 'Kain tapis tersulam benang emas lalu tersibak: penari dan payung adat masuk, siger bersinar, dan kalian berdiri di bawahnya. Nama tamu yang hadir ikut disulam di kain kalian.', 49000, 15)
on conflict (kode) do nothing;
