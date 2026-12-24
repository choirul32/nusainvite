'use client';

import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { kurangiGerak } from '../popup-jawa/gerak';
import { usePembuka } from './akar';
import { Taburan, type OpsiTaburan } from './taburan';

/* Kanvas kelopak jatuh. `mulai`: "main" = sejak pembuka berjalan, "selesai" = setelah isi terbuka,
   "manual" = hanya saat dipanggil lewat ref. */

export type KendaliHujan = { ledak: Taburan['ledak']; mulai: () => void; henti: () => void };
type Props = OpsiTaburan & { mulai?: 'main' | 'selesai' | 'manual'; kelas?: string; ref?: Ref<KendaliHujan> };

export default function HujanBunga({ butir, jumlah, turun, angin, mulai = 'selesai', kelas = '', ref }: Props) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const mesin = useRef<Taburan | null>(null);
  const opsi = useRef<OpsiTaburan>({ butir, jumlah, turun, angin });
  const { fase } = usePembuka();

  useEffect(() => {
    if (!kanvas.current || kurangiGerak()) return;
    const m = new Taburan(kanvas.current, opsi.current);
    mesin.current = m;
    return () => { m.lepas(); mesin.current = null; };
  }, []);

  const jalan = mulai === 'main' ? fase !== 'diam' : mulai === 'selesai' && fase === 'selesai';
  useEffect(() => {
    if (jalan) mesin.current?.mulai();
    else if (mulai !== 'manual') mesin.current?.henti();
  }, [jalan, mulai]);

  useImperativeHandle(ref, () => ({
    ledak: (...a) => mesin.current?.ledak(...a),
    mulai: () => mesin.current?.mulai(),
    henti: () => mesin.current?.henti(),
  }), []);

  return <canvas ref={kanvas} className={`ad-hujan ${kelas}`} aria-hidden="true" />;
}
