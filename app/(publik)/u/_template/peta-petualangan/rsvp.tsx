'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import KartuCheckin from '../popup-jawa/kartu-checkin';
import { getar } from '../popup-jawa/gerak';
import { kirimRsvp } from '../popup-jawa/kirim';
import { suaraLevel } from './bunyi';
import type { InfoStage } from './data';
import { usePermainan } from './konteks';
import { Ikon, Stage } from './umum';

/* Stage RSVP "Gabung Party": hadir/absen per sesi + jumlah orang, dikirim ke /api/rsvp. Sesudah
   terkirim, form berganti Party Pass bercap (+10 XP) dan kartu check-in QR bila hadir. Undangan
   umum atau lewat batas: form dikunci dengan penjelasan; pratinjau tidak mengirim. */

type Pilihan = 'hadir' | 'tidak';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ info, d }: { info: InfoStage; d: DataRsvp }) {
  const router = useRouter();
  const { toast, bonus } = usePermainan();
  const form = useRef<HTMLFormElement>(null);
  const pass = useRef<HTMLDivElement>(null);
  /* Undangan umum tidak punya tamu, jadi jawaban lama (mis. dari data contoh) diabaikan. */
  const umum = !d.tokenRsvp && !d.pratinjau;
  const jawabLama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan>>(
    () => Object.fromEntries(d.sesi.map((s) => [s.id, (umum ? null : s.jawaban?.status) ?? 'hadir'])),
  );
  const [jumlah, setJumlah] = useState(() => Math.max(1, Math.min(d.kuota, jawabLama[0]?.jawaban?.jumlah ?? 1)));
  const [kirim, setKirim] = useState(false);
  const [selesai, setSelesai] = useState(jawabLama.length > 0);
  const [galat, setGalat] = useState(() => (d.statusRsvp && d.statusRsvp !== 'ok' ? dekode(d.statusRsvp) : ''));

  const lewat = !umum && !d.bisaRsvp && !d.pratinjau;
  const kunci = umum
    ? 'Anda sedang melihat undangan umum. Konfirmasi kehadiran hanya tersedia di tautan undangan pribadi.'
    : lewat ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.' : null;
  const mati = kunci !== null || kirim;
  const adaHadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
  const nama = d.namaTamu || 'Tamu';
  const rinci = d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'Absen' : 'Hadir'}`).join(' · ');

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mati || !form.current) return;
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form.current);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setSelesai(true);
    bonus();
    suaraLevel(); getar([10, 40, 20]);
    toast(d.pratinjau ? 'Pratinjau: konfirmasi tidak dikirim' : adaHadir ? 'Selamat bergabung di party!' : 'Terima kasih atas kabarnya');
    requestAnimationFrame(() => pass.current?.focus());
    if (!d.pratinjau) router.refresh();
  };

  return (
    <Stage info={info} kicker="Rekrutmen" judul="Gabung Party" lencana="RSVP">
      <p className="pt-pengantar">{d.batasTeks ? <>Konfirmasi kehadiran Anda paling lambat <b>{d.batasTeks}</b>.</> : 'Konfirmasi kehadiran Anda di sini.'}</p>
      {kunci ? <div className="pt-pemberitahuan"><Ikon id="kunci" /><p>{kunci}</p></div> : null}
      {selesai ? (
        <div ref={pass} tabIndex={-1}>
          <article className="pt-pass pt-dicap">
            <div className="pt-pass-teks">
              <small>Party Pass</small>
              <b>{nama}{adaHadir ? ` (${jumlah} orang)` : ''}</b>
              <span>{rinci}</span>
            </div>
            <span className="pt-cek" aria-hidden="true">{adaHadir ? 'Joined!' : 'Tercatat'}<small>+10 XP</small></span>
          </article>
          {adaHadir ? <KartuCheckin ringkas={{ nama, jumlah, sesi: rinci }} qrUrl={d.qrUrl} kode={d.kode} /> : null}
          {lewat ? null : <p className="pt-pass-aksi"><button type="button" className="pt-tautan" onClick={() => setSelesai(false)}>Ubah jawaban</button></p>}
        </div>
      ) : (
        <form ref={form} onSubmit={saatKirim} noValidate>
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
            </Fragment>
          ))}
          <label className="pt-isian"><span>Nama Petualang</span><input value={d.namaTamu ?? ''} readOnly placeholder="Nama Anda" autoComplete="name" /></label>
          <p className="pt-legenda">Kehadiran per quest</p>
          {d.sesi.map((s) => (
            <fieldset key={s.id} disabled={mati} aria-label={`Kehadiran ${s.nama}`}>
              <div className="pt-sesi">
                <span>{s.nama}<small>{s.jam}</small></span>
                <div className="pt-pilih">
                  {(['hadir', 'tidak'] as const).map((v) => (
                    <Fragment key={v}>
                      <input
                        type="radio" id={`pt-${s.id}-${v}`} name={`pt-pilih-${s.id}`} value={v} checked={pilih[s.id] === v}
                        onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                      />
                      <label className={v === 'tidak' ? 'pt-tidak' : undefined} htmlFor={`pt-${s.id}-${v}`}>{v === 'hadir' ? 'Hadir' : 'Absen'}</label>
                    </Fragment>
                  ))}
                </div>
              </div>
            </fieldset>
          ))}
          {d.kuota > 1 && adaHadir ? (
            <div className="pt-jumlah">
              <span className="pt-legenda" style={{ margin: 0 }}>Anggota party</span>
              <div className="pt-stepper">
                <button type="button" aria-label="Kurangi jumlah tamu" disabled={mati || jumlah <= 1} onClick={() => setJumlah(jumlah - 1)}>−</button>
                <output aria-live="polite">{jumlah}</output>
                <button type="button" aria-label="Tambah jumlah tamu" disabled={mati || jumlah >= d.kuota} onClick={() => setJumlah(jumlah + 1)}>+</button>
              </div>
            </div>
          ) : null}
          {galat ? <p className="pt-galat" role="alert">{galat}</p> : null}
          <button className="pt-btn pt-btn-utama" type="submit" disabled={mati}><Ikon id="kirim" />{kirim ? 'Mengirim…' : 'Gabung Party'}</button>
        </form>
      )}
    </Stage>
  );
}
