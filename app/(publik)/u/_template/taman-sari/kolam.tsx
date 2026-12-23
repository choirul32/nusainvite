'use client';

import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import type { DataAcara, DataJudul, DataUcapan } from '../popup-jawa/tipe';
import Dialog from '../popup-jawa/dialog';
import { kirimUcapan } from '../popup-jawa/kirim';
import { kurangiGerak } from '../popup-jawa/gerak';
import { suaraLilin } from './bunyi';
import { kataTerpanjang, kunciDoa, pisahJam, tanggalRapat, type Doa } from './letak';
import LilinSeret from './lilin-seret';
import { Panggung } from './panggung';

/* Kolam menempel di layar: nama saat senja, jadwal saat malam, lalu lilin doa dilihat dari atas.
   Tiap ucapan tamu menjadi lilin (12 terbaru); semuanya bisa dibaca di dialog. */

const MAKS_SESI = 3;

type Props = { judul: DataJudul; tanggal: string; acara: DataAcara | null; ucapan: DataUcapan | null };

export default function Kolam({ judul, tanggal, acara, ucapan }: Props) {
  const akar = useRef<HTMLElement>(null);
  const panggung = useRef<Panggung | null>(null);
  const [baru, setBaru] = useState<DataUcapan['daftar']>([]);
  const [soroti, setSoroti] = useState<Doa | null>(null);
  const [dialog, setDialog] = useState<'tulis' | 'semua' | null>(null);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [galat, setGalat] = useState('');

  const semua = useMemo(() => {
    const server = ucapan?.daftar ?? [];
    const ada = new Set(server.map(kunciDoa));
    return [...baru.filter((b) => !ada.has(kunciDoa(b))), ...server];
  }, [baru, ucapan]);

  useEffect(() => {
    const el = akar.current;
    if (!el) return;
    const cari = <T extends HTMLElement>(k: string) => el.querySelector<T>(`.${k}`) as T;
    const p = new Panggung({
      taman: el, kolam: cari('ts-kolam'), air: cari<HTMLCanvasElement>('ts-air'), lilin: cari<HTMLCanvasElement>('ts-lilin'),
      nama: cari('ts-nama'), acara: cari('ts-jadwal'), doa: cari('ts-doa'), pesan: cari('ts-pesan'), isyarat: cari('ts-isyarat'),
    }, kurangiGerak());
    panggung.current = p;
    return () => { p.hancur(); panggung.current = null; };
  }, []);

  useEffect(() => { panggung.current?.setDoa(semua, soroti); }, [semua, soroti]);

  const buka = (d: 'tulis' | 'semua') => { panggung.current?.pilih(null); setGalat(''); setDialog(d); };
  const bisaTulis = Boolean(ucapan && (ucapan.tokenUcapan || ucapan.pratinjau));

  const saatKirim = async (e: FormEvent) => {
    e.preventDefault();
    if (kirim || !ucapan) return;
    const teks = pesan.trim();
    if (teks.length < 3) { setGalat('Tulis doa atau ucapan minimal 3 huruf.'); return; }
    setKirim(true);
    const r = ucapan.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(ucapan.tokenUcapan ?? '', ucapan.slug ?? '', teks);
    setKirim(false);
    if (!r.ok) { setGalat(r.teks); return; }
    const doa = { id: `lokal-${Date.now()}`, nama: ucapan.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' };
    setBaru((b) => [doa, ...b]);
    setSoroti(doa);
    setPesan('');
    setDialog(null);
    suaraLilin();
  };

  const ukuran = { '--kata': Math.max(kataTerpanjang(judul.nama1), kataTerpanjang(judul.nama2) + 2) } as CSSProperties;
  const panjang = judul.nama1.length > 13 || judul.nama2.length > 12;
  const lokasi = new Set((acara?.sesi ?? []).map((s) => s.lokasi).filter(Boolean));
  const sisa = (acara?.sesi.length ?? 0) - MAKS_SESI;

  return (
    <section className="ts-taman" id="ts-taman" ref={akar} aria-label="Kolam taman">
      <div className="ts-kolam">
        <canvas className="ts-air" aria-hidden="true" />
        <canvas className="ts-lilin" role="img" aria-label="Kolam berisi lilin doa. Ketuk lilin untuk membaca isinya." />
        <div className="ts-teks ts-nama">
          <p>{judul.tagline}</p>
          <h1 className={panjang ? 'ts-panjang' : undefined} style={ukuran}><span>{judul.nama1}</span> <span>&amp; {judul.nama2}</span></h1>
        </div>
        <div className="ts-teks ts-jadwal">
          <h2>{tanggalRapat(tanggal) || 'Tanggal segera diumumkan'}</h2>
          {acara ? (
            <>
              <div className={`ts-jam${acara.sesi.length > 2 ? ' ts-tiga' : ''}`}>
                {acara.sesi.slice(0, MAKS_SESI).map((s) => {
                  const [jam, zona] = pisahJam(s.jam);
                  return <div key={s.id}>{s.nama}<b>{jam}</b>{s.tanggal === tanggal ? zona : `${zona}, ${s.tanggal.replace(/^.*?, /, '')}`}</div>;
                })}
              </div>
              {sisa > 0 ? <p>dan {sisa} acara lain</p> : null}
              {lokasi.size === 1 ? <p>{[...lokasi][0]}</p> : null}
              <div className="ts-aksi">
                {acara.mapsUrl ? <a className="ts-tombol" href={acara.mapsUrl} target="_blank" rel="noopener noreferrer">Buka peta</a> : null}
                <a className="ts-tombol ts-tipis" href="#ts-acara">Rincian acara</a>
              </div>
            </>
          ) : null}
        </div>
        <div className="ts-teks ts-doa">
          <h2>{bisaTulis ? 'Titipkan doa pada lilin' : 'Lilin doa'}</h2>
          <p>
            {bisaTulis
              ? 'Seret lilin ini ke air, lalu tulis doamu.'
              : 'Doa bisa dikirim lewat tautan undangan pribadi dari mempelai.'}
            {semua.length > 0 ? ' Ketuk lilin untuk membacanya.' : null}
          </p>
          {bisaTulis ? <LilinSeret onLepas={(x, y) => { if (panggung.current?.lepasLilin(x, y)) buka('tulis'); }} /> : null}
          <div className="ts-aksi">
            {bisaTulis ? <button className="ts-tombol" type="button" onClick={() => buka('tulis')}>Nyalakan lilin</button> : null}
            {semua.length > 0 ? <button className="ts-tombol ts-tipis" type="button" onClick={() => buka('semua')}>Baca {semua.length} doa</button> : null}
          </div>
        </div>
        <div className="ts-pesan" role="status" />
        <p className="ts-isyarat" aria-hidden="true">Geser ke atas</p>
      </div>

      <Dialog terbuka={dialog === 'tulis'} onTutup={() => setDialog(null)} kelas="ts-dialog" labelledBy="ts-j-tulis">
        <form className="ts-dialog-isi" onSubmit={saatKirim} noValidate>
          <h2 id="ts-j-tulis">Tulis doamu</h2>
          <label className="ts-isian">Doa dari {ucapan?.namaTamu || 'Anda'}
            <textarea rows={4} maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} />
          </label>
          {ucapan?.pratinjau ? <p>Ini contoh undangan. Doa tidak dikirim.</p> : null}
          <p className="ts-galat" role="alert">{galat}</p>
          <div className="ts-aksi">
            <button className="ts-tombol ts-gelap" type="submit" disabled={kirim}>{kirim ? 'Mengirim…' : 'Apungkan lilin'}</button>
            <button className="ts-tombol ts-garis" type="button" onClick={() => setDialog(null)}>Batal</button>
          </div>
        </form>
      </Dialog>
      <Dialog terbuka={dialog === 'semua'} onTutup={() => setDialog(null)} kelas="ts-dialog" labelledBy="ts-j-semua">
        <div className="ts-dialog-isi">
          <div className="ts-dialog-kepala">
            <h2 id="ts-j-semua">Doa di kolam</h2>
            <button className="ts-tombol ts-gelap" type="button" onClick={() => setDialog(null)}>Tutup</button>
          </div>
          <ul>{semua.map((u) => <li key={u.id}><b>{u.nama}</b><p>{u.pesan}</p><small>{u.waktu}</small></li>)}</ul>
        </div>
      </Dialog>
    </section>
  );
}
