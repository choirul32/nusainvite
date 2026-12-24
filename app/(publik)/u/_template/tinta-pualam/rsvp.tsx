'use client';
/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useRef, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { SEMBUR, SISIR } from './aset';
import { sapu, terkumpul } from './bunyi';
import { kartus, siapHuruf } from './kartus';
import { useBak } from './pakai-bak';
import { encer, jalur, resep } from './resep';

const DASAR = resep('aliran', 'toska', 4, 0.8);

/** RSVP: nama tamu mengapung di bak berair bening. Saat ia hadir, tinta dituang, disisir, lalu namanya terkumpul lagi. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const bak = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const isi = useRef({ encer: 0.86, larut: 0, sampai: -1, waktu: 0 });
  const r = useRsvp(d, () => bak.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' }));
  const { tamu, baru } = r;
  const hadir = r.hasil === 'hadir';
  const nyala = hadir || r.umum;
  const nama = useMemo(() => barisNama(tamu, 11), [tamu]);
  const { minta, mainkan } = useBak(air, {
    lukis: () => {
      const s = isi.current;
      return {
        ...DASAR, tinta: encer(DASAR.tinta, s.encer), larut: s.larut, basah: 0.4, waktu: s.waktu, tintaTeks: s.encer > 0.5 ? '#6d4a1c' : '#1b2448',
        sisir: [{ jenis: 2, jarak: 0.56, tarik: 1.05, goyang: 0.4, sampai: s.sampai }],
      };
    },
    siap: (b, w, h) => { void siapHuruf(tamu).then(() => { b.tulisan(kartus(w, h, nama, 0.5, 2, 58).topeng); minta(); }); },
  });
  useEffect(() => {
    const s = isi.current;
    if (!nyala) { Object.assign(s, { encer: 0.86, larut: 0, sampai: -1 }); minta(); return; }
    if (!baru) { Object.assign(s, { encer: 0, larut: 0, sampai: 99 }); minta(); return; }
    const jam = [setTimeout(sapu, 900), setTimeout(() => { terkumpul(); getar([10, 50, 20]); sembur(bak.current, SEMBUR, { x: 50, y: 40, n: 18, jauh: 150 }); }, 2500)];
    mainkan(3200, (p) => {
      const t = p * 3.2;
      s.encer = 0.86 * (1 - jalur(t, 0.2, 1.1));
      s.sampai = jalur(t, 0.9, 1.9) * 5 - 0.3;
      s.larut = jalur(t, 0.9, 1.5) * (1 - jalur(t, 1.6, 2.9));
      s.waktu = t * 0.5;
      bak.current?.style.setProperty('--sapu', String(jalur(t, 0.9, 1.9)));
    });
    return () => jam.forEach(clearTimeout);
  }, [nyala, baru, minta, mainkan]);
  return (
    <>
      <div ref={bak} className={`tp-kolam${nyala ? ' tp-hadir' : ''}${baru ? ' tp-baru' : ''}`} role="img" aria-label={nyala ? `Nama ${tamu} tertulis tinta di atas kertas marmer` : `Nama ${tamu} mengapung di bak tinta`}>
        <div ref={air}>
          <b className="tp-nama-cadang" aria-hidden="true" style={{ '--n': Math.max(...nama.map((x) => x.length)) } as CSSProperties}>{nama.map((x) => <span key={x}>{x}</span>)}</b>
          <img className="tp-sisir" src={SISIR.src} alt="" width={SISIR.w} height={SISIR.h} loading="lazy" draggable={false} />
        </div>
      </div>
      <div className="tp-lembar">
        {hadir ? <div className="tp-tiba" role="status"><p>Terima kasih, <b>{tamu}</b>. Nama Anda sudah tertulis di lembar kami.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, kami tuangkan tinta untuk nama Anda." />
      </div>
    </>
  );
}
