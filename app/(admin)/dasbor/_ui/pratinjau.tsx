'use client';

import { useState } from 'react';

/* Dropdown template: opsi hanya nama; deskripsi template terpilih tampil di bawahnya. */
export function PilihTemplate({ templates, awal, className }: {
  templates: { kode: string; nama: string; deskripsi?: string | null }[]; awal: string; className?: string;
}) {
  const [kode, setKode] = useState(awal);
  const dipilih = templates.find((t) => t.kode === kode);
  return (
    <>
      <select id="templateKode" name="templateKode" className={className} value={kode} onChange={(e) => setKode(e.target.value)}>
        {templates.map((t) => <option key={t.kode} value={t.kode}>{t.nama}</option>)}
      </select>
      {dipilih?.deskripsi ? <p className="mt-1.5 text-[13px] leading-normal text-muted-foreground">{dipilih.deskripsi}</p> : null}
    </>
  );
}
