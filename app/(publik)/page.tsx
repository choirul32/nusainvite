import Link from 'next/link';

export const metadata = {
  title: 'Katalog template — Nusainvite',
  description: 'Katalog undangan pernikahan digital Nusainvite: pilih desain, lihat contohnya langsung, lalu pesan lewat Telegram.',
};

type Kartu = {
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
   halamannya tersedia. */
const TEMPLATE: Kartu[] = [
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
];

export default function Katalog() {
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'NusaInviteBot';

  return (
    <main className="kt">
      <style>{`
        .kt { min-height: 100vh; color: #fff; padding: 34px 20px 56px;
          background:
            radial-gradient(circle at 12% 0%, rgba(242,169,59,.12), transparent 42%),
            radial-gradient(circle at 92% 18%, rgba(64,120,255,.12), transparent 46%),
            #0F1B2C; }
        .kt-head { max-width: 1080px; margin: 0 auto 26px; display: flex; align-items: flex-start;
          justify-content: space-between; gap: 22px; }
        .kt-eyebrow { font-size: 11px; letter-spacing: .18em; color: #F2A93B; }
        .kt-head h1 { font-size: clamp(28px, 5vw, 42px); line-height: 1.08; margin: 10px 0 10px; }
        .kt-head p { color: #C9D0E0; max-width: 620px; line-height: 1.7; font-size: 15.5px; margin: 0; }
        .kt-masuk { flex-shrink: 0; border: 1.5px solid #3A4A66; color: #fff; text-decoration: none;
          padding: 9px 14px; border-radius: 10px; font-size: 13px; }
        .kt-masuk:hover { border-color: #F2A93B; color: #F2A93B; }
        .kt-grid { max-width: 1080px; margin: 0 auto; display: grid; gap: 18px;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
        .kt-card { background: #16253B; border: 1px solid #2E405C; border-radius: 18px;
          overflow: hidden; display: flex; flex-direction: column; }
        .kt-preview { position: relative; display: block; aspect-ratio: 3 / 4; overflow: hidden;
          background: #0E1A2B; }
        .kt-preview img { width: 100%; height: 100%; object-fit: cover; object-position: top;
          display: block; transition: transform .35s ease; }
        .kt-card:hover .kt-preview img { transform: scale(1.03); }
        .kt-open { position: absolute; left: 12px; bottom: 12px; color: #fff; font-size: 11.5px;
          padding: 6px 10px; border-radius: 999px; border: 1px solid rgba(255,255,255,.2);
          background: rgba(10,17,28,.72); backdrop-filter: blur(6px); }
        .kt-body { padding: 15px 16px 17px; display: flex; flex-direction: column; gap: 9px; flex: 1; }
        .kt-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
        .kt-top h2 { font-size: 19px; margin: 0; }
        .kt-tag { font-size: 10px; letter-spacing: .09em; text-transform: uppercase; color: #F2A93B;
          border: 1px solid #3A4A66; padding: 3px 8px; border-radius: 999px; white-space: nowrap; }
        .kt-desc { margin: 0; color: #C9D0E0; font-size: 13px; line-height: 1.6; }
        .kt-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto; padding-top: 2px; }
        .kt-chip { font-size: 10.5px; color: #9FB0CA; background: #1E3049; border-radius: 999px;
          padding: 4px 8px; }
        .kt-btn { display: flex; align-items: center; justify-content: space-between; gap: 8px;
          background: #F2A93B; color: #14233B; text-decoration: none; font-weight: 800;
          font-size: 13.5px; padding: 10px 13px; border-radius: 11px; margin-top: 4px; }
        .kt-btn:hover { background: #FFC15C; }
        .kt-foot { max-width: 1080px; margin: 34px auto 0; display: flex; gap: 16px; flex-wrap: wrap;
          color: #8B98B0; font-size: 12.5px; border-top: 1px solid #24344E; padding-top: 18px; }
        .kt-foot a { color: #C9D0E0; text-decoration: none; }
        .kt-foot a:hover { color: #F2A93B; }
        @media (max-width: 560px) {
          .kt { padding: 26px 14px 44px; }
          .kt-head { flex-direction: column; }
        }
      `}</style>

      <header className="kt-head">
        <div>
          <div className="kt-eyebrow">NUSAINVITE · KATALOG</div>
          <h1>Pilih desain undanganmu.</h1>
          <p>
            Template siap pakai. Buka preview-nya langsung dari HP — setiap desain membawa
            tautan tamu, RSVP per sesi, dan QR check-in yang sama.
          </p>
        </div>
        <Link href="/masuk" className="kt-masuk">Masuk pengelola</Link>
      </header>

      <section className="kt-grid" aria-label="Daftar template undangan">
        {TEMPLATE.map((t) => (
          <article className="kt-card" key={t.kode}>
            <a
              className="kt-preview"
              href={t.demo}
              target="_blank"
              rel="noreferrer"
              aria-label={`Buka preview template ${t.nama}`}
            >
              <img src={t.gambar} alt={`Preview template ${t.nama}`} loading="lazy" />
              <span className="kt-open">Buka preview</span>
            </a>
            <div className="kt-body">
              <div className="kt-top">
                <h2>{t.nama}</h2>
                <span className="kt-tag">{t.orientasi}</span>
              </div>
              <p className="kt-desc">{t.deskripsi}</p>
              <div className="kt-chips">
                {t.ciri.map((c) => <span className="kt-chip" key={c}>{c}</span>)}
              </div>
              <a className="kt-btn" href={t.demo} target="_blank" rel="noreferrer">
                <span>Lihat template</span>
                <span aria-hidden="true">→</span>
              </a>
            </div>
          </article>
        ))}
      </section>

      <footer className="kt-foot">
        <Link href="/template">Paket &amp; harga</Link>
        <a href={`https://t.me/${bot}`}>Bot Telegram</a>
        <Link href="/privasi">Kebijakan privasi</Link>
        <Link href="/masuk">Masuk pengelola</Link>
      </footer>
    </main>
  );
}
