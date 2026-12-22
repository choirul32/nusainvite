'use client';

import { useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { kirimUcapan } from '../popup-jawa/kirim';
import Bab from './bab';

/* "Pangestu": daftar ucapan tamu dan formulir doa (lewat /api/ucapan). Tanpa tamu (undangan umum)
   formulir diganti penjelasan; saat pratinjau formulir tampil tetapi tidak mengirim. Isi dirender
   sebagai teks. */

type Memo = { id: string; nama: string; pesan: string; waktu: string };

export default function Pangestu({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<Memo[]>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const bolehForm = Boolean(d.tokenUcapan) || d.pratinjau;

  /* Kiriman lokal yang sudah ada di daftar server disembunyikan agar tidak ganda. */
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama));
  const semua = [...lokal, ...d.daftar];

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setStatus({ teks: 'Tulis ucapan minimal 3 huruf.', galat: true }); return; }
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!hasil.ok) { setStatus({ teks: hasil.teks, galat: true }); return; }
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setStatus({ teks: d.pratinjau ? 'Pratinjau: ucapan tidak dikirim.' : 'Pangestu Anda sudah kami terima. Matur nuwun.', galat: false });
    setPesan('');
  };

  return (
    <Bab id="ucapan" judul="Pangestu" pengantar="Doa restu dari keluarga dan sahabat.">
      {bolehForm ? (
        <form className="pw-form-doa" onSubmit={saatKirim} noValidate>
          <label>Nama<input value={d.namaTamu ?? ''} readOnly placeholder="Nama Anda" autoComplete="name" /></label>
          <label className="pw-penuh">Ucapan dan doa
            <textarea name="pesan" maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} required />
          </label>
          <button className="pw-tbl" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim pangestu'}</button>
          <p className={status.galat ? 'pw-galat' : 'pw-status'} role="status">{status.teks}</p>
        </form>
      ) : (
        <p className="pw-kunci">Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>
      )}
      {semua.length > 0 ? (
        <ul className="pw-pangestu">
          {semua.map((u) => <li key={u.id}>{u.pesan}<b>{u.nama}</b><small>{u.waktu}</small></li>)}
        </ul>
      ) : (
        <p className="pw-status">Belum ada pangestu. Jadilah yang pertama.</p>
      )}
    </Bab>
  );
}
