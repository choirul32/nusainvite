'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { sapu, tetes } from './bunyi';
import type { Tinta } from './marmer';
import { useBak } from './pakai-bak';

const MUAT = 6;
const WARNA = ['#1b2448', '#9b3b28', '#5f6a37', '#2f6d6b', '#c9774f', '#5b2a40', '#2f5077', '#8a5a14'];

/** Doa sebagai urat warna di satu lembar bersama. Yang dibaca uratnya melebar; doa baru menambah urat baru. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const lembar = useRef<HTMLDivElement>(null);
  const air = useRef<HTMLDivElement>(null);
  const lebar = useRef<Record<string, number>>({});
  const [halaman, setHalaman] = useState(0);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah menjadi urat baru di lembar kami.', () => {
    setHalaman(0); sapu(); getar([8, 40, 14]);
    lembar.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
  });
  const banyak = Math.max(1, Math.ceil(u.semua.length / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = (u.aktif && tampil.some((x) => x.id === u.aktif?.id) ? u.aktif.id : tampil[0]?.id) ?? '';
  /* Warna mengikuti urutan dari doa paling lama, supaya tidak bergeser saat ada doa baru. */
  const warna = (id: string) => WARNA[(u.semua.length - 1 - u.semua.findIndex((x) => x.id === id)) % WARNA.length];
  const { mainkan } = useBak(air, {
    lukis: () => ({
      tinta: tampil.length ? tampil.flatMap((x): Tinta[] => [[warna(x.id), Math.max(0.004, lebar.current[x.id] ?? 0.004)], ['#f2e6cc', 0.045], ['emas', x.id === aktif ? 0.03 : 0.008], ['#e2cfa8', 0.03]]) : [['#f2e6cc', 0.3], ['#e2cfa8', 0.08]],
      alun: { besar: 0.5, rapat: 0.7, benih: 4 + h * 3 }, sisir: [{ jenis: 3, jarak: 1.24, tarik: 1.5, tajam: 2.1, goyang: 0.3 }, { jenis: 1, jarak: 0.24, tarik: 0.5, sudut: 1.5708, tajam: 1.8, goyang: 0.5 }],
    }),
  });
  const kunci = tampil.map((x) => x.id).join();
  useEffect(() => {
    const awal = { ...lebar.current };
    const daftar = kunci.split(',');
    const pertama = daftar.every((id) => awal[id] === undefined);
    mainkan(pertama ? 1 : 900, (p) => { const e = 1 - (1 - p) ** 3; for (const id of daftar) { const a = awal[id] ?? 0; lebar.current[id] = a + ((id === aktif ? 0.34 : 0.13) - a) * e; } });
  }, [kunci, aktif, mainkan]);
  const baca = (id: string, i: number) => { u.setPilih(id); tetes(i % 6); getar(6); };
  const ganti = (n: number) => { const x = u.semua.slice(((h + n) % banyak) * MUAT)[0]; setHalaman((v) => v + n); if (x) baca(x.id, 5); };
  return (
    <>
      <div ref={lembar} className="tp-bersama ad-m"><div ref={air} role="img" aria-label={`Lembar marmer dari ${u.semua.length} doa`} /></div>
      <div className="tp-lembar tp-surat" style={{ '--tinta-doa': aktif ? warna(aktif) : WARNA[0] } as CSSProperties}><BacaDoa u={{ ...u, aktif: u.semua.find((x) => x.id === aktif) ?? null }} /></div>
      {tampil.length > 1 ? (
        <ul key={h} className="tp-daftar">
          {tampil.map((x, i) => <li key={x.id}><button type="button" aria-pressed={x.id === aktif} style={{ '--tinta-doa': warna(x.id) } as CSSProperties} onClick={() => baca(x.id, i)}><i aria-hidden="true" /><span>{x.nama}</span></button></li>)}
        </ul>
      ) : null}
      {banyak > 1 ? <div className="ad-baris tp-tengahkan"><button className="ad-tombol" type="button" onClick={() => ganti(1)}>Lembar berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <div className="tp-lembar"><IsianUcapan u={u} tombol="Tuangkan doa" /></div>
    </>
  );
}
