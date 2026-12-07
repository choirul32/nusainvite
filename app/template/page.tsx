import Link from 'next/link';
import { getDb, dbSiap } from '@/lib/db';
import { daftarTemplate } from '@/lib/pesanan';
import { rupiah } from '@/lib/jualan';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Paket & contoh undangan — Nusainvite',
  description: 'Tiga paket undangan pernikahan digital: boarding pass, biru klasik, dan bunga. Lihat contohnya sebelum memesan.',
};

/* Katalog publik (rencana v3 fase 3.6): calon klien bisa melihat paket dan membuka
   contoh undangan tanpa masuk bot dulu. CTA tetap ke bot supaya pesanan tercatat. */
export default async function Katalog() {
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT || 'NusaInviteBot';
  const daftar = dbSiap() ? await daftarTemplate(await getDb()).catch(() => []) : [];

  return (
    <main style={{ minHeight: '100vh', background: '#14233B', color: '#fff', padding: '44px 20px 60px' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ fontSize: 11, letterSpacing: '.18em', color: '#F2A93B' }}>NUSAINVITE · PAKET</div>
        <h1 style={{ fontSize: 34, lineHeight: 1.15, margin: '10px 0 10px' }}>Pilih undangan yang paling cocok.</h1>
        <p style={{ color: '#C9D0E0', fontSize: 15.5, lineHeight: 1.7, maxWidth: 620, margin: 0 }}>
          Semua paket termasuk tautan pribadi per tamu, RSVP per sesi, dan check-in QR di hari-H.
          Buka contohnya dulu, lalu pesan lewat bot.
        </p>

        <div style={{ display: 'grid', gap: 14, marginTop: 26, gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
          {daftar.length === 0 ? (
            <p style={{ color: '#C9D0E0' }}>Katalog belum tersedia. Hubungi kami lewat bot untuk daftar paket.</p>
          ) : daftar.map((t) => (
            <article key={t.kode} style={{ border: '1px solid #3A4A66', borderRadius: 16, padding: 18, background: '#1B2A44' }}>
              <div style={{ fontSize: 11, letterSpacing: '.12em', color: '#F2A93B' }}>{t.kode.toUpperCase()}</div>
              <h2 style={{ fontSize: 20, margin: '6px 0 4px' }}>{t.nama}</h2>
              <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>{rupiah(t.harga)}</div>
              {t.deskripsi ? <p style={{ color: '#C9D0E0', fontSize: 13.5, lineHeight: 1.6, margin: '0 0 10px' }}>{t.deskripsi}</p> : null}
              {t.poin ? (
                <ul style={{ margin: '0 0 12px', paddingLeft: 18, color: '#C9D0E0', fontSize: 13, lineHeight: 1.7 }}>
                  {t.poin.split('\n').filter(Boolean).slice(0, 6).map((p, i) => <li key={i}>{p}</li>)}
                </ul>
              ) : null}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {t.demo_url ? (
                  <a href={t.demo_url} target="_blank" rel="noreferrer" style={{ border: '1.5px solid #3A4A66', color: '#fff', textDecoration: 'none', padding: '9px 12px', borderRadius: 10, fontSize: 13 }}>
                    👀 Lihat contoh
                  </a>
                ) : null}
                <a href={`https://t.me/${bot}?start=pesan-${t.kode}`} style={{ background: '#F2A93B', color: '#14233B', textDecoration: 'none', fontWeight: 700, padding: '10px 14px', borderRadius: 10, fontSize: 13 }}>
                  Pesan lewat bot
                </a>
              </div>
            </article>
          ))}
        </div>

        <p style={{ marginTop: 26 }}>
          <Link href="/" style={{ color: '#C9D0E0', fontSize: 13 }}>← Beranda</Link>
        </p>
      </div>
    </main>
  );
}
