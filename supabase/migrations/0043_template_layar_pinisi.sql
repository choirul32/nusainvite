-- 0043: template Bugis Layar Pinisi. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('layar-pinisi', 'Bugis Layar Pinisi', 'Tamu menarik tali sampai ketujuh layar sutra pinisi naik, lalu kapal melaju di laut bunga saat senja. Jadwal berdiri di balik gerbang walasuji, dan tamu yang hadir mendapat panji bertuliskan namanya.', 49000, 20)
on conflict (kode) do nothing;
