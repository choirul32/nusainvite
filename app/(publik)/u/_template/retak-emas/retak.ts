/* Hitungan pecahan porselen. Bidang dibelah garis lurus berulang kali; tiap garis menjadi jalur emas yang
   bercabang dari garis sebelumnya, seperti retak sungguhan. Garisnya lalu digoyang sedikit oleh fungsi letak,
   jadi dua keping yang bersebelahan selalu bertepi sama. Tanpa DOM, supaya bisa diuji. */

export type Titik = [number, number];
export type Keping = { p: Titik[]; /** Titik berat. */ x: number; y: number; luas: number };
/** Satu jalur emas. `mulai` = jarak yang sudah ditempuh emas saat sampai di pangkalnya, px. */
export type Jalur = { t: Titik[]; mulai: number; panjang: number };
export type Pecahan = { keping: Keping[]; jalur: Jalur[]; /** Jarak tempuh emas sampai semua jalur terisi, px. */ total: number };
export type OpsiPecah = {
  w: number; h: number; /** Jumlah keping. */ n: number; benih: number;
  /** Pusat benturan (pecahan kotaknya); keping di dekatnya lebih kecil. */ pusat?: Titik;
  /** Tepi luar tetap lurus (ubin utuh). */ rata?: boolean;
  /** Goyangan garis, 1 = biasa. */ goyang?: number;
  /** Bidang awal; bawaannya kotak w x h. */ awal?: Titik[];
  /** Belahan yang ditentukan: bidang yang memuat `di` dibelah garis lewat (x, y) berarah `s` radian. */ belahan?: Belahan[];
};
export type Belahan = { di: Titik; x: number; y: number; s: number };

export function acak(benih: number) {
  let a = (benih * 2654435761) >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function beratLuas(p: Titik[]): { x: number; y: number; luas: number } {
  let [a, x, y] = [0, 0, 0];
  for (let i = 0; i < p.length; i++) {
    const [[x0, y0], [x1, y1]] = [p[i], p[(i + 1) % p.length]];
    const s = x0 * y1 - x1 * y0;
    a += s; x += (x0 + x1) * s; y += (y0 + y1) * s;
  }
  return { x: x / (3 * a), y: y / (3 * a), luas: Math.abs(a / 2) };
}

/** Belah poligon cembung dengan garis lewat (x, y) berarah `s`. */
function belah(p: Titik[], x: number, y: number, s: number): [Titik[], Titik[], Titik, Titik] | null {
  const [nx, ny] = [-Math.sin(s), Math.cos(s)];
  const d = p.map(([a, b]) => (a - x) * nx + (b - y) * ny);
  const [kiri, kanan, potong]: [Titik[], Titik[], Titik[]] = [[], [], []];
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length;
    (d[i] >= 0 ? kiri : kanan).push(p[i]);
    if (d[i] >= 0 !== d[j] >= 0) {
      const f = d[i] / (d[i] - d[j]);
      const q: Titik = [p[i][0] + (p[j][0] - p[i][0]) * f, p[i][1] + (p[j][1] - p[i][1]) * f];
      kiri.push(q); kanan.push(q); potong.push(q);
    }
  }
  return potong.length === 2 && kiri.length > 2 && kanan.length > 2 ? [kiri, kanan, potong[0], potong[1]] : null;
}

/** Arah sumbu terpanjang poligon. */
function sumbu(p: Titik[], cx: number, cy: number): number {
  let [xx, yy, xy] = [0, 0, 0];
  for (const [x, y] of p) { xx += (x - cx) ** 2; yy += (y - cy) ** 2; xy += (x - cx) * (y - cy); }
  return 0.5 * Math.atan2(2 * xy, xx - yy);
}
/** Sudut paling lancip; keping yang terlalu tipis ditolak. */
function lancip(p: Titik[]): number {
  let m = 9;
  for (let i = 0; i < p.length; i++) {
    const [a, b, c] = [p[(i + p.length - 1) % p.length], p[i], p[(i + 1) % p.length]];
    const u = Math.atan2(a[1] - b[1], a[0] - b[0]) - Math.atan2(c[1] - b[1], c[0] - b[0]);
    const s = Math.abs(Math.atan2(Math.sin(u), Math.cos(u)));
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) > 3 && Math.hypot(c[0] - b[0], c[1] - b[1]) > 3) m = Math.min(m, s);
  }
  return m;
}

