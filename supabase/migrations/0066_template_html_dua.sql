-- 0066: template HTML (docs/product/prototipe-20.md). Memakai data yang sama dengan template lain, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('laut-dalam', 'Laut Dalam', 'Tamu menarik jangkar dan menyelam dari permukaan sampai laut gelap. Namanya menyala dari titik-titik plankton.', 49000, 54),
  ('layang-layang', 'Layang-Layang', 'Tamu menarik benang sampai layang-layang berinisial kalian naik ke langit senja, lalu merakit layangnya sendiri.', 49000, 55),
  ('lipat-origami', 'Lipatan Kertas', 'Kertas terlipat rapat dibuka tamu lipatan demi lipatan. Konfirmasi hadirnya berubah menjadi bangau kertas.', 49000, 56),
  ('bunga-garis', 'Satu Garis', 'Satu garis tinta menumbuhkan bunga dari awal sampai akhir undangan. Tamu menggambar garisnya dan bunga ikut tumbuh.', 49000, 57),
  ('huruf-besar', 'Huruf Besar', 'Huruf-huruf nama kalian berjatuhan. Tamu melemparnya sampai tersusun menjadi poster huruf raksasa.', 49000, 58),
  ('ubin-kinetik', 'Ubin Kinetik', 'Ratusan ubin geometris berputar saat diusap sampai inisial kalian terbentuk. Tiap doa menjadi satu ubin.', 49000, 59),
  ('aurora-utara', 'Aurora', 'Tamu mengusap langit gelap sampai aurora menyala di atas gunung es dan nama kalian berpendar.', 49000, 60),
  ('komik-cinta', 'Komik Kita', 'Halaman komik dibuka dari sudutnya. Undangan bercerita lewat panel, balon kata, dan efek bunyi.', 49000, 61)
on conflict (kode) do nothing;
