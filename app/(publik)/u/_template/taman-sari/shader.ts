/* Satu shader menggambar langit, istana, dan pantulannya di air.
   R = ukuran kanvas, t = detik, wl = garis air (px), sk = skala istana, malam = 0..1, rp = riak (x, y, waktu). */
export const FS = `precision highp float;
uniform vec2 R; uniform float t, wl, sk, malam; uniform sampler2D bg, lp; uniform vec3 rp[6];
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
vec3 langit(vec2 p){
  float u=clamp((wl-p.y)/R.y,0.,1.2);
  vec3 s=mix(vec3(.97,.70,.50),vec3(.80,.47,.43),smoothstep(.0,.22,u)); s=mix(s,vec3(.17,.42,.50),smoothstep(.16,.46,u)); s=mix(s,vec3(.06,.25,.34),smoothstep(.42,.8,u));
  float aw=n(vec2(p.x/R.y*3.+t*.012,u*16.))*n(vec2(p.x/R.y*7.-t*.01,u*34.)); s+=vec3(.30,.15,.09)*smoothstep(.22,.6,aw)*smoothstep(.75,.2,u);
  vec3 m=mix(vec3(.10,.28,.35),vec3(.015,.075,.12),smoothstep(0.,.55,u));
  vec2 g=p/R.y*46.; float b=h(floor(g)); float st=step(.965,b)*smoothstep(.16,.0,length(fract(g)-.5))*(.6+.4*sin(t*1.5+b*90.));
  m+=st*vec3(1.,.93,.8);
  return mix(s,m,malam);
}
vec3 dunia(vec2 p){
  vec3 c=langit(p); vec2 q=vec2((p.x-R.x*.5)/(1400.*sk)+.5,(wl-p.y)/(609.*sk));
  if(q.y>0.&&q.y<1.){ q.x=clamp(1.-abs(mod(q.x,2.)-1.),.002,.998); vec4 b=texture2D(bg,q); vec3 l=texture2D(lp,q).rgb;
    vec3 w=b.rgb*mix(vec3(1.02,.93,.88),vec3(.20,.31,.40),malam);
    w+=b.rgb*vec3(1.,.5,.2)*malam*(.3*smoothstep(.5,.0,q.y)+l.r*1.3);
    c=c*(1.-b.a)+w; c+=vec3(1.,.62,.26)*l.r*mix(.08,.55,malam); }
  return c;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y); vec3 c;
  if(p.y<wl) c=dunia(p);
  else {
    float d=(p.y-wl)/R.y, z=1./(d+.10); vec2 w=vec2((p.x-R.x*.5)/R.y*z*3.2,z*3.6);
    float a=n(w*1.15+vec2(t*.22,t*.5))+.5*n(w*2.5-vec2(t*.3,-t*.62)), a2=n(w*1.5+vec2(7.-t*.26,t*.4));
    vec2 o=vec2(a-.75,a2-.5)*(.012+d*.11);
    float kil=0.;
    for(int i=0;i<6;i++){ float u=t-rp[i].z; if(u>0.&&u<4.){ vec2 e=(p-rp[i].xy)/R.y; e.y*=2.3; float r=length(e),f=r-u*.12; float k=exp(-f*f*900.)*(1.-u/4.); o+=normalize(e+1e-4)*sin(f*150.)*k*.045; kil+=k*max(0.,sin(f*150.)); } }
    vec2 m=vec2(p.x+o.x*R.y,wl-(p.y-wl)*.92+o.y*R.y*1.5); m.y=min(m.y,wl-1.);
    c=dunia(m);
    vec3 dl=mix(vec3(.05,.29,.40),vec3(.008,.085,.15),malam);
    c=mix(c*vec3(.93,.96,1.),dl,clamp(.20+d*.85,0.,.84));
    c+=mix(vec3(1.,.74,.55),vec3(.35,.55,.6),malam)*smoothstep(1.05,1.36,a)*(.16*(1.-malam)+.07);
    c+=vec3(.9,.8,.6)*kil*.22;
    c*=1.-.35*smoothstep(.012,.0,d);
  }
  float kuas=n(vec2(p.x/R.y*9.,p.y/R.y*70.))*.6+n(p/R.y*vec2(60.,150.))*.4; c*=.94+.12*kuas;
  gl_FragColor=vec4(c,1.);
}`;

export const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}';
