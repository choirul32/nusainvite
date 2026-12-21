import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { teksNomorMeja } from '../layar';
import { Pembatas, Kepala, Kartu, Rangkai } from './hias';

function Inisial({ nama }: { nama: string }) {
  return <span className="ca-inisial" aria-hidden>{(nama || '·').trim().charAt(0)}</span>;
}

export function Cover({ p }: { p: UndanganProps }) {
  const meja = teksNomorMeja(p);
  const n1 = p.acara.nama1 || 'Mempelai';
  const n2 = p.acara.nama2 || 'Mempelai';
  return (
    <div className="ca-cover">
      <Rangkai className="ca-rangkai-cover-a" />
      <Rangkai className="ca-rangkai-cover-b" />
      <div className="ca-eyebrow">{p.acara.tagline || 'Undangan Pernikahan'}</div>
      <div className="ca-bingkai">
        <span className="ca-noda" aria-hidden />
        <div className="ca-lengkung ca-lengkung-besar">
          {p.acara.fotoSampul ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={p.tautan.foto('sampul')} alt={`${n1} dan ${n2}`} />
          ) : (
            <span className="ca-monogram" aria-hidden>{n1.charAt(0)}&amp;{n2.charAt(0)}</span>
          )}
        </div>
      </div>
      <h1 className="ca-nama">
        {n1}
        <span className="ca-dan">&amp;</span>
        {n2}
      </h1>
      {p.sesi[0] ? <p className="ca-tanggal">{p.sesi[0].waktuTeks}</p> : null}
      <Pembatas />
      <p className="ca-kepada">
        Kepada Yth.
        <strong>{p.tamu ? p.tamu.nama : 'Tamu Undangan'}</strong>
        {meja ? <em>{meja}</em> : null}
      </p>
    </div>
  );
}

export function Mempelai({ p }: { p: UndanganProps }) {
  const orang = [
    { profil: p.acara.mempelai1, slot: 'm1', ada: Boolean(p.acara.fotoMempelai1), cadangan: p.acara.nama1 },
    { profil: p.acara.mempelai2, slot: 'm2', ada: Boolean(p.acara.fotoMempelai2), cadangan: p.acara.nama2 },
  ];
  return (
    <Kartu>
      <Kepala judul="Mempelai" sub="Dengan penuh syukur, kami bermaksud menyelenggarakan pernikahan kami." />
      {p.acara.quoteTeks ? (
        <blockquote className="ca-kutipan">
          {p.acara.quoteTeks}
          {p.acara.quoteSumber ? <cite>{p.acara.quoteSumber}</cite> : null}
        </blockquote>
      ) : null}
      <div className="ca-dua">
        {orang.map((o) => (
          <div className="ca-orang" key={o.slot}>
            <div className="ca-lengkung">
              {o.ada ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={p.tautan.foto(o.slot)} alt={o.profil.nama || o.cadangan || 'Mempelai'} loading="lazy" />
              ) : (
                <Inisial nama={o.cadangan || o.profil.nama} />
              )}
            </div>
            <div className="ca-nama-kecil">{o.profil.nama || o.cadangan}</div>
            {o.profil.ortu ? <p className="ca-teks">{o.profil.ortu}</p> : null}
            {o.profil.ig ? (
              <a className="ca-ig" href={`https://instagram.com/${o.profil.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">
                {o.profil.ig}
              </a>
            ) : null}
          </div>
        ))}
      </div>
      {(p.acara.turut ?? []).length > 0 ? (
        <div className="ca-turut">
          <div className="ca-label">Turut mengundang</div>
          {(p.acara.turut ?? []).map((t) => <p className="ca-teks" key={t}>{t}</p>)}
        </div>
      ) : null}
    </Kartu>
  );
}

export function Acara({ p }: { p: UndanganProps }) {
  return (
    <Kartu warna="sage">
      <Kepala judul="Rangkaian Acara" sub="Merupakan kehormatan bagi kami bila Bapak/Ibu/Saudara/i berkenan hadir." />
      <div className="ca-acara">
        {p.sesi.map((s) => (
          <div className="ca-acara-item" key={s.id}>
            <div className="ca-label">{s.nama}</div>
            <div className="ca-acara-waktu">{s.waktuTeks}</div>
            <p className="ca-teks">{s.lokasi || 'Lokasi menyusul'}</p>
            {s.jawaban ? (
              <p className={`ca-teks ${s.jawaban.status === 'hadir' ? 'ca-hadir' : 'ca-absen'}`}>
                {s.jawaban.status === 'hadir' ? `Hadir · ${s.jawaban.jumlah} orang` : 'Tidak bisa hadir'}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="ca-tombol-baris">
        {p.acara.mapsUrl ? <a className="ca-tombol" href={p.acara.mapsUrl} target="_blank" rel="noreferrer noopener">Lihat lokasi</a> : null}
        {p.acara.liveUrl ? <a className="ca-tombol" href={p.acara.liveUrl} target="_blank" rel="noreferrer noopener">Siaran langsung</a> : null}
      </div>
      {p.acara.dresscode ? (
        <div className="ca-catatan">
          <div className="ca-label">Busana</div>
          <p className="ca-teks">{p.acara.dresscode}</p>
        </div>
      ) : null}
      {p.acara.protokol ? <p className="ca-teks ca-catatan">{p.acara.protokol}</p> : null}
      {p.acara.parkir ? <p className="ca-teks ca-catatan">{p.acara.parkir}</p> : null}
    </Kartu>
  );
}

export function Kisah({ p }: { p: UndanganProps }) {
  return (
    <Kartu warna="biru">
      <Kepala judul="Kisah Kami" sub="Perjalanan kecil yang membawa kami sampai di hari ini." />
      <ol className="ca-kisah">
        {(p.acara.kisah ?? []).map((k, i) => (
          <li className="ca-kisah-item" key={`${k.judul}-${i}`}>
            <div className="ca-kisah-tahun">{k.tahun}</div>
            <div className="ca-kisah-judul">{k.judul}</div>
            {k.teks ? <p className="ca-teks">{k.teks}</p> : null}
          </li>
        ))}
      </ol>
    </Kartu>
  );
}
