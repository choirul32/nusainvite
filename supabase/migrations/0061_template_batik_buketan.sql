-- 0061: template Batik Buketan. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('batik-buketan', 'Batik Buketan', 'Kain putih bergaris malam dicelup tamu sampai buketnya berwarna. Di tiap bagian warna kain meresap turun mengikuti guliran, foto dijemur di gawangan bambu, nama tamu dibatik huruf demi huruf, dan tiap doa mewarnai satu bunga. Tamu juga bisa mencolet kainnya sendiri.', 49000, 38)
on conflict (kode) do nothing;
