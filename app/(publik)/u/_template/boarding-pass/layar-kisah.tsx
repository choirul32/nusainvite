'use client';

import { useRef, useState } from 'react';
import type { LayarProps } from './tipe';

/* Layar 3: buku catatan perjalanan (kisah) dan tumpukan kartu pos (galeri).
   Kartu pos punya geserannya sendiri, jadi pointer tidak diteruskan ke korsel. */
export default function LayarKisah({ v }: LayarProps) {
  const { acara, foto, setFoto } = v;
  const adaKisah = acara.kisah.length > 0;
  const adaGaleri = foto.galeri.length > 0;

  return (
    <article className={`lv-kisah${adaKisah && adaGaleri ? '' : ' lv-kisah-satu'}`}>
      {adaKisah && (
        <section className="lv-log">
          <h2 className="lv-judul-kecil">Catatan perjalanan</h2>
          <ol className="lv-gulir">
            {acara.kisah.map((k, i) => (
              <li key={`${k.tahun}-${i}`}>
                <span className="lv-ketik lv-log-tahun">{k.tahun || '–'}</span>
                <div>
                  <h3>{k.judul}</h3>
                  {k.teks && <p className="lv-teks">{k.teks}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
      {adaGaleri && <KartuPos galeri={foto.galeri} keterangan={acara.galeriKeterangan} buka={setFoto} />}
    </article>
  );
}

function KartuPos({ galeri, keterangan, buka }: {
  galeri: string[];
  keterangan: string[];
  buka: (i: number, asal: { x: number; y: number; width: number; height: number }) => void;
}) {
  const [atas, setAtas] = useState(0);
  const awalX = useRef<number | null>(null);
  const jumlah = galeri.length;
  const pindah = (arah: number) => setAtas((n) => (n + arah + jumlah) % jumlah);

  return (
    <section className="lv-pos" aria-label="Galeri kartu pos">
      <div
        className="lv-pos-tumpukan"
        onPointerDown={(e) => { e.stopPropagation(); awalX.current = e.clientX; }}
        onPointerUp={(e) => {
          const dx = awalX.current === null ? 0 : e.clientX - awalX.current;
          awalX.current = null;
          if (Math.abs(dx) > 36 && jumlah > 1) pindah(dx < 0 ? 1 : -1);
        }}
        onPointerCancel={() => { awalX.current = null; }}
      >
        {galeri.map((src, i) => {
          const urut = (i - atas + jumlah) % jumlah;
          const judul = keterangan[i] || `Momen ${i + 1}`;
          return (
            <figure key={`${src}-${i}`} className="lv-pos-kartu" data-urut={Math.min(urut, 3)} aria-hidden={urut !== 0} inert={urut !== 0}>
              <button
                type="button"
                aria-label={`Perbesar: ${judul}`}
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  buka(i, { x: r.x, y: r.y, width: r.width, height: r.height });
                }}
              >
                <img src={src} alt={judul} loading={i < 2 ? 'eager' : 'lazy'} decoding="async" draggable={false} />
              </button>
              <figcaption>{judul}</figcaption>
              <span className="lv-perangko" aria-hidden>♥<small>LOVE AIR</small></span>
            </figure>
          );
        })}
      </div>
      {jumlah > 1 && (
        <div className="lv-pos-navigasi">
          <button type="button" className="lv-panah" onClick={() => pindah(-1)} aria-label="Kartu pos sebelumnya">‹</button>
          <span className="lv-ketik" aria-live="polite">{atas + 1}/{jumlah}</span>
          <button type="button" className="lv-panah" onClick={() => pindah(1)} aria-label="Kartu pos berikutnya">›</button>
        </div>
      )}
    </section>
  );
}
