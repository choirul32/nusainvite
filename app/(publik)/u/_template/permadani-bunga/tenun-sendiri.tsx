'use client';
/* eslint-disable @next/next/no-img-element */

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { BENANG, SEMBUR } from './aset';
import { denting, hentak, luncur, petik } from './bunyi';
import { bolakBalik } from './laju';
import { BANYAK_CONTOH, contoh, DASAR, HASIL, isiSel, kosong, kotak, N, PALET, tenunHasil } from './pola';

const S = 48;

/** Permainan: tamu mengisi pola di kisi kecil, lalu polanya ditenun berulang menjadi kain yang bisa disimpan. */
export default function TenunSendiri({ nama }: { nama: string }) {
  const [kisi, hasil, wadah, alat] = [useRef<HTMLCanvasElement>(null), useRef<HTMLCanvasElement>(null), useRef<HTMLDivElement>(null), useRef<HTMLElement>(null)];
  const g = useRef<Uint8Array | null>(null);
  const jari = useRef<{ v: number; r: number; k: number } | null>(null);
  const bingkai = useRef(0);
  const [benang, setBenang] = useState(0);
  const [dasar, setDasar] = useState(0);
  const [ke, setKe] = useState(0);
  const [tahap, setTahap] = useState<'pola' | 'tenun' | 'jadi'>('pola');
  const [pesan, setPesan] = useState('Ini contohnya. Pilih benang, lalu usap kotaknya. Kiri dan kanan selalu bercermin.');
  const d = DASAR[dasar];

  const gambar = useCallback(() => {
    const c = kisi.current?.getContext('2d');
    if (!c) return;
    const isi = (g.current ??= contoh(0));
    c.fillStyle = '#2a1812'; c.fillRect(0, 0, N * S, N * S);
    for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) { const v = isi[r * N + k]; kotak(c, k * S + 1, r * S + 1, S - 2, PALET[v ? v - 1 : d].w, r * N + k); }
  }, [kisi, d]);
  useEffect(gambar, [gambar]);
  useEffect(() => () => cancelAnimationFrame(bingkai.current), []);

  const letak = (e: PointerEvent<HTMLCanvasElement>): [number, number] => { const b = e.currentTarget.getBoundingClientRect(); return [Math.floor(((e.clientY - b.top) / b.height) * N), Math.floor(((e.clientX - b.left) / b.width) * N)]; };
  const isiGaris = (r1: number, k1: number) => {
    const j = jari.current;
    if (!j || !g.current) return;
    const n = Math.max(1, Math.abs(r1 - j.r), Math.abs(k1 - j.k));
    let ubah = false;
    for (let i = 0; i <= n; i++) ubah = isiSel(g.current, Math.round(j.r + ((r1 - j.r) * i) / n), Math.round(j.k + ((k1 - j.k) * i) / n), j.v) || ubah;
    j.r = r1; j.k = k1;
    if (ubah) { gambar(); luncur(r1); if (tahap !== 'pola') { setTahap('pola'); setPesan('Polanya berubah. Tenun lagi kalau sudah siap.'); } }
  };
  const tekan = (e: PointerEvent<HTMLCanvasElement>) => {
    if (tahap === 'tenun' || !g.current) return;
    const [r, k] = letak(e);
    /* Mengetuk kotak yang warnanya sudah sama = mencabut benangnya. */
    jari.current = { v: g.current[r * N + k] === benang + 1 ? 0 : benang + 1, r, k };
    e.currentTarget.setPointerCapture(e.pointerId);
    isiGaris(r, k);
  };

  const tenun = () => {
    const [el, w, t] = [hasil.current, wadah.current, alat.current];
    const c = el?.getContext('2d');
    if (!el || !c || !w || !t || !g.current) return;
    const [isi, warna] = [g.current.slice(), d];
    const { K, R } = HASIL;
    c.fillStyle = '#4a2f22'; c.fillRect(0, 0, el.width, el.height);
    c.fillStyle = '#e8d6ae'; for (let x = 0; x < K; x++) c.fillRect(x * 6, 0, 4, el.height);
    setTahap('tenun'); setPesan('Sedang ditenun, baris demi baris.');
    const usai = () => { t.removeAttribute('data-jalan'); setTahap('jadi'); setPesan(`Kain ini pola ${nama}. Boleh disimpan.`); denting(1); getar([10, 40, 16]); sembur(w, SEMBUR, { x: 50, y: 40, n: 18, jauh: 150 }); };
    if (kurangiGerak()) { for (let b = 0; b < R; b++) tenunHasil(c, isi, warna, b, 6, 3); usai(); return; }
    requestAnimationFrame(() => w.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    let [b, awal, lintas] = [0, 0, -1];
    t.setAttribute('data-jalan', '');
    const satu = (kini: number) => {
      if (!awal) awal = kini + 380;
      const q = Math.max(0, Math.min(1, (kini - awal) / 3400));
      const tuju = Math.ceil(R * q * q * (1.6 - 0.6 * q));
      while (b < tuju) tenunHasil(c, isi, warna, b++, 6, 3);
      const fase = Math.max(0, kini - awal) / 240;
      t.style.transform = `translate3d(${bolakBalik(fase) * (w.clientWidth + 30) - 110}px,${w.clientHeight * (1 - b / R) - 22}px,0)`;
      if (Math.floor(fase) !== lintas) { lintas = Math.floor(fase); if (lintas % 2) hentak(lintas); else luncur(lintas); }
      if (q < 1) bingkai.current = requestAnimationFrame(satu); else { while (b < R) tenunHasil(c, isi, warna, b++, 6, 3); usai(); }
    };
    bingkai.current = requestAnimationFrame(satu);
  };

  const simpan = () => {
    const el = hasil.current;
    if (!el) return;
    const o = document.createElement('canvas');
    o.width = el.width + 120; o.height = el.height + 210;
    const c = o.getContext('2d');
    if (!c) return;
    c.fillStyle = '#f3e7cb'; c.fillRect(0, 0, o.width, o.height);
    c.drawImage(el, 60, 60);
    c.strokeStyle = '#d9c293'; c.lineWidth = 3; for (let x = 64; x < 60 + el.width; x += 7) { c.beginPath(); c.moveTo(x, 60 + el.height); c.lineTo(x + ((x * 7) % 5) - 2, 92 + el.height); c.stroke(); }
    c.fillStyle = '#7d1f24'; c.textAlign = 'center'; c.font = "44px 'PB Fondamento', Georgia, serif"; c.fillText(`Tenunan ${nama}`, o.width / 2, o.height - 52, o.width - 80);
    const a = document.createElement('a');
    a.href = o.toDataURL('image/png'); a.download = 'tenunan-saya.png'; a.click(); denting(3);
  };

  const ganti = (i: number) => { g.current = i < 0 ? kosong() : contoh(i); gambar(); petik(Math.max(0, i)); if (tahap !== 'tenun') setTahap('pola'); };
  const sibuk = tahap === 'tenun';
  return (
    <div className="pb-main">
      <div className="pb-kisi pb-b-merah tm-tanpa-ketuk"><canvas ref={kisi} width={N * S} height={N * S} role="img" aria-label="Kisi pola tenun, bisa diusap dengan jari" onPointerDown={tekan} onPointerMove={(e) => { if (jari.current) isiGaris(...letak(e)); }} onPointerUp={() => { jari.current = null; }} onPointerCancel={() => { jari.current = null; }} /></div>
      <div className="pb-panel"><div className="pb-wol pb-b-lumut">
        <ul className="pb-benang">{BENANG.map((x, i) => <li key={i}><button type="button" aria-label={`Benang ${PALET[i].nama.toLowerCase()}`} aria-pressed={benang === i} onClick={() => { setBenang(i); petik(i); }}><img src={x.src} alt="" width={x.w} height={x.h} loading="lazy" draggable={false} /></button></li>)}</ul>
        <p className="pb-ket" role="status">{pesan}</p>
        <div className="ad-baris">
          <button className="ad-tombol ad-utama" type="button" disabled={sibuk} onClick={tenun}>{sibuk ? 'Sedang ditenun' : 'Tenun kainnya'}</button>
          <button className="ad-tombol" type="button" disabled={sibuk} onClick={() => { const i = (ke + 1) % BANYAK_CONTOH; setKe(i); ganti(i); setPesan('Contoh lain. Ubah sesuka Anda.'); }}>Contoh lain</button>
          <button className="ad-tombol" type="button" disabled={sibuk} onClick={() => { setDasar((dasar + 1) % DASAR.length); petik(3); if (tahap === 'jadi') setTahap('pola'); }}>Ganti dasar</button>
          <button className="ad-tombol" type="button" disabled={sibuk} onClick={() => { ganti(-1); setPesan('Kisinya kosong. Pilih benang dan mulailah.'); }}>Kosongkan</button>
        </div>
      </div></div>
      <div className={`pb-hasil${tahap === 'pola' ? ' pb-lama' : ''}`} hidden={tahap === 'pola'}>
        <div ref={wadah}><canvas ref={hasil} width={HASIL.K * 6} height={HASIL.R * 3} role="img" aria-label="Kain hasil tenunan Anda" /><i ref={alat} className="pb-teropong" aria-hidden="true" /></div>
        {tahap === 'jadi' ? <button className="ad-tombol ad-utama" type="button" onClick={simpan}>Simpan gambarnya</button> : null}
      </div>
    </div>
  );
}
