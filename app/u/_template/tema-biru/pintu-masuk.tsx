'use client';

import { IkonPesawat } from './ikon';
import type { Konteks } from './tipe';

/* Pintu masuk bertahap: putar HP → tombol Buka → layar penuh mendatar. */
export default function PintuMasuk({
  v, potret, pesanMode, bukaUndangan, masukMendatar, urlFoto,
}: {
  v: Konteks;
  potret: boolean;
  pesanMode: string;
  bukaUndangan: () => void;
  masukMendatar: () => void;
  urlFoto: (slot: string) => string;
}) {
  const { acara, guest, nama } = v;

  return (
    <div className="tb-buka">
      {acara.fotoSampul && <img className="tb-buka-foto" src={urlFoto('sampul')} alt="" />}
      <span className="tb-buka-eyebrow">Undangan pernikahan</span>
      <h1 className="tb-display tb-buka-nama">{nama}</h1>
      <div className="tb-buka-tamu">
        <span className="tb-kepada-label">Kepada</span>
        <strong>{guest.nama}</strong>
      </div>

      {potret ? (
        <div className="tb-putar">
          <svg className="tb-putar-ikon" width="54" height="54" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
            <path d="M10.5 5.2h3" />
          </svg>
          <p className="tb-putar-judul">Putar HP-mu mendatar</p>
          <p className="tb-buka-catatan">Undangan ini dibaca seperti boarding pass: mendatar, lalu layar penuh.</p>
          <button type="button" className="tb-putar-lewati" onClick={bukaUndangan}>
            Lanjut tegak saja
          </button>
        </div>
      ) : (
        <div className="tb-buka-aksi">
          <button type="button" className="tb-tombol tb-tombol-isi tb-buka-tombol" onClick={masukMendatar}>
            <IkonPesawat size={14} /> Buka undangan
          </button>
          <p className="tb-buka-catatan">Layar akan penuh otomatis. Tombol keluar ada di pojok kanan atas.</p>
        </div>
      )}

      {pesanMode && <p className="tb-buka-catatan">{pesanMode}</p>}
    </div>
  );
}
