'use client';

import { useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { kirimUcapan } from '../popup-jawa/kirim';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { suaraSulam } from './bunyi';
import { medali } from './motif';
import Sulaman from './sulaman';

/* Tiap ucapan menjadi satu motif di kain; motif yang diketuk menampilkan ucapannya di atas. Kiriman
   lokal disembunyikan begitu daftar dari server sudah memuatnya. */

const AWAL = 12;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<DataUcapan['daftar']>([]);
  const [pilih, setPilih] = useState<string | null>(null);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [semuaTampil, setSemuaTampil] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.nama === b.nama && x.pesan.trim() === b.pesan));
  const semua = [...lokal, ...d.daftar];
  const aktif = semua.find((u) => u.id === pilih) ?? semua[0];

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
    const id = `lokal-${Date.now()}`;
    setBaru((b) => [{ id, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    setPilih(id);
    setPesan('');
    setStatus({ teks: d.pratinjau ? 'Pratinjau: doa tidak dikirim.' : 'Terima kasih. Doa Anda menjadi motif baru di kain ini.', galat: false });
    suaraSulam(0, 0.9);
  };

  return (
    <>
      {aktif ? (
        <div className="lp-doa">
          <div className="lp-baca" aria-live="polite">
            <blockquote key={aktif.id}>
              <p>{aktif.pesan}</p>
              <footer><b>{aktif.nama}</b> <small>{aktif.waktu}</small></footer>
            </blockquote>
          </div>
          {semua.length > 1 ? <p className="lp-petunjuk">Ketuk motif untuk membaca doa lainnya.</p> : null}
          <ul>
            {(semuaTampil ? semua : semua.slice(0, AWAL)).map((u) => (
              <li key={u.id}>
                <button type="button" aria-pressed={u.id === aktif.id} aria-label={`Baca doa dari ${u.nama}`} onClick={() => setPilih(u.id)}><Sulaman motif={medali(u.nama + u.pesan)} /></button>
              </li>
            ))}
          </ul>
          {semua.length > AWAL && !semuaTampil ? <button className="lp-tombol" type="button" onClick={() => setSemuaTampil(true)}>Tampilkan semua {semua.length} motif</button> : null}
        </div>
      ) : null}
      {d.tokenUcapan || d.pratinjau ? (
        <form className="lp-form" onSubmit={saatKirim} noValidate>
          <label className="lp-isian">Doa dari {d.namaTamu || 'Anda'}
            <textarea rows={4} maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis doa atau ucapan" />
          </label>
          <button className="lp-tombol lp-utama" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Kirim doa'}</button>
          <p className={`lp-status${status.galat ? ' lp-galat' : ''}`} role="status">{status.teks}</p>
        </form>
      ) : <p className="lp-pengantar">Ini undangan umum. Doa bisa dikirim lewat tautan pribadi dari mempelai.</p>}
    </>
  );
}
