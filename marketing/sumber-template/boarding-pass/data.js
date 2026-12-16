/* ============================================================
   DATA UNDANGAN
   Semua isi undangan ada di berkas ini. Ubah nilainya, simpan,
   lalu muat ulang index.html — tidak perlu build apa pun.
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
    },
    mempelai2: {
      nama: 'Dimas Pratama, S.Kom.',
      ortu: 'Putra Bapak Heri & Ibu Lestari',
      ig: '@dimas',
      foto: 'gambar/mempelai-2.svg',
    },

    turut: ['Keluarga Bapak Sutrisno', 'Keluarga Bapak Heri'],

    dresscode: 'Batik / earth tone',
    mapsUrl: 'https://maps.google.com/?q=Masjid+Al-Ikhlas',
    liveUrl: '',
    protokol: 'Mohon datang 15 menit lebih awal.',
    parkir: 'Parkir tersedia di sisi timur gedung.',

    kisah: [
      { tahun: '2020', judul: 'Pertama bertemu', teks: 'Di acara kampus.' },
      { tahun: '2024', judul: 'Lamaran', teks: 'Di rumah keluarga.' },
    ],

    galeri: ['gambar/galeri-1.svg', 'gambar/galeri-2.svg', 'gambar/galeri-3.svg'],
    galeriKeterangan: ['Siraman', 'Prewedding', 'Keluarga'],

    rekening: { bank: 'BCA', nomor: '1234567890', atasNama: 'Rani Anggraini' },
    kadoAlamat: 'Jl. Melati No. 7, Bandung',
    /* Kosongkan ('') agar QRIS dibuat otomatis sebagai contoh.
       Isi dengan path gambar, mis. 'gambar/qris.png', untuk memakai QRIS asli. */
    qris: '',
  },

  /* Setiap sesi: `mulai` memakai ISO dengan zona WIB (+07:00).
     `jawaban` boleh null bila tamu belum menjawab. */
  sesi: [
    {
      id: '1',
      nama: 'Akad nikah',
      mulai: '2027-02-20T09:00:00+07:00',
      zona: 'Asia/Jakarta',
      lokasi: 'Masjid Al-Ikhlas',
      jawaban: { status: 'hadir', jumlah: 2 },
    },
    {
      id: '2',
      nama: 'Resepsi',
      mulai: '2027-02-20T18:00:00+07:00',
      zona: 'Asia/Jakarta',
      lokasi: 'Gedung Serbaguna Melati',
      jawaban: null,
    },
  ],

  /* `tamu: null` membuat undangan tampil sebagai kunjungan umum
     (tanpa nama tamu, tanpa nomor meja, formulir RSVP nonaktif). */
  tamu: {
    nama: 'Budi Santoso',
    kategori: 'Keluarga',
    kuota: 2,
    nomorMeja: 'Meja 7',
    /* Dipakai sebagai benih QR contoh. Ganti dengan URL gambar QR asli
       lewat `qrUrl` bila sudah punya. */
    qrToken: 'q'.repeat(40),
  },

  ucapan: [
    { id: '2', nama: 'Sari', pesan: 'Selamat menempuh hidup baru!', waktu: '5 Des 2026, 09.12' },
    { id: '1', nama: 'Andi', pesan: 'Barakallahu lakuma wa baraka alaikuma.', waktu: '4 Des 2026, 20.31' },
  ],

  /* Isi bila punya berkas musik, mis. 'audio/lagu.mp3'. null = tanpa musik. */
  musik: null,
};
