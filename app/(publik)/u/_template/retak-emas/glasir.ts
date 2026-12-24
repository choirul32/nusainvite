import type { Batas, Jalur, Keping, Pecahan, Titik } from './retak';

/* Melukis porselen dan emas di kanvas 2D: ketebalan keping, bibir pecah, kilap glasir, dan emas cair.
   Cahaya selalu datang dari kiri atas. */

export type Motif = 'sulur' | 'ombak' | 'awan' | 'kisi' | 'bambu' | 'koral' | 'burung';
/** Isi satu keping: motif, warna polos, atau "bening" (hanya kilap dan bibir, untuk foto di bawah kanvas). */
export type Isi = Motif | 'susu' | 'biskuit' | 'bening';
const ALAMAT = (m: string) => `/retak-emas/${m}.webp`;
const simpanan = new Map<string, Promise<HTMLImageElement | null>>();

/** Gambar yang sudah siap dilukis; null bila gagal diunduh (keping tetap digambar polos). */
export function muat(src: string): Promise<HTMLImageElement | null> {
  let p = simpanan.get(src);
  if (!p) {
    p = new Promise((r) => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => null).then(() => r(im)); };
      im.onerror = () => { simpanan.delete(src); r(null); };
      im.src = src;
    });
    simpanan.set(src, p);
  }
  return p;
}
export type Lukisan = Partial<Record<Isi, HTMLImageElement | null>>;
export async function muatMotif(isi: Isi[]): Promise<Lukisan> {
  const m = [...new Set(isi)].filter((x) => !['susu', 'biskuit', 'bening'].includes(x));
  const g = await Promise.all(m.map((x) => muat(ALAMAT(x))));
  return Object.fromEntries(m.map((x, i) => [x, g[i]]));
}

export const jejak = (c: CanvasRenderingContext2D, p: Titik[], tutup = true) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (tutup) c.closePath(); };

const POLOS: Record<string, string> = { susu: '#f7f8f8', biskuit: '#ddd6cb' };
export type OpsiLukis = {
  isi: Isi; motif: Lukisan; /** Pengacak letak motif. */ i: number;
  /** Lebar motif di layar, px. */ lebar?: number;
  /** Kotak tempat gambar tunggal dibentangkan (motif "burung"). */ bentang?: [number, number, number, number];
  /** 0-1: lapisan susu supaya motif lebih pucat. */ pucat?: number;
};

/** Permukaan satu keping: motif, kilap, dan bibir. Letaknya di koordinat aslinya. */
export function lukisKeping(c: CanvasRenderingContext2D, k: Keping, { isi, motif, i, lebar = 330, bentang, pucat = 0 }: OpsiLukis) {
  c.save();
  jejak(c, k.p); c.clip();
  c.fillStyle = POLOS[isi] ?? '#eef2f7';
  const xs = k.p.map((t) => t[0]); const ys = k.p.map((t) => t[1]);
  const [x0, y0, x1, y1] = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  if (isi !== 'bening') { c.fillStyle = POLOS[isi] ?? '#eef2f7'; c.fillRect(x0, y0, x1 - x0, y1 - y0); }
  const g = motif[isi];
  if (g && bentang) c.drawImage(g, ...bentang);
  else if (g) {
    /* Tiap keping mengambil bagian dan arah motif yang berbeda, seolah berasal dari benda yang berbeda. */
    const l = Math.max(lebar, Math.hypot(x1 - x0, y1 - y0) * 1.04);
    c.save(); c.translate((x0 + x1) / 2, (y0 + y1) / 2); c.rotate(isi === 'ombak' ? 0 : [0, 0.3, -0.24, 0.52, -0.42][i % 5]);
    const s = Math.max(0, l - Math.hypot(x1 - x0, y1 - y0)) / 2;
    c.drawImage(g, -l / 2 + (((i * 7) % 5) / 2 - 1) * s, -l / 2 + (((i * 3) % 5) / 2 - 1) * s, l, l); c.restore();
  }
  if (pucat) { c.globalAlpha = pucat; c.fillStyle = '#f6f8fa'; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.globalAlpha = 1; }
  /* Glasir tidak rata: terang di satu sisi, sedikit biru di sisi lain, dan satu pantulan jendela yang miring. */
  const d = Math.hypot(x1 - x0, y1 - y0);
  const a = c.createLinearGradient(x0, y0, x0 + d * 0.62, y0 + d * 0.78);
  const tua = isi === 'susu' || isi === 'bening' ? 0.1 : 0.26 * (1 - pucat * 0.7);
  a.addColorStop(0, `rgba(255,255,255,${isi === 'bening' ? 0.12 : 0.36})`); a.addColorStop(0.4, 'rgba(255,255,255,0)'); a.addColorStop(1, `rgba(14,26,74,${tua})`);
  c.fillStyle = a; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  const m = 0.24 + ((i * 5) % 7) * 0.075;
  const b = c.createLinearGradient(x0, y0, x0 + d * 0.8, y0 + d * 0.5);
  const kilau = 'rgba(255,255,255,0)';
  b.addColorStop(Math.max(0, m - 0.09), kilau); b.addColorStop(m - 0.03, 'rgba(255,255,255,.3)'); b.addColorStop(m + 0.03, 'rgba(255,255,255,.2)'); b.addColorStop(m + 0.05, kilau); b.addColorStop(m + 0.075, 'rgba(255,255,255,.16)'); b.addColorStop(m + 0.1, kilau);
  c.fillStyle = b; c.fillRect(x0, y0, x1 - x0, y1 - y0);
  /* Bibir: tepi yang menghadap cahaya terang, seberangnya gelap; garis tanah liat tanpa glasir di ujungnya. */
  c.lineJoin = 'round';
  c.translate(-1.6, -1.8); jejak(c, k.p); c.strokeStyle = 'rgba(12,20,58,.42)'; c.lineWidth = 3.4; c.stroke();
  c.translate(3, 3.4); jejak(c, k.p); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.6; c.stroke();
  c.translate(-1.4, -1.6); jejak(c, k.p); c.strokeStyle = '#d9cfbf'; c.lineWidth = 2; c.stroke();
  c.restore();
}

