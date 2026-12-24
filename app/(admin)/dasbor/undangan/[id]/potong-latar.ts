import { gumpalanTerbesar, kotakOrang, ukuranModel } from '@/lib/potong-foto';

/* Bagian peramban dari alat hapus latar: menjalankan model di Web Worker (public/potong), menempelkan
   alfa ke foto, dan mengunggah hasilnya. */

/** `hasil` = orang tanpa latar; `asli` = potongan foto yang sama dengan latar, untuk kuas "Pulihkan". */
export type Potongan = { hasil: HTMLCanvasElement; asli: HTMLCanvasElement };

let pekerja: Worker | null = null;

function hitungAlfa(piksel: Uint8ClampedArray, l: number, t: number): Promise<Float32Array> {
  pekerja ??= new Worker('/potong/pekerja.mjs', { type: 'module' });
  const w = pekerja;
  return new Promise((ok, gagal) => {
    const selesai = (e: MessageEvent<{ alfa?: Float32Array; galat?: string; id?: number }>) => {
      lepas();
      if (e.data.alfa) ok(e.data.alfa);
      else gagal(new Error('Latar belum bisa dihapus di peramban ini. Coba Chrome versi terbaru.'));
    };
    const rusak = () => { lepas(); pekerja?.terminate(); pekerja = null; gagal(new Error('Alat hapus latar gagal dimuat. Periksa koneksi lalu coba lagi.')); };
    const lepas = () => { w.removeEventListener('message', selesai); w.removeEventListener('error', rusak); };
    w.addEventListener('message', selesai);
    w.addEventListener('error', rusak);
    w.postMessage({ piksel, l, t });
  });
}

function kanvas(l: number, t: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const k = document.createElement('canvas');
  k.width = l;
  k.height = t;
  const c = k.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('Peramban ini tidak mendukung kanvas.');
  return [k, c];
}

/* Satu pekerja dipakai bersama; dua foto diproses bergantian supaya jawabannya tidak tertukar. */
let antrean: Promise<unknown> = Promise.resolve();

export function siapkanPotongan(src: string, rasio: number): Promise<Potongan> {
  const p = antrean.then(() => proses(src, rasio));
  antrean = p.catch(() => undefined);
  return p;
}

async function proses(src: string, rasio: number): Promise<Potongan> {
  const r = await fetch(src);
  if (!r.ok) throw new Error('Foto belum bisa dibuka. Muat ulang halaman lalu coba lagi.');
  const foto = await createImageBitmap(await r.blob());
  const { width: l, height: t } = foto;
  const [ml, mt] = ukuranModel(l, t);
  const [, kecil] = kanvas(ml, mt);
  kecil.drawImage(foto, 0, 0, ml, mt);
  const alfa = gumpalanTerbesar(await hitungAlfa(kecil.getImageData(0, 0, ml, mt).data, ml, mt), ml, mt);
  const k = kotakOrang(alfa, ml, mt, 0.35, rasio);
  if (!k || k.l * k.t < ml * mt * 0.02) throw new Error('Tidak ada orang yang terdeteksi di foto ini. Coba foto lain.');

  const [topeng, ct] = kanvas(ml, mt);
  const d = ct.createImageData(ml, mt);
  for (let i = 0; i < alfa.length; i++) d.data[i * 4 + 3] = Math.round(Math.min(1, Math.max(0, alfa[i])) * 255);
  ct.putImageData(d, 0, 0);

  const [sx, sy] = [l / ml, t / mt];
  const [px, py, pl, pt] = [k.x * sx, k.y * sy, k.l * sx, k.t * sy];
  const skala = Math.min(1, 1200 / pt);
  const [hl, ht] = [Math.max(1, Math.round(pl * skala)), Math.max(1, Math.round(pt * skala))];
  const [asli, ca] = kanvas(hl, ht);
  ca.drawImage(foto, px, py, pl, pt, 0, 0, hl, ht);
  const [hasil, ch] = kanvas(hl, ht);
  ch.imageSmoothingQuality = 'high';
  ch.drawImage(topeng, k.x, k.y, k.l, k.t, 0, 0, hl, ht);
  ch.globalCompositeOperation = 'source-in';
  ch.drawImage(asli, 0, 0);
  foto.close();
  return { hasil, asli };
}

/** Simpan (atau buang bila `isi` null). Mengembalikan pesan sukses; melempar galat berisi alasan server. */
export async function simpanPotongan(id: number, kunci: 'p1' | 'p2', isi: HTMLCanvasElement | null): Promise<string> {
  const f = new FormData();
  f.set('tab', 'mempelai');
  if (isi) {
    /* Safari tidak bisa menulis WebP dan membalas PNG; keduanya punya transparansi. */
    const blob = await new Promise<Blob | null>((ok) => isi.toBlob(ok, 'image/webp', 0.86));
    if (!blob) throw new Error('Gambar belum bisa disimpan. Coba lagi.');
    f.set(`foto_${kunci}`, new File([blob], `${kunci}.${blob.type === 'image/webp' ? 'webp' : 'png'}`, { type: blob.type }));
  } else {
    f.set(`hapus_${kunci}`, '1');
  }
  const r = await fetch(`/dasbor/undangan/${id}/unggah`, { method: 'POST', body: f });
  const q = new URL(r.url).searchParams;
  if (!r.ok || q.get('err')) throw new Error(q.get('err') || `Gagal mengunggah (kode ${r.status}). Coba lagi.`);
  return isi ? 'Foto tanpa latar tersimpan' : 'Foto tanpa latar dibuang';
}
