-- 0053: template Malam Perdana. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('malam-perdana', 'Malam Perdana', 'Tamu menyobek karcis, tirai bioskop terbuka, dan foto kalian diputar sebagai trailer. Potret menjadi poster film, kisah menjadi papan cerita, galeri menjadi pita film, dan nama tamu yang hadir menyala di papan. Ada mesin popcorn, papan klaket, dan proyektor.', 49000, 30)
on conflict (kode) do nothing;
