/* Data tetap template Prosesi Jawa: makna tiap prosesi dan ukuran berkas ilustrasi di /jawa/.
   Maknanya umum, sengaja tidak menyatakan pasangan menjalankan prosesi itu. */

export type Kunci = 'mempelai' | 'hitung' | 'acara' | 'kisah' | 'galeri' | 'rsvp' | 'kado' | 'ucapan';

export const PROSESI: Record<Kunci, { nama: string; makna: string }> = {
  mempelai: { nama: 'Siraman', makna: 'Air bunga membersihkan hati sebelum hari yang baru.' },
  hitung: { nama: 'Midodareni', makna: 'Malam terakhir menanti, ketika bidadari konon turun memberi restu.' },
  acara: { nama: 'Ijab', makna: 'Janji diucapkan di hadapan keluarga dan saksi.' },
  kisah: { nama: 'Panggih', makna: 'Dua orang bertemu dan saling melempar gantal, gulungan daun sirih pengikat kasih.' },
  galeri: { nama: 'Dulangan', makna: 'Saling menyuapi, tanda siap berbagi rasa seumur hidup.' },
  rsvp: { nama: 'Dodol dawet', makna: 'Tamu membeli dawet dengan kreweng, uang dari pecahan tanah liat.' },
  kado: { nama: 'Kacar-kucur', makna: 'Beras kuning dan koin dituang, lambang rezeki yang dijaga bersama.' },
  ucapan: { nama: 'Sungkeman', makna: 'Menunduk memohon restu kepada yang lebih tua.' },
};

export const GAMBAR = {
  bokor: [680, 380], cincin: [560, 562], gantal: [480, 237], gentong: [560, 739], janur: [560, 1137],
  kacar: [560, 500], 'kembar-mayang': [380, 1078], kendi: [440, 600], kreweng: [240, 241], mangkuk: [520, 507],
  sungkem: [440, 615], tampah: [700, 701],
} as const satisfies Record<string, readonly [number, number]>;

export type NamaGambar = keyof typeof GAMBAR;
export const berkas = (n: NamaGambar) => `/jawa/${n}.webp`;

/** Ukuran huruf nama tamu menurut panjangnya. */
export const kelasNama = (nama: string) => (nama.length > 34 ? 'pr-nama-panjang' : nama.length > 20 ? 'pr-nama-sedang' : undefined);
