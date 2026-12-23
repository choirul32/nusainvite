'use client';

import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';
import type { DataJudul } from '../popup-jawa/tipe';
import { getar, kurangiGerak } from '../popup-jawa/gerak';
import { siapkanBunyi } from '../popup-jawa/bunyi';
import { suaraAngkat, suaraGesek } from './bunyi';
import { barisNama, tarik, tintaHitam, tintaMerah, ukuranNama } from './cetak';
import { cetakPelat, HITAM, MERAH, muatFoto, sumberFoto, sumberInisial } from './halftone';

/* Pembuka: tamu menyablon posternya sendiri. Tarikan rakel pertama mencetak pelat merah, tarikan kedua
   pelat hitam. Posisi rakel ditulis langsung ke variabel CSS, jadi menarik tidak merender ulang React. */

type Props = {
  judul: DataJudul; tanggal: string; tempat: string; foto: string | null;
  tamu: string | null; jadi: boolean; onSuara: () => void; onJadi: () => void;
};

function Isi({ judul, tanggal, tempat, utama }: Pick<Props, 'judul' | 'tanggal' | 'tempat'> & { utama: boolean }) {
  const satu = barisNama(judul.nama1);
  const dua = barisNama(judul.nama2);
  const { lebar, baris } = ukuranNama(satu, dua);
  const Nama = utama ? 'h1' : 'div';
  return (
    <div className="sn-isi">
      <p className="sn-tagline">{judul.tagline}</p>
      <Nama className="sn-nama" style={{ '--lebar': lebar, '--baris': baris } as CSSProperties}>
        {satu.map((b) => <span key={b}>{b} </span>)}
        {dua.map((b, i) => <span key={b}>{i === 0 ? <i>&amp; </i> : null}{b} </span>)}
      </Nama>
      <p className="sn-kaki-poster"><b>{tanggal || 'Tanggal segera diumumkan'}</b>{tempat ? <span>{tempat}</span> : null}</p>
    </div>
  );
}

