// GLSL for the film. Everything works in pixels on a 1920 x 1080 frame, y down, in linear light.
export const HEAD = `#version 300 es
precision highp float; precision highp sampler2DArray;
out vec4 o; uniform sampler2D A, B, C; uniform vec2 jit; uniform float b;
const vec2 R = vec2(1920., 1080.);
float sat(float x){return clamp(x,0.,1.);} float io(float x){x=sat(x);return x*x*(3.-2.*x);}
vec3 tA(vec2 p){return texture(A,p/R).rgb;} vec3 tB(vec2 p){return texture(B,p/R).rgb;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*ns(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
vec2 P(){return gl_FragCoord.xy+jit;}
`;
export const F = {
plain: `void main(){o=vec4(tA(P()),1);}`,

zoomA: `uniform float z; void main(){o=vec4(tA((P()-R*.5)/z+R*.5),1);}`,

// T1: drops of liquid glass grow out of the windshield banner, merge and fill the frame; the next shot is refracted inside.
lens: `uniform float rad; uniform vec2 c; uniform float wob;
float smin(float a,float b,float k){float h=sat(.5+.5*(b-a)/k);return mix(b,a,h)-k*h*(1.-h);}
float sd(vec2 p){float k=rad*.42+6.;float d=length((p-c)*vec2(.8,1.))-rad*.98;
 for(int i=0;i<3;i++){float fi=float(i);float a=fi*2.0944+.35+wob*.5;float m=.8+.35*h1(fi+3.);vec2 q=c+vec2(cos(a)*1.45,sin(a)*.8)*rad*m;d=smin(d,length(p-q)-rad*(.3+.14*h1(fi+9.)),k);}
 return d;}
void main(){vec2 p=P();float d=sd(p);vec2 e=vec2(2,0);vec2 n=vec2(sd(p+e)-sd(p-e),sd(p+e.yx)-sd(p-e.yx));n/=max(length(n),1e-4);
 float w=clamp(rad*.4,10.,170.);
 if(d>0.){float s=exp(-d/(w*.16))*.45*smoothstep(0.,60.,rad);vec2 q=p-n*exp(-d/24.)*10.;o=vec4(tA(q)*(1.-s),1);return;}
 float k=sat(-d/w);float f=(1.-k)*(1.-k);vec2 off=n*f*f*w*1.9;
 vec3 c3=vec3(tB(p-off*.86).r,tB(p-off).g,tB(p-off*1.16).b);
 float rim=pow(1.-k,16.);float l=.5+.5*dot(n,normalize(vec2(-.55,-.83)));
 c3=c3*(1.-.2*f*f)+vec3(1.)*(pow(1.-k,40.)*(.10+1.2*l*l*l*l))+vec3(.9,.95,1.)*pow(sat(dot(n,normalize(vec2(.6,.8)))),6.)*rim*.35;
 o=vec4(c3,1);}`,

// T2: fly through the dark photo of the real WANTED poster (its corners are tracked), the next shot plays inside it.
poster: `uniform vec2 q0,q1,q2,q3,cw,cs; uniform float s,ang,sb,eb,live,win;
float side(vec2 p,vec2 a,vec2 b){vec2 d=normalize(b-a);return d.x*(p.y-a.y)-d.y*(p.x-a.x);}
void main(){vec2 p=P();vec2 a=cw+rot(ang)*((p-cs)/s);
 float d=min(min(side(a,q0,q1),side(a,q1,q2)),min(side(a,q2,q3),side(a,q3,q0)))-.6;
 vec3 A0=tA(a);vec3 B0=tB((p-cs)/(sb*eb)+R*.5);
 float sh=1.-.55*exp(-max(d,0.)*.16)*(1.-win);
 o=vec4(d>0.?mix(A0,B0*sh,live):A0,1);}`,

// T3: three sword cuts (lines l0..l2 as point + direction); the pieces slip along each cut before the frame breaks.
slash: `uniform vec4 l[3]; uniform float h[3]; uniform float g[3];
void main(){vec2 p=P(),q=p;for(int i=0;i<3;i++){vec2 d=l[i].zw;float sd=dot(p-l[i].xy,vec2(-d.y,d.x));q-=d*sign(sd)*7.*g[i];}
 vec3 c=tA(q);
 for(int i=0;i<3;i++){vec2 d=l[i].zw;vec2 r=p-l[i].xy;float sd=dot(r,vec2(-d.y,d.x)),al=dot(r,d);float hd=mix(-1300.,1500.,h[i]);
  float on=step(al,hd)*step(.0001,h[i]);float tail=mix(exp(-(hd-al)/900.),1.,.0);float fade=exp(-max(0.,g[i])*0.);
  float w=mix(1.2,5.5,tail)*on;float life=1.-.82*g[i];
  c+=vec3(1.,1.,.96)*smoothstep(w,w*.3,abs(sd))*on*2.4*life*tail;
  c+=vec3(.25,1.,.42)*exp(-abs(sd)/(9.+14.*tail))*on*tail*.75*life;
  c*=1.-.75*smoothstep(1.6,.4,abs(sd))*g[i]*(1.-tail);}
 o=vec4(c,1);}`,

// T4: a band of fluted (reeded) glass crosses the frame and swaps the shots behind its ribs.
flute: `uniform float X;
void main(){vec2 p=P();float W=54.;float i=floor(p.x/W);float u=fract(p.x/W)-.5;float cx=(i+.5)*W;
 float s=1.-sat(abs(cx-X)/620.);s=s*s*(3.-2.*s);float hgt=1.;
 float bend=(u*abs(u)*4.+u*.6);float dx=-bend*s*250.;
 float m=io((X-cx)/240.+.5);
 vec3 a=vec3(tA(p+vec2(dx*.94,0)).r,tA(p+vec2(dx,0)).g,tA(p+vec2(dx*1.06,0)).b);
 vec3 c=vec3(tB(p+vec2(dx*.94,0)).r,tB(p+vec2(dx,0)).g,tB(p+vec2(dx*1.06,0)).b);
 float mm=io(m+(u*.9)*(1.-abs(2.*m-1.)));
 vec3 k=mix(a,c,mm);float spec=pow(sat(1.-abs(u+.27)*7.),2.)*.30+pow(sat(1.-abs(u-.40)*12.),2.)*.14;
 k=k*(1.-s*.42*pow(abs(u)*2.,5.))+s*spec*(.35+k);
 o=vec4(k,1);}`,

// T5: the frame turns in concentric rings around the rear wheel, like a dial, and each ring locks into the next shot.
rings: `uniform vec2 cA,cB; uniform float T;
void main(){vec2 p=P();float mv=io((T-.12)/.76);vec2 c=mix(cA,cB,mv);float r=length(p-c);
 float r0=112.,wd=118.;float i=r<r0?0.:1.+floor((r-r0)/wd);float edge=i==0.?r0-r:min(fract((r-r0)/wd),1.-fract((r-r0)/wd))*wd;
 float st=.05+i*.052;float q=sat((T-st)/.46);float e=q*q*q*(q*(q*6.-15.)+10.);
 float dir=mod(i,2.)<.5?-1.:1.;float th=i==0.?0.:dir*mix(1.75,.34,sat(i/9.));
 float z=1.+.16*sin(3.14159*mv);
 bool sec=e>.5;float a=sec?(e-1.)*th:e*th;vec2 rel=rot(a)*(p-c)/z;
 vec2 ua=cA+rel,ub=cB+rel;
 vec3 k=sec?texture(B,ub/R).rgb:texture(A,ua/R).rgb;
 float act=sin(3.14159*q);float ln=smoothstep(3.2,.6,edge)*act;float sh=exp(-edge/16.)*.5*act;
 k*=1.-sh;k+=vec3(.9,.95,1.)*ln*.22;
 o=vec4(k,1);}`,

// T6: slit scan. Every column runs on its own clock, so the roll to the next shot bends like cloth.
slit: `uniform sampler2DArray AA,BB; uniform float t0,dt; uniform float nl;
float lay(float bb){return clamp((bb-t0)/dt,0.,nl-1.);}
void main(){vec2 p=P();float x=p.x/1920.;float d=.72*(1.-x)+.13*sin(x*7.5+1.)+.1;float q=sat((b-51.25-d*.72)/.78);q=q<.5?8.*q*q*q*q:1.-pow(-2.*q+2.,4.)/2.;
 float y=p.y+q*1080.;float L=lay(b-d*.5);
 float tw=sin(3.14159*q);float xx=p.x+tw*38.*sin(y/210.+x*5.);
 vec3 k=y<1080.?texture(AA,vec3(xx/1920.,y/1080.,floor(L+.5))).rgb:texture(BB,vec3(xx/1920.,(y-1080.)/1080.,floor(L+.5))).rgb;
 k*=1.-.34*tw*(.5+.5*sin(x*19.-q*5.));
 float jn=abs(y-1080.);k*=1.-.5*exp(-jn/22.)*tw;
 o=vec4(k,1);}`,

// T7: the engine shot is a door panel hinged on the left edge; it swings away from the camera and folds against the edge.
door: `uniform float phi,zb;
void main(){vec2 p=P();float D=1750.;float s1=sin(phi),c1=cos(phi);float dx=p.x-960.;
 vec3 k=tB((p-R*.5)/zb+R*.5);float open=sat(phi/2.0);
 float den=c1-dx*s1/D;float s=p.x/den;float kz=1.+s*s1/D;float y=540.+(p.y-540.)*kz;
 float xe=960.+(1920.*c1-960.)/(1.+1920.*s1/D);
 k*=1.-.72*exp(-max(0.,p.x-xe)/(90.+340.*open))*(1.-open*.55)*step(.001,phi);
 if(den>0.&&kz>0.&&s>=0.&&s<=1920.&&y>=0.&&y<=1080.){vec3 a=tA(vec2(s,y));float lt=mix(1.,.34,pow(open,1.2));float gl=exp(-pow((s-1920.*(1.25-open*1.5))/210.,2.))*.09*sin(3.14159*open);k=a*lt+gl;
   float ed=1920.-s;k=mix(k,vec3(.62,.64,.7)*(.4+.6*open),smoothstep(26.,22.,ed)*step(.001,phi));}
 o=vec4(k,1);}`,

// T8: match move on the sword gear lever (the same part in both shots), revealed through an ink bleed.
ink: `uniform vec4 a0,b0,cu; uniform float rr,q;
vec2 sim(vec2 p,vec4 f,vec4 t){vec2 d=f.zw-f.xy,e=t.zw-t.xy;vec2 r=p-f.xy;vec2 m=vec2(dot(r,d),d.x*r.y-d.y*r.x)/dot(d,d);return t.xy+m.x*e+m.y*vec2(-e.y,e.x);}
void main(){vec2 p=P();vec2 u=sim(p,cu,a0),v=sim(p,cu,b0);
 vec2 d=cu.zw-cu.xy;float h=sat(dot(p-cu.xy,d)/dot(d,d));float ds=length(p-cu.xy-d*h);
 float a=atan(p.y-540.,p.x-960.);float n=fbm(p/170.+3.)*1.0+fbm(p/38.)*.28+fbm(vec2(a*3.,ds/500.))*.5;
 float e=rr*(.45+n*.75)-ds;
 vec3 A0=tA(u),B0=tB(v);float ins=smoothstep(-6.,10.,e);
 vec2 ov=max(max(-v,v-R),0.);ins*=1.-smoothstep(40.,150.,max(ov.x,ov.y)+60.*fbm(p/40.));
 float wet=exp(-abs(e-8.)/(16.+60.*fbm(p/60.)))*smoothstep(0.,40.,rr);
 vec3 k=mix(A0,B0,ins);k=mix(k,vec3(.006,.007,.009),sat(wet*1.7)*(1.-smoothstep(.86,1.,q)));
 k=mix(k,k*.25,(1.-ins)*exp(-max(0.,-e)/85.)*smoothstep(0.,60.,rr)*fbm(p/22.+9.)*1.5*(1.-smoothstep(.86,1.,q)));
 o=vec4(k,1);}`,

// T9: light runs along the real sword, then the picture slides open on that line.
unsheathe: `uniform vec4 l; uniform float g,hd,tr,op;
void main(){vec2 p=P();vec2 d=l.zw,n=vec2(-d.y,d.x);float sd=dot(p-l.xy,n),al=dot(p-l.xy,d);
 float sg=sd>0.?1.:-1.;float slide=sg*tr;float s2=sd-sg*op;
 vec3 k;
 if(abs(sd)<op){k=tB(p);float e=op-abs(sd);k*=1.-.55*exp(-e/46.)*sat(op/30.)*(1.-smoothstep(500.,1100.,op));}
 else{vec2 u=p-n*sg*op-d*slide;k=tA(clamp(u,vec2(0.),R));float lip=abs(sd)-op;k+=vec3(.85,1.,.9)*smoothstep(5.,0.,lip)*sat(op/8.)*.9;}
 float tl=al-hd;float on=step(tl,0.)*g;float tail=exp(tl/520.);
 k+=vec3(1.)*smoothstep(4.5*tail+.4,.2,abs(sd))*on*tail*2.6+vec3(.3,1.,.5)*exp(-abs(sd)/15.)*on*tail*.7;
 vec2 hp=l.xy+d*hd;vec2 rp=p-hp;k+=vec3(1.,1.,.95)*g*(exp(-length(rp)/16.)*2.+exp(-abs(dot(rp,n))/3.)*exp(-abs(dot(rp,d))/150.)+exp(-abs(dot(rp,d))/3.)*exp(-abs(dot(rp,n))/90.));
 o=vec4(k,1);}`,

// setups: a refracting ring spreads from each arrow tip and carries the next setup with it.
ripple: `uniform vec2 t1,t2; uniform float r;
vec3 w(vec2 p,vec2 c,out float ins){vec2 v=p-c;float L=length(v);float d=L-r;float wv=exp(-d*d/3200.)*sin(d/17.);ins=d;return vec3(v/max(L,1.)*wv,exp(-d*d/1500.));}
void main(){vec2 p=P();float d1,d2;vec3 a=w(p,t1,d1),c=w(p,t2,d2);float am=26.*exp(-r/1500.);vec2 q=p+(a.xy+c.xy)*am;
 float d=min(d1,d2);vec3 k=mix(tB(q),tA(q),smoothstep(-6.,6.,d));
 float hl=(a.z*sat(-a.x*-1.+.2)+c.z*.5)*.10*exp(-r/1100.);k+=hl;o=vec4(k,1);}`,

// text that stands behind the car: T = text, C = the car's cut-out
behind: `uniform sampler2D T; void main(){vec2 p=P();vec3 k=tA(p);float m=smoothstep(.06,.75,texture(C,p/R).r);vec4 t=texture(T,p/R);
 float a=t.a*(1.-m);o=vec4(mix(k*(1.-0.*a),t.rgb,a),1);}`,
};

