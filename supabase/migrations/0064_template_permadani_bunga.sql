-- 0064: template Permadani Bunga. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('permadani-bunga', 'Permadani Bunga', 'Tamu menarik teropong menyilang benang dan permadani seribu bunga menenun dirinya baris demi baris sampai kalian muncul. Tiap bagian menenun kainnya saat digulir, hewan tenunnya menyapa saat diketuk, nama tamu ditenun di papan, tiap doa menjadi satu bunga, dan tamu bisa menenun pola sendiri.', 49000, 41)
on conflict (kode) do nothing;
