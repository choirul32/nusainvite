'use client';

import { Ikon } from './umum';
import { useSurat } from './konteks';
import { bagikanUndangan } from './bagikan';

export default function TombolBagikan({ judul }: { judul: string }) {
  const { toast } = useSurat();
  return (
    <button className="sc-btn sc-btn-garis sc-muncul" style={{ marginTop: 30 }} type="button" onClick={() => bagikanUndangan(judul, toast)}>
      <Ikon id="bagi" />Bagikan Undangan
    </button>
  );
}
