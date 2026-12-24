-- 0047: template Rimba Anggrek. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('rimba-anggrek', 'Rimba Anggrek', 'Tamu menyibak tiga lapis tirai daun sampai air terjun terlihat. Foto tersusun menjadi lorong ke dalam hutan, tiap doa dibawa seekor kupu-kupu, dan nama tamu yang hadir tergantung di antara anggrek.', 49000, 24)
on conflict (kode) do nothing;
