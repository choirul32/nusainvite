'use client';

import { useEffect, useRef, useState } from 'react';
import { useCoba } from './coba';
import { NAMA_CONTOH } from './isi';

/* Peragaan hari-H: RSVP di HP tamu, QR contoh, lalu dipindai di HP petugas. Seluruhnya berjalan
   di peramban pengunjung; tidak ada data yang dikirim atau disimpan. */

type Tahap = 'isi' | 'qr' | 'pindai' | 'masuk' | 'absen';
const LAMA_PINDAI = 1500;
const MAKS = 4;

export default function Peragaan({ qr }: { qr: string }) {
  const { nama, setNama } = useCoba();
  const [tahap, setTahap] = useState<Tahap>('isi');
  const [hadir, setHadir] = useState(true);
  const [jumlah, setJumlah] = useState(2);
  const [jam, setJam] = useState('');
  const petugas = useRef<HTMLDivElement>(null);
  const siapa = nama.trim() || NAMA_CONTOH;
  const adaQr = tahap === 'qr' || tahap === 'pindai' || tahap === 'masuk';

  useEffect(() => {
    if (tahap !== 'pindai') return;
    const t = setTimeout(() => {
      setJam(new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }));
      setTahap('masuk');
    }, LAMA_PINDAI);
    return () => clearTimeout(t);
  }, [tahap]);

  const kirim = () => {
    setTahap(hadir ? 'qr' : 'absen');
    const el = petugas.current;
    /* Di HP kedua mockup bertumpuk: bawa petugas ke layar supaya langkah berikutnya terlihat. */
    if (hadir && el && el.getBoundingClientRect().top > window.innerHeight * 0.6) {
      const diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      setTimeout(() => el.scrollIntoView({ block: 'center', behavior: diam ? 'instant' : 'smooth' }), 1400);
    }
  };
  const status = {
    isi: 'Menunggu tamu mengirim konfirmasi.', qr: 'QR tamu sudah di depan kamera.', pindai: 'Memindai…',
    absen: `${siapa} berhalangan, jadi tidak ada QR.`, masuk: '',
  }[tahap];

  return (
    <div className="jn-peragaan">
      <div className="jn-alat">
        <h3>HP tamu</h3>
        <div className="jn-alat-layar">
          {tahap === 'isi' ? (
            <form onSubmit={(e) => { e.preventDefault(); kirim(); }}>
              <p className="jn-alat-judul">Konfirmasi hadir</p>
              <label htmlFor="jn-tamu">Nama tamu</label>
              <input id="jn-tamu" value={nama} maxLength={40} placeholder={NAMA_CONTOH} onChange={(e) => setNama(e.target.value)} />
              <fieldset>
                <legend>Resepsi, 11.00 WIB</legend>
                <label><input type="radio" name="jn-hadir" checked={hadir} onChange={() => setHadir(true)} /> Hadir</label>
                <label><input type="radio" name="jn-hadir" checked={!hadir} onChange={() => setHadir(false)} /> Berhalangan</label>
              </fieldset>
              {hadir ? (
                <div className="jn-jumlah" role="group" aria-label="Jumlah orang">
                  <button type="button" aria-label="Kurangi" disabled={jumlah === 1} onClick={() => setJumlah((n) => n - 1)}>−</button>
                  <output aria-live="polite">{jumlah} orang</output>
                  <button type="button" aria-label="Tambah" disabled={jumlah === MAKS} onClick={() => setJumlah((n) => n + 1)}>+</button>
                </div>
              ) : null}
              <button className="jn-tombol" type="submit">Kirim konfirmasi</button>
            </form>
          ) : (
            <div className="jn-hasil" role="status">
              <p className="jn-alat-judul">{adaQr ? `Sampai jumpa, ${siapa}` : `Terima kasih, ${siapa}`}</p>
              {adaQr ? <div className="jn-qr" role="img" aria-label="QR check-in contoh" dangerouslySetInnerHTML={{ __html: qr }} /> : null}
              <p>{adaQr ? `Tunjukkan QR ini di pintu masuk. Berlaku untuk ${jumlah} orang.` : 'Kabarmu tercatat di daftar tamu mempelai.'}</p>
              <button className="jn-tombol jn-garis" type="button" onClick={() => setTahap('isi')}>Ulangi</button>
            </div>
          )}
        </div>
      </div>
      <div className="jn-alat" ref={petugas}>
        <h3>HP petugas</h3>
        <div className="jn-alat-layar">
          <p className="jn-alat-judul">Check-in tamu</p>
          <div className={`jn-bidik${tahap === 'pindai' ? ' jn-memindai' : ''}${tahap === 'masuk' ? ' jn-kena' : ''}`} aria-hidden="true">
            {adaQr ? <div className="jn-qr" dangerouslySetInnerHTML={{ __html: qr }} /> : null}
          </div>
          <div role="status">
            {tahap === 'masuk' ? <p className="jn-tercatat"><b>{siapa}</b> {jumlah} orang, masuk pukul {jam}</p> : <p>{status}</p>}
          </div>
          {tahap === 'masuk' ? null : <button className="jn-tombol" type="button" disabled={tahap !== 'qr'} onClick={() => setTahap('pindai')}>Pindai QR</button>}
        </div>
      </div>
    </div>
  );
}
