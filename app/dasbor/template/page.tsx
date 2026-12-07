import Link from 'next/link';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { contohProps } from '@/app/u/_template/contoh';
import { daftarTerdaftar, templateUntuk } from '@/app/u/_template/index';
import '@/app/u/_template/daftar';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Template — Dashboard' };

/* Pratinjau template memakai data contoh (tanpa DB), supaya admin bisa memeriksa hasil render
   sebelum/ketika memilih template untuk sebuah undangan. Daftar template dibaca dari registry
   kode, bukan dari tabel `templates`, supaya hanya template yang benar-benar punya komponen
   yang tampil. */
export default async function HalamanTemplate({ searchParams }: {
  searchParams: Promise<{ kode?: string; tamu?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) return null;
  const p = await searchParams;
  const kode = p.kode || 'boarding-pass';
  const tampilkanTamu = p.tamu !== '0';

  const entri = templateUntuk(kode);
  const props = contohProps({ tamu: tampilkanTamu, lengkap: true });

  /* Daftar diambil dari registry, bukan ditulis tangan: template yang belum punya komponen
     tidak boleh muncul di sini. */
  const daftar = daftarTerdaftar().map((t) => ({ kode: t.kode, nama: t.nama }));

  /* Pencarian harus PERSIS. templateUntuk() punya fallback ke template bawaan demi ketahanan
     runtime, tetapi fallback itu menyembunyikan kesalahan di halaman pratinjau: kode tak dikenal
     akan tampil sebagai boarding pass, bukan pesan "belum ada komponen". */
  const tepat = daftarTerdaftar().find((t) => t.kode === kode) ?? null;
  void entri;

  return (
    <div>
      <h1 style={{ fontSize: 22, margin: '0 0 4px' }}>Template</h1>
      <p style={{ color: '#55617A', fontSize: 13.5, margin: '0 0 16px' }}>
        Pratinjau memakai data contoh. Template adalah komponen kode: tidak ada editor warna atau
        drag-and-drop, dan menambah template berarti menambah komponen.
      </p>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
        {daftar.map((t) => (
          <Link
            key={t.kode}
            href={`/dasbor/template?kode=${t.kode}&tamu=${tampilkanTamu ? '1' : '0'}`}
            style={{
              padding: '8px 14px', borderRadius: 999, fontSize: 13, textDecoration: 'none',
              background: kode === t.kode ? '#14233B' : '#F0F1F6',
              color: kode === t.kode ? '#fff' : '#55617A',
              fontWeight: kode === t.kode ? 700 : 400,
            }}
          >
            {t.nama}
          </Link>
        ))}
        <Link
          href={`/dasbor/template?kode=${kode}&tamu=${tampilkanTamu ? '0' : '1'}`}
          style={{ padding: '8px 14px', borderRadius: 999, fontSize: 13, textDecoration: 'none', border: '1.5px solid #C9D0E0', color: '#55617A' }}
        >
          {tampilkanTamu ? 'Lihat tanpa nama tamu' : 'Lihat dengan nama tamu'}
        </Link>
      </div>

      {!tepat ? (
        <p style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 12px', borderRadius: 10, fontSize: 14 }}>
          Template <code>{kode}</code> belum punya komponen. Yang tersedia: {daftar.map((t) => t.kode).join(', ')}.
        </p>
      ) : (
        <>
          <p style={{ fontSize: 12, color: '#8B98B0', marginBottom: 8 }}>
            Pratinjau di bawah adalah halaman tamu sesungguhnya (landscape). Geser ke samping.
          </p>
          <div style={{
            border: '1px solid #E4E0D6', borderRadius: 16, overflow: 'hidden',
            height: 620, background: '#FAF9F5',
          }}>
            {tepat.Komponen(props)}
          </div>
        </>
      )}
    </div>
  );
}
