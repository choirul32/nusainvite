'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import KartuCheckin from '../popup-jawa/kartu-checkin';
import { kirimRsvp } from '../popup-jawa/kirim';
import Bab from './bab';

/* "Pesan tempat duduk": hadir/berhalangan per sesi + jumlah orang, dikirim ke /api/rsvp. Sesudah
   terkirim, form berganti karcis (ringkasan + kartu check-in QR bila hadir) dengan tombol ubah.
   Undangan umum atau lewat batas: form dikunci dengan penjelasan; pratinjau tidak mengirim. */

type Pilihan = 'hadir' | 'tidak';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const karcis = useRef<HTMLDivElement>(null);
  /* Undangan umum tidak punya tamu, jadi jawaban lama (mis. dari data contoh) diabaikan. */
  const umum = !d.tokenRsvp && !d.pratinjau;
  const jawabLama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan | ''>>(
    () => Object.fromEntries(d.sesi.map((s) => [s.id, umum ? '' : s.jawaban?.status ?? 'hadir'])),
  );
  const [jumlah, setJumlah] = useState(() => Math.min(d.kuota, jawabLama[0]?.jawaban?.jumlah ?? 1));
  const [kirim, setKirim] = useState(false);
  const [selesai, setSelesai] = useState(jawabLama.length > 0);
  const [galat, setGalat] = useState(() => (d.statusRsvp && d.statusRsvp !== 'ok' ? dekode(d.statusRsvp) : ''));

  const kunci = umum
    ? 'Undangan ini dibagikan secara umum. Konfirmasi kehadiran hanya tersedia di tautan undangan pribadi.'
    : !d.bisaRsvp && !d.pratinjau
      ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.'
      : null;
  const mati = kunci !== null || kirim;
  const adaHadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
  const nama = d.namaTamu || 'Tamu';

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (mati || !form.current) return;
    const kosong = d.sesi.find((s) => !pilih[s.id]);
    if (kosong) { setGalat(`Pilih kehadiran untuk ${kosong.nama}.`); return; }
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form.current);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setSelesai(true);
    requestAnimationFrame(() => karcis.current?.focus());
    if (!d.pratinjau) router.refresh();
  };

  const rinci = d.sesi.map((s) => `${s.nama}: ${pilih[s.id] === 'tidak' ? 'berhalangan' : 'hadir'}`).join(' · ');

  return (
    <Bab
      id="rsvp" judul="Pesan tempat duduk" varian="bata" kelas="pw-kertu-bab"
      pengantar={d.batasTeks ? <>Kabari kami apakah Anda bisa hadir, paling lambat <b>{d.batasTeks}</b>.</> : 'Kabari kami apakah Anda bisa hadir.'}
    >
      {kunci ? <p className="pw-kunci">{kunci}</p> : null}
      {selesai && !kunci ? (
        <div className="pw-karcis" ref={karcis} tabIndex={-1}>
          <p>{d.pratinjau ? 'Pratinjau: konfirmasi tidak dikirim.' : adaHadir ? 'Tempat Anda sudah dicatat. Sampai jumpa!' : 'Matur nuwun atas doanya.'}</p>
          <h3>{nama}</h3>
          <p>{adaHadir ? `${rinci}. ${jumlah} orang.` : 'Tidak dapat hadir.'}</p>
          {adaHadir ? <KartuCheckin ringkas={{ nama, jumlah, sesi: rinci }} qrUrl={d.qrUrl} kode={d.kode} /> : null}
          <button type="button" className="pw-tautan" onClick={() => setSelesai(false)}>Ubah jawaban</button>
        </div>
      ) : (
        <form ref={form} className={kunci ? 'pw-terkunci' : undefined} onSubmit={saatKirim} noValidate>
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
            </Fragment>
          ))}
          <label>Nama<input value={d.namaTamu ?? ''} readOnly placeholder="Nama Anda" autoComplete="name" /></label>
          {d.sesi.map((s) => (
            <fieldset key={s.id} disabled={mati}>
              <legend>{s.nama} · {s.jam}</legend>
              <div className="pw-pilih">
                {(['hadir', 'tidak'] as const).map((v) => (
                  <label key={v}>
                    <input
                      type="radio" name={`pw-pilih-${s.id}`} value={v} checked={pilih[s.id] === v}
                      onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))}
                    />
                    {v === 'hadir' ? 'Hadir' : 'Berhalangan'}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          {d.kuota > 1 && adaHadir ? (
            <label>Jumlah orang
              <select value={jumlah} disabled={mati} onChange={(e) => setJumlah(Number(e.target.value))}>
                {Array.from({ length: d.kuota }, (_, i) => <option key={i + 1} value={i + 1}>{i + 1}</option>)}
              </select>
            </label>
          ) : null}
          {galat ? <p className="pw-galat pw-penuh" role="alert">{galat}</p> : null}
          <button className="pw-tbl pw-gelap" type="submit" disabled={mati}>{kirim ? 'Mengirim…' : 'Kirim jawaban'}</button>
        </form>
      )}
    </Bab>
  );
}
