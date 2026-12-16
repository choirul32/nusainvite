'use client';

import { useRef, useState } from 'react';

/* Pratinjau draf. HP: tombol membuka layar penuh. Laptop (≥1200px): panel tetap di kanan.
   `versi` berubah setiap draf tersimpan, jadi iframe dimuat ulang setelah Simpan. */
export function Pratinjau({ src, versi }: { src: string; versi: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [buka, setBuka] = useState(false);
  const url = `${src}?v=${encodeURIComponent(versi)}`;
  return (
    <>
      <button type="button" className="ds-tombol ds-tombol-garis ds-pratinjau-buka" onClick={() => { setBuka(true); ref.current?.showModal(); }}>
        Lihat pratinjau
      </button>
      <dialog ref={ref} className="ds-pratinjau-layar" aria-label="Pratinjau undangan" onClose={() => setBuka(false)}>
        <div className="ds-pratinjau-kepala">
          <strong>Pratinjau draf</strong>
          <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Tutup</button>
        </div>
        {buka ? <iframe src={url} title="Pratinjau undangan (layar penuh)" /> : null}
      </dialog>
      <aside className="ds-pratinjau-panel" aria-label="Pratinjau undangan">
        <div className="ds-pratinjau-kepala">
          <strong>Pratinjau draf</strong>
          <a href={src} target="_blank" rel="noopener">Buka ↗</a>
        </div>
        <iframe key={url} src={url} title="Pratinjau undangan" loading="lazy" />
      </aside>
    </>
  );
}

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
