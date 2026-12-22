'use client';

import { useState, type FormEvent } from 'react';
import { kirimUcapan } from '../popup-jawa/kirim';
import type { DataUcapan } from '../popup-jawa/tipe';
import { denting } from './bunyi';
import type { InfoBab } from './data';
import { useDiorama } from './konteks';
import { Bab } from './umum';

/* Buku doa: formulir (lewat /api/ucapan) dan daftar ucapan. Tanpa tamu formulir diganti penjelasan;
   pratinjau tidak mengirim. Isi dari tamu dirender sebagai teks. */

type Doa = { id: string; nama: string; pesan: string; waktu: string };

export default function BukuDoa({ info, d }: { info: InfoBab; d: DataUcapan }) {
  const { toast } = useDiorama();
  const [baru, setBaru] = useState<Doa[]>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');
  const bisa = Boolean(d.tokenUcapan) || d.pratinjau;

  /* Kiriman lokal yang sudah ada di daftar server disembunyikan agar tidak ganda. */
  const semua = [...baru.filter((b) => !d.daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama)), ...d.daftar];

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setGalat('Tulis doa minimal 3 huruf.'); return; }
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    denting();
    toast(d.pratinjau ? 'Pratinjau: doa tidak dikirim' : 'Doa Anda tersimpan. Terima kasih!');
  };

  return (
    <Bab info={info} label="Doa" judul="Buku Doa" pengantar={bisa ? 'Tuliskan doa dan pesan untuk kami.' : null}>
      {bisa ? (
        <form className="dk-form" onSubmit={saatKirim} noValidate>
          {d.namaTamu ? <p className="dk-atas-nama">Dari <b>{d.namaTamu}</b></p> : null}
          <label className="dk-isian"><span>Doa &amp; pesan</span>
            <textarea rows={3} maxLength={400} placeholder="Tuliskan doa terbaik Anda…" value={pesan} onChange={(e) => setPesan(e.target.value)} required />
          </label>
          {galat ? <p className="dk-galat" role="alert">{galat}</p> : null}
          <button className="dk-tombol" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim Doa'}</button>
        </form>
      ) : <p className="dk-pemberitahuan">Doa bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>}
      {semua.length > 0 ? (
        <div className="dk-daftar-doa" tabIndex={0} role="group" aria-label="Doa para tamu">
          {semua.map((u) => (
            <article className={`dk-doa${u.id.startsWith('lokal-') ? ' dk-baru' : ''}`} key={u.id}>
              <p>{u.pesan}</p>
              <footer><b>{u.nama}</b><time>{u.waktu}</time></footer>
            </article>
          ))}
        </div>
      ) : null}
    </Bab>
  );
}
