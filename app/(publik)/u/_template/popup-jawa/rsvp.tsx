'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from './tipe';
import KartuCheckin from './kartu-checkin';
import { kirimRsvp } from './kirim';
import { getar, kurangiGerak, skalaWaktu } from './gerak';
import { siapkanBunyi, suaraStempel } from './bunyi';

/* Konfirmasi hadir per sesi + jumlah orang, dikirim ke /api/rsvp, ditutup animasi stempel.
   Tanpa tamu (undangan umum) atau lewat batas, form dikunci dengan penjelasan; saat pratinjau form
   aktif tetapi tidak dikirim. Sesudah hadir, kartu check-in (QR dari data tamu) muncul. */

type Pilihan = 'hadir' | 'tidak';
type Stempel = { hadir: boolean; anim: boolean; n: number };

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  /* Undangan umum tidak punya tamu, jadi jawaban lama (mis. dari data contoh) diabaikan. */
  const umum = !d.tokenRsvp && !d.pratinjau;
  const jawabLama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan | ''>>(() => Object.fromEntries(d.sesi.map((s) => [s.id, umum ? '' : s.jawaban?.status ?? ''])));
  const [jumlah, setJumlah] = useState(() => Math.min(d.kuota, jawabLama[0]?.jawaban?.jumlah ?? 1));
  const [kirim, setKirim] = useState(false);
  const [terkirim, setTerkirim] = useState(jawabLama.length > 0);
  const [stempel, setStempel] = useState<Stempel | null>(
    () => (jawabLama.length > 0 ? { hadir: jawabLama.some((s) => s.jawaban?.status === 'hadir'), anim: false, n: 0 } : null),
  );
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>(() =>
    d.statusRsvp && d.statusRsvp !== 'ok'
      ? { teks: dekode(d.statusRsvp), galat: true }
      : { teks: jawabLama.length > 0 ? 'Konfirmasi Anda sudah tersimpan. Kirim ulang bila ada perubahan.' : '', galat: false },
  );

  const kunci = umum
    ? 'Ini undangan umum. Konfirmasi kehadiran hanya lewat tautan pribadi dari mempelai.'
    : !d.bisaRsvp && !d.pratinjau
      ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.'
      : null;
  const mati = kunci !== null || kirim;
  const adaHadir = d.sesi.some((s) => pilih[s.id] === 'hadir');

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mati || !form.current) return;
    for (const s of d.sesi) {
      if (!pilih[s.id]) { setStatus({ teks: `Pilih kehadiran untuk ${s.nama}.`, galat: true }); return; }
    }
    setKirim(true);
    siapkanBunyi();
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form.current);
    setKirim(false);
    if (!hasil.ok) { setStatus({ teks: hasil.teks, galat: true }); return; }
    const nama = d.namaTamu || 'Tamu';
    setTerkirim(true);
    setStempel((s) => ({ hadir: adaHadir, anim: !kurangiGerak(), n: (s?.n ?? 0) + 1 }));
    setTimeout(() => { suaraStempel(); getar(35); }, 380 * skalaWaktu());
    setStatus({
      teks: d.pratinjau
        ? 'Pratinjau: konfirmasi tidak dikirim.'
        : adaHadir ? `Matur nuwun, ${nama}. Kami tunggu kehadiran Anda.` : `Matur nuwun, ${nama}. Doa Anda tetap kami nantikan.`,
      galat: false,
    });
    if (!d.pratinjau) router.refresh();
  };

  const ringkas = {
    nama: d.namaTamu || 'Tamu', jumlah,
    sesi: d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'Berhalangan' : 'Hadir'}`).join(' · '),
  };

  return (
    <>
      <p className="pj-teks-tengah">
        {d.batasTeks ? <>Mohon konfirmasi sebelum <strong>{d.batasTeks}</strong>.</> : 'Mohon konfirmasi kehadiran Anda.'}
      </p>
      <div className="pj-wadah-rsvp">
        <svg
          key={stempel?.n ?? 'kosong'} className={`pj-stempel${stempel ? (stempel.anim ? ' pj-cap' : ' pj-tetap') : ''}`}
          viewBox="0 0 200 200" aria-hidden="true"
        >
          <g filter="url(#pj-tinta)" fill="none" stroke="currentColor">
            <circle cx="100" cy="100" r="92" strokeWidth="5" /><circle cx="100" cy="100" r="80" strokeWidth="2" /><circle cx="100" cy="100" r="54" strokeWidth="2" />
            <text fontFamily="'PJ Jakarta',sans-serif" fontSize="15" fontWeight="700" letterSpacing="3" fill="currentColor" stroke="none">
              <textPath href="#pj-lingkar">{`TERKONFIRMASI · MATUR NUWUN · ${d.pasangan.toUpperCase().slice(0, 18)} ·`}</textPath>
            </text>
            <text x="100" y="108" textAnchor="middle" fontFamily="'PJ Cormorant',serif" fontWeight="600" fontSize={stempel?.hadir === false ? 19 : 27} fill="currentColor" stroke="none">
              {stempel?.hadir === false ? 'BERHALANGAN' : 'HADIR'}
            </text>
          </g>
        </svg>
        {kunci ? <p className="pj-kunci">{kunci}</p> : null}
        <form ref={form} className={kunci ? 'pj-terkunci-form' : undefined} onSubmit={saatKirim} noValidate>
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
            </Fragment>
          ))}
          <label>Nama
            <input value={d.namaTamu ?? ''} readOnly maxLength={80} autoComplete="name" placeholder="Nama Anda" />
          </label>
          {d.sesi.map((s) => (
            <fieldset key={s.id} disabled={mati}>
              <legend>{s.nama} · {s.jam}</legend>
              <div className="pj-pilih">
                {(['hadir', 'tidak'] as const).map((v) => (
                  <label key={v}>
                    <input
                      type="radio" name={`pj-pilih-${s.id}`} value={v} checked={pilih[s.id] === v}
                      onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                    />
                    <span>{v === 'hadir' ? 'Hadir' : 'Berhalangan'}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {d.kuota > 1 ? (
            <label>Jumlah orang
              <select value={jumlah} disabled={mati} onChange={(e) => setJumlah(Number(e.target.value))}>
                {Array.from({ length: d.kuota }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1} orang</option>)}
              </select>
            </label>
          ) : null}
          <button className="pj-tombol pj-isi" type="submit" disabled={mati}>{kirim ? 'Mengirim…' : 'Kirim konfirmasi'}</button>
          <p className={`pj-status${status.galat ? ' pj-galat' : ''}`} role="status">{status.teks}</p>
        </form>
        {terkirim && d.sesi.some((s) => pilih[s.id] === 'hadir') ? <KartuCheckin ringkas={ringkas} qrUrl={d.qrUrl} kode={d.kode} /> : null}
      </div>
    </>
  );
}
