'use client';

import { useEffect, useRef, useState, type PointerEvent as PointerReact } from 'react';
import { Ikon } from './umum';
import ModalKalender from './modal-kalender';
import { useSurat } from './konteks';
import { desis, getar, siapkanBunyi, suaraCap } from './bunyi';
import { tunda } from './pakai-efek';

/* Kartu pos satu sesi: seret perangko ke kotaknya (atau ketuk), cap pos jatuh, lalu tombol Maps dan
   kalender muncul. Perangko yang sudah ditempel diingat di localStorage (bila tidak diblokir). */

export type DataSesi = {
  id: string;
  label: string;
  nama: string;
  tanggal: string;
  jam: string;
  lokasi: string;
  mulaiIso: string;
  /** Teks pendek di perangko, mis. "AKAD". */
  stempel: string;
  ikon: 'cincin' | 'pendopo';
  warna: string;
  /** Judul acara untuk kalender: "Akad Nikah Nadira & Baskara". */
  judulKalender: string;
  deskripsiKalender: string;
};

const KUNCI = 'surat-cinta:prangko';

function bacaTersimpan(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(KUNCI) || '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch { return []; }
}
function simpanTersimpan(id: string): void {
  try {
    const sekarang = bacaTersimpan();
    if (!sekarang.includes(id)) localStorage.setItem(KUNCI, JSON.stringify([...sekarang, id]));
  } catch { /* penyimpanan diblokir: abaikan */ }
}

function Perangko({ d }: { d: DataSesi }) {
  return (
    <span className="sc-prangko-bayang">
      <span className="sc-prangko" style={{ ['--c' as string]: d.warna }}>
        <span className="sc-prangko-isi">
          <svg viewBox="0 0 32 32" aria-hidden="true"><use href={`#sc-i-${d.ikon}`} /></svg>
          <small>{d.stempel}</small>
        </span>
      </span>
    </span>
  );
}

