'use client';

import { useEffect, useRef, useState, type PointerEvent as PointerReact } from 'react';
import { Ikon } from './umum';
import { useSurat } from './konteks';
import { suaraCap, suaraPena } from './bunyi';
import { unduhBerkas } from './bagikan';

/* Tanda tangan jari di kanvas, lalu diunduh sebagai PNG "kartu kenangan". Murni lokal: coretan hanya
   disimpan di localStorage perangkat tamu (bila tidak diblokir) dan tidak pernah dikirim ke server. */

export type DataTtd = {
  /** Nama tamu di kartu; cadangan "Tamu Undangan". */
  tamu: string;
  pasangan: string;
  /** "14 · 02 · 2027" atau ''. */
  tanggal: string;
  inisial: string;
  tahun: string;
};

const KUNCI = 'surat-cinta:ttd';
const WARNA = '#4a0f1c';
const FONT = { tangan: '"SC Pinyon", cursive', surat: '"SC Cormorant", Georgia, serif', ketik: '"SC Spline Mono", monospace', ui: '"SC PT Sans", sans-serif' };

function pasPanjang(x: CanvasRenderingContext2D, teks: string, maks: number, ukuran: number, keluarga: string) {
  let u = ukuran;
  x.font = `${u}px ${keluarga}`;
  while (x.measureText(teks).width > maks && u > 20) { u -= 4; x.font = `${u}px ${keluarga}`; }
}

async function buatKartu(d: DataTtd, coretan: HTMLCanvasElement | null): Promise<string> {
  if (document.fonts?.load) {
    await Promise.all(['64px "SC Pinyon"', 'italic 400 30px "SC Cormorant"', '500 20px "SC Spline Mono"', '700 20px "SC PT Sans"'].map((f) => document.fonts.load(f))).catch(() => undefined);
  }
  const c = document.createElement('canvas');
  c.width = 1080; c.height = 1350;
  const x = c.getContext('2d');
  if (!x) return '';
  const spasi = (v: string) => { if ('letterSpacing' in x) x.letterSpacing = v; };
  x.fillStyle = '#2a1014'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#f7efe1'; x.fillRect(60, 60, 960, 1230);
  const gr = x.createRadialGradient(540, 640, 300, 540, 640, 860);
  gr.addColorStop(0, 'rgba(150,105,55,0)'); gr.addColorStop(1, 'rgba(150,105,55,.28)');
  x.fillStyle = gr; x.fillRect(60, 60, 960, 1230);
  x.strokeStyle = '#8a6a32'; x.lineWidth = 2; x.strokeRect(92, 92, 896, 1166); x.lineWidth = 1; x.strokeRect(104, 104, 872, 1142);
  x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  spasi('8px');
  x.fillStyle = '#8a6a32'; x.font = `700 22px ${FONT.ui}`; x.fillText('KARTU KENANGAN', 540, 200);
  spasi('0px');
  x.fillStyle = '#6e1424'; pasPanjang(x, d.pasangan, 820, 124, FONT.tangan); x.fillText(d.pasangan, 540, 360);
  if (d.tanggal) { x.fillStyle = '#6c5446'; x.font = `500 24px ${FONT.ketik}`; x.fillText(d.tanggal, 540, 430); }
  x.save(); x.translate(540 - 190, 462); x.scale(2, 2); x.strokeStyle = '#8a6a32'; x.lineWidth = 0.8;
  x.stroke(new Path2D('M4 11h56c10 0 14-7 22-7 6 0 8 4 8 7s-2 7-8 7c-8 0-12-7-22-7M186 11h-56c-10 0-14-7-22-7-6 0-8 4-8 7s2 7 8 7c8 0 12-7 22-7'));
  x.fillStyle = '#6e1424'; x.fill(new Path2D('M95 6l5 5-5 5-5-5z')); x.restore();
  x.fillStyle = '#6c5446'; x.font = `italic 400 38px ${FONT.surat}`; x.fillText('Dengan doa dan restu dari', 540, 610);
  x.fillStyle = '#3b2420'; pasPanjang(x, d.tamu, 820, 86, FONT.tangan); x.fillText(d.tamu, 540, 710);
  if (coretan && coretan.width) {
    const rasio = Math.min(760 / coretan.width, 300 / coretan.height);
    const w = coretan.width * rasio, h = coretan.height * rasio;
    x.drawImage(coretan, 540 - w / 2, 760 + (300 - h) / 2, w, h);
  }
  x.strokeStyle = 'rgba(59,36,32,.35)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(250, 1070); x.lineTo(830, 1070); x.stroke();
  const lg = x.createRadialGradient(522, 1142, 6, 540, 1160, 70);
  lg.addColorStop(0, '#b8343f'); lg.addColorStop(0.55, '#8e1d2e'); lg.addColorStop(1, '#4e0914');
  x.fillStyle = lg; x.beginPath();
  for (let i = 0; i <= 40; i++) { const s = (i / 40) * Math.PI * 2, r = 62 + Math.sin(i * 1.7) * 3.5; x.lineTo(540 + Math.cos(s) * r, 1160 + Math.sin(s) * r); }
  x.fill();
  x.strokeStyle = 'rgba(90,11,23,.6)'; x.lineWidth = 2.5; x.beginPath(); x.arc(540, 1160, 40, 0, 6.283); x.stroke();
  x.fillStyle = 'rgba(90,11,23,.85)'; x.font = `40px ${FONT.tangan}`; x.fillText(d.inisial, 540, 1172);
  x.fillStyle = '#6c5446'; x.font = `500 16px ${FONT.ketik}`; x.fillText(`SURAT CINTA DIGITAL${d.tahun ? ` · ${d.tahun}` : ''}`, 540, 1262);
  return c.toDataURL('image/png');
}

