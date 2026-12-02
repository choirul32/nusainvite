import Link from 'next/link';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { getDb, dbSiap } from '@/lib/db';
import { ringkasan, daftarTamu, daftarCheckin } from '@/lib/dashboard';
import { ambilAcara, daftarAudit } from '@/lib/acara';
import ScanQR from './ScanQR';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Nusainvite — Dashboard' };

const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const tabs: [string, string][] = [['ringkasan', 'Ringkasan'], ['tamu', 'Tamu'], ['checkin', 'Check-in'], ['acara', 'Acara']];

export default async function MiniApp({ searchParams }: {
  searchParams: Promise<{ tab?: string; q?: string; status?: string; sesi?: string; ok?: string; err?: string }>;
}) {
  const p = await searchParams;
  const tab = p.tab || 'ringkasan';
  const q = p.q || '';
  const status = (p.status as '' | 'hadir' | 'tidak' | 'belum') || '';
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
  if (!dbSiap()) return <main style={{ padding: 24 }}><h1 style={{ fontSize: 20 }}>Database belum terhubung</h1></main>;

  const db = await getDb();
  const r = await ringkasan(db, sesi.projectId);
  const sesiId = p.sesi || r.sesi[r.sesi.length - 1]?.id || '';

  return (
    <main style={{ maxWidth: 480, margin: '0 auto', padding: '18px 14px 40px' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 10 }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: '.14em', color: '#55617A' }}>NUSAINVITE</div>
          <div style={{ fontSize: 17, fontWeight: 700 }}>{sesi.nama} · {sesi.peran === 'pemilik' ? 'Pemilik' : 'Petugas'}</div>
        </div>
        <div style={{ fontSize: 11, color: '#55617A' }}>Acara #{sesi.projectId}</div>
      </header>

      <nav style={{ display: 'flex', gap: 5, marginBottom: 12 }}>
        {tabs.map(([k, label]) => (
          <Link key={k} href={`/app?tab=${k}`} style={{
            flex: 1, textAlign: 'center', padding: '8px 0', borderRadius: 9, fontSize: 11.5, fontWeight: 700, textDecoration: 'none',
            background: tab === k ? '#14233B' : '#F4F1EA', color: tab === k ? '#fff' : '#14233B',
          }}>{label}</Link>
        ))}
      </nav>

      {p.ok && <Pesan warna="#D5EBDD" teks={p.ok} />}
      {p.err && <Pesan warna="#F6DAD3" teks={p.err} />}

      {tab === 'ringkasan' && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
            <Kartu label="TAMU DIUNDANG" nilai={angka(r.diundang)} ket={`${r.dibuka} sudah membuka`} />
            <Kartu label="SUDAH MENJAWAB" nilai={angka(r.hadir + r.tidak)} ket={`${r.belum} belum jawab`} />
            <Kartu label="AKAN DATANG" nilai={angka(r.orangHadir)} ket="orang di sesi terakhir" />
            <Kartu label="SUDAH CHECK-IN" nilai={angka(r.sudahCheckin)} ket="total semua sesi" />
          </div>
          <Kotak judul="Rekap per sesi">
            {r.sesi.length === 0 && <div style={{ fontSize: 12, color: '#55617A' }}>Belum ada sesi.</div>}
            {r.sesi.map((s) => (
              <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '7px 0', borderTop: '1px solid #F0EDE4' }}>
                <span>{s.nama}</span>
                <span style={{ color: '#55617A' }}>{s.hadir} tamu · {s.orang} orang · {s.checkin} check-in</span>
              </div>
            ))}
          </Kotak>
          <div style={{ marginTop: 12, background: '#F4F1EA', borderRadius: 14, padding: 14, fontSize: 12, lineHeight: 1.7 }}>
            <b>Status RSVP</b><br />
            Hadir {r.hadir} · Tidak {r.tidak} · Belum {r.belum}
          </div>
        </>
      )}

      {tab === 'tamu' && (
        <>
          <form method="get" action="/app" style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input type="hidden" name="tab" value="tamu" />
            <input name="q" defaultValue={q} placeholder="Cari nama atau kategori" style={{ flex: 1, padding: '10px 12px', border: '1px solid #C9D0E0', borderRadius: 10, fontSize: 13 }} />
            <button type="submit" style={{ padding: '10px 14px', borderRadius: 10, border: 0, background: '#14233B', color: '#fff', fontSize: 13, fontWeight: 700 }}>Cari</button>
          </form>
          <div style={{ display: 'flex', gap: 6, marginBottom: 10, flexWrap: 'wrap' }}>
            {([['', 'Semua'], ['hadir', 'Hadir'], ['tidak', 'Tidak'], ['belum', 'Belum']] as const).map(([k, label]) => (
              <Link key={k} href={`/app?tab=tamu&q=${encodeURIComponent(q)}&status=${k}`} style={{
                fontSize: 11, textDecoration: 'none', padding: '5px 10px', borderRadius: 999,
                background: status === k ? '#14233B' : '#fff', color: status === k ? '#fff' : '#55617A', border: '1px solid #C9D0E0',
              }}>{label}</Link>
            ))}
          </div>
          <DaftarTamu rows={await daftarTamu(db, sesi.projectId, q, 50, status)} />
          <p style={{ fontSize: 11, color: '#55617A', marginTop: 10 }}>Menampilkan maksimal 50 tamu.</p>

          {sesi.peran === 'pemilik' && (
            <>
              <Kotak judul="Tambah tamu">
                <form method="post" action="/api/tamu" style={{ display: 'flex', gap: 6 }}>
                  <input type="hidden" name="aksi" value="tambah" />
                  <input name="nama" placeholder="Nama tamu" required style={{ flex: 1, padding: '9px 11px', border: '1px solid #C9D0E0', borderRadius: 9, fontSize: 12.5 }} />
                  <input name="kuota" type="number" min={1} max={20} defaultValue={2} style={{ width: 62, padding: '9px 8px', border: '1px solid #C9D0E0', borderRadius: 9, fontSize: 12.5 }} />
                  <button type="submit" style={{ padding: '9px 12px', borderRadius: 9, border: 0, background: '#14233B', color: '#fff', fontSize: 12, fontWeight: 700 }}>Tambah</button>
                </form>
              </Kotak>

              <Kotak judul="Impor CSV">
                <form method="post" action="/api/tamu" encType="multipart/form-data">
                  <input type="hidden" name="aksi" value="impor" />
                  <input type="file" name="berkas" accept=".csv,text/csv" required style={{ fontSize: 12, width: '100%' }} />
                  <div style={{ fontSize: 10.5, color: '#55617A', margin: '6px 0' }}>Format: <code>nama,kuota</code> per baris. Maksimal 1000 baris.</div>
                  <button type="submit" style={{ width: '100%', padding: '9px 0', borderRadius: 9, border: '1px solid #C9D0E0', background: '#F4F1EA', fontSize: 12, fontWeight: 700 }}>Impor</button>
                </form>
                <a href="/api/tamu" style={{ display: 'block', textAlign: 'center', marginTop: 8, fontSize: 11.5, color: '#14233B' }}>Unduh CSV tamu</a>
              </Kotak>
            </>
          )}
        </>
      )}

      {tab === 'checkin' && (
        <>
          <form method="get" action="/app" style={{ marginBottom: 10 }}>
            <input type="hidden" name="tab" value="checkin" />
            <select name="sesi" defaultValue={sesiId} style={{ width: '100%', padding: '10px 12px', border: '1px solid #C9D0E0', borderRadius: 10, fontSize: 13 }}>
              {r.sesi.map((s) => <option key={s.id} value={s.id}>{s.nama} · {s.checkin}/{s.orang} orang</option>)}
            </select>
            <button type="submit" style={{ marginTop: 6, width: '100%', padding: '8px 0', borderRadius: 9, border: '1px solid #C9D0E0', background: '#fff', fontSize: 12, fontWeight: 700 }}>Ganti sesi</button>
          </form>

          {!sesiId && <p style={{ fontSize: 12, color: '#55617A' }}>Belum ada sesi untuk check-in.</p>}
          {sesiId && <ScanQR sessionId={sesiId} />}

          <Kotak judul="Cari nama manual">
            <form method="get" action="/app" style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <input type="hidden" name="tab" value="checkin" />
              <input type="hidden" name="sesi" value={sesiId} />
              <input name="q" defaultValue={q} placeholder="Nama tamu" style={{ flex: 1, padding: '9px 11px', border: '1px solid #C9D0E0', borderRadius: 9, fontSize: 12.5 }} />
              <button type="submit" style={{ padding: '9px 12px', borderRadius: 9, border: 0, background: '#14233B', color: '#fff', fontSize: 12, fontWeight: 700 }}>Cari</button>
            </form>
            {(await daftarTamu(db, sesi.projectId, q, 10)).map((t) => (
              <form key={t.id} method="post" action="/api/checkin" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, borderTop: '1px solid #F0EDE4', padding: '8px 0' }}>
                <input type="hidden" name="sessionId" value={sesiId} />
                <input type="hidden" name="guestId" value={t.id} />
                <div>
                  <div style={{ fontSize: 12.5, fontWeight: 700 }}>{t.nama}</div>
                  <div style={{ fontSize: 11, color: '#55617A' }}>{t.kategori || '—'} · kuota {t.kuota}</div>
                </div>
                <button type="submit" disabled={t.status !== 'hadir'} style={{
                  border: 0, borderRadius: 8, padding: '7px 11px', fontSize: 11, fontWeight: 700,
                  background: t.status === 'hadir' ? '#14233B' : '#E2E8DF', color: t.status === 'hadir' ? '#fff' : '#55617A',
                }}>{t.status === 'hadir' ? 'Check-in' : 'Belum RSVP'}</button>
              </form>
            ))}
          </Kotak>

          <Kotak judul="Riwayat sesi ini">
            {(await daftarCheckin(db, sesi.projectId, sesiId)).map((h, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '7px 0', borderTop: '1px solid #F0EDE4' }}>
                <span>{h.nama} {h.orang > 0 && <span style={{ color: '#55617A' }}>· {h.orang} org</span>}</span>
                <span style={{ color: '#55617A' }}>{jam(h.waktu)} · {h.petugas}</span>
              </div>
            ))}
            {(await daftarCheckin(db, sesi.projectId, sesiId)).length === 0 && <div style={{ fontSize: 12, color: '#55617A' }}>Belum ada check-in.</div>}
          </Kotak>
        </>
      )}

      {tab === 'acara' && <LayarAcara projectId={sesi.projectId} peran={sesi.peran} />}
    </main>
  );
}

