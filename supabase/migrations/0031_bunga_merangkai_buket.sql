-- 0031: nama dan deskripsi katalog template `bunga` mengikuti desain ulang "Merangkai Buket".
--
-- Kode `bunga` tetap, jadi undangan yang sudah terbit otomatis memakai desain baru.

update templates
   set nama = 'Merangkai Buket',
       deskripsi = 'Kertas bungkus dibuka, tiap bagian menambah bunga ke buket, lalu tamu mengikat pitanya saat konfirmasi hadir.'
 where kode = 'bunga';
