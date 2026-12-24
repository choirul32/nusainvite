/* Geometri ukiran: semuanya dihitung, bukan digambar tangan, supaya garisnya benar-benar menyambung.
   Titik nol = pusat; sudut 0 menghadap ke atas. */

type Titik = [number, number];
const f = (n: number) => +n.toFixed(2);
export const titik = (r: number, sudut: number): Titik => [Math.sin(sudut) * r, -Math.cos(sudut) * r];
const garis = (t: Titik[]) => `M${t.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}Z`;

/** Bintang {n/k}: titik ke-i disambung ke titik ke-(i+k). Garisnya saling melewati, jadi cocok untuk anyaman. */
export function bintangGaris(n: number, k: number, r: number, putar = 0): string {
  const sudut = (i: number) => ((i / n) * 2 + 0) * Math.PI + putar;
  const sudah = new Set<number>();
  let d = '';
  for (let m = 0; m < n; m++) {
    if (sudah.has(m)) continue;
    const t: Titik[] = [];
    for (let i = m; !sudah.has(i); i = (i + k) % n) { sudah.add(i); t.push(titik(r, sudut(i))); }
    d += garis(t);
  }
  return d;
}

/** Bintang berisi (hanya tepi luarnya): n ujung di `r`, lekuk di `dalam`. */
export function bintang(n: number, r: number, dalam: number, putar = 0): string {
  return garis(Array.from({ length: n * 2 }, (_, i) => titik(i % 2 ? dalam : r, (i / n) * Math.PI + putar)));
}
export const segi = (n: number, r: number, putar = 0) => garis(Array.from({ length: n }, (_, i) => titik(r, (i / n) * Math.PI * 2 + putar)));

/** Jari-jari lekuk bintang {n/k}: tempat dua garis bertetangga bertemu. */
export const lekuk = (n: number, k: number, r: number) => (r * Math.cos((Math.PI * k) / n)) / Math.cos((Math.PI * (k - 1)) / n);

/** Kelopak panjang bersudut di antara bintang dalam dan tepi (ciri mawar geometris). */
export function kelopak(n: number, a: number, b: number, lebar: number, putar = 0): string[] {
  return Array.from({ length: n }, (_, i) => {
    const s = (i / n) * Math.PI * 2 + putar;
    const p = (r: number, x: number): Titik => { const [c, d] = [Math.sin(s), -Math.cos(s)]; return [c * r - d * x, d * r + c * x]; };
    const t = (b - a) * 0.3;
    return garis([p(a, 0), p(a + t, lebar), p(b - t * 0.55, lebar), p(b, 0), p(b - t * 0.55, -lebar), p(a + t, -lebar)]);
  });
}

/** Potongan cincin dari sudut `dari` sampai `ke`. */
export function juring(a: number, b: number, dari: number, ke: number): string {
  const [p, q, r, s] = [titik(b, dari), titik(b, ke), titik(a, ke), titik(a, dari)];
  return `M${f(p[0])} ${f(p[1])}A${b} ${b} 0 0 1 ${f(q[0])} ${f(q[1])}L${f(r[0])} ${f(r[1])}A${a} ${a} 0 0 0 ${f(s[0])} ${f(s[1])}Z`;
}
export const cincin = (a: number, b: number) => `M0 ${-b}A${b} ${b} 0 1 1 0 ${b}A${b} ${b} 0 1 1 0 ${-b}ZM0 ${-a}A${a} ${a} 0 1 0 0 ${a}A${a} ${a} 0 1 0 0 ${-a}Z`;

/** Lengkung meruncing selebar w setinggi h; `t` = tinggi bagian melengkungnya. */
export const lengkung = (w: number, h: number, t: number) => `M0 ${h}V${t}C0 ${f(t * 0.5)} ${f(w * 0.2)} ${f(t * 0.3)} ${f(w / 2)} 0C${f(w * 0.8)} ${f(t * 0.3)} ${w} ${f(t * 0.5)} ${w} ${t}V${h}Z`;
