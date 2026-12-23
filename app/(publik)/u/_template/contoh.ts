/* Impor relatif, bukan alias @/ — berkas ini diuji langsung dengan `node --test`,
   dan Node tidak mengenal alias TypeScript. */
import { susunAcara } from '../../../../lib/undangan.ts';
import { susunProps, type TautanProps, type UndanganProps } from '../../../../lib/undangan-props.ts';

/* Data contoh untuk pratinjau template di dashboard dan untuk memverifikasi render.
   Murni (tanpa DB) supaya bisa dipakai di server component mana pun dan diuji. */

const ISO_DEPAN = () => new Date(Date.now() + 45 * 86_400_000).toISOString();
const ISO_DEPAN_2 = () => new Date(Date.now() + 45 * 86_400_000 + 9 * 3_600_000).toISOString();

/* Lagu semua demo publik (/demo/<kode> dan undangan mandiri di public/). Pratinjau dasbor tetap tanpa lagu. */
export const MUSIK_DEMO = '/musik/demo.mp3';

export const tautanContoh: TautanProps = {
  slug: 'contoh',
  musik: null,
  qr: '/ikon/192?contoh-qr',
  foto: (slot, n) => `/ikon/192?contoh-${slot}${n == null ? '' : `-${n}`}`,
};

export function contohProps(opsi: { tamu?: boolean; lengkap?: boolean } = {}): UndanganProps {
  const lengkap = opsi.lengkap ?? true;
  const acara = susunAcara({
    nama1: 'Rani',
    nama2: 'Dimas',
    tagline: 'The Wedding of',
    quote_teks: 'Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan.',
    quote_sumber: 'QS. Ar-Rum: 21',
    quote_penutup: 'Terima kasih atas doa dan kehadiran Anda.',
    mempelai1: { nama: 'Rani Anggraini, S.Pd.', ortu: 'Putri Bapak Sutrisno & Ibu Wati', ig: '@rani' },
    mempelai2: { nama: 'Dimas Pratama, S.Kom.', ortu: 'Putra Bapak Heri & Ibu Lestari', ig: '@dimas' },
    dresscode: 'Batik / earth tone',
    maps_url: 'https://maps.app.goo.gl/contoh',
    live_url: 'https://youtube.com/contoh',
    protokol: 'Mohon datang 15 menit lebih awal.',
    parkir: 'Parkir tersedia di sisi timur gedung.',
    turut: ['Keluarga Bapak Sutrisno', 'Keluarga Bapak Heri'],
    kisah: lengkap
      ? [
          { tahun: '2020', judul: 'Pertama bertemu', teks: 'Di acara kampus.' },
          { tahun: '2024', judul: 'Lamaran', teks: 'Di rumah keluarga.' },
        ]
      : [],
    galeri: lengkap ? ['a.jpg', 'b.jpg', 'c.jpg'] : [],
    galeri_keterangan: lengkap ? ['Siraman', 'Prewedding', 'Keluarga'] : [],
    rekening: lengkap ? { bank: 'BCA', nomor: '1234567890', atasNama: 'Rani Anggraini' } : null,
    kado_alamat: lengkap ? 'Jl. Melati No. 7, Bandung' : '',
    qris_path: lengkap ? 'q.jpg' : '',
    foto_sampul: 'x.jpg',
    foto_mempelai1: 'm1.jpg',
    foto_mempelai2: 'm2.jpg',
  });

  return susunProps(
    {
      projectId: 0,
      slug: 'contoh',
      acara,
      sesi: [
        { id: '1', nama: 'Akad nikah', mulai: ISO_DEPAN(), zona: 'Asia/Jakarta', lokasi: 'Masjid Al-Ikhlas' },
        { id: '2', nama: 'Resepsi', mulai: ISO_DEPAN_2(), zona: 'Asia/Jakarta', lokasi: 'Gedung Serbaguna Melati' },
      ],
      rsvp: { '1': { status: 'hadir', jumlah: 2 } },
      guest: opsi.tamu === false
        ? null
        : { nama: 'Budi Santoso', kategori: 'Keluarga', kuota: 2, qrToken: 'q'.repeat(40), nomorMeja: 'Meja 7' },
      ucapan: lengkap
        ? [
            { id: '2', nama: 'Sari', pesan: 'Selamat menempuh hidup baru!', dibuatPada: ISO_DEPAN() },
            { id: '1', nama: 'Andi', pesan: 'Barakallahu lakuma wa baraka alaikuma.', dibuatPada: ISO_DEPAN() },
          ]
        : [],
    },
    tautanContoh,
    new Date(),
    opsi.tamu === false ? null : 'k' + 'k'.repeat(39),
  );
}
