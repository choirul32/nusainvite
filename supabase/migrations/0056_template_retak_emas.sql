-- 0056: template Retak Emas. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('retak-emas', 'Retak Emas', 'Keping porselen berserakan di atas kain. Tiap keping yang disambung tamu dialiri emas, lalu bidangnya utuh dan kalian muncul di depannya. Foto menjadi mozaik, kisah mengikuti retak emas yang merambat turun, dan nama tamu yang hadir terisi emas.', 49000, 33)
on conflict (kode) do nothing;
