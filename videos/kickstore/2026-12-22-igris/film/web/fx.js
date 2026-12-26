// GLSL for the IGRIS films, built on the ONE PIECE engine. Pixels on a 1920 x 1080 frame, y down, linear light.
// World units are pixels; the camera sits at z = -D looking at the frame plane z = 0 (z grows away from the camera).
export const D = 1700, NEAR = 60;
// SC = output pixels per layout pixel: 1 for 1080p, 2 for 4K (film.html?s=2); LOD keeps the blur radius of mip reads the same
export const SC = Number(new URLSearchParams(location.search).get("s")) === 2 ? 2 : 1, LOD = Math.log2(SC).toFixed(1);
export const HEAD = `#version 300 es
precision highp float;
out vec4 o; uniform sampler2D A, B, C; uniform vec2 jit;
const vec2 R = vec2(1920., 1080.);
float sat(float x){return clamp(x,0.,1.);} float io(float x){x=sat(x);return x*x*(3.-2.*x);}
vec3 tA(vec2 p){return texture(A,p/R).rgb;} vec3 tB(vec2 p){return texture(B,p/R).rgb;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
vec2 P(){return gl_FragCoord.xy/${SC}.+jit;}
`;

export const F = {
  plain: `void main(){o=vec4(tA(P()),1);}`,
  zoom: `uniform float z; uniform vec2 c; void main(){o=vec4(tA((P()-c)/z+c),1);}`,

  // The next shot plays through a light: where the puddle logo projection is bright, B shows; the key opens as the camera falls in.
  puddle: `uniform vec2 c; uniform float z, th, fill;
  void main(){vec2 p=P();vec2 a=(p-c)/z+c;vec3 k=tA(a);float l=lum(k);
   float d=length((p-c)/vec2(1.,.62));float key=smoothstep(th,th+.08,l*(1.-smoothstep(260.*z,420.*z,d)))+smoothstep(fill*1400.-120.,fill*1400.,1400.-d)*step(.001,fill);
   key=sat(key);vec3 b=tB((p-c)/(1.+.25*(1.-fill))+c);
   vec3 glow=vec3(.75,.85,1.)*exp(-abs(l-th)*9.)*smoothstep(0.,.5,th)*.6*(1.-fill);
   o=vec4(mix(k,b,key)+glow,1);}`,

  // A tracked screen: the camera flies into it, the next shot plays inside (ONE PIECE poster dive, new measurements).
  screen: `uniform vec2 q0,q1,q2,q3,cw,cs; uniform float s,ang,sb,live;
  float side(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return d.x*(p.y-a.y)-d.y*(p.x-a.x);}
  void main(){vec2 p=P();vec2 a=cw+rot(ang)*((p-cs)/s);
   float d=min(min(side(a,q0,q1),side(a,q1,q2)),min(side(a,q2,q3),side(a,q3,q0)));
   vec3 A0=tA(a),B0=tB((p-cs)/sb+R*.5);float m=smoothstep(-.8,.8,d)*live;
   float rim=exp(-abs(d)/3.)*live*(1.-smoothstep(.6,1.,live*s/12.));
   o=vec4(mix(A0,B0,m)+vec3(1.,.25,.2)*rim*.8,1);}`,

  // Shadow ink: violet-black ink spreads from both lamps of A; inside it the matching lamps of B (similarity match move).
  ink: `uniform vec4 a0,b0,cu; uniform float rr,q;
  vec2 sim(vec2 p,vec4 f,vec4 t){vec2 d=f.zw-f.xy,e=t.zw-t.xy;vec2 r=p-f.xy;vec2 m=vec2(dot(r,d),d.x*r.y-d.y*r.x)/dot(d,d);return t.xy+m.x*e+m.y*vec2(-e.y,e.x);}
  void main(){vec2 p=P();vec2 u=sim(p,cu,a0),v=sim(p,cu,b0);
   float ds=min(length(p-cu.xy),length(p-cu.zw));
   float a=atan(p.y-540.,p.x-960.);float n=fbm(p/170.+3.)+fbm(p/38.)*.28+fbm(vec2(a*3.,ds/500.))*.5;
   float e=rr*(.45+n*.75)-ds;
   vec3 A0=tA(clamp(u,vec2(1.),R-1.)),B0=tB(clamp(v,vec2(1.),R-1.));float ins=smoothstep(-6.,10.,e);
   float wet=exp(-abs(e-8.)/(16.+60.*fbm(p/60.)))*smoothstep(0.,40.,rr);
   vec3 k=mix(A0,B0,ins);k=mix(k,vec3(.012,.004,.02),sat(wet*1.7)*(1.-smoothstep(.86,1.,q)));
   k+=vec3(.35,.12,.9)*exp(-abs(e-2.)/6.)*.5*(1.-smoothstep(.8,1.,q));
   k=mix(k,k*.2,(1.-ins)*exp(-max(0.,-e)/85.)*smoothstep(0.,60.,rr)*fbm(p/22.+9.)*1.5*(1.-smoothstep(.86,1.,q)));
   o=vec4(k,1);}`,

  // Dungeon gate: a portal tears open on the road, the camera flies down its tunnel of rune rings, the next shot waits at the far end.
  gate: `uniform vec2 c; uniform float u, tz;
  void main(){vec2 p=P();
   float open=io(u/.32)*1500.;vec2 d=p-c;float r=length(d*vec2(1.,1.25));float a=atan(d.y,d.x);
   float edge=open*(.82+.3*fbm(vec2(a*2.5,u*4.)))-r;
   vec2 sw=c+rot(.9*exp(-max(edge,0.)/1e9)*sat(u*3.)*exp(-r/900.)*1.2)*d*(1.+.18*sat(u*3.));
   vec3 k=tA(sw)*(1.-.5*sat(u*2.5));
   if(edge>0.){float rr=max(length(d),1.);float z=520./rr+tz;
    float ring=pow(.5+.5*cos(z*6.2832*.5),40.);float runes=step(.6,ns(vec2(a*12./6.2832*8.,floor(z*.5)*7.)))*ring;
    float streak=pow(fbm(vec2(a*6.,z*.6)),3.)*2.;
    vec3 t=vec3(.06,.12,.45)*streak+vec3(.25,.55,1.)*ring*.9+vec3(.6,.85,1.)*runes*1.4;
    t*=sat(rr/60.)*exp(-z*.02);
    float far=sat((u-.55)/.45);float fr=far*far*1700.;
    vec3 b=tB(c+(p-c)/max(.001,fr/900.)*1.+(R*.5-c)*far);
    float inb=smoothstep(fr,fr-30.,rr);
    t=mix(t,tB(R*.5+(p-c)*(900./max(fr,1.))),inb);
    k=mix(k,t,smoothstep(0.,12.,edge));}
   k+=vec3(.3,.6,1.)*exp(-abs(edge)/18.)*sat(u*4.)*(1.-sat((u-.6)*3.))*1.4;
   o=vec4(k,1);}`,

  // dim theme backdrop for scenes and end cards: mode 0 holo grid, 1 shadow smoke, 2 paper, 3 embers, 4 red glow, 5 dark halftone
  bg: `uniform float mode, t, lo;
  void main(){vec2 p=P();vec2 q=p/R;float v=1.-.7*smoothstep(.2,1.,length(q-.5)*1.4);vec3 k;
   if(mode<.5){vec2 g=abs(fract(p/80.+vec2(0.,t*.15))-.5);float l=exp(-min(g.x,g.y)*60.)*.06;k=vec3(.004,.01,.03)+vec3(.1,.4,1.)*l;}
   else if(mode<1.5){float s=fbm(p/420.+vec2(t*.05,-t*.18));k=vec3(.003,.0015,.006)+vec3(.07,.022,.16)*pow(s,3.)*1.3;}
   else if(mode<2.5){k=vec3(.80,.78,.74)*(.94+.06*fbm(p/9.));}
   else if(mode<3.5){float s=fbm(p/300.+vec2(0.,t*.2));k=vec3(.004,.006,.02)+vec3(.05,.15,.5)*pow(s,4.)*2.;}
   else if(mode<4.5){float s=fbm(p/380.+vec2(t*.08,0.));k=vec3(.012,.002,.003)+vec3(.35,.02,.03)*pow(s,3.)*.9;}
   else{vec2 g=rot(.785)*p/14.;float r=.18+.22*fbm(p/500.+t*.05);float d=length(fract(g)-.5);k=vec3(.006)+vec3(.045)*smoothstep(r,r-.06,d);}
   o=vec4(k*v*lo,1);}`,

  // V3 opening: dark smoke over a shot; the shot shows through where the smoke thins
  smoke: `uniform float t, show, thick;
  void main(){vec2 p=P();float s=fbm(p/380.+vec2(t*.06,-t*.22))*.65+fbm(p/120.+vec2(-t*.1,-t*.4))*.35;
   float m=smoothstep(.35,.75,s+thick-.5);vec3 a=tA(p)*show;
   vec3 sm=vec3(.003,.0015,.006)+vec3(.10,.035,.24)*pow(s,4.)*1.1;o=vec4(mix(a,sm,m*(1.-.15*show)+(1.-show)*(1.-m)),1);}`,

  // letters seen through: M = mask target (r fill, g outline), A behind, B inside
  maskmix: `uniform sampler2D M; uniform float ink;
  void main(){vec2 p=P();vec4 m=texture(M,gl_FragCoord.xy/${SC}./R);vec3 k=mix(tA(p),tB(p),m.r);
   k=mix(k,vec3(.97),m.g*(1.-m.r)*ink);o=vec4(k,1);}`,

  // B over A where the mask is set (draw-order mask for 3D shapes)
  cover: `uniform sampler2D M; void main(){vec2 p=P();float m=texture(M,gl_FragCoord.xy/${SC}./R).r;o=vec4(mix(tA(p),tB(p),m),1);}`,
};

