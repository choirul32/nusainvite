'use client';

import { useEffect, useRef } from 'react';
import { dua, sudahTiba, useHitung } from '../adat/pakai-hitung';
import { kerapatan } from '../laris/antre';
import { kurangiGerak } from '../popup-jawa/gerak';
import { Panel } from './bagian';
import { acak, geserSel, kisiTeks, sel, ukuranSel, WOL } from './wol';

type PropsAngka = { x: string; /** Lebar dan tinggi tampil (px CSS), lebar sel. */ w: number; h: number; s: number };
/** Satu angka tenun. Bila angkanya berganti, barisnya ditenun ulang dari bawah. */
function Angka({ x, w, h, s }: PropsAngka) {
  const el = useRef<HTMLCanvasElement>(null);
  const pernah = useRef(false);
  useEffect(() => {
    const [k, c] = [el.current, el.current?.getContext('2d')];
    if (!k || !c) return;
    let bingkai = 0;
    let ada = true;
    const [sw, sh] = ukuranSel(s, kerapatan());
    const [K, R] = [Math.round((w * kerapatan()) / sw), Math.round((h * kerapatan()) / sh)];
    void (document.fonts?.load("700 60px 'PB Piazzolla'", x) ?? Promise.resolve()).catch(() => null).then(() => {
      if (!ada) return;
      const kisi = kisiTeks([x], "700 {u}px 'PB Piazzolla', Georgia, serif", K, R, 1);
      if (k.width !== K * sw) { k.width = K * sw; k.height = R * sh; }
      const r = acak(x.charCodeAt(0) * 91 + K);
      const baris = (b: number) => { c.clearRect(0, b * sh, K * sw, sh); for (let i = 0; i < K; i++) if (kisi.isi[b * K + i]) sel(c, i * sw + geserSel(b, sw), b * sh, sw, sh, WOL.merah, 0.92 + r() * 0.16); };
      let b = R - 1;
      const per = pernah.current && !kurangiGerak() ? Math.max(1, Math.ceil(R / 14)) : R;
      pernah.current = true;
      const satu = () => { for (let i = 0; i < per && b >= 0; i++) baris(b--); if (b >= 0) bingkai = requestAnimationFrame(satu); };
      satu();
    });
    return () => { ada = false; cancelAnimationFrame(bingkai); };
  }, [x, w, h, s]);
  return <canvas ref={el} style={{ width: w, height: h }} />;
}
const Deret = ({ t, besar }: { t: string; besar?: boolean }) => <span className="pb-angka" aria-hidden="true">{[...t].map((x, i) => (besar ? <Angka key={i} x={x} w={t.length > 3 ? 54 : 66} h={102} s={2.6} /> : <Angka key={i} x={x} w={29} h={46} s={2} />))}</span>;

export default function Hitung({ target }: { target: string }) {
  const sisa = useHitung(target);
  if (sudahTiba(sisa)) return <Panel bingkai="mustar"><p className="pb-tiba-hari">Hari bahagia sudah tiba</p></Panel>;
  const kecil: [string, string][] = [[sisa ? dua(sisa.jam) : '--', 'jam'], [sisa ? dua(sisa.menit) : '--', 'menit'], [sisa ? dua(sisa.detik) : '--', 'detik']];
  return (
    <Panel bingkai="malam" semak={[9, 6, 0, 17, 13, 5, 2]} hewan="kuau">
      <div className="pb-hitung" role="timer" aria-live="off" aria-label={sisa ? `${sisa.hari} hari ${sisa.jam} jam ${sisa.menit} menit lagi` : 'Menghitung waktu'}>
        <div className="pb-hari"><Deret t={sisa ? String(sisa.hari) : '--'} besar /><p>hari lagi</p></div>
        <ul>{kecil.map(([t, nama]) => <li key={nama}><Deret t={t} /><span>{nama}</span></li>)}</ul>
      </div>
    </Panel>
  );
}
