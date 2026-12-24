import { Meja, potong, undak, type Bahan, type Kode, type NamaKeping, type NamaPita, type Titik } from './motif';
import type { Rupa, Susunan } from './mesin';

/* Susunan ukiran tiap bagian. Semuanya dihitung dari benih, jadi hasilnya selalu sama, tetapi tidak ada dua yang serupa. */

/** Ruang di sekeliling papan untuk daun yang keluar bingkai dan bayangannya. */
export const TEPI = 26;
export const acak = (benih: number) => { let s = (benih * 2654435761) >>> 0 || 7; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const DAUN: NamaKeping[] = ['helai', 'api', 'lengkung', 'helai', 'tiga'];
export type OpsiRumpun = { n?: number; p: number; /** Arah tengah, derajat dari atas. */ arah: number; lebar?: number; warna?: Kode[]; bunga?: NamaKeping | null; kodeBunga?: Kode };
/** Rumpun daun dari satu pangkal: panjang dan sudutnya sengaja tidak seimbang. */
export function rumpun(m: Meja, x: number, y: number, r: () => number, { n = 7, p, arah, lebar = 78, warna = ['emas', 'kayu', 'hijau'], bunga = 'bintang', kodeBunga = 'merah' }: OpsiRumpun) {
  const daun = Array.from({ length: n }, (_, i) => ({ a: arah + ((i + 0.5) / n - 0.5) * 2 * lebar + (r() - 0.5) * 20, u: p * (0.55 + r() * 0.55), i }));
  daun.sort((a, b) => b.u - a.u).forEach((d, k) => m.taruh(DAUN[(d.i + n) % DAUN.length], x, y, d.u, d.a, { kode: warna[(d.i + k) % warna.length], tinggi: 0.62 + (0.38 * k) / Math.max(1, n - 1), balik: r() > 0.5 }));
  if (bunga) { const a = ((arah - 6) * Math.PI) / 180; m.taruh(bunga, x + Math.sin(a) * p * 0.16, y - Math.cos(a) * p * 0.16, p * 0.4, r() * 60, { kode: kodeBunga, tumpu: 'tengah' }); }
}

export type OpsiPapan = {
  pita: NamaPita; kode?: Kode; /** Tebal pita. */ l?: number; isi?: Kode; benih?: number; rupa?: Rupa;
  /** Sudut yang ditumbuhi rumpun: 0 kiri atas, 1 kanan atas, 2 kanan bawah, 3 kiri bawah. */ rumpun?: number[]; besar?: number; bunga?: NamaKeping; bolong?: boolean; warna?: Kode[]; burung?: boolean;
};
/** Kotak isi papan (tempat tulisan atau foto), relatif terhadap kanvas. */
export const isiPapan = (w: number, h: number, l: number) => { const s = TEPI + 9 + l + 6; return { x: s, y: s, w: w - 2 * s, h: h - 2 * s }; };

export function papan(b: Bahan, w: number, h: number, titik: number, o: OpsiPapan): Susunan {
  const m = new Meja(w, h, titik, b);
  const { pita, kode = 'kayu', l = 32, isi = 'kapur', benih = 1, besar = 1, warna } = o;
  const r = acak(benih);
  const [W, H] = [w - 2 * TEPI, h - 2 * TEPI];
  const luar = undak(TEPI, TEPI, W, H, 9);
  m.bidang(luar, 0.5); m.lis(luar, 6, 0.42, 0.78);
  const [x, y, bw, bh] = [TEPI + 9, TEPI + 9, W - 18, H - 18];
  m.bidang([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], 0.06);
  /* Pita patran dan tumpal menghadap ke dalam; yang lain mengalir mengelilingi. */
  m.pita(pita, x, y, bw, l, { kode }); m.pita(pita, x + bw, y, bh, l, { putar: 1, kode }); m.pita(pita, x + bw, y + bh, bw, l, { putar: 2, kode }); m.pita(pita, x, y + bh, bh, l, { putar: 3, kode });
  const i = isiPapan(w, h, l);
  const dalam = undak(i.x - 6, i.y - 6, i.w + 12, i.h + 12, 8);
  m.bidang(dalam, 0.72); m.lis(dalam, 6, 0.5, 0.86, 'emas');
  const lubang: Titik[] = undak(i.x, i.y, i.w, i.h, 8);
  if (o.bolong) m.bolong(lubang); else m.bidang(lubang, 0.24, isi);
  const s = l * 0.5 + 9 + TEPI;
  const pojok: Titik[] = [[s, s], [w - s, s], [w - s, h - s], [s, h - s]];
  const tumbuh = o.rumpun ?? [];
  pojok.forEach(([px, py], k) => {
    if (tumbuh.includes(k)) return;
    const q = l * 0.5 + 3;
    const kotak: Titik[] = [[px - q, py - q], [px + q, py - q], [px + q, py + q], [px - q, py + q]];
    m.bidang(kotak, 0.3); m.lis(kotak, 4, 0.62, 0.85); m.taruh('ketupat', px, py, l * 0.92, 45, { kode: 'emas', tumpu: 'tengah' });
  });
  for (const k of tumbuh) {
    const [px, py] = pojok[k];
    const arah = [135, 225, 315, 45][k];
    /* Dua rumpun menyusuri kedua sisi bingkai, dan yang kecil menyembul ke luar. */
    rumpun(m, px, py, r, { n: 4, p: 52 * besar, arah: arah + 180, lebar: 50, bunga: null, warna });
    rumpun(m, px, py, r, { n: 8, p: 120 * besar, arah, lebar: 62, bunga: o.bunga ?? 'bintang', warna });
  }
  if (o.burung) m.taruh('burung', w * 0.36, h - i.y + 7, 96, -4, { kode: 'hijau' });
  return m.jadi({ kayu: 'jati', tanah: 'gelap', tebal: 11, serat: benih, ...o.rupa });
}

/** Lis lebar pemisah antarbagian. */
function lis(b: Bahan, w: number, h: number, titik: number, o: { pita: NamaPita; kode?: Kode; benih?: number; rupa?: Rupa }): Susunan {
  const m = new Meja(w, h, titik, b);
  const y = 8;
  const t = h - 26;
  const batang = (yy: number, l: number): Titik[] => [[-20, yy], [w + 20, yy], [w + 20, yy + l], [-20, yy + l]];
  m.bidang(batang(y, t), 0.08); m.pita(o.pita, -10, y + 6, w + 20, t - 12, { kode: o.kode ?? 'kayu', serong: false });
  for (const yy of [y, y + t - 7]) { m.bidang(batang(yy, 7), 0.7); m.lis(batang(yy, 7), 3.5, 0.45, 0.94); }
  return m.jadi({ kayu: 'jati', tanah: 'merah', tebal: 11, serat: o.benih ?? 3, ...o.rupa });
}

/** Sulur besar yang tumbuh dari bawah ke atas dalam satu lengkung S, dengan daun berselang-seling. */
function rimbun(b: Bahan, w: number, h: number, titik: number, o: { benih: number; warna?: Kode[]; burung?: boolean; rupa?: Rupa }): Susunan {
  const m = new Meja(w, h, titik, b);
  const r = acak(o.benih);
  const x = (t: number) => w * (0.5 + Math.sin(t * 5.2 + o.benih) * 0.19 * (1 - t * 0.35));
  const n = Math.max(5, Math.round(h / 62));
  const warna = o.warna ?? ['kayu', 'emas', 'hijau', 'kayu', 'merah'];
  const pokok: Titik[] = Array.from({ length: 9 }, (_, i) => [x(i / 8), h - 8 - (i / 8) * (h - w * 0.42)]);
  const daun = Array.from({ length: n * 2 }, (_, i) => { const t = (i + 0.4) / (n * 2 + 0.6); const kiri = i % 2 === 0; return { t, a: (kiri ? -1 : 1) * (38 + r() * 34) + (r() - 0.5) * 14, u: w * (0.62 - t * 0.2) * (0.72 + r() * 0.4), i, kiri }; });
  for (const d of daun) m.taruh((['lengkung', 'helai', 'api', 'lengkung', 'tiga'] as NamaKeping[])[(d.i * 2 + o.benih) % 5], x(d.t), h - 8 - d.t * (h - w * 0.42), d.u, d.a, { kode: warna[(d.i + o.benih) % warna.length], tinggi: 0.6 + 0.32 * r(), balik: d.kiri });
  m.tangkai(pokok, Math.max(7, w * 0.05), 0.95);
  for (const [t, k, u] of [[0.3, 'bintang', 0.34], [0.62, 'ketupat', 0.26], [0.86, 'bintang', 0.3]] as const) m.taruh(k, x(t) + (r() - 0.5) * w * 0.1, h - 8 - t * (h - w * 0.42), w * u, r() * 50, { kode: t === 0.62 ? 'emas' : 'merah', tumpu: 'tengah' });
  const [ax, ay] = pokok[8];
  m.taruh('tiga', ax, ay + 8, w * 0.42, -8, { kode: 'emas' });
  if (o.burung) m.taruh('burung', w * 0.5, h * 0.5, w * 0.62, -12, { kode: 'hijau', balik: o.benih % 2 === 0 });
  return m.jadi({ kayu: 'jati', tebal: 13, serat: o.benih, ...o.rupa });
}

/** Sela kecil di bawah judul. */
function sela(b: Bahan, w: number, h: number, titik: number, o: { benih?: number; rupa?: Rupa }): Susunan {
  const m = new Meja(w, h, titik, b);
  const [cx, cy] = [w / 2, h / 2 - 3];
  for (const s of [-1, 1]) {
    m.taruh('helai', cx + s * 20, cy, w * 0.36, s * 90, { kode: 'emas' });
    m.taruh('api', cx + s * 12, cy + 1, w * 0.2, s * 64, { kode: 'hijau', balik: s < 0 }); m.taruh('api', cx + s * 12, cy - 1, w * 0.2, s * 116, { kode: 'kayu', balik: s > 0 });
  }
  m.taruh('ketupat', cx, cy, h * 0.62, 0, { kode: 'merah', tumpu: 'tengah' });
  return m.jadi({ kayu: 'jati', tebal: 9, serat: o.benih ?? 1, ...o.rupa });
}

/** Angka timbul bersepuh emas di papan kecil. `deret` = sepuluh angka berjajar untuk disalin satu per satu. */
function angka(b: Bahan, w: number, h: number, titik: number, o: { teks: string; deret?: boolean; pita?: NamaPita }): Susunan {
  if (o.deret) {
    const m = new Meja(w, h, titik, b);
    const n = o.teks.length;
    const l = w / n;
    [...o.teks].forEach((a, i) => { const p = potong(i * l + 2, 2, l - 5, h - 9, 6); m.bidang(p, 0.7); m.lis(p, 5, 0.4, 0.85); m.bidang(potong(i * l + 8, 8, l - 17, h - 21, 4), 0.06); m.huruf([a], (i + 0.5) * l - 0.5, h * 0.7, h * 0.66); });
    return m.jadi({ kayu: 'jati', tanah: 'hijau', tebal: 8, serat: 4 });
  }
  const m = new Meja(w, h, titik, b, papan(b, w, h, titik, { pita: o.pita ?? 'awan', isi: 'kayu', benih: 6, l: 26, rumpun: [1, 3], besar: 0.8, warna: ['hijau', 'kayu', 'emas'] }));
  const i = isiPapan(w, h, 26);
  m.bidang(undak(i.x, i.y, i.w, i.h, 8), 0.05);
  const u = Math.min(i.h * 0.86, (i.w * 1.5) / o.teks.length);
  m.huruf([o.teks], w / 2, i.y + i.h * 0.5 + u * 0.25, u);
  return m.jadi({ kayu: 'jati', tanah: 'merah', tebal: 13, serat: 6 });
}

/** Kotak nama tamu di papan RSVP; dipakai juga untuk topeng pahatannya. */
export const KOTAK_NAMA = { x: TEPI + 14, y: TEPI + 42 };
function nama(b: Bahan, w: number, h: number, titik: number, o: { baris: string[] }): Susunan {
  const m = new Meja(w, h, titik, b);
  const r = acak(11);
  const luar = undak(TEPI, TEPI, w - 2 * TEPI, h - 2 * TEPI, 9);
  m.bidang(luar, 0.55); m.lis(luar, 6, 0.42, 0.8);
  for (const [y, pita] of [[TEPI + 8, 'patran'], [h - TEPI - 38, 'tumpal']] as const) { m.bidang([[TEPI + 9, y], [w - TEPI - 9, y], [w - TEPI - 9, y + 30], [TEPI + 9, y + 30]], 0.06); m.pita(pita, TEPI + 9, y, w - 2 * TEPI - 18, 30, { serong: false, kode: 'kayu' }); }
  const { x, y } = KOTAK_NAMA;
  const [bw, bh] = [w - 2 * x, h - 2 * y];
  m.bidang([[x, y], [x + bw, y], [x + bw, y + bh], [x, y + bh]], 0.05);
  const n = o.baris.length;
  const u = Math.min((bh / n) * 0.92, 74, (bw - 26) / Math.max(...o.baris.map((q) => q.length)) / 0.5);
  m.huruf(o.baris, w / 2, y + bh / 2 - ((n - 1) * u * 1.04) / 2 + u * 0.31, u);
  rumpun(m, TEPI + 16, h - TEPI - 14, r, { n: 6, p: 74, arah: 62, lebar: 74 }); rumpun(m, w - TEPI - 16, TEPI + 14, r, { n: 6, p: 74, arah: 242, lebar: 74 });
  return m.jadi({ kayu: 'muda', tanah: 'hijau', tebal: 13, serat: 7 });
}

/** Papan nama di kaki sampul, dengan rumpun yang tumbuh ke sisi kedua mempelai. */
function ambang(b: Bahan, w: number, h: number, titik: number, o: { atas: number }): Susunan {
  const m = new Meja(w, h, titik, b);
  const r = acak(21);
  const y = o.atas;
  const kotak = (a: number, z: number): Titik[] => [[-20, a], [w + 20, a], [w + 20, z], [-20, z]];
  m.bidang(kotak(y, h + 20), 0.05);
  m.pita('sulur', -10, y + 8, w + 20, 34, { serong: false, kode: 'kayu' });
  for (const [a, z] of [[y, y + 9], [y + 42, y + 51]]) { m.bidang(kotak(a, z), 0.7); m.lis(kotak(a, z), 4, 0.45, 0.95); }
  const u = Math.min(190, w * 0.36);
  rumpun(m, 20, y + 34, r, { n: 9, p: u, arah: 24, lebar: 66 }); rumpun(m, w - 16, y + 34, r, { n: 8, p: u * 0.78, arah: -30, lebar: 66, warna: ['kayu', 'emas', 'hijau', 'emas'] });
  if (w > 340) m.taruh('burung', w - u * 0.32, y + 16, u * 0.66, 4, { kode: 'hijau', balik: true });
  return m.jadi({ kayu: 'jati', tanah: 'hijau', tebal: 15, serat: 12 });
}

/** Letak daun doa ke-i (pecahan lebar dan tinggi papan); dipakai juga untuk tombolnya. */
export const DAHAN = Array.from({ length: 8 }, (_, i) => { const kiri = i % 2 === 0; return { kiri, y: 0.86 - Math.floor(i / 2) * 0.215 - (kiri ? 0 : 0.085) }; });
function dahan(b: Bahan, w: number, h: number, titik: number, o: { n: number; aktif: number }): Susunan {
  const m = new Meja(w, h, titik, b);
  const luar = undak(TEPI, TEPI, w - 2 * TEPI, h - 2 * TEPI, 9);
  m.bidang(luar, 0.55); m.lis(luar, 7, 0.42, 0.85); m.lis(undak(TEPI + 8, TEPI + 8, w - 2 * TEPI - 16, h - 2 * TEPI - 16, 9), 4, 0.8, 0.5, 'emas');
  m.bidang(undak(TEPI + 13, TEPI + 13, w - 2 * TEPI - 26, h - 2 * TEPI - 26, 9), 0.05);
  const y = (t: number) => h * t;
  const x = (t: number) => w * (0.5 + Math.sin(t * 9) * 0.03);
  /* Ranting tanpa doa tetap ada sebagai kuncup, supaya pohonnya utuh. */
  DAHAN.forEach((d, i) => {
    const s = d.kiri ? -1 : 1;
    const ada = i < o.n;
    const [px, py] = [x(d.y), y(d.y)];
    m.tangkai([[px, py + 16], [px + s * w * 0.05, py - 4], [px + s * w * 0.11, py - 10]], 7, 0.8);
    if (!ada) { m.taruh('kuncup', px + s * w * 0.09, py - 8, w * 0.13, s * 62, { kode: 'kayu', tinggi: 0.7 }); return; }
    const hidup = i === o.aktif;
    const [ax, ay, u] = [px + s * w * 0.08, py - 8, w * 0.33];
    m.taruh('api', ax - s * 6, ay + 4, u * 0.52, s * 118, { kode: 'hijau', tinggi: 0.55, balik: s < 0 }); m.taruh('helai', ax - s * 6, ay, u * 0.5, s * 38, { kode: 'kayu', tinggi: 0.55 });
    m.taruh((['lengkung', 'helai', 'api'] as NamaKeping[])[i % 3], ax, ay, u, s * 76, { kode: hidup ? 'emas' : i % 3 ? 'kayu' : 'hijau', tinggi: hidup ? 1 : 0.85, balik: s > 0 });
    if (hidup) m.taruh('bintang', ax, ay, w * 0.1, 12, { kode: 'merah', tumpu: 'tengah' });
  });
  m.tangkai(Array.from({ length: 9 }, (_, i) => { const t = 0.955 - (i / 8) * 0.83; return [x(t), y(t)] as Titik; }), 13, 1);
  m.taruh('tiga', x(0.12), y(0.155), w * 0.2, 4, { kode: 'emas' });
  for (const s of [-1, 1]) m.taruh('api', x(0.95), y(0.945), w * 0.24, s * 70, { kode: s < 0 ? 'hijau' : 'kayu', balik: s < 0 });
  return m.jadi({ kayu: 'jati', tanah: 'gelap', tebal: 14, serat: 15 });
}

/** Panel cerita: relief gambar di dalam lis bersudut potong. */
function kisah(b: Bahan, w: number, h: number, titik: number, o: { benih: number }): Susunan {
  const m = new Meja(w, h, titik, b);
  const p = potong(8, 8, w - 16, h - 16, 12);
  m.bidang(p, 0.6); m.lis(p, 7, 0.4, 0.9);
  if (b.lukisan) {
    const q = potong(16, 16, w - 32, h - 32, 9);
    for (const c of [m.t, m.c]) { c.save(); c.beginPath(); q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); }
    m.lukisan(b.lukisan, 16, 16, w - 32, h - 32); m.t.restore(); m.c.restore();
  }
  m.lis(potong(14, 14, w - 28, h - 28, 10), 3, 0.9, 0.55, 'emas');
  return m.jadi({ kayu: 'muda', tanah: 'gelap', tebal: 12, serat: o.benih });
}

