/* Mesin tabung neon tema Neon Hujan: dipanggil index.html. */
window.MesinNeon = (segar, SB) => {
/* ===== mesin cahaya =====
   Tiap ubin kanvas dihitung begini: tabung yang menyala dilukis kecil lalu diburamkan tiga kali (dekat, sedang, jauh), hasilnya
   dipakai sebagai cahaya untuk menerangi foto bata, lalu kabel dan tabung kaca dilukis di atasnya. Jadi batanya sungguh diterangi. */
const GL = document.createElement('canvas'); let g = GL.getContext('webgl2', { antialias: true, powerPreference: 'low-power' });
const dpr = Math.min(devicePixelRatio || 1, 2), M = 230, PUTIH = 1e9, TAU = Math.PI * 2;
const petik = [[0, 0, 0, 0, 0, 1, 0], [0, 0, 0, 0, 0, 1, 0]];
let Pt, Pb, Pk, kuad, tDinding, tPelat, lp = [], adaDinding = false;
const gBata = new Image(); gBata.src = 'aset/dinding.webp';
if (g) try {
  const program = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const o = g.createShader(t); g.shaderSource(o, '#version 300 es\nprecision highp float;precision highp int;' + s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw g.getShaderInfoLog(o); g.attachShader(p, o); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw g.getProgramInfoLog(p); const m = {}; return { p, u: (n) => (m[n] ??= g.getUniformLocation(p, n)) }; };
  const KV = 'layout(location=0)in vec2 a;out vec2 p;void main(){p=a;gl_Position=vec4(a*2.-1.,0.,1.);}';
  Pb = program(KV, `in vec2 p;uniform sampler2D T;uniform vec2 d;uniform float s;out vec4 c;void main(){vec3 o=vec3(0);float w=0.;for(int i=-12;i<=12;i++){float x=float(i)*s/4.6,e=exp(-x*x/(2.*s*s));o+=texture(T,p+d*x).rgb*e;w+=e;}c=vec4(o/w,1.);}`);
  /* jenis m: 0 cahaya, 1 bayangan, 2 benda. bahan b: 0 tabung merah bening, 1 tabung berlapis gading, 2 kabel lilit merah hitam, 3 kabel hitam */
  Pt = program(`layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in float l;uniform vec4 V,P[2];uniform vec3 T[2];uniform float r,px;uniform int m;out vec2 u,t,h;out float s,n;
void main(){vec2 q=a.xy,o=vec2(0);for(int i=0;i<2;i++){float d=distance(q,P[i].xy);o+=P[i].zw*exp(-d*d/(T[i].y*T[i].y))*cos(T[i].x-sqrt(d*d+900.)*T[i].z);}
q+=o*a.w;float w=r;if(m==0)w=max(r,px*.8);if(m==1){q+=vec2(.8,1.)*(2.+a.z*.5);w=r*1.9;}if(m==2)w=r+.8/${dpr.toFixed(1)};
q+=vec2(-b.y,b.x)*b.z*w;u=vec2(b.z,w);t=normalize(b.xy+1e-6);s=b.w;n=l;q=(q-V.xy)/V.zw;h=vec2(q.x,1.-q.y);gl_Position=vec4(h*2.-1.,.5-a.z/200.,1.);}`,
  `in vec2 u,t,h;in float s,n;uniform float r,I,px;uniform int m,b;uniform vec3 C;uniform vec2 S;uniform vec4 K;uniform sampler2D L1,L2;out vec4 c;
float ha(float x){return fract(sin(x*127.1)*43758.5);}float no(float x){float i=floor(x),f=x-i;return mix(ha(i),ha(i+1.),f*f*(3.-2.*f));}
void main(){if(s<S.x||s>S.y)discard;float x=u.x*u.y/r,k=abs(x);
if(m==0){c=vec4(C*I*clamp(n,0.,1.)*min(1.,r/(px*.8)),1.);return;}
if(m==1){float a=exp(-u.x*u.x*3.)*(1.-u.x*u.x)*.62;c=vec4(0.,0.,0.,a);return;}
float e=1.-smoothstep(1.-1./(r*${dpr.toFixed(1)}),1.+.35/(r*${dpr.toFixed(1)}),k);if(e<=0.)discard;k=min(k,1.);
vec2 lu=K.xy+h*K.zw;vec3 E=texture(L1,lu).rgb*1.1+texture(L2,lu).rgb*2.6+vec3(.028,.036,.036);float z=sqrt(max(0.,1.-k*k));
if(b>1){vec3 al=vec3(.03);float hx=x,g1=z;if(b==2){float f=s/(r*3.1),a=cos(f)*.42,zz=sin(f);float d1=(x-a)/.6,d2=(x+a)/.6;float z1=1.-d1*d1,z2=1.-d2*d2;bool A=z1>0.&&(z2<=0.||sqrt(z1)+zz*.9>sqrt(z2)-zz*.9);if(!A&&z2<=0.){c=vec4(0.,0.,0.,e*.55);return;}hx=A?d1:d2;g1=sqrt(max(0.,A?z1:z2));al=A?vec3(.50,.045,.030):vec3(.035,.032,.032);}
vec2 nr=vec2(-t.y,t.x)*hx;float lt=.45+.55*max(0.,dot(normalize(vec3(nr,g1)),normalize(vec3(-.5,-.7,.6))));float sp=pow(max(0.,dot(normalize(vec3(nr,g1)),normalize(vec3(-.42,-.55,.72)))),26.)*(.5+.9*no(s*.13));
vec3 w=(al*1.7+.004)*E*lt*3.4+E*sp*1.25;w=1.-exp(-w*1.7);c=vec4(pow(w,vec3(.4545))*e,e);return;}
/* tabung kaca */
float li=smoothstep(.42,.62,n),J=I*li;vec2 nr=vec2(-t.y,t.x)*x;vec3 N=vec3(nr,z);
float kl=smoothstep(.93,.985,dot(N,normalize(vec3(-.5,-.62,.60))))*(.55+.45*no(s*.09)),tp=pow(1.-z,2.2);
vec3 ca=(b==0?vec3(.10,.085,.08):vec3(.38,.36,.31))*E*(b==0?1.6:2.2)*(.45+.55*z)+(E+.03)*tp*1.9+(E+.12)*kl*2.6;float al=b==0?.30+.62*tp+kl*.6:.96;
vec3 ht=vec3(.012,.011,.011)+E*(.05+tp*.25)+(E+.03)*kl*1.1;ca=mix(ht,ca,li);al=mix(1.,al,li);
vec3 inti=mix(C*2.7,(C*.55+.62)*(b==0?1.9:2.3),smoothstep(b==0?.92:1.02,b==0?.12:.35,k));ca+=inti*J*(.72+.28*z)+kl*J*.9;al=max(al,min(1.,J*1.4));
ca=1.-exp(-ca*1.5);al=clamp(al,0.,1.)*e;c=vec4(pow(ca,vec3(.4545))*al,al);}`);
  Pk = program(KV, `in vec2 p;uniform vec4 V,K;uniform float S,A;uniform int pl;uniform sampler2D L1,L2,L3,W,Q;out vec4 c;
void main(){vec2 k=K.xy+p*K.zw;vec3 a=texture(L1,k).rgb,b=texture(L2,k).rgb,d=texture(L3,k).rgb,E=a*.75+b*1.75+d*2.7;
vec2 q=V.xy+vec2(p.x,1.-p.y)*V.zw;vec3 t=texture(W,q/S).rgb;float lu=dot(t,vec3(.34,.46,.2)),ba=smoothstep(.20,.62,lu);t=pow(t,vec3(2.2));
if(pl==1){vec4 f=texture(Q,vec2(p.x,1.-p.y));t=mix(t,pow(f.rgb,vec3(2.2)),f.a);ba=mix(ba,.12+.25*smoothstep(.3,.9,lu),f.a);}
vec3 basah=texture(L2,k+vec2(0.,.055)).rgb*1.5+texture(L3,k+vec2(0.,.09)).rgb*1.7;
float y=clamp((q.y)/1500.,0.,1.);vec3 am=vec3(.115,.15,.152)*A*(.82+.18*sin(q.x*.004+q.y*.0021));
vec3 w=t*(am+E*4.2)+ba*(E*.34+basah*.55+am*.10)*vec3(1.,.97,.94)+a*.11+b*.035;
w=1.-exp(-w*1.65);w=pow(w,vec3(.4545));w+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.2)))*43758.5)-.5)/170.;c=vec4(w,1.);}`);
  kuad = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, kuad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW);
  const setengah = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
  const wadah = () => { const t = g.createTexture(), f = g.createFramebuffer(); return { t, f, w: 0, h: 0, atur(w, h) { if (this.w === w && this.h === h) return this; this.w = w; this.h = h; g.bindTexture(g.TEXTURE_2D, t); if (setengah) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, a, b); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return this; } }; };
  lp = Array.from({ length: 7 }, wadah); tDinding = g.createTexture(); tPelat = g.createTexture();
  GL.addEventListener('webglcontextlost', () => { g = null; segar(); });
} catch (e) { console.warn(e); g = null; }
const siapkanBata = () => { if (!g || adaDinding || !gBata.naturalWidth) return; g.bindTexture(g.TEXTURE_2D, tDinding); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, gBata); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); adaDinding = true; };

