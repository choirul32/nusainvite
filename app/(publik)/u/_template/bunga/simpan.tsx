'use client';

import { useState } from 'react';
import { namaBerkas } from '../surat-cinta/format';
import { unduhBerkas } from '../surat-cinta/bagikan';
import { gambarBuket, type IsiGambar } from './gambar';

/* Simpan buket sebagai PNG. Di HP memakai lembar bagikan bawaan (iPhone tidak punya folder unduhan
   yang mudah dicari); bila tidak didukung atau ditolak, berkas diunduh biasa. */
export default function SimpanBuket({ isi }: { isi: IsiGambar }) {
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const simpan = async () => {
    setSibuk(true);
    setGalat('');
    try {
      const blob = await gambarBuket(isi);
      const nama = `${namaBerkas(`Buket ${isi.pasangan}`)}.png`;
      const berkas = new File([blob], nama, { type: 'image/png' });
      if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [berkas] })) {
        try {
          await navigator.share({ files: [berkas] });
          return;
        } catch (e) {
          if (e instanceof DOMException && e.name === 'AbortError') return;
        }
      }
      const url = URL.createObjectURL(blob);
      unduhBerkas(url, nama);
      setTimeout(() => URL.revokeObjectURL(url), 5000);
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