/** Panel kecil yang dipahat dan disepuh tamu. `polos` = semua ukirannya satu kode, dipakai sebagai topeng warna. */
export function karya(b: Bahan, w: number, h: number, titik: number, o: { motif: number; polos?: boolean }): Susunan {
  const m = new Meja(w, h, titik, b);
  const r = acak(o.motif * 5 + 2);
  const k = (x: Kode): Kode => (o.polos ? 'emas' : x);
  const luar: Titik[] = [[0, 0], [w, 0], [w, h], [0, h]];
  m.bidang(luar, 0.6); m.lis(luar, 8, 0.45, 0.9);
  m.bidang(undak(10, 10, w - 20, h - 20, 10), 0.05);
  const daun = (list: [NamaKeping, number, number, number, number, Kode, number?][]) => list.forEach(([n, x, y, p, a, c, t]) => m.taruh(n, x * w, y * h, p * h, a, { kode: k(c), tinggi: t ?? 1, balik: a < 0 }));
  if (o.motif === 0) {
    daun([['lengkung', 0.12, 0.95, 0.62, 14, 'hijau', 0.6], ['helai', 0.88, 0.95, 0.66, -16, 'kayu', 0.6], ['api', 0.4, 0.96, 0.4, -34, 'emas', 0.75], ['helai', 0.62, 0.96, 0.46, 24, 'hijau', 0.75], ['tiga', 0.2, 0.42, 0.34, -20, 'emas', 0.7], ['api', 0.84, 0.4, 0.32, 22, 'merah', 0.7]]);
    m.tangkai([[w * 0.08, h * 0.74], [w * 0.4, h * 0.62], [w * 0.94, h * 0.6]], 11, 0.9, k('kayu'));
    m.taruh('burung', w * 0.5, h * 0.44, h * 0.56, -6, { kode: k('merah'), tumpu: 'tengah' }); m.taruh('bintang', w * 0.8, h * 0.72, h * 0.24, 20, { kode: k('emas'), tumpu: 'tengah' });
  } else if (o.motif === 1) {
    for (let i = 0; i < 9; i++) daun([[(['helai', 'api', 'lengkung'] as NamaKeping[])[i % 3], 0.5, 0.9, 0.44 + r() * 0.3, -88 + i * 22, (['hijau', 'emas', 'kayu'] as Kode[])[i % 3], 0.55 + (i % 3) * 0.1]]);
    for (const [x, y, u, a, c] of [[0.5, 0.36, 0.4, 0, 'merah'], [0.24, 0.55, 0.27, 24, 'emas'], [0.77, 0.54, 0.29, 40, 'merah']] as [number, number, number, number, Kode][]) m.taruh('bintang', x * w, y * h, u * h, a, { kode: k(c), tumpu: 'tengah' });
    daun([['kuncup', 0.16, 0.36, 0.26, -22, 'merah'], ['kuncup', 0.86, 0.36, 0.26, 20, 'emas']]);
  } else {
    m.tangkai([[w * 0.1, h * 0.96], [w * 0.2, h * 0.5], [w * 0.7, h * 0.55], [w * 0.86, h * 0.1]], 12, 0.95, k('kayu'));
    daun([['lengkung', 0.2, 0.7, 0.44, -38, 'hijau', 0.8], ['api', 0.3, 0.62, 0.42, 128, 'emas', 0.8], ['helai', 0.42, 0.56, 0.44, -12, 'kayu', 0.75], ['tiga', 0.55, 0.56, 0.4, 150, 'hijau', 0.85], ['lengkung', 0.68, 0.46, 0.42, -48, 'emas', 0.85], ['api', 0.77, 0.36, 0.36, 112, 'merah', 0.9], ['helai', 0.84, 0.24, 0.24, -30, 'hijau', 0.9]]);
    m.taruh('polong', w * 0.84, h * 0.76, h * 0.36, 8, { kode: k('merah'), tumpu: 'tengah' }); m.taruh('ketupat', w * 0.42, h * 0.56, h * 0.2, 10, { kode: k('emas'), tumpu: 'tengah' });
  }
  return m.jadi({ kayu: 'jati', tanah: 'gelap', tebal: 14, serat: 20 + o.motif });
}

