import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { acaraDariTokenPratinjau } from '@/lib/persetujuan';
import { susunAcara } from '@/lib/undangan';
import { formatWaktu } from '@/lib/waktu';
import TemaBiru from '../../u/[token]/TemaBiru';
import '../../tema-biru.css';
import '../../ui.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Pratinjau undangan', robots: { index: false, follow: false } };

/* Pratinjau untuk klien lewat tautan bertoken (tanpa login): data DRAFT, tamu contoh, RSVP tidak dikirim. */
export default async function PratinjauKlien({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const a = await acaraDariTokenPratinjau(await getDb(), token);
  if (!a) notFound();

  const acara = susunAcara(a.draft as unknown as Record<string, unknown>);
  if (acara.tema !== 'biru') notFound();

  const waktu: Record<string, string> = {};
  for (const x of a.sesi) waktu[x.id] = formatWaktu(x.mulai, x.zona);

  return (
    <>
      <div style={{ position: 'fixed', top: 8, left: '50%', transform: 'translateX(-50%)', zIndex: 80, background: '#14233b', color: '#fff', fontSize: 11, fontWeight: 700, padding: '4px 12px', borderRadius: 999, letterSpacing: '0.04em' }}>
        PRATINJAU · versi draft
      </div>
      <TemaBiru
        token="pratinjau"
        pratinjau
        pratinjauToken={token}
        guest={{ nama: 'Nama Tamu Contoh', kategori: 'Keluarga', kuota: 2, qrToken: null }}
        acara={acara}
        sesi={a.sesi}
        rsvp={{}}
        kadaluarsa={false}
        hadir={false}
        musikUrl={acara.musikPath ? `/api/musik?p=${token}` : null}
        musikLabel={acara.musikLabel}
        waktu={waktu}
        batasTeks={acara.batasRsvp ? formatWaktu(acara.batasRsvp, 'Asia/Jakarta') : null}
      />
    </>
  );
}
