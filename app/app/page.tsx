import Link from 'next/link';
import { redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { bacaSesi, NAMA_COOKIE } from '@/lib/session';
import { getDb, dbSiap } from '@/lib/db';
import { ringkasan, daftarTamu, daftarCheckin } from '@/lib/dashboard';
import { sesiSah, daftarAnggota } from '@/lib/anggota';
import { ambilAcara, daftarAudit } from '@/lib/acara';
import { statusPersetujuan, type StatusPersetujuan } from '@/lib/persetujuan';
import { isoKeInputWib } from '@/lib/waktu';
import { tamuBelumJawab, statusPengingat, teksPengingat } from '@/lib/pengingat';
import { ringkasMetrik } from '@/lib/metrik';
import { faktaAcara, hitungLangkah, hitungMundur, statusAcara, wajibLengkap, tautanBagian, type FaktaAcara } from '@/lib/langkah-acara';
import ScanQR from './ScanQR';
import FotoInput from './FotoInput';
import '../ui.css';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard' };

const PER_HALAMAN = 50;
const angka = (n: number) => new Intl.NumberFormat('id-ID').format(n);

const tabs: { kunci: string; label: string; ikon: React.ReactNode }[] = [
  { kunci: 'ringkasan', label: 'Ringkasan', ikon: <path d="M4 19V9m5 10V5m5 14v-7m5 7V8" /> },
  { kunci: 'tamu', label: 'Tamu', ikon: <path d="M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm7.5 9v-1a4 4 0 0 0-3-3.87M15 4.13A4 4 0 0 1 15 11.9" /> },
  { kunci: 'checkin', label: 'Check-in', ikon: <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16" /> },
  { kunci: 'acara', label: 'Acara', ikon: <path d="M8 3v3m8-3v3M4.5 9h15M6 6h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z" /> },
];

export default async function MiniApp({ searchParams }: {
  searchParams: Promise<{ tab?: string; q?: string; status?: string; sesi?: string; hal?: string; ok?: string; err?: string }>;
}) {
  const p = await searchParams;
  const tabMinta = p.tab || 'ringkasan';
  const q = p.q || '';
  const hal = Math.max(1, Math.floor(Number(p.hal)) || 1);
  const status = (p.status as '' | 'hadir' | 'tidak' | 'belum') || '';
  const c = await cookies();
  const sesi = bacaSesi(c.get(NAMA_COOKIE)?.value, process.env.SESSION_SECRET || '');
  const tab = sesi?.peran === 'petugas' ? 'checkin' : tabMinta;

  if (!sesi) {
    return (
      <main className="nx-wrap">
        <div className="nx-head">
          <div className="nx-eyebrow">NUSAINVITE · BOARDING PASS</div>
          <div className="nx-title">Buka dari Telegram</div>
          <div className="nx-sub">Dashboard ini hanya bisa dibuka lewat bot Nusainvite supaya identitasmu terverifikasi.</div>
        </div>
        <div className="nx-card">
          <div className="nx-card-title">Cara masuk</div>
          <p className="nx-field-help" style={{ fontSize: 12 }}>
            Buka bot Telegram, kirim <span className="nx-code">/masuk</span>, lalu tempel kode 8 huruf di halaman masuk.
          </p>
          <Link className="nx-btn nx-btn-amber nx-btn-block" href="/masuk" style={{ marginTop: 10, textDecoration: 'none' }}>
            Buka halaman masuk
          </Link>
        </div>
      </main>
    );
  }
  if (!dbSiap()) {
    return (
      <main className="nx-wrap">
        <div className="nx-head">
          <div className="nx-eyebrow">NUSAINVITE</div>
          <div className="nx-title">Database belum terhubung</div>
        </div>
        <div className="nx-card">Cek <span className="nx-code">DATABASE_URL</span> di server, lalu muat ulang halaman.</div>
      </main>
    );
  }

  const db = await getDb();
  if (!(await sesiSah(db, sesi))) {
    return (
      <main className="nx-wrap">
        <div className="nx-head">
          <div className="nx-eyebrow">NUSAINVITE · AKSES</div>
          <div className="nx-title">Akses sudah dicabut</div>
          <div className="nx-sub">Akunmu tidak lagi terdaftar di acara ini.</div>
        </div>
        <div className="nx-card">
          <p className="nx-field-help" style={{ fontSize: 12 }}>
            Minta admin Nusainvite menambahkanmu kembali, lalu kirim <span className="nx-code">/masuk</span> di bot Telegram.
          </p>
        </div>
      </main>
    );
  }

  if (sesi.peran === 'admin' && sesi.projectId === 0) redirect('/app/semua');

  const r = await ringkasan(db, sesi.projectId);
  const sesiId = p.sesi || r.sesi[r.sesi.length - 1]?.id || '';
  const acara = tab === 'ringkasan' ? await ambilAcara(db, sesi.projectId) : null;
  const belumJawab = tab === 'ringkasan' && sesi.peran === 'admin'
    ? await tamuBelumJawab(db, sesi.projectId, process.env.APP_URL || '', 500)
    : [];
  const pengingat = tab === 'ringkasan' && sesi.peran === 'admin'
    ? await statusPengingat(db, sesi.projectId)
    : null;
  const namaAcara = [acara?.draft.nama1, acara?.draft.nama2].filter(Boolean).join(' & ') || 'acara ini';
  const metrik = tab === 'ringkasan' ? await ringkasMetrik(db, sesi.projectId, 7) : null;
  const dijawab = r.hadir + r.tidak;
  const persen = r.diundang > 0 ? Math.round((dijawab / r.diundang) * 100) : 0;
  /* Ambil satu baris lebih untuk tahu apakah masih ada halaman berikutnya. */
  const halamanTamu = tab === 'tamu'
    ? await daftarTamu(db, sesi.projectId, q, PER_HALAMAN + 1, status, '', (hal - 1) * PER_HALAMAN)
    : [];
  const riwayat = sesiId ? await daftarCheckin(db, sesi.projectId, sesiId) : [];
  const fakta = await faktaAcara(db, sesi.projectId, acara);
  const judulAcara = fakta ? [fakta.nama1, fakta.nama2].filter(Boolean).join(' & ') : '';
  const lencana = fakta ? statusAcara(fakta) : null;
  const mundur = fakta ? hitungMundur(fakta.sesi) : null;

  return (
    <main className="nx-wrap nx-dash">
      <header className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE · {sesi.peran === 'admin' ? 'ADMIN' : 'PETUGAS'} · ACARA #{sesi.projectId}</div>
        <div className="nx-title">{judulAcara || 'Nama mempelai belum diisi'}</div>
        <div className="nx-head-status">
          {lencana && <span className={`nx-lencana nx-lencana-${lencana.nada}`}>{lencana.label}</span>}
          {mundur && <span className="nx-chip">{mundur.label}</span>}
          <span className="nx-head-kecil">{sesi.nama || 'Pengelola'}</span>
        </div>
        {sesi.peran === 'admin' && (
          <Link href="/app/semua" className="nx-ganti-acara">⇄ Semua acara</Link>
        )}
      </header>

      <div className="nx-konten">
      {(p.ok || p.err) && (
        <div className={`nx-toast ${p.err ? 'nx-toast-err' : 'nx-toast-ok'}`} role="status">{p.err ? `⚠ ${p.err}` : `✓ ${p.ok}`}</div>
      )}

      {tab === 'ringkasan' && (
        <>
          {sesi.peran === 'admin' && fakta && <KartuLangkah fakta={fakta} />}
          <section className="nx-hero">
            <div>
              <div className="nx-hero-label">TAMU DIUNDANG</div>
              <div className="nx-hero-num">{angka(r.diundang)}</div>
              <div className="nx-tile-note">{r.dibuka} sudah membuka undangan</div>
              <div className="nx-progress" aria-hidden>
                <span style={{ width: `${Math.min(100, persen)}%` }} />
              </div>
              <div className="nx-tile-note" style={{ marginTop: 5 }}>{persen}% sudah menjawab RSVP</div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="nx-hero-label">AKAN DATANG</div>
              <div className="nx-hero-num" style={{ color: '#a2701a' }}>{angka(r.orangHadir)}</div>
              <div className="nx-tile-note">orang</div>
            </div>
          </section>

          {r.diundang === 0 ? (
            <div className="nx-card">
              <div className="nx-empty">
                <div className="nx-empty-icon">✈</div>
                <div className="nx-empty-title">Acara masih kosong</div>
                <div className="nx-empty-text">
                  Mulai dari menambah tamu, lalu kirim pratinjau ke klien dan terbitkan undangan.
                </div>
                <div className="nx-empty-actions">
                  <Link className="nx-btn nx-btn-amber" href="/app?tab=tamu" style={{ textDecoration: 'none' }}>Tambah tamu</Link>
                  <Link className="nx-btn nx-btn-soft" href="/app?tab=acara" style={{ textDecoration: 'none' }}>Atur acara</Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="nx-tiles">
              <Kartu label="SUDAH MENJAWAB" nilai={angka(dijawab)} ket={`${r.belum} belum jawab`} />
              <Kartu label="HADIR" nilai={angka(r.hadir)} ket={`${r.tidak} tidak hadir`} />
              <Kartu label="SUDAH CHECK-IN" nilai={angka(r.sudahCheckin)} ket="total semua sesi" />
              <Kartu label="SESI" nilai={angka(r.sesi.length)} ket={r.sesi.length ? 'siap check-in' : 'belum ada sesi'} />
            </div>
          )}

          <div className="nx-masonry">
          <Kotak judul="Rekap per sesi" catatan={`${r.sudahCheckin} check-in`}>
            {r.sesi.length === 0 ? (
              <div className="nx-empty">
                <div className="nx-empty-title">Belum ada sesi</div>
                <div className="nx-empty-text">Tambahkan sesi (mis. Akad, Resepsi) supaya tamu bisa RSVP dan check-in.</div>
                <div className="nx-empty-actions">
                  <Link className="nx-btn nx-btn-soft" href="/app?tab=acara" style={{ textDecoration: 'none' }}>Atur sesi</Link>
                </div>
              </div>
            ) : r.sesi.map((s) => (
              <div key={s.id} className="nx-row">
                <span style={{ fontWeight: 700 }}>{s.nama}</span>
                <span className="nx-row-muted">{s.hadir} tamu · {s.orang} orang · {s.checkin} check-in</span>
              </div>
            ))}
          </Kotak>

          {metrik && (
            <Kotak judul="Aktivitas 7 hari" catatan="dari data kunjungan">
              <div className="nx-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                <div>
                  <div className="nx-hero-num" style={{ fontSize: 22 }}>{metrik.bukaUndangan}</div>
                  <div className="nx-field-help">Undangan dibuka</div>
                </div>
                <div>
                  <div className="nx-hero-num" style={{ fontSize: 22 }}>{metrik.rsvpHadir + metrik.rsvpTidak}</div>
                  <div className="nx-field-help">Jawaban RSVP</div>
                </div>
                <div>
                  <div className="nx-hero-num" style={{ fontSize: 22 }}>{metrik.checkIn}</div>
                  <div className="nx-field-help">Check-in</div>
                </div>
              </div>
            </Kotak>
          )}

          {sesi.peran === 'admin' && (
            <Kotak judul="Pengingat tamu" catatan={`${belumJawab.length} belum menjawab`}>
              {belumJawab.length === 0 ? (
                <div className="nx-field-help" style={{ fontSize: 12 }}>
                  Semua tamu sudah menjawab RSVP. Tidak ada yang perlu diingatkan.
                </div>
              ) : (
                <>
                  <p className="nx-field-help" style={{ marginTop: 0 }}>
                    Salin pesan di bawah, kirim lewat WhatsApp. Tautan tiap tamu berbeda.
                    {pengingat && !pengingat.boleh && pengingat.bolehPada && (
                      <> Pengingat berikutnya bisa mulai {new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', timeZone: 'Asia/Jakarta' }).format(new Date(pengingat.bolehPada))}.</>
                    )}
                  </p>
                  <details>
                    <summary className="nx-field-help" style={{ cursor: 'pointer' }}>Lihat pesan siap kirim</summary>
                    <textarea
                      readOnly
                      value={teksPengingat(namaAcara, belumJawab)}
                      rows={6}
                      className="nx-input"
                      style={{ marginTop: 8, fontSize: 11.5, fontFamily: 'ui-monospace, monospace' }}
                    />
                  </details>
                  <form method="post" action="/api/pengingat" style={{ marginTop: 8 }}>
                    <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" disabled={pengingat ? !pengingat.boleh : false}>
                      {pengingat && !pengingat.boleh ? 'Sudah diingatkan (tunggu 3 hari)' : 'Tandai sudah diingatkan'}
                    </button>
                  </form>
                </>
              )}
            </Kotak>
          )}
          </div>
        </>
      )}

      {tab === 'tamu' && (
        <>
          <div className="nx-split">
          <div className="nx-split-main">
          <form method="get" action="/app" style={{ display: 'flex', gap: 7, marginTop: 11 }}>
            <input type="hidden" name="tab" value="tamu" />
            <input className="nx-input" name="q" defaultValue={q} placeholder="Cari nama atau kategori" />
            <button className="nx-btn" type="submit">Cari</button>
          </form>

          <div className="nx-chips" style={{ marginTop: 9 }}>
            {([['', 'Semua'], ['hadir', 'Hadir'], ['tidak', 'Tidak'], ['belum', 'Belum']] as const).map(([k, label]) => (
              <Link key={k} className={`nx-pill${status === k ? ' nx-pill-on' : ''}`} href={`/app?tab=tamu&q=${encodeURIComponent(q)}&status=${k}`}>
                {label}
              </Link>
            ))}
          </div>

          <DaftarTamu
            rows={halamanTamu.slice(0, PER_HALAMAN)}
            adaFilter={Boolean(q || status)}
            bisaHapus={sesi.peran === 'admin'}
          />
          {(hal > 1 || halamanTamu.length > PER_HALAMAN) && (
            <nav className="nx-chips" style={{ justifyContent: 'space-between', alignItems: 'center' }} aria-label="Halaman daftar tamu">
              {hal > 1 ? (
                <Link className="nx-pill" href={`/app?tab=tamu&q=${encodeURIComponent(q)}&status=${status}&hal=${hal - 1}`}>← Sebelumnya</Link>
              ) : <span />}
              <span className="nx-field-help">Halaman {hal}</span>
              {halamanTamu.length > PER_HALAMAN ? (
                <Link className="nx-pill" href={`/app?tab=tamu&q=${encodeURIComponent(q)}&status=${status}&hal=${hal + 1}`}>Berikutnya →</Link>
              ) : <span />}
            </nav>
          )}

          </div>
          <aside className="nx-split-side">
          {sesi.peran === 'admin' && (
            <>
              <Kotak judul="Tambah tamu" id="tambah-tamu">
                <form method="post" action="/api/tamu" style={{ display: 'grid', gap: 6 }}>
                  <input type="hidden" name="aksi" value="tambah" />
                  <input className="nx-input" name="nama" placeholder="Nama tamu" required />
                  <div style={{ display: 'flex', gap: 6 }}>
                    <input className="nx-input" name="kuota" type="number" min={1} max={20} defaultValue={2} style={{ width: 84 }} aria-label="Kuota orang" />
                    <button className="nx-btn" type="submit" style={{ flex: 1 }}>Tambah</button>
                  </div>
                </form>
                <p className="nx-field-help">Link undangan pribadi dibuat otomatis untuk setiap tamu.</p>
              </Kotak>

              <Kotak judul="Impor CSV">
                <form method="post" action="/api/tamu" encType="multipart/form-data">
                  <input type="hidden" name="aksi" value="impor" />
                  <label htmlFor="berkas-impor" className="nx-field-help" style={{ display: 'block', marginBottom: 4 }}>Berkas CSV tamu</label>
                  <input id="berkas-impor" type="file" name="berkas" accept=".csv,text/csv" required style={{ fontSize: 12, width: '100%' }} />
                  <div className="nx-field-help">Format: <span className="nx-code">nama,kuota</span> per baris. Maksimal 1000 baris.</div>
                  <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 8 }}>Impor</button>
                </form>
                {/* Unduhan berkas, bukan navigasi halaman: <a> memang benar di sini.
                    Aturan lint menyala karena rute dinamis app/[slug] membuat /api/tamu
                    terlihat seperti halaman. */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a href="/api/tamu" style={{ display: 'block', textAlign: 'center', marginTop: 8, fontSize: 11.5, color: '#14233B' }}>
                  Unduh CSV tamu (cadangan offline)
                </a>
              </Kotak>
            </>
          )}
          </aside>
          </div>
        </>
      )}

      {tab === 'checkin' && (
        <div className="nx-split">
          <div className="nx-split-main">
          <form method="get" action="/app" style={{ marginTop: 11 }}>
            <input type="hidden" name="tab" value="checkin" />
            <label className="nx-label" htmlFor="sesi-pilih">SESI CHECK-IN</label>
            <select id="sesi-pilih" className="nx-input" name="sesi" defaultValue={sesiId}>
              {r.sesi.map((s) => <option key={s.id} value={s.id}>{s.nama} · {s.checkin}/{s.orang} orang</option>)}
            </select>
            <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 7 }}>Ganti sesi</button>
          </form>

          {!sesiId && (
            <div className="nx-card">
              <div className="nx-empty">
                <div className="nx-empty-icon">◻</div>
                <div className="nx-empty-title">Belum ada sesi</div>
                <div className="nx-empty-text">Check-in butuh sesi. Buat sesi dulu di tab Acara.</div>
                <div className="nx-empty-actions">
                  <Link className="nx-btn nx-btn-soft" href="/app?tab=acara" style={{ textDecoration: 'none' }}>Buat sesi</Link>
                </div>
              </div>
            </div>
          )}
          {sesiId && <div className="nx-card"><ScanQR sessionId={sesiId} /></div>}

          </div>
          <aside className="nx-split-side">
          <Kotak judul="Cari nama manual">
            <form method="get" action="/app" style={{ display: 'flex', gap: 7, marginBottom: 4 }}>
              <input type="hidden" name="tab" value="checkin" />
              <input type="hidden" name="sesi" value={sesiId} />
              <input className="nx-input" name="q" defaultValue={q} placeholder="Nama tamu" />
              <button className="nx-btn" type="submit">Cari</button>
            </form>
            {(await daftarTamu(db, sesi.projectId, q, 10, '', sesiId)).map((t) => (
              <form key={t.id} method="post" action="/api/checkin" className="nx-row" style={{ margin: 0 }}>
                <input type="hidden" name="sessionId" value={sesiId} />
                <input type="hidden" name="guestId" value={t.id} />
                <div>
                  <div className="nx-item-name">{t.nama}</div>
                  <div className="nx-item-meta">{t.kategori || '—'} · kuota {t.kuota}</div>
                </div>
                <button type="submit" disabled={t.status !== 'hadir'} className={`nx-btn${t.status === 'hadir' ? '' : ' nx-btn-soft'}`} style={{ fontSize: 11, padding: '7px 10px' }}>
                  {t.status === 'hadir' ? 'Check-in' : 'Belum RSVP'}
                </button>
              </form>
            ))}
          </Kotak>

          <RiwayatCheckin rows={riwayat} />
          </aside>
        </div>
      )}

      {tab === 'acara' && <LayarAcara projectId={sesi.projectId} peran={sesi.peran} />}
      </div>

      {sesi.peran === 'admin' && (
      <nav className="nx-nav" aria-label="Navigasi utama">
        {tabs.map((t) => (
          <Link key={t.kunci} href={`/app?tab=${t.kunci}`} className={tab === t.kunci ? 'nx-on' : undefined}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              {t.ikon}
            </svg>
            {t.label}
          </Link>
        ))}
      </nav>
      )}
    </main>
  );
}

