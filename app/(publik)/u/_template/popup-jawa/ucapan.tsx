'use client';

import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import type { DataUcapan } from './tipe';
import Dialog from './dialog';
import { gaya } from './umum';
import { kirimUcapan } from './kirim';
import { dentum, desis, siapkanBunyi, suaraKertas } from './bunyi';
import { kurangiGerak, skalaWaktu } from './gerak';

/* Ucapan tamu sebagai kamboja di diorama mini: ketuk bunganya untuk membaca. Kiriman tamu lewat
   /api/ucapan, lalu bunga baru jatuh ke taman. Tanpa tamu (undangan umum) formulir diganti
   penjelasan; saat pratinjau formulir tampil tetapi tidak dikirim. Isi dirender sebagai teks. */

type Memo = { id: string; nama: string; pesan: string; waktu: string };

const BATAS_BUNGA = 30;

/* Posisi dari hash id supaya bunga tidak berpindah saat daftar bertambah. */
function posisi(id: string): { x: number; y: number; r: number } {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973;
  return { x: 9 + ((h * 37.7 + 11) % 82), y: 48 + ((h * 23.3 + 5) % 44), r: ((h * 53) % 70) - 35 };
}

export default function Ucapan({ d }: { d: DataUcapan }) {
  const taman = useRef<HTMLDivElement>(null);
  const [baru, setBaru] = useState<Memo[]>([]);
  const [pesan, setPesan] = useState('');
  const [kirim, setKirim] = useState(false);
  const [status, setStatus] = useState<{ teks: string; galat: boolean }>({ teks: '', galat: false });
  const [baca, setBaca] = useState<Memo | null>(null);
  const bolehForm = Boolean(d.tokenUcapan) || d.pratinjau;

  /* Kiriman lokal yang sudah ada di daftar server disembunyikan agar tidak ganda. */
  const lokal = baru.filter((b) => !d.daftar.some((x) => x.pesan.trim() === b.pesan && x.nama === b.nama));
  const semua = [...lokal, ...d.daftar];
  const idTerbaru = lokal[0]?.id ?? '';

  useLayoutEffect(() => {
    if (!idTerbaru || kurangiGerak()) return;
    const b = taman.current?.querySelector<HTMLElement>(`[data-id="${idTerbaru}"]`);
    if (!b || !b.animate) return;
    const tinggi = b.offsetTop + 60;
    const kanan = parseFloat(b.style.getPropertyValue('--x')) > 50;
    b.animate([
      { transform: `translate(${kanan ? -40 : 40}px,-${tinggi}px) rotate(-260deg)`, opacity: 0 },
      { opacity: 1, offset: 0.15 },
      { transform: `translate(${kanan ? 18 : -18}px,-${tinggi * 0.4}px) rotate(-90deg)`, offset: 0.6 },
      { transform: 'none' },
    ], { duration: 1800, easing: 'cubic-bezier(.35,.4,.45,1)' });
  }, [idTerbaru]);

  const saatKirim = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const teks = pesan.trim();
    if (kirim) return;
    if (teks.length < 3) { setStatus({ teks: 'Tulis ucapan minimal 3 huruf.', galat: true }); return; }
    setKirim(true);
    siapkanBunyi();
    const hasil = d.pratinjau ? { ok: true, teks: '' } : await kirimUcapan(d.tokenUcapan ?? '', d.slug ?? '', teks);
    setKirim(false);
    if (!hasil.ok) { setStatus({ teks: hasil.teks, galat: true }); return; }
    setBaru((b) => [{ id: `lokal-${Date.now()}`, nama: d.namaTamu || 'Tamu', pesan: teks, waktu: 'Baru saja' }, ...b]);
    desis(0.6, 1500, 0.1, 'lowpass');
    setTimeout(() => dentum(320, 0.25, 0.12), 1700 * skalaWaktu());
    setStatus({ teks: d.pratinjau ? 'Pratinjau: ucapan tidak dikirim.' : 'Kamboja doamu sudah ditaburkan. Matur nuwun.', galat: false });
    setPesan('');
    taman.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  };

  return (
    <>
      <p className="pj-teks-tengah">Setiap ucapan menjadi sekuntum kamboja di halaman kami. Ketuk bunganya untuk membaca.</p>
      <div className="pj-taman pj-pop" style={gaya({ '--d': 0 })} ref={taman}>
        {/* eslint-disable @next/next/no-img-element */}
        <img className="pj-t-langit" src="/popup-jawa/l1-langit.webp" alt="" loading="lazy" />
        <img className="pj-t-pendopo" src="/popup-jawa/l3-pendopo.webp" alt="" loading="lazy" />
        <img className="pj-t-sawah" src="/popup-jawa/l2-sawah.webp" alt="" loading="lazy" />
        {semua.slice(0, BATAS_BUNGA).map((u) => {
          const p = posisi(u.id);
          return (
            <button
              key={u.id} type="button" className="pj-kamboja" data-id={u.id} aria-label={`Baca ucapan dari ${u.nama}`}
              style={gaya({ '--x': `${p.x}%`, '--y': `${p.y}%`, '--r': `${p.r}deg` })}
              onClick={() => { setBaca(u); suaraKertas(); }}
            >
              <img src="/popup-jawa/kamboja.webp" alt="" width={34} height={34} />
            </button>
          );
        })}
        {/* eslint-enable @next/next/no-img-element */}
        <span className="pj-jumlah-doa" aria-live="polite">{semua.length} kamboja doa</span>
      </div>
      {bolehForm ? (
        <form className="pj-form" onSubmit={saatKirim} noValidate>
          <label>Nama
            <input value={d.namaTamu ?? ''} readOnly maxLength={80} autoComplete="name" placeholder="Nama Anda" />
          </label>
          <label>Ucapan &amp; doa
            <textarea name="pesan" maxLength={400} value={pesan} onChange={(e) => setPesan(e.target.value)} required />
          </label>
          <button className="pj-tombol pj-isi" type="submit" disabled={kirim}>{kirim ? 'Menaburkan…' : 'Taburkan kamboja'}</button>
          <p className={`pj-status${status.galat ? ' pj-galat' : ''}`} role="status">{status.teks}</p>
        </form>
      ) : (
        <p className="pj-kunci">Ini undangan umum. Ucapan bisa dikirim lewat tautan pribadi dari mempelai.</p>
      )}
      <Dialog terbuka={baca !== null} onTutup={() => setBaca(null)} labelledBy="pj-doa-nama">
        {baca ? (
          <div className="pj-kartu-doa">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/popup-jawa/kamboja.webp" alt="" width={44} height={44} />
            <h3 id="pj-doa-nama">{baca.nama}</h3>
            <p>{baca.pesan}</p>
            <small>{baca.waktu}</small>
            <div className="pj-tombol-baris"><button className="pj-tombol" type="button" onClick={() => setBaca(null)}>Tutup</button></div>
          </div>
        ) : null}
      </Dialog>
    </>
  );
}