/** Goyangan garis yang hanya bergantung pada letak. */
function goyangan({ w, h, benih, rata, goyang = 1 }: OpsiPecah) {
  const u = Math.min(9, Math.max(3.4, Math.min(w, h) * 0.018)) * goyang;
  const f = benih * 1.7;
  return ([x, y]: Titik): Titik => {
    const k = rata ? Math.min(1, Math.max(0, Math.min(x, y, w - x, h - y)) / 22) : 1;
    const dx = Math.sin(y * 0.047 + f) * u * 0.6 + Math.sin(y * 0.121 + x * 0.05 + f * 2) * u * 0.32 + Math.sin(y * 0.37 + x * 0.21 + f) * 0.75 * goyang;
    const dy = Math.sin(x * 0.043 - f) * u * 0.6 + Math.sin(x * 0.115 - y * 0.06 + f * 3) * u * 0.32 + Math.sin(x * 0.33 - y * 0.27 - f) * 0.75 * goyang;
    return [x + dx * k, y + dy * k];
  };
}
const LANGKAH = 9;
/** Ruas lurus dijadikan titik-titik rapat lalu digoyang. Ujung akhirnya tidak diikutkan. */
function urai(a: Titik, b: Titik, g: (t: Titik) => Titik): Titik[] {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / LANGKAH));
  return Array.from({ length: n }, (_, i) => g([a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]));
}
const ukurJarak = (a: Titik, b: Titik) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/** Jarak titik ke ruas ab dan letaknya di sepanjang ruas. */
function keRuas(t: Titik, a: Titik, b: Titik): [number, number] {
  const l = ukurJarak(a, b) || 1;
  const s = Math.max(0, Math.min(l, ((t[0] - a[0]) * (b[0] - a[0]) + (t[1] - a[1]) * (b[1] - a[1])) / l));
  return [ukurJarak(t, [a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l]), s];
}

export function pecahkan(o: OpsiPecah): Pecahan {
  const { w, h, n, benih, pusat = [0.5, 0.5], awal, belahan = [] } = o;
  const r = acak(benih);
  let bidang: Titik[][] = [awal ?? [[0, 0], [w, 0], [w, h], [0, h]]];
  const ruas: { a: Titik; b: Titik; mulai: number }[] = [];
  const [px, py] = [pusat[0] * w, pusat[1] * h];
  const jauh = Math.hypot(w, h) / 2;
  /** Pasang hasil belahan; emas datang dari jalur lama yang disentuh salah satu ujungnya. */
  const catat = (i: number, [kiri, kanan, a, b]: NonNullable<ReturnType<typeof belah>>) => {
    bidang = [...bidang.slice(0, i), kiri, kanan, ...bidang.slice(i + 1)];
    const tiba = (t: Titik) => Math.min(...ruas.map((q) => { const [d, s] = keRuas(t, q.a, q.b); return d < 0.6 ? q.mulai + s : Infinity; }), Infinity);
    const [ta, tb] = [tiba(a), tiba(b)];
    const mulai = Math.min(ta, tb);
    ruas.push({ a: tb < ta ? b : a, b: tb < ta ? a : b, mulai: Number.isFinite(mulai) ? mulai : 0 });
  };
  for (const q of belahan) {
    const i = bidang.findIndex((p) => diDalam(p, ...q.di));
    const b = i < 0 ? null : belah(bidang[i], q.x, q.y, q.s);
    if (b) catat(i, b);
  }
  while (bidang.length < n) {
    /* Yang dibelah: bidang terbesar, dengan bobot lebih untuk yang dekat pusat benturan. */
    const nilai = bidang.map((p) => { const c = beratLuas(p); return c.luas * (1.9 - Math.min(1, Math.hypot(c.x - px, c.y - py) / jauh)) * (0.8 + r() * 0.4); });
    const i = nilai.indexOf(Math.max(...nilai));
    const c = beratLuas(bidang[i]);
    const s0 = sumbu(bidang[i], c.x, c.y) + Math.PI / 2;
    let pilih: ReturnType<typeof belah> = null;
    let mutu = -1;
    for (let k = 0; k < 14; k++) {
      const u = Math.sqrt(c.luas) * 0.16;
      const b = belah(bidang[i], c.x + (r() - 0.5) * u, c.y + (r() - 0.5) * u, s0 + (r() - 0.5) * 1.15);
      if (!b) continue;
      const m = Math.min(lancip(b[0]), lancip(b[1]), 0.75) + r() * 0.3;
      if (m > mutu) { mutu = m; pilih = b; }
    }
    if (!pilih) break;
    catat(i, pilih);
  }
  const g = goyangan(o);
  const keping = bidang.map((p) => { const t = p.flatMap((a, i) => urai(a, p[(i + 1) % p.length], g)); return { p: t, ...beratLuas(t) }; });
  const jalur = ruas.map(({ a, b, mulai }) => ({ t: [...urai(a, b, g), g(b)], mulai, panjang: ukurJarak(a, b) }));
  return { keping, jalur, total: Math.max(0, ...jalur.map((j) => j.mulai + j.panjang)) };
}

