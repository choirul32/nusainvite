import { FS, FS_TARIK, VS } from './arsir';

/* Bak tinta: penggambar kertas marmer di WebGL 2, tanpa pustaka. Hanya menggambar saat diminta.
   Satuan letak = 100 piksel CSS, supaya kerapatan urat sama di semua ukuran layar. */

/** Satu warna tinta: "#rrggbb" atau "emas", dan lebar pitanya. */
export type Tinta = [warna: string, lebar: number];
export type Sisir = { jenis: 1 | 2 | 3; jarak: number; tarik: number; sudut?: number; geser?: number; tajam?: number; /** 0 = rata seperti mesin, 1 = tangan yang goyah. */ goyang?: number; /** Sapuan sudah sampai sejauh ini dari atas. */ sampai?: number };
export type Setelan = {
  tinta: Tinta[]; /** Paling banyak enam; yang pertama = sisir terakhir yang lewat. */ sisir?: Sisir[];
  alun?: { besar: number; rapat: number; benih?: number; miring?: number };
  /** Batu pucat berurat retak. `isi` 0 = polos, 1 = penuh tinta. */ pualam?: { isi: number };
  /** Tulisan yang ditarik tinta: 0 = terbaca, 1 = hanyut penuh. */ larut?: number; /** 0 = tulisan belum tampak. */ muncul?: number; basah?: number; waktu?: number; lampu?: [number, number];
  /** Lembar digulung lepas dari sudut kanan bawah: letak garis lipat dan jari-jarinya. */ gulung?: { arah: [number, number]; letak: number; jari: number } | null;
  tintaTeks?: string;
};

const rgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as [number, number, number];