export default function Poster({ judul, tanggal, tempat, foto, tamu, jadi, onSuara, onJadi }: Props) {
  const lembar = useRef<HTMLDivElement>(null);
  const rakel = useRef<HTMLDivElement>(null);
  const maju = useRef(0);
  const seret = useRef<{ y: number; dari: number; pindah: boolean } | null>(null);
  const animasi = useRef(0);
  const jeda = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [tahap, setTahap] = useState<0 | 1 | 2>(0);
  const [angkat, setAngkat] = useState(false);
  const kini = jadi ? 2 : tahap;

  /* Raster kedua pelat; diulang hanya bila lebarnya berubah. */
  useEffect(() => {
    const el = lembar.current;
    if (!el) return;
    let batal = false;
    let lebar = 0;
    const cetak = async () => {
      const [merah, hitam] = el.querySelectorAll('canvas');
      const skala = Math.min(1.75, window.devicePixelRatio || 1);
      const w = Math.round(el.clientWidth * skala);
      const h = Math.round(el.clientHeight * skala);
      const sel = 3.8 * skala;
      /* Foto memudar tepat di atas tulisan, setinggi apa pun nama yang tercetak. */
      const batas = (el.querySelector<HTMLElement>('.sn-isi')?.offsetTop ?? el.clientHeight * 0.65) / el.clientHeight + 0.015;
      const pudar = (y: number) => Math.min(1, Math.max(0, (batas - y) / 0.17));
      const g = foto ? await muatFoto(foto) : null;
      const awal = (n: string) => n.trim().charAt(0).toUpperCase() || '&';
      const r = Math.min(w * 0.36, h * batas * 0.36);
      const s1 = g ? sumberFoto(g, w, h, Math.round(h * batas)) : await sumberInisial(awal(judul.nama1), w, h, w * 0.4, h * batas * 0.42, r, 1);
      const s2 = g ? s1 : await sumberInisial(awal(judul.nama2), w, h, w * 0.68, h * batas * 0.68, r * 0.8, -1);
      if (batal) return;
      cetakPelat(s1, merah, { warna: MERAH, sudut: 15, sel, tinta: tintaMerah, pudar: g ? pudar : undefined, rata: Boolean(g) });
      cetakPelat(s2, hitam, { warna: HITAM, sudut: 45, sel, tinta: tintaHitam, pudar: g ? pudar : undefined, rata: Boolean(g) });
    };
    const ukur = new ResizeObserver(() => {
      if (Math.abs(el.clientWidth - lebar) < 2) return;
      lebar = el.clientWidth;
      void cetak();
    });
    ukur.observe(el);
    return () => { batal = true; ukur.disconnect(); };
  }, [foto, judul.nama1, judul.nama2]);

  const pasang = useCallback((p: number) => {
    const el = lembar.current;
    const t = rakel.current?.offsetHeight ?? 0;
    maju.current = p;
    el?.style.setProperty('--y', `${p === 0 ? 0 : t + p * (el.clientHeight - t)}px`);
    el?.style.setProperty('--r', `${p * ((el?.clientHeight ?? 0) - t)}px`);
  }, []);

  useEffect(() => () => { cancelAnimationFrame(animasi.current); if (jeda.current) clearTimeout(jeda.current); }, []);

  const selesaikan = (ke: 0 | 1 | 2, terus: boolean) => {
    if (ke === 2) return;
    onSuara();
    const dari = maju.current;
    const lama = kurangiGerak() ? 1 : 250 + 850 * (1 - dari);
    let mulai = 0;
    setAngkat(true);
    const langkah = (t: number) => {
      mulai ||= t;
      const k = Math.min(1, Math.max(0, (t - mulai) / lama));
      pasang(Math.max(maju.current, dari + (1 - dari) * (1 - (1 - k) ** 2)));
      if (k < 1) { suaraGesek(); animasi.current = requestAnimationFrame(langkah); return; }
      suaraAngkat();
      getar(18);
      jeda.current = setTimeout(() => {
        const lanjut = (ke + 1) as 1 | 2;
        /* Tahap harus terpasang dulu; kalau rakel kembali lebih dulu, pelat yang sudah jadi berkedip hilang. */
        flushSync(() => { setTahap(lanjut); setAngkat(false); });
        pasang(0);
        if (lanjut === 2) onJadi();
        else if (terus) jeda.current = setTimeout(() => selesaikan(1, true), kurangiGerak() ? 0 : 420);
      }, kurangiGerak() ? 0 : 320);
    };
    animasi.current = requestAnimationFrame(langkah);
  };

  const turun = (e: PointerEvent<HTMLDivElement>) => {
    if (kini === 2 || angkat || (e.target as HTMLElement).closest('button')) return;
    siapkanBunyi();
    seret.current = { y: e.clientY, dari: maju.current, pindah: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const geser = (e: PointerEvent<HTMLDivElement>) => {
    const s = seret.current;
    const el = lembar.current;
    if (!s || !el) return;
    const d = e.clientY - s.y;
    if (Math.abs(d) > 6) s.pindah = true;
    if (!s.pindah) return;
    const p = tarik(maju.current, s.dari, d, el.clientHeight - (rakel.current?.offsetHeight ?? 0));
    if (p > maju.current) { pasang(p); suaraGesek(); }
  };
  const lepas = () => {
    const s = seret.current;
    seret.current = null;
    if (s && (!s.pindah || maju.current > 0.6)) selesaikan(tahap, false);
  };

  const isi = { judul, tanggal, tempat };
  return (
    <section className="sn-poster" aria-label="Poster undangan" data-tahap={kini} data-angkat={angkat || undefined}>
      <div className="sn-lembar" ref={lembar} onPointerDown={turun} onPointerMove={geser} onPointerUp={lepas} onPointerCancel={() => { seret.current = null; }}>
        <div className="sn-pelat sn-merah" aria-hidden="true"><canvas /><Isi {...isi} utama={false} /></div>
        <div className="sn-pelat sn-hitam"><canvas aria-hidden="true" /><Isi {...isi} utama /></div>
        {kini === 2 ? (
          tamu ? <p className={`sn-label${tamu.length > 26 ? ' sn-panjang' : ''}`}>Untuk <b>{tamu}</b></p> : null
        ) : (
          <>
            {kini === 0 ? (
              <div className="sn-kosong">
                <p>Undangan untuk</p>
                <p className={`sn-kepada${(tamu?.length ?? 0) > 22 ? ' sn-panjang' : ''}`}>{tamu || 'Anda'}</p>
                <p>Posternya belum dicetak. Tarik rakel ke bawah, dua kali.</p>
              </div>
            ) : null}
            <div className="sn-rakel" ref={rakel} aria-hidden="true">
              <div>{kini === 0 ? 'Tarik ke bawah' : 'Sekali lagi, tinta hitam'}<svg viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" /></svg></div>
            </div>
            <button className="sn-tombol sn-lewati" type="button" disabled={angkat} onClick={() => selesaikan(tahap, true)}>Cetak untuk saya</button>
          </>
        )}
      </div>
    </section>
  );
}
