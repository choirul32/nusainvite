'use client';

import { useRef } from 'react';
import { pilihTeks, salin } from '../popup-jawa/salin';
import type { DataKado } from '../popup-jawa/tipe';
import { useRapor } from './konteks';
import { Halaman, Stabilo } from './umum';

/* Celengan: rekening, QRIS, dan alamat kado. Bila clipboard diblokir, teks ditandai untuk disalin manual. */

export default function Celengan({ d }: { d: DataKado }) {
  const { toast } = useRapor();
  const nomor = useRef<HTMLParagraphElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);
  const salinke = async (teks: string, label: string, el: HTMLElement | null) => {
    const ok = await salin(teks);
    if (!ok) pilihTeks(el);
    toast(ok ? `${label} disalin` : 'Tekan lama teksnya untuk menyalin');
  };
  return (
    <Halaman id="celengan" label="Celengan" judul={<>Uang <Stabilo>jajan</Stabilo> untuk kami</>}>
      <p className="rc-kecil rc-pengantar">Doa restu sudah lebih dari cukup. Bila ingin memberi tanda kasih, bisa lewat sini.</p>
      <div className="rc-celengan">
        {d.rekening ? (
          <div className="rc-rek">
            <p className="rc-bank">{d.rekening.bank || 'Rekening'}</p>
            <p className="rc-nomor" ref={nomor}>{d.rekening.nomor}</p>
            {d.rekening.atasNama ? <p className="rc-kecil">a.n. {d.rekening.atasNama}</p> : null}
            <button className="rc-tombol rc-putih" type="button" onClick={() => salinke(d.rekening!.nomor.replace(/\s+/g, ''), 'Nomor rekening', nomor.current)}>Salin nomor</button>
          </div>
        ) : null}
        {d.qris ? (
          <div className="rc-rek">
            <p className="rc-bank">QRIS</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </div>
        ) : null}
        {d.alamat ? (
          <div className="rc-rek">
            <p className="rc-bank">Alamat kirim kado</p>
            <p ref={alamat}>{d.alamat}</p>
            <button className="rc-tombol rc-putih" type="button" onClick={() => salinke(d.alamat, 'Alamat', alamat.current)}>Salin alamat</button>
          </div>
        ) : null}
      </div>
    </Halaman>
  );
}