export class Marmer {
  private readonly gl: WebGL2RenderingContext;
  private readonly lukis: WebGLProgram; private readonly seret: WebGLProgram;
  private readonly tempat = new Map<string, WebGLUniformLocation | null>();
  private peta: [WebGLTexture, WebGLTexture] | null = null; private bingkai: WebGLFramebuffer | null; private teks: WebGLTexture | null = null;
  private pw = 0; private ph = 0; private w = 1; private h = 1; private pakaiPeta = false;
  /** Melempar galat bila WebGL 2 atau tekstur setengah presisi tidak tersedia. */
  constructor(readonly el: HTMLCanvasElement, simpan = false) {
    const gl = el.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: simpan, powerPreference: 'low-power' });
    if (!gl || !(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('WebGL 2 tidak ada');
    this.gl = gl;
    this.lukis = this.program(FS); this.seret = this.program(FS_TARIK);
    this.bingkai = gl.createFramebuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  }
  private program(fs: string): WebGLProgram {
    const { gl } = this;
    const p = gl.createProgram();
    for (const [jenis, isi] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(jenis);
      if (!s) throw new Error('shader');
      gl.shaderSource(s, isi); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
      gl.attachShader(p, s);
    }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program');
    return p;
  }
  private u(p: WebGLProgram, n: string) {
    const k = (p === this.lukis ? 'l' : 's') + n;
    if (!this.tempat.has(k)) this.tempat.set(k, this.gl.getUniformLocation(p, n));
    return this.tempat.get(k) ?? null;
  }
  private tekstur(w: number, h: number): WebGLTexture {
    const { gl } = this;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  }
  /** Ukuran CSS dan kerapatan piksel. Tarikan yang sudah ada ikut hilang bila ukurannya berubah. */
  ukuran(w: number, h: number, titik: number): void {
    this.w = w; this.h = h;
    this.el.width = Math.round(w * titik); this.el.height = Math.round(h * titik);
    this.peta?.forEach((t) => this.gl.deleteTexture(t));
    this.peta = null; this.pakaiPeta = false;
    this.pw = Math.max(8, Math.round(w / 2.6)); this.ph = Math.max(8, Math.round(h / 2.6));
  }
  /** Ganti kerapatan piksel tanpa menghapus tarikan. */
  kerapatan(titik: number): void { this.el.width = Math.round(this.w * titik); this.el.height = Math.round(this.h * titik); }
  private siapPeta(): void {
    if (this.peta) return;
    this.peta = [this.tekstur(this.pw, this.ph), this.tekstur(this.pw, this.ph)];
    const { gl } = this;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bingkai);
    for (const t of this.peta) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('bingkai');
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  private langkah(isi: (p: WebGLProgram) => void): void {
    this.siapPeta();
    const { gl, peta } = this;
    if (!peta) return;
    gl.useProgram(this.seret); gl.viewport(0, 0, this.pw, this.ph);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.bingkai);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, peta[1], 0);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, peta[0]);
    gl.uniform1i(this.u(this.seret, 'peta'), 0); gl.uniform2f(this.u(this.seret, 'luas'), this.w / 100, this.h / 100);
    isi(this.seret);
    gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    peta.reverse(); this.pakaiPeta = true;
  }
  /** Seret tinta dari satu titik ke titik lain (piksel CSS). `jari` = lebar pengaruhnya. */
  tarik(x0: number, y0: number, x1: number, y1: number, jari = 34): void {
    const n = Math.min(24, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (jari * 0.3)));
    for (let i = 0; i < n; i++) {
      this.langkah((p) => {
        const { gl } = this;
        gl.uniform1i(this.u(p, 'mode'), 0); gl.uniform1f(this.u(p, 'jari'), jari / 100);
        gl.uniform2f(this.u(p, 'titik'), (x0 + ((x1 - x0) * (i + 0.5)) / n) / 100, (y0 + ((y1 - y0) * (i + 0.5)) / n) / 100);
        gl.uniform2f(this.u(p, 'arah'), (x1 - x0) / n / 100, (y1 - y0) / n / 100);
      });
    }
  }
  /** Tanamkan sisir yang sudah tuntas ke lembar, supaya sapuan berikutnya bekerja di atasnya. */
  tanam(sisir: Sisir[]): void { this.langkah((p) => { this.gl.uniform1i(this.u(p, 'mode'), 1); this.kirimSisir(p, sisir); }); }
  polos(): void { this.peta?.forEach((t) => this.gl.deleteTexture(t)); this.peta = null; this.pakaiPeta = false; }
  /** Kanvas tulisan: merah = huruf, hijau = kertas kosong di sekeliling huruf. */
  tulisan(sumber: HTMLCanvasElement | null): void {
    const { gl } = this;
    if (!sumber) { this.teks = null; return; }
    this.teks ??= gl.createTexture();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.teks);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sumber);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  private kirimSisir(p: WebGLProgram, daftar: Sisir[]): void {
    const [a, b] = [new Float32Array(24), new Float32Array(24)];
    daftar.slice(0, 6).forEach((s, i) => { a.set([s.jenis, s.jarak, s.tarik, s.sudut ?? 0], i * 4); b.set([s.geser ?? 0, s.sampai ?? 999, s.tajam ?? 2, s.goyang ?? 0.5], i * 4); });
    this.gl.uniform4fv(this.u(p, 'A'), a); this.gl.uniform4fv(this.u(p, 'B'), b);
  }
  gambar(o: Setelan): void {
    const { gl } = this;
    const p = this.lukis;
    const isi = (n: string, v: number) => gl.uniform1f(this.u(p, n), v);
    gl.useProgram(p); gl.viewport(0, 0, this.el.width, this.el.height);
    const warna = new Float32Array(96); const tepi = new Float32Array(25);
    const tinta = o.tinta.slice(0, 24);
    tinta.forEach(([w, l], i) => { warna.set(w === 'emas' ? [0.82, 0.6, 0.26, 1] : [...rgb(w), 0], i * 4); tepi[i + 1] = tepi[i] + l; });
    gl.uniform4fv(this.u(p, 'W'), warna); gl.uniform1fv(this.u(p, 'E'), tepi); gl.uniform1i(this.u(p, 'nW'), tinta.length);
    this.kirimSisir(p, o.sisir ?? []);
    gl.uniform2f(this.u(p, 'luas'), this.w / 100, this.h / 100);
    gl.uniform4f(this.u(p, 'alun'), o.alun?.besar ?? 0, o.alun?.rapat ?? 1, o.alun?.benih ?? 0, o.alun?.miring ?? 0);
    isi('dasar', o.pualam ? 1 : 0); isi('krem', o.pualam?.isi ?? 0); isi('adaPeta', this.pakaiPeta ? 1 : 0); isi('adaTeks', this.teks ? 1 : 0);
    isi('larut', o.larut ?? 0); isi('muncul', o.muncul ?? 1); isi('basah', o.basah ?? 0); isi('waktu', o.waktu ?? 0);
    gl.uniform2f(this.u(p, 'lampu'), ...(o.lampu ?? [0, 0])); gl.uniform3f(this.u(p, 'wTeks'), ...rgb(o.tintaTeks ?? '#1d2350'));
    gl.uniform4f(this.u(p, 'gulung'), o.gulung?.arah[0] ?? 0, o.gulung?.arah[1] ?? 0, o.gulung?.letak ?? 0, o.gulung?.jari ?? 0);
    if (this.peta) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.peta[0]); }
    gl.uniform1i(this.u(p, 'peta'), 0);
    if (this.teks) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.teks); }
    gl.uniform1i(this.u(p, 'teks'), 1);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  lepas(): void { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