// textured grid in 3D. kind 0 flat (zoff), 1 wavy, 2 bent page around x = 0, 3 quad corners q0-q3
export const GRID_V = `#version 300 es
precision highp float; layout(location=0) in vec2 g;
uniform mat4 V; uniform vec4 rc, bp, uvr; uniform float kind, zoff; uniform vec2 jit, q0, q1, q2, q3;
out vec2 uv, tuv; out vec3 nrm, vp;
vec3 pos(vec2 t){
 if(kind>2.5)return vec3(mix(mix(q0,q1,t.x),mix(q3,q2,t.x),t.y)-vec2(960.,540.),0.);
 vec2 q=rc.xy+rc.zw*t;
 if(kind>1.5){float a=bp.x,k=bp.y*(1.+bp.z*(q.y/1080.-.5));if(abs(k)<1e-6)k=1e-6;return vec3((sin(a+k*q.x)-sin(a))/k,q.y,-(cos(a)-cos(a+k*q.x))/k);}
 if(kind>.5)return vec3(q,bp.w*sin(dot(q,bp.xy)+bp.z));
 return vec3(q,zoff);}
void main(){uv=g;tuv=uvr.xy+g*uvr.zw;vec3 p=pos(g);vec2 e=vec2(.004,0.);
 nrm=mat3(V)*normalize(cross(pos(g+e)-p,pos(g+e.yx)-p));vec4 v=V*vec4(p,1.);vp=v.xyz;
 float w=(${D}.+v.z)/${D}.;gl_Position=vec4((v.x-jit.x)/960.,(v.y-jit.y)/540.,w-${(2 * NEAR) / D},w);}`;

