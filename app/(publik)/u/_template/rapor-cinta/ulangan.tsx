'use client';

import { useEffect, useRef, useState } from 'react';
import { getar } from '../popup-jawa/gerak';
import { nilaiHuruf, type Soal } from './data';
import { Halaman, Stabilo } from './umum';

/* Ulangan harian: soal pilihan ganda dari data dasbor. Jawaban dicap BENAR/ULANG, lalu nilai huruf. */

export default function Ulangan({ soal }: { soal: Soal[] }) {
  const [no, setNo] = useState(0);
  const [benar, setBenar] = useState(0);
  const [jawab, setJawab] = useState<number | null>(null);
  const jeda = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(jeda.current), []);

  const s = soal[no];
  const pilih = (i: number) => {
    if (jawab !== null) return;
    setJawab(i);
    getar(i === s.jawab ? 12 : [20, 40, 20]);
    if (i === s.jawab) setBenar(benar + 1);
    jeda.current = setTimeout(() => { setJawab(null); setNo(no + 1); }, 1500);
  };
  const tepat = jawab !== null && jawab === s.jawab;

  return (
    <Halaman id="ulangan" label="Ulangan Harian" judul={<>Seberapa <Stabilo>kenal</Stabilo> kami?</>}>
      {s ? (
        <div className="rc-kuis">
          <div className="rc-bingkai">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.gambar} alt="" width={600} height={600} loading="lazy" />
            <span>Soal {no + 1} dari {soal.length}</span>
            <span className={`rc-cap${jawab === null ? '' : ` rc-tampil ${tepat ? 'rc-benar' : 'rc-salah'}`}`} role="status">
              {jawab === null ? '' : tepat ? 'BENAR!' : 'ULANG!'}
            </span>
          </div>
          <p className="rc-soal">{s.teks}</p>
          <div className="rc-pilihan">
            {s.pilihan.map((p, i) => (
              <button
                key={p} type="button" onClick={() => pilih(i)} aria-disabled={jawab !== null}
                className={`rc-tombol rc-putih${jawab !== null && i === s.jawab ? ' rc-kunci' : ''}`}
              >{p}</button>
            ))}
          </div>
        </div>
      ) : (
        <div className="rc-kuis" role="status">
          <p className="rc-nilai-kuis">Nilai ulanganmu<b>{nilaiHuruf(benar, soal.length)}</b></p>
          <p>{benar === soal.length ? 'Sempurna! Kamu kenal kami dengan baik.' : `Benar ${benar} dari ${soal.length}. Di hari H nanti kita kenalan lagi!`}</p>
          <button className="rc-tombol rc-putih" type="button" onClick={() => { setNo(0); setBenar(0); }}>Ulangi ulangan</button>
        </div>
      )}
    </Halaman>
  );
}
