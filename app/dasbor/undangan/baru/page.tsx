import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { buatUndangan, HARGA } from '@/lib/undangan-admin';
import { daftarTemplate } from '@/lib/pesanan';
import TombolProses from '../../../_komponen/TombolProses';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Buat undangan — Dashboard' };

const input: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '11px 12px', borderRadius: 11,
  border: '1.5px solid #C9D0E0', background: '#fff', fontSize: 15, color: '#14233B',
};
const labelKecil: React.CSSProperties = { fontSize: 12, color: '#55617A', letterSpacing: '.06em', marginBottom: 4, display: 'block' };

export default async function BuatUndangan({ searchParams }: {
  searchParams: Promise<{ err?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  const templates = await daftarTemplate(s.db);

  /* Server action: menerima form POST biasa dari browser (tanpa JS). */
  async function simpan(f: FormData) {
    'use server';
    const s = await sesiAdminBaru();
    if (!s) redirect('/masuk');
    const h = await buatUndangan(s.db, {
      nama1: String(f.get('nama1') || ''),
      nama2: String(f.get('nama2') || ''),
      klienNama: String(f.get('klienNama') || ''),
      klienWa: String(f.get('klienWa') || ''),
      templateKode: String(f.get('templateKode') || 'boarding-pass'),
    });
    if (!h.ok) redirect(`/dasbor/undangan/baru?err=${encodeURIComponent(h.alasan)}`);
    redirect(`/dasbor/undangan/${h.projectId}`);
  }

  return (
    <>
      <Link href="/dasbor/undangan" style={{ fontSize: 13, color: '#55617A', textDecoration: 'none' }}>← Semua undangan</Link>
      <h1 style={{ fontSize: 22, margin: '10px 0 4px' }}>Buat undangan</h1>
      <p style={{ color: '#55617A', fontSize: 14, margin: '0 0 20px' }}>
        Order dibuat otomatis dengan status <strong>menunggu bayar</strong> ({rupiah(HARGA)}). Undangan baru tampil
        ke tamu setelah order lunas, klien menyetujui, dan kamu menekan terbitkan.
      </p>

      {p.err ? (
        <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 14, margin: '0 0 16px' }}>
          {p.err}
        </p>
      ) : null}

      <form action={simpan} style={{ display: 'grid', gap: 14, maxWidth: 520, background: '#fff', border: '1px solid #E4E0D6', borderRadius: 14, padding: 18 }}>
        <div>
          <label htmlFor="klienNama" style={labelKecil}>NAMA KLIEN / PEMESAN</label>
          <input id="klienNama" name="klienNama" required maxLength={80} placeholder="Rani" style={input} />
        </div>
        <div>
          <label htmlFor="klienWa" style={labelKecil}>NOMOR WHATSAPP KLIEN (OPSIONAL)</label>
          <input id="klienWa" name="klienWa" maxLength={20} placeholder="08123456789" style={input} />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label htmlFor="nama1" style={labelKecil}>NAMA MEMPELAI 1</label>
            <input id="nama1" name="nama1" required maxLength={60} placeholder="Rani" style={input} />
          </div>
          <div>
            <label htmlFor="nama2" style={labelKecil}>NAMA MEMPELAI 2</label>
            <input id="nama2" name="nama2" required maxLength={60} placeholder="Dimas" style={input} />
          </div>
        </div>
        <div>
          <label htmlFor="templateKode" style={labelKecil}>TEMPLATE</label>
          <select id="templateKode" name="templateKode" style={input} defaultValue="boarding-pass">
            {templates.map((t) => (
              <option key={t.kode} value={t.kode}>{t.nama} — {t.deskripsi || ''}</option>
            ))}
          </select>
        </div>
        <TombolProses
          gaya={{
            background: '#F2A93B', color: '#14233B', border: 0, borderRadius: 11,
            padding: '13px 16px', fontWeight: 700, fontSize: 15,
          }}
          teksProses="Membuat…"
        >
          Buat undangan
        </TombolProses>
      </form>
    </>
  );
}

function rupiah(n: number) {
  return 'Rp' + n.toLocaleString('id-ID');
}
