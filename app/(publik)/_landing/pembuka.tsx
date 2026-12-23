'use client';

import { useState } from 'react';
import { layarLebar, useCoba } from './coba';
import Hp from './hp';
import { alamatDemo, NAMA_CONTOH } from './isi';
import { tautanPesan } from './pesan';

const KODE = 'taman-sari';
const JUDUL = 'Taman Sari';

/** Layar pertama: janji, kolom nama, dan mockup yang bisa langsung dimainkan. */
export default function Pembuka({ harga }: { harga: string }) {
  const { nama, setNama, bukaLayar, bot } = useCoba();
  const [alamat, setAlamat] = useState<string | null>(null);
  const coba = () => { if (layarLebar()) setAlamat(alamatDemo(KODE, nama)); else bukaLayar(KODE, JUDUL); };

  return (
    <section className="jn-pembuka" aria-labelledby="jn-judul">
      <div className="jn-wadah">
        <div className="jn-janji">
          <h1 id="jn-judul">Undangan yang bisa dimainkan tamumu.</h1>
          <p>Nusainvite membuat undangan pernikahan digital yang ceritanya digerakkan tamu sendiri, lengkap dengan RSVP dan QR check-in. {harga} untuk semua fitur.</p>
          <form className="jn-nama" onSubmit={(e) => { e.preventDefault(); coba(); }}>
            <label htmlFor="jn-nama">Ketik namamu sebagai tamu</label>
            <div>
              <input id="jn-nama" value={nama} maxLength={40} autoComplete="given-name" placeholder={NAMA_CONTOH} onChange={(e) => setNama(e.target.value)} />
              <button className="jn-tombol" type="submit">Coba undangannya</button>
            </div>
          </form>
          {alamat ? (
            <div className="jn-aksi">
              <button className="jn-tombol jn-garis" type="button" onClick={() => setAlamat(null)}>Tutup undangan</button>
              <a className="jn-tombol jn-tinta" href={tautanPesan(bot, KODE)} target="_blank" rel="noopener noreferrer">Pesan desain ini</a>
            </div>
          ) : null}
        </div>
        <div className={`jn-panggung${alamat ? ' jn-main' : ''}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jn-p1" src="/landing/pulau-taman-sari.webp" alt="" width={640} height={660} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="jn-p2" src="/landing/kapal.webp" alt="" width={420} height={376} />
          <Hp kode={KODE} judul={JUDUL} alamat={alamat} utama />
        </div>
      </div>
    </section>
  );
}