/** Titik kendali → titik rapat berjarak sama. Titik = [x, y, tinggi dari dinding, kelenturan]. */
const rapat = (p, langkah = 2.4) => {
  if (p.length < 2) return p; const o = [p[0]]; let sisa = langkah, l = p[0];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c, n = Math.max(1, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 1.5));
    for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, q = [0, 1, 2, 3].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)); sisa -= Math.hypot(q[0] - l[0], q[1] - l[1]); l = q; if (sisa <= 0) { o.push(q); sisa = langkah; } }
  }
  o.push(p.at(-1)); return o;
};
/** Titik rapat → pita 9 angka per simpul. `hitam`, `akhir` = panjang ujung tabung yang dicat hitam (elektroda). */
const pita = (q, hitam = 0, akhir = hitam) => {
  const n = q.length, d = new Float32Array(n * 18), pj = [0]; for (let i = 1; i < n; i++) pj.push(pj[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const s1 = pj[n - 1]; let k = 0;
  for (let i = 0; i < n; i++) {
    const a = q[Math.max(0, i - 1)], b = q[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1, s = pj[i], li = Math.max(0, Math.min(1, (hitam ? s / hitam : 9) - .5, (akhir ? (s1 - s) / akhir : 9) - .5));
    for (const e of [-1, 1]) { d.set([q[i][0], q[i][1], q[i][2] ?? 5, q[i][3] ?? 0, x / l, y / l, e, s, li], k); k += 9; }
  }
  return { d, s1 };
};
const taruh = (p) => {
  if (!p.b) { p.b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, p.b); g.bufferData(g.ARRAY_BUFFER, p.d, g.STATIC_DRAW); }
  g.bindBuffer(g.ARRAY_BUFFER, p.b); g.vertexAttribPointer(0, 4, g.FLOAT, false, 36, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 36, 16); g.vertexAttribPointer(2, 1, g.FLOAT, false, 36, 32);
};
const kotakPenuh = () => { g.disableVertexAttribArray(1); g.disableVertexAttribArray(2); g.bindBuffer(g.ARRAY_BUFFER, kuad); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
const tekstur = (P, daftar) => daftar.forEach(([n, t], i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(P.u(n), i); });
/** Lukis jendela halaman (x0, y0, w, h) ke konteks 2D `x`. `benda` digambar, `lampu` ikut menerangi. depan = tanpa bata. */
const lukis = (x, benda, lampu, x0, y0, w, h, { depan = false, pelat = null, redup = 1, skala = dpr } = {}) => {
  const W = Math.round(w * skala), H = Math.round(h * skala); x.setTransform(1, 0, 0, 1, 0, 0);
  if (!g || !adaDinding) { x.clearRect(0, 0, W, H); return lukis2(x, benda, x0, y0, skala); }
  if (GL.width < W || GL.height < H) { GL.width = Math.max(W, GL.width); GL.height = Math.max(H, GL.height); }
  const X = x0 - M, Y = y0 - M, LW = w + 2 * M, LH = h + 2 * M, a = lp.map((l, i) => { const f = [4, 4, 4, 8, 8, 16, 16][i]; return l.atur(Math.ceil(LW / f), Math.ceil(LH / f)); });
  const pecahan = (p, m) => { taruh(p); g.uniform1f(Pt.u('r'), p.r); g.uniform1f(Pt.u('I'), p.g ? p.g.I : 1); g.uniform3fv(Pt.u('C'), p.g ? p.g.c : [0, 0, 0]); g.uniform1i(Pt.u('b'), p.bahan); g.uniform2f(Pt.u('S'), -1, p.maks ?? PUTIH); g.uniform1i(Pt.u('m'), m); g.drawArrays(g.TRIANGLE_STRIP, 0, p.d.length / 9); };
  const pakaiPita = (V, px) => { g.useProgram(Pt.p); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.enableVertexAttribArray(2); g.uniform4f(Pt.u('V'), ...V); g.uniform1f(Pt.u('px'), px); g.uniform4fv(Pt.u('P'), petik.flatMap((p) => p.slice(0, 4))); g.uniform3fv(Pt.u('T'), petik.flatMap((p) => p.slice(4, 7))); };
  /* 1. cahaya */
  g.disable(g.DEPTH_TEST); g.bindFramebuffer(g.FRAMEBUFFER, a[0].f); g.viewport(0, 0, a[0].w, a[0].h); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT);
  g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); pakaiPita([X, Y, LW, LH], 4); for (const p of lampu) if (p.g && p.g.I > .01) pecahan(p, 0);
  g.disable(g.BLEND); g.blendEquation(g.FUNC_ADD); g.useProgram(Pb.p);
  [[0, 1, 1, 0, 1.7], [1, 2, 0, 1, 1.7], [2, 3, 1, 0, 3.8], [3, 4, 0, 1, 3.8], [4, 5, 1, 0, 6], [5, 6, 0, 1, 6]].forEach(([d, k, dx, dy, s]) => { const t = a[k]; g.bindFramebuffer(g.FRAMEBUFFER, t.f); g.viewport(0, 0, t.w, t.h); tekstur(Pb, [['T', a[d].t]]); g.uniform2f(Pb.u('d'), dx / t.w, dy / t.h); g.uniform1f(Pb.u('s'), s); g.enableVertexAttribArray(0); kotakPenuh(); });
  /* 2. dinding */
  const K = [M / LW, M / LH, w / LW, h / LH]; g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, GL.height - H, W, H); g.enable(g.SCISSOR_TEST); g.scissor(0, GL.height - H, W, H); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  if (!depan) { g.useProgram(Pk.p); if (pelat) { g.activeTexture(g.TEXTURE4); g.bindTexture(g.TEXTURE_2D, tPelat); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, pelat); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); }
  tekstur(Pk, [['L1', a[2].t], ['L2', a[4].t], ['L3', a[6].t], ['W', tDinding], ['Q', tPelat]]); g.uniform1i(Pk.u('pl'), pelat ? 1 : 0); g.uniform4f(Pk.u('V'), x0, y0, w, h); g.uniform4f(Pk.u('K'), ...K); g.uniform1f(Pk.u('S'), SB()); g.uniform1f(Pk.u('A'), redup); kotakPenuh(); }
  /* 3. bayangan, kabel, tabung */
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); pakaiPita([x0, y0, w, h], 1); tekstur(Pt, [['L1', a[2].t], ['L2', a[4].t]]); g.uniform4f(Pt.u('K'), ...K);
  for (const p of benda) if (!p.cahaya && !(p.g?.I > .5)) pecahan(p, 1);
  for (const p of benda) if (!p.cahaya && p.bahan > 1) pecahan(p, 2); g.enable(g.DEPTH_TEST); g.depthFunc(g.LEQUAL); for (const p of benda) if (!p.cahaya && p.bahan < 2) pecahan(p, 2); g.disable(g.DEPTH_TEST);
  g.disable(g.SCISSOR_TEST); x.globalCompositeOperation = 'copy'; x.drawImage(GL, 0, 0, W, H, 0, 0, W, H); x.globalCompositeOperation = 'source-over';
};
/** Tanpa WebGL: tabung dari garis bertumpuk di atas bata biasa. */
const lukis2 = (x, daftar, x0, y0, skala) => {
  x.setTransform(skala, 0, 0, skala, -x0 * skala, -y0 * skala); x.lineJoin = x.lineCap = 'round';
  const garis = (p, w, c, dx = 0) => { x.beginPath(); for (let i = 0; i < p.d.length; i += 18) { if (p.d[i + 7] > (p.maks ?? PUTIH)) break; x.lineTo(p.d[i] + dx, p.d[i + 1] + dx); } x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
  for (const p of daftar) if (!p.cahaya) garis(p, p.r * 2.4, '#0008', 3);
  for (const p of daftar) { if (p.cahaya) continue; const r = p.r; if (p.bahan > 1) { garis(p, r * 2, '#1c1614'); garis(p, r, p.bahan === 2 ? '#7a2018' : '#3a3432', -r * .2); continue; }
    const c = p.g.c.map((v) => Math.round(255 * Math.min(1, v ** .45))), n = p.g.I > .5; if (n) for (const [w, a] of [[16, .06], [9, .10], [4.5, .2]]) garis(p, r * w, `rgba(${c},${a})`); garis(p, r * 2, n ? `rgb(${c})` : '#6b625a'); garis(p, r * .9, n ? '#fff3e0' : '#a89d90', -r * .1); }
};

/** Tulisan → garis tengah hurufnya (satuan em), supaya nama siapa pun bisa ditekuk jadi tabung. */
const simpanan = new Map();
const kerangka = (teks) => {
  if (simpanan.has(teks)) return simpanan.get(teks);
  const F = 150, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), huruf = `${F}px Tabung, cursive`; x.font = huruf;
  const W = c.width = Math.ceil(x.measureText(teks).width) + 80, H = c.height = Math.ceil(F * 2.4); x.font = huruf; x.fillText(teks, 40, F * 1.5);
  const px = x.getImageData(0, 0, W, H).data, m = new Uint8Array(W * H), N = [-W, 1 - W, 1, 1 + W, W, W - 1, -1, -1 - W]; let D = [];
  for (let i = 0; i < m.length; i++) if (px[i * 4 + 3] > 105) { m[i] = 1; D.push(i); }
  const titik = [], P = (i) => [i % W, (i / W) | 0];
  /* titik huruf i dan tanda baca hilang kalau ditipiskan, jadi dicatat dulu */
  { const L = new Uint8Array(m.length); for (const i of D) { if (L[i]) continue; const t = [i], o = [i]; L[i] = 1; while (t.length) { const a = t.pop(); for (const k of N) if (m[a + k] && !L[a + k]) { L[a + k] = 1; t.push(a + k); o.push(a + k); } } if (o.length > 1500) continue; const q = o.map(P), X = q.map((p) => p[0]), Y = q.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), w = Math.max(...X) - x0, h = Math.max(...Y) - y0; if (w > 44 || h > 44 || w > h * 1.7 || h > w * 1.7) continue; titik.push(Math.round(y0 + h / 2) * W + Math.round(x0 + w / 2)); for (const a of o) m[a] = 0; } D = D.filter((i) => m[i]); }
  const tet = (i) => N.map((k) => m[i + k]), jml = (i) => { let n = 0; for (const k of N) n += m[i + k]; return n; };
  for (let ubah = true, putar = 0; ubah && putar < 40; putar++) { ubah = false; for (const f of [0, 1]) { const h = []; for (const i of D) { const v = tet(i), n = v.reduce((a, b) => a + b); if (n < 2 || n > 6) continue; let t = 0; for (let k = 0; k < 8; k++) if (!v[k] && v[(k + 1) % 8]) t++; if (t !== 1) continue; if (f ? v[0] * v[2] * v[6] || v[0] * v[4] * v[6] : v[0] * v[2] * v[4] || v[2] * v[4] * v[6]) continue; h.push(i); } if (h.length) { ubah = true; for (const i of h) m[i] = 0; D = D.filter((i) => m[i]); } } }
  for (const i of D) { const v = tet(i); if (v.reduce((a, b) => a + b) < 2) continue; let y = 0; for (const k of [0, 2, 4, 6]) { const a = 1 - v[k], b = 1 - v[(k + 1) % 8], d = 1 - v[(k + 2) % 8]; y += a - a * b * d; } if (y === 1) m[i] = 0; }
  D = D.filter((i) => m[i]);
  /* simpul, sisi, lalu sambung sisi yang paling lurus di tiap persimpangan */
  const kel = new Map(), ujung = []; let nk = 0;
  for (const i of D) { const n = jml(i); if (n >= 3 && !kel.has(i)) { const t = [i]; kel.set(i, nk); while (t.length) { const a = t.pop(); for (const k of N) if (m[a + k] && !kel.has(a + k) && jml(a + k) >= 3) { kel.set(a + k, nk); t.push(a + k); } } nk++; } }
  for (const i of D) { const n = jml(i); if (n === 1) { ujung.push(nk); kel.set(i, nk++); } else if (!n) { titik.push(i); m[i] = 0; } }
  const mati = new Set(ujung), lewat = new Set(), sisi = [];
  const susur = (i, j) => { const p = [i, j]; lewat.add(j); let a = i, b = j; while (!kel.has(b)) { const l = N.map((k) => b + k).filter((q) => m[q] && q !== a && (kel.has(q) ? kel.get(q) !== kel.get(i) || p.length > 3 : !lewat.has(q))), q = l.find((q) => kel.has(q)) ?? l[0]; if (q === undefined) break; a = b; b = q; if (!kel.has(q)) lewat.add(q); p.push(q); } return p; };
  for (const [i, a] of kel) for (const k of N) { const j = i + k; if (!m[j] || lewat.has(j) || (kel.has(j) && (kel.get(j) === a || j < i))) continue; const p = kel.has(j) ? [i, j] : susur(i, j); sisi.push({ a, b: kel.get(p.at(-1)) ?? (mati.add(nk), nk++), p }); }
  for (const i of D) if (m[i] && !kel.has(i) && !lewat.has(i)) { lewat.add(i); const p = [i]; let b = i; for (;;) { const q = N.map((k) => b + k).find((q) => m[q] && !lewat.has(q)); if (q === undefined) break; lewat.add(q); p.push(q); b = q; } p.push(i); sisi.push({ a: -1, b: -2, p, bulat: true }); }
  const gabung = {}, akar = (a) => (gabung[a] === undefined ? a : akar(gabung[a])), S = [];
  for (const s of sisi) { const L = s.p.length; if (s.bulat) { S.push(s); continue; } if (mati.has(s.a) && mati.has(s.b) && L < 14) { titik.push(s.p[L >> 1]); continue; } if (L < 8 && mati.has(s.a) !== mati.has(s.b)) continue; if (L < 9 && !mati.has(s.a) && !mati.has(s.b)) { if (akar(s.a) !== akar(s.b)) gabung[akar(s.a)] = akar(s.b); continue; } S.push(s); }
  const pas = new Map(), buhul = {}; S.forEach((s, i) => { if (s.bulat) return; [[s.a, 0], [s.b, 1]].forEach(([k, e]) => { if (mati.has(k)) return; const p = s.p, a = P(e ? p.at(-1) : p[0]), b = P(e ? p[Math.max(0, p.length - 13)] : p[Math.min(12, p.length - 1)]), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; (buhul[akar(k)] ??= []).push([i * 2 + e, (b[0] - a[0]) / l, (b[1] - a[1]) / l]); }); });
  for (const t of Object.values(buhul)) { const c2 = []; t.forEach((a, i) => t.slice(i + 1).forEach((b) => c2.push([a[1] * b[1] + a[2] * b[2], a[0], b[0]]))); c2.sort((a, b) => a[0] - b[0]); for (const [d, a, b] of c2) if ((d < -.3 || t.length === 2) && !pas.has(a) && !pas.has(b)) { pas.set(a, b); pas.set(b, a); } }
  const pakai = new Set(), garis = [], ikut = (i, e) => { let o = []; for (;;) { pakai.add(i); const p = S[i].p.map(P); o = o.concat(e ? p.reverse() : p); const n = pas.get(i * 2 + (e ? 0 : 1)); if (n === undefined || pakai.has(n >> 1)) return o; i = n >> 1; e = n & 1; } };
  S.forEach((s, i) => { if (pakai.has(i)) return; if (s.bulat) garis.push(s.p.map(P)); else if (!pas.has(i * 2)) garis.push(ikut(i, 0)); else if (!pas.has(i * 2 + 1)) garis.push(ikut(i, 1)); });
  S.forEach((s, i) => { if (!pakai.has(i) && !s.bulat) garis.push(ikut(i, 0)); });
  const halus = (p) => { const n = p.length, o = [], tutup = n > 12 && Math.hypot(p[0][0] - p[n - 1][0], p[0][1] - p[n - 1][1]) < 4; for (let i = 0; ; i += 4) { i = Math.min(i, n - 1); let a = 0, b = 0, w = 0; const j = tutup ? 8 : Math.min(8, i, n - 1 - i); for (let k = -j; k <= j; k++) { const q = p[tutup ? (i + k + (n - 1) * 2) % (n - 1) : i + k], e = Math.exp(-k * k / 24); a += q[0] * e; b += q[1] * e; w += e; } o.push([(a / w - 40) / F, b / w / F - 1.5]); if (i >= n - 1) break; } return o; };
  const G = garis.filter((p) => p.length > 6).map(halus).sort((a, b) => Math.min(...a.map((q) => q[0])) - Math.min(...b.map((q) => q[0]))), T = titik.map(P).map(([a, b]) => [(a - 40) / F, b / F - 1.5]), xs = [...G.flat(), ...T];
  const o = { garis: G, titik: T, l: Math.min(...xs.map((p) => p[0]), 9), w: Math.max(...xs.map((p) => p[0]), 0), t: Math.min(...xs.map((p) => p[1]), 0), b: Math.max(...xs.map((p) => p[1]), 0) };
  simpanan.set(teks, o); return o;
};
/** Tepi luar huruf tebal (satuan em) untuk angka besar: tabungnya mengikuti pinggir huruf logam, `d` em ke dalam. */
const tepi = (teks, d = .028) => {
  const F = 190, c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), f = `${F}px Tabung, cursive`; x.font = f;
  const W = c.width = Math.ceil(x.measureText(teks).width) + 60, H = c.height = Math.ceil(F * 1.5); x.font = f; x.fillText(teks, 30, F * 1.05); x.globalCompositeOperation = 'destination-out'; x.lineWidth = d * 2 * F; x.lineJoin = 'round'; x.strokeText(teks, 30, F * 1.05);
  const px = x.getImageData(0, 0, W, H).data, A = (i, j) => (i < 0 || j < 0 || i >= W || j >= H ? 0 : px[(j * W + i) * 4 + 3]), mulai = new Map(), o = [];
  /* marching squares, lalu rangkai ruas menjadi putaran */
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const a = A(i, j), b = A(i + 1, j), e = A(i + 1, j + 1), k = A(i, j + 1), t = 128, n = (a > t) * 8 + (b > t) * 4 + (e > t) * 2 + (k > t); if (!n || n === 15) continue;
    const s = (u, v) => (t - u) / (v - u), At = [i + s(a, b), j], Ka = [i + 1, j + s(b, e)], Ba = [i + s(k, e), j + 1], Ki = [i, j + s(a, k)], r = (p, q) => mulai.set(p[0].toFixed(2) + ',' + p[1].toFixed(2), [p, q]);
    ({ 1: () => r(Ki, Ba), 2: () => r(Ba, Ka), 3: () => r(Ki, Ka), 4: () => r(Ka, At), 5: () => { r(Ki, At); r(Ka, Ba); }, 6: () => r(Ba, At), 7: () => r(Ki, At), 8: () => r(At, Ki), 9: () => r(At, Ba), 10: () => { r(At, Ka); r(Ba, Ki); }, 11: () => r(At, Ka), 12: () => r(Ka, Ki), 13: () => r(Ka, Ba), 14: () => r(Ba, Ki) })[n]();
  }
  const kn = (p) => p[0].toFixed(2) + ',' + p[1].toFixed(2);
  while (mulai.size) { let [k, s] = mulai.entries().next().value; const p = [s[0]]; while (s) { mulai.delete(k); p.push(s[1]); k = kn(s[1]); s = mulai.get(k); } if (p.length < 24) continue; const n = p.length - 1, q = []; for (let i = 0; i < n; i += 5) { let a = 0, b = 0, w = 0; for (let h = -4; h <= 4; h++) { const z = p[(i + h + n) % n], e = Math.exp(-h * h / 9); a += z[0] * e; b += z[1] * e; w += e; } q.push([(a / w - 30) / F, b / w / F - 1.05]); } q.push(q[0]); o.push(q); }
  const xs = o.flat(); return { garis: o, w: x.measureText(teks).width / F, t: Math.min(...xs.map((p) => p[1])), b: Math.max(...xs.map((p) => p[1])) };
};
return { M, PUTIH, TAU, dpr, petik, gBata, siapkanBata, rapat, pita, lukis, kerangka, tepi, hapus: (p) => { if (p.b && g) g.deleteBuffer(p.b); }, adaGL: () => !!g };
};
