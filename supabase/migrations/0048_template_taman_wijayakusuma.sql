-- 0048: template Taman Wijayakusuma. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('taman-wijayakusuma', 'Taman Wijayakusuma', 'Tamu mengumpulkan kunang-kunang dengan jari sampai wijayakusuma mekar di bawah bulan purnama. Foto menyala di dalam lampion, dan kunang-kunang menuliskan nama tamu yang hadir dengan cahaya.', 49000, 25)
on conflict (kode) do nothing;
