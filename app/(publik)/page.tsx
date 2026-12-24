import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { rupiah } from '@/lib/jualan';
import { HARGA } from '@/lib/undangan-admin';
import { logoData } from '../_bersama/logo';
import { TEMPLATE } from './katalog';
import CobaProvider from './_landing/coba';
import DaftarDesain from './_landing/desain';
import { FITUR, LANGKAH, TANYA } from './_landing/isi';
import Pembuka from './_landing/pembuka';
import Peragaan from './_landing/peragaan';
import { tautanPesan } from './_landing/pesan';
import Peta from './_landing/peta';
import './_landing/dasar.css';
import './_landing/peta.css';
import './_landing/bagian.css';

const harga = rupiah(HARGA);

/* Alamat resmi ditulis tetap: APP_URL di produksi bisa berisi domain Vercel. */
const ALAMAT = 'https://www.nusainvite.web.id';
const judul = 'Nusainvite: undangan pernikahan yang bisa dimainkan tamu';
const ringkas = `Undangan pernikahan digital interaktif dengan nama tiap tamu, RSVP, dan QR check-in. ${TEMPLATE.length} desain, ${harga} untuk semua fitur.`;

export const metadata: Metadata = {
  title: { absolute: judul },
  description: ringkas,
  /* Hanya beranda yang boleh diindeks; halaman lain mewarisi noindex dari app/_bersama/dokumen.tsx. */
  robots: { index: true, follow: true },
  alternates: { canonical: `${ALAMAT}/` },
  openGraph: {
    title: judul, description: ringkas, url: `${ALAMAT}/`, type: 'website', locale: 'id_ID', siteName: 'Nusainvite',
    images: [{ url: `${ALAMAT}/og`, width: 1200, height: 630, alt: judul }],
  },
  twitter: { card: 'summary_large_image', title: judul, description: ringkas, images: [`${ALAMAT}/og`] },
};

/* Landing page "Jelajah Nusa": docs/product/landing-nusa.md. */
export default async function Beranda() {
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'NusaInviteBot';
  const qr = await QRCode.toString('NUSAINVITE CONTOH', { type: 'svg', margin: 0, color: { dark: '#0E3B4A', light: '#ffffff' } });
  const pesan = { href: tautanPesan(bot), target: '_blank', rel: 'noopener noreferrer' };

  return (
    <CobaProvider bot={bot}>
      <div className="jn">
        <header className="jn-kepala">
          <div className="jn-wadah">
            <Link href="/" className="jn-merek">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={logoData()} alt="" width={34} height={34} /> Nusainvite
            </Link>
            <nav aria-label="Menu utama">
              <a href="#hari-h">RSVP dan QR</a>
              <a href="#katalog">Desain</a>
              <a href="#harga">Harga</a>
              <a href="#tanya">Tanya jawab</a>
            </nav>
            <a className="jn-tombol jn-tinta" {...pesan}>Pesan undangan</a>
          </div>
        </header>
        <main>
          <Pembuka harga={harga} />
          <Peta />
          <section className="jn-bagian jn-busa" id="hari-h" aria-labelledby="jn-j-hari">
            <div className="jn-wadah jn-dua">
              <div>
                <h2 id="jn-j-hari">RSVP sampai pintu masuk</h2>
                <p>Tiap tamu punya tautan dan QR sendiri. Coba kirim konfirmasi di HP tamu, lalu pindai QR-nya di HP petugas.</p>
                <p className="jn-kecil">Ini simulasi. Tidak ada data yang dikirim.</p>
              </div>
              <Peragaan qr={qr} />
            </div>
          </section>
          <section className="jn-bagian" id="katalog" aria-labelledby="jn-j-katalog">
            <div className="jn-wadah">
              <h2 id="jn-j-katalog">{TEMPLATE.length} desain undangan</h2>
              <p>Ketuk gambarnya untuk mencoba undangan aslinya.</p>
              <DaftarDesain daftar={TEMPLATE} />
            </div>
          </section>
          <section className="jn-bagian jn-kuning" id="harga" aria-labelledby="jn-j-harga">
            <div className="jn-wadah jn-dua">
              <div>
                <h2 id="jn-j-harga">Satu harga untuk semua desain</h2>
                <p className="jn-harga">{harga}</p>
                <p>Sekali bayar per undangan.</p>
                <a className="jn-tombol jn-tinta" {...pesan}>Pesan undangan</a>
              </div>
              <ul className="jn-fitur">{FITUR.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          </section>
          <section className="jn-bagian" id="cara" aria-labelledby="jn-j-cara">
            <div className="jn-wadah">
              <h2 id="jn-j-cara">Cara pesan lewat Telegram</h2>
              <ol className="jn-langkah">{LANGKAH.map((l) => <li key={l.judul}><h3>{l.judul}</h3><p>{l.teks}</p></li>)}</ol>
            </div>
          </section>
          <section className="jn-bagian jn-busa" id="tanya" aria-labelledby="jn-j-tanya">
            <div className="jn-wadah jn-dua">
              <h2 id="jn-j-tanya">Pertanyaan yang sering muncul</h2>
              <div className="jn-tanya">{TANYA.map((q) => <details key={q.t}><summary>{q.t}</summary><p>{q.j}</p></details>)}</div>
            </div>
          </section>
          <section className="jn-akhir" aria-labelledby="jn-j-akhir">
            <div className="jn-wadah">
              <h2 id="jn-j-akhir">Undangan kalian berangkat dari sini.</h2>
              <a className="jn-tombol" {...pesan}>Pesan undangan</a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/landing/kapal.webp" alt="" width={420} height={376} loading="lazy" />
          </section>
        </main>
        <footer className="jn-kaki">
          <div className="jn-wadah">
            <span>Nusainvite, undangan pernikahan digital</span>
            <nav aria-label="Tautan kaki halaman">
              <Link href="/privasi">Kebijakan privasi</Link>
              <Link href="/syarat">Syarat layanan</Link>
              <Link href="/masuk">Masuk pengelola</Link>
            </nav>
          </div>
        </footer>
      </div>
    </CobaProvider>
  );
}
