'use client';

import { useState, type FormEvent } from 'react';
import { kirimUcapan } from '../popup-jawa/kirim';
import type { DataUcapan } from '../popup-jawa/tipe';
import { suaraKoin } from './bunyi';
import type { InfoStage } from './data';
import { usePermainan } from './konteks';
import { Ikon, Stage } from './umum';

/* Stage Guild: ucapan tamu sebagai kertas berpin + formulir doa (lewat /api/ucapan). Tanpa tamu
   formulir diganti penjelasan; pratinjau tidak mengirim. Isi dirender sebagai teks. */

type Memo = { id: string; nama: string; pesan: string; waktu: string };

export default function Guild({ info, d }: { info: InfoStage; d: DataUcapan }) {
  const { toast } = usePermainan();
  const [baru, setBaru] = useState<Memo[]>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');

  /* Kiriman lokal yang sudah ada di daftar server disembunyikan agar tidak ganda. */
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama));

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setGalat('Tulis ucapan minimal 3 huruf.'); return; }
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    suaraKoin();
    toast(d.pratinjau ? 'Pratinjau: ucapan tidak dikirim' : 'Doa Anda tertempel di papan guild');
  };

  return (
    <Stage info={info} kicker="Guild Hall" judul="Papan Doa Guild" lencana="Ucapan">
      {d.tokenUcapan || d.pratinjau ? (
        <form onSubmit={saatKirim} noValidate>
          <label className="pt-isian"><span>Nama Petualang</span><input value={d.namaTamu ?? ''} readOnly placeholder="Nama Anda" autoComplete="name" /></label>
          <label className="pt-isian"><span>Doa &amp; Pesan</span>
            <textarea name="pesan" rows={3} maxLength={400} placeholder="Tuliskan doa terbaik Anda…" value={pesan} onChange={(e) => setPesan(e.target.value)} required />
          </label>
          {galat ? <p className="pt-galat" role="alert">{galat}</p> : null}
          <button className="pt-btn pt-btn-utama" type="submit" disabled={kirim}><Ikon id="pena" />{kirim ? 'Mengirim…' : 'Tempel di Papan Guild'}</button>
        </form>
      ) : (
        <div className="pt-pemberitahuan"><Ikon id="kunci" /><p>Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p></div>
      )}
      {lokal.length + d.daftar.length > 0 ? (
        <div className="pt-papan-guild" tabIndex={0} role="group" aria-label="Ucapan tamu">
          {[...lokal, ...d.daftar].map((u) => (
            <article className={`pt-catatan${u.id.startsWith('lokal-') ? ' pt-baru' : ''}`} key={u.id}>
              <p>{u.pesan}</p>
              <footer><b>{u.nama}</b><time>{u.waktu}</time></footer>
            </article>
          ))}
        </div>
      ) : <p className="pt-status">Papan masih kosong. Jadilah yang pertama menempel doa.</p>}
    </Stage>
  );
}
