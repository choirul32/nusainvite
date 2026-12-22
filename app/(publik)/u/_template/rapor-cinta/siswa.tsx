'use client';

import { useState, type CSSProperties } from 'react';
import type { Siswa as DataSiswa } from './data';
import { Halaman, Stabilo } from './umum';

/* Identitas siswa: geser untuk membandingkan ilustrasi masa kecil dengan foto mempelai dari dasbor
   (tanpa foto memakai ilustrasi dewasa). Penggesernya input range, jadi bisa dipakai keyboard. */

function KartuSiswa({ o, awal }: { o: DataSiswa; awal: number }) {
  const [x, setX] = useState(awal);
  return (
    <article className="rc-siswa">
      <div className="rc-geser" style={{ '--x': `${x}%` } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={o.sekarang} alt={o.foto ? `Foto ${o.nama}` : `Ilustrasi ${o.nama}`} width={480} height={600} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rc-dulu" src={o.dulu} alt="" width={480} height={600} />
        <span className="rc-tag rc-kiri">dulu</span><span className="rc-tag rc-kanan">sekarang</span>
        <span className="rc-garis" aria-hidden="true" />
        <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} aria-label={`Bandingkan gambar ${o.nama} dulu dan sekarang`} />
      </div>
      <h3>{o.nama}</h3>
      {o.ortu ? <p className="rc-kecil">{o.ortu}</p> : null}
      {o.ig ? <a className="rc-ig" href={`https://instagram.com/${o.ig}`} target="_blank" rel="noopener noreferrer">@{o.ig}</a> : null}
    </article>
  );
}

export default function Siswa({ siswa }: { siswa: [DataSiswa, DataSiswa] }) {
  return (
    <Halaman id="siswa" label="Identitas Siswa" judul={<>Dari bangku sekolah <Stabilo>sampai pelaminan</Stabilo></>}>
      <p className="rc-kecil rc-pengantar">Geser gambarnya untuk melihat kami dulu dan sekarang.</p>
      <div className="rc-dua-siswa">
        <KartuSiswa o={siswa[0]} awal={50} />
        <KartuSiswa o={siswa[1]} awal={45} />
      </div>
    </Halaman>
  );
}
