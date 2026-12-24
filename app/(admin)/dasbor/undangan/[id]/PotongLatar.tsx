'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { tampilkanToast } from '../../_ui/klien';
import { TOMBOL } from '../../_beranda/gaya';
import { rasioPotong } from '@/lib/potong-foto';
import { siapkanPotongan, simpanPotongan, type Potongan } from './potong-latar';
import { GRID2, ITEM, KET, Kotak, Judul } from './ui';

/* Kotak "Foto tanpa latar" (template Sampul Majalah dan Lampung Pepadun). Latar dihapus di peramban admin, hasilnya bisa
   dirapikan dengan kuas, lalu disimpan ke slot p1/p2 lewat route unggah yang sama dengan foto lain. */

type Kunci = 'p1' | 'p2';
type Props = { id: number; /** Template yang sedang dipakai; menentukan panjang potongan badan. */ kodeTemplate: string; foto: { m1: string; m2: string; p1: string; p2: string } };

const KEDIP = 'bg-[repeating-conic-gradient(#d9dce3_0_25%,#f4f5f8_0_50%)] bg-[length:18px_18px]';
const garis = buttonVariants({ variant: 'outline', className: `${TOMBOL} bg-card` });

function Editor({ asal, onSimpan, onBatal, sibuk }: { asal: Potongan; onSimpan: (k: HTMLCanvasElement) => void; onBatal: () => void; sibuk: boolean }) {
  const kanvas = useRef<HTMLCanvasElement>(null);
  const titik = useRef<[number, number] | null>(null);
  const [mode, setMode] = useState<'hapus' | 'pulihkan'>('hapus');
  const [besar, setBesar] = useState(40);

  useEffect(() => {
    const k = kanvas.current;
    if (!k) return;
    k.width = asal.hasil.width;
    k.height = asal.hasil.height;
    k.getContext('2d')?.drawImage(asal.hasil, 0, 0);
  }, [asal]);

  const gores = (e: PointerEvent<HTMLCanvasElement>) => {
    const k = e.currentTarget;
    const c = k.getContext('2d');
    if (!titik.current || !c) return;
    const r = k.getBoundingClientRect();
    const skala = k.width / r.width;
    const [x, y] = [(e.clientX - r.left) * skala, (e.clientY - r.top) * skala];
    c.save();
    c.lineCap = 'round';
    c.lineWidth = besar * skala;
    c.beginPath();
    c.moveTo(...titik.current);
    c.lineTo(x + 0.01, y);
    if (mode === 'hapus') c.globalCompositeOperation = 'destination-out';
    else c.strokeStyle = c.createPattern(asal.asli, 'no-repeat') ?? '#000';
    c.stroke();
    c.restore();
    titik.current = [x, y];
  };

  return (
    <div className="grid gap-3">
      <canvas
        ref={kanvas} role="img" aria-label="Hasil hapus latar. Geser kuas untuk merapikan."
        className={`block max-h-[60svh] max-w-full cursor-crosshair touch-none justify-self-start rounded-md border ${KEDIP}`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          const r = e.currentTarget.getBoundingClientRect();
          const s = e.currentTarget.width / r.width;
          titik.current = [(e.clientX - r.left) * s, (e.clientY - r.top) * s];
          gores(e);
        }}
        onPointerMove={gores} onPointerUp={() => { titik.current = null; }} onPointerCancel={() => { titik.current = null; }}
      />
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Kuas perapi">
        {(['hapus', 'pulihkan'] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={buttonVariants({ variant: mode === m ? 'default' : 'outline', className: TOMBOL })}>
            {m === 'hapus' ? 'Hapus' : 'Pulihkan'}
          </button>
        ))}
        <label className={`flex min-h-11 items-center gap-2 ${KET}`}>
          Ukuran kuas
          <input type="range" min={10} max={90} value={besar} onChange={(e) => setBesar(Number(e.target.value))} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={sibuk} className={buttonVariants({ variant: 'default', className: TOMBOL })} onClick={() => kanvas.current && onSimpan(kanvas.current)}>
          {sibuk ? 'Menyimpan…' : 'Simpan foto tanpa latar'}
        </button>
        <button type="button" disabled={sibuk} className={garis} onClick={onBatal}>Batal</button>
      </div>
    </div>
  );
}

function Satu({ id, kunci, label, sumber, versi, rasio }: { id: number; rasio: number; kunci: Kunci; label: string; sumber: string; versi: string }) {
  const router = useRouter();
  const [potongan, setPotongan] = useState<Potongan | null>(null);
  const [sibuk, setSibuk] = useState(false);
  const [galat, setGalat] = useState('');
  const dasar = `/dasbor/undangan/${id}/foto`;

  const jalankan = async (kerja: () => Promise<void>) => {
    setSibuk(true);
    setGalat('');
    try { await kerja(); } catch (e) { setGalat(e instanceof Error ? e.message : 'Terjadi kesalahan. Coba lagi.'); }
    setSibuk(false);
  };
  const kirim = (isi: HTMLCanvasElement | null) => jalankan(async () => {
    tampilkanToast(await simpanPotongan(id, kunci, isi));
    setPotongan(null);
    router.refresh();
  });

  return (
    <div className={`${ITEM} grid content-start gap-3`}>
      <h3 className="text-sm font-medium">{label}</h3>
      {potongan ? <Editor asal={potongan} sibuk={sibuk} onBatal={() => setPotongan(null)} onSimpan={kirim} /> : (
        <>
          {versi ? <img src={`${dasar}/${kunci}?v=${encodeURIComponent(versi)}`} alt={`${label} tanpa latar`} className={`block max-h-56 max-w-full justify-self-start rounded-md border ${KEDIP}`} /> : null}
          {sumber ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button" disabled={sibuk} className={garis} aria-busy={sibuk || undefined}
                onClick={() => jalankan(async () => setPotongan(await siapkanPotongan(`${dasar}/${kunci === 'p1' ? 'm1' : 'm2'}?v=${encodeURIComponent(sumber)}`, rasio)))}
              >
                {sibuk ? <><Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden="true" />Memproses…</> : versi ? 'Hapus latar ulang' : 'Hapus latar'}
              </button>
              {versi ? <button type="button" disabled={sibuk} className={garis} onClick={() => kirim(null)}>Buang hasil</button> : null}
            </div>
          ) : <p className={KET}>Unggah fotonya dulu di kotak di atas.</p>}
        </>
      )}
      {galat ? <p role="alert" className="text-[13px] text-bahaya">{galat}</p> : null}
    </div>
  );
}

export default function PotongLatar({ id, kodeTemplate, foto }: Props) {
  const rasio = rasioPotong(kodeTemplate);
  return (
    <Kotak>
      <Judul sub="Dipakai template Sampul Majalah (nama tampil di belakang kepala) serta Lampung Pepadun dan seri adat (mempelai berdiri di sampul). Latar dihapus di peramban ini; pemakaian pertama mengunduh alatnya, sekitar 28 MB. Hasil terbaik dari foto studio dengan kepala dan bahu yang tidak terpotong; untuk template adat, foto sampai paha. Setelah ganti template, hapus latar ulang.">
        Foto tanpa latar
      </Judul>
      <div className={GRID2}>
        <Satu key={`p1-${foto.m1}`} id={id} rasio={rasio} kunci="p1" label="Mempelai 1" sumber={foto.m1} versi={foto.p1} />
        <Satu key={`p2-${foto.m2}`} id={id} rasio={rasio} kunci="p2" label="Mempelai 2" sumber={foto.m2} versi={foto.p2} />
      </div>
    </Kotak>
  );
}