async function LayarAcara({ projectId, peran }: { projectId: number; peran: 'admin' | 'petugas' }) {
  const a = await ambilAcara(await getDb(), projectId);
  if (!a) return <p style={{ fontSize: 12, marginTop: 12 }}>Acara tidak ditemukan.</p>;
  const audit = await daftarAudit(await getDb(), projectId, 8);
  const petugas = await daftarAnggota(await getDb(), projectId);
  const bisa = peran === 'admin';
  const statusSetuju = await statusPersetujuan(await getDb(), projectId);
  const bolehTerbitKini = statusSetuju === 'disetujui';
  const TEKS_SETUJU: Record<StatusPersetujuan, string> = {
    belum: 'Belum dikirim ke klien.',
    menunggu: 'Menunggu klien menyetujui pratinjau.',
    revisi: 'Klien meminta revisi. Ubah lalu kirim pratinjau baru.',
    disetujui: 'Disetujui klien. Siap diterbitkan.',
    berubah: 'Draft berubah sejak pratinjau dikirim. Kirim pratinjau baru.',
  };
  const tgl = (iso?: string | null) => isoKeInputWib(iso);

  const d = a.draft;
  const temaBiru = d.tema === 'biru';
  const fakta = await faktaAcara(await getDb(), projectId, a);
  const syarat = fakta ? wajibLengkap(fakta) : { ok: false, kurang: ['data acara'] };
  const galeri = (d.galeri ?? []).filter((x): x is string => typeof x === 'string').slice(0, 6);
  const kisah = (i: number) => d.kisah?.[i];
  const tarikan = (kunci: string) => (d as unknown as Record<string, string | undefined>)[kunci] ?? '';

  const BAGIAN = [
    ['detail', 'Detail & Sesi'], ['isi', 'Isi & Foto'], ['tampilan', 'Tampilan & Musik'], ['petugas', 'Petugas'], ['terbit', 'Persetujuan & Terbit'],
  ] as const;
  return (
    <div data-bagian-wrap className="nx-bagian">
      <nav className="nx-chips nx-chips-bagian" aria-label="Bagian pengaturan acara">
        {BAGIAN.map(([k, label]) => (
          <a key={k} href={`#b=${k}`} data-chip={k} className="nx-pill">{label}</a>
        ))}
      </nav>

      <div data-bagian="detail" className="nx-masonry">
      <Kotak id="kartu-detail" judul="Detail acara" catatan={a.publishedAt ? `terbit ${jam(a.publishedAt)}` : 'belum terbit'}>
        <form method="post" action="/api/acara">
          <input type="hidden" name="aksi" value="draft" />
          <Field label="Nama mempelai 1"><input className="nx-input" name="nama1" defaultValue={a.draft.nama1} disabled={!bisa} /></Field>
          <Field label="Nama mempelai 2"><input className="nx-input" name="nama2" defaultValue={a.draft.nama2} disabled={!bisa} /></Field>
          <Field label="Batas ubah RSVP (WIB)"><input className="nx-input" type="datetime-local" name="batas_rsvp" defaultValue={tgl(a.draft.batas_rsvp)} disabled={!bisa} /></Field>
          {bisa && <button className="nx-btn nx-btn-block" type="submit" style={{ marginTop: 8 }}>Simpan draft</button>}
        </form>
      </Kotak>

      <Kotak id="kartu-sesi" judul="Sesi acara" catatan={`${a.sesi.length} sesi`}>
        {a.sesi.length === 0 && (
          <div className="nx-empty">
            <div className="nx-empty-title">Belum ada sesi</div>
            <div className="nx-empty-text">Sesi dipakai untuk RSVP per acara (mis. Akad 08.00, Resepsi 11.00).</div>
          </div>
        )}
        {a.sesi.map((s) => (
          <div key={s.id}>
            <div className="nx-row">
              <div>
                <div className="nx-item-name">{s.nama}</div>
                <div className="nx-item-meta">{jam(s.mulai)} · {s.lokasi || 'lokasi menyusul'}</div>
              </div>
              {bisa && (
                <form method="post" action="/api/sesi" data-konfirmasi={`Hapus sesi ${s.nama}? RSVP dan check-in tamu untuk sesi ini ikut terhapus.`}>
                  <input type="hidden" name="aksi" value="hapus" />
                  <input type="hidden" name="id" value={s.id} />
                  <button className="nx-btn-danger" type="submit">Hapus</button>
                </form>
              )}
            </div>
            {bisa && (
              <details style={{ margin: '0 0 6px' }}>
                <summary className="nx-field-help" style={{ cursor: 'pointer' }}>Ubah sesi</summary>
                <form method="post" action="/api/sesi" style={{ marginTop: 6 }}>
                  <input type="hidden" name="aksi" value="ubah" />
                  <input type="hidden" name="id" value={s.id} />
                  <Field label="Nama sesi"><input className="nx-input" name="nama" defaultValue={s.nama} required /></Field>
                  <Field label="Mulai (WIB)"><input className="nx-input" type="datetime-local" name="mulai" defaultValue={isoKeInputWib(s.mulai)} required /></Field>
                  <Field label="Lokasi"><input className="nx-input" name="lokasi" defaultValue={s.lokasi || ''} /></Field>
                  <button className="nx-btn nx-btn-soft nx-btn-block" type="submit">Simpan perubahan</button>
                </form>
              </details>
            )}
          </div>
        ))}
        {bisa && (
          <form method="post" action="/api/sesi" style={{ borderTop: '1px solid #f1eee6', paddingTop: 8, marginTop: 4 }}>
            <input type="hidden" name="aksi" value="tambah" />
            <Field label="Nama sesi"><input className="nx-input" name="nama" placeholder="Resepsi" required /></Field>
            <Field label="Mulai (WIB)"><input className="nx-input" type="datetime-local" name="mulai" required /></Field>
            <Field label="Lokasi"><input className="nx-input" name="lokasi" placeholder="Gedung Serbaguna" /></Field>
            <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 8 }}>Tambah sesi</button>
          </form>
        )}
      </Kotak>
      </div>

      <div data-bagian="isi">
      <Kotak judul="Isi undangan" catatan={a.publishedAt ? 'tampil di tamu setelah diterbitkan' : 'belum terbit'} id="isi-undangan">
        {!bisa ? (
          <div className="nx-field-help" style={{ fontSize: 12 }}>Hanya admin yang bisa mengubah isi undangan.</div>
        ) : (
          <form method="post" action="/api/isi" encType="multipart/form-data" className="nx-isi">
            <div className="nx-isi-aksi">
              <Link className="nx-btn nx-btn-soft" href="/app/pratinjau" target="_blank" style={{ textDecoration: 'none' }}>Lihat pratinjau ↗</Link>
              <span className="nx-field-help">Pratinjau memakai versi draft. Simpan dulu, lalu terbitkan agar tamu melihatnya.</span>
            </div>

            <fieldset>
              <legend>Pembuka</legend>
              <Field label="Tagline (di atas nama pasangan)"><input className="nx-input" name="tagline" maxLength={60} defaultValue={tarikan('tagline')} placeholder="The Wedding of" /></Field>
              <Field label="Kutipan / ayat"><textarea className="nx-input" name="quote_teks" rows={3} maxLength={300} defaultValue={tarikan('quote_teks')} /></Field>
              <Field label="Sumber kutipan"><input className="nx-input" name="quote_sumber" maxLength={80} defaultValue={tarikan('quote_sumber')} placeholder="QS Ar-Rum: 21" /></Field>
              {temaBiru && <SlotFotoForm slot="sampul" label="Foto sampul (layar pembuka)" ada={Boolean(tarikan('foto_sampul'))} maksSisi={1200} />}
            </fieldset>

            <fieldset>
              <legend>Mempelai</legend>
              <div className="nx-isi-dua">
                {([1, 2] as const).map((no) => {
                  const m = no === 1 ? d.mempelai1 : d.mempelai2;
                  return (
                    <div key={no}>
                      <div className="nx-label" style={{ marginTop: 0 }}>{no === 1 ? 'MEMPELAI PRIA' : 'MEMPELAI WANITA'}</div>
                      <Field label="Nama lengkap"><input className="nx-input" name={`m${no}_nama`} maxLength={80} defaultValue={m?.nama ?? ''} /></Field>
                      <Field label="Orang tua"><input className="nx-input" name={`m${no}_ortu`} maxLength={120} defaultValue={m?.ortu ?? ''} placeholder="Putra Bpk. A & Ibu B" /></Field>
                      <Field label="Instagram"><input className="nx-input" name={`m${no}_ig`} maxLength={40} defaultValue={m?.ig ?? ''} placeholder="@nama" /></Field>
                      {temaBiru && <SlotFotoForm slot={no === 1 ? 'm1' : 'm2'} label="Foto" ada={Boolean(tarikan(no === 1 ? 'foto_mempelai1' : 'foto_mempelai2'))} maksSisi={800} />}
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <fieldset>
              <legend>Acara</legend>
              <Field label="Dress code"><input className="nx-input" name="dresscode" maxLength={80} defaultValue={tarikan('dresscode')} /></Field>
              <Field label="Tautan Google Maps (https://…)"><input className="nx-input" name="maps_url" type="url" maxLength={300} defaultValue={tarikan('maps_url')} /></Field>
              <Field label="Tautan siaran langsung (https://…)"><input className="nx-input" name="live_url" type="url" maxLength={300} defaultValue={tarikan('live_url')} /></Field>
              <Field label="Protokol / catatan untuk tamu"><textarea className="nx-input" name="protokol" rows={3} maxLength={400} defaultValue={tarikan('protokol')} /></Field>
              <Field label="Info parkir"><textarea className="nx-input" name="parkir" rows={2} maxLength={200} defaultValue={tarikan('parkir')} /></Field>
              <Field label="Turut mengundang (satu per baris, maks 10)"><textarea className="nx-input" name="turut" rows={3} defaultValue={(d.turut ?? []).join('\n')} /></Field>
            </fieldset>

            <fieldset>
              <legend>Kisah cinta (maks 4)</legend>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="nx-isi-kisah">
                  <input className="nx-input" name={`kisah_tahun_${i}`} maxLength={10} defaultValue={kisah(i)?.tahun ?? ''} placeholder="Tahun" aria-label={`Kisah ${i + 1} tahun`} />
                  <input className="nx-input" name={`kisah_judul_${i}`} maxLength={60} defaultValue={kisah(i)?.judul ?? ''} placeholder="Judul" aria-label={`Kisah ${i + 1} judul`} />
                  <input className="nx-input" name={`kisah_teks_${i}`} maxLength={240} defaultValue={kisah(i)?.teks ?? ''} placeholder="Cerita singkat" aria-label={`Kisah ${i + 1} cerita`} />
                </div>
              ))}
            </fieldset>

            {temaBiru ? (
            <fieldset>
                <legend>Galeri foto ({galeri.length}/6)</legend>
                {galeri.map((_, i) => (
                  <div key={i} className="nx-isi-foto">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/foto?n=${i}`} alt={`Foto ${i + 1}`} width={64} height={64} loading="lazy" />
                    <input className="nx-input" name={`ket_${i}`} maxLength={60} defaultValue={d.galeri_keterangan?.[i] ?? ''} placeholder="Keterangan foto" aria-label={`Keterangan foto ${i + 1}`} />
                    <label className="nx-field-help" style={{ whiteSpace: 'nowrap' }}><input type="checkbox" name="hapus_foto" value={i} /> Hapus</label>
                  </div>
                ))}
                {galeri.length < 6 ? (
                  <div style={{ marginTop: 8 }}>
                    <div className="nx-label">TAMBAH FOTO (satu per simpan)</div>
                    <FotoInput />
                    <Field label="Keterangan foto baru"><input className="nx-input" name="ket_baru" maxLength={60} /></Field>
                  </div>
                ) : (
                  <div className="nx-field-help">Galeri penuh. Centang &ldquo;Hapus&rdquo; untuk mengganti foto.</div>
                )}
                <div className="nx-field-help">JPG, PNG, atau WebP. Foto dikecilkan otomatis di browser.</div>
              </fieldset>
            ) : (
              <>
              {/* Keterangan galeri tetap dikirim supaya tidak terhapus saat menyimpan di tema Klasik. */}
              {galeri.map((_, i) => <input key={i} type="hidden" name={`ket_${i}`} value={d.galeri_keterangan?.[i] ?? ''} />)}
              <p className="nx-field-help nx-catatan-tema">Foto sampul, foto mempelai, galeri, dan musik hanya tampil di tema <b>Boarding Pass</b>. Data yang sudah diunggah tetap tersimpan bila tema diganti.</p>
              </>
            )}

            <fieldset>
              <legend>Amplop digital</legend>
              <div className="nx-isi-dua">
                <Field label="Bank"><input className="nx-input" name="bank" maxLength={30} defaultValue={d.rekening?.bank ?? ''} placeholder="BCA" /></Field>
                <Field label="Nomor rekening"><input className="nx-input" name="nomor" inputMode="numeric" maxLength={30} defaultValue={d.rekening?.nomor ?? ''} /></Field>
              </div>
              <Field label="Atas nama"><input className="nx-input" name="atas_nama" maxLength={60} defaultValue={d.rekening?.atasNama ?? ''} /></Field>
              <Field label="Alamat kirim kado"><textarea className="nx-input" name="kado_alamat" rows={2} maxLength={240} defaultValue={tarikan('kado_alamat')} /></Field>
            </fieldset>

            <fieldset>
              <legend>Penutup</legend>
              <Field label="Kalimat penutup"><textarea className="nx-input" name="quote_penutup" rows={2} maxLength={200} defaultValue={tarikan('quote_penutup')} /></Field>
            </fieldset>

            <button className="nx-btn nx-btn-block nx-isi-simpan" type="submit">Simpan isi undangan</button>
          </form>
        )}
      </Kotak>
      </div>

      <div data-bagian="tampilan" className="nx-masonry">
      <Kotak judul="Tampilan undangan" id="kartu-tampilan">
        <form method="post" action="/api/tema">
          {([['biru', 'Boarding Pass', 'Lengkap: animasi, galeri, kisah, amplop digital, musik, foto sampul dan mempelai.'], ['boarding', 'Klasik', 'Tiket navy/amber yang sederhana (tanpa galeri, musik, dan foto).']] as const).map(([k, nama, ket]) => (
            <label key={k} className="nx-radio" style={{ alignItems: 'flex-start' }}>
              <input type="radio" name="tema" value={k} defaultChecked={(d.tema === 'biru' ? 'biru' : 'boarding') === k} disabled={!bisa} style={{ marginTop: 3 }} />
              <span><b>{nama}</b><span className="nx-field-help" style={{ display: 'block', marginTop: 1 }}>{ket}</span></span>
            </label>
          ))}
          {bisa && <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 8 }}>Terapkan tampilan</button>}
        </form>
        <p className="nx-field-help">Berlaku langsung, tanpa perlu menerbitkan ulang.</p>
      </Kotak>

      {temaBiru ? (
  <Kotak id="kartu-musik" judul="Musik latar" catatan={a.draft.musik_path ? 'terpasang' : 'belum ada'}>
          {a.draft.musik_path ? (
            <>
              <div className="nx-item-name">{a.draft.musik_label || 'Tanpa judul'}</div>
              <div className="nx-item-meta">
                {a.draft.musik_path === a.terbit?.musik_path ? 'Sudah terbit' : 'Belum diterbitkan — tamu belum mendengarnya'}
              </div>
              <audio controls preload="none" src="/api/musik" style={{ width: '100%', marginTop: 8 }} />
              {bisa && (
                <form method="post" action="/api/musik" encType="multipart/form-data" style={{ marginTop: 6 }}>
                  <input type="hidden" name="aksi" value="hapus" />
                  <button className="nx-btn-danger" type="submit">Lepas musik</button>
                </form>
              )}
            </>
          ) : (
            <div className="nx-field-help" style={{ fontSize: 12 }}>
              Belum ada musik. Lagu diputar di undangan setelah tamu menekan &ldquo;Buka undangan&rdquo;.
            </div>
          )}
          {bisa && (
            <form method="post" action="/api/musik" encType="multipart/form-data" style={{ borderTop: '1px solid #f1eee6', paddingTop: 8, marginTop: 8 }}>
              <input type="hidden" name="aksi" value="unggah" />
              <Field label="Judul lagu (opsional)"><input className="nx-input" name="label" maxLength={80} placeholder="Mis. Perfect — Ed Sheeran" /></Field>
              <label htmlFor="berkas-musik" className="nx-field-help" style={{ display: 'block', margin: '6px 0 4px' }}>Berkas musik</label>
              <input id="berkas-musik" type="file" name="berkas" accept=".mp3,.m4a,.ogg,audio/mpeg,audio/mp4,audio/ogg" required style={{ fontSize: 12, width: '100%' }} />
              <div className="nx-field-help">MP3, M4A, atau OGG · maks 4 MB (MP3 128 kbps ≈ 4 menit). Pastikan kamu berhak memakai lagunya.</div>
              <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 8 }}>
                {a.draft.musik_path ? 'Ganti musik' : 'Unggah musik'}
              </button>
            </form>
          )}
        </Kotak>
      ) : (
        <Kotak id="kartu-musik" judul="Musik latar" catatan="hanya tema Boarding Pass">
          <p className="nx-field-help" style={{ fontSize: 12 }}>Tema Klasik tidak memutar musik. Ganti tema di kartu Tampilan untuk memakai musik latar.</p>
        </Kotak>
      )}
      </div>

      <div data-bagian="petugas" className="nx-masonry">
      <Kotak id="kartu-petugas" judul="Petugas" catatan={`${petugas.length} orang`}>
        {petugas.map((m) => (
          <div key={m.tgId} className="nx-row">
            <div>
              <div className="nx-item-name">{m.nama || `ID ${m.tgId}`}</div>
              <div className="nx-item-meta">{m.peran === 'petugas' ? 'Petugas check-in' : 'Klien'} · ID {m.tgId}</div>
            </div>
            {bisa && m.peran === 'petugas' && (
              <form method="post" action="/api/anggota" data-konfirmasi={`Cabut akses petugas ${m.nama || m.tgId}? Ia tidak bisa membuka halaman check-in lagi.`}>
                <input type="hidden" name="aksi" value="cabut" />
                <input type="hidden" name="tgId" value={m.tgId} />
                <button className="nx-btn-danger" type="submit">Cabut</button>
              </form>
            )}
          </div>
        ))}
        {bisa && (
          <form method="post" action="/api/anggota" style={{ borderTop: '1px solid #f1eee6', paddingTop: 8, marginTop: 4 }}>
            <input type="hidden" name="aksi" value="tambah" />
            <Field label="ID Telegram petugas"><input className="nx-input" name="tgId" inputMode="numeric" placeholder="123456789" required /></Field>
            <Field label="Nama (opsional)"><input className="nx-input" name="nama" placeholder="Rio" /></Field>
            <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" style={{ marginTop: 8 }}>Undang petugas</button>
          </form>
        )}
        <p className="nx-field-help">Petugas masuk lewat /masuk di bot dan hanya melihat halaman check-in.</p>
      </Kotak>
      </div>

      <div data-bagian="terbit" className="nx-masonry">
      <Kotak judul="Persetujuan klien" id="kartu-persetujuan">
        <div style={{ fontSize: 12, lineHeight: 1.7 }}>Status: <b>{TEKS_SETUJU[statusSetuju]}</b></div>
        {bisa && (
          <form method="post" action="/api/persetujuan" style={{ marginTop: 10 }}>
            <input type="hidden" name="aksi" value="kirim" />
            <button className="nx-btn nx-btn-soft nx-btn-block" type="submit" disabled={!syarat.ok} data-memuat="Mengirim…">Kirim pratinjau ke klien</button>
          </form>
        )}
        {bisa && !syarat.ok && <p className="nx-field-help">Lengkapi dulu: <b>{syarat.kurang.join(', ')}</b>.</p>}
        <p className="nx-field-help">Perubahan apa pun pada draft membatalkan persetujuan dan perlu pratinjau baru.</p>
      </Kotak>

      <Kotak judul="Penerbitan" id="kartu-terbit">
        <div style={{ fontSize: 12, lineHeight: 1.7 }}>
          Status: <b>{a.publishedAt ? 'Terbit' : 'Belum terbit'}</b>
          {a.publishedAt && <span className="nx-row-muted"> · terakhir {jam(a.publishedAt)}</span>}
          {a.terbit && <div className="nx-row-muted">Tamu melihat: {a.terbit.nama1} &amp; {a.terbit.nama2}</div>}
        </div>
        {bisa && (
          <form method="post" action="/api/acara" style={{ marginTop: 10 }} data-konfirmasi="Terbitkan sekarang? Tamu langsung melihat versi ini dan klien diberi tahu.">
            <input type="hidden" name="aksi" value="terbit" />
            <button className="nx-btn nx-btn-ghost nx-btn-block" type="submit" disabled={!bolehTerbitKini}>Terbitkan perubahan</button>
          </form>
        )}
        {bisa && !bolehTerbitKini && <p className="nx-field-help">Belum bisa terbit: klien harus menyetujui versi draft ini lewat pratinjau.</p>}
        <p className="nx-field-help">Draft tidak terlihat tamu sampai diterbitkan.</p>
      </Kotak>

      <Kotak judul="Aktivitas terakhir">
        {audit.length === 0 ? (
          <div className="nx-field-help" style={{ fontSize: 12 }}>
            Belum ada aktivitas. Aksi penting (terbit, tambah/hapus tamu, check-in) akan tercatat di sini.
          </div>
        ) : audit.map((x, i) => (
          <div key={i} className="nx-row">
            <span>{x.aksi.replace(/\./g, ' · ')}</span>
            <span className="nx-row-muted">{x.aktor || 'sistem'} · {jam(x.waktu)}</span>
          </div>
        ))}
      </Kotak>
      </div>
    </div>
  );
}

/* Satu foto tunggal (sampul / mempelai): pratinjau kecil, hapus, dan pilih foto baru. */
function SlotFotoForm({ slot, label, ada, maksSisi }: { slot: 'sampul' | 'm1' | 'm2'; label: string; ada: boolean; maksSisi: number }) {
  return (
    <div className="nx-isi-slot">
      <div className="nx-label">{label.toUpperCase()}</div>
      {ada && (
        <div className="nx-isi-foto" style={{ gridTemplateColumns: '64px 1fr' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/foto?n=${slot}`} alt={label} width={64} height={64} loading="lazy" />
          <label className="nx-field-help"><input type="checkbox" name={`hapus_${slot}`} value="1" /> Hapus foto ini</label>
        </div>
      )}
      <FotoInput nama={`foto_${slot}`} maksSisi={maksSisi} label={`Pilih ${label.toLowerCase()}`} />
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block' }}>
      <span className="nx-label">{label}</span>
      {children}
    </label>
  );
}

function DaftarTamu({ rows, adaFilter, bisaHapus }: {
  rows: { id: string; nama: string; kategori: string; kuota: number; status: 'hadir' | 'tidak' | null; dibuka: boolean }[];
  adaFilter: boolean;
  bisaHapus?: boolean;
}) {
  if (rows.length === 0) {
    return (
      <div className="nx-card">
        <div className="nx-empty">
          <div className="nx-empty-icon">{adaFilter ? '⌕' : '✈'}</div>
          <div className="nx-empty-title">{adaFilter ? 'Tidak ada yang cocok' : 'Belum ada tamu'}</div>
          <div className="nx-empty-text">
            {adaFilter
              ? 'Coba kata kunci lain atau hapus filter status.'
              : 'Tambahkan tamu satu per satu atau impor CSV.'}
          </div>
          <div className="nx-empty-actions">
            {adaFilter ? (
              <Link className="nx-btn nx-btn-soft" href="/app?tab=tamu" style={{ textDecoration: 'none' }}>Hapus filter</Link>
            ) : (
              <a className="nx-btn nx-btn-amber" href="#tambah-tamu" style={{ textDecoration: 'none' }}>Isi form tambah tamu</a>
            )}
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="nx-list">
      {rows.map((t) => (
        <div key={t.id} className="nx-item">
          <div>
            <div className="nx-item-name">{t.nama}</div>
            <div className="nx-item-meta">{t.kategori || '—'} · kuota {t.kuota}{t.dibuka ? ' · dibuka' : ''}</div>
            {bisaHapus && (
              <form method="post" action="/api/tamu" style={{ marginTop: 5 }} data-konfirmasi={`Hapus permanen data ${t.nama}? Link undangannya ikut mati dan tidak bisa dikembalikan.`}>
                <input type="hidden" name="aksi" value="hapusdata" />
                <input type="hidden" name="id" value={t.id} />
                <button className="nx-btn-danger" type="submit" title="Hapus data tamu ini permanen (UU PDP)">
                  Hapus data
                </button>
              </form>
            )}
          </div>
          <span className={`nx-badge ${t.status === 'hadir' ? 'nx-badge-hadir' : t.status === 'tidak' ? 'nx-badge-tidak' : 'nx-badge-belum'}`}>
            {t.status === 'hadir' ? 'Hadir' : t.status === 'tidak' ? 'Tidak' : 'Belum'}
          </span>
        </div>
      ))}
    </div>
  );
}

function RiwayatCheckin({ rows }: { rows: { nama: string; orang: number; waktu: string; petugas: string }[] }) {
  return (
    <Kotak judul="Riwayat sesi ini" catatan={`${rows.length} check-in`}>
      {rows.length === 0 ? (
        <div className="nx-field-help" style={{ fontSize: 12 }}>
          Belum ada check-in di sesi ini. Pindai boarding pass tamu atau cari namanya di atas.
        </div>
      ) : rows.map((h, i) => (
        <div key={i} className="nx-row">
          <span>{h.nama}{h.orang > 0 && <span className="nx-row-muted"> · {h.orang} org</span>}</span>
          <span className="nx-row-muted">{jam(h.waktu)} · {h.petugas}</span>
        </div>
      ))}
    </Kotak>
  );
}

function Kotak({ judul, catatan, children, id }: { judul: string; catatan?: string; children: React.ReactNode; id?: string }) {
  return (
    <section className="nx-card" id={id}>
      <div className="nx-card-title">
        <span>{judul}</span>
        {catatan && <span className="nx-card-note">{catatan}</span>}
      </div>
      {children}
    </section>
  );
}

function Kartu({ label, nilai, ket }: { label: string; nilai: string; ket: string }) {
  return (
    <div className="nx-tile">
      <div className="nx-tile-label">{label}</div>
      <div className="nx-tile-num">{nilai}</div>
      <div className="nx-tile-note">{ket}</div>
    </div>
  );
}

function jam(iso: string) {
  try { return new Intl.DateTimeFormat('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Jakarta' }).format(new Date(iso)); }
  catch { return iso; }
}

/* Checklist alur acara di Ringkasan: langkah wajib pertama yang belum selesai disorot. */
function KartuLangkah({ fakta }: { fakta: FaktaAcara }) {
  const langkah = hitungLangkah(fakta);
  const sekarang = langkah.find((l) => l.keadaan === 'sekarang');
  const selesai = langkah.filter((l) => l.keadaan === 'selesai').length;
  return (
    <Kotak judul="Langkah acara" catatan={`${selesai}/${langkah.length} selesai`} id="langkah-acara">
      <ol className="nx-langkah">
        {langkah.map((l) => (
          <li key={l.kunci} className={`nx-langkah-${l.keadaan}`}>
            <span className="nx-langkah-tanda" aria-hidden>{l.keadaan === 'selesai' ? '✓' : l.keadaan === 'lewati' ? '–' : ''}</span>
            <Link href={tautanBagian(l.bagian)}>
              <b>{l.label}</b>{!l.wajib && <span className="nx-langkah-opsi"> · disarankan</span>}
              <span className="nx-langkah-ket">{l.ket}</span>
            </Link>
          </li>
        ))}
      </ol>
      {sekarang && (
        <Link className="nx-btn nx-btn-amber nx-btn-block" href={tautanBagian(sekarang.bagian)} style={{ textDecoration: 'none', marginTop: 8 }}>
          Lanjutkan: {sekarang.label} →
        </Link>
      )}
    </Kotak>
  );
}
