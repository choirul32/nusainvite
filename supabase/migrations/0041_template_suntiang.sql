-- 0041: template Minang Suntiang. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('suntiang', 'Minang Suntiang', 'Tamu mengusap layar untuk menanam bunga emas suntiang, lalu rumah gadang dan marawa naik di belakang kalian. Seluruh gambarnya bergaya sulaman sutra; tamu yang hadir menjadi bunga terakhir di puncaknya.', 49000, 18)
on conflict (kode) do nothing;