export default function KartuPos({ d, ganjil, mapsUrl }: { d: DataSesi; ganjil: boolean; mapsUrl: string }) {
  const { toast } = useSurat();
  const kartu = useRef<HTMLElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const prangko = useRef<HTMLButtonElement>(null);
  const aksi = useRef<HTMLDivElement>(null);
  const gerak = useRef({ awal: null as { x: number; y: number } | null, geser: false, dx: 0, dy: 0, selesai: false });
  const timer = useRef<ReturnType<typeof setTimeout>[]>([]);
  const [bercap, setBercap] = useState(false);
  const [modal, setModal] = useState(false);

  /* Pulihkan perangko tersimpan setelah mount (localStorage tak ada saat render server). */
  useEffect(() => {
    const daftar = timer.current;
    const t = setTimeout(() => {
      if (bacaTersimpan().includes(d.id)) { gerak.current.selesai = true; setBercap(true); }
    }, 0);
    return () => { clearTimeout(t); daftar.forEach(clearTimeout); };
  }, [d.id]);

  const pusat = (el: Element) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  const dekat = () => {
    if (!prangko.current || !slot.current) return false;
    const a = pusat(prangko.current), b = pusat(slot.current);
    return Math.hypot(a.x - b.x, a.y - b.y) < 64;
  };

  const pasang = () => {
    const fokus = document.activeElement === prangko.current;
    gerak.current.selesai = true;
    setBercap(true);
    suaraCap(); getar([10, 30, 10]);
    simpanTersimpan(d.id);
    if (fokus) timer.current.push(setTimeout(() => aksi.current?.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true }), 400));
  };

  const terbangKeSlot = () => {
    const g = gerak.current;
    if (g.selesai || !prangko.current || !slot.current) return;
    g.selesai = true;
    const a = pusat(prangko.current), b = pusat(slot.current);
    prangko.current.style.transform = `translate3d(${b.x - a.x + g.dx}px,${b.y - a.y + g.dy}px,0) rotate(4deg)`;
    desis(0.15, 2400, 0.8, 0.12);
    timer.current.push(tunda(560, () => { g.selesai = false; pasang(); }));
  };

  const turun = (e: PointerReact<HTMLButtonElement>) => {
    if (e.button > 0 || !prangko.current) return;
    const g = gerak.current;
    g.awal = { x: e.clientX, y: e.clientY }; g.geser = false; g.dx = 0; g.dy = 0;
    prangko.current.setPointerCapture(e.pointerId);
    prangko.current.classList.add('sc-seret');
    siapkanBunyi();
  };
  const geser = (e: PointerReact<HTMLButtonElement>) => {
    const g = gerak.current;
    if (!g.awal || !prangko.current) return;
    g.dx = e.clientX - g.awal.x; g.dy = e.clientY - g.awal.y;
    if (Math.abs(g.dx) + Math.abs(g.dy) > 6) g.geser = true;
    prangko.current.style.transform = `translate3d(${g.dx}px,${g.dy}px,0) rotate(${(-9 + g.dx * 0.05).toFixed(1)}deg) scale(1.12)`;
    slot.current?.classList.toggle('sc-dekat', dekat());
  };
  const lepas = () => {
    const g = gerak.current;
    if (!g.awal || !prangko.current) return;
    g.awal = null;
    prangko.current.classList.remove('sc-seret');
    slot.current?.classList.remove('sc-dekat');
    if (!g.geser || dekat()) terbangKeSlot();
    else { prangko.current.style.transform = ''; g.dx = 0; g.dy = 0; }
  };
  const batal = () => {
    const g = gerak.current;
    g.awal = null; g.dx = 0; g.dy = 0;
    prangko.current?.classList.remove('sc-seret');
    if (prangko.current) prangko.current.style.transform = '';
  };

  return (
    <article ref={kartu} className={`sc-kartupos ${ganjil ? 'sc-ganjil' : 'sc-genap'} sc-muncul${bercap ? ' sc-bercap' : ''}`}>
      <div className="sc-kartupos-atas">
        <div><small>{d.label}</small><h3>{d.nama}</h3></div>
        <div className="sc-slot-prangko" ref={slot}>
          {bercap ? (
            <span className="sc-prangko-lepas" aria-hidden="true"><Perangko d={d} /></span>
          ) : (
            <span aria-hidden="true">Tempel<br />perangko</span>
          )}
        </div>
      </div>
      <svg className="sc-cap-pos" viewBox="0 0 100 100" aria-hidden="true"><use href="#sc-cap" /></svg>
      <div className="sc-baris-alamat">
        <div><Ikon id="kalender" /><p><b>{d.tanggal}</b><span className="sc-jam">{d.jam}</span></p></div>
        {d.lokasi ? <div><Ikon id="pin" /><p><b>{d.lokasi}</b></p></div> : null}
      </div>
      <div className="sc-lipat-aksi" aria-hidden={!bercap}>
        <div>
          <div className="sc-aksi" ref={aksi}>
            {mapsUrl ? (
              <a className="sc-btn sc-btn-utama sc-btn-lebar" href={mapsUrl} target="_blank" rel="noopener noreferrer" tabIndex={bercap ? undefined : -1}>
                <Ikon id="peta" />Petunjuk Arah
              </a>
            ) : null}
            <button className={`sc-btn ${mapsUrl ? 'sc-btn-garis' : 'sc-btn-utama sc-btn-lebar'}`} type="button" tabIndex={bercap ? undefined : -1} onClick={() => setModal(true)}>
              <Ikon id="kalender" />Simpan
            </button>
          </div>
        </div>
      </div>
      {bercap ? null : (
        <>
          <p className="sc-petunjuk-kecil">Seret perangko ke kotaknya, atau ketuk</p>
          <button
            ref={prangko} className="sc-prangko-lepas" type="button"
            aria-label={`Tempel perangko ${d.nama} untuk membuka petunjuk arah`}
            onPointerDown={turun} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={batal}
            onClick={(e) => { if (e.detail === 0) terbangKeSlot(); }}
          >
            <Perangko d={d} />
          </button>
        </>
      )}
      {modal ? (
        <ModalKalender
          judul={d.judulKalender} ket={`${d.tanggal}${d.lokasi ? ` · ${d.lokasi}` : ''}`} mulaiIso={d.mulaiIso}
          lokasi={d.lokasi} deskripsi={d.deskripsiKalender}
          onTutup={() => setModal(false)} onSelesai={toast}
        />
      ) : null}
    </article>
  );
}
