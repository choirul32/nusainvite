'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { BOTOL, SISIR } from './aset';
import { angkat, desir, sapu, tetes } from './bunyi';
import type { Sisir, Tinta } from './marmer';
import { useBak } from './pakai-bak';
import { resep } from './resep';

/* Tamu membuat lembar marmernya sendiri: tuang tinta, tarik dengan jari, sisir, lalu angkat dan simpan. */
const WARNA: [string, string][] = [['Nila', '#1b2448'], ['Merah bata', '#9b3b28'], ['Hijau lumut', '#5f6a37'], ['Emas', 'emas'], ['Toska', '#2f6d6b'], ['Plum', '#5b2a40']];
const AWAL: Tinta[] = [['#f2e6cc', 0.34], ['#c9774f', 0.05], ['#f2e6cc', 0.22], ['#2f5077', 0.09], ['#f2e6cc', 0.12]];
const ALUN = resep('aliran', 'nila', 3).alun;
const LURUS: Sisir = { jenis: 1, jarak: 0.32, tarik: 1.2, tajam: 2.2, goyang: 0.4 };
const PATAH: Sisir = { jenis: 2, jarak: 0.6, tarik: 1.1, goyang: 0.4 };
const MAKS = 21;

export default function Buat({ nama }: { nama: string }) {
  const wadah = useRef<HTMLDivElement>(null);
  const q = useRef({ tinta: AWAL.map((t): Tinta => [...t]), sisir: null as Sisir | null, jari: null as { x: number; y: number } | null, jauh: 0, waktu: 0, angkat: 0, sibuk: false });
  const [kata, setKata] = useState('Pilih tinta, lalu tarik jari Anda di dalam bak.');
  const [sibuk, setSibuk] = useState(false);
  const [hasil, setHasil] = useState<string | null>(null);
  const { m, minta, mainkan, gambar } = useBak(wadah, {
    lukis: () => {
      const s = q.current;
      const b = m.current;
      const [L, T] = [b.w / 100, b.h / 100];
      const [ax, ay] = [0.5, 0.866];
      const ujung = L * ax + T * ay;
      return { tinta: s.tinta, alun: ALUN, sisir: s.sisir ? [s.sisir] : [], basah: 0.5 * (1 - s.angkat), waktu: s.waktu, gulung: s.angkat > 0 ? { arah: [ax, ay], letak: ujung - (ujung + 1.6) * s.angkat, jari: 0.4 } : null };
    },
  });
  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil); }, [hasil]);

  const tuang = (i: number) => {
    const s = q.current;
    if (s.sibuk) return;
    const [apa, w] = WARNA[i];
    /* Tinta baru menyelip di tengah pita krem dan mendorong yang lain, seperti tetes yang mekar di air. */
    const sisip = (s.tinta.length * 7 + i * 3) % s.tinta.length;
    const a: Tinta = [w, 0.002];
    const b: Tinta = ['#f2e6cc', 0.002];
    s.tinta = [...s.tinta.slice(0, sisip), a, b, ...s.tinta.slice(sisip)].slice(-MAKS);
    tetes(i); getar(8);
    mainkan(1100, (p) => { const e = 1 - (1 - p) ** 3; a[1] = 0.002 + (w === 'emas' ? 0.045 : 0.15) * e; b[1] = 0.002 + 0.035 * e; s.waktu += 0.01; });
    setKata(`${apa} dituang. Tarik uratnya, atau turunkan sisir.`);
  };
  const sisirkan = (jenis: Sisir) => {
    const s = q.current;
    const b = m.current;
    if (s.sibuk || !b.bak) return;
    s.sibuk = true; setSibuk(true); sapu();
    mainkan(1300, (p) => {
      const e = p * p * (3 - 2 * p);
      s.sisir = { ...jenis, sampai: e * (b.h / 100 + 0.9) - 0.3 };
      s.waktu += 0.012;
      wadah.current?.style.setProperty('--sapu', String(e));
    }, () => { b.bak?.tanam([jenis]); s.sisir = null; s.sibuk = false; setSibuk(false); wadah.current?.style.setProperty('--sapu', '0'); minta(); });
    setKata(jenis === LURUS ? 'Uratnya menjadi gigi runcing.' : 'Uratnya menjadi zigzag.');
  };
  const angkatLembar = () => {
    const s = q.current;
    const b = m.current;
    const el = b.bak?.el;
    if (s.sibuk || !b.bak || !el) return;
    s.sibuk = true; setSibuk(true);
    /* Hasilnya digambar tanpa kilau air, dibaca sebelum layar berganti. */
    b.bak.gambar({ tinta: s.tinta, alun: ALUN, sisir: [] });
    const salin = document.createElement('canvas');
    salin.width = el.width + 60; salin.height = el.height + 150;
    const c = salin.getContext('2d');
    if (c) {
      c.fillStyle = '#f7f0e1'; c.fillRect(0, 0, salin.width, salin.height);
      c.drawImage(el, 30, 30);
      c.strokeStyle = '#a8762a'; c.lineWidth = 2; c.strokeRect(20, 20, salin.width - 40, salin.height - 40);
      c.fillStyle = '#1b2448'; c.textAlign = 'center'; c.font = `400 ${Math.min(44, (salin.width - 80) / (nama.length + 10) / 0.5)}px 'TP Young', Georgia, serif`;
      c.fillText(`Buatan ${nama}`, salin.width / 2, salin.height - 58);
    }
    salin.toBlob((x) => { if (x) setHasil(URL.createObjectURL(x)); }, 'image/png');
    gambar(); angkat(); getar([10, 60, 14]);
    mainkan(1300, (p) => { s.angkat = p ** 1.4; }, () => {
      b.bak?.polos(); s.tinta = AWAL.map((t): Tinta => [...t]); s.angkat = 0; s.sibuk = false; setSibuk(false); minta();
    });
    setKata('Lembar Anda sudah kering. Simpan, atau buat satu lagi.');
  };

  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const s = q.current;
    if (!s.jari || s.sibuk) return;
    const p = letak(e);
    const j = Math.hypot(p.x - s.jari.x, p.y - s.jari.y);
    m.current.bak?.tarik(s.jari.x, s.jari.y, p.x, p.y, 32);
    s.waktu += j / 300; s.jauh += j; s.jari = p;
    if (s.jauh > 90) { s.jauh = 0; desir(); }
    minta();
  };
  return (
    <div className="tp-buat">
      <div className="tp-kolam">
        <div ref={wadah} className="tp-tarik" role="img" aria-label="Bak tinta: tarik jari untuk menggerakkan uratnya" onPointerDown={(e) => { q.current.jari = letak(e); e.currentTarget.setPointerCapture(e.pointerId); }} onPointerMove={geser} onPointerUp={() => { q.current.jari = null; }} onPointerCancel={() => { q.current.jari = null; }}>
          <img className="tp-sisir" src={SISIR.src} alt="" width={SISIR.w} height={SISIR.h} loading="lazy" draggable={false} />
          <p className="tp-tanpa-kata">Peramban ini belum bisa menggambar tinta. Bagian lain undangan tetap lengkap.</p>
        </div>
      </div>
      <ul className="tp-botol">
        {WARNA.map(([n], i) => <li key={n}><button type="button" disabled={sibuk} aria-label={`Tuang tinta ${n.toLowerCase()}`} onClick={() => tuang(i)}><img src={BOTOL[i].src} alt="" width={BOTOL[i].w} height={BOTOL[i].h} loading="lazy" draggable={false} /></button></li>)}
      </ul>
      <p className="tp-ket" role="status">{kata}</p>
      <div className="ad-baris tp-tengahkan">
        <button className="ad-tombol" type="button" disabled={sibuk} onClick={() => sisirkan(LURUS)}>Sisir lurus</button>
        <button className="ad-tombol" type="button" disabled={sibuk} onClick={() => sisirkan(PATAH)}>Sisir zigzag</button>
        <button className="ad-tombol ad-utama" type="button" disabled={sibuk} onClick={angkatLembar}>Angkat lembarnya</button>
      </div>
      {hasil ? (
        <figure key={hasil} className={`tp-hasil${kurangiGerak() ? '' : ' tp-jatuh'}`}>
          <img src={hasil} alt={`Lembar marmer buatan ${nama}`} />
          <figcaption><a className="ad-tombol" href={hasil} download="lembar-marmer.png">Simpan gambarnya</a></figcaption>
        </figure>
      ) : null}
    </div>
  );
}
