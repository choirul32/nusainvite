-- 0055: template Tinta Pualam. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('tinta-pualam', 'Tinta Pualam', 'Tamu menarik tinta di atas air sampai uratnya mengalir, lalu sisir turun dan nama kalian terkumpul dari tintanya. Tiap bagian memakai pola marmer yang berbeda, doa tamu menjadi urat di satu lembar bersama, dan tamu bisa membuat lalu menyimpan lembar marmernya sendiri.', 49000, 32)
on conflict (kode) do nothing;