export const GRID_F = `#version 300 es
precision highp float; in vec2 uv,tuv; in vec3 nrm,vp; out vec4 o;
uniform sampler2D A, M; uniform vec4 rc; uniform vec3 back, edge, add;
uniform float rad, useM, mg, dim, lit, foil, bord, alpha, bias, refl, spec, text, two, scr, glow;
float sat01(float x){return clamp(x,0.,1.);}
float lum(vec2 u,float l){vec3 c=pow(max(textureLod(A,u,l+${LOD}).rgb,0.),vec3(.4545));return dot(c,vec3(.3,.59,.11));}
vec3 manga(vec2 u){vec2 R=vec2(1920.,1080.);vec2 e=2.6/R;float g=lum(u,1.5);
 float gx=lum(u+vec2(e.x,0),1.)-lum(u-vec2(e.x,0),1.),gy=lum(u+vec2(0,e.y),1.)-lum(u-vec2(0,e.y),1.);
 float ln=smoothstep(.10,.22,length(vec2(gx,gy)));float tone=smoothstep(.12,.60,g);
 vec2 q=mat2(.7071,.7071,-.7071,.7071)*(u*R)/11.;float d=length(fract(q)-.5);float r=sqrt(1.-tone)*.74;
 float ink=max(1.-smoothstep(r-.07,r+.07,d),ln);ink=mix(ink,1.,step(g,.12));ink*=step(.02,1.-tone+ln);
 return mix(vec3(.86,.84,.80),vec3(.010,.009,.012),sat01(ink));}
void main(){
 vec2 p=uv*rc.zw;vec2 dd=abs(p-.5*rc.zw)-.5*rc.zw+rad;float ds=length(max(dd,0.))+min(max(dd.x,dd.y),0.)-rad;
 if(rad>0.&&ds>0.)discard;
 vec4 mm=texture(M,tuv);if(useM>.5&&mm.a<.5)discard;
 vec3 n=normalize(nrm);float f=dot(n,vp+vec3(0.,0.,${D}.));if(two>2.5){if(f<0.)discard;}else if(two>1.5){if(f>0.)discard;f=-f;}else if(two>.5)f=abs(f);
 if(text>.5){if(f<0.&&two<.5)discard;vec4 t=texture(A,tuv);o=vec4(t.rgb*dim,t.a)*alpha;return;}
 vec3 k;vec2 su=scr>.5?gl_FragCoord.xy/${SC}./vec2(1920.,1080.):tuv;
 if(f<0.){k=back;}
 else{k=texture(A,su,bias).rgb;if(mg>0.)k=mix(k,manga(su),mg);}
 k*=mix(1.,.30+.70*pow(abs(n.z),1.4),lit);
 if(foil>0.){float ph=tuv.x*2.6+tuv.y*1.7+n.x*3.2+n.y*2.;vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));
  float gl=.5+.5*sin((tuv.x*1.3-tuv.y)*38.+n.x*22.);k+=rb*rb*(.10+.20*gl)*foil*(.35+dot(k,vec3(.4)));}
 if(spec>0.){float s=uv.x+uv.y*.42-.7+n.x*1.5;k+=vec3(1.,.98,.92)*(exp(-s*s/.006)*.55+exp(-s*s/.06)*.12)*spec;}
 if(bord>0.&&f>0.){float e=smoothstep(-bord,-bord+2.,ds);k=mix(k,edge*(.75+.25*abs(n.z)),e);}
 if(glow>0.)k+=edge*exp(-abs(ds)/max(glow,1.))*.9;
 if(refl>0.)k*=refl*pow(sat01(uv.y),2.2);
 o=vec4((k+add)*dim,1.)*alpha;}`;