/** Sisi keping yang tebal, dilihat sedikit dari atas. Digambar sebelum permukaannya. */
export function lukisTebal(c: CanvasRenderingContext2D, k: Keping, tebal: number) {
  c.lineJoin = 'round';
  for (let i = Math.ceil(tebal); i > 0; i--) {
    c.save(); c.translate(i * 0.45, i);
    jejak(c, k.p); c.fillStyle = i > tebal * 0.72 ? '#7f7667' : i > tebal * 0.3 ? '#b5aa98' : '#d8cebd'; c.fill(); c.restore();
  }
}

/** Keping lepas sebagai gambar siap tempel. `ox`, `oy` = letak titik beratnya di gambar (px layar). */
export type Sprit = { g: HTMLCanvasElement; ox: number; oy: number; w: number; h: number };
export function buatSprit(k: Keping, o: OpsiLukis, dpr: number, tebal: number): Sprit {
  const xs = k.p.map((t) => t[0]); const ys = k.p.map((t) => t[1]);
  const pad = 22;
  const [x0, y0] = [Math.min(...xs) - pad, Math.min(...ys) - pad];
  const [w, h] = [Math.max(...xs) - x0 + pad, Math.max(...ys) - y0 + pad + tebal];
  const g = document.createElement('canvas');
  g.width = Math.ceil(w * dpr); g.height = Math.ceil(h * dpr);
  const c = g.getContext('2d');
  if (c) {
    c.setTransform(dpr, 0, 0, dpr, -x0 * dpr, -y0 * dpr);
    c.save(); c.shadowColor = 'rgba(14,22,44,.55)'; c.shadowBlur = 15 * dpr; c.shadowOffsetX = 5 * dpr; c.shadowOffsetY = (tebal + 7) * dpr;
    jejak(c, k.p); c.fillStyle = '#7f7667'; c.fill(); c.restore();
    lukisTebal(c, k, tebal); lukisKeping(c, k, o);
  }
  return { g, ox: k.x - x0, oy: k.y - y0, w, h };
}

/* --- Emas --- */

/** Kilau logam: belang terang gelap yang miring melintasi bidang. */
export function logam(c: CanvasRenderingContext2D, w: number, h: number): CanvasGradient {
  const g = c.createLinearGradient(0, 0, w * 0.75 + 60, h * 0.6 + 60);
  const W = ['#b57a22', '#f6d98a', '#c98f2e', '#fff0b9', '#d29a38', '#9f6718', '#f3cf74', '#c4892a', '#ffe9a6', '#b0761f'];
  const n = Math.max(1, Math.round(Math.hypot(w, h) / 520)) * W.length;
  for (let i = 0; i <= n; i++) g.addColorStop(i / n, W[i % W.length]);
  return g;
}
/** Tebal urat berubah menurut letak, jadi gambar yang diam dan yang mengalir selalu sama. */
const tebalDi = (x: number, y: number) => 0.62 + 0.3 * Math.sin(x * 0.061 + y * 0.083) + 0.2 * Math.sin(x * 0.17 - y * 0.13 + 1.3);

/** Pita berlebar tidak rata di sepanjang titik-titik; ujungnya meruncing. */
function pita(c: CanvasRenderingContext2D, t: Titik[], n: number, l: number, dx: number, dy: number, runcing: boolean) {
  const kiri: Titik[] = []; const kanan: Titik[] = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [t[Math.max(0, i - 1)], t[Math.min(t.length - 1, i + 1)]];
    const s = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [x, y] = t[i];
    const u = (l * tebalDi(x, y) * (runcing ? Math.min(1, (n - i) / 5) : 1)) / 2;
    const [nx, ny] = [(-(b[1] - a[1]) / s) * u, ((b[0] - a[0]) / s) * u];
    kiri.push([x + nx + dx, y + ny + dy]); kanan.push([x - nx + dx, y - ny + dy]);
  }
  if (n > 1) { jejak(c, [...kiri, ...kanan.reverse()]); c.fill(); }
}

