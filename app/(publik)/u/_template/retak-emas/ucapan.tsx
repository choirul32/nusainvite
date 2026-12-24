'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import IsianUcapan, { BacaDoa } from '../adat/isian-ucapan';
import { useUcapan } from '../adat/pakai-ucapan';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import type { DataUcapan } from '../popup-jawa/tipe';
import { alir, denting, tak } from './bunyi';
import { useCetak, type Cetakan } from './cetak';
import { jejak, lukisCelah, lukisEmas, lukisKeping, lukisTebal, muatMotif, type Isi } from './glasir';
import { kotakPatah, Lempeng } from './panel';
import { acak, pecahkan, type Keping } from './retak';

const MUAT = 8;
const MOTIF: Isi[] = ['sulur', 'kisi', 'koral', 'ombak', 'bambu', 'awan'];

/** Tiap doa sekeping porselen; bersama-sama mereka menyusun satu bidang. Keping tanpa doa masih polos. */
export default function Ucapan({ d }: { d: DataUcapan }) {
  const el = useRef<HTMLDivElement>(null);
  const [halaman, setHalaman] = useState(0);
  const keadaan = useRef({ isi: [] as number[], aktif: -1 });
  const bentuk = useRef<Keping[]>([]);
  /** Tombol tiap doa dipotong mengikuti kepingnya. */
  const pasang = useCallback(() => {
    el.current?.querySelectorAll<HTMLElement>('button').forEach((b, i) => {
      const k = bentuk.current[i];
      if (k) b.style.cssText = `clip-path:polygon(${k.p.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join()});--x:${k.x.toFixed(0)}px;--y:${k.y.toFixed(0)}px`;
    });
  }, []);
  const siapkan = useCallback(async (l: number, t: number): Promise<Cetakan> => {
    const m = await muatMotif(MOTIF);
    const awal = kotakPatah(l, t, 10, 16, acak(halaman + 6), 10);
    const p = pecahkan({ w: l, h: t, n: MUAT, benih: halaman * 2 + 7, awal });
    const luar = pecahkan({ w: l, h: t, n: 0, benih: halaman * 2 + 7, awal }).keping[0];
    const urut = p.keping.map((k, i) => ({ k, i })).sort((a, b) => Math.round((a.k.y - b.k.y) / 60) || a.k.x - b.k.x).map((x) => x.k);
    bentuk.current = urut;
    pasang();
    return {
      jalur: p.jalur, total: p.total, emas: { lebar: 6.5, w: l, h: t },
      dasar: (c) => {
        const q = keadaan.current;
        c.save(); c.shadowColor = 'rgba(12,20,50,.5)'; c.shadowBlur = 20; c.shadowOffsetY = 15; jejak(c, luar.p); c.fillStyle = '#8f8676'; c.fill(); c.restore();
        lukisTebal(c, luar, 8);
        urut.forEach((k, i) => lukisKeping(c, k, { isi: q.isi[i] === undefined ? 'biskuit' : MOTIF[q.isi[i]], motif: m, i, lebar: 230, pucat: q.isi[i] !== undefined && q.aktif >= 0 && i !== q.aktif ? 0.2 : 0 }));
        lukisCelah(c, p.jalur);
      },
      atas: (c) => { const k = urut[keadaan.current.aktif]; if (k) lukisEmas(c, [{ t: [...k.p, k.p[0], k.p[1]], mulai: 0, panjang: 1 }], Infinity, { lebar: 11, w: l, h: t }); },
    };
  }, [halaman, pasang]);
  const { alirkan, segarkan } = useCetak(el, siapkan);
  const u = useUcapan(d, 'Terima kasih. Doa Anda sudah menjadi keping di bidang kami.', () => {
    setHalaman(0); denting(5); alir(); getar([8, 40, 14]);
    el.current?.scrollIntoView({ behavior: kurangiGerak() ? 'auto' : 'smooth', block: 'center' });
    setTimeout(alirkan, 60);
  });
  const semua = u.semua.length;
  const banyak = Math.max(1, Math.ceil(semua / MUAT));
  const h = halaman % banyak;
  const tampil = u.semua.slice(h * MUAT, (h + 1) * MUAT);
  const aktif = (u.aktif && tampil.some((x) => x.id === u.aktif?.id) ? u.aktif.id : tampil[0]?.id) ?? '';
  /* Motif mengikuti urutan dari doa paling lama, supaya tidak berganti saat ada doa baru. */
  const motifKe = (i: number) => (semua - 1 - (h * MUAT + i)) % MOTIF.length;
  const ke = tampil.findIndex((x) => x.id === aktif);
  const jumlah = tampil.length;
  const pertama = jumlah ? motifKe(0) : 0;
  useEffect(() => {
    keadaan.current = { isi: Array.from({ length: jumlah }, (_, i) => (pertama - i + MOTIF.length * 9) % MOTIF.length), aktif: ke };
    pasang(); segarkan();
  }, [ke, jumlah, pertama, pasang, segarkan]);

  const baca = (id: string, i: number) => { u.setPilih(id); tak(i); getar(6); };
  const ganti = () => { const x = u.semua.slice(((h + 1) % banyak) * MUAT)[0]; setHalaman(h + 1); if (x) baca(x.id, 5); };
  return (
    <>
      <div ref={el} key={halaman} className="re-bersama tm-tanpa-ketuk">
        {tampil.map((x, i) => <button key={x.id} type="button" aria-pressed={x.id === aktif} aria-label={`Baca doa dari ${x.nama}`} onClick={() => baca(x.id, i)}><b aria-hidden="true">{x.nama.trim().charAt(0).toUpperCase()}</b></button>)}
      </div>
      <Lempeng benih={23} pojok={[['ki', 'koral'], ['kab', 'sulur']]} besar={52} kelas="re-surat"><BacaDoa u={{ ...u, aktif: u.semua.find((x) => x.id === aktif) ?? null }} /></Lempeng>
      {tampil.length > 1 ? (
        <ul className="re-daftar">
          {tampil.map((x, i) => <li key={x.id}><button type="button" aria-pressed={x.id === aktif} onClick={() => baca(x.id, i)}><i aria-hidden="true" style={{ '--motif': `url(/retak-emas/${MOTIF[(pertama - i + MOTIF.length * 9) % MOTIF.length]}.webp)` } as CSSProperties} /><span>{x.nama}</span></button></li>)}
        </ul>
      ) : null}
      {banyak > 1 ? <div className="ad-baris re-tengahkan"><button className="ad-tombol" type="button" onClick={ganti}>Bidang berikutnya ({h + 1} dari {banyak})</button></div> : null}
      <Lempeng benih={29} pojok={[['ka', 'bambu'], ['kib', 'kisi']]} besar={52} kelas="re-formulir"><IsianUcapan u={u} tombol="Tambahkan keping" /></Lempeng>
    </>
  );
}
