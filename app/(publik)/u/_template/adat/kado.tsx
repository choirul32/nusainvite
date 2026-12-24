'use client';

import { useRef, useState } from 'react';
import { pilihTeks, salin } from '../popup-jawa/salin';
import type { DataKado } from '../popup-jawa/tipe';

/* Tanda kasih: rekening, QRIS, alamat kado. Bila papan klip diblokir, teks ditandai untuk disalin manual. */
export default function Kado({ d, saatSalin }: { d: DataKado; saatSalin?: () => void }) {
  const [status, setStatus] = useState('');
  const nomor = useRef<HTMLParagraphElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);
  const saat = async (teks: string, el: HTMLElement | null, apa: string) => {
    if (await salin(teks)) { setStatus(`${apa} tersalin.`); saatSalin?.(); return; }
    pilihTeks(el);
    setStatus('Penyalinan diblokir peramban. Teks sudah ditandai, salin secara manual.');
  };
  return (
    <div className="ad-kado">
      <p className="ad-pengantar ad-m">Doa dan kehadiran Anda sudah cukup bagi kami. Bila ingin mengirim tanda kasih, silakan lewat sini.</p>
      {d.rekening ? (
        <div className="ad-kotak ad-m">
          {d.rekening.bank ? <h3>{d.rekening.bank}</h3> : null}
          <p className="ad-nomor" ref={nomor}>{d.rekening.nomor}</p>
          {d.rekening.atasNama ? <p>a.n. {d.rekening.atasNama}</p> : null}
          <button className="ad-tombol" type="button" onClick={() => saat(d.rekening?.nomor.replace(/\s+/g, '') ?? '', nomor.current, 'Nomor rekening')}>Salin nomor</button>
        </div>
      ) : null}
      {d.qris ? (
        <div className="ad-kotak ad-m">
          <h3>QRIS</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={d.qris} alt="Kode QRIS" loading="lazy" />
        </div>
      ) : null}
      {d.alamat ? (
        <div className="ad-kotak ad-m">
          <h3>Alamat kado</h3>
          <p ref={alamat}>{d.alamat}</p>
          <button className="ad-tombol" type="button" onClick={() => saat(d.alamat, alamat.current, 'Alamat')}>Salin alamat</button>
        </div>
      ) : null}
      <p className="ad-status" role="status">{status}</p>
    </div>
  );
}