export type OpsiEmas = { lebar: number; w: number; h: number; /** Kepala emas berpendar saat mengalir. */ pendar?: boolean };
/** `sampai` = jarak tempuh emas, px. Tak hingga = semua urat terisi. */
export function lukisEmas(c: CanvasRenderingContext2D, jalur: Pick<Jalur, 't' | 'mulai' | 'panjang'>[], sampai: number, { lebar, w, h, pendar }: OpsiEmas) {
  const isi = jalur.map((j) => ({ t: j.t, f: Math.min(1, Math.max(0, (sampai - j.mulai) / Math.max(1, j.panjang))) })).filter((j) => j.f > 0).map((j) => ({ t: j.t, n: Math.max(2, Math.round(j.t.length * j.f)), utuh: j.f >= 1 }));
  c.lineJoin = 'round';
  const lapis = (warna: string | CanvasGradient, l: number, dx: number, dy: number) => { c.fillStyle = warna; for (const j of isi) pita(c, j.t, j.n, l, dx, dy, !j.utuh); };
  lapis('rgba(20,18,40,.4)', lebar * 1.5, lebar * 0.22, lebar * 0.34);
  lapis('#7a4b10', lebar * 1.16, 0.3, 0.5);
  lapis(logam(c, w, h), lebar, 0, 0);
  lapis('rgba(255,250,214,.85)', lebar * 0.26, -lebar * 0.16, -lebar * 0.2);
  /* Emas menggenang di pangkal cabang. */
  c.fillStyle = logam(c, w, h);
  for (const j of isi) { const [x, y] = j.t[0]; const u = lebar * 0.62; jejak(c, [[x - u, y - u * 0.2], [x - u * 0.1, y - u * 0.9], [x + u * 0.9, y - u * 0.3], [x + u * 0.5, y + u * 0.8], [x - u * 0.6, y + u * 0.7]]); c.fill(); }
  if (!pendar) return;
  /* Kepala emas: pendar memanjang mengikuti uratnya. */
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [l, a, n] of [[3.4, 0.28, 11], [2, 0.4, 8], [1, 0.8, 5]]) { c.fillStyle = `rgba(255,206,110,${a})`; for (const j of isi) if (!j.utuh) { const e = j.t.slice(Math.max(0, j.n - n), j.n); pita(c, e, e.length, lebar * l, 0, 0, true); } }
  c.restore();
}
/** Retak yang belum berisi emas: celah gelap tipis. */
export function lukisCelah(c: CanvasRenderingContext2D, jalur: Pick<Jalur, 't'>[], lebar = 2.4) {
  for (const [warna, l, d] of [['rgba(255,255,255,.7)', lebar * 0.6, 1.3], ['rgba(22,26,48,.75)', lebar, 0]] as const) { c.fillStyle = warna; for (const j of jalur) pita(c, j.t, j.t.length, l, d, d, false); }
}
/** Cahaya keemasan di sepanjang urat, 0-1. */
export function lukisPendar(c: CanvasRenderingContext2D, jalur: Pick<Jalur, 't'>[], kuat: number, lebar: number) {
  if (kuat < 0.01) return;
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [l, a] of [[9, 0.1], [5, 0.16], [2.4, 0.3], [1, 0.5]]) { c.fillStyle = `rgba(255,196,92,${(a * kuat).toFixed(3)})`; for (const j of jalur) pita(c, j.t, j.t.length, lebar * l, 0, 0, false); }
  c.restore();
}
/** Batas dua keping sebagai jalur emas yang mengalir dari kedua ujungnya. */
export function jalurBatas({ t }: Batas): Jalur[] {
  const m = Math.ceil(t.length / 2);
  const p = (a: Titik[]) => a.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - a[i][0], q[1] - a[i][1]), 0);
  const [a, b] = [t.slice(0, m + 1), t.slice(m - 1).reverse()];
  return [a, b].filter((x) => x.length > 1).map((x) => ({ t: x, mulai: 0, panjang: p(x) }));
}

export type Resep = { isi: (k: Keping, i: number) => Isi; pucat?: (k: Keping, i: number) => number; lebar?: number; bentang?: OpsiLukis['bentang'] };
/** Semua keping dalam keadaan menempel. */
export function lukisUtuh(c: CanvasRenderingContext2D, p: Pecahan, motif: Lukisan, r: Resep, dari = 0, sampai = Infinity) {
  p.keping.forEach((k, i) => {
    if (i < dari || i >= sampai) return;
    const isi = r.isi(k, i); lukisKeping(c, k, { isi, motif, i, lebar: r.lebar, pucat: r.pucat?.(k, i), bentang: isi === 'burung' ? r.bentang : undefined }); });
}
