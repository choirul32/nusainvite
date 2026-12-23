'use client';

import { useRef, useState } from 'react';
import { IkonPesawatIsi } from './ikon';
import type { Konteks } from './tipe';

/* Pintu masuk: dinding kabin dengan jendela bertirai.
   1) minta layar penuh + mendatar, 2) tarik tirai (atau ketuk tombol) untuk membuka.

   Kalau peramban menolak layar penuh (iPhone, sebagian webview), tamu tetap diberi
   tombol "Lanjut tegak saja" supaya tidak terkunci di sini. */
export default function PintuMasuk({
  v, potret, siap, bisaPenuh, penuhAktif, pesanMode, terbuka, bukaTirai, mintaPenuh,
}: {
  v: Konteks;
  potret: boolean;
  siap: boolean;
  bisaPenuh: boolean;
  penuhAktif: boolean;
  pesanMode: string;
  terbuka: boolean;
  bukaTirai: () => void;
  mintaPenuh: () => void;
}) {
  const { acara, guest, nama, foto } = v;
  const jendela = useRef<HTMLDivElement>(null);
  const awalY = useRef<number | null>(null);
  /* Persen tirai yang sudah terangkat selama ditarik jari. */
  const [angkat, setAngkat] = useState(0);
  const bisaBuka = siap || !bisaPenuh;
  /* Nama panjang mengecilkan judul supaya tidak patah di tengah kata. */
  const hurufTerpanjang = Math.max(...nama.split(/\s+/).map((k) => k.length));

  const hitung = (y: number) => {
    const tinggi = jendela.current?.clientHeight || 1;
    return Math.max(0, Math.min(100, (((awalY.current ?? y) - y) / tinggi) * 100));
  };
  const lepas = (y: number) => {
    if (awalY.current === null) return;
    const jarak = hitung(y);
    awalY.current = null;
    setAngkat(0);
    if (jarak > 30) bukaTirai();
  };

  return (
    <div className={`lv-pintu${terbuka ? ' lv-pintu-buka' : ''}`}>
      <div className="lv-kabin" aria-hidden>
        <div className="lv-bingkai">
          <div className="lv-jendela" ref={jendela}>
            <img
              className={foto.sampul ? 'lv-pandang lv-pandang-foto' : 'lv-pandang'}
              src={foto.sampul ?? '/boarding-pass/gambar/senja.webp'}
              alt=""
              draggable={false}
            />
            {!foto.sampul && <span className="lv-pandang-nama">{nama}</span>}
            <div
              className={`lv-tirai${bisaBuka ? ' lv-tirai-siap' : ''}${angkat > 0 ? ' lv-tirai-tarik' : ''}`}
              style={terbuka ? undefined : { transform: `translateY(${-angkat}%)` }}
              onPointerDown={(e) => {
                if (!bisaBuka || terbuka) return;
                awalY.current = e.clientY;
                e.currentTarget.setPointerCapture?.(e.pointerId);
              }}
              onPointerMove={(e) => { if (awalY.current !== null) setAngkat(hitung(e.clientY)); }}
              onPointerUp={(e) => lepas(e.clientY)}
              onPointerCancel={() => { awalY.current = null; setAngkat(0); }}
            >
              <span className="lv-tirai-lencana"><IkonPesawatIsi size={26} /></span>
              <span className="lv-tirai-gagang" />
            </div>
          </div>
        </div>
      </div>

      <div className="lv-sambut">
        <p className="lv-merek"><IkonPesawatIsi size={18} /> Love Airlines</p>
        <p className="lv-label">{acara.tagline || 'Undangan pernikahan'}</p>
        <h1 className="lv-judul" style={{ '--huruf': hurufTerpanjang } as React.CSSProperties}>{nama}</h1>
        {/* Undangan umum tidak punya nama tamu; jangan tampilkan kotak kosong. */}
        {guest.nama && (
          <p className="lv-penumpang"><span className="lv-label">Kepada penumpang</span><strong>{guest.nama}</strong></p>
        )}

        {siap ? (
          <>
            <button type="button" className="lv-tombol lv-tombol-isi" onClick={bukaTirai} disabled={terbuka}>Buka tirai jendela</button>
            <p className="lv-catatan">Ketuk tombol, atau tarik tirainya ke atas.</p>
          </>
        ) : bisaPenuh ? (
          <>
            <button type="button" className="lv-tombol lv-tombol-isi" onClick={mintaPenuh}>
              {penuhAktif ? 'Putar HP-mu mendatar' : 'Mode mendatar & layar penuh'}
            </button>
            <p className="lv-catatan">
              {potret ? 'Undangan ini dibaca mendatar. Tirai bisa dibuka setelah layar penuh.' : 'Tirai bisa dibuka setelah layar penuh.'}
            </p>
          </>
        ) : (
          <>
            <p className="lv-catatan"><strong>Putar HP-mu mendatar.</strong> Matikan kunci rotasi bila layar tidak ikut berputar.</p>
            <button type="button" className="lv-tombol lv-tombol-isi" onClick={bukaTirai} disabled={terbuka}>Lanjut tegak saja</button>
          </>
        )}
        {pesanMode && <p className="lv-catatan" role="status">{pesanMode}</p>}
      </div>
    </div>
  );
}
