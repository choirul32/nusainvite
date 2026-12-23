'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import { kirimRsvp } from '../popup-jawa/kirim';
import { getar } from '../popup-jawa/gerak';
import { suaraCap } from './bunyi';
import { KeHalaman } from './pindah';

/* Konfirmasi hadir per sesi. Setelah terkirim, form diganti bukti berisi nama tamu, QR check-in,
   dan ajakan menulis surat pembaca. Tampil sebagai kartu langganan yang disobek dari majalah. */

type Pilihan = 'hadir' | 'tidak' | '';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ d, adaDoa }: { d: DataRsvp; adaDoa: boolean }) {
  const router = useRouter();
  const bukti = useRef<HTMLDivElement>(null);
  const umum = !d.tokenRsvp && !d.pratinjau;
  const lama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan>>(() => Object.fromEntries(d.sesi.map((s) => [s.id, umum ? '' : s.jawaban?.status ?? ''])));
  const [jumlah, setJumlah] = useState(() => Math.min(d.kuota, Math.max(1, lama.find((s) => s.jawaban?.status === 'hadir')?.jawaban?.jumlah ?? 1)));
  /* Pilihan yang sudah tersimpan; bukti mengikuti ini, bukan pilihan yang belum dikirim. */
  const [simpan, setSimpan] = useState<Record<string, Pilihan> | null>(() => (lama.length > 0 ? pilih : null));
  const [ubah, setUbah] = useState(false);
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState(() => (d.statusRsvp && d.statusRsvp !== 'ok' ? dekode(d.statusRsvp) : ''));
  const tamu = d.namaTamu || 'Tamu';
  const boleh = d.bisaRsvp || d.pratinjau;

  if (umum) return <p>Undangan ini dibagikan secara umum. Konfirmasi kehadiran hanya tersedia di tautan undangan pribadi.</p>;

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim) return;
    const kosong = d.sesi.find((s) => !pilih[s.id]);
    if (kosong) { setGalat(`Pilih kehadiran untuk ${kosong.nama}.`); return; }
    const form = e.currentTarget;
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form);
    setKirim(false);
    setGalat(r.ok ? '' : r.teks);
    if (!r.ok) return;
    suaraCap();
    getar(18);
    setSimpan(pilih);
    setUbah(false);
    setTimeout(() => { bukti.current?.focus({ preventScroll: true }); bukti.current?.scrollIntoView({ block: 'center' }); }, 0);
    if (!d.pratinjau) router.refresh();
  };

  if (simpan && !ubah) {
    const datang = d.sesi.filter((s) => simpan[s.id] === 'hadir');
    return (
      <div className="mj-bukti" ref={bukti} tabIndex={-1}>
        <p>{datang.length > 0 ? 'Terima kasih, sampai jumpa di hari bahagia kami.' : 'Terima kasih sudah mengabari. Doa Anda tetap kami nantikan.'}</p>
        <b className="mj-cap">{datang.length > 0 ? 'Hadir' : 'Titip doa'}</b>
        <h3 className={tamu.length > 26 ? 'mj-panjang' : undefined}>{tamu}</h3>
        <p>{datang.length > 0 ? `Hadir di ${datang.map((s) => s.nama).join(' dan ')}, ${jumlah} orang.` : 'Tidak dapat hadir.'}</p>
        {datang.length > 0 && d.qrUrl ? (
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qrUrl} alt="Kode QR check-in" width={180} height={180} />
            <figcaption>Tunjukkan kode ini kepada penerima tamu.</figcaption>
          </figure>
        ) : null}
        {d.pratinjau ? <p>Ini contoh undangan. Konfirmasi tidak dikirim.</p> : null}
        <div className="mj-aksi">
          {adaDoa ? <KeHalaman kunci="ucapan" kelas="mj-tombol mj-biru-tua">Tulis surat pembaca</KeHalaman> : null}
          {boleh ? <button className="mj-tombol mj-garis" type="button" onClick={() => setUbah(true)}>Ubah jawaban</button> : null}
        </div>
      </div>
    );
  }

  if (!boleh) return <p>Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.</p>;

  return (
    <form className="mj-form" onSubmit={saatKirim} noValidate>
      <p>Untuk <b>{tamu}</b>.{d.batasTeks ? ` Mohon kabari kami sebelum ${d.batasTeks}.` : ''}</p>
      {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
      {d.sesi.map((s) => (
        <Fragment key={s.id}>
          <input type="hidden" name={`session_${s.id}`} value={s.id} />
          <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
          <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
          <fieldset disabled={kirim}>
            <legend>{s.nama}, {s.jam}</legend>
            <div className="mj-pilih">
              {(['hadir', 'tidak'] as const).map((v) => (
                <label key={v}>
                  <input type="radio" name={`mj-pilih-${s.id}`} checked={pilih[s.id] === v} onChange={() => { setGalat(''); setPilih((p) => ({ ...p, [s.id]: v })); }} />
                  {v === 'hadir' ? 'Hadir' : 'Berhalangan'}
                </label>
              ))}
            </div>
          </fieldset>
        </Fragment>
      ))}
      {d.kuota > 1 ? (
        <label className="mj-isian">Jumlah orang
          <select value={jumlah} disabled={kirim} onChange={(e) => setJumlah(Number(e.target.value))}>
            {Array.from({ length: d.kuota }, (_, i) => <option key={i} value={i + 1}>{i + 1} orang</option>)}
          </select>
        </label>
      ) : null}
      <p className="mj-galat" role="alert">{galat}</p>
      <button className="mj-tombol mj-biru-tua" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim konfirmasi'}</button>
    </form>
  );
}
