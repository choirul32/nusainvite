-- 0044: template Rumah Kaca Mawar. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('rumah-mawar', 'Rumah Kaca Mawar', 'Tamu menyiram pintu rumah kaca dengan gembor sampai mawar merambat dan mekar. Di dalamnya ada jam yang kelopaknya gugur tiap detik, foto di balik kaca berembun, dan pot mawar bertuliskan nama tamu yang hadir.', 49000, 21)
on conflict (kode) do nothing;