// textured polygons in 3D: camera at (960, 540, -D) looking at the frame plane z = 0
export const MESH_V = `#version 300 es
precision highp float; layout(location=0) in vec2 v; layout(location=1) in vec2 uv; uniform mat3 M; uniform vec3 c,t; uniform float D; uniform vec2 jit; uniform vec3 cam; uniform vec2 cs; uniform float cz; out vec2 u; out vec2 q; out vec3 nrm;
void main(){vec3 p=M*(vec3(v,0.)-c)+c+t; if(cz>0.){float ca=cos(cam.z),sa=sin(cam.z);vec2 r=p.xy-cam.xy;p.xy=mat2(ca,sa,-sa,ca)*r*cz+cs;}
 u=uv;q=v;nrm=M*vec3(0,0,1);vec2 s=p.xy-jit-vec2(960.,540.);float w=(D+p.z)/D;gl_Position=vec4(s.x/960.,s.y/540.,clamp(p.z/6000.,-.9,.9)*w,w);}`;
export const MESH_F = `#version 300 es
precision highp float; in vec2 u,q; in vec3 nrm; out vec4 o; uniform sampler2D A; uniform float mode,lit,dim,bias; uniform vec4 l[3]; uniform float edge; uniform vec4 box;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
 if(mode>1.5){vec2 d=max(box.xy-q,q-box.zw);float s=length(max(d,0.));o=vec4(0.,0.,0.,.62*exp(-s*s/(2.*70.*70.)));return;}
 vec4 c=texture(A,u,bias);float nl=abs(nrm.z);float sh=mix(1.,.28+.9*pow(nl,1.4),lit);vec3 k=c.rgb*sh*dim;
 if(edge>0.){float e=1e5;for(int i=0;i<3;i++)e=min(e,abs(dot(q-l[i].xy,vec2(-l[i].w,l[i].z))));k+=vec3(.8,1.,.86)*smoothstep(4.,.5,e)*edge;k+=pow(1.-nl,3.)*.25;}
 o=vec4(k,1.)*(mode>.5?c.a:1.);}`;
export const OUT = `uniform sampler2D T; uniform float N,ov,fade;
vec3 enc(vec3 c){return mix(12.92*c,1.055*pow(max(c,1e-6),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){vec2 p=gl_FragCoord.xy;vec3 c=enc(clamp(texelFetch(A,ivec2(p),0).rgb/N,0.,1.));vec4 t=texelFetch(T,ivec2(p),0);c=c*(1.-t.a*ov)+t.rgb*ov;o=vec4(c*fade,1);}`;
