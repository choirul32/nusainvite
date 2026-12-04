import { redirect } from 'next/navigation';
import { sesiAdminBebas } from '@/lib/pengelola';
import { daftarAcaraAdmin, pesananBelumLunas } from '@/lib/admin';
import '../../ui.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Semua acara' };

const rupiah = (n: number) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`;

function tanggalWib(iso: string | null) {
  if (!iso) return 'Belum ada sesi';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta',
    }).format(new Date(iso)) + ' WIB';
  } catch { return iso; }
}

const LABEL_BAYAR: Record<string, string> = {
  menunggu_bayar: 'Menunggu bayar', menunggu_verifikasi: 'Menunggu verifikasi', lunas: 'Lunas', batal: 'Batal',
};

export default async function SemuaAcara() {
  const s = await sesiAdminBebas();
  if (!s) redirect('/masuk');

  const acara = await daftarAcaraAdmin(s.db);
  const belumLunas = await pesananBelumLunas(s.db);

  return (
    <main className="nx-wrap nx-dash">
      <header className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE · ADMIN</div>
        <div className="nx-title">Semua acara</div>
        <div className="nx-sub">{acara.length} acara · pilih satu untuk dikelola</div>
      </header>

      <div className="nx-konten">
        <section className="nx-card">
          <div className="nx-card-title"><span>Acara</span><span className="nx-card-note">{acara.length} acara</span></div>
          {acara.length === 0 && <div className="nx-field-help" style={{ fontSize: 12 }}>Belum ada acara.</div>}
          <div className="nx-list">
            {acara.map((a) => {
              const nama = a.nama1 && a.nama2 ? `${a.nama1} & ${a.nama2}` : (a.nama1 || a.nama2 || '(belum diisi)');
              const status = a.terbit ? 'Terbit' : a.disetujui ? 'Disetujui' : a.pratinjauDikirim ? 'Menunggu setuju klien' : 'Draft';
              const dipilih = a.projectId === s.sesi.projectId;
              return (
                <div key={a.projectId} className="nx-item" style={{ flexWrap: 'wrap', gap: 8, ...(dipilih ? { background: '#fcf6e6' } : {}) }}>
                  <div style={{ minWidth: 0, flex: '1 1 180px' }}>
                    <div className="nx-item-name" style={{ overflowWrap: 'anywhere' }}>{nama}</div>
                    <div className="nx-item-meta">
                      #{a.projectId} · {a.kodePesanan || 'tanpa pesanan'} · {a.statusBayar ? LABEL_BAYAR[a.statusBayar] || a.statusBayar : '-'}
                    </div>
                    <div className="nx-item-meta">{tanggalWib(a.sesiPertama)}</div>
                  </div>
                  <span className="nx-badge nx-badge-belum">{status}</span>
                  <form method="post" action="/api/admin/pilih" style={{ margin: 0 }}>
                    <input type="hidden" name="projectId" value={a.projectId} />
                    <button className={`nx-btn${dipilih ? ' nx-btn-soft' : ''}`} type="submit" style={{ fontSize: 11, padding: '7px 10px' }}>
                      {dipilih ? 'Dipilih · Kelola' : 'Kelola'}
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </section>

        <section className="nx-card">
          <div className="nx-card-title"><span>Pesanan belum lunas</span><span className="nx-card-note">{belumLunas.length} pesanan</span></div>
          {belumLunas.length === 0 && <div className="nx-field-help" style={{ fontSize: 12 }}>Tidak ada pesanan yang menunggu.</div>}
          {belumLunas.map((o) => (
            <div key={o.kode} className="nx-row" style={{ flexWrap: 'wrap', gap: 4 }}>
              <div style={{ minWidth: 0 }}>
                <div className="nx-item-name"><span className="nx-code">{o.kode}</span> {o.nama || '(tanpa nama)'}</div>
                <div className="nx-item-meta">{LABEL_BAYAR[o.status] || o.status}</div>
              </div>
              <span className="nx-row-muted">{rupiah(o.harga)}</span>
            </div>
          ))}
          <p className="nx-field-help">Tandai lunas lewat /lunas KODE di bot.</p>
        </section>
      </div>
    </main>
  );
}
