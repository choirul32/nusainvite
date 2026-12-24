/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from 'react';
import Rumpun from '../adat/rumpun';
import { CatatanAcara, FotoOrang, TautanAcara, TeksOrang, urut } from '../adat/umum';
import TombolKalender from '../bunga/kalender';
import type { DataAcara, DataKisah, DataOrang } from '../popup-jawa/tipe';
import { CANDI, DAHAN, DAUN_KANAN, DAUN_KIRI, KALUNG, KALUNG_KIRI, PENJOR } from './aset';
import Kuncup from './kuncup';

/* Bagian statis Taman Jepun (server component). */

/** Semak di batas dua bagian: menutup sambungan warna dan berayun dari pangkalnya. */
export function Semak({ sisi = 'dua' }: { sisi?: 'kiri' | 'kanan' | 'dua' }) {
  return (
    <div className="tj-semak" aria-hidden="true">
      {sisi !== 'kanan' ? <i className="tj-semak-kiri"><img src={DAUN_KIRI.src} alt="" width={DAUN_KIRI.w} height={DAUN_KIRI.h} loading="lazy" draggable={false} /></i> : null}
      {sisi !== 'kiri' ? <i className="tj-semak-kanan"><img src={DAUN_KANAN.src} alt="" width={DAUN_KANAN.w} height={DAUN_KANAN.h} loading="lazy" draggable={false} /></i> : null}
    </div>
  );
}

export function Mempelai({ orang }: { orang: [DataOrang, DataOrang] }) {
  return (
    <div className="tj-pasangan">
      {orang.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className="tj-lengkung">
            <img className="tj-ranting" src={DAHAN.src} alt="" width={DAHAN.w} height={DAHAN.h} loading="lazy" draggable={false} />
            <div><FotoOrang o={o} /></div>
            <Rumpun helai={i === 0 ? KALUNG : KALUNG_KIRI} kelas="tj-kalung" jeda={140} mulai={500} />
          </div>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Tiap sesi seikat daun lontar: satu bilah satu keterangan, terurai dari atas seperti krei. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="tj-ikat">
        {d.sesi.map((s) => {
          const isi = [<h3 key="n">{s.nama}</h3>, <p key="j" className="ad-jam">{s.jam}</p>, <p key="t">{s.tanggal}</p>, s.lokasi ? <p key="l">{s.lokasi}</p> : null, <TombolKalender key="k" s={s} kelas="ad-tautan" kelasGalat="ad-status ad-galat" />].filter(Boolean);
          return (
            <li key={s.id} className="ad-muncul">
              {isi.map((x, i) => <div key={i} className="tj-bilah" style={urut(i)}>{x}</div>)}
            </li>
          );
        })}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

/** Penjor berdiri di tepi selama momen kisah digulir; jepun di tiap momen mekar saat muncul. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <div className="tj-kisah">
      <ol>
        {kisah.map((k, i) => (
          <li key={i} className="ad-muncul">
            <Kuncup />
            {k.tahun ? <p className="tj-tahun">{k.tahun}</p> : null}
            <h3>{k.judul}</h3>
            {k.teks ? <p>{k.teks}</p> : null}
          </li>
        ))}
      </ol>
      <div className="tj-tiang" aria-hidden="true"><img src={PENJOR.src} alt="" width={PENJOR.w} height={PENJOR.h} loading="lazy" draggable={false} /></div>
    </div>
  );
}

const KUNANG = Array.from({ length: 14 }, (_, i) => ({ '--x': `${(i * 37 + 9) % 96}%`, '--y': `${26 + ((i * 53) % 66)}%`, '--lama': `${3.2 + ((i * 7) % 24) / 10}s`, '--tunda': `${-((i * 11) % 40) / 10}s` }) as CSSProperties);

/** Dua belahan menara bertemu kembali, lalu jepun mekar di sambungannya. */
export function GerbangBertemu() {
  return (
    <div className="tj-temu ad-muncul" aria-hidden="true">
      {KUNANG.map((k, i) => <i key={i} className="tj-kunang" style={k} />)}
      <img className="tj-temu-kiri" src={CANDI.src} alt="" width={CANDI.w} height={CANDI.h} loading="lazy" draggable={false} />
      <img className="tj-temu-kanan" src={CANDI.src} alt="" width={CANDI.w} height={CANDI.h} loading="lazy" draggable={false} />
      <Kuncup />
    </div>
  );
}
