import { FS, VS } from './shader';

/* Penggambar air. `Air` memakai WebGL; `airCadangan` menggambar versi diam di kanvas 2D untuk
   perangkat tanpa WebGL. Istana berupa gambar gouache; cahaya lampunya dibuat di sini. */

/** Ukuran istana dalam satuan gambar; `skala` mengubahnya ke px layar. */
export const ISTANA = { L: 1400, T: 609 };

/* Letak lampu di gambar istana: [x, y dari atas, jari-jari] sebagai pecahan lebar/tinggi. */
const LAMPU: [number, number, number][] = [
  [0.055, 0.86, 0.03], [0.122, 0.86, 0.03], [0.189, 0.86, 0.03], [0.811, 0.86, 0.03], [0.878, 0.86, 0.03], [0.945, 0.86, 0.03],
  [0.5, 0.9, 0.075], [0.5, 0.35, 0.025], [0.295, 0.76, 0.04], [0.706, 0.76, 0.04],
];

function petaLampu(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 700;
  c.height = 304;
  const g = c.getContext('2d');
  if (!g) return c;
  g.fillStyle = '#000';
  g.fillRect(0, 0, c.width, c.height);
  g.globalCompositeOperation = 'lighter';
  for (const [x, y, j] of LAMPU) {
    const r = g.createRadialGradient(x * 700, y * 304, 0, x * 700, y * 304, j * 700);
    r.addColorStop(0, '#c00');
    r.addColorStop(0.35, '#600');
    r.addColorStop(1, '#000');
    g.fillStyle = r;
    g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}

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

  susun(istana: HTMLImageElement): void {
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

    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    [istana, petaLampu()].forEach((c, i) => {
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
    const l = ISTANA.L * skala;
    const t = ISTANA.T * skala;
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
