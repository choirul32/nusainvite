import type { Ref } from 'react';

/* Kartu check-in sesudah balasan terkirim: QR tamu (bila sudah ada), ringkasan, dan cap "TERBALAS". */

export type Ringkasan = { nama: string; jumlah: number; sesi: string };

type Props = {
  ringkas: Ringkasan;
  qrUrl: string | null;
  kode: string;
  anim: 'datang' | 'tetap';
  bolehUbah: boolean;
  onUbah: () => void;
  refKartu: Ref<HTMLDivElement>;
};

export default function KartuCheckin({ ringkas, qrUrl, kode, anim, bolehUbah, onUbah, refKartu }: Props) {
  return (
    <div className={`sc-terkirim sc-${anim}`} tabIndex={-1} ref={refKartu}>
      <p className="sc-judul-kecil">Surat balasan terkirim</p>
      <p>Terima kasih. Simpan kartu check-in ini untuk hari H.</p>
      <article className={`sc-sobekan${qrUrl ? '' : ' sc-tanpa-qr'}`}>
        <span className="sc-cap-terbalas" aria-hidden="true">TERBALAS</span>
        {qrUrl ? (
          <div className="sc-qr">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={qrUrl} alt="Kode QR check-in tamu" width={70} height={70} />
          </div>
        ) : null}
        <div>
          <small>Kartu Check-in</small>
          <b>{ringkas.nama} ({ringkas.jumlah} orang)</b>
          <span>{ringkas.sesi}</span>
          <code>ID: {kode}</code>
        </div>
      </article>
      {bolehUbah ? <button className="sc-btn sc-btn-garis" type="button" onClick={onUbah}>Ubah balasan</button> : null}
    </div>
  );
}
