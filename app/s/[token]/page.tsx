import { notFound } from 'next/navigation';
import { getDb, dbSiap } from '@/lib/db';
import { aksesPetugas } from '@/lib/petugas-link';
import { formatWaktu } from '@/lib/waktu';
import Pindai from './Pindai';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Check-in petugas', robots: { index: false, follow: false } };

type Params = { params: Promise<{ token: string }>; searchParams: Promise<{ sesi?: string }> };

/* Halaman check-in untuk petugas lewat link akses. Tidak butuh akun dan tidak
   memakai /app: pilih sesi, pindai QR, hasil muncul di halaman yang sama. */
export default async function HalamanPetugas({ params, searchParams }: Params) {
  const { token } = await params;
  const { sesi } = await searchParams;
  if (!dbSiap()) return <Pesan judul="Belum siap" isi="Server belum terhubung ke database." />;

  const db = await getDb();
  const akses = await aksesPetugas(db, token).catch(() => null);
  if (!akses) return <Pesan judul="Link tidak berlaku" isi="Link ini sudah dicabut atau salah. Minta admin membuat link baru." />;

  const sesiList = await db.query<{ id: string; nama: string; mulai: string; lokasi: string }>(
    `select id::text, nama, mulai::text, coalesce(lokasi, '') as lokasi
       from event_sessions where project_id = $1 order by mulai`,
    [akses.projectId],
  );
  const dipilih = sesiList.find((s) => s.id === sesi) ?? sesiList[0];
  if (!dipilih) return <Pesan judul="Belum ada sesi" isi="Admin belum membuat sesi acara. Check-in tidak bisa dimulai." />;

  return (
    <main style={{ maxWidth: 460, margin: '0 auto', padding: '28px 18px 40px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ fontSize: 11, letterSpacing: '.14em', color: '#55617A' }}>NUSAINVITE · CHECK-IN</div>
      <h1 style={{ fontSize: 22, margin: '6px 0 2px' }}>Halo, {akses.nama}</h1>
      <p style={{ margin: 0, color: '#55617A', fontSize: 13 }}>Pindai boarding pass tamu. Satu QR hanya sah untuk sesi yang dipilih.</p>

      <form method="get" style={{ marginTop: 14 }}>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#55617A', marginBottom: 4 }}>SESI</label>
        <select name="sesi" defaultValue={dipilih.id} style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #C9D0E0', fontSize: 14 }}>
          {sesiList.map((s) => <option key={s.id} value={s.id}>{s.nama} · {formatWaktu(s.mulai, 'Asia/Jakarta')}</option>)}
        </select>
        <button type="submit" style={{ marginTop: 8, width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #C9D0E0', background: '#fff', fontSize: 14, cursor: 'pointer' }}>Ganti sesi</button>
      </form>

      <Pindai token={token} sessionId={dipilih.id} />
    </main>
  );
}

function Pesan({ judul, isi }: { judul: string; isi: string }) {
  return (
    <main style={{ maxWidth: 420, margin: '0 auto', padding: '40px 20px', fontFamily: 'system-ui, sans-serif' }}>
      <h1 style={{ fontSize: 20 }}>{judul}</h1>
      <p style={{ color: '#55617A', fontSize: 14 }}>{isi}</p>
    </main>
  );
}
