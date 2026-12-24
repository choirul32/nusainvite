-- 0050: template Gerbang Cahaya. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('gerbang-cahaya', 'Gerbang Cahaya', 'Tamu memutar tiga cincin ukiran sampai polanya menyatu dan pintu terbuka. Cahaya kaca patri bergeser dari pagi sampai senja, acara tertulis di balik pintu lengkung, lentera bernama tamu menyala di serambi, dan tiap doa menjadi satu ubin di dinding.', 49000, 27)
on conflict (kode) do nothing;
