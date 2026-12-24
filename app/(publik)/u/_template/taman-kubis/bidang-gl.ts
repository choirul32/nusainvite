import { BANYAK, TITIK } from './bidang-lukis';

/* Menggambar 80 bidang lukisan yang bergerak (WebGL 1, tanpa pustaka). Tiap bidang membawa sobekan dari dua
   lukisan sekaligus: asalnya dan tujuannya. Di ujung gerak semua bidang tepat menyambung menjadi lukisan utuh.
   Letak dihitung di CPU; yang mahal hanya mengisi piksel, dan itu pun hanya saat ada yang bergerak. */

const MUKA = TITIK + 1;
const ANGKA = 10;
const TITIK_GL = `
attribute vec2 p; attribute vec4 u; attribute vec4 k;
uniform vec2 l;
varying vec4 vu; varying vec4 vk;
void main() { vu = u; vk = k; gl_Position = vec4(p.x / l.x * 2. - 1., 1. - p.y / l.y * 2., 0., 1.); }`;
/* k = campuran tujuan, terangkat (negatif = bayangannya), kepekatan, jarak dari tepi. */
const WARNA_GL = `
precision mediump float;
uniform sampler2D a; uniform sampler2D b;
varying vec4 vu; varying vec4 vk;
void main() {
  vec4 c = mix(texture2D(a, vu.xy), texture2D(b, vu.zw), vk.x);
  float n = abs(vk.y);
  if (vk.y < -.01) { gl_FragColor = vec4(.04, .03, .08, 1.) * c.a * .42 * n * vk.z; return; }
  float t = dot(c.rgb, vec3(.33));
  float g = smoothstep(.012, .05 + .07 * t, vk.w);
  c.rgb = mix(c.rgb, c.rgb * g + vec3(.05, .04, .06) * c.a * (1. - g), n);
  gl_FragColor = c * vk.z;
}`;

export type LetakBidang = {
  /** Titik di layar, x lalu y. */ p: Float32Array; /** Titik di lukisan asal dan tujuan, 0-1. */ ua: Float32Array; ub: Float32Array; dari: number;
  campur: number; /** 0 = menempel di lukisan, 1 = melayang. */ angkat: number; pekat: number;
};

export class BidangGl {
  private gl: WebGLRenderingContext;
  private isi = new Float32Array(BANYAK * 2 * MUKA * ANGKA);
  private n = 0;
  private gambar = new Map<string, WebGLTexture>();
  private lu: WebGLUniformLocation | null;
  private l = 1;
  private t = 1;

