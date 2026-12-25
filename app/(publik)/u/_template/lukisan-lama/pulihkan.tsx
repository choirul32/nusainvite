'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { antre } from '../laris/antre';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { BINGKAI, KAPAS, KARYA, SEMBUR } from './aset';
import { denting, gosok, kayu, tetes } from './bunyi';
import { jalurSapu, kanvas, Pemulih } from './kusam';

const R = 21;
const muat = (src: string) => { const im = new Image(); im.src = src; return im.decode().then(() => im); };

/** Permainan: tamu memulihkan satu lukisan kecil dengan kapas, lalu boleh menyimpannya. */
export default function Pulihkan({ nama }: { nama: string }) {
  const kotak = useRef<HTMLDivElement>(null);
  const bidang = useRef<HTMLDivElement>(null);
  const kotor = useRef<HTMLCanvasElement>(null);
  const kapas = useRef<HTMLSpanElement>(null);
  const q = useRef({ p: null as Pemulih | null, jari: null as { x: number; y: number } | null, bunyi: 0, noda: 0, bingkai: 0 });
  const [ke, setKe] = useState(0);
  const [luas, setLuas] = useState(0);
  const [jadi, setJadi] = useState(false);
  const [kata, setKata] = useState('Usap lukisannya. Ada sesuatu di balik pernis tua ini.');
  const [hasil, setHasil] = useState<string | null>(null);
  const karya = KARYA[ke];

  useEffect(() => {
    const [el, k, m] = [bidang.current, kotor.current, q.current];
    if (!el || !k) return;
    let hidup = true;
    const buat = () => { antre(async () => {
      const im = await muat(karya.g.src).catch(() => null);
      const [w, h] = [el.clientWidth, el.clientHeight];
      if (!hidup || !im || !w || (m.p && Math.abs(m.p.w - w) < 2)) return;
      m.p = new Pemulih(k, im, w, h, ke + 11); setLuas(0); el.setAttribute('data-siap', '');
    }); };
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); buat(); } }, { rootMargin: '60% 0px' });
    const ro = new ResizeObserver(() => { if (m.p) buat(); });
    io.observe(el); ro.observe(el);
    return () => { hidup = false; io.disconnect(); ro.disconnect(); cancelAnimationFrame(m.bingkai); m.bingkai = 0; m.p = null; };
  }, [ke, karya]);
  useEffect(() => () => { if (hasil) URL.revokeObjectURL(hasil); }, [hasil]);

  const usai = () => {
    const m = q.current;
    if (!m.p) return;
    m.p.bersih(); m.jari = null; setLuas(1); setJadi(true); setKata('Warnanya kembali. Terima kasih, tangan Anda teliti.');
    denting(3); getar([10, 40, 20]); sembur(kotak.current, SEMBUR, { x: 50, y: 45, n: 22, jauh: 200 });
  };
  const letak = (e: PointerEvent<HTMLDivElement>) => { const r = e.currentTarget.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const pindah = (x: number, y: number) => { if (kapas.current) kapas.current.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.p || m.bingkai || jadi) return;
    const p = letak(e); m.jari = p; e.currentTarget.setPointerCapture(e.pointerId); e.currentTarget.setAttribute('data-usap', '');
    m.p.usap(p.x, p.y, R); pindah(p.x, p.y); gosok();
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari || !m.p) return;
    const p = letak(e); const j = Math.hypot(p.x - m.jari.x, p.y - m.jari.y);
    m.p.garis(m.jari.x, m.jari.y, p.x, p.y, R); m.jari = p; pindah(p.x, p.y);
    m.bunyi += j; m.noda = Math.min(1, m.noda + j / 900);
    kapas.current?.style.setProperty('--kotor', m.noda.toFixed(2));
    if (m.bunyi > 40) { m.bunyi = 0; gosok(Math.floor(p.x / 50)); getar(4); setLuas(m.p.luas); }
    if (m.p.luas > 0.93) usai();
  };
  const lepas = (e: PointerEvent<HTMLDivElement>) => {
    const m = q.current;
    if (!m.jari) return;
    m.jari = null; e.currentTarget.removeAttribute('data-usap');
    if (m.p) setLuas(m.p.luas);
    if (m.noda > 0.7) { m.noda = 0; kapas.current?.style.setProperty('--kotor', '0'); tetes(); setKata('Kapasnya sudah kotor, ini yang baru. Lanjutkan.'); }
  };
  const sendiri = () => {
    const m = q.current;
    if (!m.p || m.bingkai || jadi) return;
    if (kurangiGerak()) { usai(); return; }
    const p = m.p; const t0 = performance.now(); let lalu = jalurSapu(0, p.w, p.h, 6); let bunyi = 0;
    bidang.current?.setAttribute('data-usap', '');
    const satu = (t: number) => {
      const f = Math.min(1, Math.max(0, (t - t0) / 2400)); const [x, y] = jalurSapu(f, p.w, p.h, 6);
      p.garis(lalu[0], lalu[1], x, y, p.w * 0.12, 0.85); lalu = [x, y]; pindah(x, y);
      if (f * 11 > bunyi) { bunyi++; gosok(bunyi); setLuas(p.luas); }
      if (f < 1) { m.bingkai = requestAnimationFrame(satu); return; }
      m.bingkai = 0; bidang.current?.removeAttribute('data-usap'); usai();
    };
    m.bingkai = requestAnimationFrame(satu);
  };
  const ganti = () => { q.current.p = null; setJadi(false); setHasil(null); setLuas(0); setKe((x) => (x + 1) % KARYA.length); setKata('Lukisan berikutnya. Usap dengan kapas.'); kayu(); };
  const simpan = async () => {
    const [im, b] = await Promise.all([muat(karya.g.src), muat(BINGKAI.src)]).catch(() => [null, null]);
    if (!im || !b) { setKata('Gambarnya belum bisa disiapkan. Coba lagi sebentar.'); return; }
    const k = kanvas(840, 1180); const c = k.getContext('2d');
    if (!c) return;
    c.fillStyle = '#3b1420'; c.fillRect(0, 0, 840, 1180);
    c.drawImage(im, 40 + 760 * 0.186, 40 + 950 * 0.136, 760 * 0.628, 950 * 0.719); c.drawImage(b, 40, 40, 760, 950);
    c.fillStyle = '#f8f0df'; c.fillRect(120, 1030, 600, 108); c.strokeStyle = '#9c7a43'; c.lineWidth = 2; c.strokeRect(130, 1040, 580, 88);
    c.fillStyle = '#2b1a10'; c.textAlign = 'center'; c.font = "400 22px 'LL Caslon', Georgia, serif"; c.fillText('Dipulihkan oleh', 420, 1072);
    c.fillStyle = '#6d1a2b'; c.font = `600 ${Math.min(40, 540 / nama.length / 0.5)}px 'LL Ibarra', Georgia, serif`; c.fillText(nama, 420, 1112);
    k.toBlob((x) => { if (x) setHasil(URL.createObjectURL(x)); }, 'image/png');
    denting(4); setKata('Gambarnya siap di bawah.');
  };

  return (
    <div className="ll-pulih tm-tanpa-ketuk">
      <div ref={kotak} className="ll-bingkai ll-kuda">
        <div ref={bidang} className="ll-dalam" role="img" aria-label={`Lukisan ${karya.nama.toLowerCase()}, ${jadi ? 'sudah bersih' : 'masih tertutup pernis tua'}`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
          <img src={karya.g.src} alt="" width={karya.g.w} height={karya.g.h} loading="lazy" draggable={false} /><canvas ref={kotor} />
          <span ref={kapas} className="ll-kapas ll-kapas-kecil" aria-hidden="true"><img src={KAPAS.src} alt="" width={KAPAS.w} height={KAPAS.h} loading="lazy" draggable={false} /><i /></span>
        </div>
        <img className="ll-kayu" src={BINGKAI.src} alt="" width={BINGKAI.w} height={BINGKAI.h} loading="lazy" draggable={false} />
      </div>
      <div className="ll-label ll-catatan"><div className="ll-isi">
        <p role="status">{kata}</p>
        <p className="ll-ukur"><span aria-hidden="true"><i style={{ transform: `scaleX(${luas})` }} /></span>{Math.round(luas * 100)}% bersih</p>
        <div className="ad-baris">
          {jadi ? <button key="simpan" className="ad-tombol ad-utama" type="button" onClick={() => { void simpan(); }}>Simpan gambarnya</button> : <button key="sendiri" className="ad-tombol ad-utama" type="button" onClick={sendiri}>Bersihkan semua</button>}
          <button className="ad-tombol" type="button" onClick={ganti}>Lukisan lain</button>
        </div>
        {hasil ? <figure key={hasil} className="ll-hasil"><img src={hasil} alt={`${karya.nama}, dipulihkan oleh ${nama}`} /><figcaption><a className="ad-tombol ad-utama" href={hasil} download="lukisan-saya.png">Unduh gambarnya</a></figcaption></figure> : null}
      </div></div>
    </div>
  );
}
