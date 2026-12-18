'use client';

import { useState, type CSSProperties } from 'react';
import KartuBalik from './balik';
import { useKonser } from './konteks';
import { SWATCH } from './format';

/* Merch booth: swatch dress code (mewarnai lampu panggung) + kartu akses kado digital (dibalik, salin rekening). */

export type DataMerch = {
  dresscode: string;
  warna: string[];
  rekening: { bank: string; nomor: string; atasNama: string } | null;
  qris: string | null;
  alamatKado: string;
};

const rapikan = (n: string) => (/^\d+$/.test(n) ? n.replace(/(\d{4})(?=\d)/g, '$1 ') : n);

export default function Merch({ d }: { d: DataMerch }) {
  const { toast, konfeti, warnaLampu } = useKonser();
  const [lit, setLit] = useState<number | null>(null);

  const pilihWarna = (i: number) => {
    if (lit === i) { setLit(null); warnaLampu(null); return; }
    setLit(i);
    warnaLampu(SWATCH[i].sw);
  };

  const salin = async (e: React.MouseEvent<HTMLButtonElement>, nomor: string) => {
    const k = e.currentTarget.getBoundingClientRect();
    const bersih = nomor.replace(/\s+/g, '');
    try {
      await navigator.clipboard.writeText(bersih);
      toast(`Nomor rekening ${bersih} berhasil disalin!`);
      konfeti(k.left + k.width / 2, k.top, 22, 130);
    } catch {
      toast('Tidak bisa menyalin otomatis — tekan lama nomornya.');
    }
  };

  const r = d.rekening;
  const bank = r ? (/^bank\b/i.test(r.bank) ? r.bank.toUpperCase() : `BANK ${r.bank.toUpperCase()}`.trim()) : '';
  return (
    <section className="tk-ticket-sheet tk-screen-sheet tk-reveal" id="tk-sec-hadiah">
      <div className="tk-sec-pad">
        <div className="tk-sec-kicker">Audience Dress Code &amp; Gift</div>
        <h3 className="tk-sec-heading">Panduan Tamu VIP</h3>
        <p className="tk-sec-desc">
          {d.dresscode
            ? 'Kenakan busana terbaik Anda dengan nuansa berikut agar selaras di foto bersama:'
            : 'Doa restu Anda adalah hadiah terindah. Bila ingin memberi tanda kasih, dapat melalui:'}
        </p>

        {d.warna.length > 0 ? (
          <div className="tk-dresscode-swatches">
            {d.warna.map((w, i) => (
              <button
                key={w}
                type="button"
                className={`tk-swatch${lit === i ? ' tk-lit' : ''}`}
                style={{ background: SWATCH[i].bg, color: SWATCH[i].fg || undefined, ['--sw' as string]: SWATCH[i].sw } as CSSProperties}
                onClick={() => pilihWarna(i)}
              >
                {w}
              </button>
            ))}
          </div>
        ) : null}

        {r && r.nomor ? (
          <KartuBalik
            kelas="tk-access-card"
            label={`Kartu akses ${bank}: ketuk untuk membuka nomor rekening`}
            gaya={{ ['--card-bg' as string]: 'linear-gradient(135deg, #162e58, #244785)' } as CSSProperties}
            depan={
              <div className="tk-flip-face tk-access-front">
                <div className="tk-gift-bank">{bank} • KADO DIGITAL</div>
                <span className="tk-access-chip" aria-hidden="true" />
                <div className="tk-access-title">All Access<br />Gift Pass</div>
                <div className="tk-gift-owner">a.n. {r.atasNama || '—'}</div>
                <span className="tk-flip-hint">&#8635; Ketuk untuk buka nomor</span>
              </div>
            }
            belakang={
              <div className="tk-flip-face tk-access-back">
                <div className="tk-gift-bank">{bank} • KADO DIGITAL</div>
                <div className="tk-gift-rek">{rapikan(r.nomor)}</div>
                <div className="tk-gift-owner">a.n. {r.atasNama || '—'}</div>
                <button className="tk-btn-copy" type="button" onClick={(e) => salin(e, r.nomor)}>Salin Nomor Rekening</button>
              </div>
            }
          />
        ) : null}

        {d.qris ? (
          <div className="tk-qris">
            <div className="tk-gift-bank">QRIS • KADO DIGITAL</div>
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </div>
        ) : null}

        {d.alamatKado ? (
          <div className="tk-catatan-kado">
            <div className="tk-gift-bank">ALAMAT KIRIM KADO</div>
            <p>{d.alamatKado}</p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
