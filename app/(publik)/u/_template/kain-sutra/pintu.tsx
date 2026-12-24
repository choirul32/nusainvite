'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { usePembuka } from '../adat/akar';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataSampul } from '../popup-jawa/tipe';
import { desir, jatuh, suara } from './bunyi';
import { RENDA, SULAM_SUDUT } from './aset';
import { Selubung } from './selubung';

const PESAN = 'Kami menyimpan kabar bahagia di balik kain ini.';
/** Pecah teks menjadi baris selebar `muat`. */
function lipat(c: CanvasRenderingContext2D, teks: string, muat: number): string[] {
  const baris: string[] = [];
  for (const k of teks.split(' ')) { const b = baris[baris.length - 1]; if (b !== undefined && c.measureText(`${b} ${k}`).width <= muat) baris[baris.length - 1] = `${b} ${k}`; else baris.push(k); }
  return baris;
}

/* Pembuka: kain sutra menutup seluruh layar, nama tamu tercetak di kainnya. Tamu mencubit dan menarik;
   setelah tarikannya cukup, gantungannya lepas dan kain jatuh. Tanpa WebGL, gambar kain yang ditarik turun. */
export default function Pintu({ d }: { d: DataSampul }) {
  const { fase, mulai } = usePembuka();
  const kotak = useRef<HTMLDivElement>(null);
  const tempat = useRef<HTMLDivElement>(null);
  const kain = useRef<Selubung | null>(null);
  const k = useRef({ awal: null as { x: number; y: number } | null, akhir: 0, usai: false, lagu: false, jam: undefined as ReturnType<typeof setTimeout> | undefined });
  const [hidup, setHidup] = useState(false);

  useEffect(() => {
    const wadah = tempat.current; const q = k.current;
    if (!wadah || kurangiGerak()) return;
    const el = document.createElement('canvas'); wadah.append(el);
    let s: Selubung;
    const hias = [SULAM_SUDUT, RENDA].map((src) => { const g = new Image(); g.src = src; return g; });
    const tulis = (c: CanvasRenderingContext2D, W: number, H: number) => {
      const muat = Math.min(W - 72, 560);
      /* Sulaman di kedua sudut bawah dan pita renda di atasnya, ikut terlipat bersama kain. */
      const [sudut, tepi] = hias; const L = Math.min(W * 0.62, H * 0.46, 460);
      if (sudut.complete && sudut.naturalWidth) for (const m of [1, -1]) { c.save(); c.translate(m > 0 ? 3 : W - 3, H - 3); c.scale(m, -1); c.drawImage(sudut, 0, 0, L, L); c.restore(); c.save(); c.translate(m > 0 ? 3 : W - 3, 3); c.scale(m * 0.62, 0.62); c.globalAlpha = 0.9; c.drawImage(sudut, 0, 0, L, L); c.restore(); }
      if (tepi.complete && tepi.naturalWidth) { const l = 64; for (let x = W / 2 - Math.ceil(W / 2 / l) * l; x < W; x += l) c.drawImage(tepi, x, H * 0.53, l, l * 0.617); }
      c.textAlign = 'center'; c.fillStyle = '#4a3828';
      let u = Math.min(86, W * 0.2); let baris: string[];
      do { c.font = `230 ${u}px 'KS Imbue Tipis', Georgia, serif`; baris = lipat(c, d.tamu, muat); u -= 3; } while ((baris.length > 3 || baris.some((b) => c.measureText(b).width > muat)) && u > 26);
      u += 3;
      const y = H * 0.3 - ((baris.length - 1) * u) / 2;
      baris.forEach((b, i) => c.fillText(b, W / 2, y + i * u * 1.02));
      c.font = "400 20px 'KS Ysabeau', sans-serif";
      c.fillText('Kepada Yth.', W / 2, y - u * 0.92);
      lipat(c, PESAN, Math.min(270, muat)).forEach((b, i) => c.fillText(b, W / 2, y + (baris.length - 1) * u * 1.02 + 54 + i * 27));
    };
    try { s = new Selubung(el, tulis); } catch { el.remove(); return; }
    kain.current = s;
    el.addEventListener('webglcontextlost', () => { if (kain.current === s) { setHidup(false); kain.current = null; } });
    s.mulai();
    const jam = setTimeout(() => setHidup(true), 60);
    const ro = new ResizeObserver(() => s.ukur()); ro.observe(el);
    void Promise.all([document.fonts?.load("230 60px 'KS Imbue Tipis'", d.tamu), document.fonts?.load("400 20px 'KS Ysabeau'"), ...hias.map((g) => g.decode().catch(() => null))]).then(() => { if (kain.current === s) s.cetak(); }).catch(() => null);
    return () => { clearTimeout(jam); clearTimeout(q.jam); ro.disconnect(); s.tutup(); el.remove(); kain.current = null; };
  }, [d.tamu]);

  const lepaskan = useCallback((x: number) => {
    const q = k.current;
    if (q.usai) return;
    q.usai = true;
    kain.current?.jatuhkan(x);
    kotak.current?.classList.add('ks-jatuh');
    jatuh(); getar([10, 40, 16]);
    q.lagu = suara.laguBuka();
    mulai();
  }, [mulai]);

  const letak = (e: PointerEvent) => { const r = kotak.current?.getBoundingClientRect(); return { x: e.clientX - (r?.left ?? 0), y: e.clientY - (r?.top ?? 0) }; };
  const tekan = (e: PointerEvent<HTMLDivElement>) => {
    if (fase !== 'diam' || (e.target as Element).closest('button')) return;
    const p = letak(e);
    k.current.awal = p; kain.current?.pegang(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
    kotak.current?.classList.add('ks-disentuh');
  };
  const geser = (e: PointerEvent) => {
    const q = k.current;
    if (!q.awal) return;
    const p = letak(e); const [a, b] = [p.x - q.awal.x, p.y - q.awal.y]; const jauh = Math.hypot(a, b);
    kain.current?.bawa(p.x, p.y);
    if (!kain.current) kotak.current?.style.setProperty('--tarik', `${Math.max(0, b)}px`);
    const kini = performance.now();
    if (kini - q.akhir > 240 && jauh > 18) { q.akhir = kini; desir(Math.min(1, jauh / 260)); }
    const T = kotak.current?.clientHeight ?? 800;
    if (jauh > Math.min(230, T * 0.27)) lepaskan(p.x);
  };
  const lepas = () => {
    const q = k.current;
    q.awal = null; kain.current?.lepasJari();
    if (!q.usai) kotak.current?.style.setProperty('--tarik', '0px');
    /* Peramban baru mengizinkan suara setelah jari diangkat. */
    else if (!q.lagu) q.jam = setTimeout(() => { q.lagu = suara.laguBuka(); }, 0);
  };
  const sendiri = () => {
    if (kurangiGerak()) { mulai(); return; }
    const s = kain.current; const r = kotak.current;
    if (!s || !r) { lepaskan(0); return; }
    const [W, T] = [r.clientWidth, r.clientHeight];
    s.pegang(W * 0.55, T * 0.5); s.bawa(W * 0.66, T * 0.68); desir(0.6);
    k.current.jam = setTimeout(() => { lepaskan(W * 0.6); k.current.jam = setTimeout(() => s.lepasJari(), 260); }, 420);
  };

  return (
    <div ref={kotak} className={`tm-pintu ks-pintu${hidup ? ' ks-hidup' : ''}`} onPointerDown={tekan} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={lepas}>
      <h1 className="ad-samar">Undangan {d.nama1} dan {d.nama2}</h1>
      <i className="ks-tirai" aria-hidden="true" />
      <div ref={tempat} className="ks-tempat" aria-hidden="true" />
      <div className="tm-sapa ks-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'tm-panjang' : undefined}>{d.tamu}</strong>
        <p>{PESAN}</p>
      </div>
      <div className="ks-ajak">
        <p>Cubit kainnya, lalu tarik ke bawah.</p>
        <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={sendiri}>Singkapkan kainnya</button>
      </div>
    </div>
  );
}
