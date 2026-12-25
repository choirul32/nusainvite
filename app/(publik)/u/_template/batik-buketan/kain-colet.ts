import { napas } from '../laris/antre.ts';

/* Kain colet: 62 bidang yang dibatasi garis malam. Peta bidangnya satu gambar tanpa rugi: merah = nomor bidang x 4,
   hijau = jarak ke garis, biru = garis malamnya (alat/proses_bb.py). */
export const SISI = 560;
export const PEWARNA: { nama: string; w: [number, number, number] }[] = [
  { nama: 'Merah muda', w: [232, 122, 158] }, { nama: 'Mengkudu', w: [190, 58, 54] }, { nama: 'Kuning', w: [243, 200, 88] },
  { nama: 'Hijau daun', w: [92, 158, 92] }, { nama: 'Toska', w: [92, 190, 184] }, { nama: 'Biru', w: [88, 134, 200] },
];
const MORI = [250, 244, 230];
const COKLAT = [134, 80, 38];

/** Derau halus tetap, supaya warnanya tidak rata seperti cat tembok. */
function derau(x: number, y: number): number {
  const s = Math.sin(x * 0.031 + Math.sin(y * 0.023) * 2.1) + Math.sin(y * 0.037 + Math.sin(x * 0.019) * 1.7);
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return s * 0.028 + (v - Math.floor(v) - 0.5) * 0.05;
}

export class Colet {
  readonly bidang: Int32Array[] = [];
  /** Nomor pewarna tiap bidang; -1 = masih putih. */
  readonly isi: number[] = [];
  private readonly nomor = new Uint8Array(SISI * SISI);
  private readonly tepi = new Uint8Array(SISI * SISI);
  private readonly garis = new Uint8Array(SISI * SISI);
  private readonly dasar = new Float32Array(SISI * SISI * 3);
  private readonly acak = new Float32Array(SISI * SISI);
  private readonly g: ImageData;
  /** 0 = garisnya malam cokelat, 1 = sudah dilorod menjadi putih. */
  lorod = 0;

  private readonly c: CanvasRenderingContext2D;

  private constructor(c: CanvasRenderingContext2D) { this.c = c; this.g = c.createImageData(SISI, SISI); }

  /** Menyiapkan kain memeriksa ratusan ribu titik, jadi dicicil per 40 baris supaya guliran tetap halus. */
  static async buat(c: CanvasRenderingContext2D, peta: HTMLImageElement): Promise<Colet> {
    const s = new Colet(c);
    const cicil = async (f: (i: number) => void) => { for (let y = 0; y < SISI; y += 40) { await napas(); for (let i = y * SISI; i < (y + 40) * SISI; i++) f(i); } };
    const k = document.createElement('canvas'); k.width = SISI; k.height = SISI;
    const p = k.getContext('2d', { willReadFrequently: true });
    if (!p) throw new Error('kanvas');
    p.drawImage(peta, 0, 0);
    const d = p.getImageData(0, 0, SISI, SISI).data;
    const banyak: number[] = [];
    await cicil((i) => { const n = Math.round(d[i * 4] / 4); s.nomor[i] = n; s.tepi[i] = d[i * 4 + 1]; s.garis[i] = d[i * 4 + 2]; s.acak[i] = derau(i % SISI, (i / SISI) | 0); if (n) banyak[n - 1] = (banyak[n - 1] ?? 0) + 1; });
    for (let i = 0; i < banyak.length; i++) { s.bidang.push(new Int32Array(banyak[i] ?? 0)); s.isi.push(-1); }
    const ke = banyak.map(() => 0);
    await cicil((i) => { const n = s.nomor[i]; if (n) s.bidang[n - 1][ke[n - 1]++] = i; s.putihkan(i); s.titik(i); });
    c.putImageData(s.g, 0, 0);
    return s;
  }

  kosongkan() {
    for (let i = 0; i < this.nomor.length; i++) this.putihkan(i);
    this.isi.fill(-1); this.lorod = 0; this.semua();
  }
  private putihkan(i: number) { const a = 1 + this.acak[i] * 0.5; for (let j = 0; j < 3; j++) this.dasar[i * 3 + j] = MORI[j] * a; }
  private titik(i: number) {
    const m = this.garis[i] / 255; const d = this.g.data;
    for (let j = 0; j < 3; j++) { const l = COKLAT[j] + (255 - COKLAT[j]) * this.lorod; d[i * 4 + j] = this.dasar[i * 3 + j] * (1 - m) + l * m; }
    d[i * 4 + 3] = 255;
  }
  semua() { for (let i = 0; i < this.nomor.length; i++) this.titik(i); this.c.putImageData(this.g, 0, 0); }
  di(x: number, y: number): number { return this.nomor[Math.max(0, Math.min(SISI - 1, y | 0)) * SISI + Math.max(0, Math.min(SISI - 1, x | 0))] - 1; }
  tengah(n: number): [number, number] { const b = this.bidang[n]; let [x, y] = [0, 0]; for (let i = 0; i < b.length; i += 9) { x += b[i] % SISI; y += (b[i] / SISI) | 0; } const k = Math.ceil(b.length / 9) || 1; return [x / k, y / k]; }

  /** Warnai bidang `n` mulai dari titik kuas; mengembalikan langkah(0..1). */
  warnai(n: number, pewarna: number, x: number, y: number): (p: number) => void {
    const b = this.bidang[n]; const w = PEWARNA[pewarna].w; this.isi[n] = pewarna;
    /* Urut menurut jarak dari kuas dengan embun acak, dikelompokkan supaya tidak perlu diurutkan. */
    const LAPIS = 48; let jauh = 1; const jarak = new Float32Array(b.length);
    for (let i = 0; i < b.length; i++) { const p = b[i]; const j = Math.hypot((p % SISI) - x, ((p / SISI) | 0) - y) * (1 + this.acak[p] * 2.4); jarak[i] = j; if (j > jauh) jauh = j; }
    const isi = Array.from({ length: LAPIS }, (): number[] => []);
    for (let i = 0; i < b.length; i++) isi[Math.min(LAPIS - 1, (jarak[i] / jauh * LAPIS) | 0)].push(b[i]);
    let ke = 0;
    return (p) => {
      const sampai = Math.round(p * LAPIS);
      let [x0, y0, x1, y1] = [SISI, SISI, 0, 0];
      for (; ke < sampai; ke++) for (const i of isi[ke]) {
        /* Warna menggenang sedikit lebih pekat di dekat garis malam. */
        const a = 1 + this.acak[i] - 0.17 * Math.exp(-this.tepi[i] / 46);
        for (let j = 0; j < 3; j++) this.dasar[i * 3 + j] = Math.min(255, w[j] * a);
        this.titik(i);
        const [px, py] = [i % SISI, (i / SISI) | 0];
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
      }
      if (x1 >= x0) this.c.putImageData(this.g, 0, 0, x0, y0, x1 - x0 + 1, y1 - y0 + 1);
    };
  }
}

/** Usulan warna tiap bidang (nomor PEWARNA), diturunkan dari gambar aslinya. */
export const USUL = [4, 0, 0, 2, 3, 3, 0, 0, 5, 5, 3, 3, 0, 3, 5, 5, 3, 4, 4, 0, 3, 2, 0, 5, 2, 2, 5, 3, 3, 2, 2, 4, 5, 5, 5, 3, 0, 0, 5, 1, 4, 5, 3, 3, 5, 1, 1, 5, 1, 2, 1, 3, 1, 3, 3, 3, 5, 3, 3, 3, 4, 2];
