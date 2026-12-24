import { CatatanAcara, FotoOrang, Kutipan, TautanAcara, TeksOrang, TeksSesi } from '../adat/umum';
import { kataTerpanjang } from '../bunga/rangkai';
import type { DataAcara, DataKisah, DataKutipan, DataOrang } from '../popup-jawa/tipe';
import { GANTUNG } from './aset';
import { Jendela, LAUT, MAWAR, Mawar, PAGI } from './kaca';
import { lengkung } from './pola';
import { Ambang, Nyala } from './pulau';

/** Lembar berhias tepi emas dengan surya geometris di kepalanya. */
export function Lembar({ d }: { d: DataKutipan }) {
  return (
    <div className="gc-lembar">
      <svg className="gc-surya" viewBox="-104 -104 208 208" aria-hidden="true"><Mawar n={12} w={['#0f7a5e', '#1f4f9a', '#fbe9b8', '#d98a2b', '#0f7a5e']} timah="#b98a34" tebal={2.6} /></svg>
      <Kutipan d={d} />
      <i className="gc-kilau" aria-hidden="true" />
    </div>
  );
}

const Bingkai = ({ t }: { t: number }) => (
  <svg className="gc-rangka" viewBox="-5 -5 110 175" aria-hidden="true"><path d={lengkung(100, 165, t)} fill="none" stroke="#b98a34" strokeWidth="7" /><path d={lengkung(100, 165, t)} fill="none" stroke="#fdf6e3" strokeWidth="4.4" /><path d={lengkung(100, 165, t)} fill="none" stroke="#0f7a5e" strokeWidth="2" strokeDasharray="4 3" /></svg>
);

/** Dua lengkung berdampingan. Nama yang katanya panjang tidak muat di setengah layar HP, jadi disusun ke bawah. */
export function Mempelai({ d }: { d: [DataOrang, DataOrang] }) {
  return (
    <div className={`gc-pasangan${d.some((o) => kataTerpanjang(o.nama) > 11) ? ' gc-bersusun' : ''}`}>
      {d.map((o, i) => (
        <article key={i} className="ad-muncul">
          <div className={`gc-relung${o.foto ? '' : ' gc-tanpa-foto'}`}>
            <div className="gc-relung-isi">
              {o.foto ? null : <svg viewBox="-104 -104 208 208" aria-hidden="true"><Mawar n={i ? 8 : 12} w={i ? LAUT : PAGI} /><circle r="47" fill="#fdf6e3" stroke="#b98a34" strokeWidth="3" /></svg>}
              <FotoOrang o={o} />
            </div>
            <Bingkai t={70} />
          </div>
          <TeksOrang o={o} />
        </article>
      ))}
    </div>
  );
}

/** Tiap sesi satu pintu lengkung; tulisannya sudah ada di baliknya dan pintunya terbuka saat terlihat. */
export function Acara({ d }: { d: DataAcara }) {
  return (
    <>
      <ul className="gc-acara">
        {d.sesi.map((s) => (
          <li key={s.id} className="ad-muncul">
            <Ambang>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="gc-ambang-lampu" src={GANTUNG[2].src} alt="" width={GANTUNG[2].w} height={GANTUNG[2].h} loading="lazy" draggable={false} />
              <TeksSesi s={s} />
            </Ambang>
          </li>
        ))}
      </ul>
      <TautanAcara d={d} />
      <CatatanAcara d={d} />
    </>
  );
}

const RAGAM = [{ n: 12, w: PAGI }, { n: 8, w: LAUT }, { n: 10, w: MAWAR }, { n: 16, w: PAGI }];
/** Kisah: tiap momen satu jendela kaca patri yang menyala mengikuti guliran. */
export function Kisah({ kisah }: { kisah: DataKisah[] }) {
  return (
    <ol className="gc-kisah">
      {kisah.map((k, i) => {
        const r = RAGAM[i % RAGAM.length];
        return (
          <li key={i} className="ad-muncul">
            <Nyala><Jendela id={`gc-j${i}`} n={r.n} w={r.w} /></Nyala>
            <div>{k.tahun ? <b className="gc-tahun">{k.tahun}</b> : null}<h3>{k.judul}</h3><p>{k.teks}</p></div>
          </li>
        );
      })}
    </ol>
  );
}
