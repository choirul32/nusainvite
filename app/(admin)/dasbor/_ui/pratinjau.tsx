'use client';

import { useState } from 'react';

/* Dropdown template: opsi hanya nama; deskripsi template terpilih tampil di bawahnya. */
export function PilihTemplate({ templates, awal, gaya }: {
  templates: { kode: string; nama: string; deskripsi?: string | null }[]; awal: string; gaya?: React.CSSProperties;
}) {
  const [kode, setKode] = useState(awal);
  const dipilih = templates.find((t) => t.kode === kode);
  return (
    <>
      <select id="templateKode" name="templateKode" style={gaya} value={kode} onChange={(e) => setKode(e.target.value)}>
        {templates.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
      </select>
      {dipilih?.deskripsi ? <p style={{ fontSize: 12.5, color: '#55617A', margin: '6px 0 0', lineHeight: 1.5 }}>{dipilih.deskripsi}</p> : null}
    </>
  );
}