/** Sepasang daun pintu gebyok seukuran layar, dibelah di tengah. */
export function gebyok(b: Bahan, w: number, h: number, titik: number): Susunan {
  const m = new Meja(w, h, titik, b);
  m.bidang([[0, 0], [w, 0], [w, h], [0, h]], 0.6);
  const l = Math.min(34, w * 0.075);
  if (b.lukisan) m.lukisan(b.lukisan, l, l, w - 2 * l, h - 2 * l, b.warna);
  m.pita('tumpal', 0, 0, w, l, { kode: 'kayu' }); m.pita('tumpal', w, 0, h, l, { putar: 1 }); m.pita('tumpal', w, h, w, l, { putar: 2 }); m.pita('tumpal', 0, h, h, l, { putar: 3 });
  const dalam: Titik[] = [[l - 4, l - 4], [w - l + 4, l - 4], [w - l + 4, h - l + 4], [l - 4, h - l + 4]];
  m.lis(dalam, 7, 0.62, 0.95, 'emas');
  for (const s of [-1, 1]) { const x = w / 2 + (s < 0 ? -11 : 1); const q: Titik[] = [[x, l], [x + 10, l], [x + 10, h - l], [x, h - l]]; m.bidang(q, 0.7); m.lis(q, 4, 0.4, 0.95); }
  m.bidang([[w / 2 - 1, 0], [w / 2 + 1, 0], [w / 2 + 1, h], [w / 2 - 1, h]], 0);
  return m.jadi({ kayu: 'jati', tanah: 'gelap', tebal: 18, serat: 2 });
}

