-- 0032: nama dan deskripsi katalog template `jawa` mengikuti desain ulang "Prosesi Jawa".
--
-- Kode `jawa` tetap, jadi undangan yang sudah terbit otomatis memakai desain baru.

update templates
   set nama = 'Prosesi Jawa',
       deskripsi = 'Tirai janur disibak, lalu tamu mengikuti prosesi adat dari siraman sampai sungkeman dalam gaya cap batik.'
 where kode = 'jawa';
