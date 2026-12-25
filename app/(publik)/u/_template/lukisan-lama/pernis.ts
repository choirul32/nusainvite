import { kanvas, sentuhan } from './kusam';

/* Lukisan pembuka di WebGL: pernis menguning di atas lukisan bersih. Topengnya dua saluran, merah = sudah bersih,
   hijau = masih basah oleh pelarut dan mengering pelan. Hanya digambar ulang bila ada yang berubah. */
const TITIK = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const WARNA = `precision highp float;
uniform sampler2D t,m;uniform vec2 u;uniform float d,sapu,cahaya;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float retak(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=g+vec2(h(i+g),h(i+g+17.))-f;float e=dot(o,o);if(e<a){b=a;a=e;}else if(e<b)b=e;}return sqrt(b)-sqrt(a);}
void main(){
 vec2 s=vec2(gl_FragCoord.x,u.y*d-gl_FragCoord.y)/d;vec2 v=s/u;
 vec3 c=texture2D(t,v).rgb;vec4 q=texture2D(m,v);
 float g1=n(s*.11),g2=n(vec2(s.x*.45,s.y*.07)),aw=n(s*.012)*.6+n(s*.031+7.)*.4;
 float b=q.r+(g1-.5)*.34*step(.02,q.r)+(g2-.5)*.18*step(.02,q.r);
 float muka=sapu-(s.y+s.x*.32)+(g1-.5)*46.+(g2-.5)*30.;
 float k=max(smoothstep(.34,.6,b),smoothstep(-16.,10.,muka));
 vec2 w=s+vec2(n(s*.05),n(s*.05+9.))*9.;
 float r1=1.-smoothstep(.0,.055,retak(w*.045)),r2=1.-smoothstep(.0,.07,retak(w*.11+3.));
 float l=dot(c,vec3(.3,.59,.11));
 vec3 o=mix(c,vec3(l),.78)*vec3(.9,.7,.44)*.6+vec3(.155,.108,.052)*(.5+aw);
 o*=.72+.5*aw;o=mix(o,o*.45,r1*.55+r2*.22);
 o+=step(.988,h(floor(s*1.1)))*.1-step(.984,h(floor(s*.9)+3.))*.09;
 o+=vec3(.05,.036,.016)*smoothstep(.4,.0,v.y+v.x*.4);
 float tepi=exp(-pow((b-.4)/.075,2.))*step(.03,q.r)*(1.-smoothstep(-20.,10.,muka));
 o=mix(o,vec3(.13,.07,.025),tepi*.6);
 float ba=smoothstep(.12,.55,q.g);
 vec3 e=c*(1.-r1*.1)*(1.+ba*.08);e=mix(e,e*e*1.25,ba*.18);
 o=mix(o,e,k);
 float gl=pow(max(0.,1.-abs(n(s*vec2(.035,.06)+q.g*2.)-.5)*7.),2.);
 o+=vec3(1.,.96,.86)*gl*ba*.2;
 o+=vec3(1.,.93,.78)*exp(-abs(muka+4.)/7.)*.3*step(1.,sapu)*(.4+g1);
 float ca=exp(-pow((s.x+s.y*.55-cahaya*(u.x+u.y*.55+260.)+130.)/95.,2.))*step(.001,cahaya);
 o+=ca*(c*.5+vec3(.07,.055,.03));
 gl_FragColor=vec4(o,1.);}`;

export class Pernis {
  readonly el = document.createElement('canvas');
  private readonly gl: WebGLRenderingContext;
  private readonly u: Record<string, WebGLUniformLocation | null> = {};
  private readonly tek: (WebGLTexture | null)[] = [];
  private topeng = kanvas(1, 1); private bersih = kanvas(1, 1); private basah = kanvas(1, 1);
  private noda = kanvas(96, 96); private lembap = kanvas(96, 96);
  /** Sisa bingkai sampai pelarutnya kering. */ basahSisa = 0;
  w = 0; h = 0; private d = 1; private z = 3;

  constructor() {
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
    const a = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    for (const i of [0, 1]) {
      gl.activeTexture(gl.TEXTURE0 + i); this.tek[i] = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.tek[i]);
      for (const x of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, x, gl.CLAMP_TO_EDGE);
      for (const x of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, x, gl.LINEAR);
    }
    for (const x of ['u', 'd', 't', 'm', 'sapu', 'cahaya']) this.u[x] = gl.getUniformLocation(pr, x);
    gl.uniform1i(this.u.t, 0); gl.uniform1i(this.u.m, 1);
    for (const [k, warna] of [[this.noda, '#f00'], [this.lembap, '#0f0']] as const) { const c = k.getContext('2d'); if (c) { c.drawImage(sentuhan(), 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = warna; c.fillRect(0, 0, 96, 96); } }
  }

  /** `lukisan` = kanvas komposisi bersih seukuran layar. */
  siapkan(w: number, h: number, d: number, lukisan: HTMLCanvasElement) {
    const { gl } = this;
    this.w = w; this.h = h; this.d = d; this.z = Math.max(3, w / 200);
    this.el.width = Math.round(w * d); this.el.height = Math.round(h * d);
    for (const k of [this.topeng, this.bersih, this.basah]) { k.width = Math.round(w / this.z); k.height = Math.round(h / this.z); const c = k.getContext('2d'); if (c) { c.fillStyle = '#000'; c.fillRect(0, 0, k.width, k.height); } }
    gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, lukisan);
  }

  usap(x: number, y: number, r: number) {
    const f = 1 / this.z;
    for (const [k, cap, a, z] of [[this.bersih, this.noda, 0.4, 2.9], [this.basah, this.lembap, 0.9, 3.3]] as const) {
      const c = k.getContext('2d');
      if (!c) continue;
      c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; const u = r * z * f; c.drawImage(cap, x * f - u / 2, y * f - u / 2, u, u); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    this.basahSisa = 90;
  }

  gambar(sapu = 0, cahaya = 0) {
    const { gl, u } = this;
    const c = this.topeng.getContext('2d'); const b = this.basah.getContext('2d');
    if (!c || !b) return;
    if (this.basahSisa > 0) { this.basahSisa--; b.fillStyle = 'rgba(0,0,0,.045)'; b.fillRect(0, 0, this.basah.width, this.basah.height); }
    c.globalCompositeOperation = 'source-over'; c.drawImage(this.bersih, 0, 0); c.globalCompositeOperation = 'lighter'; c.drawImage(this.basah, 0, 0);
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, this.topeng);
    gl.viewport(0, 0, this.el.width, this.el.height);
    gl.uniform2f(u.u, this.w, this.h); gl.uniform1f(u.d, this.d); gl.uniform1f(u.sapu, sapu); gl.uniform1f(u.cahaya, cahaya);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  lepas() { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); this.el.remove(); }
}
