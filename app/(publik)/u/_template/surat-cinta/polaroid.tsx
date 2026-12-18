'use client';

import { useState } from 'react';
import { Ikon } from './umum';
import { desis } from './bunyi';
import { inisialNama } from './format';

/* Polaroid yang bisa dibalik: depan = foto + nama, belakang = catatan tangan (orang tua + Instagram). */

export type DataPolaroid = {
  nama: string;
  foto: string | null;
  catatan: string;
  /** "@nadira" atau ''. */
  ig: string;
  miring: string;
};

export default function Polaroid({ d }: { d: DataPolaroid }) {
  const [balik, setBalik] = useState(false);
  return (
    <button
      className="sc-polaroid-balik sc-muncul" style={{ ['--pr' as string]: d.miring }} type="button"
      aria-pressed={balik} aria-label={`Balik polaroid ${d.nama} untuk membaca catatan`}
      onClick={() => { setBalik((b) => !b); desis(0.18, 3000, 0.8, 0.15); }}
    >
      <span className="sc-dalam">
        <span className="sc-sisi sc-depan">
          {d.foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={d.foto} alt="" width={790} height={1200} loading="lazy" decoding="async" />
          ) : (
            <span className="sc-foto-kosong" aria-hidden="true">{inisialNama(d.nama)}</span>
          )}
          <em>{d.nama}</em>
        </span>
        <span className="sc-sisi sc-belakang">
          <span className="sc-catatan">{d.catatan}</span>
          {d.ig ? <i>{d.ig}</i> : null}
          <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-cap" /></svg>
        </span>
      </span>
      <span className="sc-ikon-balik" aria-hidden="true"><Ikon id="balik" /></span>
    </button>
  );
}
