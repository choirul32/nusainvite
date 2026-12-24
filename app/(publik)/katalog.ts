export type Kartu = {
  kode: string;
  nama: string;
  deskripsi: string;
  gambar: string;
  demo: string;
  orientasi: string;
  ciri: string[];
};

/* Katalog statis: template yang punya demo mandiri di public/, atau template React yang
   didemokan lewat /demo/<kode> (data contoh). Template baru ditambah di sini setelah
   halamannya tersedia; tests/katalog-template.test.ts gagal bila ada template aktif di tabel
   `templates` yang belum punya kartu atau gambar preview. */
export const TEMPLATE: Kartu[] = [
  {
    kode: 'boarding-pass',
    nama: 'Boarding Pass',
    deskripsi: 'Maskapai retro 60-an. Tirai jendela kabin ditarik, foto kalian muncul, lalu tiap tamu mendapat boarding pass atas namanya.',
    gambar: '/preview/boarding-pass.png',
    demo: '/demo/boarding-pass',
    orientasi: 'Landscape',
    ciri: ['Tirai jendela kabin', 'Paspor mempelai', 'Cap & QR check-in'],
  },
  {
    kode: 'lampung-pepadun',
    nama: 'Lampung Pepadun',
    deskripsi: 'Siger diketuk, kain tapis tersulam lalu tersibak ke penari dan payung adat, sampai kalian berdiri di bawah siger sembilan lekuk.',
    gambar: '/preview/lampung-pepadun.png',
    demo: '/demo/lampung-pepadun',
    orientasi: 'Portrait',
    ciri: ['Pembuka penari Cangget', 'Nama tamu disulam', 'Ucapan jadi motif'],
  },
  {
    kode: 'payung-geulis',
    nama: 'Sunda Payung Geulis',
    deskripsi: 'Payung lukis Tasikmalaya diputar tamu sampai mekar, lalu kalian berdiri di depannya sementara sawer jatuh dari langit Priangan.',
    gambar: '/preview/payung-geulis.png',
    demo: '/demo/payung-geulis',
    orientasi: 'Portrait',
    ciri: ['Payung diputar sampai mekar', 'Sawer memantul', 'Payung bernama tamu'],
  },
  {
    kode: 'bunga',
    nama: 'Merangkai Buket',
    deskripsi: 'Kertas bungkus dibuka, tiap bagian menambah bunga ke buket, lalu tamu mengikat pitanya saat konfirmasi hadir.',
    gambar: '/preview/bunga.png',
    demo: '/demo/bunga',
    orientasi: 'Portrait',
    ciri: ['Buket bertumbuh', 'Pita RSVP', 'Simpan gambar buket'],
  },
  {
    kode: 'tiket-konser',
    nama: 'Tiket Konser',
    deskripsi: 'Sampul tiket VIP yang disobek, hitung mundur showtime, dan galeri bergaya panggung.',
    gambar: '/preview/tiket-konser.png',
    demo: '/tiket-konser',
    orientasi: 'Portrait',
    ciri: ['Scroll vertikal', 'Hitung mundur', 'Galeri lightbox'],
  },
  {
    kode: 'poster-tur',
    nama: 'Poster Tur',
    deskripsi: 'Tamu menyablon poster kalian sendiri: satu tarikan untuk tinta merah, satu lagi untuk hitam. Tiap ucapan menjadi stiker di dinding.',
    gambar: '/preview/poster-tur.png',
    demo: '/demo/poster-tur',
    orientasi: 'Portrait',
    ciri: ['Tamu menyablon poster', 'Foto halftone', 'Dinding stiker ucapan'],
  },
  {
    kode: 'cat-air',
    nama: 'Cat Air',
    deskripsi: 'Undangan datang sebagai sketsa pensil. Tamu mengusap layar seperti kuas sampai bunga, foto, dan nama kalian berwarna.',
    gambar: '/preview/cat-air.png',
    demo: '/demo/cat-air',
    orientasi: 'Portrait',
    ciri: ['Tamu melukis sampul', 'Bunga cat air', 'RSVP per sesi'],
  },
  {
    kode: 'surat-cinta',
    nama: 'Surat Cinta',
    deskripsi: 'Amplop dengan segel lilin yang dibuka menjadi lembaran surat. Krem, burgundy, dan emas.',
    gambar: '/preview/surat-cinta.png',
    demo: '/surat-cinta',
    orientasi: 'Portrait',
    ciri: ['Segel lilin', 'RSVP per sesi', 'Tipografi serif'],
  },
  {
    kode: 'galeri-seni',
    nama: 'Galeri Seni',
    deskripsi: 'Tamu menyusuri museum gelap dengan senter sampai menemukan lukisan kalian. Foto menjadi lukisan cat minyak, ucapan menjadi plakat.',
    gambar: '/preview/galeri-seni.png',
    demo: '/demo/galeri-seni',
    orientasi: 'Portrait',
    ciri: ['Senter di museum gelap', 'Foto jadi lukisan', 'Tamu ikut melukis'],
  },
  {
    kode: 'peta-petualangan',
    nama: 'Peta Petualangan',
    deskripsi: 'Gulungan peta bersegel dibuka, jejak tergambar sampai kastil. Tiap stage yang dilewati dapat cap checkpoint dan XP.',
    gambar: '/preview/peta-petualangan.png',
    demo: '/peta-petualangan',
    orientasi: 'Portrait',
    ciri: ['Gulungan peta', 'Checkpoint & XP', 'Peti harta'],
  },
  {
    kode: 'rapor-cinta',
    nama: 'Rapor Cinta',
    deskripsi: 'Sampul rapor dibuka menjadi buku tulis: foto dulu dan sekarang, ulangan harian, dan stiker ucapan yang ditempel tamu.',
    gambar: '/preview/rapor-cinta.png',
    demo: '/demo/rapor-cinta',
    orientasi: 'Portrait',
    ciri: ['Foto dulu & sekarang', 'Ulangan harian', 'Stiker ucapan'],
  },
  {
    kode: 'diorama-kertas',
    nama: 'Diorama Kertas',
    deskripsi: 'Diorama kertas berlapis yang dimasuki satu per satu lewat gerbang lengkung. Daunnya berayun dan lapisannya bergeser mengikuti kemiringan HP.',
    gambar: '/preview/diorama-kertas.png',
    demo: '/demo/diorama-kertas',
    orientasi: 'Portrait',
    ciri: ['Lorong 3D', 'Paralaks giroskop', 'Amplop digital'],
  },
  {
    kode: 'sampul-majalah',
    nama: 'Sampul Majalah',
    deskripsi: 'Majalah datang terbungkus plastik. Tamu menyobeknya, membalik halaman demi halaman, lalu membuat sampul atas namanya sendiri.',
    gambar: '/preview/sampul-majalah.png',
    demo: '/demo/sampul-majalah',
    orientasi: 'Portrait',
    ciri: ['Plastik yang disobek', 'Halaman dibalik', 'Tamu jadi sampul'],
  },
  {
    kode: 'pagelaran-wayang',
    nama: 'Pagelaran Wayang',
    deskripsi: 'Lampu blencong dinyalakan, gunungan menyibak, lalu kisah kalian dimainkan dua wayang sampai ke pendopo berlentera.',
    gambar: '/preview/pagelaran-wayang.png',
    demo: '/pagelaran-wayang',
    orientasi: 'Portrait',
    ciri: ['Wayang bergerak', 'Gamelan slendro', 'Pasaran Jawa'],
  },
  {
    kode: 'taman-sari',
    nama: 'Taman Sari',
    deskripsi: 'Masuk lewat gapura ke kolam keraton saat senja. Setiap doa tamu menjadi lilin yang mengapung di air.',
    gambar: '/preview/taman-sari.png',
    demo: '/demo/taman-sari',
    orientasi: 'Portrait',
    ciri: ['Pantulan air', 'Lilin doa', 'Senja ke malam'],
  },
  {
    kode: 'jawa',
    nama: 'Prosesi Jawa',
    deskripsi: 'Tirai janur disibak, lalu tamu mengikuti prosesi adat dari siraman sampai sungkeman dalam gaya cap batik.',
    gambar: '/preview/jawa.png',
    demo: '/demo/jawa',
    orientasi: 'Portrait',
    ciri: ['Tirai janur', 'Lempar gantal', 'RSVP semangkuk dawet'],
  },
  {
    kode: 'popup-jawa',
    nama: 'Pop-up Jawa',
    deskripsi: 'Segel lilin dipecahkan, lalu sawah, pendopo, dan pengantin Jawa berdiri dari kertas seperti buku pop-up cat air.',
    gambar: '/preview/popup-jawa.png',
    demo: '/demo/popup-jawa',
    orientasi: 'Portrait',
    ciri: ['Amplop bersegel', 'Diorama cat air', 'Stempel RSVP'],
  },
];
