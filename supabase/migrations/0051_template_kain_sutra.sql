-- 0051: template Kain Sutra. Memakai foto tanpa latar p1/p2 bila ada, tanpa kolom baru.

insert into templates (kode, nama, deskripsi, harga, urutan) values
  ('kain-sutra', 'Kain Sutra', 'Tamu mencubit selubung sutra bersulam dan menariknya sampai jatuh, lalu nama kedua mempelai terlihat. Pita berenda mengalir di sepanjang undangan, tiap foto tersingkap dari balik kain, nama tamu yang hadir disulam benang demi benang, dan doa tersimpan di amplop.', 49000, 28)
on conflict (kode) do nothing;
