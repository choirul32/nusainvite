'use client';

import { usePembuka } from '../adat/akar';
import type { DataSampul } from '../popup-jawa/tipe';
import { kendali } from './mahkota';

/* Pembuka: ikat kepala emas menunggu bunganya, nama tamu di bawah lengkungnya. Usapan ditangani
   Mahkota di panggung; di sini hanya teks, sudut sulam, dan tombol cadangan. */
export default function Pintu({ d }: { d: DataSampul }) {
  const { fase } = usePembuka();
  return (
    <div className="mn-pintu">
      <div className="mn-sapa">
        <p>Kepada Yth.</p>
        <strong className={d.tamu.length > 22 ? 'mn-panjang' : undefined}>{d.tamu}</strong>
        <p>Usap melengkung untuk menanam bunga suntiang.</p>
        <button className="ad-tombol ad-utama" type="button" disabled={fase !== 'diam'} onClick={() => kendali.susun()}>Susun suntiangnya</button>
      </div>
    </div>
  );
}
