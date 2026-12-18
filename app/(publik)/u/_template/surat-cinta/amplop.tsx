'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Kepala, Ikon } from './umum';
import { useSurat } from './konteks';
import { getar, suaraCap, suaraKertas, suaraRetak } from './bunyi';
import { salinTeks } from './bagikan';

/* Amplop digital: tiap amplop bersegel; ketuk segel -> tutup terbuka, kartu rekening/QRIS keluar,
   tombol salin mencap "TERSALIN". Alamat kado ditampilkan sebagai label paket. */

export type DataAmplop = {
  rekening: { bank: string; nomor: string; atasNama: string } | null;
  /** URL gambar QRIS; null bila tidak ada. */
  qris: string | null;
  namaPasangan: string;
  alamat: string;
};

function AmplopHadiah({ id, depan, kelasKartu, children }: { id: string; depan: string; kelasKartu?: string; children: (aktif: boolean) => ReactNode }) {
  const [buka, setBuka] = useState(false);
  const kartu = useRef<HTMLDivElement>(null);
  const tutup = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const daftar = timer.current;
    return () => daftar.forEach(clearTimeout);
  }, []);

  const ketuk = () => {
    if (buka) return;
    const dariKeyboard = document.activeElement === tutup.current;
    setBuka(true);
    suaraRetak(); getar(12);
    timer.current.push(setTimeout(suaraKertas, 250));
    if (dariKeyboard) timer.current.push(setTimeout(() => kartu.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true }), 900));
  };

  return (
    <div className={`sc-amplop-hadiah sc-muncul${buka ? ' sc-buka' : ''}`}>
      <div className="sc-a-badan">
        <div className="sc-a-belakang" />
        <div className={`sc-a-kartu${kelasKartu ? ` ${kelasKartu}` : ''}`} id={`sc-kartu-${id}`} ref={kartu}>{children(buka)}</div>
        <div className="sc-a-depan" aria-hidden="true">
          <svg viewBox="0 0 150 100" preserveAspectRatio="none">
            <path d="M0 0 L72 54 L0 100Z" fill="#e3cfa9" /><path d="M150 0 L78 54 L150 100Z" fill="#e0cba3" /><path d="M0 100 L75 47 L150 100Z" fill="#ead9b8" />
          </svg>
          <b>{depan}</b><em>Ketuk segel</em>
        </div>
        <button
          ref={tutup} className="sc-a-tutup" type="button" aria-expanded={buka} aria-controls={`sc-kartu-${id}`}
          aria-label={`Buka amplop ${depan}`} tabIndex={buka ? -1 : undefined} onClick={ketuk}
        >
          <i className="sc-luar" /><i className="sc-dalam" />
          <svg viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-segel" /></svg>
        </button>
      </div>
    </div>
  );
}

export default function Amplop({ d }: { d: DataAmplop }) {
  const { toast } = useSurat();
  const [tersalin, setTersalin] = useState(0);
  const salinNomor = () => {
    if (!d.rekening) return;
    void salinTeks(d.rekening.nomor.replace(/\s+/g, ''), 'Nomor rekening disalin', toast);
    setTersalin((n) => n + 1);
    suaraCap(); getar(10);
  };

  return (
    <section className="sc-kertas sc-m-putar" style={{ ['--r' as string]: '-.8deg' }}>
      <div className="sc-isi sc-beludru">
        <Kepala label="Tanda Kasih" judul="Amplop Digital" />
        <p className="sc-pengantar sc-muncul">Doa restu Anda merupakan karunia terindah. Apabila berkenan memberi tanda kasih, silakan buka amplop di bawah.</p>

        {d.rekening ? (
          <AmplopHadiah id="rekening" depan={d.rekening.bank || 'Rekening'} kelasKartu={tersalin > 0 ? 'sc-tersalin' : undefined}>
            {(aktif) => (
              <>
                <span key={tersalin} className="sc-cap-salin" aria-hidden="true">TERSALIN</span>
                <small>{d.rekening?.bank || 'Rekening'}</small>
                <div className="sc-baris">
                  <div><span className="sc-nomor">{d.rekening?.nomor}</span>{d.rekening?.atasNama ? <span className="sc-an">a.n. {d.rekening.atasNama}</span> : null}</div>
                  <button className="sc-btn sc-btn-garis sc-btn-salin" type="button" tabIndex={aktif ? undefined : -1} onClick={salinNomor}><Ikon id="salin" />Salin</button>
                </div>
              </>
            )}
          </AmplopHadiah>
        ) : null}

        {d.qris ? (
          <AmplopHadiah id="qris" depan="QRIS">
            {() => (
              <div className="sc-qris">
                <div className="sc-qr">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.qris ?? ''} alt={`QRIS ${d.namaPasangan}`} width={66} height={66} />
                </div>
                <div><small>QRIS Tanda Kasih</small><span className="sc-nomor sc-nama-qris">{d.namaPasangan}</span></div>
              </div>
            )}
          </AmplopHadiah>
        ) : null}

        {d.alamat ? (
          <div className="sc-label-paket sc-muncul">
            <div className="sc-atas">
              <span className="sc-label" style={{ textAlign: 'left' }}>Alamat Kirim Kado</span>
              <button className="sc-tautan-kecil" type="button" onClick={() => void salinTeks(d.alamat, 'Alamat disalin', toast)}>Salin alamat</button>
            </div>
            <p>{d.alamat}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
