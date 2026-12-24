/* Shader kertas marmer. Tiap piksel ditarik mundur melewati sisir dan jari sampai ke letak tintanya semula,
   lalu warnanya dibaca di sana. Karena warnanya dihitung, bukan disalin, tepi uratnya selalu tajam. */

const ALAT = `
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec2 h2(vec2 p){float n=h1(p);return vec2(n,h1(p+n*17.3+3.1));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float seg3(float x){return abs(fract(x)-.5)*4.-1.;}
/* a = jenis, jarak gigi, tarikan, sudut. b = geser, batas sapuan, tajam, goyang tangan. Jenis 1 searah, 2 bolak-balik (zigzag), 3 patah. */
vec2 sisir(vec2 p,vec4 a,vec4 b){if(a.x<.5)return p;float c=cos(a.w),s=sin(a.w);vec2 q=vec2(c*p.x+s*p.y,c*p.y-s*p.x);float x=q.x/a.y+b.x;float k;
/* gigi sisir buatan tangan: jarak dan dalamnya tidak pernah persis sama */
x+=b.w*.5*(ns(vec2(x*.55,q.y*.35+a.y*40.))-.5);
if(a.x<1.5){float e=exp(-b.z);k=(exp(-abs(fract(x)-.5)*2.*b.z)-e)/(1.-e)*(1.-b.w*.55*h1(vec2(floor(x),a.y*91.)));}else{float t=seg3(x*.5);k=a.x<2.5?t*.5:sign(t)*pow(abs(t),b.z)*.5;k*=1.-b.w*.5*ns(vec2(x*.8+3.,a.y*17.));}
q.y-=a.z*k*smoothstep(0.,.5,b.y-p.y);return vec2(c*q.x-s*q.y,s*q.x+c*q.y);}
`;

export const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}`;

/** Jari menyeret tinta: peta pergeseran digeser melawan arah tarikan. Alirannya tidak memampatkan tinta. */
export const FS_TARIK = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D peta;uniform vec2 luas,titik,arah;uniform float jari;uniform int mode;uniform vec4 A[6],B[6];
${ALAT}
void main(){vec2 x=vec2(uv.x,1.-uv.y)*luas;
if(mode==1){vec2 q=x;for(int i=0;i<6;i++)q=sisir(q,A[i],B[i]);vec2 w=q/luas;o=vec4(q-x+texture(peta,vec2(w.x,1.-w.y)).xy,0,1);return;}
vec2 r=x-titik;float d=length(r)+1e-4;float g=exp(-d/jari);vec2 n=r/d;vec2 v=arah*g*(1.-d/jari)+n*dot(arah,n)*(d/jari)*g;
vec2 q=x-v;vec2 w=q/luas;o=vec4(texture(peta,vec2(w.x,1.-w.y)).xy-v,0,1);}`;

