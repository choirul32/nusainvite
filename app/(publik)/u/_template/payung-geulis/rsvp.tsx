'use client';

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import type { DataRsvp } from '../popup-jawa/tipe';
import { kurangiGerak } from '../popup-jawa/gerak';
import { PAYUNG, type WarnaPayung } from './aset';
import { bunyiKertas, bunyiMekar } from './bunyi';
import { PayungMekar } from './mekar';

/* RSVP: tamu memilih warna payungnya. Payung terlipat; begitu hadir dikirim, payung mekar dan namanya
   berputar mengelilingi tepinya. Warna hanya tampilan, tidak disimpan. */

const WARNA = Object.keys(PAYUNG) as WarnaPayung[];
const TERLIPAT = 0.06;

export default function Rsvp({ d }: { d: DataRsvp }) {
  const atas = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<PayungMekar | null>(null);
  const kini = useRef({ p: TERLIPAT, s: 0 });
  const id = useId();
  const [warna, setWarna] = useState<WarnaPayung>('merah');
  const [tanpaGl, setTanpaGl] = useState(false);
  const r = useRsvp(d, () => {
    bunyiMekar();
    atas.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const mekar = r.hasil === 'hadir';

  /* Kanvas payung baru dibuat saat bagiannya mendekati layar. */
  useEffect(() => {
    const el = kanvas.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      mesin.current = PayungMekar.buat(el);
      if (!mesin.current) { setTanpaGl(true); return; }
      mesin.current.lukis(kini.current.p, kini.current.s);
      mesin.current.gambar(el.dataset.src ?? PAYUNG.merah.src).catch(() => setTanpaGl(true));
    }, { rootMargin: '60% 0px' });
    io.observe(el);
    return () => { io.disconnect(); mesin.current?.lepas(); mesin.current = null; };
  }, []);

  useEffect(() => { mesin.current?.gambar(PAYUNG[warna].src).catch(() => setTanpaGl(true)); }, [warna]);

  useEffect(() => {
    const tujuan = mekar ? 1 : TERLIPAT;
    const k = kini.current;
    if (kurangiGerak()) { k.p = tujuan; mesin.current?.lukis(k.p, k.s); return; }
    if (Math.abs(k.p - tujuan) < 0.01) return;
    let bingkai = 0;
    const [awal, p0, s0] = [performance.now(), k.p, k.s];
    const langkah = (t: number) => {
      const x = Math.min(1, (t - awal) / 1700);
      const halus = 1 - (1 - x) ** 3;
      k.p = p0 + (tujuan - p0) * halus;
      k.s = s0 + Math.PI * 4 * halus;
      mesin.current?.lukis(k.p, k.s);
      if (x < 1) bingkai = requestAnimationFrame(langkah);
    };
    bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(bingkai);
  }, [mekar]);

  /* Nama diulang supaya melingkar penuh berapa pun panjangnya. */
  const teks = `${r.tamu} akan hadir  •  `;
  const ulang = teks.repeat(Math.max(1, Math.round(58 / teks.length)));

  return (
    <>
      <div ref={atas} className={`pg-payungku${mekar ? ' pg-mekar' : ''}${r.baru ? ' pg-baru' : ''}`} style={{ '--jumlah': ulang.length } as CSSProperties}>
        <canvas ref={kanvas} data-src={PAYUNG[warna].src} className={tanpaGl ? 'pg-tanpa-gl' : undefined} style={tanpaGl ? { backgroundImage: `url(${PAYUNG[warna].src})` } : undefined} aria-hidden="true" />
        <svg viewBox="0 0 400 400" aria-hidden="true">
          <defs><path id={id} d="M200 200m-183 0a183 183 0 1 1 366 0a183 183 0 1 1 -366 0" /></defs>
          <text textLength={1140} lengthAdjust="spacing"><textPath href={`#${id}`} textLength={1140} lengthAdjust="spacing">{ulang}</textPath></text>
        </svg>
      </div>
      {mekar ? (
        <div className="pg-tiba" role="status">
          <p>Hatur nuhun, <b>{r.tamu}</b>. Payung ini atas nama Anda. Sampai jumpa di hari bahagia.</p>
          <KodeQr url={d.qrUrl} />
        </div>
      ) : null}
      {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
      {r.kunci ? null : (
        <fieldset className="pg-warna">
          <legend>Pilih payung Anda</legend>
          {WARNA.map((w) => (
            <label key={w}>
              <input type="radio" name={`${id}-warna`} checked={warna === w} onChange={() => { setWarna(w); bunyiKertas(); }} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={PAYUNG[w].src} alt="" width={64} height={64} loading="lazy" draggable={false} />
              <span className="ad-samar">{PAYUNG[w].nama}</span>
            </label>
          ))}
        </fieldset>
      )}
      <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, payung ini mekar atas nama Anda." />
    </>
  );
}
