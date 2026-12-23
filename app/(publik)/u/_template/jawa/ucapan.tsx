'use client';

import { useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { kirimUcapan } from '../popup-jawa/kirim';
import { siapkanBunyi, suaraKertas } from '../popup-jawa/bunyi';

/* Doa restu: formulir dulu, lalu daftar ke bawah (5 pertama). Kiriman lokal disembunyikan begitu
   daftar dari server sudah memuatnya. */

const AWAL = 5;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<DataUcapan['daftar']>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [semuaTampil, setSemuaTampil] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.nama === b.nama && x.pesan.trim() === b.pesan));
  const semua = [...lokal, ...d.daftar];
  const tampil = semuaTampil ? semua : semua.slice(0, AWAL);

  const saatKirim = async (e: FormEvent) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setStatus({ teks: 'Tulis doa minimal 3 huruf.', galat: true }); return; }
    siapkanBunyi();
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!r.ok) { setStatus({ teks: r.teks, galat: true }); return; }
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPesan('');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: doa tidak dikirim.' : 'Doa Anda sudah kami terima. Matur nuwun.', galat: false });
    suaraKertas();
  };

  return (
    <>
      {d.tokenUcapan || d.pratinjau ? (
        <form className="pr-form" onSubmit={saatKirim} noValidate>
          <label className="pr-isian">Doa dari {d.namaTamu || 'Anda'}
            <textarea rows={4} maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis doa atau ucapan" />
          </label>
          <button className="pr-tombol pr-utama" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim doa'}</button>
          <p className={`pr-status${status.galat ? ' pr-galat' : ''}`} role="status">{status.teks}</p>
        </form>
      ) : <p className="pr-pengantar">Ini undangan umum. Doa bisa dikirim lewat tautan pribadi dari mempelai.</p>}
      {semua.length > 0 ? (
        <ul className="pr-doa">
          {tampil.map((u) => <li key={u.id}><p>{u.pesan}</p><b>{u.nama}</b><small>{u.waktu}</small></li>)}
        </ul>
      ) : null}
      {semua.length > AWAL && !semuaTampil ? (
        <button className="pr-tombol" type="button" onClick={() => setSemuaTampil(true)}>Lihat semua {semua.length} doa</button>
      ) : null}
    </>
  );
}
