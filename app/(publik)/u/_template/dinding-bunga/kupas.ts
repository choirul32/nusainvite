import { MOTIF } from './motif';
import { asalUbin, petaJarak } from './sobek';
import { LAPIS, type Dinding } from './lapis';

/* Lembar kertas yang dikelupas, di kartu grafis (WebGL 2, tanpa pustaka). Kertasnya jala segitiga yang digulung
   pada tabung: bagian sebelum garis `c` menempel di dinding, sisanya melengkung ke arah penonton lalu terlipat balik. */

export type Lembar = {
  i: number; /** Arah kelupasan (vektor satuan). */ u: [number, number]; /** Garis lipat sepanjang `u`, px. */ c: number; /** Jari-jari lengkung. */ r: number;
  /** Lembar yang sudah lepas: geser x, y, dan putaran. */ jatuh?: [number, number, number];
};

const PUNCAK = `#version 300 es
in vec2 a; uniform vec2 uk, u; uniform float c, r, bay; uniform vec3 jatuh;
out vec2 p; out float s; out vec3 nr;
void main(){
  p = a * uk; float d = dot(p, u); vec2 t = p - u * d; float q = c - d, al = d, z = 0.; s = q; nr = vec3(0., 0., 1.);
  float ry = r * (1. + .22 * sin(dot(p, vec2(-u.y, u.x)) * .011 + 1.));
  if (q > 0.) {
    float mx = 3.42, th = min(q / ry, mx);
    al = c - ry * sin(th); z = ry * (1. - cos(th)); nr = vec3(u * sin(th), cos(th));
    float e = q - ry * mx;
    if (e > 0.) { float k = 1. - exp(-e * .006); al += e * .985; z = mix(z, ry * 1.15, k) + sin(e * .021) * min(7., e * .05); nr = normalize(vec3(u * (.28 - .30 * k + cos(e * .021) * .12), -1.)); }
  }
  vec2 o = t + u * al;
  vec2 g = uk * .5; float cs = cos(jatuh.z), sn = sin(jatuh.z); o = g + mat2(cs, sn, -sn, cs) * (o - g) + jatuh.xy;
  o += vec2(.32, .52) * z * bay + vec2(2., 3.) * bay; if (bay > 0.) z = 0.;
  o = g + (o - g) / (1. - z / 1500.);
  gl_Position = vec4(o.x / uk.x * 2. - 1., 1. - o.y / uk.y * 2., -z / 900., 1.);
}`;
const WARNA = `#version 300 es
precision highp float;
in vec2 p; in float s; in vec3 nr; out vec4 o;
uniform sampler2D motif, peta; uniform vec2 uk, ub; uniform float r, bay, x0;
float acak(vec2 v){ return fract(sin(dot(v, vec2(12.9898, 78.233))) * 43758.5453); }
float derau(vec2 v){ vec2 i = floor(v), f = fract(v); f = f * f * (3. - 2. * f); return mix(mix(acak(i), acak(i + vec2(1, 0)), f.x), mix(acak(i + vec2(0, 1)), acak(i + 1.), f.x), f.y); }
void main(){
  vec2 q = texture(peta, p / uk).rg; float j = (q.r * 255. - 128.) / 6., serat = q.g * 15.94; bool datar = s <= 0.;
  if (datar ? j > serat + 1. : j > 0.) discard;
  if (bay > 0.) { o = vec4(.10, .06, .02, 1.) * vec4(vec3(.115), .115); return; }
  vec3 n = normalize(nr); bool balik = n.z < 0.; vec3 k; vec2 uv = (p - vec2(x0, 0.)) / ub;
  if (balik) {
    float g = derau(p * vec2(.018, .06)) * .6 + derau(p * vec2(.07, .3)) * .4;
    k = mix(vec3(.90, .84, .72), vec3(.79, .70, .54), smoothstep(.42, .78, g)) * (.965 + .07 * acak(floor(p * 1.5)));
    k *= 1. - .10 * (1. - dot(texture(motif, uv).rgb, vec3(.33))); if (j > -1.6) k = vec3(.97, .94, .87);
    n = -n;
  } else { k = texture(motif, uv).rgb; if (!datar && j > -serat) k = vec3(.965, .935, .865) * (.95 + .08 * acak(floor(p * 1.7))); }
  vec3 l = normalize(vec3(-.42, -.58, .78));
  float t = max(0., dot(n, l)); k *= .50 + .64 * t; k += vec3(1., .95, .85) * pow(max(0., dot(n, normalize(l + vec3(0., 0., 1.)))), 26.) * (datar ? 0. : .10);
  if (datar) k = texture(motif, uv).rgb * (1. - .42 * exp(s / (r * .8)));
  o = vec4(k, 1.);
}`;
const [KOL, BAR] = [34, 76];

