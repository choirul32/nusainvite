import Link from 'next/link';
import type { Metadata } from 'next';
import { sesiAdmin } from '@/lib/pengelola';
import { ambilAcara } from '@/lib/acara';
import { susunAcara } from '@/lib/undangan';
import { formatWaktu } from '@/lib/waktu';
import TemaBiru from '../../u/_template/tema-biru';
import '../../tema-biru.css';
import '../../ui.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pratinjau undangan', robots: { index: false, follow: false } };

/* Pratinjau untuk admin: undangan seperti yang akan dilihat tamu, tetapi dari DRAFT
   (belum perlu diterbitkan). Tamu contoh, RSVP tidak dikirim. */
export default async function Pratinjau() {
  const s = await sesiAdmin();
  if (!s) {
    return (
      <main className="nx-wrap" style={{ paddingTop: 40 }}>
        <div className="nx-card">
          Sesi tidak ditemukan. <Link href="/app">Kembali ke dashboard</Link>.
        </div>
      </main>
    );
  }
  const a = await ambilAcara(s.db, s.sesi.projectId);
  if (!a) return <main className="nx-wrap"><div className="nx-card">Acara tidak ditemukan.</div></main>;

  const acara = susunAcara(a.draft as unknown as Record<string, unknown>);
  if (acara.tema !== 'biru') {
    return (
      <main className="nx-wrap" style={{ paddingTop: 40 }}>
        <div className="nx-head">
          <div className="nx-eyebrow">PRATINJAU</div>
          <div className="nx-title">Tema ini belum punya pratinjau</div>
          <div className="nx-sub">Pratinjau saat ini hanya tersedia untuk tema <b>Boarding Pass</b>. Ganti tema di bagian <Link href="/app?tab=acara#b=tampilan">Tampilan &amp; Musik</Link>.</div>
        </div>
        <p style={{ marginTop: 14 }}><Link href="/app?tab=acara">← Kembali</Link></p>
      </main>
    );
  }

  const waktu: Record<string, string> = {};
  for (const x of a.sesi) waktu[x.id] = formatWaktu(x.mulai, x.zona);

  return (
    <>
      <div style={{ position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 80, background: '#14233b', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999, letterSpacing: '0.04em' }}>
        PRATINJAU · versi draft · <Link href="/app?tab=acara" style={{ color: '#f2a93b' }}>tutup</Link>
      </div>
      <TemaBiru
        token="pratinjau"
        pratinjau
        guest={{ nama: 'Nama Tamu Contoh', kategori: 'Keluarga', kuota: 2, qrToken: null }}
        acara={acara}
        sesi={a.sesi}
        rsvp={{}}
        kadaluarsa={false}
        hadir={false}
        musikUrl={acara.musikPath ? '/api/musik' : null}
        musikLabel={acara.musikLabel}
        waktu={waktu}
        batasTeks={acara.batasRsvp ? formatWaktu(acara.batasRsvp, 'Asia/Jakarta') : null}
      />
    </>
  );
}
