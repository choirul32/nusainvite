'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import KartuCheckin from '../popup-jawa/kartu-checkin';
import { getar } from '../popup-jawa/gerak';
import { kirimRsvp } from '../popup-jawa/kirim';
import { useRapor } from './konteks';
import { Halaman, Stabilo } from './umum';

/* Lembar absensi: hadir/izin per sesi + jumlah orang, dikirim ke /api/rsvp. Sesudah terkumpul, form
   berganti cap dan kartu check-in QR bila hadir. Undangan umum atau lewat batas: form dikunci dengan
   penjelasan; pratinjau tidak mengirim. */

type Pilihan = 'hadir' | 'tidak';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const router = useRouter();
  const { toast, setHadir } = useRapor();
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
    ? 'Anda sedang melihat undangan umum. Absen hanya bisa diisi lewat tautan undangan pribadi.'
    : lewat ? 'Batas pengumpulan absen sudah lewat. Silakan hubungi keluarga mempelai.' : null;
  const mati = kunci !== null || kirim;
  const adaHadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
  const nama = d.namaTamu || 'Tamu';
  const rinci = d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'Izin' : 'Hadir'}`).join(' · ');

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mati || !form.current) return;
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form.current);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setSelesai(true);
    setHadir(adaHadir ? 'hadir' : 'tidak');
    getar([10, 40, 20]);
    toast(d.pratinjau ? 'Pratinjau: absen tidak dikirim' : 'Absen terkumpul!');
    requestAnimationFrame(() => hasilRef.current?.focus());
    if (!d.pratinjau) router.refresh();
  };

  return (
    <Halaman id="rsvp" label="Lembar Absensi" judul={<>Isi <Stabilo>absen</Stabilo> dulu, ya</>}>
      {d.batasTeks ? <p className="rc-kecil rc-pengantar">Dikumpulkan paling lambat <b>{d.batasTeks}</b>.</p> : null}
      {kunci ? <p className="rc-pemberitahuan">{kunci}</p> : null}
      {selesai ? (
        <div className="rc-terkumpul" ref={hasilRef} tabIndex={-1}>
          <p className={`rc-cap-besar${adaHadir ? '' : ' rc-izin'}`}>{adaHadir ? 'HADIR ✓' : 'IZIN'}</p>
          <p>{adaHadir ? `Sampai jumpa di hari H, ${nama}! (${jumlah} orang)` : `Izinmu sudah kami terima. Terima kasih doanya, ${nama}!`}</p>
          {adaHadir
            ? <KartuCheckin ringkas={{ nama, jumlah, sesi: rinci }} qrUrl={d.qrUrl} kode={d.kode} />
            : <p className="rc-kecil">{rinci}</p>}
          {lewat ? null : <button type="button" className="rc-tombol rc-putih" onClick={() => setSelesai(false)}>Ubah jawaban</button>}
        </div>
      ) : (
        <form className="rc-form" ref={form} onSubmit={saatKirim} noValidate>
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
            </Fragment>
          ))}
          {d.namaTamu ? <p className="rc-nama">Nama: <b>{d.namaTamu}</b></p> : null}
          {d.sesi.map((s) => (
            <fieldset key={s.id} disabled={mati}>
              <legend>{s.nama} <small>{s.jam}</small></legend>
              <div className="rc-kotak">
                {(['hadir', 'tidak'] as const).map((v) => (
                  <label key={v}>
                    <input
                      type="radio" name={`rc-pilih-${s.id}`} value={v} checked={pilih[s.id] === v}
                      onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                    />
                    {v === 'hadir' ? 'Hadir' : 'Izin'}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {d.kuota > 1 && adaHadir ? (
            <div className="rc-jumlah">
              <span>Jumlah yang datang</span>
              <div>
                <button type="button" aria-label="Kurangi jumlah tamu" disabled={mati || jumlah <= 1} onClick={() => setJumlah(jumlah - 1)}>−</button>
                <output aria-live="polite">{jumlah}</output>
                <button type="button" aria-label="Tambah jumlah tamu" disabled={mati || jumlah >= d.kuota} onClick={() => setJumlah(jumlah + 1)}>+</button>
              </div>
            </div>
          ) : null}
          {galat ? <p className="rc-galat" role="alert">{galat}</p> : null}
          <button className="rc-tombol rc-biru" type="submit" disabled={mati}>{kirim ? 'Mengirim…' : 'Kumpulkan absen'}</button>
        </form>
      )}
    </Halaman>
  );
}
