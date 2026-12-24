'use client';

import { useCallback, useRef } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { SEMBUR } from './aset';
import { alir, menyala } from './bunyi';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisKeping, lukisTebal, muatMotif, type Isi } from './glasir';
import { kotakPatah, Lempeng } from './panel';
import { acak, pecahkan } from './retak';

const TEPI: Isi[] = ['sulur', 'koral', 'kisi', 'ombak', 'bambu', 'sulur', 'koral'];
const HURUF = "'RE Rufina', Georgia, serif";

/** RSVP: nama tamu menunggu di papan retak; saat ia hadir, emas mengisi retaknya lalu mengisi namanya. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const el = useRef<HTMLDivElement>(null);
  const tamu = d.namaTamu || 'Tamu';
  /* Undangan umum tidak bisa menjawab, jadi papannya langsung berisi emas sebagai sambutan. */
  const umum = !d.tokenRsvp && !d.pratinjau;
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const [m] = await Promise.all([muatMotif(TEPI), document.fonts?.load(`700 60px ${HURUF}`, tamu).catch(() => null)]);
    const o = { w: l, h: t, n: 0, benih: 12, awal: kotakPatah(l, t, 10, 16, acak(4), 9) };
    const [a, b] = [t * 0.22, t * 0.78];
    const p = pecahkan({ ...o, belahan: [
      { di: [l / 2, 24], x: l / 2, y: a, s: 0.05 }, { di: [l / 2, t - 30], x: l / 2, y: b, s: -0.045 },
      { di: [24, 24], x: l * 0.27, y: a * 0.5, s: 1.1 }, { di: [l - 24, 24], x: l * 0.66, y: a * 0.5, s: 2 },
      { di: [24, t - 30], x: l * 0.4, y: (b + t) / 2, s: 1.25 }, { di: [l - 24, t - 30], x: l * 0.76, y: (b + t) / 2, s: 1.95 },
    ] });
    const luar = pecahkan(o).keping[0];
    const pokok = p.keping.reduce((x, k, i) => (k.luas > p.keping[x].luas ? i : x), 0);
    return {
      jalur: p.jalur, total: p.total * 1.7, emas: { lebar: 7, w: l, h: t },
      dasar: (c) => {
        c.save(); c.shadowColor = 'rgba(8,14,40,.6)'; c.shadowBlur = 20; c.shadowOffsetY = 15; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 8);
        let n = 0;
        p.keping.forEach((k, i) => lukisKeping(c, k, { isi: i === pokok ? 'susu' : TEPI[n++], motif: m, i, lebar: 230 }));
        lukisCelah(c, p.jalur);
      },
      atas: (c, q) => {
        let baris = barisNama(tamu, 12);
        const ukur = (u: number) => { c.font = `700 ${u}px ${HURUF}`; return Math.max(...baris.map((x) => c.measureText(x).width)); };
        if (baris.length > 3) baris = barisNama(tamu, 18);
        let u = Math.min(64, ((b - a) * 0.92) / (baris.length * 1.08));
        while (u > 15 && ukur(u) > l * 0.82) u -= 1;
        ukur(u);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        const tulis = (cara: (s: string, x: number, y: number) => void) => baris.forEach((x, i) => cara(x, l / 2, (a + b) / 2 + (i - (baris.length - 1) / 2) * u * 1.1));
        c.strokeStyle = '#2c4a94'; c.lineWidth = 1.6; c.fillStyle = '#d5deeb';
        tulis((s, x, y) => { c.fillText(s, x, y); c.strokeText(s, x, y); });
        const f = Math.min(1, Math.max(0, (q - 0.3) / 0.66));
        if (f <= 0) return;
        const lebar = ukur(u) + 24; const x0 = (l - lebar) / 2;
        c.save(); c.beginPath(); c.moveTo(x0, 0); c.lineTo(x0 + lebar * f + 18, 0); c.lineTo(x0 + lebar * f - 6, t); c.lineTo(x0, t); c.clip();
        const g = c.createLinearGradient(x0, a, x0 + lebar, b);
        ['#8a5310', '#b9791f', '#7d4a0c', '#c08327', '#89520f', '#b5761d', '#7a470b'].forEach((w, i, z) => g.addColorStop(i / (z.length - 1), w));
        c.strokeStyle = '#6b3f08'; c.lineWidth = 3; tulis((s, x, y) => c.strokeText(s, x + 0.6, y + 1.2));
        c.fillStyle = g; tulis((s, x, y) => c.fillText(s, x, y));
        c.globalAlpha = 0.55; c.strokeStyle = '#ffe7a3'; c.lineWidth = 0.9; tulis((s, x, y) => c.strokeText(s, x - 0.8, y - 1)); c.restore();
      },
    };
  }, [tamu]);
  const { alirkan } = useCetak(el, siapkan, { mulai: umum || d.sesi.some((x) => x.jawaban?.status === 'hadir') ? 'utuh' : 'tahan', lama: 2700 });
  const r = useRsvp(d, () => {
    alir(); setTimeout(() => { menyala(); getar([10, 40, 20]); sembur(el.current, SEMBUR, { x: 50, y: 50, n: 20, jauh: 180 }); }, kurangiGerak() ? 0 : 2100);
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    alirkan();
  });
  const hadir = r.hasil === 'hadir';
  const penuh = hadir || umum;
  return (
    <>
      <div ref={el} className="re-nama" role="img" aria-label={penuh ? `Nama ${tamu} terisi emas` : `Papan porselen bertuliskan ${tamu}, retaknya belum berisi emas`} />
      <Lempeng benih={17} pojok={[['ka', 'kisi'], ['kib', 'bambu']]} besar={58} kelas="re-formulir">
        {hadir ? <div className="re-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah kami isi dengan emas.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, kami alirkan emas ke nama Anda." />
      </Lempeng>
    </>
  );
}