async function LayarAcara({ projectId, peran }: { projectId: number; peran: 'pemilik' | 'petugas' }) {
  const a = await ambilAcara(await getDb(), projectId);
  if (!a) return <p style={{ fontSize: 12 }}>Acara tidak ditemukan.</p>;
  const audit = await daftarAudit(await getDb(), projectId, 8);
  const bisa = peran === 'pemilik';
  const tgl = (iso?: string | null) => (iso ? iso.slice(0, 16) : '');

  return (
    <>
      <Kotak judul="Detail acara">
        <form method="post" action="/api/acara">
          <input type="hidden" name="aksi" value="draft" />
          <Field label="Nama mempelai 1"><input name="nama1" defaultValue={a.draft.nama1} disabled={!bisa} style={input} /></Field>
          <Field label="Nama mempelai 2"><input name="nama2" defaultValue={a.draft.nama2} disabled={!bisa} style={input} /></Field>
          <Field label="Batas ubah RSVP"><input type="datetime-local" name="batas_rsvp" defaultValue={tgl(a.draft.batas_rsvp)} disabled={!bisa} style={input} /></Field>
          {bisa && <button type="submit" style={{ width: '100%', padding: '11px 0', borderRadius: 10, border: 0, background: '#14233B', color: '#fff', fontSize: 13, fontWeight: 700 }}>Simpan draft</button>}
        </form>
      </Kotak>

      <Kotak judul="Sesi acara">
        {a.sesi.map((s) => (
          <div key={s.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, fontSize: 12, padding: '7px 0', borderTop: '1px solid #F0EDE4' }}>
            <span>{s.nama}</span>
            <span style={{ color: '#55617A', flex: 1, textAlign: 'right' }}>{jam(s.mulai)} · {s.lokasi || 'lokasi menyusul'}</span>
            {bisa && (
              <form method="post" action="/api/sesi">
                <input type="hidden" name="aksi" value="hapus" />
                <input type="hidden" name="id" value={s.id} />
                <button type="submit" style={{ border: '1px solid #F0D5CE', background: '#F6DAD3', color: '#B4533C', borderRadius: 7, fontSize: 10, fontWeight: 700, padding: '4px 7px' }}>Hapus</button>
              </form>
            )}
          </div>
        ))}
        {bisa && (
          <form method="post" action="/api/sesi" style={{ borderTop: '1px solid #F0EDE4', paddingTop: 10, marginTop: 6 }}>
            <input type="hidden" name="aksi" value="tambah" />
            <Field label="Nama sesi"><input name="nama" placeholder="Resepsi" style={input} required /></Field>
            <Field label="Mulai"><input type="datetime-local" name="mulai" style={input} required /></Field>
            <Field label="Lokasi"><input name="lokasi" placeholder="Gedung Serbaguna" style={input} /></Field>
            <button type="submit" style={{ width: '100%', padding: '9px 0', borderRadius: 9, border: '1px solid #C9D0E0', background: '#F4F1EA', fontSize: 12, fontWeight: 700 }}>Tambah sesi</button>
          </form>
        )}
      </Kotak>

      <Kotak judul="Aktivitas terakhir">
        {audit.length === 0 && <div style={{ fontSize: 12, color: '#55617A' }}>Belum ada aktivitas.</div>}
        {audit.map((a, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, padding: '6px 0', borderTop: '1px solid #F0EDE4', gap: 8 }}>
            <span>{a.aksi.replace(/\./g, ' · ')}</span>
            <span style={{ color: '#55617A' }}>{a.aktor || 'sistem'} · {jam(a.waktu)}</span>
          </div>
        ))}
      </Kotak>

      <Kotak judul="Penerbitan">
        <div style={{ fontSize: 12, lineHeight: 1.7 }}>
          Status: <b>{a.publishedAt ? 'Terbit' : 'Belum terbit'}</b><br />
          {a.publishedAt && <span style={{ color: '#55617A' }}>Terakhir terbit {jam(a.publishedAt)}</span>}
          {a.terbit && <div style={{ marginTop: 4, color: '#55617A' }}>Tamu melihat: {a.terbit.nama1} &amp; {a.terbit.nama2}</div>}
        </div>
        {bisa && (
          <form method="post" action="/api/acara" style={{ marginTop: 10 }}>
            <input type="hidden" name="aksi" value="terbit" />
            <button type="submit" style={{ width: '100%', padding: '11px 0', borderRadius: 10, border: '1px solid #14233B', background: '#fff', color: '#14233B', fontSize: 13, fontWeight: 700 }}>
              Terbitkan perubahan
            </button>
          </form>
        )}
      </Kotak>
    </>
  );
}

