/* Penggambar sutra (WebGL 1, tanpa pustaka): cahaya jendela dari kiri atas, kilau yang memanjang tegak lurus
   serat, dan teduh hangat di dalam lipatan. */
import { LANGKAH, type Permukaan } from './jala';

export type Rona = { terang: [number, number, number]; teduh: [number, number, number]; kilau: number };
export const GADING: Rona = { terang: [0.965, 0.94, 0.9], teduh: [0.55, 0.465, 0.385], kilau: 1 };
/** Jarak mata ke bidang kain, piksel CSS. */
export const MATA = 1500;
export const CAHAYA: [number, number, number] = [-0.62, -0.42, 0.66];

const VS = `attribute vec3 p,n,s;attribute vec2 u,c;attribute float g;uniform vec4 k;uniform vec3 geser;varying vec3 N,S;varying vec2 U,C;varying float G;
void main(){vec3 q=p+geser;float z=k.z>0.?k.z/(k.z-q.z):1.;vec2 m=k.xy*.5;vec2 x=(q.xy-m)*z+m;C=c;gl_Position=vec4(x.x/k.x*2.-1.,1.-x.y/k.y*2.,-q.z/2000.,1.);N=n;S=s;U=u;G=g;}`;
const FS = `precision highp float;varying vec3 N,S;varying vec2 U,C;varying float G;uniform vec3 L,terang,teduh;uniform vec4 bayang;uniform float kilau,rapat,ada;uniform vec2 kain,lunak;uniform sampler2D motif;
float h(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){if(bayang.a>0.){vec2 e=smoothstep(vec2(0),lunak,U)*smoothstep(vec2(0),lunak,1.-U);float a=bayang.a*e.x*e.y;gl_FragColor=vec4(bayang.rgb*a,a);return;}
vec3 n=normalize(N),s=normalize(S);if(n.z<0.)n=-n;vec3 t=normalize(cross(s,n));vec2 q=U*kain;
/* kerut halus searah lungsin */
vec2 a=q*vec2(.045,.012);float e=.35;float w0=r(a)+.5*r(a*2.3+7.);float w1=r(a+vec2(e,0))+.5*r((a+vec2(e,0))*2.3+7.);float w2=r(a+vec2(0,e))+.5*r((a+vec2(0,e))*2.3+7.);
n=normalize(n-t*(w1-w0)*rapat-s*(w2-w0)*rapat*.6);s=normalize(s-n*dot(s,n));t=cross(s,n);
vec3 V=vec3(0,0,1),H=normalize(L+V);float nl=dot(n,L);float d=smoothstep(-.35,1.,nl);d=d*d*.55+d*.45;
float th=dot(t,H),sh=dot(s,H),nh=max(dot(n,H),0.);
float muka=smoothstep(.03,.24,n.z);float an=muka*exp(-(th*th/.05+sh*sh/.55)/max(nh*nh,.05));float lebar=exp(-(th*th/.3+sh*sh/.9)/max(nh*nh,.05));
vec3 F=normalize(vec3(.8,.15,.55));float isi=pow(max(dot(n,normalize(F+V)),0.),14.);
float tepi=pow(1.-max(n.z,0.),2.5);
float benang=(r(q*vec2(.35,2.4))-.5)*.018+(h(floor(q*1.6))-.5)*.012;
float c=d*G;
vec3 w=mix(teduh,terang,clamp(c*1.12,0.,1.));
/* cahaya yang menembus kain tipis menghangatkan tepi teduh */
w+=vec3(.10,.055,.02)*(1.-c)*c*2.2;
w+=vec3(1.,.985,.95)*(an*.3+lebar*.06)*G*kilau*smoothstep(-.1,.35,nl);
w+=vec3(.80,.87,.98)*isi*.10*G*kilau;w+=vec3(.92,.9,.96)*tepi*.10*G*muka;
w=mix(w,1.-exp(-w*2.1),.55)*vec3(1.,.985,.955)*.99;w*=1.+benang;
if(ada>.5&&C.x>0.&&C.x<1.){vec4 m=texture2D(motif,C);w=mix(w,m.rgb/max(m.a,.001)*(.8+.36*c),m.a*.94);}
gl_FragColor=vec4(w,1.);}`;

function pasang(gl: WebGLRenderingContext, jenis: number, isi: string) {
  const s = gl.createShader(jenis);
  if (!s) throw new Error('shader');
  gl.shaderSource(s, isi); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
  return s;
}

