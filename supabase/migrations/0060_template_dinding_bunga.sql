-- 0060: template Dinding Bunga. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('dinding-bunga', 'Dinding Bunga', 'Tamu mengelupas kertas dinding cetak balok sampai kalian terlihat di balik tiga lapis motif bunga. Tiap bagian memakai kertas lain dan bunganya terangkat dari cetakan saat digulir. Kisah terbuka dari gulungan, foto tergantung di dinding, nama tamu dicetak huruf demi huruf, dan doa menjadi potongan kertas di papan contoh. Tamu juga bisa mencetak kertas dindingnya sendiri.', 49000, 37)
on conflict (kode) do nothing;
