-- 0058: template Menara Emas. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('menara-emas', 'Menara Emas', 'Tamu menarik tuas lift hotel dan naik ke atap tempat kalian berdiri, lalu turun lantai demi lantai. Tiap lantai punya pintu berukir sendiri: hitung mundur dari angka lipat, foto di sekat berengsel, nama tamu digurat di pelat kuningan, dan doa tersimpan di kotak surat.', 49000, 35)
on conflict (kode) do nothing;
