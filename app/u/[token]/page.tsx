import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';
import { ambilUndangan } from '@/lib/undangan';
import { catatMetrik } from '@/lib/metrik';
import { formatWaktu } from '@/lib/waktu';
import TemaBiru from '../_template/tema-biru';
import '../../tema-biru.css';
import { getDb, dbSiap } from '@/lib/db';
import '../../ui.css';

export const dynamic = 'force-dynamic';

/* Pratinjau tautan (OG) per undangan: nama pasangan jadi judul saat link
   dibagikan di WhatsApp/Telegram. Hanya versi terbit yang dibuka. */
export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const dasar: Metadata = { robots: { index: false, follow: false } };
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token) || !dbSiap()) return { ...dasar, title: 'Undangan' };
  const u = await ambilUndangan(await getDb(), token).catch(() => null);
  if (!u) return { ...dasar, title: 'Undangan tidak ditemukan' };

  const nama = [u.acara.nama1, u.acara.nama2].filter(Boolean).join(' & ');
  const judul = nama ? `${nama} — Undangan` : 'Undangan Pernikahan';
  return {
    ...dasar,
    title: judul,
    description: 'Kami menantikan kehadiranmu di hari bahagia kami.',
    openGraph: { title: judul, description: 'Undangan boarding pass — mohon konfirmasi kehadiran.', images: [{ url: '/og', width: 1200, height: 630 }] },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function HalamanTamu({
  params, searchParams,
}: { params: Promise<{ token: string }>; searchParams: Promise<{ rsvp?: string }> }) {
  const { token } = await params;
  const { rsvp: statusRsvp } = await searchParams;
  if (!/^[A-Za-z0-9_-]{32,64}$/.test(token)) notFound();

  if (!dbSiap()) {
    return <Pesan judul="Undangan belum terbit" isi="Server belum terhubung ke database." />;
  }

  const u = await ambilUndangan(await getDb(), token);

  /* Tautan lama /u/<token> tetap hidup: kalau undangan sudah punya slug, pindahkan tamu
     ke alamat baru /{slug}/to/{token}. Data lama tanpa slug tetap dilayani di sini. */
  if (u?.slug) {
    const q = statusRsvp ? `?rsvp=${encodeURIComponent(statusRsvp)}` : '';
    redirect(`/${u.slug}/to/${token}${q}`);
  }

  if (!u) return <Pesan judul="Undangan belum terbit" isi="Panitia belum menerbitkan undangan ini, atau link sudah tidak berlaku." />;

  await catatMetrik(await getDb(), { projectId: u.projectId, nama: 'buka_undangan', guestId: u.guest.id });

  const hadir = Object.values(u.rsvp).some((r) => r.status === 'hadir');
  const kadaluarsa = u.acara.batasRsvp ? new Date(u.acara.batasRsvp) < new Date() : false;

  if (u.acara.tema === 'biru') {
    const waktu: Record<string, string> = {};
    for (const s of u.sesi) waktu[s.id] = formatWaktu(s.mulai, s.zona);
    return (
      <TemaBiru
        token={token}
        guest={{ nama: u.guest.nama, kategori: u.guest.kategori, kuota: u.guest.kuota, qrToken: u.guest.qrToken }}
        acara={u.acara}
        sesi={u.sesi}
        rsvp={u.rsvp}
        statusRsvp={statusRsvp}
        kadaluarsa={kadaluarsa}
        hadir={hadir}
        musikUrl={u.acara.musikPath ? `/u/${token}/musik` : null}
        musikLabel={u.acara.musikLabel}
        waktu={waktu}
        batasTeks={u.acara.batasRsvp ? formatWaktu(u.acara.batasRsvp, 'Asia/Jakarta') : null}
      />
    );
  }

  return (
    <main className="nx-wrap" style={{ paddingBottom: 32 }}>
      <article className="nx-ticket">
        <header className="nx-ticket-head">
          <div className="nx-eyebrow">BOARDING PASS · UNDANGAN</div>
          <div className="nx-title" style={{ fontSize: 25, marginTop: 8 }}>
            {u.acara.nama1 || u.acara.nama2 ? `${u.acara.nama1} & ${u.acara.nama2}` : 'Undangan Pernikahan'}
          </div>
          <div className="nx-sub">Kami menantikan kehadiranmu di hari bahagia kami.</div>
          <div className="nx-ticket-route">
            <span>KEPADA</span>
            <span style={{ color: '#fff', fontWeight: 700, letterSpacing: 0, fontSize: 13 }}>{u.guest.nama.toUpperCase()}</span>
            <span>{u.guest.kuota} ORANG</span>
          </div>
        </header>

        <div className="nx-ticket-divider" aria-hidden>
          <span className="nx-ticket-dash" />
        </div>

        <div className="nx-ticket-body">
          {u.sesi.map((s) => (
            <div key={s.id} className="nx-row" style={{ alignItems: 'flex-start' }}>
              <div>
                <div className="nx-tile-label" style={{ marginBottom: 3 }}>{s.nama.toUpperCase()}</div>
                <div style={{ fontSize: 13, fontWeight: 700 }}>{formatWaktu(s.mulai, s.zona)}</div>
              </div>
              <div className="nx-item-meta" style={{ textAlign: 'right', maxWidth: 150 }}>{s.lokasi || 'Lokasi menyusul'}</div>
            </div>
          ))}

          {u.acara.batasRsvp && (
            <p className="nx-field-help">
              Ubah RSVP sampai {formatWaktu(u.acara.batasRsvp, 'Asia/Jakarta')}.
            </p>
          )}

          {statusRsvp === 'ok' && <div className="nx-msg nx-msg-ok">RSVP tersimpan. Terima kasih!</div>}
          {statusRsvp && statusRsvp !== 'ok' && <div className="nx-msg nx-msg-err">{decodeURIComponent(statusRsvp)}</div>}

          {!kadaluarsa ? (
            <form action="/api/rsvp" method="post" style={{ marginTop: 14 }}>
              <input type="hidden" name="token" value={token} />
              {u.sesi.map((s) => {
                const r = u.rsvp[s.id];
                return (
                  <fieldset key={s.id} className="nx-fieldset">
                    <legend>{s.nama}</legend>
                    <input type="hidden" name={`session_${s.id}`} value={s.id} />
                    <label className="nx-radio">
                      <input type="radio" name={`status_${s.id}`} value="hadir" defaultChecked={r?.status === 'hadir'} /> Hadir
                    </label>
                    <label className="nx-radio">
                      <input type="radio" name={`status_${s.id}`} value="tidak" defaultChecked={r?.status === 'tidak'} /> Tidak bisa hadir
                    </label>
                    <label className="nx-field-help" style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 6 }}>
                      Jumlah orang
                      <select
                        className="nx-input"
                        name={`jumlah_${s.id}`}
                        defaultValue={String(r?.jumlah ?? Math.min(2, u.guest.kuota))}
                        style={{ width: 92, padding: '7px 9px' }}
                      >
                        {Array.from({ length: u.guest.kuota }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </label>
                  </fieldset>
                );
              })}
              <button type="submit" className="nx-btn nx-btn-amber nx-btn-block" style={{ padding: '14px 16px', fontSize: 14 }}>
                Kirim RSVP
              </button>
            </form>
          ) : (
            <div className="nx-msg" style={{ background: '#fcecc8', borderColor: '#f0dca6', color: '#8a6109' }}>
              Batas ubah RSVP sudah lewat. Hubungi panitia untuk perubahan.
            </div>
          )}

          {hadir && u.guest.qrToken && (
            <div className="nx-qr">
              <div className="nx-tile-label">BOARDING PASS · TUNJUKKAN SAAT MASUK</div>
              {/* QR dibuat server-side, tidak memuat data pribadi */}
              <img src={`/u/${token}/qr`} alt={`QR boarding pass ${u.guest.nama}`} width={180} height={180} />
              <div className="nx-field-help" style={{ marginTop: 0 }}>Satu tamu hanya bisa check-in satu kali per sesi.</div>
            </div>
          )}

          <p className="nx-field-help" style={{ marginTop: 16 }}>
            Data kamu dipakai hanya untuk undangan dan check-in, dan bisa diminta dihapus ke panitia.
          </p>
        </div>
      </article>

      <footer style={{ marginTop: 18, textAlign: 'center', fontSize: 11, color: '#55617A', lineHeight: 1.7 }}>
        Nusainvite · <Link href="/privasi" style={{ color: '#4b5670' }}>Kebijakan privasi</Link>
      </footer>
    </main>
  );
}

function Pesan({ judul, isi }: { judul: string; isi: string }) {
  return (
    <main className="nx-wrap" style={{ paddingTop: 40 }}>
      <div className="nx-head">
        <div className="nx-eyebrow">NUSAINVITE</div>
        <div className="nx-title">{judul}</div>
        <div className="nx-sub">{isi}</div>
      </div>
      <footer style={{ marginTop: 18, textAlign: 'center', fontSize: 11, color: '#55617A', lineHeight: 1.7 }}>
        Data kamu dipakai hanya untuk undangan dan check-in. <Link href="/privasi" style={{ color: '#4b5670' }}>Kebijakan privasi</Link>
      </footer>
    </main>
  );
}
