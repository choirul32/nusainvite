'use client';

import { IkonPesawat } from './ikon';
import type { Konteks } from './tipe';

/* Pintu masuk dua langkah (port dari biru-senja v5):
   1) minta layar penuh + kunci mendatar,
   2) baru muncul tombol "Buka undangan".

   Kalau peramban menolak/tidak mendukung layar penuh (iPhone, sebagian webview),
   tombol buka langsung ditampilkan agar tamu tidak terkunci di pintu masuk. */
export default function PintuMasuk({
  v, potret, siap, bisaPenuh, penuhAktif, pesanMode, bukaUndangan, mintaPenuh, urlFoto,
}: {
  v: Konteks;
  potret: boolean;
  siap: boolean;
  bisaPenuh: boolean;
  penuhAktif: boolean;
  pesanMode: string;
  bukaUndangan: () => void;
  mintaPenuh: () => void;
  urlFoto: (slot: string) => string;
}) {
  const { acara, guest, nama } = v;

  const gayaTombol = { padding: '13px 26px', fontSize: 13, marginTop: 6 } as React.CSSProperties;

  return (
    <div className="tb-buka">
      {acara.fotoSampul && <img className="tb-buka-foto" src={urlFoto('sampul')} alt="" />}
      {/* Tagline milik pemilik undangan ("The Wedding of", dst). Label bawaan hanya
          dipakai bila kolomnya kosong, supaya isian dashboard tidak "hilang" di sampul. */}
      <span className="tb-buka-eyebrow">{acara.tagline || 'Undangan pernikahan'}</span>
      <h1 className="tb-display tb-buka-nama">{nama}</h1>
      {/* Undangan umum (tanpa tautan pribadi) tidak punya nama tamu; kotak kosong
          "Kepada" hanya terlihat seperti data yang gagal dimuat. */}
      {guest.nama ? (
        <div className="tb-buka-tamu">
          <span className="tb-kepada-label">Kepada</span>
          <strong>{guest.nama}</strong>
        </div>
      ) : null}

      <div className="tb-buka-aksi">
        {siap ? (
          <button type="button" className="tb-tombol tb-tombol-isi tb-buka-tombol" style={gayaTombol} onClick={bukaUndangan}>
            <IkonPesawat size={14} /> Buka undangan
          </button>
        ) : bisaPenuh ? (
          <>
            <button type="button" className="tb-tombol tb-tombol-isi tb-buka-tombol" style={gayaTombol} onClick={mintaPenuh}>
              <IkonPesawat size={14} /> {penuhAktif ? 'Putar HP-mu mendatar' : 'Mode mendatar & layar penuh'}
            </button>
            <p className="tb-buka-catatan">Tombol buka undangan muncul setelah layar mendatar dan penuh.</p>
          </>
        ) : (
          <>
            <p className="tb-putar-judul">Putar HP-mu mendatar</p>
            <p className="tb-buka-catatan">Matikan kunci rotasi bila layar tidak ikut berputar.</p>
            <button type="button" className="tb-tombol tb-tombol-isi tb-buka-tombol" style={gayaTombol} onClick={bukaUndangan}>
              <IkonPesawat size={14} /> Lanjut tegak saja
            </button>
          </>
        )}
      </div>

      {pesanMode && <p className="tb-buka-catatan">{pesanMode}</p>}
      {potret && bisaPenuh && !siap ? (
        <p className="tb-buka-catatan">Undangan ini paling enak dibaca mendatar.</p>
      ) : null}
    </div>
  );
}
