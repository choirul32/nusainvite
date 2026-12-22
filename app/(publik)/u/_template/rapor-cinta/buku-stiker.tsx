'use client';

import { useState, type FormEvent } from 'react';
import { JENIS_STIKER, tulisStiker, type JenisStiker, type Stiker } from '../../../../../lib/stiker.ts';
import { getar } from '../popup-jawa/gerak';
import { kirimUcapan } from '../popup-jawa/kirim';
import type { DataUcapan } from '../popup-jawa/tipe';
import type { UcapanStiker } from './data';
import GambarStiker from './gambar-stiker';
import { useRapor } from './konteks';
import PapanStiker from './papan-stiker';
import { Halaman, Stabilo } from './umum';

/* Buku kenangan: tulis ucapan, pilih stiker, geser ke tempat favorit, lalu kirim ke /api/ucapan
   bersama jenis dan posisinya. Tanpa tamu formulir diganti penjelasan; pratinjau tidak mengirim. */

export default function BukuStiker({ d, daftar }: { d: DataUcapan; daftar: UcapanStiker[] }) {
  const { toast } = useRapor();
  const [baru, setBaru] = useState<UcapanStiker[]>([]);
  const [pesan, setPesan] = useState('');
  const [jenis, setJenis] = useState<JenisStiker>('bintang');
  const [calon, setCalon] = useState<Stiker | null>(null);
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');

  /* Kiriman lokal yang sudah ada di daftar server disembunyikan agar tidak ganda. */
  const semua = [...baru.filter((b) => !daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama)), ...daftar];

  const ambil = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pesan.trim().length < 3) { setGalat('Tulis ucapan minimal 3 huruf.'); return; }
    setGalat('');
    setCalon({ jenis, x: 50, y: 50 });
  };
  const tempel = async () => {
    if (!calon || kirim) return;
    const teks = pesan.trim();
    setKirim(true);
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks, tulisStiker(calon));
    setKirim(false);
    if (!hasil.ok) { setGalat(hasil.teks); return; }
    setGalat('');
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja', stiker: calon }, ...b]);
    setCalon(null);
    setPesan('');
    getar(15);
    toast(d.pratinjau ? 'Pratinjau: ucapan tidak dikirim' : 'Stiker tertempel. Terima kasih!');
  };

  return (
    <Halaman id="ucapan" label="Buku Kenangan" judul={<>Tempel <Stabilo>stiker ucapan</Stabilo></>}>
      <p className="rc-kecil">Ketuk stiker untuk membaca ucapannya.</p>
      {/* key: gelembung ucapan yang terbuka ikut tertutup saat masuk/keluar mode menempel. */}
      <PapanStiker key={calon ? 'tempel' : 'baca'} daftar={semua} calon={calon} onPindah={setCalon} />
      {calon ? (
        <div className="rc-bar">
          <p>Geser stikermu ke tempat favorit.</p>
          <div>
            <button className="rc-tombol rc-biru" type="button" onClick={tempel} disabled={kirim}>{kirim ? 'Mengirim…' : 'Tempel di sini'}</button>
            <button className="rc-tombol rc-putih" type="button" onClick={() => { setCalon(null); setGalat(''); }} disabled={kirim}>Batal</button>
          </div>
        </div>
      ) : d.tokenUcapan || d.pratinjau ? (
        <form className="rc-form" onSubmit={ambil} noValidate>
          {d.namaTamu ? <p className="rc-nama">Dari: <b>{d.namaTamu}</b></p> : null}
          <label>Ucapan<textarea rows={3} maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} placeholder="Tulis doa dan ucapanmu…" required /></label>
          <div className="rc-pilih-stiker" role="group" aria-label="Pilih stiker">
            {JENIS_STIKER.map((j) => (
              <button key={j} type="button" aria-label={`Stiker ${j}`} aria-pressed={j === jenis} onClick={() => setJenis(j)}><GambarStiker jenis={j} /></button>
            ))}
          </div>
          <button className="rc-tombol" type="submit">Ambil stiker</button>
        </form>
      ) : <p className="rc-pemberitahuan">Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>}
      {galat ? <p className="rc-galat" role="alert">{galat}</p> : null}
      {semua.length > 0 ? (
        <ul className="rc-daftar" tabIndex={0} aria-label="Daftar ucapan">
          {semua.map((u) => (
            <li key={u.id}><GambarStiker jenis={u.stiker.jenis} /><div><b>{u.nama}</b><p>{u.pesan}</p><time>{u.waktu}</time></div></li>
          ))}
        </ul>
      ) : null}
    </Halaman>
  );
}
