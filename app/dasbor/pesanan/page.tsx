import Link from 'next/link';
import { redirect } from 'next/navigation';
import { sesiAdminBaru } from '@/lib/admin-sekarang';
import { daftarPesanan, ringkasPesanan } from '@/lib/pesanan-dasbor';
import { rupiah, ALASAN_TOLAK } from '@/lib/jualan';
import { lunasiPesanan, batalPesanan, terbitkanDariPesanan, tolakBuktiPesanan } from './aksi';
import { Konfirmasi, TolakBukti, FotoBukti, TombolKirim } from '../_ui/klien';
import { Chip } from '../_ui/komponen';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Pesanan — Dashboard' };

const STATUS: Record<string, { warna?: 'hijau' | 'kuning' | 'merah' | 'biru'; label: string }> = {
  menunggu_verifikasi: { warna: 'merah', label: 'Bukti masuk' },
  menunggu_bayar: { warna: 'kuning', label: 'Menunggu bayar' },
  lunas: { warna: 'hijau', label: 'Lunas' },
  batal: { label: 'Batal' },
};

/* Antrean pesanan dari bot: bukti masuk di atas, lalu yang belum bayar. */
export default async function HalamanPesanan({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const s = await sesiAdminBaru();
  if (!s) redirect('/masuk');
  const p = await searchParams;

  const [baris, ringkas] = await Promise.all([
    daftarPesanan(s.db, { status: p.status, batas: 60 }),
    ringkasPesanan(s.db),
  ]);

  const saring = [
    { nilai: '', label: 'Semua' },
    { nilai: 'menunggu_verifikasi', label: `Bukti masuk (${ringkas.menungguVerifikasi})` },
    { nilai: 'menunggu_bayar', label: `Belum bayar (${ringkas.menungguBayar})` },
    { nilai: 'lunas', label: `Lunas (${ringkas.lunas})` },
    { nilai: 'batal', label: 'Batal' },
  ];

  return (
    <>
      <div className="ds-judul"><h1>Pesanan</h1></div>

      <nav className="ds-saring" aria-label="Saring pesanan">
        {saring.map((f) => (
          <Link
            key={f.nilai}
            href={f.nilai ? `/dasbor/pesanan?status=${f.nilai}` : '/dasbor/pesanan'}
            aria-current={(p.status || '') === f.nilai ? 'true' : undefined}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {baris.length === 0 ? (
        <p className="ds-kosong">Belum ada pesanan di filter ini.</p>
      ) : (
        <div className="ds-daftar">
          {baris.map((o) => {
            const st = STATUS[o.status] || { label: o.status };
            const terbuka = o.status === 'menunggu_verifikasi' || o.status === 'menunggu_bayar';
            return (
              <article key={o.id} className="ds-kartu">
                <div className={o.bukti && terbuka ? 'ds-bukti' : undefined}>
                  {o.bukti && terbuka ? <FotoBukti src={`/dasbor/bukti/${encodeURIComponent(o.kode)}`} alt={`Bukti bayar ${o.kode}`} /> : null}
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="ds-baris" style={{ justifyContent: 'space-between' }}>
                      <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{o.kode}</strong>
                      <Chip warna={o.terbit ? 'hijau' : st.warna}>{o.terbit ? 'Terbit' : st.label}</Chip>
                    </div>
                    <div className="ds-nominal" style={{ fontSize: 17, marginTop: 4 }}>{rupiah(o.harga)}</div>
                    <p className="ds-ket">
                      {[
                        o.nama || '(tanpa nama)',
                        o.templateNama,
                        new Date(o.dibuatPada).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }),
                      ].filter(Boolean).join(' · ')}
                    </p>
                    {o.catatan ? <p className="ds-ket">Catatan: {o.catatan}</p> : null}
                  </div>
                </div>

                <div className="ds-aksi">
                  {o.status === 'menunggu_verifikasi' ? (
                    <TolakBukti action={tolakBuktiPesanan.bind(null, o.kode, 'pesanan')} kode={o.kode} alasan={ALASAN_TOLAK} />
                  ) : null}
                  {o.status === 'menunggu_bayar' ? (
                    <BatalPesanan kode={o.kode} />
                  ) : null}
                  {terbuka ? (
                    <Konfirmasi
                      action={lunasiPesanan.bind(null, o.kode, 'pesanan')}
                      label="✓ Lunas"
                      kelas="ds-tombol-hijau"
                      judul={`Tandai ${o.kode} lunas?`}
                      teks={`Pastikan ${rupiah(o.harga)} sudah masuk ke rekening. Acara dibuat dan klien diminta mengirim data lewat bot.`}
                      labelYa="Ya, lunas"
                    />
                  ) : null}
                  {o.projectId ? (
                    <Link href={`/dasbor/undangan/${o.projectId}`} className="ds-tombol ds-tombol-garis">Buka acara</Link>
                  ) : null}
                  {o.status === 'lunas' && o.projectId && !o.terbit ? (
                    <Konfirmasi
                      action={terbitkanDariPesanan.bind(null, o.kode)}
                      label="Terbitkan"
                      kelas="ds-tombol-gelap"
                      judul={`Terbitkan ${o.kode}?`}
                      teks="Undangan diterbitkan walaupun klien belum ACC. Pastikan isinya sudah benar."
                      labelYa="Ya, terbitkan"
                    />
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

/* Batalkan pesanan yang belum dibayar; alasan opsional, klien dikabari lewat bot. */
function BatalPesanan({ kode }: { kode: string }) {
  return (
    <details style={{ flex: '1 1 100%' }}>
      <summary className="ds-tombol ds-tombol-bahaya" style={{ listStyle: 'none' }}>Batalkan…</summary>
      <form action={batalPesanan.bind(null, kode)} className="ds-aksi" style={{ marginTop: 8 }}>
        <input className="ds-input" name="alasan" placeholder="Alasan batal (opsional)" maxLength={200} style={{ flex: '1 1 200px' }} />
        <TombolKirim kelas="ds-tombol-bahaya">Batalkan pesanan</TombolKirim>
      </form>
    </details>
  );
}
