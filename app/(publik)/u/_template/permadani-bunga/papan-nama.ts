import { acak, geserSel, ketupat, kisiTeks, sel, WOL, type Kisi, type Warna } from './wol';

/* Papan nama tamu: lungsin dengan pola nama, lalu ditenun baris demi baris dari bawah. */
export class PapanNama {
  private kisi: Kisi;
  private warna: Warna[];
  private r = acak(77);
  readonly R: number;
  readonly K: number;
  constructor(private c: CanvasRenderingContext2D, private sw: number, private sh: number, K: number, R: number, baris: string[], huruf: string, tebal: number) {
    this.K = K; this.R = R;
    const [px, py] = [5, 13];
    const dalam = kisiTeks(baris, huruf, K - px * 2, R - py * 2, tebal);
    this.kisi = { K, R, isi: new Uint8Array(K * R) };
    for (let y = 0; y < dalam.R; y++) for (let x = 0; x < dalam.K; x++) this.kisi.isi[(y + py) * K + x + px] = dalam.isi[y * dalam.K + x];
    this.warna = new Array<Warna>(K * R);
    for (let y = 0; y < R; y++) for (let x = 0; x < K; x++) this.warna[y * K + x] = this.dasar(x, y);
    this.tabur();
  }
  private dasar(x: number, y: number): Warna {
    if (this.kisi.isi[y * this.K + x]) return WOL.krem;
    const b = Math.min(y, this.R - 1 - y);
    if (b < 1) return WOL.coklat;
    if (b < 2 || b === 10) return WOL.mustar;
    if (b < 10) { const k = ketupat(x, Math.floor((b - 2) * 0.86)); return k === 2 ? WOL.mawar : k ? WOL.krem : WOL.malam; }
    return WOL.merah;
  }
  /** Bunga kecil di sela huruf, berjarak dari tulisannya. */
  private tabur() {
    const r = acak(19);
    const { K, R, kisi } = this;
    for (let n = 0; n < 90; n++) {
      const [x, y] = [3 + Math.floor(r() * (K - 6)), 16 + Math.floor(r() * (R - 32))];
      let bebas = true;
      for (let b = -6; b <= 6 && bebas; b++) for (let a = -3; a <= 3; a++) { const i = (y + b) * K + x + a; if (kisi.isi[i] || (this.warna[i] && this.warna[i] !== WOL.merah)) { bebas = false; break; } }
      if (!bebas) continue;
      const w = [WOL.mustar, WOL.mawar, WOL.langit][n % 3];
      for (const [a, b, z] of [[0, 0, WOL.krem], [0, -1, w], [0, 1, w], [-1, 0, w], [1, 0, w], [0, 2, WOL.lumut], [0, 3, WOL.lumut], [1, 3, WOL.lumut]] as [number, number, Warna][]) this.warna[(y + b) * K + x + a] = z;
    }
  }
  /** Lungsin dan pola nama yang belum ditenun. */
  pola() {
    const { c, sw, sh, K, R, kisi } = this;
    c.fillStyle = '#8d6a45'; c.fillRect(0, 0, K * sw, R * sh);
    c.fillStyle = '#f3e6c9'; for (let x = 0; x < K; x++) c.fillRect(x * sw, 0, Math.max(2, sw - 1), R * sh);
    c.fillStyle = '#6b2a20'; for (let y = 0; y < R; y++) for (let x = 0; x < K; x++) if (kisi.isi[y * K + x]) c.fillRect(x * sw + geserSel(y, sw), y * sh, sw, sh);
  }
  /** Tenun satu baris; 0 = paling bawah. */
  tenun(b: number) {
    const { c, sw, sh, K, R } = this;
    const y = R - 1 - b;
    if (y < 0) return;
    const f = 0.97 + this.r() * 0.06;
    for (let x = 0; x <= K; x++) sel(c, x * sw + geserSel(y, sw), y * sh, sw, sh, this.warna[y * K + Math.min(x, K - 1)], f * (0.96 + this.r() * 0.08));
  }
}
