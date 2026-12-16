import type { UndanganProps } from '../../../../../lib/undangan-props.ts';
import { teksNomorMeja } from '../layar';
import { Gunungan, Pembatas, Kepala, Kartu } from './hias';

export function Cover({ p }: { p: UndanganProps }) {
  const meja = teksNomorMeja(p);
  return (
    <div className="jw-cover">
      <div className="jw-eyebrow">{p.acara.tagline || 'Undangan Pernikahan'}</div>
      <Gunungan foto={p.acara.fotoSampul ? p.tautan.foto('sampul') : null} />
      <h1 className="jw-nama">
        {p.acara.nama1 || 'Mempelai'}
        <span className="jw-dan">&amp;</span>
        {p.acara.nama2 || 'Mempelai'}
      </h1>
      {p.sesi[0] ? <p className="jw-tanggal">{p.sesi[0].waktuTeks}</p> : null}
      <Pembatas />
      <p className="jw-kepada">
        Sugeng rawuh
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
      <Kepala judul="Mempelai" sub="Dengan memohon rahmat dan ridha-Nya, kami bermaksud menyelenggarakan pernikahan." />
      {p.acara.quoteTeks ? (
        <blockquote className="jw-kutipan">
          {p.acara.quoteTeks}
          {p.acara.quoteSumber ? <cite>{p.acara.quoteSumber}</cite> : null}
        </blockquote>
      ) : null}
      <div className="jw-dua">
        {orang.map((o, i) => (
          <div className="jw-orang" key={o.slot}>
            <div className="jw-lengkung">
              {o.ada ? (
                <img src={p.tautan.foto(o.slot)} alt={o.profil.nama || o.cadangan || 'Mempelai'} loading="lazy" />
              ) : (
                <span className="jw-inisial" aria-hidden>{(o.cadangan || o.profil.nama || '·').trim().charAt(0)}</span>
              )}
            </div>
            <div className="jw-nama-kecil">{o.profil.nama || o.cadangan}</div>
            {o.profil.ortu ? <p className="jw-teks">{o.profil.ortu}</p> : null}
            {o.profil.ig ? (
              <a className="jw-ig" href={`https://instagram.com/${o.profil.ig.replace(/^@/, '')}`} target="_blank" rel="noreferrer noopener">
                {o.profil.ig}
              </a>
            ) : null}
            {i === 0 ? <div className="jw-dan-kecil" aria-hidden>&amp;</div> : null}
          </div>
        ))}
      </div>
      {(p.acara.turut ?? []).length > 0 ? (
        <div className="jw-turut">
          <div className="jw-label">Turut mengundang</div>
          {(p.acara.turut ?? []).map((t) => <p className="jw-teks" key={t}>{t}</p>)}
        </div>
      ) : null}
    </Kartu>
  );
}

export function Acara({ p }: { p: UndanganProps }) {
  return (
    <Kartu>
      <Kepala judul="Rangkaian Acara" sub="Kehadiran Bapak/Ibu/Saudara/i adalah kehormatan bagi kami." />
      <div className="jw-acara">
        {p.sesi.map((s) => (
          <div className="jw-acara-item" key={s.id}>
            <div className="jw-label">{s.nama}</div>
            <div className="jw-acara-waktu">{s.waktuTeks}</div>
            <p className="jw-teks">{s.lokasi || 'Lokasi menyusul'}</p>
            {s.jawaban ? (
              <p className={`jw-teks ${s.jawaban.status === 'hadir' ? 'jw-hadir' : 'jw-absen'}`}>
                {s.jawaban.status === 'hadir' ? `Hadir · ${s.jawaban.jumlah} orang` : 'Tidak bisa hadir'}
              </p>
            ) : null}
          </div>
        ))}
      </div>
      <div className="jw-tombol-baris">
        {p.acara.mapsUrl ? <a className="jw-tombol" href={p.acara.mapsUrl} target="_blank" rel="noreferrer noopener">Arahkan ke lokasi</a> : null}
        {p.acara.liveUrl ? <a className="jw-tombol" href={p.acara.liveUrl} target="_blank" rel="noreferrer noopener">Siaran langsung</a> : null}
      </div>
      {p.acara.dresscode ? (
        <div className="jw-catatan">
          <div className="jw-label">Busana</div>
          <p className="jw-teks">{p.acara.dresscode}</p>
        </div>
      ) : null}
      {p.acara.protokol ? <p className="jw-teks jw-catatan">{p.acara.protokol}</p> : null}
      {p.acara.parkir ? <p className="jw-teks jw-catatan">{p.acara.parkir}</p> : null}
    </Kartu>
  );
}

export function Kisah({ p }: { p: UndanganProps }) {
  return (
    <Kartu>
      <Kepala judul="Lampah Kami" sub="Perjalanan kami sampai di hari ini." />
      <ol className="jw-kisah">
        {(p.acara.kisah ?? []).map((k, i) => (
          <li className="jw-kisah-item" key={`${k.judul}-${i}`}>
            <div className="jw-kisah-tahun">{k.tahun}</div>
            <div className="jw-kisah-judul">{k.judul}</div>
            {k.teks ? <p className="jw-teks">{k.teks}</p> : null}
          </li>
        ))}
      </ol>
    </Kartu>
  );
}
