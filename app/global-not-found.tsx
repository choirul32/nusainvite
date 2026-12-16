import Link from 'next/link';
import './ui.css';
import { Dokumen } from './_bersama/dokumen';

export { viewport } from './_bersama/dokumen';
export const metadata = { title: 'Halaman tidak ditemukan' };

/* 404 untuk URL di luar kedua root layout; butuh experimental.globalNotFound. */
export default function GlobalNotFound() {
  return (
    <Dokumen>
      <main style={{ maxWidth: 480, margin: '0 auto', padding: '64px 20px' }}>
        <h1 style={{ fontSize: 24, margin: '0 0 8px' }}>Halaman tidak ditemukan</h1>
        <p style={{ margin: '0 0 16px' }}>Alamatnya mungkin salah ketik atau undangannya sudah tidak aktif.</p>
        <Link href="/">Ke beranda Nusainvite</Link>
      </main>
    </Dokumen>
  );
}
