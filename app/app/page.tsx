import Link from 'next/link';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { getDb, dbSiap } from '@/lib/db';
import { ringkasan, daftarTamu } from '@/lib/dashboard';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nusainvite — Dashboard' };

const rp = (n: number) => new Intl.NumberFormat('id-ID').format(n);

export default async function MiniApp({ searchParams }: { searchParams: Promise<{ tab?: string; q?: string }> }) {
  const { tab = 'ringkasan', q = '' } = await searchParams;
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');

  if (!sesi) {
    return (
      <main style={{ padding: 24, maxWidth: 430, margin: '0 auto' }}>
        <h1 style={{ fontSize: 22 }}>Buka dari Telegram</h1>
        <p style={{ color: '#55617A', lineHeight: 1.6 }}>
          Dashboard ini hanya bisa dibuka lewat tombol di bot Telegram Nusainvite, supaya identitasmu terverifikasi.
        </p>
      </main>
    );
  }
  if (!dbSiap()) {
    return <main style={{ padding: 24 }}><h1 style={{ fontSize: 20 }}>Database belum terhubung</h1></main>;
  }

  const db = await getDb();
  const r = await ringkasan(db, sesi.projectId);
  const tamu = tab === 'tamu' ? await daftarTamu(db, sesi.projectId, q) : [];

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '18px 14px 40px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: '.14em', color: '#55617A' }}>NUSAINVITE</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{sesi.nama} · {sesi.peran === 'pemilik' ? 'Pemilik' : 'Petugas'}</div>
        </div>
        <div style={{ fontSize: 11, color: '#55617A' }}>Acara #{sesi.projectId}</div>
      </header>

      <nav style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
        {[['ringkasan', 'Ringkasan'], ['tamu', 'Tamu']].map(([k, label]) => (
          <Link key={k} href={`/app?tab=${k}`} style={{
            flex: 1, textAlign: 'center', padding: '9px 0', borderRadius: 10, fontSize: 12, fontWeight: 700,
            textDecoration: 'none', background: tab === k ? '#14233B' : '#F4F1EA', color: tab === k ? '#fff' : '#14233B',
          }}>{label}</Link>
        ))}
      </nav>

      {tab === 'ringkasan' ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <Kartu label="TAMU DIUNDANG" nilai={rp(r.diundang)} ket={`${r.dibuka} sudah membuka`} />
            <Kartu label="SUDAH MENJAWAB" nilai={`${r.hadir + r.tidak}`} ket={`${r.belum} belum jawab`} />
            <Kartu label="AKAN DATANG" nilai={rp(r.orangHadir)} ket="orang (semua sesi)" />
            <Kartu label="SUDAH CHECK-IN" nilai={rp(r.sudahCheckin)} ket="total semua sesi" />
          </div>

          <div style={{ marginTop: 14, background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, padding: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>Rekap per sesi</div>
            {r.sesi.length === 0 && <div style={{ fontSize: 12, color: '#55617A' }}>Belum ada sesi.</div>}
            {r.sesi.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '7px 0', borderTop: '1px solid #F0EDE4' }}>
                <span>{s.nama}</span>
                <span style={{ color: '#55617A' }}>{s.hadir} tamu · {s.orang} orang · {s.checkin} check-in</span>
              </div>
            ))}
          </div>

          <div style={{ marginTop: 14, background: '#F4F1EA', borderRadius: 14, padding: 14, fontSize: 12, lineHeight: 1.7 }}>
            <b>Status RSVP</b><br />
            Hadir {r.hadir} · Tidak {r.tidak} · Belum {r.belum}
          </div>
        </>
      ) : (
        <>
          <form method="get" action="/app" style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
            <input type="hidden" name="tab" value="tamu" />
            <input name="q" defaultValue={q} placeholder="Cari nama atau kategori" style={{ flex: 1, padding: '10px 12px', border: '1px solid #C9D0E0', borderRadius: 10, fontSize: 13 }} />
            <button type="submit" style={{ padding: '10px 14px', borderRadius: 10, border: 0, background: '#14233B', color: '#fff', fontSize: 13, fontWeight: 700 }}>Cari</button>
          </form>

          <div style={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, overflow: 'hidden' }}>
            {tamu.length === 0 && <div style={{ padding: 14, fontSize: 12, color: '#55617A' }}>Tidak ada tamu yang cocok.</div>}
            {tamu.map((t) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '11px 14px', borderTop: '1px solid #F0EDE4', fontSize: 12.5 }}>
                <div>
                  <div style={{ fontWeight: 700 }}>{t.nama}</div>
                  <div style={{ color: '#55617A', fontSize: 11 }}>{t.kategori || '—'} · kuota {t.kuota}</div>
                </div>
                <span style={{ alignSelf: 'center', fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: t.status === 'hadir' ? '#D5EBDD' : t.status === 'tidak' ? '#F6DAD3' : '#FCEBC9', color: '#14233B' }}>
                  {t.status === 'hadir' ? 'Hadir' : t.status === 'tidak' ? 'Tidak' : 'Belum'}
                </span>
              </div>
            ))}
          </div>
          <p style={{ fontSize: 11, color: '#55617A', marginTop: 10 }}>Menampilkan maksimal 50 tamu.</p>
        </>
      )}
    </main>
  );
}

function Kartu({ label, nilai, ket }: { label: string; nilai: string; ket: string }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, padding: '12px 13px' }}>
      <div style={{ fontSize: 9.5, letterSpacing: '.1em', color: '#55617A', fontWeight: 700 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 800, margin: '4px 0 2px' }}>{nilai}</div>
      <div style={{ fontSize: 10.5, color: '#55617A' }}>{ket}</div>
    </div>
  );
}
