-- 0045: template Telaga Teratai. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('telaga-teratai', 'Telaga Teratai', 'Tamu mengusap air telaga saat fajar; riaknya membuka teratai dan koi berenang mengikuti jari. Foto mengapung di air, doa mekar di dalam teratai, dan tamu yang hadir menghanyutkan lentera bertuliskan namanya.', 49000, 22)
on conflict (kode) do nothing;
