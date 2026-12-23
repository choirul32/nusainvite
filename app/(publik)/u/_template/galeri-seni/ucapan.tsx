'use client';

import { useMemo, useState, type FormEvent } from 'react';
import type { DataUcapan } from '../popup-jawa/tipe';
import { tulisLukisan, type Goresan } from '../../../../../lib/lukisan';
import GambarLukisan from '../../../../../components/Lukisan';
import Dialog from '../popup-jawa/dialog';
import { kirimUcapan } from '../popup-jawa/kirim';
import { getar } from '../popup-jawa/gerak';
import { kunciDoa } from '../taman-sari/letak';
import { suaraPaku } from './bunyi';
import KanvasLukis from './kanvas-lukis';

/* Buku tamu: tiap ucapan menjadi plakat kuningan di dinding. Lukisan tamu (bila ada) dibingkai di atasnya. */

const MAKS = 8;
type Isi = DataUcapan['daftar'][number];

function Lukisan({ u }: { u: Isi }) {
  return u.lukisan ? <div className="gs-bingkai gs-kecil"><div className="gs-isi"><GambarLukisan teks={u.lukisan} label={`Lukisan dari ${u.nama}`} /></div></div> : null;
}

export default function Ucapan({ d }: { d: DataUcapan }) {
  const [baru, setBaru] = useState<Isi[]>([]);
  const [pesan, setPesan] = useState('');
  const [melukis, setMelukis] = useState(false);
  const [goresan, setGoresan] = useState<Goresan[]>([]);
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
    const lukisan = goresan.length > 0 ? tulisLukisan(goresan) : undefined;
    setKirim(true);
    const r = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks, undefined, lukisan);
    setKirim(false);
    setGalat(r.ok ? '' : r.teks);
    if (!r.ok) return;
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja', lukisan: lukisan ?? null }, ...b]);
    setPesan('');
    setGoresan([]);
    setMelukis(false);
    setKabar(lukisan ? 'Ucapan dan lukisan Anda sudah dipasang di dinding.' : 'Ucapan Anda sudah dipasang di dinding.');
    suaraPaku();
    getar(14);
  };

  return (
    <>
      {bisaTulis ? (
        <form className="gs-form gs-label" onSubmit={saatKirim} noValidate>
          <label className="gs-isian">Ucapan dari {d.namaTamu || 'Anda'}
            <textarea rows={3} maxLength={400} value={pesan} onChange={(e) => { setPesan(e.target.value); setGalat(''); }} />
          </label>
          {melukis
            ? <KanvasLukis goresan={goresan} onUbah={setGoresan} kunci={kirim} />
            : <button className="gs-tautan" type="button" onClick={() => setMelukis(true)}>Tambahkan lukisan</button>}
          {d.pratinjau ? <p>Ini contoh undangan. Ucapan tidak dikirim.</p> : null}
          <p className="gs-galat" role="alert">{galat}</p>
          <button className="gs-tombol gs-gelapan" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Pasang di dinding'}</button>
          <p className="gs-status" role="status">{kabar}</p>
        </form>
      ) : <p className="gs-pengantar">Ucapan bisa dikirim lewat tautan undangan pribadi dari mempelai.</p>}
      {semua.length > 0 ? (
        <>
          <ul className="gs-pajangan">
            {semua.slice(0, MAKS).map((u) => (
              <li key={u.id} data-baru={u.id.startsWith('lokal-') || undefined}>
                <Lukisan u={u} />
                <div className="gs-plakat"><p>{u.pesan}</p><b>{u.nama}</b></div>
              </li>
            ))}
          </ul>
          <button className="gs-tombol gs-garis" type="button" onClick={() => setSemuaTerbuka(true)}>Baca {semua.length} ucapan</button>
        </>
      ) : null}
      <Dialog terbuka={semuaTerbuka} onTutup={() => setSemuaTerbuka(false)} kelas="gs-dialog" labelledBy="gs-j-semua">
        <div className="gs-dialog-isi">
          <div className="gs-dialog-kepala">
            <h2 id="gs-j-semua">Semua ucapan</h2>
            <button className="gs-tombol gs-gelapan" type="button" onClick={() => setSemuaTerbuka(false)}>Tutup</button>
          </div>
          <ul>{semua.map((u) => <li key={u.id}><b>{u.nama}</b><p>{u.pesan}</p><Lukisan u={u} /><small>{u.waktu}</small></li>)}</ul>
        </div>
      </Dialog>
    </>
  );
}
