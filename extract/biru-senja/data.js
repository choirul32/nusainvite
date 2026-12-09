/* ============================================================
   DATA UNDANGAN — Biru Senja
   Semua isi undangan ada di berkas ini. Ubah nilainya, simpan,
   lalu muat ulang index.html. Tidak perlu build apa pun.
   ============================================================ */

window.UNDANGAN = {
  acara: {
    nama1: 'Rani',
    nama2: 'Dimas',
    tagline: 'The Wedding of',

    quoteTeks: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan.',
    quoteSumber: 'QS. Ar-Rum: 21',
    quotePenutup: 'Terima kasih atas doa dan kehadiran Anda.',

    mempelai1: {
      nama: 'Rani Anggraini, S.Pd.',
      ortu: 'Putri Bapak Sutrisno & Ibu Wati',
      ig: '@rani',
      foto: 'gambar/mempelai-1.svg',
      label: 'Mempelai Wanita',
    },
    mempelai2: {
      nama: 'Dimas Pratama, S.Kom.',
      ortu: 'Putra Bapak Heri & Ibu Lestari',
      ig: '@dimas',
      foto: 'gambar/mempelai-2.svg',
      label: 'Mempelai Pria',
    },

    turut: ['Keluarga Bapak Sutrisno', 'Keluarga Bapak Heri'],

    dresscode: 'Batik / earth tone',
    mapsUrl: 'https://maps.google.com/?q=Masjid+Al-Ikhlas',
    liveUrl: '',
    protokol: 'Mohon datang 15 menit lebih awal.',
    parkir: 'Parkir tersedia di sisi timur gedung.',

    /* Foto sampul di layar pintu masuk. */
    fotoSampul: 'gambar/sampul.svg',

    kisah: [
      { tahun: '2020', judul: 'Pertama bertemu', teks: 'Di acara kampus.' },
      { tahun: '2024', judul: 'Lamaran', teks: 'Di rumah keluarga.' },
    ],

    galeri: ['gambar/galeri-1.svg', 'gambar/galeri-2.svg', 'gambar/galeri-3.svg'],
    galeriKeterangan: ['Pelaminan', 'Prewedding', 'Keluarga'],

    rekening: { bank: 'BCA', nomor: '1234567890', atasNama: 'Rani Anggraini' },
    kadoAlamat: 'Jl. Melati No. 7, Bandung',
  },

  /* Sesi acara. `mulai` memakai ISO dengan zona WIB (+07:00).
     Urutan menentukan kode rute (AKD/RSP) dan target hitung mundur. */
  sesi: [
    {
      id: '1',
      nama: 'Akad nikah',
      mulai: '2027-02-20T09:00:00+07:00',
      zona: 'Asia/Jakarta',
      lokasi: 'Masjid Al-Ikhlas',
    },
    {
      id: '2',
      nama: 'Resepsi',
      mulai: '2027-02-20T18:00:00+07:00',
      zona: 'Asia/Jakarta',
      lokasi: 'Gedung Serbaguna Melati',
    },
  ],

  /* Ucapan awal di buku tamu (contoh). Tambah/ubah bebas; tersimpan di memori. */
  ucapan: [
    { nama: 'Sari Wulandari', pesan: 'Selamat menempuh hidup baru, Rani & Dimas!', waktu: '8 Des 2026, 19.00' },
    { nama: 'Keluarga Pratama', pesan: 'Semoga menjadi keluarga yang sakinah, mawaddah, warahmah.', waktu: '8 Des 2026, 20.15' },
  ],

  /* `tamu: null` -> undangan umum (tanpa nama tamu, RSVP dikunci). */
  tamu: {
    nama: 'Budi Santoso',
    kategori: 'VIP',
    kuota: 2,
    /* Menentukan jawaban awal di form RSVP. */
    rsvp: { '1': { status: 'hadir', jumlah: 2 } },
    /* Benih QR contoh. Isi `qrUrl` bila sudah punya gambar QR asli. */
    qrToken: 'q'.repeat(40),
    qrUrl: '',
  },

  /* Kosongkan (null) bila tidak ingin musik latar. */
  musik: 'audio/biru-senja.mp3',
  musikLabel: 'Biru Senja — instrumental',
};