// Instanced tiles cut from the frame. mode 0 hexagons flip over (A front, B back), 1 comic panels fall away, 2 crystal shards burst at the camera.
export const TILE_V = `#version 300 es
precision highp float; layout(location=0) in vec2 g;
uniform vec2 jit, cnt, org; uniform float T, mode, cs;
flat out vec2 ctr, hf; out vec2 sp; out float fz; flat out float tri, ang, life;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float s3(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
mat3 rX(float a){float c=cos(a),s=sin(a);return mat3(1,0,0,0,c,s,0,-s,c);}
mat3 rY(float a){float c=cos(a),s=sin(a);return mat3(c,0,-s,0,1,0,s,0,c);}
mat3 rZ(float a){float c=cos(a),s=sin(a);return mat3(c,s,0,-s,c,0,0,0,1);}
void main(){float i=float(gl_InstanceID);vec2 c;tri=0.;
 if(mode<.5){float col=mod(i,cnt.x),row=floor(i/cnt.x);c=vec2((col+.5*mod(row,2.)-.5)*1.7320508*cs,row*1.5*cs);hf=vec2(cs);}
 else{float k=mode>1.5?floor(i/2.):i;float col=mod(k,cnt.x),row=floor(k/cnt.x);vec2 sz=vec2(1920.,1080.)/cnt;c=(vec2(col,row)+.5)*sz;hf=sz*.5;if(mode>1.5)tri=mod(i,2.);}
 ctr=c;vec2 q=c+(g*2.-1.)*hf*1.03;sp=q;vec3 lp=vec3(q-c,0.);
 float r1=h(i+.1),r2=h(i+.2),r3=h(i+.3);mat3 Rm=mat3(1.);vec3 off=vec3(0.);ang=0.;life=0.;
 if(mode<.5){float d=length(c-org)/2300.;float u=s3((T-d*.55-r1*.07)/.4);ang=u*3.14159265;Rm=rY(ang);off=vec3(0.,0.,-300.*sin(ang));life=sin(ang);}
 else if(mode<1.5){float u=sat01((T-.32-r1*.22-(1.-c.y/1080.)*.12)/.62);life=u;
  Rm=rZ((r2-.5)*1.4*u)*rX((r3-.5)*2.6*u)*rY((r1-.5)*1.6*u);off=vec3((r2-.5)*500.*u,1700.*u*u,-700.*u);}
 else{vec2 dv=normalize(c-vec2(960.,540.)+vec2(.01));float d=length(c-vec2(960.,540.))/1100.;float u=s3((T-d*.22-r1*.12)/.6);life=u;
  Rm=rX((r2-.5)*6.*u)*rY((r3-.5)*6.*u)*rZ((r1-.5)*3.*u);off=vec3(dv*1100.*u,-1550.*u*u);}
 vec3 p=Rm*lp+vec3(c,0.)+off;vec3 n=Rm*vec3(0,0,1);fz=dot(n,p-vec3(960.,540.,-${D}.));
 float w=(${D}.+p.z)/${D}.;vec2 s=p.xy-jit-vec2(960.,540.);gl_Position=vec4(s.x/960.,s.y/540.,w-${(2 * NEAR) / D},w);}`.replace("void main(){float i", "float sat01(float x){return clamp(x,0.,1.);}\nvoid main(){float i");