export function diDalam(p: Titik[], x: number, y: number): boolean {
  let d = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) if (p[i][1] > y !== p[j][1] > y && x < ((p[j][0] - p[i][0]) * (y - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) d = !d;
  return d;
}

/** Batas dua keping yang bersebelahan: emas baru mengalir di sini bila keduanya sudah menempel. */
export type Batas = { a: number; b: number; t: Titik[] };
export function cariBatas(keping: Keping[]): Batas[] {
  const hasil: Batas[] = [];
  keping.forEach((k, a) => {
    const kena = k.p.map(([x, y], i) => {
      const [x2, y2] = k.p[(i + 1) % k.p.length];
      const [mx, my] = [(x + x2) / 2, (y + y2) / 2];
      const l = Math.hypot(x2 - x, y2 - y) || 1;
      for (const s of [3, -3]) {
        const [qx, qy] = [mx + ((y2 - y) / l) * s, my - ((x2 - x) / l) * s];
        if (diDalam(k.p, qx, qy)) continue;
        return keping.findIndex((z, j) => j !== a && Math.abs(z.x - qx) < 900 && diDalam(z.p, qx, qy));
      }
      return -1;
    });
    const n = k.p.length;
    /* Mulai dari pergantian tetangga supaya satu batas tidak terpotong dua. */
    const awal = Math.max(0, kena.findIndex((v, i) => v !== kena[(i + n - 1) % n]));
    for (let i = 0; i < n;) {
      const v = kena[(awal + i) % n];
      let j = i;
      while (j < n && kena[(awal + j) % n] === v) j++;
      if (v > a) hasil.push({ a, b: v, t: Array.from({ length: j - i + 1 }, (_, q) => k.p[(awal + i + q) % n]) });
      i = j;
    }
  });
  return hasil;
}

/** Buang bagian jalur yang berada di dalam `lubang` (jendela foto). */
export function potongJalur(jalur: Jalur[], lubang: Titik[]): Jalur[] {
  return jalur.flatMap(({ t, mulai, panjang }) => {
    const hasil: Jalur[] = [];
    let kini: Titik[] = [];
    let dari = 0;
    t.forEach((q, i) => {
      if (diDalam(lubang, ...q)) { if (kini.length > 1) hasil.push({ t: kini, mulai: mulai + (dari / t.length) * panjang, panjang: (kini.length / t.length) * panjang }); kini = []; return; }
      if (!kini.length) dari = i;
      kini.push(q);
    });
    if (kini.length > 1) hasil.push({ t: kini, mulai: mulai + (dari / t.length) * panjang, panjang: (kini.length / t.length) * panjang });
    return hasil;
  });
}
/** Garis patah lewat titik-titik, diurai rapat dan digoyang tipis. Tertutup bila `tutup`. */
export function garisLewat(titik: Titik[], benih: number, tutup = false, goyang = 2.2): Titik[] {
  const g = ([x, y]: Titik): Titik => [x + Math.sin(y * 0.13 + benih) * goyang + Math.sin(y * 0.41 + x * 0.2) * 0.7, y + Math.sin(x * 0.11 - benih) * goyang + Math.sin(x * 0.37 - y * 0.2) * 0.7];
  const t = titik.slice(0, tutup ? undefined : -1).flatMap((a, i) => urai(a, titik[(i + 1) % titik.length], g));
  return [...t, tutup ? t[0] : g(titik[titik.length - 1])];
}
export const panjangGaris = (t: Titik[]) => t.slice(1).reduce((s, q, i) => s + ukurJarak(q, t[i]), 0);
