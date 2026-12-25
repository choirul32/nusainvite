-- 0065: template HTML (docs/product/prototipe-20.md). Memakai data yang sama dengan template lain, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('koran-pagi', 'Koran Pagi', 'Koran terlipat dibuka tamu dan pernikahan kalian menjadi berita utama, lengkap dengan agenda, iklan baris, dan teka-teki.', 49000, 42),
  ('obrolan-hp', 'Obrolan Kita', 'Undangan berupa percakapan. Tamu membuka notifikasi, membaca obrolan kalian berdua, lalu membalas untuk hadir.', 49000, 43),
  ('kaset-kita', 'Kaset Kita', 'Tamu memasukkan kaset ke pemutar. Tiap bagian undangan menjadi satu lagu, dan nama tamu ditulis di labelnya.', 49000, 44),
  ('empat-musim', 'Empat Musim', 'Tamu mengusap embun beku di jendela, lalu satu lembah berganti musim sepanjang undangan sampai kembali bersemi.', 49000, 45),
  ('terminal-cinta', 'Terminal Cinta', 'Undangan berupa layar perintah untuk pasangan yang akrab dengan komputer. Isinya tetap mudah dibaca siapa saja.', 49000, 46),
  ('kampung-piksel', 'Kampung Piksel', 'Gim piksel berlatar kampung. Kalian berdua berjalan menyusuri jalan desa mengikuti guliran tamu.', 49000, 47),
  ('tirai-manik', 'Tirai Manik', 'Tamu menyibak tirai manik yang berayun dan bergemerincing. Namanya kemudian dirangkai dari butir manik.', 49000, 48),
  ('neon-hujan', 'Neon Hujan', 'Rantai saklar ditarik, papan neon menyala, dan nama kalian berpendar di gang kota sesudah hujan.', 49000, 49),
  ('taman-pasir', 'Taman Pasir', 'Tamu menggaruk pasir dengan jari sampai nama kalian terukir. Alur pasirnya berganti di tiap bagian.', 49000, 50),
  ('gelombang-janji', 'Gelombang Janji', 'Tamu menahan jari dan garis-garis bergetar sampai membentuk nama kalian. Tiap tamu punya gelombangnya sendiri.', 49000, 51),
  ('kota-isometrik', 'Kota Kita', 'Satu balok dijatuhkan tamu dan kota mungil tumbuh sepanjang undangan, dari pagi sampai lampunya menyala.', 49000, 52),
  ('kartu-pos', 'Kartu Pos', 'Pita ditarik dan setumpuk kartu pos tersebar. Tiap kartu bisa dibalik, dan tamu membalas dengan kartunya sendiri.', 49000, 53)
on conflict (kode) do nothing;
