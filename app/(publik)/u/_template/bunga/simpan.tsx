'use client';

import { useState } from 'react';
import { namaBerkas } from '../surat-cinta/format';
import { simpanGambar } from '../surat-cinta/bagikan';
import { gambarBuket, type IsiGambar } from './gambar';

/* Simpan buket sebagai PNG. */
export default function SimpanBuket({ isi }: { isi: IsiGambar }) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const simpan = async () => {
    setSibuk(true);
    setGalat('');
    try {
      await simpanGambar(await gambarBuket(isi), `${namaBerkas(`Buket ${isi.pasangan}`)}.png`);
    } catch {
      setGalat('Gambar belum bisa dibuat. Periksa koneksi lalu coba lagi.');
    } finally {
      setSibuk(false);
    }
  };
  return (
    <>
      <button className="bk-tombol" type="button" onClick={simpan} disabled={sibuk}>{sibuk ? 'Menyiapkan gambar…' : 'Simpan gambar buket'}</button>
      {galat ? <p className="bk-status bk-galat" role="status">{galat}</p> : null}
    </>
  );
}
