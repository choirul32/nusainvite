import { redirect } from 'next/navigation';
import { sesiAdminBebas } from '@/lib/pengelola';
import { daftarBeranda } from '@/lib/beranda';
import { pesananMenunggu } from '@/lib/pesanan';
import '../../ui.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Beranda admin' };

const rupiah = (n: number) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`;
const LABEL_BAYAR: Record<string, string> = {
  menunggu_bayar: 'Menunggu bayar', menunggu_verifikasi: 'Bukti sudah dikirim', lunas: 'Lunas', batal: 'Batal',
};

/* Beranda admin: pesanan yang perlu diverifikasi, lalu semua acara dari yang paling mendesak. */
export default async function Beranda({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const s = await sesiAdminBebas();
  if (!s) redirect('/masuk');
  const p = await searchParams;

  const [acara, pesanan] = await Promise.all([daftarBeranda(s.db), pesananMenunggu(s.db)]);
  const perluTindakan = acara.filter((a) => a.prioritas <= 2).length;
  const urutPesanan = [...pesanan].sort((x, y) => Number(Boolean(y.buktiFileId)) - Number(Boolean(x.buktiFileId)));

  return (
    <main className="nx-wrap nx-dash nx-beranda">
      <header className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE · ADMIN</div>
        <div className="nx-title">Beranda</div>
        <div className="nx-head-status">
          <span className="nx-chip">{acara.length} acara</span>
          {pesanan.length > 0 && <span className="nx-lencana nx-lencana-kuning">{pesanan.length} pesanan menunggu</span>}
          {perluTindakan > 0 && <span className="nx-lencana nx-lencana-merah">{perluTindakan} perlu tindakan</span>}
        </div>
      </header>

      <div className="nx-konten">
        {(p.ok || p.err) && (
          <div className={`nx-toast ${p.err ? 'nx-toast-err' : 'nx-toast-ok'}`} role="status">{p.err ? `⚠ ${p.err}` : `✓ ${p.ok}`}</div>
        )}

        {pesanan.length > 0 && (
          <section className="nx-card" id="pesanan">
            <div className="nx-card-title"><span>Pesanan menunggu</span><span className="nx-card-note">{pesanan.length} pesanan</span></div>
            <div className="nx-pesanan">
              {urutPesanan.map((o) => (
                <div key={o.kode} className="nx-pesanan-kartu" id={`pesanan-${o.kode}`}>
                  {o.buktiFileId ? (
                    <a href={`/api/admin/bukti?kode=${o.kode}`} target="_blank" rel="noreferrer" className="nx-bukti">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={`/api/admin/bukti?kode=${o.kode}`} alt={`Bukti bayar ${o.kode}`} loading="lazy" />
                    </a>
                  ) : (
                    <div className="nx-bukti nx-bukti-kosong">Belum ada bukti</div>
                  )}
                  <div className="nx-pesanan-isi">
                    <div className="nx-item-name"><span className="nx-code">{o.kode}</span> {o.templateNama || '-'}</div>
                    <div className="nx-item-meta">{rupiah(o.harga)} · {LABEL_BAYAR[o.status] || o.status}</div>
                    <div className="nx-pesanan-aksi">
                      <form method="post" action="/api/admin/pesanan" data-konfirmasi={`Tandai ${o.kode} lunas? Acara dibuat dan klien langsung diberi tahu.`}>
                        <input type="hidden" name="aksi" value="lunas" />
                        <input type="hidden" name="kode" value={o.kode} />
                        <button className="nx-btn" type="submit" data-memuat="Memproses…">✅ Lunas</button>
                      </form>
                      <form method="post" action="/api/admin/pesanan" data-konfirmasi={`Tolak dan batalkan ${o.kode}? Pemesan diberi tahu.`}>
                        <input type="hidden" name="aksi" value="tolak" />
                        <input type="hidden" name="kode" value={o.kode} />
                        <button className="nx-btn-danger" type="submit" data-memuat="Memproses…">❌ Tolak</button>
                      </form>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="nx-card" id="acara">
          <div className="nx-card-title"><span>Acara</span><span className="nx-card-note">urut paling mendesak</span></div>
          {acara.length === 0 && (
            <div className="nx-empty">
              <div className="nx-empty-icon">✈</div>
              <div className="nx-empty-title">Belum ada acara</div>
              <div className="nx-empty-text">Acara dibuat otomatis saat pesanan ditandai lunas.</div>
            </div>
          )}
          <div className="nx-list">
            {acara.map((a) => (
              <form key={a.projectId} method="post" action="/api/admin/pilih" className={`nx-acara-baris${a.prioritas <= 2 ? ' nx-acara-mendesak' : ''}`}>
                <input type="hidden" name="projectId" value={a.projectId} />
                <input type="hidden" name="ke" value={a.bagian} />
                <button type="submit" className="nx-acara-tombol" data-memuat="Membuka…">
                  <span className="nx-acara-atas">
                    <span className="nx-item-name">{a.nama}</span>
                    <span className="nx-chip">{a.mundur}</span>
                  </span>
                  <span className="nx-item-meta">
                    #{a.projectId}{a.kodePesanan ? ` · ${a.kodePesanan}` : ''} · {a.jumlahTamu} tamu
                  </span>
                  <span className="nx-acara-bawah">
                    <span className={`nx-lencana nx-lencana-${a.status.nada}`}>{a.status.label}</span>
                    <span className="nx-acara-aksi">{a.aksi} →</span>
                  </span>
                </button>
              </form>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
