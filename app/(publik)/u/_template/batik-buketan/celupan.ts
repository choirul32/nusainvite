import { TOSKA } from './aset';

/* Kain pembuka di WebGL. Dari satu gambar kain jadi, shader menurunkan dua hal: garis malam (piksel yang lebih putih
   dari sekitarnya) dan tiga golongan warna (merah muda, kuning-hijau, toska-biru). Tiap celupan menambah satu golongan. */
export type Keadaan = {
  waktu: number; /** Kain turun sejauh ini (px). */ tarik: number; /** Permukaan air (px dari atas). */ cair: number;
  /** Batas atas warna tiap celupan, di koordinat kain. */ batas: [number, number, number];
  /** Warna air: 0 merah muda, 1 kuning, 2 toska; pecahan = peralihan. */ air: number;
  /** Malam sudah luruh sampai y ini. */ lorod: number; /** Kuat kibaran. */ kibar: number;
};
/** Lebar ubin kain di layar (px); sama dengan --u di dasar.css. */
export const lebarUbin = (w: number) => (w < 700 ? 400 : 480);

const TITIK = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const WARNA = `precision highp float;
uniform sampler2D t;uniform vec2 u,ub;uniform float d,w,tarik,cair,lorod,kibar;uniform vec3 b,air;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 k(vec2 q){return texture2D(t,fract(vec2((q.x-u.x*.5)/ub.x+.5,q.y/ub.y))).rgb;}
float p(vec3 c){return min(c.r,min(c.g,c.b));}
float lipat(vec2 q){return sin(q.x*.019+sin(q.y*.0045+w*.7)*1.2)*.55+sin(q.x*.043+1.7+w*.45+q.y*.002)*.28;}
/* Seberapa basah oleh warna; x = isi, y = tepi pekat, z = lembap di depan warna. */
vec3 resap(vec2 q,float y,float s){float g=(n(vec2(q.x*.012+s,3.))-.5)*52.+(n(vec2(q.x*.055+s,7.))-.5)*30.+(n(vec2(q.x*.2,q.y*.02+s))-.5)*15.+(n(q*.42+s)-.5)*7.;
 float e=q.y-y-g;return vec3(smoothstep(-1.5,2.5,e),exp(-abs(e-2.)/5.),smoothstep(-26.,0.,e)*(1.-step(0.,e)));}
void main(){
 vec2 s=vec2(gl_FragCoord.x,u.y*d-gl_FragCoord.y)/d;
 float muka=cair+sin(s.x*.035+w*2.3)*2.2+sin(s.x*.013-w*1.4)*2.6;
 float dalam=s.y-muka;float bawah=smoothstep(-1.,1.,dalam);
 vec2 q=s;q.y-=tarik;
 q.x+=bawah*(sin(s.y*.09+w*3.)*3.+sin(s.y*.03-w*2.)*4.);
 float l=lipat(q);q.x+=l*(2.5+kibar*7.);q.y+=l*kibar*5.;
 vec3 c=k(q);float m0=p(c),r=0.;
 r+=p(k(q+vec2(6,0)))+p(k(q-vec2(6,0)))+p(k(q+vec2(0,6)))+p(k(q-vec2(0,6)))+p(k(q+vec2(4)))+p(k(q-vec2(4)))+p(k(q+vec2(4,-4)))+p(k(q+vec2(-4,4)));r/=8.;
 float malam=max(clamp((m0-r)*6.,0.,1.)*clamp((m0-.46)/.18,0.,1.),clamp((m0-.74)/.14,0.,1.));
 float g1=smoothstep(.03,.12,c.r-c.g),g2=(1.-g1)*smoothstep(.1,.17,c.g-c.b),g3=1.-g1-g2;
 vec3 e1=resap(q,b.x,1.),e2=resap(q,b.y,4.),e3=resap(q,b.z,8.);
 float serat=1.+(sin(q.x*3.1)*sin(q.y*3.1))*.022+(n(q*.9)-.5)*.05;
 vec3 mori=vec3(.982,.957,.9);vec3 o=mori;
 vec3 T1=vec3(.93,.45,.58),T2=vec3(.96,.8,.36),T3=vec3(.3,.7,.66);
 float rata=.9+.2*n(q*.013);
 o=mix(o,o*mix(vec3(1),T1,.2),e1.x);o=mix(o,c*rata,g1*e1.x);
 o=mix(o,o*mix(vec3(1),T2,.26),e2.x*(1.-g1));o=mix(o,c*rata,g2*e2.x);
 o=mix(o,c,g3*e3.x);o=mix(o,c,e1.x*e2.x*e3.x);
 o=mix(o,T1*.86,e1.y*.62*(1.-e2.x));o=mix(o,T2*.84,e2.y*.6*(1.-e3.x));o=mix(o,T3*.72,e3.y*.62);
 o*=1.-.07*max(e1.z,max(e2.z,e3.z));
 float luruh=smoothstep(-26.,14.,lorod-s.y+(n(vec2(s.x*.03,2.))-.5)*60.);
 vec3 coklat=vec3(.5,.29,.13)*(1.+.35*(n(q*.25)-.5));
 o=mix(o,mix(coklat,c,luruh),malam);
 o+=exp(-pow((lorod-s.y-6.)/26.,2.))*vec3(.3,.28,.22)*step(1.,lorod);
 float lereng=(lipat(q+vec2(5,0))-lipat(q-vec2(5,0)));
 o*=serat*(1.+lereng*(.42+kibar*.5)-.03);
 vec3 a=air*(.93+.09*n(vec2(s.x*.02+w*.3,s.y*.05-w*.5)));
 o=mix(o,mix(o*mix(vec3(1),air,.75),a,.38+.5*(1.-exp(-max(dalam,0.)/70.))),bawah);
 o+=exp(-abs(dalam)/1.6)*.34+exp(-abs(dalam-7.)/2.4)*.1*bawah;
 o*=1.-.16*exp(-max(-dalam,0.)/9.)*(1.-bawah);
 gl_FragColor=vec4(o,1.);}`;

