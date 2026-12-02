import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

/* Halaman tamu. M2: token dicari di tabel guests, hanya versi terbit yang ditampilkan.
   Untuk sementara menolak semua token supaya tidak ada data palsu yang tampil. */
export default async function HalamanTamu({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  // Token salah bentuk tidak perlu ditampilkan sebagai halaman: 404 tanpa membocorkan apa pun.
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) notFound();

  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '40px 18px' }}>
      <h1 style={{ fontSize: 22 }}>Undangan belum terbit</h1>
      <p style={{ color: '#55617A', lineHeight: 1.6 }}>
        Panitia belum menerbitkan undangan ini. Coba lagi nanti atau hubungi yang mengundangmu.
      </p>
    </main>
  );
}
