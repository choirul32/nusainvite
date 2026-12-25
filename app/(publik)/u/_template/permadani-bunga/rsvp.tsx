'use client';

import { useEffect, useMemo, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { kerapatan } from '../laris/antre';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { SEMBUR } from './aset';
import { denting, hentak, luncur } from './bunyi';
import { bolakBalik } from './laju';
import { PapanNama } from './papan-nama';
import { ukuranSel } from './wol';

const LAMA = 3000;

/** RSVP: nama tamu masih berupa pola di lungsin. Saat ia hadir, namanya ditenun baris demi baris. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const papan = useRef<HTMLDivElement>(null);
  const kanvas = useRef<HTMLCanvasElement>(null);
  const alat = useRef<HTMLElement>(null);
  const r = useRsvp(d, () => papan.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' }));
  const { tamu, baru } = r;
  const hadir = r.hasil === 'hadir';
  /* Undangan umum tidak bisa menjawab, jadi namanya langsung jadi sebagai sambutan. */
  const jadi = hadir || r.umum;
  const baris = useMemo(() => barisNama(tamu, tamu.length > 30 ? 20 : 11), [tamu]);

  useEffect(() => {
    const [el, w, t] = [kanvas.current, papan.current, alat.current];
    const c = el?.getContext('2d');
    if (!el || !c || !w || !t) return;
    let [ada, bingkai, lebar, hurufSiap] = [true, 0, 0, false];
    let jam: ReturnType<typeof setTimeout> | undefined;
    const bangun = (gerak: boolean) => {
      /* Selama pembuka, isi halaman disembunyikan dan lebarnya nol; papan dibangun begitu terlihat. */
      if (w.clientWidth < 60) return;
      lebar = w.clientWidth;
      /* Nama panjang memakai benang lebih halus dan huruf yang lebih tegak supaya tetap terbaca. */
      const maks = Math.max(...baris.map((x) => x.length));
      const [sw, sh] = ukuranSel(maks > 14 ? 1.9 : lebar < 300 ? 2.4 : 2.8, kerapatan());
      const K = Math.floor((lebar * kerapatan()) / sw);
      const tinggi = 58 + baris.length * Math.min(66, lebar / maks / (maks > 14 ? 0.4 : 0.46));
      const R = Math.floor((tinggi * kerapatan()) / sh);
      el.width = K * sw; el.height = R * sh;
      const p = new PapanNama(c, sw, sh, K, R, baris, maks > 14 ? "700 {u}px 'PB Piazzolla', Georgia, serif" : "{u}px 'PB Fondamento', Georgia, serif", maks > 14 ? 0.15 : 0.9);
      p.pola();
      if (!jadi) return;
      if (!gerak) { for (let b = 0; b < R; b++) p.tenun(b); return; }
      let [b, mulai, lintas] = [0, 0, -1];
      const T = el.clientHeight;
      const satu = (kini: number) => {
        if (!mulai) mulai = kini;
        const q = Math.min(1, (kini - mulai) / LAMA);
        const tuju = Math.ceil(R * (q < 0.5 ? 1.7 * q * q + 0.15 * q : 1 - 2 * (1 - q) * (1 - q)));
        while (b < tuju) p.tenun(b++);
        const fase = (kini - mulai) / 250;
        t.style.transform = `translate3d(${bolakBalik(fase) * (lebar + 40) - 110}px,${T * (1 - b / R) - 22}px,0) rotate(${fase % 2 < 1 ? 3 : -3}deg)`;
        if (Math.floor(fase) !== lintas) { lintas = Math.floor(fase); if (lintas % 2) hentak(lintas); else luncur(lintas); getar(4); }
        if (q < 1) { bingkai = requestAnimationFrame(satu); return; }
        while (b < R) p.tenun(b++);
        t.removeAttribute('data-jalan'); denting(1); getar([10, 40, 18]); sembur(w, SEMBUR, { x: 50, y: 46, n: 20, jauh: 170 });
      };
      jam = setTimeout(() => { t.setAttribute('data-jalan', ''); bingkai = requestAnimationFrame(satu); }, 520);
    };
    void Promise.all(["60px 'PB Fondamento'", "700 60px 'PB Piazzolla'"].map((x) => document.fonts?.load(x, tamu))).catch(() => null).then(() => { hurufSiap = true; if (ada) bangun(jadi && baru && !kurangiGerak()); });
    const ro = new ResizeObserver(() => { if (ada && hurufSiap && Math.abs(w.clientWidth - lebar) > 2) { cancelAnimationFrame(bingkai); clearTimeout(jam); bangun(false); } });
    ro.observe(w);
    return () => { ada = false; cancelAnimationFrame(bingkai); clearTimeout(jam); ro.disconnect(); };
  }, [baris, tamu, jadi, baru]);

  return (
    <>
      <div className="pb-nama pb-b-mustar">
        <div ref={papan}><canvas ref={kanvas} role="img" aria-label={jadi ? `Nama ${tamu} tertenun di permadani` : `Pola nama ${tamu}, belum ditenun`} /><i ref={alat} className="pb-teropong" aria-hidden="true" /></div>
      </div>
      <div className="pb-panel"><div className="pb-wol pb-b-merah">
        {hadir ? <div className="pb-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami tenun di permadani ini.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami tenun di permadani ini." />
      </div></div>
    </>
  );
}
