import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { ringkasDasbor } from '@/lib/undangan-admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Ringkasan — Dashboard' };

const KARTU: { kunci: 'totalUndangan' | 'terbit' | 'belumLunas' | 'disetujui'; label: string; warna: string }[] = [
  { kunci: 'totalUndangan', label: 'Undangan', warna: '#14233B' },
  { kunci: 'terbit', label: 'Terbit', warna: '#1B7A4B' },
  { kunci: 'belumLunas', label: 'Belum lunas', warna: '#B4533C' },
  { kunci: 'disetujui', label: 'Disetujui klien', warna: '#2C5FA8' },
];

export default async function RingkasanDasbor() {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const r = await ringkasDasbor(s.db);

  return (
    <>
      <h1 style={{ fontSize: 24, margin: '0 0 6px' }}>Halo, {s.admin.nama || s.admin.email}</h1>
      <p style={{ color: '#55617A', fontSize: 14, margin: '0 0 22px' }}>
        Semua isi undangan dikerjakan di sini. Klien hanya menerima link pratinjau untuk disetujui.
      </p>

      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        {KARTU.map((k) => (
          <div key={k.kunci} style={{ background: '#fff', border: '1px solid #E4E0D6', borderRadius: 14, padding: '14px 16px' }}>
            <div style={{ fontSize: 11, letterSpacing: '.08em', color: '#8B98B0' }}>{k.label.toUpperCase()}</div>
            <div style={{ fontSize: 30, fontWeight: 800, color: k.warna, marginTop: 4, fontVariantNumeric: 'tabular-nums' }}>
              {r[k.kunci]}
            </div>
          </div>
        ))}
      </section>

      {r.arsip > 0 ? (
        <p style={{ color: '#55617A', fontSize: 13, marginTop: 14 }}>
          {r.arsip} undangan sudah diarsipkan (masa aktif 12 bulan lewat). Datanya tetap tersimpan.
        </p>
      ) : null}

      <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
        <Link
          href="/dasbor/undangan"
          style={{ background: '#14233B', color: '#fff', textDecoration: 'none', padding: '11px 18px', borderRadius: 11, fontSize: 14, fontWeight: 600 }}
        >
          Lihat semua undangan
        </Link>
        <Link
          href="/dasbor/undangan/baru"
          style={{ background: '#F2A93B', color: '#14233B', textDecoration: 'none', padding: '11px 18px', borderRadius: 11, fontSize: 14, fontWeight: 700 }}
        >
          Buat undangan baru
        </Link>
      </div>

      {r.totalUndangan === 0 ? (
        <p style={{ marginTop: 26, background: '#fff', border: '1px dashed #C9D0E0', borderRadius: 14, padding: 18, fontSize: 14, color: '#55617A', lineHeight: 1.6 }}>
          Belum ada undangan. Buat satu, lengkapi isinya, minta klien menyetujui pratinjau, lalu terbitkan.
          Halaman tamu baru tampil setelah order lunas dan undangan diterbitkan.
        </p>
      ) : null}
    </>
  );
}
