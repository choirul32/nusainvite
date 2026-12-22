'use client';

import { useEffect, useRef, useState } from 'react';
import type { DataKado } from '../popup-jawa/tipe';
import { pilihTeks, salin } from '../popup-jawa/salin';
import Bab from './bab';

/* "Tanda kasih": rekening, QRIS, dan alamat kado, masing-masing dengan tombol salin. Bila
   clipboard diblokir, teks ditandai supaya bisa disalin manual. */

function TombolSalin({ teks, label, sasaran }: { teks: string; label: string; sasaran: () => HTMLElement | null }) {
  const [hasil, setHasil] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const ketuk = async () => {
    const ok = await salin(teks);
    if (!ok) pilihTeks(sasaran());
    setHasil(ok ? 'Tersalin' : 'Tekan lama untuk menyalin');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setHasil(''), 1800);
  };
  return <button type="button" className="pw-tbl pw-gelap" onClick={ketuk} aria-live="polite">{hasil || label}</button>;
}

export default function Kado({ d }: { d: DataKado }) {
  const nomor = useRef<HTMLParagraphElement>(null);
  const alamat = useRef<HTMLParagraphElement>(null);
  return (
    <Bab
      id="kado" judul="Tanda kasih" varian="padang"
      pengantar="Doa restu Anda sudah lebih dari cukup. Jika ingin mengirim hadiah, berikut tujuannya."
    >
      <div className="pw-kado">
        {d.rekening ? (
          <article>
            <h3>{d.rekening.bank || 'Rekening'}</h3>
            <p className="pw-no" ref={nomor}>{d.rekening.nomor}</p>
            {d.rekening.atasNama ? <p>a.n. {d.rekening.atasNama}</p> : null}
            <TombolSalin teks={d.rekening.nomor.replace(/\s+/g, '')} label="Salin nomor" sasaran={() => nomor.current} />
          </article>
        ) : null}
        {d.qris ? (
          <article>
            <h3>QRIS</h3>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={d.qris} alt="Kode QRIS" loading="lazy" />
          </article>
        ) : null}
        {d.alamat ? (
          <article>
            <h3>Kirim kado</h3>
            <p ref={alamat}>{d.alamat}</p>
            <TombolSalin teks={d.alamat} label="Salin alamat" sasaran={() => alamat.current} />
          </article>
        ) : null}
      </div>
    </Bab>
  );
}