export default function TandaTangan({ d }: { d: DataTtd }) {
  const { toast } = useSurat();
  const papan = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const status = useRef({ ada: false, akhir: null as { x: number; y: number; t: number; mx: number; my: number } | null, lebar: 2.6, suara: 0 });
  const [kartu, setKartu] = useState<{ url: string; n: number } | null>(null);
  const [sibuk, setSibuk] = useState(false);

  /* Ukur kanvas mengikuti papan; coretan lama digambar ulang dari gambar sementara. */
  useEffect(() => {
    const p = papan.current, k = kanvas.current, g = k?.getContext('2d');
    if (!p || !k || !g) return;
    const gambar = (data: string, w: number, h: number) => {
      const im = new Image();
      im.onload = () => g.drawImage(im, 0, 0, w, h);
      im.src = data;
    };
    const ukur = () => {
      const w = p.clientWidth, h = p.clientHeight;
      if (!w) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const data = status.current.ada ? k.toDataURL() : null;
      k.width = Math.round(w * dpr); k.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = WARNA; g.fillStyle = WARNA;
      if (data) gambar(data, w, h);
    };
    ukur();
    try {
      const tersimpan = localStorage.getItem(KUNCI);
      if (tersimpan) { status.current.ada = true; p.classList.add('sc-terisi'); gambar(JSON.parse(tersimpan), p.clientWidth, p.clientHeight); }
    } catch { /* penyimpanan diblokir: mulai kosong */ }
    window.addEventListener('resize', ukur);
    return () => window.removeEventListener('resize', ukur);
  }, []);

  const posisi = (e: { clientX: number; clientY: number }) => {
    const p = papan.current;
    if (!p) return { x: 0, y: 0 };
    const r = p.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (p.clientWidth / (r.width || 1)), y: (e.clientY - r.top) * (p.clientHeight / (r.height || 1)) };
  };
  const turun = (e: PointerReact<HTMLDivElement>) => {
    const g = kanvas.current?.getContext('2d');
    if (e.button > 0 || !g) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = posisi(e);
    status.current.akhir = { x: p.x, y: p.y, t: e.timeStamp, mx: p.x, my: p.y };
    status.current.lebar = 2.6; status.current.ada = true;
    papan.current?.classList.add('sc-terisi');
    g.beginPath(); g.arc(p.x, p.y, 1.3, 0, 6.283); g.fill();
  };
  const gores = (e: { clientX: number; clientY: number; timeStamp: number }) => {
    const g = kanvas.current?.getContext('2d'), s = status.current, a = s.akhir;
    if (!g || !a) return;
    const p = posisi(e), jarak = Math.hypot(p.x - a.x, p.y - a.y);
    if (jarak < 1) return;
    const v = jarak / Math.max(1, e.timeStamp - a.t);
    const w = s.lebar * 0.6 + Math.max(1.1, Math.min(4, 3.8 - v * 1.6)) * 0.4;
    const mx = (a.x + p.x) / 2, my = (a.y + p.y) / 2;
    g.lineWidth = w; g.beginPath(); g.moveTo(a.mx, a.my); g.quadraticCurveTo(a.x, a.y, mx, my); g.stroke();
    s.akhir = { x: p.x, y: p.y, t: e.timeStamp, mx, my }; s.lebar = w;
  };
  const geser = (e: PointerReact<HTMLDivElement>) => {
    const s = status.current;
    if (!s.akhir) return;
    const ev = e.nativeEvent.getCoalescedEvents?.() ?? [];
    (ev.length ? ev : [e.nativeEvent]).forEach(gores);
    if (e.timeStamp - s.suara > 90) { s.suara = e.timeStamp; suaraPena(); }
  };
  const angkat = () => {
    const s = status.current;
    if (!s.akhir) return;
    s.akhir = null;
    try { if (kanvas.current) localStorage.setItem(KUNCI, JSON.stringify(kanvas.current.toDataURL())); } catch { /* abaikan */ }
  };
  const ulang = () => {
    const k = kanvas.current;
    k?.getContext('2d')?.clearRect(0, 0, k.width, k.height);
    status.current.ada = false;
    papan.current?.classList.remove('sc-terisi');
    setKartu(null);
    try { localStorage.removeItem(KUNCI); } catch { /* abaikan */ }
  };
  const simpan = async () => {
    setSibuk(true);
    try {
      const url = await buatKartu({ ...d, tamu: d.tamu || 'Tamu Undangan' }, status.current.ada ? kanvas.current : null);
      if (!url) throw new Error('kanvas');
      setKartu((k) => ({ url, n: (k?.n ?? 0) + 1 }));
      unduhBerkas(url, 'kartu-kenangan.png');
      suaraCap();
      toast(status.current.ada ? 'Kartu kenangan diunduh' : 'Kartu diunduh. Tanda tangan dulu agar lebih berkesan');
    } catch {
      toast('Kartu belum bisa dibuat di peramban ini');
    } finally {
      setSibuk(false);
    }
  };

  return (
    <div className="sc-buku-tamu sc-muncul">
      <span className="sc-label">Kartu Kenangan</span>
      <h3>Tanda Tangan Anda</h3>
      <p>Bubuhkan tanda tangan di buku tamu kami, lalu simpan kartu kenangannya.</p>
      <div className="sc-papan-ttd" ref={papan} onPointerDown={turun} onPointerMove={geser} onPointerUp={angkat} onPointerCancel={angkat}>
        <canvas ref={kanvas} role="img" aria-label="Area tanda tangan. Gambar dengan jari atau mouse." />
        <span className="sc-garis" aria-hidden="true" />
        <span className="sc-kosong" aria-hidden="true">Tanda tangani di sini</span>
      </div>
      <div className="sc-aksi-ttd">
        <button className="sc-btn sc-btn-garis" type="button" onClick={ulang}><Ikon id="ulang" />Ulangi</button>
        <button className="sc-btn sc-btn-utama sc-btn-lebar" type="button" disabled={sibuk} onClick={() => void simpan()}><Ikon id="unduh" />Simpan Kartu Kenangan</button>
      </div>
      {kartu ? (
        <div className="sc-kartu-kenangan sc-datang" key={kartu.n}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={kartu.url} alt="Kartu kenangan dengan tanda tangan Anda" />
        </div>
      ) : null}
    </div>
  );
}
