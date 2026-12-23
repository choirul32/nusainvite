'use client';

import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { namaBerkas } from '../surat-cinta/format';
import { simpanGambar } from '../surat-cinta/bagikan';
import { muatGambar } from './cat-minyak';
import { potretTamu, type IsiPotret } from './potret-tamu';

/* Tamu berfoto (kamera bawaan HP) atau memilih foto, lalu fotonya dipajang di bingkai museum. */

export default function FotoBingkai({ isi }: { isi: IsiPotret }) {
  const [hasil, setHasil] = useState<{ blob: Blob; url: string } | null>(null);
  const [lukis, setLukis] = useState(true);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const foto = useRef<HTMLImageElement | null>(null);

  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil.url); }, [hasil]);

  const susun = async (jadiLukisan: boolean) => {
    if (!foto.current) return;
    setSibuk(true);
    setGalat('');
    try {
      const blob = await potretTamu(foto.current, jadiLukisan, isi);
      setHasil({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setGalat('Foto belum bisa dibingkai. Coba foto lain.');
    } finally {
      setSibuk(false);
    }
  };
  const pilih = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    /* URL lama tidak dicabut: `foto` masih dipakai saat pilihan lukisan diubah. */
    try {
      foto.current = await muatGambar(URL.createObjectURL(f));
    } catch {
      setGalat('Berkas ini bukan foto yang bisa dibuka.');
      return;
    }
    await susun(lukis);
  };

  return (
    <>
      <p className="gs-pengantar">Berfotolah, lalu bawa pulang potret Anda dalam bingkai museum. Foto hanya diolah di perangkat Anda dan tidak dikirim ke mana pun.</p>
      {hasil ? (
        <div className="gs-potret">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hasil.url} alt="Potret Anda dalam bingkai museum" width={1080} height={1440} />
          <label className="gs-centang">
            <input type="checkbox" checked={lukis} disabled={sibuk} onChange={(e) => { setLukis(e.target.checked); void susun(e.target.checked); }} />
            Jadikan lukisan cat minyak
          </label>
        </div>
      ) : null}
      <div className="gs-aksi">
        {hasil ? <button className="gs-tombol" type="button" disabled={sibuk} onClick={() => simpanGambar(hasil.blob, `${namaBerkas(`Potret ${isi.pasangan}`)}.jpg`)}>Simpan potret</button> : null}
        <label className={`gs-tombol${hasil ? ' gs-garis' : ''}`}>
          <input className="gs-berkas" type="file" accept="image/*" capture="user" disabled={sibuk} onChange={pilih} />{hasil ? 'Foto ulang' : 'Ambil foto'}
        </label>
        <label className="gs-tombol gs-garis">
          <input className="gs-berkas" type="file" accept="image/*" disabled={sibuk} onChange={pilih} />Pilih foto
        </label>
      </div>
      <p className="gs-status" role="status">{sibuk ? 'Memasang bingkai…' : ''}</p>
      <p className="gs-galat" role="alert">{galat}</p>
    </>
  );
}
