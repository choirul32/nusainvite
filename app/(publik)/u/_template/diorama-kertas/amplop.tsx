'use client';

import { useRef, useState } from 'react';
import { getar } from '../popup-jawa/gerak';
import { pilihTeks, salin } from '../popup-jawa/salin';
import type { DataKado } from '../popup-jawa/tipe';
import { desir } from './bunyi';
import type { InfoBab } from './data';
import { useDiorama } from './konteks';
import { Bab } from './umum';

/* Amplop digital: diketuk, segelnya pecah, tutupnya terbuka, lalu surat naik beserta rekening, QRIS,
   dan alamat kado. Ketukan kedua di tengah gerakan langsung membalikkannya. Bila clipboard diblokir,
   teks ditandai supaya bisa disalin manual. */

export default function Amplop({ info, d }: { info: InfoBab; d: DataKado }) {
  const { toast } = useDiorama();
  const [buka, setBuka] = useState(false);
  const nomor = useRef<HTMLSpanElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);

  const ketuk = () => {
    setBuka(!buka);
    if (!buka) { desir(0.6); getar(12); }
  };
  const salinke = async (teks: string, label: string, el: HTMLElement | null) => {
    const ok = await salin(teks);
    if (!ok) pilihTeks(el);
    toast(ok ? `${label} disalin` : 'Tekan lama teksnya untuk menyalin');
  };

  return (
    <Bab
      info={info} label="Tanda Kasih" judul="Amplop Digital"
      pengantar="Doa restu Anda adalah hadiah terbesar. Bila berkenan memberi tanda kasih, buka amplop di bawah."
    >
      <button className="dk-amplop-tombol" type="button" aria-expanded={buka} aria-controls="dk-isi-amplop" onClick={ketuk}>
        <svg viewBox="0 0 300 200" aria-hidden="true">
          <rect x="10" y="40" width="280" height="150" rx="10" fill="#e2c9a6" />
          <path d="M14 186H286L278 204H22Z" fill="rgba(84,54,30,.12)" />
          <path className="dk-flap-belakang" d="M10 50 L150 -42 L290 50Z" fill="#cfae83" />
          <g className="dk-kertas-dalam"><rect x="34" y="52" width="232" height="120" rx="6" fill="#fffdf8" /><path d="M60 82h180M60 100h140M60 118h160" stroke="#e0cdb4" strokeWidth="5" strokeLinecap="round" /></g>
          <path d="M10 70 L150 150 L290 70 V180 Q290 190 280 190 H20 Q10 190 10 180Z" fill="#ead6b8" />
          <path d="M10 190 L130 120 M290 190 L170 120" stroke="#d4b791" strokeWidth="2" />
          <path className="dk-flap" d="M10 50 Q10 40 20 40 H280 Q290 40 290 50 V72 L150 153 L10 72Z" fill="#d9bc95" stroke="#c9a77f" strokeWidth="1" />
          {(['kiri', 'kanan'] as const).map((sisi) => (
            <g className={`dk-segel dk-segel-${sisi}`} key={sisi}>
              <g clipPath={`url(#dk-belah-${sisi})`}>
                <circle cx="150" cy="128" r="22" fill="#a4573e" /><circle cx="150" cy="128" r="16" fill="none" stroke="#c47a5f" strokeWidth="1.5" strokeDasharray="2 3" />
                <text x="150" y="133" textAnchor="middle" fontWeight="700" fontSize="14" fill="#fbf6ee">{d.inisial.replace(/\s/g, '')}</text>
              </g>
            </g>
          ))}
          <defs>
            <clipPath id="dk-belah-kiri"><path d="M120 100H153L147 118L154 131L148 156H120Z" /></clipPath>
            <clipPath id="dk-belah-kanan"><path d="M180 100H153L147 118L154 131L148 156H180Z" /></clipPath>
          </defs>
        </svg>
        <span>{buka ? 'Tutup amplop' : 'Ketuk untuk membuka amplop'}</span>
      </button>
      <div className={`dk-isi-amplop${buka ? ' dk-buka' : ''}`} id="dk-isi-amplop" inert={!buka}><div><div className="dk-dalam">
        {d.rekening ? (
          <div className="dk-rek">
            <div>
              <small>{d.rekening.bank || 'Rekening'}</small>
              <span className="dk-nomor" ref={nomor}>{d.rekening.nomor}</span>
              {d.rekening.atasNama ? <span>a.n. {d.rekening.atasNama}</span> : null}
            </div>
            <button className="dk-tombol" type="button" onClick={() => salinke(d.rekening!.nomor.replace(/\s+/g, ''), 'Nomor rekening', nomor.current)}>Salin</button>
          </div>
        ) : null}
        {d.qris ? (
          <div className="dk-rek dk-qris">
            <small>QRIS</small>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </div>
        ) : null}
        {d.alamat ? (
          <div className="dk-alamat">
            <div className="dk-atas"><span className="dk-legenda">Alamat Kirim Kado</span><button className="dk-tautan" type="button" onClick={() => salinke(d.alamat, 'Alamat', alamat.current)}>Salin alamat</button></div>
            <p ref={alamat}>{d.alamat}</p>
          </div>
        ) : null}
      </div></div></div>
    </Bab>
  );
}
