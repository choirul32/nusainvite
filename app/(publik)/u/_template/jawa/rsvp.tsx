'use client';

import { Fragment, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import type { DataRsvp } from '../popup-jawa/tipe';
import { kirimRsvp } from '../popup-jawa/kirim';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { Gambar } from './gambar';
import { suaraKreweng } from './bunyi';
import { kelasNama } from './prosesi';

/* Dodol dawet + konfirmasi hadir. Hadir: kreweng jatuh ke gentong lalu semangkuk dawet bernama tamu
   muncul. Berhalangan: gentong tetap, hanya ada catatan salam. */

type Pilihan = 'hadir' | 'tidak' | '';

function dekode(t: string): string {
  try { return decodeURIComponent(t); } catch { return t; }
}

export default function Rsvp({ d }: { d: DataRsvp }) {
  const router = useRouter();
  const warung = useRef<HTMLDivElement>(null);
  const umum = !d.tokenRsvp && !d.pratinjau;
  const lama = umum ? [] : d.sesi.filter((s) => s.jawaban);
  const [pilih, setPilih] = useState<Record<string, Pilihan>>(() => Object.fromEntries(d.sesi.map((s) => [s.id, umum ? '' : s.jawaban?.status ?? ''])));
  const [jumlah, setJumlah] = useState(() => Math.min(d.kuota, Math.max(1, lama.find((s) => s.jawaban?.status === 'hadir')?.jawaban?.jumlah ?? 1)));
  /* Jawaban yang sudah tersimpan; adegan mengikuti ini, bukan pilihan yang belum dikirim. */
  const [hasil, setHasil] = useState<'hadir' | 'tidak' | null>(() => (lama.length === 0 ? null : lama.some((s) => s.jawaban?.status === 'hadir') ? 'hadir' : 'tidak'));
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>(() => (
    d.statusRsvp && d.statusRsvp !== 'ok' ? { teks: dekode(d.statusRsvp), galat: true } : { teks: '', galat: false }
  ));
  const tamu = d.namaTamu || 'Tamu';
  const kunci = umum
    ? 'Ini undangan umum. Konfirmasi hadir hanya lewat tautan pribadi dari mempelai.'
    : !d.bisaRsvp && !d.pratinjau ? 'Batas konfirmasi sudah lewat. Silakan hubungi keluarga mempelai.' : null;

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (kirim) return;
    const kosong = d.sesi.find((s) => !pilih[s.id]);
    if (kosong) { setStatus({ teks: `Pilih kehadiran untuk ${kosong.nama}.`, galat: true }); return; }
    const form = e.currentTarget;
    siapkanBunyi();
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimRsvp(form);
    setKirim(false);
    if (!r.ok) { setStatus({ teks: r.teks, galat: true }); return; }
    const hadir = d.sesi.some((s) => pilih[s.id] === 'hadir');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: konfirmasi tidak dikirim.' : 'Konfirmasi tersimpan. Kirim ulang bila ada perubahan.', galat: false });
    warung.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'start' });
    setHasil(hadir ? 'hadir' : 'tidak');
    if (hadir) setTimeout(() => { suaraKreweng(); getar([15, 60, 25]); }, 500);
    if (!d.pratinjau) router.refresh();
  };

  return (
    <>
      <div className={`pr-warung${hasil === 'hadir' ? ' pr-terbeli' : ''}`} ref={warung}>
        <Gambar nama="kreweng" kelas="pr-kreweng" />
        <Gambar nama="gentong" kelas="pr-gentong" />
        <Gambar nama="mangkuk" kelas="pr-mangkuk" />
      </div>
      {hasil === 'hadir' ? (
        <div className="pr-checkin" role="status">
          <p>Satu mangkuk dawet untuk</p>
          <strong className={kelasNama(tamu)}>{tamu}</strong>
          <p>Krewengnya sudah kami terima. Sampai jumpa di hari bahagia kami.</p>
          {d.qrUrl ? (
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={d.qrUrl} alt="Kode QR check-in" width={180} height={180} />
              <figcaption>Tunjukkan kode ini kepada penerima tamu.</figcaption>
            </figure>
          ) : null}
        </div>
      ) : null}
      {hasil === 'tidak' ? <p className="pr-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
      {kunci ? <p className="pr-pengantar">{kunci}</p> : (
        <form className="pr-form" onSubmit={saatKirim} noValidate>
          {hasil ? null : <p className="pr-pengantar">Konfirmasi hadir untuk menukar kreweng Anda dengan semangkuk dawet{d.batasTeks ? ` sebelum ${d.batasTeks}` : ''}.</p>}
          {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
          {d.sesi.map((s) => (
            <Fragment key={s.id}>
              <input type="hidden" name={`session_${s.id}`} value={s.id} />
              <input type="hidden" name={`status_${s.id}`} value={pilih[s.id]} />
              <input type="hidden" name={`jumlah_${s.id}`} value={jumlah} />
              <fieldset disabled={kirim}>
                <legend>{s.nama}, {s.jam}</legend>
                {(['hadir', 'tidak'] as const).map((v) => (
                  <label key={v}>
                    <input type="radio" name={`pr-pilih-${s.id}`} checked={pilih[s.id] === v} onChange={() => setPilih((p) => ({ ...p, [s.id]: v }))} />
                    <span>{v === 'hadir' ? 'Hadir' : 'Berhalangan'}</span>
                  </label>
                ))}
              </fieldset>
            </Fragment>
          ))}
          {d.kuota > 1 ? (
            <label className="pr-isian">Jumlah orang
              <select value={jumlah} disabled={kirim} onChange={(e) => setJumlah(Number(e.target.value))}>
                {Array.from({ length: d.kuota }, (_, i) => <option key={i} value={i + 1}>{i + 1} orang</option>)}
              </select>
            </label>
          ) : null}
          <button className="pr-tombol pr-utama" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : hasil ? 'Perbarui konfirmasi' : 'Kirim konfirmasi'}</button>
          <p className={`pr-status${status.galat ? ' pr-galat' : ''}`} role="status">{status.teks}</p>
        </form>
      )}
    </>
  );
}
