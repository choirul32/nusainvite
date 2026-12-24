-- 0054: template Rasi Kita. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('rasi-kita', 'Rasi Kita', 'Tamu mengusap bintang sampai garisnya membentuk kedua mempelai, lalu langit pecah menjadi prisma. Foto berputar di prisma kristal, tiap momen kisah menjadi satu rasi, nama tamu yang hadir ditulis dengan bintang, dan doa jatuh sebagai bintang yang bisa ditangkap.', 49000, 31)
on conflict (kode) do nothing;
