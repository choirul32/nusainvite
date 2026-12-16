'use client';

import { useRef, useState } from 'react';
import { TombolKirim } from './form';

type Aksi = (f: FormData) => void | Promise<void>;

/* Tolak bukti: pilih alasan cepat atau tulis sendiri; alasan dikirim ke klien lewat bot. */
export function TolakBukti({ action, kode, alasan }: { action: Aksi; kode: string; alasan: Record<string, string> }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [pilih, setPilih] = useState('');
  return (
    <>
      <button type="button" className="ds-tombol ds-tombol-bahaya" onClick={() => ref.current?.showModal()}>Tolak</button>
      <dialog ref={ref} className="ds-dialog" aria-label={`Tolak bukti ${kode}`}>
        <h2>Tolak bukti {kode}?</h2>
        <p>Klien diberi tahu alasannya lewat bot dan bisa mengirim ulang bukti.</p>
        <form action={action}>
          <div className="ds-pilihan" role="radiogroup">
            {Object.entries(alasan).map(([k, a]) => (
              <label key={k}>
                <input type="radio" name="alasan" value={k} required onChange={() => setPilih(k)} />
                {a.charAt(0).toUpperCase() + a.slice(1)}
              </label>
            ))}
            <label>
              <input type="radio" name="alasan" value="lainnya" required onChange={() => setPilih('lainnya')} />
              Lainnya
            </label>
            {pilih === 'lainnya' ? (
              <input className="ds-input" name="lainnya" placeholder="Tulis alasannya" maxLength={200} required autoFocus />
            ) : null}
          </div>
          <div className="ds-aksi">
            <button type="button" className="ds-tombol ds-tombol-garis" onClick={() => ref.current?.close()}>Batal</button>
            <TombolKirim kelas="ds-tombol-bahaya">Tolak bukti</TombolKirim>
          </div>
        </form>
      </dialog>
    </>
  );
}

/* Gambar kecil bukti bayar; ketuk untuk memperbesar. */
export function FotoBukti({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [gagal, setGagal] = useState(false);
  if (gagal) return <div className="ds-bukti-foto" style={{ display: 'grid', placeItems: 'center', fontSize: 13, textAlign: 'center', cursor: 'default' }}>Foto tidak bisa dimuat. Cek di Telegram.</div>;
  return (
    <>
      <button type="button" className="ds-bukti-foto" onClick={() => ref.current?.showModal()} aria-label={`Perbesar ${alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- dialirkan dari Telegram, bukan aset statis */}
        <img
          src={src}
          alt={alt}
          onError={() => setGagal(true)}
          /* Gagal sebelum hidrasi tidak memicu onError React; cek ulang saat terpasang. */
          ref={(el) => { if (el?.complete && el.naturalWidth === 0) setGagal(true); }}
        />
      </button>
      <dialog ref={ref} className="ds-dialog ds-dialog-foto" aria-label={alt} onClick={() => ref.current?.close()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} />
      </dialog>
    </>
  );
}
