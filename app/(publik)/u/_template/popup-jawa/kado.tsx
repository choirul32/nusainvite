'use client';

import { useEffect, useRef, useState } from 'react';
import type { DataKado } from './tipe';
import { Ikon, gaya } from './umum';
import { getar, skalaWaktu } from './gerak';
import { suaraKertas } from './bunyi';
import { pilihTeks, salin } from './salin';

/* Tanda kasih: amplop kecil yang membuka saat diketuk, lalu rekening, QRIS, dan alamat kado dengan
   tombol salin. Bila clipboard diblokir, teks ditandai supaya bisa disalin manual. */

export default function Kado({ d }: { d: DataKado }) {
  const [buka, setBuka] = useState(false);
  const [tampil, setTampil] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const nomor = useRef<HTMLSpanElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const ketuk = () => {
    const baru = !buka;
    setBuka(baru);
    suaraKertas();
    clearTimeout(timer.current);
    if (baru) {
      getar(15);
      timer.current = setTimeout(() => setTampil(true), 450 * skalaWaktu());
    } else {
      setTampil(false);
    }
  };

  const saatSalin = async (teks: string, el: HTMLElement | null) => {
    if (await salin(teks)) {
      setStatus({ teks: 'Tersalin. Matur nuwun atas tanda kasihnya.', galat: false });
      getar(10);
    } else {
      pilihTeks(el);
      setStatus({ teks: 'Penyalinan diblokir peramban. Teks sudah ditandai, salin secara manual.', galat: true });
    }
  };

  return (
    <>
      <p className="pj-teks-tengah">Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, ketuk amplop di bawah.</p>
      <button className="pj-amplop-kecil pj-pop" style={gaya({ '--d': 0 })} type="button" aria-expanded={buka} aria-controls="pj-isi-kado" onClick={ketuk}>
        <span className="pj-k-dalam" /><span className="pj-k-kartu" aria-hidden="true">{d.inisial}</span><span className="pj-k-saku" /><span className="pj-k-tutup" /><span className="pj-k-segel" />
        <span className="pj-sr">{buka ? 'Tutup amplop tanda kasih' : 'Buka amplop tanda kasih'}</span>
      </button>
      <div className={`pj-isi-kado${tampil ? ' pj-muncul' : ''}`} id="pj-isi-kado" hidden={!tampil}>
        {d.rekening ? (
          <div className="pj-rekening">
            {d.rekening.bank ? <b>{d.rekening.bank}</b> : null}
            <span className="pj-no" ref={nomor}>{d.rekening.nomor}</span>
            {d.rekening.atasNama ? <p>a.n. {d.rekening.atasNama}</p> : null}
            <button className="pj-tombol" type="button" onClick={() => saatSalin(d.rekening?.nomor.replace(/\s+/g, '') ?? '', nomor.current)}>
              <Ikon id="salin" />Salin nomor rekening
            </button>
          </div>
        ) : null}
        {d.qris ? (
          <div className="pj-rekening">
            <b>QRIS</b>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" style={{ margin: '8px auto 0', maxWidth: 240 }} loading="lazy" />
          </div>
        ) : null}
        {d.alamat ? (
          <div className="pj-rekening">
            <b>KIRIM KADO</b>
            <p style={{ marginTop: 6 }} ref={alamat}>{d.alamat}</p>
            <button className="pj-tombol" type="button" onClick={() => saatSalin(d.alamat, alamat.current)}>
              <Ikon id="salin" />Salin alamat
            </button>
          </div>
        ) : null}
        <p className={`pj-status${status.galat ? ' pj-galat' : ''}`} role="status">{status.teks}</p>
      </div>
    </>
  );
}