export class Sutra {
  readonly gl: WebGLRenderingContext;
  private readonly prog: WebGLProgram; private readonly buf: WebGLBuffer | null; private readonly idx: WebGLBuffer | null;
  private readonly u: Record<string, WebGLUniformLocation | null> = {};
  private urutLalu: Uint16Array | null = null; private tekstur: WebGLTexture | null = null; private isiAda = false;
  /** Melempar galat bila WebGL tidak tersedia. */
  constructor(readonly el: HTMLCanvasElement) {
    const gl = el.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) throw new Error('WebGL tidak ada');
    this.gl = gl;
    const p = gl.createProgram();
    gl.attachShader(p, pasang(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(p, pasang(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('program');
    this.prog = p; gl.useProgram(p);
    this.buf = gl.createBuffer(); this.idx = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buf); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.idx);
    let geser = 0;
    for (const [nama, n] of [['p', 3], ['n', 3], ['s', 3], ['u', 2], ['g', 1], ['c', 2]] as const) { const a = gl.getAttribLocation(p, nama); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, n, gl.FLOAT, false, LANGKAH * 4, geser * 4); geser += n; }
    for (const n of ['k', 'geser', 'L', 'terang', 'teduh', 'bayang', 'lunak', 'kilau', 'rapat', 'ada', 'kain', 'motif']) this.u[n] = gl.getUniformLocation(p, n);
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const q = 1 / Math.hypot(...CAHAYA); gl.uniform3f(this.u.L, CAHAYA[0] * q, CAHAYA[1] * q, CAHAYA[2] * q);
  }
  /** `datar` = tanpa perspektif (untuk potongan yang harus bersambung dengan kanvas lain). */
  ukuran(w: number, h: number, skala: number, datar = false) {
    const [a, b] = [Math.round(w * skala), Math.round(h * skala)];
    /* Kanvas hanya membesar; ukuran yang lebih kecil memakai sudut kiri atasnya. */
    if (this.el.width < a) this.el.width = a;
    if (this.el.height < b) this.el.height = b;
    this.gl.viewport(0, this.el.height - b, a, b); this.gl.uniform4f(this.u.k, w, h, datar ? 0 : MATA, 0);
    return [a, b] as const;
  }
  /** Gambar yang tercetak atau tersulam di kain; ikut melengkung bersama kainnya. `ulang` = berulang
      memanjang (kanvasnya harus berukuran pangkat dua). */
  motif(sumber: HTMLCanvasElement | null, ulang = false) {
    const { gl } = this; this.isiAda = Boolean(sumber);
    if (!sumber) return;
    this.tekstur ??= gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tekstur);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sumber);
    if (ulang) gl.generateMipmap(gl.TEXTURE_2D);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, ulang ? gl.REPEAT : gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, ulang ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  }
  /** Pakai motif yang sudah diunggah, atau tidak sama sekali. */
  pakaiMotif(ya: boolean) { this.isiAda = ya && this.tekstur !== null; }
  bersih() { this.gl.clearColor(0, 0, 0, 0); this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT); }
  gambar(p: Permukaan, o: { rona?: Rona; /** Ukuran kain rata, untuk kerapatan serat. */ kain: [number, number]; kerut?: number; bayang?: number; /** Lebar tepi bayangan yang memudar, pecahan kain. */ lunak?: [number, number] }) {
    const { gl, u } = this; const r = o.rona ?? GADING;
    gl.bufferData(gl.ARRAY_BUFFER, p.titik, gl.DYNAMIC_DRAW);
    if (this.urutLalu !== p.urut) { gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, p.urut, gl.STATIC_DRAW); this.urutLalu = p.urut; }
    gl.uniform3f(u.terang, ...r.terang); gl.uniform3f(u.teduh, ...r.teduh); gl.uniform1f(u.kilau, r.kilau); gl.uniform1f(u.rapat, o.kerut ?? 0.1); gl.uniform1f(u.ada, this.isiAda ? 1 : 0); gl.uniform2f(u.kain, ...o.kain);
    if (o.bayang) {
      /* Bayangan lembut di belakang kain: bentuk yang sama, digeser, tepinya memudar. */
      gl.depthMask(false);
      gl.uniform2f(u.lunak, ...(o.lunak ?? [0.12, 0.08])); gl.uniform3f(u.geser, 12, 20, -300); gl.uniform4f(u.bayang, 0.33, 0.22, 0.13, o.bayang); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
      gl.depthMask(true);
    }
    gl.uniform3f(u.geser, 0, 0, 0); gl.uniform4f(u.bayang, 0, 0, 0, 0);
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }
  lepas() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}