export const TILE_F = `#version 300 es
precision highp float; uniform sampler2D A,B; uniform float mode, cs, gut; uniform vec3 edge;
flat in vec2 ctr, hf; in vec2 sp; in float fz; flat in float tri, ang, life; out vec4 o;
void main(){vec2 R=vec2(1920.,1080.);vec2 d=sp-ctr;float e;
 if(mode<.5){vec2 a=abs(d);float hx=max(a.x*.8660254+a.y*.5,a.y);e=cs*.985-hx;if(e<0.)discard;}
 else if(mode<1.5){vec2 a=hf-abs(d);e=min(a.x,a.y);}
 else{vec2 u=d/hf;float s=u.x+u.y;if((s>0.)!=(tri>.5))discard;vec2 a=hf-abs(d);e=min(min(a.x,a.y),abs(s)*min(hf.x,hf.y)*.7);}
 vec3 k;
 if(fz>=0.)k=texture(A,clamp(sp,vec2(.5),R-.5)/R).rgb;else k=texture(B,clamp(vec2(ctr.x-d.x,sp.y),vec2(.5),R-.5)/R).rgb;
 if(mode<.5){k*=.45+.55*abs(cos(ang));k+=edge*exp(-e/3.)*life*1.2+edge*exp(-e/16.)*life*.25;}
 else if(mode<1.5){float gw=gut;if(e<gw)k=vec3(.95,.94,.9);else if(e<gw+5.)k=vec3(.01);k*=1.-.35*life;}
 else{k=k*(1.-.25*life)+edge*(exp(-e/2.5)*1.3+exp(-e/14.)*.3)*sat(life*8.);}
 o=vec4(k,1);}`.replace("void main(){vec2 R", "float sat(float x){return clamp(x,0.,1.);}\nvoid main(){vec2 R");

