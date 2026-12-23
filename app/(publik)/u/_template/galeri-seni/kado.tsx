'use client';

import { useRef, useState } from 'react';
import type { DataKado } from '../popup-jawa/tipe';
import { pilihTeks, salin } from '../popup-jawa/salin';

/* Tanda kasih: rekening, QRIS, alamat kado. Bila papan klip diblokir, teks ditandai untuk disalin manual. */
export default function Kado({ d }: { d: DataKado }) {
  const [status, setStatus] = useState('');
  const nomor = useRef<HTMLParagraphElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);
  const saatSalin = async (teks: string, el: HTMLElement | null, apa: string) => {
    if (await salin(teks)) { setStatus(`${apa} tersalin.`); return; }
    pilihTeks(el);
    setStatus('Penyalinan diblokir peramban. Teks sudah ditandai, salin secara manual.');
  };
  return (
    <>
      <p className="gs-pengantar">Doa Anda sudah lebih dari cukup. Jika ingin mengirim hadiah, berikut tujuannya.</p>
      <div className="gs-kado">
        {d.rekening ? (
          <article className="gs-label">
            <h3>{d.rekening.bank || 'Rekening'}</h3>
            <p className="gs-no" ref={nomor}>{d.rekening.nomor}</p>
            {d.rekening.atasNama ? <p>a.n. {d.rekening.atasNama}</p> : null}
            <button className="gs-tombol gs-gelapan" type="button" onClick={() => saatSalin(d.rekening?.nomor.replace(/\s+/g, '') ?? '', nomor.current, 'Nomor rekening')}>Salin nomor</button>
          </article>
        ) : null}
        {d.qris ? (
          <article className="gs-label">
            <h3>QRIS</h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </article>
        ) : null}
        {d.alamat ? (
          <article className="gs-label">
            <h3>Kirim kado</h3>
            <p ref={alamat}>{d.alamat}</p>
            <button className="gs-tombol gs-gelapan" type="button" onClick={() => saatSalin(d.alamat, alamat.current, 'Alamat')}>Salin alamat</button>
          </article>
        ) : null}
      </div>
      <p className="gs-status" role="status">{status}</p>
    </>
  );
}
