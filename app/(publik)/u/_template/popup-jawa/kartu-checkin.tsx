/* Kartu check-in sesudah konfirmasi hadir: QR tamu (bila sudah ada), ringkasan, dan kode. */

export type Ringkasan = { nama: string; jumlah: number; sesi: string };

type Props = { ringkas: Ringkasan; qrUrl: string | null; kode: string };

export default function KartuCheckin({ ringkas, qrUrl, kode }: Props) {
  return (
    <article className="pj-checkin" aria-label="Kartu check-in">
      {qrUrl ? (
        <div className="pj-qr">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qrUrl} alt="Kode QR check-in tamu" width={96} height={96} />
        </div>
      ) : null}
      <div>
        <small>Kartu check-in</small>
        <b>{ringkas.nama} ({ringkas.jumlah} orang)</b>
        <span>{ringkas.sesi}</span>
        <code>ID: {kode}</code>
      </div>
    </article>
  );
}