// Voxel columns: every 12 px block of the frame rises toward the camera by its brightness, the wave turns A into B.
export const VOX_V = `#version 300 es
precision highp float;
uniform sampler2D A,B; uniform mat4 V; uniform vec2 jit, cnt; uniform float T, cs, env;
out vec3 col; out vec2 sp; out float face, wv;
float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
const int IDX[36]=int[36](0,1,2,0,2,3, 4,6,5,4,7,6, 0,4,5,0,5,1, 1,5,6,1,6,2, 2,6,7,2,7,3, 3,7,4,3,4,0);
void main(){float i=float(gl_InstanceID);float cx=mod(i,cnt.x),cy=floor(i/cnt.x);vec2 c=(vec2(cx,cy)+.5)*cs;
 int vi=IDX[gl_VertexID];vec3 v=vec3(float(vi==1||vi==2||vi==5||vi==6),float(vi==2||vi==3||vi==6||vi==7),float(vi>=4));
 wv=smoothstep(0.,1.,clamp((T-.25-(c.x/1920.)*.35-(c.y/1080.)*.1-h(i)*.05)/.3,0.,1.));
 vec3 ca=textureLod(A,c/vec2(1920.,1080.),3.+${LOD}).rgb,cb=textureLod(B,c/vec2(1920.,1080.),3.+${LOD}).rgb;col=mix(ca,cb,wv);
 float l=dot(pow(col,vec3(.4545)),vec3(.3,.59,.11));float H=env*(30.+520.*l*l)*(1.+.25*h(i+5.));
 float gap=mix(1.,.86,sat(env*3.));vec2 xy=c+(v.xy-.5)*cs*gap;sp=c+(v.xy-.5)*cs;
 vec3 p=vec3(xy,-v.z*H);face=gl_VertexID<6?0.:(gl_VertexID<12?1.:2.);
 vec4 q=V*vec4(p-vec3(960.,540.,0.),1.);float w=(${D}.+q.z)/${D}.;gl_Position=vec4((q.x-jit.x)/960.,(q.y-jit.y)/540.,w-${(2 * NEAR) / D},w);}`.replace("void main(){float i", "float sat(float x){return clamp(x,0.,1.);}\nvoid main(){float i");
export const VOX_F = `#version 300 es
precision highp float; uniform sampler2D A,B; uniform float env; uniform vec3 edge; in vec3 col; in vec2 sp; in float face, wv; out vec4 o;
void main(){vec2 u=sp/vec2(1920.,1080.);vec3 k;
 if(face<.5){k=mix(texture(A,u).rgb,texture(B,u).rgb,wv);}
 else if(face<1.5)k=col*.15;
 else k=col*(.55+.25*fract(sp.x*.0123+sp.y*.007))+edge*.05*env;
 o=vec4(k,1);}`;

