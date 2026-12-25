-- 0063: template Lukisan Lama. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('lukisan-lama', 'Lukisan Lama', 'Tamu membersihkan pernis kusam dengan kapas sampai warna bunganya menyala, lalu rangkaiannya menyibak dan kalian muncul. Di tiap bagian bunga lukisannya tumbuh keluar dari bingkai bersepuh. Nama tamu diukir di pelat kuningan, tiap doa sehelai kelopak bernama, dan tamu bisa memulihkan satu lukisan sendiri.', 49000, 40)
on conflict (kode) do nothing;
