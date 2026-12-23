'use client';

import { useMemo, useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { kirimUcapan } from '../popup-jawa/kirim';
import { getar } from '../popup-jawa/gerak';
import { kunciDoa } from '../taman-sari/letak';
import { suaraCap } from './bunyi';
import { suratUtama } from './lipat';

/* Surat pembaca: ucapan tamu dalam kolom majalah, dengan satu surat utama. */

const MAKS = 12;
type Isi = DataUcapan['daftar'][number];

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<Isi[]>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');
  const [kabar, setKabar] = useState('');
  const [penuh, setPenuh] = useState(false);
  const bisaTulis = Boolean(d.tokenUcapan || d.pratinjau);

  const semua = useMemo(() => {
    const ada = new Set(d.daftar.map(kunciDoa));
    return [...baru.filter((b) => !ada.has(kunciDoa(b))), ...d.daftar];
  }, [baru, d.daftar]);
  const utama = suratUtama(semua);
  const lain = semua.filter((u) => u !== utama);

  const saatKirim = async (e: FormEvent) => {
    e.preventDefault();
    if (kirim) return;
    const teks = pesan.trim();
    if (teks.length < 3) { setGalat('Tulis ucapan minimal 3 huruf.'); return; }
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    setGalat(r.ok ? '' : r.teks);
    if (!r.ok) return;
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    setKabar('Surat Anda sudah dimuat di halaman ini.');
    suaraCap();
    getar(14);
  };

  return (
    <>
      <h2>Surat pembaca</h2>
      {utama ? (
        <blockquote className={`mj-utama${utama.pesan.length > 150 ? ' mj-panjang' : ''}`}><p>{utama.pesan}</p><cite>{utama.nama}</cite></blockquote>
      ) : null}
      {bisaTulis ? (
        <form className="mj-form mj-tulis" onSubmit={saatKirim} noValidate>
          <label className="mj-isian">Surat dari {d.namaTamu || 'Anda'}
            <textarea rows={3} maxLength={400} value={pesan} onChange={(e) => { setPesan(e.target.value); setGalat(''); }} />
          </label>
          {d.pratinjau ? <p>Ini contoh undangan. Surat tidak dikirim.</p> : null}
          <p className="mj-galat" role="alert">{galat}</p>
          <button className="mj-tombol" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim surat'}</button>
          <p className="mj-status" role="status">{kabar}</p>
        </form>
      ) : <p className="mj-pengantar">Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>}
      {lain.length > 0 ? (
        <ul className="mj-surat">
          {(penuh ? lain : lain.slice(0, MAKS)).map((u) => (
            <li key={u.id} data-baru={u.id.startsWith('lokal-') || undefined}><p>{u.pesan}</p><b>{u.nama}</b><small>{u.waktu}</small></li>
          ))}
        </ul>
      ) : null}
      {!penuh && lain.length > MAKS ? <button className="mj-tombol mj-garis" type="button" onClick={() => setPenuh(true)}>Tampilkan semua {semua.length} surat</button> : null}
    </>
  );
}