const input: React.CSSProperties = { width: '100%', padding: '9px 11px', border: '1px solid #C9D0E0', borderRadius: 9, fontSize: 13, marginTop: 3 };

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label style={{ display: 'block', marginBottom: 9 }}><span style={{ fontSize: 11, color: '#55617A', fontWeight: 600 }}>{label}</span>{children}</label>;
}

function DaftarTamu({ rows }: { rows: { id: string; nama: string; kategori: string; kuota: number; status: 'hadir' | 'tidak' | null; dibuka: boolean }[] }) {
  return (
    <div style={{ background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, overflow: 'hidden' }}>
      {rows.length === 0 && <div style={{ padding: 14, fontSize: 12, color: '#55617A' }}>Tidak ada tamu yang cocok.</div>}
      {rows.map((t) => (
        <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '11px 14px', borderTop: '1px solid #F0EDE4', fontSize: 12.5 }}>
          <div>
            <div style={{ fontWeight: 700 }}>{t.nama}</div>
            <div style={{ color: '#55617A', fontSize: 11 }}>{t.kategori || '—'} · kuota {t.kuota}{t.dibuka ? ' · dibuka' : ''}</div>
          </div>
          <span style={{ alignSelf: 'center', fontSize: 10.5, fontWeight: 700, padding: '3px 8px', borderRadius: 999, background: t.status === 'hadir' ? '#D5EBDD' : t.status === 'tidak' ? '#F6DAD3' : '#FCEBC9', color: '#14233B' }}>
            {t.status === 'hadir' ? 'Hadir' : t.status === 'tidak' ? 'Tidak' : 'Belum'}
          </span>
        </div>
      ))}
    </div>
  );
}

function Kotak({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <div style={{ marginTop: 12, background: '#fff', border: '1px solid #C9D0E0', borderRadius: 14, padding: 14 }}>
      <div style={{ fontSize: 12, fontWeight: 700, marginBottom: 8 }}>{judul}</div>
      {children}
    </div>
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

function Pesan({ warna, teks }: { warna: string; teks: string }) {
  return <div style={{ background: warna, borderRadius: 10, padding: '9px 12px', fontSize: 12, marginBottom: 10 }}>{teks}</div>;
}

function jam(iso: string) {
  try { return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso)); }
  catch { return iso; }
}
