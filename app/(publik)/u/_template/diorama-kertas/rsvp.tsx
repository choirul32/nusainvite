'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import KartuCheckin from '../popup-jawa/kartu-checkin';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { kirimRsvp } from '../popup-jawa/kirim';
import { denting } from './bunyi';
import type { InfoBab } from './data';
import { tabur } from './kelopak';
import { useDiorama } from './konteks';
import { Bab } from './umum';

/* Konfirmasi kehadiran per sesi + jumlah orang, dikirim ke /api/rsvp. Sesudah terkirim form berganti
   kartu kehadiran (QR check-in bila hadir). Undangan umum atau lewat batas: form dikunci dengan
   penjelasan; pratinjau tidak mengirim. */

type Pilihan = 'hadir' | 'tidak';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ info, d }: { info: InfoBab; d: DataRsvp }) {
  const router = useRouter();
  const { toast } = useDiorama();
  const form = useRef<HTMLFormElement>(null);
  const hasilRef = useRef<HTMLDivElement>(null);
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
    ? 'Anda membuka undangan umum. Konfirmasi hanya bisa diisi lewat tautan undangan pribadi.'
    : lewat ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.' : null;
  const mati = kunci !== null || kirim;
  const adaHadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
  const nama = d.namaTamu || 'Tamu Undangan';
  const rinci = d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'Berhalangan' : 'Hadir'}`).join(' · ');

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mati || !form.current) return;
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form.current);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    const lama = form.current;
    if (lama && !kurangiGerak()) {
      await lama.animate(
        [{ transform: 'perspective(900px) rotateX(0deg)', opacity: 1 }, { transform: 'perspective(900px) rotateX(-84deg)', opacity: 0.4 }],
        { duration: 220, easing: 'ease-in', fill: 'forwards' },
      ).finished.catch(() => {});
    }
    setSelesai(true);
    denting();
    getar([10, 40, 20]);
    toast(d.pratinjau ? 'Pratinjau: konfirmasi tidak dikirim' : 'Konfirmasi tercatat. Terima kasih!');
    requestAnimationFrame(() => {
      hasilRef.current?.focus();
      if (adaHadir && hasilRef.current?.parentElement) tabur(hasilRef.current.parentElement, 16);
    });
    if (!d.pratinjau) router.refresh();
  };

  return (
    <Bab info={info} label="Kehadiran" judul="Konfirmasi Kehadiran" pengantar={d.batasTeks ? <>Mohon konfirmasi sebelum <b>{d.batasTeks}</b>.</> : null}>
      {kunci ? <p className="dk-pemberitahuan">{kunci}</p> : null}
      {selesai ? (
        <div className="dk-tiket dk-baru" ref={hasilRef} tabIndex={-1}>
          <span className="dk-cap">Tercatat</span>
          {adaHadir ? <KartuCheckin ringkas={{ nama, jumlah, sesi: rinci }} qrUrl={d.qrUrl} kode={d.kode} /> : (
            <><small>Kartu Kehadiran</small><b>{nama}</b><p>{rinci}</p><p>Terima kasih atas kabar dan doanya.</p></>
          )}
          {lewat ? null : <button type="button" className="dk-tautan" onClick={() => setSelesai(false)}>Ubah jawaban</button>}
        </div>
      ) : (
        <form className="dk-form" ref={form} onSubmit={saatKirim} noValidate>
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
            </Fragment>
          ))}
          {d.namaTamu ? <p className="dk-atas-nama">Atas nama <b>{d.namaTamu}</b></p> : null}
          {d.sesi.map((s) => (
            <fieldset key={s.id} disabled={mati}>
              <legend className="dk-sr">Kehadiran {s.nama}</legend>
              <div className="dk-sesi">
                <span aria-hidden="true">{s.nama}<small>{s.jam}</small></span>
                <div className="dk-pilih">
                  {(['hadir', 'tidak'] as const).map((v) => (
                    <Fragment key={v}>
                      <input
                        type="radio" id={`dk-${s.id}-${v}`} name={`dk-pilih-${s.id}`} value={v} checked={pilih[s.id] === v}
                        onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                      />
                      <label className={v === 'tidak' ? 'dk-tidak' : undefined} htmlFor={`dk-${s.id}-${v}`}>{v === 'hadir' ? 'Hadir' : 'Berhalangan'}</label>
                    </Fragment>
                  ))}
                </div>
              </div>
            </fieldset>
          ))}
          {d.kuota > 1 && adaHadir ? (
            <div className="dk-jumlah">
              <span className="dk-legenda">Jumlah tamu</span>
              <div className="dk-stepper">
                <button type="button" aria-label="Kurangi jumlah tamu" disabled={mati || jumlah <= 1} onClick={() => setJumlah(jumlah - 1)}>−</button>
                <output aria-live="polite">{jumlah}</output>
                <button type="button" aria-label="Tambah jumlah tamu" disabled={mati || jumlah >= d.kuota} onClick={() => setJumlah(jumlah + 1)}>+</button>
              </div>
            </div>
          ) : null}
          {galat ? <p className="dk-galat" role="alert">{galat}</p> : null}
          <button className="dk-tombol" type="submit" disabled={mati}>{kirim ? 'Mengirim…' : 'Kirim Konfirmasi'}</button>
        </form>
      )}
    </Bab>
  );
}
