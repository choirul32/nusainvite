/* Shader ukiran kayu. Bahannya peta tinggi (putih = menonjol) dan peta cat (merah = sepuh emas, hijau = merah tua,
   biru = hijau daun, putih = kapur, bening = bolong). Dari situ dihitung kemiringan, lekuk gelap, bayangan yang jatuh
   dari cahaya samping, serat, dan lapisan yang aus di puncaknya. `pahat` menurunkan papan rata sampai ke ukirannya. */

export const VS = `#version 300 es
in vec2 p;out vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0,1);}`;

export const FS = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;
uniform sampler2D T,C,P,K;uniform vec2 luas,lampu,serat;uniform float tebal,jadi,pahat,adaTopeng,muda,tua,langkah;uniform vec4 tanah;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float masuk(vec2 p){if(adaTopeng>.5)return texture(P,p).r;if(pahat>=1.)return 1.;vec2 x=p*luas;return clamp(pahat*2.1-ns(x*.035)*.75-ns(x*.11)*.3,0.,1.);}
/* Tinggi permukaan: ukirannya, atau papan rata yang baru turun sedalam m. */
float H(vec2 p){float h=texture(T,p).r;float m=masuk(p);if(m>=.995)return h;vec2 x=p*luas;float g=abs(fract((x.x*.8+x.y*.6)/11.+ns(x*.05)*.8)-.5)*.16*m;return max(h,1.-m*1.12+g);}
void main(){
  vec2 px=1./luas;vec2 x=uv*luas;float m=masuk(uv);float h=H(uv);vec4 c=texture(C,uv);float bolong=1.-c.a;vec3 cat=c.a>.01?c.rgb/c.a:vec3(0);
  vec3 L=normalize(vec3(lampu,.72));
  /* bayangan: susuri permukaan ke arah cahaya */
  float gelap=0.;vec2 ar=L.xy/length(L.xy);float naik=L.z/length(L.xy)/tebal;float acak=.6+.4*h1(x*3.7);
  for(int i=1;i<=16;i++){if(float(i)>langkah)break;float s=(float(i)-1.+acak)*(tebal*1.5/langkah);vec2 q=uv+ar*s*px;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)break;gelap=max(gelap,H(q)-h-s*naik);}
  float teduh=1.-smoothstep(.0,.16,gelap);
  if(bolong>.985){float a=(1.-teduh)*.62;o=vec4(vec3(.09,.05,.02)*a,a);return;}
  vec2 e=px*.8;float gx=(H(uv+vec2(e.x,0))-H(uv-vec2(e.x,0)))/1.6;float gy=(H(uv+vec2(0,e.y))-H(uv-vec2(0,e.y)))/1.6;
  vec2 e2=px*2.6;gx=mix(gx,(H(uv+vec2(e2.x,0))-H(uv-vec2(e2.x,0)))/5.2,.45);gy=mix(gy,(H(uv+vec2(0,e2.y))-H(uv-vec2(0,e2.y)))/5.2,.45);
  float kapur=smoothstep(.55,.9,min(cat.r,min(cat.g,cat.b)));
  /* bekas pahat halus di bidang kayu */
  float bekas=(ns(vec2(dot(x,vec2(.83,.55))*.16,dot(x,vec2(-.55,.83))*.05))-.5)*.022*m*(1.-kapur)*(1.-max(cat.g,cat.b)*.6);
  vec3 n=normalize(vec3(-(gx+bekas)*tebal,-(gy+bekas*.6)*tebal,1.));
  float rata=textureLod(T,uv,4.2).r*.6+textureLod(T,uv,5.4).r*.4;float ao=mix(1.,clamp(1.05-(rata-h)*1.9,.3,1.08),smoothstep(.2,1.,m));
  float lembah=1.-smoothstep(.04,.34,h);
  /* serat ikut terpotong oleh lekuk ukiran */
  vec2 w=x+serat+vec2(h*17.,h*5.);vec3 k=texture(K,w/430.).rgb;float hal=ns(vec2(w.x*1.7,w.y*.05))*.6+ns(vec2(w.x*.6,w.y*.02))*.4;
  k=mix(vec3(dot(k,vec3(.35,.5,.15)))*vec3(1.08,.98,.86),k,.60)*(.76+.34*hal);
  vec3 kayu=mix(k*vec3(1.06,1.02,1.1),vec3(.90,.73,.50)*(.72+.42*hal)*(.75+.5*k.r),muda);kayu=mix(kayu,k*vec3(.60,.50,.46),tua);
  /* kayu yang baru terpotong pucat; setelah digosok minyak ia menua dan lekuknya menghitam */
  float baru=smoothstep(.03,.25,m)*(1.-jadi);vec3 segar=vec3(.91,.735,.51)*(.72+.36*hal);kayu=mix(kayu,segar,baru*.78);
  float gosok=jadi*smoothstep(.3,1.,m);vec3 col=kayu*mix(1.,mix(.46,1.08,smoothstep(.0,.62,h)),gosok);
  col=mix(col,tanah.rgb*(.8+.4*hal),tanah.a*lembah*gosok);
  /* cat dan perada, aus di tepi yang menonjol */
  float aus=smoothstep(.30,.75,ns(x*.21)*.42+ns(x*.67)*.24+clamp((h-rata)*1.7,0.,.6));float lapis=gosok*(1.-aus*.55);
  float em=cat.r*(1.-kapur)*gosok*(1.-aus*.28),me=cat.g*(1.-kapur)*lapis,hi=cat.b*(1.-kapur)*lapis;
  col=mix(col,vec3(.40,.062,.045)*(.75+.5*h),me*.93);col=mix(col,vec3(.115,.235,.12)*(.7+.6*h),hi*.93);
  float lipat=ns(x*vec2(.08,.13))*.5+ns(x*.4)*.5;col=mix(col,mix(vec3(.36,.215,.07),vec3(.84,.635,.315),smoothstep(.1,.85,h*.75+lipat*.35)),em*.95);
  col=mix(col,vec3(.955,.915,.83)*(.965+.05*ns(x*.9)+.02*ns(x*vec2(.05,.4))),kapur);
  float jatuh=max(dot(n,L),0.)/L.z;float muka=(.40*ao+.60*min(jatuh,1.75)*mix(1.,teduh,.86));muka=mix(muka,min(muka,1.),kapur);
  vec3 cahaya=mix(vec3(.80,.86,1.),vec3(1.05,1.,.90),clamp(jatuh*teduh,0.,1.));vec3 r=col*muka*mix(vec3(1),cahaya,.6)*1.05;
  vec3 V=normalize(L+vec3(0,0,1.));float ks=max(dot(n,V),0.);
  r+=(vec3(1.,.90,.72)*pow(ks,26.)*.17*(1.-kapur)*(.35+.65*gosok)+vec3(1.,.83,.52)*(pow(ks,14.)*.42+pow(ks,60.)*.45)*em)*teduh*ao;
  /* garis pensil di papan yang belum dipahat */
  float t0=texture(T,uv).r;vec2 e3=px*1.5;float grs=length(vec2(texture(T,uv+vec2(e3.x,0)).r-texture(T,uv-vec2(e3.x,0)).r,texture(T,uv+vec2(0,e3.y)).r-texture(T,uv-vec2(0,e3.y)).r));
  r=mix(r,vec3(.20,.13,.09),smoothstep(.10,.30,grs)*(.52+.34*ns(x*.5))*(1.-smoothstep(.0,.12,m))*(1.-step(.999,t0)*.5));
  /* puncak ukiran diarsir tipis, supaya nama dan gambarnya terbaca sebelum dipahat */
  r*=1.-.34*smoothstep(.93,.99,t0)*(1.-smoothstep(.0,.2,m))*(.7+.3*ns(vec2(x.x+x.y,x.x-x.y)*vec2(.9,.12)));
  float a=1.-bolong;float bay=(1.-teduh)*.62;o=vec4(r*a+vec3(.09,.05,.02)*bay*(1.-a),a+bay*(1.-a));
}`;
