/* Sulaman satin: bentuk huruf diisi benang miring yang rapat, satu tusukan demi satu tusukan. */
export type Tusukan = [x1: number, y1: number, x2: number, y2: number];
export type Pola = { w: number; h: number; tusukan: Tusukan[]; garis: (c: CanvasRenderingContext2D) => void };

const HURUF = "'KS Imbue', Georgia, serif";
const SUDUT = -1.02;
const RAPAT = 1.9;

export function polaNama(baris: string[], w: number): Pola {
  const kanvas = document.createElement('canvas');
  const c = kanvas.getContext('2d', { willReadFrequently: true });
  const u = (() => { if (!c) return 40; c.font = `380 100px ${HURUF}`; return Math.min(230, (w - 34) / Math.max(...baris.map((b) => c.measureText(b).width)) * 100, 560 / baris.length); })();
  const lh = u * 0.98; const h = Math.round(lh * baris.length + u * 0.32);
  const tulis = (k: CanvasRenderingContext2D, apa: 'isi' | 'garis') => {
    k.font = `380 ${u}px ${HURUF}`; k.textAlign = 'center'; k.lineJoin = 'round';
    baris.forEach((b, i) => { const y = lh * (i + 0.82) + u * 0.06; if (apa === 'isi') { k.lineWidth = Math.max(2.4, u * 0.02); k.strokeText(b, w / 2, y); k.fillText(b, w / 2, y); } else k.strokeText(b, w / 2, y); });
  };
  const garis = (k: CanvasRenderingContext2D) => { k.save(); k.setLineDash([7, 5]); k.lineWidth = 1.8; k.strokeStyle = '#fffaf0'; tulis(k, 'garis'); k.restore(); };
  if (!c) return { w, h, tusukan: [], garis };
  kanvas.width = w; kanvas.height = h;
  tulis(c, 'isi');
  const d = c.getImageData(0, 0, w, h).data;
  const ada = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && d[((y | 0) * w + (x | 0)) * 4 + 3] > 110;
  const [dx, dy] = [Math.cos(SUDUT), Math.sin(SUDUT)]; const [nx, ny] = [-dy, dx];
  const R = Math.hypot(w, h) / 2; const isi: (Tusukan & { urut?: number })[] = [];
  const tambah = (a: number, b: number, px: number, py: number, n: number) => {
    /* Benang yang terlalu panjang dibagi dan sambungannya diselang-seling. */
    const PANJANG = 34; let s = a;
    while (s < b) { const e = Math.min(b, s === a ? s + PANJANG * (n % 2 ? 0.6 : 1) : s + PANJANG); isi.push([px + dx * s, py + dy * s, px + dx * e, py + dy * e]); s = e; }
  };
  let n = 0;
  for (let p = -R; p < R; p += RAPAT, n++) {
    const [px, py] = [w / 2 + nx * p, h / 2 + ny * p]; let mulai: number | null = null;
    for (let s = -R; s <= R; s += 1) {
      const x = ada(px + dx * s, py + dy * s);
      if (x && mulai === null) mulai = s;
      if (!x && mulai !== null) { if (s - mulai > 1.5) tambah(mulai - 0.6, s + 0.6, px, py, n); mulai = null; }
    }
  }
  const kunci = (t: Tusukan) => Math.floor((t[1] + t[3]) / 2 / lh) * 1e5 + (t[0] + t[2]) / 2;
  isi.sort((a, b) => kunci(a) - kunci(b));
  return { w, h, tusukan: isi, garis };
}

export function tusuk(c: CanvasRenderingContext2D, t: Tusukan, i: number) {
  const [a, b, d, e] = t;
  c.lineCap = 'round';
  c.strokeStyle = 'rgba(74,46,22,.2)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a + 1.6, b + 2.4); c.lineTo(d + 1.6, e + 2.4); c.stroke();
  const v = 0.5 + 0.5 * Math.sin(i * 2.399);
  c.strokeStyle = v > 0.72 ? '#ffffff' : v > 0.3 ? '#fbf6ec' : '#e9dfce'; c.lineWidth = 2.3; c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke();
  /* Kilap di tengah benang. */
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(a + (d - a) * 0.3 - 0.5, b + (e - b) * 0.3 - 0.5); c.lineTo(a + (d - a) * 0.7 - 0.5, b + (e - b) * 0.7 - 0.5); c.stroke();
}
