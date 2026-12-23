'use client';

import { useMemo, useState, type CSSProperties, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import { kirimUcapan } from '../popup-jawa/kirim';
import { getar } from '../popup-jawa/gerak';
import { kunciDoa } from '../taman-sari/letak';
import { suaraTempel } from './bunyi';
import { gayaStiker } from './cetak';

/* Dinding ucapan: tiap ucapan menjadi stiker miring. Dinding memuat yang terbaru, sisanya di dialog. */

const MAKS = 9;

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<DataUcapan['daftar']>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');
  const [kabar, setKabar] = useState('');
  const [semuaTerbuka, setSemuaTerbuka] = useState(false);
  const bisaTulis = Boolean(d.tokenUcapan || d.pratinjau);

  const semua = useMemo(() => {
    const ada = new Set(d.daftar.map(kunciDoa));
    return [...baru.filter((b) => !ada.has(kunciDoa(b))), ...d.daftar];
  }, [baru, d.daftar]);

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
    setKabar('Ucapan Anda sudah ditempel di dinding.');
    suaraTempel();
    getar(14);
  };

  return (
    <>
      {bisaTulis ? (
        <form className="sn-form" onSubmit={saatKirim} noValidate>
          <label className="sn-isian">Ucapan dari {d.namaTamu || 'Anda'}
            <textarea rows={3} maxLength={400} value={pesan} onChange={(e) => { setPesan(e.target.value); setGalat(''); }} />
          </label>
          {d.pratinjau ? <p>Ini contoh undangan. Ucapan tidak dikirim.</p> : null}
          <p className="sn-galat" role="alert">{galat}</p>
          <button className="sn-tombol" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Tempel ucapan'}</button>
          <p className="sn-status" role="status">{kabar}</p>
        </form>
      ) : <p className="sn-pengantar">Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>}
      {semua.length > 0 ? (
        <>
          <ul className="sn-dinding">
            {semua.slice(0, MAKS).map((u) => {
              const g = gayaStiker(u.id);
              return (
                <li key={u.id} data-rupa={g.rupa} data-baru={u.id.startsWith('lokal-') || undefined} style={{ '--miring': `${g.miring}deg` } as CSSProperties}>
                  <p>{u.pesan}</p><b>{u.nama}</b>
                </li>
              );
            })}
          </ul>
          <button className="sn-tombol sn-garis" type="button" onClick={() => setSemuaTerbuka(true)}>Baca {semua.length} ucapan</button>
        </>
      ) : null}
      <Dialog terbuka={semuaTerbuka} onTutup={() => setSemuaTerbuka(false)} kelas="sn-dialog" labelledBy="sn-j-semua">
        <div className="sn-dialog-isi">
          <div className="sn-dialog-kepala">
            <h2 id="sn-j-semua">Semua ucapan</h2>
            <button className="sn-tombol sn-gelap" type="button" onClick={() => setSemuaTerbuka(false)}>Tutup</button>
          </div>
          <ul>{semua.map((u) => <li key={u.id}><b>{u.nama}</b><p>{u.pesan}</p><small>{u.waktu}</small></li>)}</ul>
        </div>
      </Dialog>
    </>
  );
}