function program(gl: WebGL2RenderingContext) {
  const p = gl.createProgram();
  for (const [jenis, isi] of [[gl.VERTEX_SHADER, PUNCAK], [gl.FRAGMENT_SHADER, WARNA]] as const) {
    const s = gl.createShader(jenis);
    if (!s) return null;
    gl.shaderSource(s, isi); gl.compileShader(s); gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
  return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
}

export class Kupas {
  readonly el = document.createElement('canvas');
  private gl: WebGL2RenderingContext;
  private u: Record<string, WebGLUniformLocation | null> = {};
  private motif: WebGLTexture[]; private peta: WebGLTexture[];
  private n: number;

  constructor(private d: Dinding) {
    this.el.width = Math.round(d.w * d.D); this.el.height = Math.round(d.h * d.D);
    const gl = this.el.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    if (!gl) throw new Error('tanpa WebGL');
    this.gl = gl;
    const p = program(gl);
    if (!p) throw new Error('shader gagal');
    gl.useProgram(p);
    for (const x of ['uk', 'u', 'c', 'r', 'bay', 'jatuh', 'motif', 'peta', 'ub', 'x0']) this.u[x] = gl.getUniformLocation(p, x);
    const titik = new Float32Array((KOL + 1) * (BAR + 1) * 2);
    for (let j = 0, k = 0; j <= BAR; j++) for (let i = 0; i <= KOL; i++) { titik[k++] = i / KOL; titik[k++] = j / BAR; }
    const segi = new Uint16Array(KOL * BAR * 6);
    for (let j = 0, k = 0; j < BAR; j++) for (let i = 0; i < KOL; i++) { const a = j * (KOL + 1) + i; segi.set([a, a + 1, a + KOL + 1, a + 1, a + KOL + 2, a + KOL + 1], k); k += 6; }
    this.n = segi.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, titik, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, segi, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(this.u.motif, 0); gl.uniform1i(this.u.peta, 1); gl.uniform2f(this.u.uk, d.w, d.h);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.motif = d.gambar.map((im) => this.tekstur(() => { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); }, true));
    this.peta = d.medan.map((m) => { const b = petaJarak(m); return this.tekstur(() => gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, m.w, m.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, b), false); });
  }
  private tekstur(isi: () => void, ulang: boolean): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t); isi();
    const w = ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, ulang ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return t;
  }
  /** Gambar lembar-lembar yang sedang bergerak; yang disebut belakangan berada paling depan. */
  gambar(daftar: Lembar[]) {
    const { gl, u, d } = this;
    gl.viewport(0, 0, this.el.width, this.el.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    for (const l of daftar) {
      const m = MOTIF[LAPIS[l.i]];
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.motif[l.i]);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.peta[l.i]);
      gl.uniform2f(u.u, ...l.u); gl.uniform1f(u.c, l.c); gl.uniform1f(u.r, l.r); gl.uniform2f(u.ub, m.w, m.h); gl.uniform1f(u.x0, asalUbin(LAPIS[l.i], d.w));
      const [x, y, z] = l.jatuh ?? [0, 0, 0];
      gl.uniform3f(u.jatuh, x, y, z);
      gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      for (const b of [0.5, 0.75, 1, 1.25, 1.5]) { gl.uniform1f(u.bay, b); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0); }
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(u.bay, 0); gl.drawElements(gl.TRIANGLES, this.n, gl.UNSIGNED_SHORT, 0);
    }
  }
  lepas() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.el.remove(); }
}
