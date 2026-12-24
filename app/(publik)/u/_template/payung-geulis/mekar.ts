/* Payung kertas yang mekar dari terlipat, dilihat dari atas. Satu gambar payung dipetakan ulang per piksel:
   jari-jari tiap lipatan memendek dan lekuknya menggelap ketika tertutup. Pada p = 1 hasilnya sama persis
   dengan gambar aslinya, jadi kanvas bisa ditukar dengan <img> tanpa terlihat. */

const VS = 'attribute vec2 a; varying vec2 v; void main(){ v = a; gl_Position = vec4(a, 0., 1.); }';
const FS = `
precision highp float;
uniform sampler2D g; uniform float p, s, px; varying vec2 v;
const float N = 24.; const float TAU = 6.2831853; const float TOMBOL = .074;
void main() {
  float r = length(v);
  float layar = atan(v.y, v.x);
  float a = layar + s;
  float f = fract(a * N / TAU + .5);
  float d = abs(f - .5) * 2.;
  float lipat = 1. - p;
  float ujung = mix(.42, 1., p);
  float tepi = ujung * mix(mix(.52, 1., p), 1., pow(d, 1.5));
  float q = r / tepi;
  float alfa = 1. - smoothstep(1. - px * 1.4 / tepi, 1., q);
  if (alfa <= 0.) discard;
  float pusat = 1. - smoothstep(TOMBOL - px, TOMBOL + px, r);
  vec2 arah = vec2(cos(a), sin(a));
  vec3 kertas = texture2D(g, arah * min(q, 1.) * .5 + .5).rgb;
  float sisi = smoothstep(.44, .56, f) * 2. - 1.;
  kertas *= 1. - lipat * .56 * (1. - d) + lipat * .3 * sisi * sin(layar - .9);
  kertas += lipat * .12 * pow(d, 10.);
  vec3 c = mix(kertas, texture2D(g, arah * r * .5 + .5).rgb, pusat);
  gl_FragColor = vec4(c * alfa, alfa);
}`;

function bayang(gl: WebGLRenderingContext, jenis: number, sumber: string): WebGLShader | null {
  const o = gl.createShader(jenis);
  if (!o) return null;
  gl.shaderSource(o, sumber);
  gl.compileShader(o);
  return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
}

export class PayungMekar {
  private siap = false;
  private terakhir: [number, number] = [0, 0];

  private constructor(private gl: WebGLRenderingContext, private pr: WebGLProgram, private kanvas: HTMLCanvasElement) {}

  /** null bila perangkat tidak punya WebGL; pemanggil memakai gambar biasa. */
  static buat(kanvas: HTMLCanvasElement): PayungMekar | null {
    const gl = kanvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true });
    const pr = gl?.createProgram();
    if (!gl || !pr) return null;
    const vs = bayang(gl, gl.VERTEX_SHADER, VS);
    const fs = bayang(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return null;
    gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(pr, 'a');
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    return new PayungMekar(gl, pr, kanvas);
  }

  async gambar(src: string): Promise<void> {
    const im = new Image();
    im.src = src;
    await im.decode();
    /* Ukuran pangkat dua supaya mipmap bisa dipakai; tanpa itu payung kecil berkedip saat berputar. */
    const c = document.createElement('canvas');
    c.width = c.height = 1024;
    c.getContext('2d')?.drawImage(im, 0, 0, 1024, 1024);
    const { gl } = this;
    if (gl.isContextLost()) return;
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    this.siap = true;
    this.lukis(...this.terakhir);
  }

  /** `p` 0 = terlipat, 1 = terbuka penuh. `sudut` radian searah jarum jam. */
  lukis(p: number, sudut: number): void {
    this.terakhir = [p, sudut];
    if (!this.siap) return;
    const { gl, kanvas } = this;
    const sisi = Math.round(kanvas.clientWidth * Math.min(2, window.devicePixelRatio || 1));
    if (sisi < 2) return;
    if (kanvas.width !== sisi) { kanvas.width = sisi; kanvas.height = sisi; }
    gl.viewport(0, 0, sisi, sisi);
    gl.uniform1f(gl.getUniformLocation(this.pr, 'p'), p);
    gl.uniform1f(gl.getUniformLocation(this.pr, 's'), sudut);
    gl.uniform1f(gl.getUniformLocation(this.pr, 'px'), 2 / sisi);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* Konteksnya tidak dilepas paksa: kanvas yang sama bisa dipakai lagi dan akan tampil putih. */
  lepas(): void {
    this.siap = false;
    this.gl.deleteProgram(this.pr);
  }
}
