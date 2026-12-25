/* Isi teks dan data landing page "Jelajah Nusa" (docs/product/landing-nusa.md). */

export const NAMA_CONTOH = 'Sekar';

export type Pulau = { kode: string; nama: string; cara: string; /** Tinggi gambar pulau pada lebar 640. */ tinggi: number };

export const PULAU: Pulau[] = [
  { kode: 'boarding-pass', nama: 'Boarding Pass', tinggi: 562, cara: 'Tamu menarik tirai jendela kabin sampai foto kalian muncul, lalu menerima boarding pass atas namanya.' },
  { kode: 'taman-sari', nama: 'Taman Sari', tinggi: 660, cara: 'Tamu menggeser pintu gapura, lalu menyeret lilin doa ke kolam. Koi mendekat saat airnya diketuk.' },
  { kode: 'poster-tur', nama: 'Poster Tur', tinggi: 562, cara: 'Dua tarikan rakel dan poster kalian tercetak. Ucapan tamu menjadi stiker di dinding.' },
  { kode: 'bunga', nama: 'Merangkai Buket', tinggi: 572, cara: 'Tamu membuka kertas bungkus, mengumpulkan bunga, lalu mengikat pitanya saat konfirmasi hadir.' },
  { kode: 'galeri-seni', nama: 'Galeri Seni', tinggi: 562, cara: 'Tamu menyusuri museum gelap dengan senter sampai menemukan lukisan kalian.' },
  { kode: 'pagelaran-wayang', nama: 'Pagelaran Wayang', tinggi: 562, cara: 'Tamu menyalakan blencong, lalu kisah kalian dimainkan oleh dua wayang.' },
];

export const layarHp = (kode: string) => [1, 2, 3].map((n) => `/landing/hp-${kode}-${n}.webp`);
export const alamatDemo = (kode: string, nama: string) => `/demo/${kode}?to=${encodeURIComponent(nama.trim() || NAMA_CONTOH)}`;

export const KELOMPOK = ['Semua', 'Adat', 'Romantis', 'Seru', 'Seni'] as const;
export type Kelompok = (typeof KELOMPOK)[number];

/* Setiap template wajib punya kelompok; dijaga tests/landing.test.ts. */
export const KELOMPOK_DESAIN: Record<string, Exclude<Kelompok, 'Semua'>> = {
  'lampung-pepadun': 'Adat', 'payung-geulis': 'Adat', 'taman-jepun': 'Adat', 'suntiang': 'Adat', 'palang-pintu': 'Adat', 'layar-pinisi': 'Adat', jawa: 'Adat', 'popup-jawa': 'Adat', 'pagelaran-wayang': 'Adat', 'taman-sari': 'Adat',
  'permadani-bunga': 'Romantis', 'lukisan-lama': 'Romantis', 'herbarium': 'Romantis', 'batik-buketan': 'Romantis', 'dinding-bunga': 'Romantis', 'ukir-jati': 'Romantis', 'menara-emas': 'Romantis', 'retak-emas': 'Romantis', 'tinta-pualam': 'Romantis', 'rasi-kita': 'Romantis', 'rumah-mawar': 'Romantis', 'telaga-teratai': 'Romantis', 'ladang-matahari': 'Romantis', 'rimba-anggrek': 'Romantis', 'taman-wijayakusuma': 'Romantis', 'gerbang-cahaya': 'Romantis', 'kain-sutra': 'Romantis', bunga: 'Romantis', 'surat-cinta': 'Romantis', 'cat-air': 'Romantis', 'diorama-kertas': 'Romantis',
  'pasar-malam': 'Seru', 'kebun-senja': 'Seru', 'malam-perdana': 'Seru', 'boarding-pass': 'Seru', 'tiket-konser': 'Seru', 'peta-petualangan': 'Seru', 'rapor-cinta': 'Seru',
  'empat-musim': 'Romantis', 'bunga-garis': 'Romantis', 'aurora-utara': 'Romantis', 'taman-pasir': 'Romantis', 'kartu-pos': 'Romantis',
  'obrolan-hp': 'Seru', 'kaset-kita': 'Seru', 'laut-dalam': 'Seru', 'layang-layang': 'Seru', 'terminal-cinta': 'Seru', 'kampung-piksel': 'Seru', 'neon-hujan': 'Seru', 'kota-isometrik': 'Seru',
  'koran-pagi': 'Seni', 'lipat-origami': 'Seni', 'tirai-manik': 'Seni', 'huruf-besar': 'Seni', 'ubin-kinetik': 'Seni', 'komik-cinta': 'Seni', 'gelombang-janji': 'Seni',
  'taman-kubis': 'Seni', 'poster-tur': 'Seni', 'galeri-seni': 'Seni', 'sampul-majalah': 'Seni',
};

export const FITUR = [
  'Tautan pribadi dengan nama tiap tamu',
  'RSVP per acara dengan kuota orang',
  'QR check-in dan tautan khusus petugas',
  'Galeri foto, kisah, dan musik',
  'Ucapan dan doa dari tamu',
  'Rekening dan QRIS untuk tanda kasih',
  'Isi undangan kami yang kerjakan',
  'Aktif 12 bulan sejak terbit',
];

export const LANGKAH = [
  { judul: 'Pilih desain di bot Telegram', teks: 'Kirim nama kalian, tanggal, lokasi, dan foto.' },
  { judul: 'Bayar lewat transfer atau QRIS', teks: 'Admin mengecek pembayaran, lalu mulai menyusun undangan.' },
  { judul: 'Cek halaman pratinjau', teks: 'Kalian bisa meminta revisi per bagian sebelum terbit.' },
  { judul: 'Bagikan ke tamu', teks: 'Setelah kalian setuju, undangan terbit dan siap dikirim.' },
];

export const TANYA = [
  { t: 'Apakah tamu harus memasang aplikasi?', j: 'Tidak. Undangan dibuka di browser HP lewat tautan. Telegram hanya dipakai untuk memesan.' },
  { t: 'Apakah isi undangan bisa direvisi?', j: 'Bisa. Sebelum terbit, kalian menulis catatan per bagian di halaman pratinjau. Undangan baru tampil setelah kalian setujui.' },
  { t: 'Berapa lama undangan aktif?', j: 'Dua belas bulan sejak terbit. Setelah itu undangan diarsipkan dan datanya tetap tersimpan.' },
  { t: 'Bagaimana petugas memindai QR?', j: 'Petugas membuka tautan khusus acara kalian di HP-nya. Tidak perlu membuat akun.' },
  { t: 'Apakah ada desain yang lebih mahal?', j: 'Tidak. Semua desain harganya sama, dengan fitur yang sama.' },
];