// Pixel particles: every 3 x 3 block of A is a particle. mode 0: rise as shadow smoke and land as B.
// mode 1: gather from below into the TP word, hold, then fly home as B. mode 2: A flies into the TP word.
export const CELL = 3;
export const DUST_V = `#version 300 es
precision highp float; uniform sampler2D A,B,TP; uniform float T, mode, np; uniform vec2 jit; uniform vec4 ph; flat out vec3 kc; flat out float sz;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float s3(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
void main(){int id=gl_VertexID;int NX=${1920 / CELL};vec2 c=vec2(float(id%NX),float(id/NX));vec2 home=(c+.5)*${CELL}.;
 float a=h(c),b=h(c+71.3),g=h(c+13.7);vec3 p;vec3 ca=texture(A,home/vec2(1920.,1080.)).rgb,cb=texture(B,home/vec2(1920.,1080.)).rgb;
 float busy;
 if(mode<.5){vec2 cA=vec2(980.,600.);float dA=length((home-cA)*vec2(1.,1.35));
  float u=s3((T-.30*sat(dA/1500.)-.05*a)/.42);float v=s3((T-.42-.22*sat(dA/1500.)-.05*b)/.36);
  float y=home.y/1080.;float fun=.30+1.25*pow(1.-y,1.5);
  float th=home.x/1920.*12.566+a*1.2+y*3.4-T*(15.+7.*b)/sqrt(fun+.25);
  float r=(170.+330.*fun)*(.55+.6*g)+70.*sin(y*19.+T*16.);
  vec3 w=vec3(cA.x+cos(th)*r+60.*sin(y*5.+T*9.),mix(1190.,-150.,fract(1.-y+.30*T*(1.+b))),sin(th)*r);
  p=mix(mix(vec3(home,0.),w,u),vec3(home,0.),v);busy=u*(1.-v);float rim=step(.965,g)*busy;
  kc=mix(ca,cb,smoothstep(.40,.62,T+(a-.5)*.2))*(1.+.4*busy);kc=mix(kc,vec3(.55,.3,1.6),rim*.85);
 }else{vec2 tp=texelFetch(TP,ivec2(int(mod(floor(a*np),1024.)),int(floor(a*np/1024.))),0).xy+(vec2(b,g)-.5)*4.;
  vec3 scat=vec3(home.x+(b-.5)*1600.,1300.+700.*g,-600.*a);
  if(mode<1.5){float gth=s3((T-ph.x-.3*b)/(ph.y-ph.x));float go=s3((T-ph.z-.25*a*(1.-home.y/1080.))/(ph.w-ph.z));
   vec3 tw=vec3(tp+vec2(sin(T*7.+g*9.),cos(T*6.+b*9.))*3.*(1.-go),-40.*a);
   p=mix(mix(scat,tw,gth),vec3(home,0.),go);busy=1.-go;
   kc=mix(vec3(.30,.12,.85)*(.5+g),cb,go)*mix(sat(gth*2.),1.,go);}
  else{float go=s3((T-.2*a-.3*(home.x/1920.))/.55);vec3 tw=vec3(tp,0.);vec3 mid=vec3(mix(home,tp,.5)+vec2(0.,-300.*b),-500.*g);
   p=mix(mix(vec3(home,0.),mid,go),mix(mid,tw,go),go);busy=go;kc=mix(ca,vec3(1.),s3((T-.5)/.4));}
 }
 sz=busy;float ww=(${D}.+p.z)/${D}.;vec2 s=p.xy-jit-vec2(960.,540.);
 gl_Position=vec4(s.x/960.,s.y/540.,ww-${(2 * NEAR) / D},ww);gl_PointSize=${SC}.*(${CELL}.*(1.+.7*busy))/ww+.02;}`.replace("void main(){int", "float sat(float x){return clamp(x,0.,1.);}\nvoid main(){int");
export const DUST_F = `#version 300 es
precision highp float; flat in vec3 kc; flat in float sz; out vec4 o; void main(){o=vec4(kc,1.);}`;

export const OUT = `uniform sampler2D T; uniform float N,ov;
vec3 enc(vec3 c){return mix(12.92*c,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 p=gl_FragCoord.xy;vec3 c=enc(clamp(texelFetch(A,ivec2(p),0).rgb/N,0.,1.));vec4 t=texelFetch(T,ivec2(p),0);c=c*(1.-t.a*ov)+t.rgb*ov;o=vec4(c,1);}`;
