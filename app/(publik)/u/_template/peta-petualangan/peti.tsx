'use client';

import { useRef, useState, type CSSProperties } from 'react';
import { getar } from '../popup-jawa/gerak';
import { pilihTeks, salin } from '../popup-jawa/salin';
import type { DataKado } from '../popup-jawa/tipe';
import { suaraPeti } from './bunyi';
import type { InfoStage } from './data';
import { usePermainan } from './konteks';
import { Ikon, Stage } from './umum';

/* Stage Peti: peti harta dibuka (koin keluar) dan menampilkan rekening, QRIS, dan alamat kado.
   Bila clipboard diblokir, teks ditandai supaya bisa disalin manual. */

const KOIN = [[-60, -50, 0], [50, -62, 0.05], [-28, -80, 0.1], [70, -20, 0.08], [-76, -12, 0.12], [18, -90, 0.03]];

export default function Peti({ info, d }: { info: InfoStage; d: DataKado }) {
  const { toast } = usePermainan();
  const [buka, setBuka] = useState(false);
  const nomor = useRef<HTMLSpanElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);

  const ketuk = () => {
    setBuka(!buka);
    if (!buka) { suaraPeti(); getar(15); }
  };
  const salinke = async (teks: string, label: string, el: HTMLElement | null) => {
    const ok = await salin(teks);
    if (!ok) pilihTeks(el);
    toast(ok ? `${label} disalin` : 'Tekan lama teksnya untuk menyalin');
  };

  return (
    <Stage info={info} kicker="Harta Karun" judul="Peti Tanda Kasih" lencana="Opsional">
      <p className="pt-pengantar">Doa restu Anda adalah harta terbesar kami. Bila berkenan memberi tanda kasih, buka peti di bawah.</p>
      <div className={`pt-peti-wrap${buka ? ' pt-terbuka' : ''}`}>
        <button className="pt-peti-tombol" type="button" tabIndex={-1} aria-hidden="true" onClick={ketuk}>
          <svg className="pt-peti" viewBox="0 0 150 120">
            <g className="pt-sinar"><path d="M75 52 L20 0 L130 0z" fill="rgba(247,202,91,.35)" /><circle cx="75" cy="56" r="34" fill="rgba(247,202,91,.35)" /></g>
            <image className="pt-peti-tutup" href="/peta-petualangan/gambar/peti-tutup.webp" x="10" y="3.4" width="130" height="116.6" />
            <image className="pt-peti-buka" href="/peta-petualangan/gambar/peti-buka.webp" x="10" y="3.4" width="130" height="116.6" />
          </svg>
        </button>
        {KOIN.map(([x, y, tunda]) => (
          <span className="pt-koin" key={x} aria-hidden="true" style={{ '--x': `${x}px`, '--y': `${y}px`, animationDelay: `${tunda}s` } as CSSProperties} />
        ))}
        <button className="pt-btn pt-btn-peti" type="button" aria-expanded={buka} aria-controls="pt-harta" onClick={ketuk}>{buka ? 'Tutup Peti' : 'Buka Peti'}</button>
      </div>
      <div className="pt-harta" id="pt-harta"><div><div className="pt-harta-isi">
        {d.rekening ? (
          <div className="pt-rek">
            <div>
              <small>{d.rekening.bank || 'Rekening'}</small>
              <span className="pt-nomor" ref={nomor}>{d.rekening.nomor}</span>
              {d.rekening.atasNama ? <span>a.n. {d.rekening.atasNama}</span> : null}
            </div>
            <button className="pt-btn" type="button" onClick={() => salinke(d.rekening!.nomor.replace(/\s+/g, ''), 'Nomor rekening', nomor.current)}><Ikon id="salin" />Salin</button>
          </div>
        ) : null}
        {d.qris ? (
          <div className="pt-rek pt-coklat pt-qris">
            <small>QRIS Tanda Kasih</small>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </div>
        ) : null}
        {d.alamat ? (
          <div className="pt-alamat">
            <div className="pt-atas">
              <span className="pt-legenda" style={{ margin: 0 }}>Alamat Kirim Kado</span>
              <button className="pt-tautan" type="button" onClick={() => salinke(d.alamat, 'Alamat', alamat.current)}>Salin alamat</button>
            </div>
            <p ref={alamat}>{d.alamat}</p>
          </div>
        ) : null}
      </div></div></div>
    </Stage>
  );
}
