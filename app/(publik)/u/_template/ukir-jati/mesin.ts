import { FS, VS } from './arsir';

/* Bengkel cahaya: satu konteks WebGL untuk semua ukiran di halaman. Tiap ukiran disusun dulu sebagai dua kanvas
   kecil (tinggi dan cat), lalu dicetak ke kanvas biasa. Tanpa WebGL, `manual.ts` menghitungnya di CPU. */

export type Rupa = { kayu?: 'jati' | 'tua' | 'muda'; /** Warna dasar lekukan. */ tanah?: 'merah' | 'hijau' | 'gelap'; /** Kedalaman, piksel CSS. */ tebal?: number; /** Geser serat supaya tiap papan berbeda. */ serat?: number };
export type Susunan = { w: number; h: number; tinggi: HTMLCanvasElement; cat: HTMLCanvasElement; rupa: Rupa };
export type Cetak = { cahaya?: [number, number]; /** 0 papan rata, 1 selesai dipahat. */ pahat?: number; /** 0 baru dipahat, 1 sudah digosok dan disepuh. */ jadi?: number; /** Ketelitian bayangan, 1-16. */ langkah?: number };
export interface Ukiran { cetak: (ke: HTMLCanvasElement, titik: number, o?: Cetak) => void; /** Topeng pahatan bebas (putih = dipahat). */ topeng: (el: HTMLCanvasElement) => void; /** Unggah ulang setelah susunannya diubah. */ perbarui: (apa?: 'cat' | 'tinggi') => void; lepas: () => void }

export const TANAH: Record<string, [number, number, number, number]> = { merah: [0.27, 0.045, 0.035, 0.9], hijau: [0.06, 0.135, 0.075, 0.9], gelap: [0.10, 0.055, 0.03, 0.75] };
const NAMA = ['T', 'C', 'P', 'K', 'luas', 'lampu', 'serat', 'tebal', 'jadi', 'pahat', 'adaTopeng', 'muda', 'tua', 'langkah', 'tanah'] as const;

export class Bengkel {
  readonly el = document.createElement('canvas');
  private g: WebGL2RenderingContext;
  private u = {} as Record<(typeof NAMA)[number], WebGLUniformLocation | null>;
  private kayu: WebGLTexture;
  constructor(kayu: HTMLImageElement) {
    const g = this.el.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
    if (!g) throw new Error('tanpa WebGL');
    this.g = g;
    const p = g.createProgram();
    for (const [jenis, isi] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, FS]] as const) {
      const s = g.createShader(jenis);
      if (!s) throw new Error('shader');
      g.shaderSource(s, isi); g.compileShader(s); g.attachShader(p, s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s) ?? 'shader');
    }
    g.linkProgram(p); g.useProgram(p);
    for (const n of NAMA) this.u[n] = g.getUniformLocation(p, n);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
    (['T', 'C', 'P', 'K'] as const).forEach((n, i) => g.uniform1i(this.u[n], i));
    this.kayu = this.tekstur(kayu, true, true);
  }
  get mati() { return this.g.isContextLost(); }
  private tekstur(isi: TexImageSource, mip: boolean, ulang = false, lama?: WebGLTexture): WebGLTexture {
    const g = this.g;
    const t = lama ?? g.createTexture();
    g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, isi);
    if (mip) g.generateMipmap(g.TEXTURE_2D);
    if (!lama) {
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      for (const a of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, a, ulang ? g.REPEAT : g.CLAMP_TO_EDGE);
    }
    return t;
  }
  siapkan(s: Susunan): Ukiran {
    const g = this.g;
    const T = this.tekstur(s.tinggi, true);
    const C = this.tekstur(s.cat, false);
    let P: WebGLTexture | null = null;
    const r = s.rupa;
    return {
      topeng: (el) => { P = this.tekstur(el, false, false, P ?? undefined); },
      perbarui: (apa) => { if (apa !== 'cat') this.tekstur(s.tinggi, true, false, T); if (apa !== 'tinggi') this.tekstur(s.cat, false, false, C); },
      lepas: () => { g.deleteTexture(T); g.deleteTexture(C); if (P) g.deleteTexture(P); },
      cetak: (ke, titik, o = {}) => {
        const [w, h] = [Math.max(1, Math.round(s.w * titik)), Math.max(1, Math.round(s.h * titik))];
        /* Kanvas kerja hanya membesar, supaya tidak dialokasikan ulang tiap cetakan. */
        if (this.el.width < w || this.el.height < h) { this.el.width = Math.max(this.el.width, w); this.el.height = Math.max(this.el.height, h); }
        g.viewport(0, this.el.height - h, w, h); g.enable(g.SCISSOR_TEST); g.scissor(0, this.el.height - h, w, h);
        [T, C, P ?? C, this.kayu].forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); });
        const u = this.u;
        const [lx, ly] = o.cahaya ?? [-0.62, -0.5];
        g.uniform2f(u.luas, s.w, s.h); g.uniform2f(u.lampu, lx, ly); g.uniform2f(u.serat, (r.serat ?? 0) * 137.3, (r.serat ?? 0) * 61.7);
        g.uniform1f(u.tebal, r.tebal ?? 15); g.uniform1f(u.jadi, o.jadi ?? 1); g.uniform1f(u.pahat, o.pahat ?? 1); g.uniform1f(u.adaTopeng, P && o.pahat === undefined ? 1 : 0);
        g.uniform1f(u.muda, r.kayu === 'muda' ? 0.62 : 0); g.uniform1f(u.tua, r.kayu === 'tua' ? 1 : 0); g.uniform1f(u.langkah, o.langkah ?? 16);
        g.uniform4fv(u.tanah, r.tanah ? TANAH[r.tanah] : [0, 0, 0, 0]);
        g.drawArrays(g.TRIANGLES, 0, 3);
        if (ke.width !== w || ke.height !== h) { ke.width = w; ke.height = h; }
        const c = ke.getContext('2d');
        c?.clearRect(0, 0, w, h); c?.drawImage(this.el, 0, 0, w, h, 0, 0, w, h);
      },
    };
  }
}
