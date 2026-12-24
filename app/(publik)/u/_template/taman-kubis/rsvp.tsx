'use client';

import { useCallback, useEffect, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { SEMBUR } from './aset';
import { jadi, susun } from './bunyi';
import { kerapatan } from './cetak';
import { muatIsi } from './kuas';
import { gambarNama, siapkanNama, type NamaBidang } from './nama';
import { Kertas } from './panel';

/** RSVP: nama tamu masih berupa sketsa di kanvas; saat ia hadir, bidang warna terbang masuk dan mengisi hurufnya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const m = useRef({ n: null as NamaBidang | null, l: 0, t: 0, bingkai: 0, penuh: false });
  const tamu = d.namaTamu || 'Tamu';
  /* Undangan umum tidak bisa menjawab, jadi namanya langsung berwarna sebagai sambutan. */
  const umum = !d.tokenRsvp && !d.pratinjau;
  const awal = umum || d.sesi.some((x) => x.jawaban?.status === 'hadir');
  const lukis = useCallback((p: number) => {
    const q = m.current;
    const c = kanvas.current?.getContext('2d');
    if (!c || !q.n) return;
    const D = kerapatan();
    c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, q.l, q.t);
    gambarNama(c, q.n, q.l, q.t, p);
  }, []);
  useEffect(() => {
    const k = kanvas.current;
    if (!k) return;
    const q = m.current;
    q.penuh ||= awal;
    let hidup = true;
    const buat = async () => {
      const [l, t] = [k.clientWidth, k.clientHeight];
      if (!l || Math.abs(l - q.l) < 2) return;
      q.l = l; q.t = t;
      const [peti] = await Promise.all([muatIsi([]), document.fonts?.load("400 60px 'TK Cantora'", tamu).catch(() => null)]);
      if (!hidup || l !== q.l) return;
      const D = kerapatan();
      k.width = Math.round(l * D); k.height = Math.round(t * D);
      q.n = siapkanNama(tamu, l, t, D, peti);
      lukis(q.penuh ? 1 : 0);
    };
    let ro: ResizeObserver | null = null;
    const io = new IntersectionObserver((e) => { if (e[e.length - 1].isIntersecting) { io.disconnect(); ro = new ResizeObserver(() => { void buat(); }); ro.observe(k); } }, { rootMargin: '50% 0px' });
    io.observe(k);
    return () => { hidup = false; io.disconnect(); ro?.disconnect(); cancelAnimationFrame(q.bingkai); q.l = 0; };
  }, [tamu, awal, lukis]);
  const isi = () => {
    const q = m.current;
    q.penuh = true;
    if (kurangiGerak()) { lukis(1); return; }
    const t0 = performance.now() + 350;
    const langkah = (kini: number) => { const p = Math.max(0, Math.min(1, (kini - t0) / 2100)); lukis(p); if (p < 1) q.bingkai = requestAnimationFrame(langkah); };
    cancelAnimationFrame(q.bingkai); q.bingkai = requestAnimationFrame(langkah);
  };
  const r = useRsvp(d, () => {
    susun(); isi();
    setTimeout(() => { jadi(); getar([10, 40, 20]); sembur(kanvas.current?.parentElement ?? null, SEMBUR, { x: 50, y: 45, n: 22, jauh: 190 }); }, kurangiGerak() ? 0 : 2300);
    kanvas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const hadir = r.hasil === 'hadir';
  return (
    <>
      <Kertas benih={21} isi={['segi', 'daun', 'arsir', 'jalur']} kelas="tk-nama"><canvas ref={kanvas} role="img" aria-label={hadir || umum ? `Nama ${tamu} tersusun dari bidang warna` : `Sketsa nama ${tamu}, belum diwarnai`} /></Kertas>
      <Kertas benih={24} isi={['ketupat', 'liku']} kelas="tk-formulir">
        {hadir ? <div className="tk-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah menjadi bagian lukisan kami.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami warnai di lukisan ini." />
      </Kertas>
    </>
  );
}
