'use client';

import { useEffect, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import { namaBerkas } from '../surat-cinta/format';
import { simpanGambar } from '../surat-cinta/bagikan';
import { muatGambar } from '../galeri-seni/cat-minyak';
import { ukurNama } from './lipat';
import { sampulTamu, type IsiSampul } from './sampul-tamu';

/* Tamu berfoto (kamera bawaan HP) atau memilih foto, lalu fotonya menjadi sampul majalah edisi tamu. */

export default function FotoSampul({ isi }: { isi: IsiSampul }) {
  const [hasil, setHasil] = useState<{ blob: Blob; url: string } | null>(null);
  const [biru, setBiru] = useState(true);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const nama = ukurNama(isi.tamu ?? 'Sahabat', 30, 4);
  const foto = useRef<HTMLImageElement | null>(null);

  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil.url); }, [hasil]);

  const susun = async (jadiBiru: boolean) => {
    if (!foto.current) return;
    setSibuk(true);
    setGalat('');
    try {
      const blob = await sampulTamu(foto.current, jadiBiru, isi);
      setHasil({ blob, url: URL.createObjectURL(blob) });
    } catch {
      setGalat('Sampul belum bisa dibuat. Coba foto lain.');
    } finally {
      setSibuk(false);
    }
  };
  const pilih = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    /* URL lama tidak dicabut: `foto` masih dipakai saat pilihan warna diubah. */
    try {
      foto.current = await muatGambar(URL.createObjectURL(f));
    } catch {
      setGalat('Berkas ini bukan foto yang bisa dibuka.');
      return;
    }
    await susun(biru);
  };

  return (
    <>
      <h2>Giliran Anda di sampul</h2>
      <p className="mj-pengantar">Berfotolah, lalu simpan sampul majalah atas nama Anda. Foto hanya diolah di perangkat Anda dan tidak dikirim ke mana pun.</p>
      {hasil ? (
        <div className="mj-hasil">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={hasil.url} alt="Sampul majalah dengan foto Anda" width={1080} height={1440} />
          <label className="mj-centang">
            <input type="checkbox" checked={biru} disabled={sibuk} onChange={(e) => { setBiru(e.target.checked); void susun(e.target.checked); }} />
            Cetak biru dan putih
          </label>
        </div>
      ) : (
        <div className="mj-contoh" aria-hidden="true" style={{ '--u': `${nama.ukuran}cqw` } as CSSProperties}>
          <b>{nama.baris.map((b, i) => <span key={i}>{b}</span>)}</b>
          <svg viewBox="0 0 100 92"><path d="M50 4c13 0 21 10 21 23S62 54 50 54 29 40 29 27 37 4 50 4zM4 92c1-22 16-32 46-32s45 10 46 32z" /></svg>
          <small>Foto Anda di sini</small>
        </div>
      )}
      <div className="mj-aksi">
        {hasil ? <button className="mj-tombol" type="button" disabled={sibuk} onClick={() => simpanGambar(hasil.blob, `${namaBerkas(`Sampul ${isi.pasangan}`)}.jpg`)}>Simpan sampul</button> : null}
        <label className={`mj-tombol${hasil ? ' mj-garis' : ''}`}>
          <input className="mj-berkas" type="file" accept="image/*" capture="user" disabled={sibuk} onChange={pilih} />{hasil ? 'Foto ulang' : 'Ambil foto'}
        </label>
        <label className="mj-tombol mj-garis">
          <input className="mj-berkas" type="file" accept="image/*" disabled={sibuk} onChange={pilih} />Pilih foto
        </label>
      </div>
      <p className="mj-status" role="status">{sibuk ? 'Mencetak sampul…' : ''}</p>
      <p className="mj-galat" role="alert">{galat}</p>
    </>
  );
}