const AIR: [number, number, number][] = [[0.9, 0.4, 0.55], [0.95, 0.77, 0.3], [0.2, 0.62, 0.58]];

export class Celupan {
  readonly el = document.createElement('canvas');
  private readonly gl: WebGLRenderingContext;
  private readonly u: Record<string, WebGLUniformLocation | null> = {};
  w = 0; h = 0; private d = 1;
  constructor(gambar: TexImageSource) {
    const o = { alpha: false, antialias: false, powerPreference: 'low-power' } as const;
    const gl = (this.el.getContext('webgl2', o) ?? this.el.getContext('webgl', o)) as WebGLRenderingContext | null;
    if (!gl) throw new Error('tanpa WebGL');
    this.gl = gl;
    const pr = gl.createProgram();
    for (const [jenis, isi] of [[gl.VERTEX_SHADER, TITIK], [gl.FRAGMENT_SHADER, WARNA]] as const) {
      const s = gl.createShader(jenis);
      if (!s) throw new Error('shader');
      gl.shaderSource(s, isi); gl.compileShader(s); gl.attachShader(pr, s);
    }
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) ?? 'shader');
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, gambar);
    for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE);
    for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, x, gl.LINEAR);
    for (const x of ['u', 'ub', 'd', 'w', 'tarik', 'cair', 'lorod', 'kibar', 'b', 'air']) this.u[x] = gl.getUniformLocation(pr, x);
  }

  ukuran(w: number, h: number) {
    this.w = w; this.h = h; this.d = Math.min(1.5, window.devicePixelRatio || 1);
    this.el.width = Math.round(w * this.d); this.el.height = Math.round(h * this.d);
  }

  gambar(k: Keadaan) {
    const { gl, u } = this;
    const ub = lebarUbin(this.w);
    const i = Math.max(0, Math.min(1, Math.floor(k.air))); const f = Math.min(1, k.air - i);
    gl.viewport(0, 0, this.el.width, this.el.height);
    gl.uniform2f(u.u, this.w, this.h); gl.uniform2f(u.ub, ub, (ub * TOSKA.h) / TOSKA.w); gl.uniform1f(u.d, this.d);
    gl.uniform1f(u.w, k.waktu); gl.uniform1f(u.tarik, k.tarik); gl.uniform1f(u.cair, k.cair); gl.uniform1f(u.lorod, k.lorod); gl.uniform1f(u.kibar, k.kibar);
    gl.uniform3f(u.b, ...k.batas); gl.uniform3f(u.air, AIR[i][0] + (AIR[i + 1][0] - AIR[i][0]) * f, AIR[i][1] + (AIR[i + 1][1] - AIR[i][1]) * f, AIR[i][2] + (AIR[i + 1][2] - AIR[i][2]) * f);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  lepas() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.el.remove(); }
}
