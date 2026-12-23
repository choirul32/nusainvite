import { barisPaspor, namaMempelai } from './teks';
import type { LayarProps } from './tipe';

/* Layar 2: paspor terbuka, satu halaman per mempelai dengan foto besar. */
export default function LayarPaspor({ v }: LayarProps) {
  const { acara, foto } = v;
  const orang = [
    { no: 1 as const, m: acara.mempelai1, src: foto.mempelai1 },
    { no: 2 as const, m: acara.mempelai2, src: foto.mempelai2 },
  ].filter((o) => namaMempelai(acara, o.no));

  return (
    <article className="lv-paspor">
      <div className="lv-paspor-buku">
        {orang.map(({ no, m, src }) => {
          const nama = namaMempelai(acara, no);
          return (
            <section className="lv-paspor-lembar" key={no}>
              <div className="lv-paspor-foto">
                {src ? <img src={src} alt={`Foto ${nama}`} /> : (
                  <svg viewBox="0 0 90 120" aria-hidden><rect width="90" height="120" /><circle cx="45" cy="47" r="19" /><path d="M8 120c2-30 17-44 37-44s35 14 37 44z" /></svg>
                )}
              </div>
              <div className="lv-paspor-data">
                <span className="lv-label">Name</span>
                <h2 className="lv-judul-kecil">{nama}</h2>
                {m.ortu && <><span className="lv-label">Family</span><p className="lv-teks">{m.ortu}</p></>}
                {m.ig && <><span className="lv-label">Instagram</span><p className="lv-teks">{m.ig}</p></>}
              </div>
              <span className="lv-paspor-cap" aria-hidden>{no === 1 ? 'Siap terbang' : 'Satu tujuan'}</span>
              <code className="lv-mrz" aria-hidden>{barisPaspor(nama)}</code>
            </section>
          );
        })}
      </div>
      {acara.quoteTeks && (
        <blockquote className="lv-kutipan">
          <p>{acara.quoteTeks}</p>
          {acara.quoteSumber && <cite>{acara.quoteSumber}</cite>}
        </blockquote>
      )}
    </article>
  );
}
