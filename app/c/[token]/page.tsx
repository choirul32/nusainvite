import { getDb } from '@/lib/db';
import { sesiSah } from '@/lib/anggota';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { cookies } from 'next/headers';
import { checkin } from '@/lib/undangan';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

/* Halaman hasil scan QR untuk petugas. Scan kedua menampilkan waktu scan pertama. */
export default async function HalamanCheckin({
  params, searchParams,
}: { params: Promise<{ token: string }>; searchParams: Promise<{ sesi?: string }> }) {
  const { token } = await params;
  const { sesi } = await searchParams;
  const c = await cookies();
  const db = await getDb();
  const sesiLogin = await sesiSah(db, bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || ''));
  if (!sesiLogin) redirect('/app');

  if (!sesi) {
    return (
      <main style={{ padding: 24 }}>
        <h1 style={{ fontSize: 20 }}>Pilih sesi</h1>
        <p style={{ color: '#55617A' }}>Check-in harus untuk sesi tertentu. Buka dari layar Check-in di Mini App.</p>
      </main>
    );
  }

  const hasil = await checkin(db, { qrToken: token, sessionId: sesi, petugasTgId: sesiLogin.tgId });

  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '32px 18px' }}>
      <div style={{ borderRadius: 16, padding: 20, background: hasil.ok && hasil.hasil === 'baru' ? '#D5EBDD' : '#F6DAD3', border: '1px solid #C9D0E0' }}>
        <div style={{ fontSize: 11, letterSpacing: '.12em', color: '#55617A' }}>
          {hasil.ok ? (hasil.hasil === 'baru' ? 'CHECK-IN BERHASIL' : 'SUDAH CHECK-IN') : 'DITOLAK'}
        </div>
        <h1 style={{ fontSize: 22, margin: '6px 0' }}>{hasil.ok ? hasil.nama : 'QR tidak dikenali'}</h1>
        {hasil.ok
          ? <p style={{ margin: 0, fontSize: 13 }}>{hasil.hasil === 'baru' ? `${hasil.orang} orang · ${hasil.waktu}` : `Sudah dipindai pukul ${formatJam(hasil.waktu)}`}</p>
          : <p style={{ margin: 0, fontSize: 13 }}>{hasil.alasan}</p>}
      </div>
    </main>
  );
}

function formatJam(iso: string) {
  try { return new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso)); }
  catch { return iso; }
}
