import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarPesanan, ringkasPesanan } from '@/lib/pesanan-dasbor';
import { rupiah } from '@/lib/jualan';
import { lunasiPesanan, batalPesanan, terbitkanDariPesanan } from './aksi';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pesanan — Dashboard' };

const warna: Record<string, { latar: string; teks: string; label: string }> = {
  menunggu_verifikasi: { latar: '#FFF1D6', teks: '#8A6109', label: 'bukti masuk' },
  menunggu_bayar: { latar: '#EAF0FB', teks: '#2C5FA8', label: 'menunggu bayar' },
  lunas: { latar: '#D5EBDD', teks: '#1B7A4B', label: 'lunas' },
  batal: { latar: '#F0F1F6', teks: '#55617A', label: 'batal' },
};

/* Antrean pesanan: klien pesan di bot → admin melihat di sini → tandai lunas → isi
   undangan → terbitkan. Satu halaman untuk tiga keputusan itu. */
export default async function HalamanPesanan({ searchParams }: {
  searchParams: Promise<{ ok?: string; err?: string; status?: string }>;
}) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const p = await searchParams;

  const [baris, ringkas] = await Promise.all([
    daftarPesanan(s.db, { status: p.status, batas: 60 }),
    ringkasPesanan(s.db),
  ]);

  return (
    <>
      <h1 style={{ fontSize: 24, margin: '0 0 6px' }}>Pesanan</h1>
      <p style={{ color: '#55617A', fontSize: 14, margin: '0 0 16px' }}>
        Antrean dari bot. Bukti transfer masuk berurutan dari yang paling perlu ditindak.
      </p>

      {p.ok ? (
        <p role="status" style={{ background: '#D5EBDD', color: '#1B7A4B', padding: '10px 14px', borderRadius: 10, fontSize: 13.5, marginBottom: 14 }}>{p.ok}</p>
      ) : null}
      {p.err ? (
        <p role="alert" style={{ background: '#FDECEC', color: '#8A1F1F', padding: '10px 14px', borderRadius: 10, fontSize: 13.5, marginBottom: 14 }}>{p.err}</p>
      ) : null}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18 }}>
        <Filter aktif={p.status} nilai="" label={`Semua`} />
        <Filter aktif={p.status} nilai="menunggu_verifikasi" label={`Bukti masuk (${ringkas.menungguVerifikasi})`} />
        <Filter aktif={p.status} nilai="menunggu_bayar" label={`Belum bayar (${ringkas.menungguBayar})`} />
        <Filter aktif={p.status} nilai="lunas" label={`Lunas (${ringkas.lunas})`} />
      </div>

      {baris.length === 0 ? (
        <p style={{ background: '#fff', border: '1px dashed #C9D0E0', borderRadius: 14, padding: 18, fontSize: 14, color: '#55617A' }}>
          Belum ada pesanan di filter ini.
        </p>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {baris.map((o) => {
            const w = warna[o.status] || warna.batal;
            return (
              <article key={o.id} style={{ background: '#fff', border: '1px solid #E4E0D6', borderRadius: 14, padding: 14 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
                  <strong style={{ fontSize: 15, fontVariantNumeric: 'tabular-nums' }}>{o.kode}</strong>
                  <span style={{ background: w.latar, color: w.teks, fontSize: 11.5, fontWeight: 700, padding: '3px 9px', borderRadius: 999 }}>{w.label}</span>
                  <span style={{ fontSize: 12.5, color: '#8B98B0' }}>{o.templateNama || '—'}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 14, fontWeight: 700 }}>{rupiah(o.harga)}</span>
                </div>

                <p style={{ fontSize: 13, color: '#55617A', margin: '6px 0 10px' }}>
                  {o.nama || '(tanpa nama)'}{o.tgId ? ` · tg ${o.tgId}` : ''} ·{' '}
                  {new Date(o.dibuatPada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' })}
                  {o.bukti ? ' · bukti ✓' : ''}
                  {o.catatan ? ` · ${o.catatan}` : ''}
                </p>

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  {o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar' ? (
                    <>
                      <form action={lunasiPesanan.bind(null, o.kode)} style={{ margin: 0 }}>
                        <button type="submit" style={{ background: '#1B7A4B', color: '#fff', border: 0, borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
                          ✓ Tandai lunas
                        </button>
                      </form>
                      <form action={batalPesanan.bind(null, o.kode)} style={{ margin: 0, display: 'flex', gap: 6 }}>
                        <input name="alasan" placeholder="Alasan batal (opsional)" maxLength={200}
                          style={{ fontSize: 12.5, padding: '8px 10px', borderRadius: 9, border: '1px solid #C9D0E0', width: 190 }} />
                        <button type="submit" style={{ background: '#fff', color: '#8A1F1F', border: '1px solid #E7C7C7', borderRadius: 10, padding: '9px 12px', fontSize: 12.5, cursor: 'pointer' }}>
                          Batalkan
                        </button>
                      </form>
                    </>
                  ) : null}

                  {o.projectId ? (
                    <Link href={`/dasbor/undangan/${o.projectId}`} style={{ fontSize: 13, color: '#2C5FA8', textDecoration: 'none', padding: '8px 10px' }}>
                      Isi undangan →
                    </Link>
                  ) : null}
                  {o.status === 'lunas' && o.projectId ? (
                    <form action={terbitkanDariPesanan.bind(null, o.kode)} style={{ margin: 0 }}>
                      <button type="submit" style={{ background: '#14233B', color: '#fff', border: 0, borderRadius: 10, padding: '9px 14px', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                        Terbitkan
                      </button>
                    </form>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

function Filter({ aktif, nilai, label }: { aktif?: string; nilai: string; label: string }) {
  const nyala = (aktif || '') === nilai;
  const href = nilai ? `/dasbor/pesanan?status=${nilai}` : '/dasbor/pesanan';
  return (
    <Link
      href={href}
      style={{
        textDecoration: 'none', fontSize: 12.5, padding: '7px 12px', borderRadius: 999,
        background: nyala ? '#14233B' : '#fff', color: nyala ? '#fff' : '#55617A',
        border: `1px solid ${nyala ? '#14233B' : '#D8D3C6'}`,
      }}
    >
      {label}
    </Link>
  );
}
