'use client';
/* eslint-disable @next/next/no-img-element */

import { useId, useRef, useState, type CSSProperties } from 'react';
import IsianRsvp, { KodeQr } from '../adat/isian-rsvp';
import { useRsvp } from '../adat/pakai-rsvp';
import { sembur } from '../laris/sembur';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataRsvp } from '../popup-jawa/tipe';
import { barisNama } from '../taman/baris-nama';
import { KURSI, SEMBUR } from './aset';
import { fanfar, kursi as bunyiKursi } from './bunyi';
import { Lampu } from './hiasan';

const [BARIS, LAJUR] = [4, 6];

/** RSVP: tamu memilih kursinya (hiasan saja). Begitu ia hadir, namanya menyala di papan dan kursinya disorot. */
export default function Rsvp({ d }: { d: DataRsvp }) {
  const ruang = useRef<HTMLDivElement>(null);
  const grup = useId();
  const [pilih, setPilih] = useState(LAJUR * 2 + 2);
  const r = useRsvp(d, () => {
    ruang.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(() => { fanfar(); sembur(ruang.current, SEMBUR, { x: 50, y: 24, n: 18, jauh: 160 }); }, kurangiGerak() ? 0 : 700);
  });
  const hadir = r.hasil === 'hadir';
  const nyala = hadir || r.umum;
  const nama = barisNama(r.tamu, 14);
  /* Rombongan duduk bersebelahan; bila mentok, deretnya digeser ke dalam. */
  const n = Math.min(LAJUR, r.umum ? 1 : r.jumlah);
  const baris = Math.floor(pilih / LAJUR);
  const mulai = Math.min(pilih % LAJUR, LAJUR - n);
  const dipakai = (i: number) => Math.floor(i / LAJUR) === baris && i % LAJUR >= mulai && i % LAJUR < mulai + n;
  return (
    <>
      <div ref={ruang} className={`mp-bangku tm-tanpa-ketuk${nyala ? ' mp-nyala' : ''}${r.baru ? ' mp-baru' : ''}`} style={{ '--b': baris, '--l': mulai + (n - 1) / 2 } as CSSProperties}>
        <div className="mp-nama-tamu" style={{ '--n': Math.max(...nama.map((x) => x.length), 6) } as CSSProperties}>
          <Lampu jarak={14} />
          <small>{nyala ? 'Selamat datang' : 'Satu kursi menunggu'}</small>{nama.map((x, i) => <b key={i}>{x}</b>)}
        </div>
        <i className="mp-lampu-sorot" aria-hidden="true" />
        <div className="mp-deret" role="radiogroup" aria-label="Pilih kursi, hiasan saja">
          {Array.from({ length: BARIS * LAJUR }, (_, i) => (
            <label key={i} className={dipakai(i) ? 'mp-dipakai' : undefined}>
              <input type="radio" name={grup} checked={pilih === i} onChange={() => { setPilih(i); bunyiKursi(); getar(6); }} aria-label={`Baris ${Math.floor(i / LAJUR) + 1}, kursi ke-${(i % LAJUR) + 1}`} />
              <img src={KURSI.src} alt="" width={KURSI.w} height={KURSI.h} loading="lazy" draggable={false} />
            </label>
          ))}
        </div>
      </div>
      <p className="mp-ket">Ketuk kursi yang Anda suka. Ini hiasan undangan, bukan nomor duduk di acara.</p>
      <div className="mp-lembar-isi">
        {hadir ? <div className="mp-tiba" role="status"><p>Terima kasih, <b>{r.tamu}</b>. Nama Anda sudah menyala di gedung kami.</p><KodeQr url={d.qrUrl} /></div> : null}
        {r.hasil === 'tidak' ? <p className="ad-pengantar">Terima kasih sudah memberi kabar, {r.tamu}. Doa Anda tetap kami nantikan.</p> : null}
        <IsianRsvp d={d} r={r} ajakan="Bila Anda hadir, nama Anda kami nyalakan di papan." />
      </div>
    </>
  );
}