export const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D peta,teks;uniform vec2 luas;uniform float titik;
uniform vec4 W[24];uniform float E[25];uniform int nW;uniform vec4 A[6],B[6];
uniform vec4 alun;/* besar, rapat, benih, miring */
uniform float dasar,adaPeta,adaTeks,larut,muncul,waktu,basah,krem;uniform vec2 lampu;uniform vec4 gulung;/* arah xy, letak, jari-jari */
uniform vec3 wTeks;
${ALAT}
vec2 mundur(vec2 p){for(int i=0;i<6;i++)p=sisir(p,A[i],B[i]);if(adaPeta>.5){vec2 w=clamp(p/luas,0.,1.);p+=texture(peta,vec2(w.x,1.-w.y)).xy;}return p;}
vec3 kertas(vec2 p){float n=ns(p*38.)*.5+ns(p*vec2(7.,90.))*.5;return vec3(.965,.935,.87)*(.965+.05*n);}
vec3 emas(vec2 q,vec2 p){float a=ns(q*vec2(5.,16.)),b=ns(q*31.+a*3.),c=ns(p*1.3+lampu*2.2);return mix(vec3(.55,.34,.10),vec3(1.,.86,.50),smoothstep(.12,.9,a*.42+b*.3+c*.42))+vec3(.35,.3,.18)*pow(b*c,3.)*2.;}
vec3 marmer(vec2 p){
vec2 q=mundur(p);
vec2 z=q*alun.y+alun.z;float a1=ns(z),a2=ns(z*2.1+9.),a3=ns(z*.47+4.);
vec2 g=vec2(ns(z*vec2(.7,1.3)+20.)-.5,(a1-.5)+(a2-.5)*.45+(a3-.5)*1.1);
q+=g*alun.x;q.y+=q.x*alun.w;
float T=E[nW];float t=q.y+(ns(vec2(q.x*.9+alun.z,q.y*2.6))-.5)*T*.16;float w=clamp(.5*(abs(dFdx(t))+abs(dFdy(t)))+.0006,.0006,T*.45);float s=mod(t,T);
vec3 c=vec3(0);float au=0.,sum=0.,dk=9.;
for(int i=0;i<24;i++){if(i>=nW)break;float a=E[i],b=E[i+1];float v=0.;for(int k=-1;k<2;k++){float y=s+float(k)*T;v+=max(0.,min(y+w,b)-max(y-w,a));}
if(v>0.){c+=W[i].rgb*v;au+=W[i].a*v;sum+=v;}if(s>=a&&s<b)dk=min(s-a,b-s);}
c/=max(sum,1e-5);au/=max(sum,1e-5);
/* butir pigmen, tepi tinta yang menebal, dan lubang jarum gelembung */
float bt=ns(q*vec2(46.,60.))*.6+ns(q*130.)*.4;c*=.93+.14*bt;c*=1.-.16*exp(-dk*46.)*(1.-smoothstep(.0,.03,w));
if(dasar>.5){/* urat pualam: retakan bersudut di batu pucat */
vec2 y=mat2(.82,-.57,.57,.82)*q*vec2(.62,.62);y.y*=.52;y+=(vec2(ns(q*2.2),ns(q*2.2+7.))-.5)*.34;vec2 n=floor(y),f=fract(y);float d1=8.,d2=8.;vec2 id=vec2(0);
for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 e=vec2(i,j);vec2 r=e+h2(n+e)-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=n+e;}else if(d<d2)d2=d;}
float jr=sqrt(d2)-sqrt(d1);float lw=.006+.03*pow(ns(q*1.7+3.),3.);float dw=length(vec2(dFdx(jr),dFdy(jr)))+.001;
float u=1.-smoothstep(lw-dw*.2,lw+dw*1.2,jr);float u2=1.-smoothstep(lw*2.,lw*2.+.03,jr);
vec3 batu=mix(vec3(.965,.94,.885),c,krem);batu*=.95+.08*ns(q*3.+id);batu=mix(batu,c*.9,u2*.4);c=batu;au=max(au*krem,u);}
c=mix(c,emas(q,p),smoothstep(.2,.75,au));
vec2 cel=floor(q*26.);vec2 pos=fract(q*26.)-h2(cel);float bintik=h1(cel+5.)>.86?1.-smoothstep(.02,.05+.08*h1(cel+9.),length(pos)):0.;c=mix(c,vec3(.95,.91,.84),bintik*.55*(1.-au));
return c;}
vec4 lembar(vec2 p){vec3 c=marmer(p);
if(adaTeks>.5){vec2 q=p;for(int i=0;i<6;i++){vec4 a=A[i];a.z*=larut;q=sisir(q,a,vec4(B[i].x,99.,B[i].zw));}
q+=larut*.6*(vec2(ns(p*.9+3.),ns(p*.9+11.))-.5);vec2 w=q/luas;vec3 m=(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.)?texture(teks,w).rgb*muncul:vec3(0);
c=mix(c,kertas(p),smoothstep(.35,.65,m.g));float tp=smoothstep(.25,.45,m.g)-smoothstep(.55,.75,m.g);c=mix(c,emas(p,p),max(tp*.9,smoothstep(.3,.7,m.b)*.95));c=mix(c,wTeks*(.9+.2*ns(p*40.)),smoothstep(.4,.6,m.r));}
c*=.985+.03*ns(p*vec2(9.,120.));
if(basah>0.){float r=ns(p*vec2(.55,1.5)+vec2(waktu*.12,waktu*.2)),r2=ns(p*vec2(1.6,4.)-waktu*.25);float k=pow(r*.62+r2*.38,5.)*2.4;c+=basah*vec3(.95,.97,1.)*k*.5;c*=1.-basah*.05;}
return vec4(c,1.);}
void main(){vec2 p=vec2(uv.x,1.-uv.y)*luas;
if(gulung.w<=0.){o=lembar(p);return;}
/* lembar terangkat dari air: bagian yang lewat garis lipat membalik di atas silinder */
vec2 d=gulung.xy;float R=gulung.w,s=dot(p,d)-gulung.z;vec2 dasarP=p-d*s;
if(s>R){float by=exp(-(s-R)*1.7)*.42;vec2 kj=dasarP+d*R*3.14;o=vec4(.10*by,.06*by,.03*by,by)*step(0.,1.);return;}
bool blk=false;vec2 a=p;float th=0.;
if(s>0.){th=asin(clamp(s/R,0.,1.));vec2 b=dasarP+d*R*(3.14159-th);if(all(greaterThan(b,vec2(0)))&&all(lessThan(b,luas))){a=b;blk=true;}else a=dasarP+d*R*th;}
else{vec2 b=dasarP+d*(R*3.14159-s);if(all(greaterThan(b,vec2(0)))&&all(lessThan(b,luas))){a=b;blk=true;}}
if(any(lessThan(a,vec2(0)))||any(greaterThan(a,luas))){float by=.3;o=vec4(.1*by,.06*by,.03*by,by);return;}
if(blk){vec3 k=kertas(a);k=mix(k,marmer(a),.10);float g=s>0.?cos(th):1.;o=vec4(k*(.62+.38*g)*(1.-.10*exp(s*1.2)),1.);}
else{vec4 c=lembar(a);float bay=s>0.?.55+.45*cos(th):1.-.38*exp(s*.9);o=vec4(c.rgb*bay,1.);}}`;
