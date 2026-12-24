-- 0057: template Taman Seribu Sudut. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('taman-kubis', 'Taman Seribu Sudut', 'Lukisan cat minyak abstrak yang terpecah menjadi puluhan bidang bersudut. Tamu menyapunya sampai terlihat dua wajah, lalu bidang yang sama menyusun diri menjadi jendela, buket, burung, rumah, dan gitar saat digulir. Nama tamu yang hadir diwarnai di kanvas, tiap doa mengisi satu bidang lukisan pohon, dan tamu bisa membuat lukisannya sendiri.', 49000, 34)
on conflict (kode) do nothing;
