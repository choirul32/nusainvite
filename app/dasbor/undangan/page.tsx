import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarUndanganAdmin, HARGA } from '@/lib/undangan-admin';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Undangan — Dashboard' };

const STATUS: Record<string, { label: string; warna: string; latar: string }> = {
  menunggu_bayar: { label: 'Menunggu bayar', warna: '#8A5B14', latar: '#FCEBC9' },
  menunggu_verifikasi: { label: 'Menunggu verifikasi', warna: '#8A5B14', latar: '#FCEBC9' },
  lunas: { label: 'Lunas', warna: '#1B7A4B', latar: '#D5EBDD' },
  batal: { label: 'Batal', warna: '#8A1F1F', latar: '#FDECEC' },
};

const rupiah = (n: number | null) =>
  n == null ? '—' : 'Rp' + n.toLocaleString('id-ID');

export default async function DaftarUndangan({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  const cari = (p.q || '').trim().toLowerCase();
  const semua = await daftarUndanganAdmin(s.db);
  const daftar = cari
    ? semua.filter((u) => `${u.nama1} ${u.nama2} ${u.klienNama} ${u.slug || ''}`.toLowerCase().includes(cari))
    : semua;

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 18 }}>
        <h1 style={{ fontSize: 22, margin: 0 }}>Undangan</h1>
        <span style={{ fontSize: 13, color: '#55617A' }}>{daftar.length} dari {semua.length}</span>
        <Link
          href="/dasbor/undangan/baru"
          style={{ marginLeft: 'auto', background: '#F2A93B', color: '#14233B', textDecoration: 'none', padding: '10px 16px', borderRadius: 10, fontSize: 14, fontWeight: 700 }}
        >
          + Buat undangan
        </Link>
      </div>

      <form action="/dasbor/undangan" method="get" style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input
          name="q"
          defaultValue={p.q || ''}
          placeholder="Cari nama mempelai, klien, atau slug"
          style={{ flex: 1, padding: '10px 12px', borderRadius: 10, border: '1.5px solid #C9D0E0', background: '#fff', fontSize: 14 }}
        />
        <button type="submit" style={{ background: '#14233B', color: '#fff', border: 0, borderRadius: 10, padding: '10px 16px', fontSize: 14, cursor: 'pointer' }}>
          Cari
        </button>
      </form>

      {daftar.length === 0 ? (
        <p style={{ background: '#fff', border: '1px dashed #C9D0E0', borderRadius: 14, padding: 18, color: '#55617A', fontSize: 14 }}>
          {cari ? 'Tidak ada yang cocok dengan pencarian.' : 'Belum ada undangan. Mulai dengan tombol di atas.'}
        </p>
      ) : (
        <div style={{ overflowX: 'auto', background: '#fff', border: '1px solid #E4E0D6', borderRadius: 14 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: '#F6F7FB', textAlign: 'left' }}>
                {['Mempelai', 'Klien', 'Slug', 'Order', 'Status', 'Terbit'].map((h) => (
                  <th key={h} style={{ padding: '11px 14px', fontSize: 11, letterSpacing: '.08em', color: '#55617A', fontWeight: 600 }}>
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {daftar.map((u) => {
                const st = u.diarsipPada ? { label: 'Arsip', warna: '#55617A', latar: '#F0F1F6' } : STATUS[u.orderStatus || ''] || { label: u.orderStatus || '—', warna: '#55617A', latar: '#F0F1F6' };
                return (
                  <tr key={u.projectId} style={{ borderTop: '1px solid #F0F1F6' }}>
                    <td style={{ padding: '12px 14px' }}>
                      <Link href={`/dasbor/undangan/${u.projectId}`} style={{ color: '#14233B', fontWeight: 600, textDecoration: 'none' }}>
                        {u.nama1 || '(belum diisi)'} &amp; {u.nama2 || '(belum diisi)'}
                      </Link>
                      <div style={{ fontSize: 12, color: '#8B98B0' }}>{u.templateKode}</div>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#55617A' }}>{u.klienNama || '—'}</td>
                    <td style={{ padding: '12px 14px' }}>
                      <code style={{ fontSize: 12.5, color: '#2C5FA8' }}>/{u.slug || '—'}</code>
                    </td>
                    <td style={{ padding: '12px 14px', fontVariantNumeric: 'tabular-nums' }}>
                      {u.orderKode ? <code style={{ fontSize: 12.5 }}>{u.orderKode}</code> : '—'}
                      <div style={{ fontSize: 12, color: '#8B98B0' }}>{rupiah(u.orderHarga ?? HARGA)}</div>
                    </td>
                    <td style={{ padding: '12px 14px' }}>
                      <span style={{ background: st.latar, color: st.warna, padding: '3px 9px', borderRadius: 999, fontSize: 12, fontWeight: 600 }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ padding: '12px 14px', color: '#55617A', fontSize: 13 }}>
                      {u.publishedAt ? new Date(u.publishedAt).toLocaleDateString('id-ID') : '—'}
                      {u.disetujui ? <div style={{ fontSize: 12, color: '#1B7A4B' }}>disetujui</div> : null}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