  static buat(k: HTMLCanvasElement): BidangGl | null {
    try {
      const gl = k.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, powerPreference: 'low-power' });
      return gl ? new BidangGl(k, gl) : null;
    } catch { return null; }
  }

  private constructor(private k: HTMLCanvasElement, gl: WebGLRenderingContext) {
    this.gl = gl;
    const s = (jenis: number, isi: string) => {
      const x = gl.createShader(jenis);
      if (!x) throw new Error('shader');
      gl.shaderSource(x, isi); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x) ?? 'shader');
      return x;
    };
    const pr = gl.createProgram();
    if (!pr) throw new Error('program');
    gl.attachShader(pr, s(gl.VERTEX_SHADER, TITIK_GL)); gl.attachShader(pr, s(gl.FRAGMENT_SHADER, WARNA_GL));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error('program');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, this.isi.byteLength, gl.DYNAMIC_DRAW);
    ([['p', 2, 0], ['u', 4, 2], ['k', 4, 6]] as const).forEach(([nama, u, geser]) => {
      const a = gl.getAttribLocation(pr, nama);
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, u, gl.FLOAT, false, ANGKA * 4, geser * 4);
    });
    /* Kipas segitiga dari titik tengah tiap bidang. */
    const urut = new Uint16Array(BANYAK * 2 * TITIK * 3);
    for (let i = 0, q = 0; i < BANYAK * 2; i++) for (let j = 0; j < TITIK; j++) { urut[q++] = i * MUKA; urut[q++] = i * MUKA + 1 + j; urut[q++] = i * MUKA + 1 + ((j + 1) % TITIK); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, urut, gl.STATIC_DRAW);
    gl.uniform1i(gl.getUniformLocation(pr, 'a'), 0); gl.uniform1i(gl.getUniformLocation(pr, 'b'), 1);
    this.lu = gl.getUniformLocation(pr, 'l');
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.clearColor(0, 0, 0, 0);
  }

  ukuran(l: number, t: number, d: number) {
    const [w, h] = [Math.round(l * d), Math.round(t * d)];
    this.l = l; this.t = t;
    if (this.k.width !== w || this.k.height !== h) { this.k.width = w; this.k.height = h; }
    this.gl.viewport(0, 0, w, h);
  }

  punya(nama: string) { return this.gambar.has(nama); }
  pasang(nama: string, im: TexImageSource) {
    const gl = this.gl;
    if (this.gambar.has(nama)) return;
    const x = gl.createTexture();
    if (!x) return;
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const s of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, s, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    this.gambar.set(nama, x);
  }
  /** Simpan hanya gambar yang masih dipakai. */
  sisakan(nama: string[]) { for (const [n, x] of this.gambar) if (!nama.includes(n)) { this.gl.deleteTexture(x); this.gambar.delete(n); } }

  bersih() { this.gl.clear(this.gl.COLOR_BUFFER_BIT); }
  mulai() { this.n = 0; }

  private muka(b: LetakBidang, dx: number, dy: number, angkat: number, lebih: number) {
    const { isi } = this;
    let o = this.n++ * MUKA * ANGKA;
    const T = TITIK;
    let [mx, my, ax, ay, bx, by] = [0, 0, 0, 0, 0, 0];
    for (let j = 0; j < T; j++) { mx += b.p[j * 2]; my += b.p[j * 2 + 1]; ax += b.ua[b.dari + j * 2]; ay += b.ua[b.dari + j * 2 + 1]; bx += b.ub[b.dari + j * 2]; by += b.ub[b.dari + j * 2 + 1]; }
    mx /= T; my /= T; ax /= T; ay /= T; bx /= T; by /= T;
    for (let j = -1; j < T; j++) {
      const q = j * 2;
      const [x, y, u, v, s, w] = j < 0 ? [mx, my, ax, ay, bx, by] : [b.p[q], b.p[q + 1], b.ua[b.dari + q], b.ua[b.dari + q + 1], b.ub[b.dari + q], b.ub[b.dari + q + 1]];
      /* Tiap bidang dilebihkan sedikit supaya tidak ada celah tipis di sambungannya. */
      const f = j < 0 ? 0 : lebih / (Math.hypot(x - mx, y - my) || 1);
      isi[o++] = x + (x - mx) * f + dx; isi[o++] = y + (y - my) * f + dy;
      isi[o++] = u + (u - ax) * f; isi[o++] = v + (v - ay) * f; isi[o++] = s + (s - bx) * f; isi[o++] = w + (w - by) * f;
      isi[o++] = b.campur; isi[o++] = angkat; isi[o++] = b.pekat; isi[o++] = j < 0 ? 1 : 0;
    }
  }
  bidang(b: LetakBidang) {
    if (b.pekat <= 0.004) return;
    if (b.angkat > 0.02) this.muka(b, 3 + b.angkat * 7, 5 + b.angkat * 13, -b.angkat, 0);
    this.muka(b, 0, 0, b.angkat, 0.9 * (1 - b.angkat));
  }
  selesai(a: string, b: string) {
    const gl = this.gl;
    this.bersih();
    if (!this.n) return;
    const [x, y] = [this.gambar.get(a) ?? this.gambar.get(b), this.gambar.get(b) ?? this.gambar.get(a)];
    if (!x || !y) return;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, y);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, x);
    gl.uniform2f(this.lu, this.l, this.t);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.isi.subarray(0, this.n * MUKA * ANGKA));
    gl.drawElements(gl.TRIANGLES, this.n * TITIK * 3, gl.UNSIGNED_SHORT, 0);
  }
  lepas() { this.sisakan([]); this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
