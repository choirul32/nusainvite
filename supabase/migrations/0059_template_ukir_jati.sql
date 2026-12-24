-- 0059: template Ukir Jati. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('ukir-jati', 'Ukir Jati', 'Tamu memahat papan jati dengan jarinya sampai menjadi sepasang pintu ukir yang terbuka. Tiap bagian punya ukirannya sendiri dan cahayanya bergeser saat digulir: kisah terpahat di panel relief, foto di relung ukir, nama tamu dipahat huruf demi huruf, dan doa menjadi daun di pohon ukir. Tamu juga bisa mengukir dan menyepuh satu panel.', 49000, 36)
on conflict (kode) do nothing;
