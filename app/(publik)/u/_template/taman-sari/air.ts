import { FS, VS } from './shader';

/* Penggambar air. `Air` memakai WebGL; `airCadangan` menggambar versi diam di kanvas 2D untuk
   perangkat tanpa WebGL. Istana dan lampunya berkas SVG di /taman-sari/. */

export type Keadaan = { W: number; H: number; rasio: number; skala: number; wl: number; malam: number; waktu: number; riak: Float32Array };

export function muatGambar(src: string): Promise<HTMLImageElement> {
  return new Promise((ok, gagal) => {
    const im = new Image();
    im.onload = () => ok(im);
    im.onerror = () => gagal(new Error(`Gagal memuat ${src}`));
    im.src = src;
  });
}

const NAMA = ['R', 't', 'wl', 'sk', 'malam', 'bg', 'lp', 'rp'] as const;

export class Air {
  siap = false;
  private u: Partial<Record<(typeof NAMA)[number], WebGLUniformLocation | null>> = {};

  constructor(private gl: WebGLRenderingContext) {}

  private bayang(jenis: number, sumber: string): WebGLShader {
    const { gl } = this;
    const o = gl.createShader(jenis);
    if (!o) throw new Error('Shader tidak bisa dibuat');
    gl.shaderSource(o, sumber);
    gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o) ?? 'Shader gagal');
    return o;
  }

  async susun(istana: HTMLImageElement, lebarLayar: number): Promise<void> {
    const { gl } = this;
    const pr = gl.createProgram();
    gl.attachShader(pr, this.bayang(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, this.bayang(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('Program gagal');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const k of NAMA) this.u[k] = gl.getUniformLocation(pr, k);

    const lampu = await muatGambar('/taman-sari/lampu.svg');
    const besar = Math.min(lebarLayar > 1100 ? 4096 : 2048, gl.getParameter(gl.MAX_TEXTURE_SIZE) as number);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    ([[istana, besar], [lampu, 1024]] as const).forEach(([im, l], i) => {
      const c = document.createElement('canvas');
      c.width = l;
      c.height = l / 4;
      c.getContext('2d')?.drawImage(im, 0, 0, l, l / 4);
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    });
    gl.uniform1i(this.u.bg ?? null, 0);
    gl.uniform1i(this.u.lp ?? null, 1);
    this.siap = true;
  }

  gambar(k: Keadaan): void {
    if (!this.siap) return;
    const { gl, u } = this;
    const { width, height } = gl.canvas;
    gl.viewport(0, 0, width, height);
    gl.uniform2f(u.R ?? null, width, height);
    gl.uniform1f(u.t ?? null, k.waktu);
    gl.uniform1f(u.wl ?? null, k.wl * k.rasio);
    gl.uniform1f(u.sk ?? null, k.skala * k.rasio);
    gl.uniform1f(u.malam ?? null, k.malam);
    gl.uniform3fv(u.rp ?? null, k.riak);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}

/** Langit, istana, dan pantulan sederhana di kanvas 2D. */
export function airCadangan(cx: CanvasRenderingContext2D, istana: HTMLImageElement | null, k: Keadaan): void {
  const { W, H, wl, malam, skala } = k;
  const isi = (y0: number, y1: number, warna: string[]) => {
    if (y1 <= y0) return;
    const g = cx.createLinearGradient(0, y0, 0, y1);
    warna.forEach((w, i) => g.addColorStop(i / (warna.length - 1), w));
    cx.fillStyle = g;
    cx.fillRect(0, y0, W, y1 - y0);
  };
  isi(0, wl, ['#0f4057', '#2b6b80', '#f0a981']);
  isi(Math.max(0, wl), H, ['#a8746a', '#0d4452', '#062530']);
  if (istana && wl > 0) {
    const l = 2048 * skala;
    const t = 512 * skala;
    cx.drawImage(istana, W / 2 - l / 2, wl - t, l, t);
    cx.save();
    cx.translate(0, wl * 2);
    cx.scale(1, -1);
    cx.globalAlpha = 0.35;
    cx.drawImage(istana, W / 2 - l / 2, wl - t, l, t);
    cx.restore();
  }
  cx.fillStyle = `rgba(3,20,34,${(malam * 0.6).toFixed(3)})`;
  cx.fillRect(0, 0, W, H);
}
