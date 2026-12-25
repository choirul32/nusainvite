-- 0062: template Herbarium. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('herbarium', 'Herbarium', 'Tamu memutar mur alat pengepres, papan dan kertasnya tersibak, lalu bunga pres menyusun nama kalian. Tiap bagian selembar spesimen yang menyala tembus cahaya saat digulir. Nama tamu dijahit di label koleksi, tiap doa setangkai bunga di kantong kertas, dan tamu bisa mempres buketnya sendiri.', 49000, 39)
on conflict (kode) do nothing;