export type Bentuk =
  | ({ jenis: 'papan' } & OpsiPapan)
  | ({ jenis: 'lis' } & Parameters<typeof lis>[4]) | ({ jenis: 'rimbun' } & Parameters<typeof rimbun>[4]) | ({ jenis: 'sela' } & Parameters<typeof sela>[4])
  | ({ jenis: 'angka' } & Parameters<typeof angka>[4]) | ({ jenis: 'nama' } & Parameters<typeof nama>[4]) | ({ jenis: 'ambang' } & Parameters<typeof ambang>[4])
  | ({ jenis: 'dahan' } & Parameters<typeof dahan>[4]) | ({ jenis: 'kisah'; gambar: string } & Parameters<typeof kisah>[4]) | { jenis: 'gebyok' };

export function susun(b: Bahan, w: number, h: number, titik: number, o: Bentuk): Susunan {
  switch (o.jenis) {
    case 'papan': return papan(b, w, h, titik, o);
    case 'lis': return lis(b, w, h, titik, o);
    case 'rimbun': return rimbun(b, w, h, titik, o);
    case 'sela': return sela(b, w, h, titik, o);
    case 'angka': return angka(b, w, h, titik, o);
    case 'nama': return nama(b, w, h, titik, o);
    case 'ambang': return ambang(b, w, h, titik, o);
    case 'dahan': return dahan(b, w, h, titik, o);
    case 'kisah': return kisah(b, w, h, titik, o);
    case 'gebyok': return gebyok(b, w, h, titik);
  }
}
