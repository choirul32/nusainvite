'use client';

import { Fragment, useId } from 'react';
import type { DataRsvp } from '../popup-jawa/tipe';
import type { KeadaanRsvp } from './pakai-rsvp';

/* Isian konfirmasi hadir: pilihan per sesi, jumlah orang, status. Nama input mengikuti /api/rsvp. */

type Props = { d: DataRsvp; r: KeadaanRsvp; /** Kalimat pengantar sebelum tamu menjawab. */ ajakan: string; ya?: string; tidak?: string };

export default function IsianRsvp({ d, r, ajakan, ya = 'Hadir', tidak = 'Berhalangan' }: Props) {
  const dasar = useId();
  if (r.kunci) return <p className="ad-pengantar">{r.kunci}</p>;
  return (
    <form className="ad-form" onSubmit={r.saatKirim} noValidate>
      {r.hasil ? null : <p>{ajakan}{d.batasTeks ? ` Mohon kabari kami sebelum ${d.batasTeks}.` : ''}</p>}
      {d.tokenRsvp ? <input type="hidden" name="token" value={d.tokenRsvp} /> : null}
      {d.sesi.map((s) => (
        <Fragment key={s.id}>
          <input type="hidden" name={`session_${s.id}`} value={s.id} />
          <input type="hidden" name={`status_${s.id}`} value={r.pilih[s.id]} />
          <input type="hidden" name={`jumlah_${s.id}`} value={r.jumlah} />
          <fieldset disabled={r.kirim}>
            <legend>{s.nama}, {s.jam}</legend>
            {(['hadir', 'tidak'] as const).map((v) => (
              <label key={v}>
                <input type="radio" name={`${dasar}-${s.id}`} checked={r.pilih[s.id] === v} onChange={() => r.setPilih((p) => ({ ...p, [s.id]: v }))} />
                <span>{v === 'hadir' ? ya : tidak}</span>
              </label>
            ))}
          </fieldset>
        </Fragment>
      ))}
      {d.kuota > 1 ? (
        <label className="ad-isian">Jumlah orang
          <select value={r.jumlah} disabled={r.kirim} onChange={(e) => r.setJumlah(Number(e.target.value))}>
            {Array.from({ length: d.kuota }, (_, i) => <option key={i} value={i + 1}>{i + 1} orang</option>)}
          </select>
        </label>
      ) : null}
      <button className="ad-tombol ad-utama" type="submit" disabled={r.kirim}>{r.kirim ? 'Mengirim…' : r.hasil ? 'Perbarui konfirmasi' : 'Kirim konfirmasi'}</button>
      <p className={`ad-status${r.status.galat ? ' ad-galat' : ''}`} role="status">{r.status.teks}</p>
    </form>
  );
}

/** Kode QR untuk penerima tamu; hanya ada bila tamu sudah menyatakan hadir. */
export function KodeQr({ url }: { url: string | null }) {
  if (!url) return null;
  return (
    <figure className="ad-qr">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt="Kode QR check-in" width={180} height={180} />
      <figcaption>Tunjukkan kode ini kepada penerima tamu.</figcaption>
    </figure>
  );
}
