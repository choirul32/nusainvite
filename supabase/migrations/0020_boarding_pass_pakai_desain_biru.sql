-- 0020: desain biru menggantikan tampilan template `boarding-pass` lama.
--
-- Kode `boarding-pass` tetap kanonik: dipakai default proyek, form admin, dan order lama.
-- Komponennya sekarang desain biru (app/u/_template/boarding-pass.tsx). Kode lama `biru`
-- tetap dirender lewat alias registry, jadi undangan yang sudah terbit tidak rusak.
-- Baris `biru` dipensiunkan dari katalog supaya tidak ada dua paket dengan desain sama.

update templates set aktif = false where kode = 'biru';

update templates
   set demo_url = replace(demo_url, '/boarding-pass', '/biru-senja')
 where kode = 'boarding-pass' and demo_url like '%/boarding-pass%';

update templates set urutan = 0 where kode = 'boarding-pass';
update templates set urutan = 1 where kode = 'bunga';
