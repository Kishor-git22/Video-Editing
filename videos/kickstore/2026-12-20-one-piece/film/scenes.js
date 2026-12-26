// The 3D scenes of version 2: poster storm, manga page, particle tornado, holographic card, brush writing, turntable.
// World units are pixels, y down, z away from the camera. With the view at rest, a 1920 x 1080 picture at z = 0 fills the frame.
import { HEAD, SC, LOD } from "./shaders.js";

const D = 1700, NEAR = 60, W = 1920, H = 1080;
const sat = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, t) => a + (b - a) * t, inv = (a, b, x) => sat((x - a) / (b - a));
const ss = (x) => { x = sat(x); return x * x * (3 - 2 * x); }, io = (x) => { x = sat(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const oq = (x) => 1 - Math.pow(1 - sat(x), 4), rnd = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };

// ---------- 4 x 4 matrices, column-major
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const scale = (x, y = x, z = x) => new Float32Array([x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0, 0, 0, 0, 1]);
const rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const chain = (...m) => m.reduce(mul);

const GRID_V = `#version 300 es
precision highp float; layout(location=0) in vec2 g;
uniform mat4 V; uniform vec4 rc, bp, uvr; uniform float kind, zoff; uniform vec2 jit, q0, q1, q2, q3;
out vec2 uv, tuv; out vec3 nrm, vp;
vec3 pos(vec2 t){
 if(kind>2.5)return vec3(mix(mix(q0,q1,t.x),mix(q3,q2,t.x),t.y)-vec2(960.,540.),0.);
 vec2 q=rc.xy+rc.zw*t;
 if(kind>1.5){float a=bp.x,k=bp.y*(1.+bp.z*(q.y/3800.-.5));if(abs(k)<1e-6)k=1e-6;return vec3((sin(a+k*q.x)-sin(a))/k,q.y,-(cos(a)-cos(a+k*q.x))/k);}
 if(kind>.5)return vec3(q,bp.w*sin(dot(q,bp.xy)+bp.z));
 return vec3(q,zoff);}
void main(){uv=g;tuv=uvr.xy+g*uvr.zw;vec3 p=pos(g);vec2 e=vec2(.004,0.);
 nrm=mat3(V)*normalize(cross(pos(g+e)-p,pos(g+e.yx)-p));vec4 v=V*vec4(p,1.);vp=v.xyz;
 float w=(${D}.+v.z)/${D}.;gl_Position=vec4((v.x-jit.x)/960.,(v.y-jit.y)/540.,w-${(2 * NEAR) / D},w);}`;

const GRID_F = `#version 300 es
precision highp float; in vec2 uv,tuv; in vec3 nrm,vp; out vec4 o;
uniform sampler2D A, M; uniform vec4 rc; uniform vec3 back, edge;
uniform float rad, useM, mg, dim, lit, foil, spin, bord, alpha, bias, refl, spec, text, two;
float lum(vec2 u,float l){vec3 c=pow(max(textureLod(A,u,l+${LOD}).rgb,0.),vec3(.4545));return dot(c,vec3(.3,.59,.11));}
vec3 manga(vec2 u){vec2 R=vec2(1920.,1080.);vec2 e=2.6/R;float g=lum(u,1.5);
 float gx=lum(u+vec2(e.x,0),1.)-lum(u-vec2(e.x,0),1.),gy=lum(u+vec2(0,e.y),1.)-lum(u-vec2(0,e.y),1.);
 float ln=smoothstep(.10,.22,length(vec2(gx,gy)));float tone=smoothstep(.12,.60,g);
 vec2 q=mat2(.7071,.7071,-.7071,.7071)*(u*R)/13.;float d=length(fract(q)-.5);float r=sqrt(1.-tone)*.74;
 float ink=max(1.-smoothstep(r-.07,r+.07,d),ln);ink=mix(ink,1.,step(g,.15));ink*=step(.02,1.-tone+ln);
 return mix(vec3(.84,.80,.72),vec3(.010,.009,.012),sat01(ink));}
void main(){
 vec2 p=uv*rc.zw;vec2 dd=abs(p-.5*rc.zw)-.5*rc.zw+rad;float ds=length(max(dd,0.))+min(max(dd.x,dd.y),0.)-rad;
 if(rad>0.&&ds>0.)discard;
 if(useM>.5&&texture(M,tuv).r<.5)discard;
 vec3 n=normalize(nrm);float f=dot(n,vp+vec3(0.,0.,${D}.));if(two>2.5){if(f<0.)discard;}else if(two>1.5){if(f>0.)discard;f=-f;}else if(two>.5)f=abs(f);
 if(text>.5){if(f<0.)discard;o=texture(A,tuv);return;}
 vec3 k;
 if(f<0.){k=back;}
 else{k=texture(A,tuv,bias).rgb;if(mg>0.)k=mix(k,manga(tuv),mg);}
 k*=mix(1.,.30+.70*pow(abs(n.z),1.4),lit);
 if(foil>0.){float ph=tuv.x*2.6+tuv.y*1.7+n.x*3.2+n.y*2.;vec3 rb=.5+.5*cos(6.2832*(ph+vec3(0.,.33,.67)));
  float gl=.5+.5*sin((tuv.x*1.3-tuv.y)*38.+n.x*22.);k+=rb*rb*(.10+.20*gl)*foil*(.35+dot(k,vec3(.4)));}
 if(spec>0.){float s=uv.x+uv.y*.42-.7+n.x*1.5;k+=vec3(1.,.98,.92)*(exp(-s*s/.006)*.55+exp(-s*s/.06)*.12)*spec;}
 if(bord>0.&&f>0.)k=mix(k,edge*(.75+.25*abs(n.z)),smoothstep(-bord,-bord+2.,ds));
 if(refl>0.)k*=refl*pow(sat01(uv.y),2.2);
 o=vec4(k*dim,1.)*alpha;}`.replace("float lum(", "float sat01(float x){return clamp(x,0.,1.);}\nfloat lum(");

// Every 3 x 3 block of the picture is a particle. It leaves its place, joins a tornado around the rear wheel, and lands in the next shot.
const CELL = 3, NX = W / CELL, NY = H / CELL;
const DUST_V = `#version 300 es
precision highp float; uniform sampler2D A,B; uniform float T; uniform vec2 jit,cA,cB; flat out vec2 home; flat out vec2 k; flat out float rim;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float s3(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
void main(){int id=gl_VertexID;vec2 c=vec2(float(id%${NX}),float(id/${NX}));home=(c+.5)*${CELL}.;float a=h(c),b=h(c+71.3),g=h(c+13.7);
 float dA=length((home-cA)*vec2(1.,1.35)),dB=length((home-cB)*vec2(1.,1.35));
 float u=s3((T-.30*sat1(dA/1500.)-.05*a)/.42);
 float v=s3((T-.42-.22*sat1(dB/1500.)-.05*b)/.36);
 vec2 mid=vec2(mix(cA.x,cB.x,s3(T)),540.);
 float y=home.y/1080.;float fun=.30+1.25*pow(1.-y,1.5);
 float th=home.x/1920.*12.566+a*1.2+y*3.4-T*(15.+7.*b)/sqrt(fun+.25);
 float r=(170.+330.*fun)*(.55+.6*g)+70.*sin(y*19.+T*16.);
 vec3 w=vec3(mid.x+cos(th)*r+60.*sin(y*5.+T*9.),mix(1190.,-150.,fract(1.-y+.30*T*(1.+b))),sin(th)*r);
 vec3 p=mix(mix(vec3(home,0.),w,u),vec3(home,0.),v);
 float busy=u*(1.-v);k=vec2(smoothstep(.40,.62,T+(a-.5)*.2),busy);rim=step(.965,g)*busy;
 float ww=(${D}.+p.z)/${D}.;vec2 s=p.xy-jit-vec2(960.,540.);
 gl_Position=vec4(s.x/960.,s.y/540.,ww-${(2 * NEAR) / D},ww);gl_PointSize=${SC}.*(${CELL}.*(1.+.7*busy)+rim*3.)/ww+.02;}`.replace("void main(){int", "float sat1(float x){return clamp(x,0.,1.);}\nvoid main(){int");
const DUST_F = `#version 300 es
precision highp float; uniform sampler2D A,B; flat in vec2 home; flat in vec2 k; flat in float rim; out vec4 o;
void main(){vec2 u=(home+(gl_PointCoord-.5)*${CELL}.*(1.-k.y))/vec2(1920.,1080.);vec3 c=mix(texture(A,u).rgb,texture(B,u).rgb,k.x);
 c*=1.+.5*k.y;c=mix(c,vec3(.45,1.5,.55),rim*.8);o=vec4(c,1.);}`;

const FLAT = {
  // soft dark copy of a shot, as a stage
  stage: `uniform float lo,fl; void main(){vec2 p=P();vec3 k=vec3(0.);for(int i=0;i<24;i++){float a=float(i)*2.39996,q=sqrt((float(i)+.5)/24.)*330.;k+=textureLod(A,(p+vec2(cos(a),sin(a))*q)/R,5.+${LOD}).rgb/24.;}float r=length((p-R*.5)/vec2(1250.,800.));
   k=k*.30*(1.-.8*smoothstep(.1,1.,r))+vec3(.004,.004,.006);if(fl>0.){float y=(p.y-fl)/300.;k+=vec3(.016,.017,.022)*exp(-y*y)*(1.-.6*r);}o=vec4(k*lo,1);}`,
  // two katakana (zo, ro: the name on the car) written in nine brush movements; the next shot plays inside the paint
  brush: `uniform float T,fl,dk;
  const vec4 S[10]=vec4[10](vec4(190,310,320,500),vec4(700,270,610,620),vec4(610,620,270,960),vec4(745,110,815,240),vec4(870,70,940,200),vec4(1130,260,1150,905),vec4(1105,265,1440,250),vec4(1440,250,1765,262),vec4(1765,262,1735,900),vec4(1120,845,1770,835));
  const vec2 K[10]=vec2[10](vec2(0.,.09),vec2(.11,.17),vec2(.17,.25),vec2(.28,.32),vec2(.34,.38),vec2(.42,.52),vec2(.55,.60),vec2(.60,.65),vec2(.65,.75),vec2(.78,.88));
  void main(){vec2 p=P();float best=-1e4;
   for(int i=0;i<10;i++){float g=sat((T-K[i].x)/(K[i].y-K[i].x));if(g<=0.)continue;vec2 a=S[i].xy,d=S[i].zw-a;float L=length(d);d/=L;vec2 n=vec2(-d.y,d.x);
    vec2 r=p-a;float al=dot(r,d),sd=dot(r,n)+14.*sin(al/L*3.14)*(mod(float(i),2.)*2.-1.);float hd=L*g+20.;
    float br=ns(vec2(sd*.22+float(i)*31.,al*.006))*.65+ns(vec2(sd*.6+float(i)*17.,al*.012))*.35;
    float sm=(i==3||i==4)?40.:72.;float w=sm*(1.06-.30*sat(al/L)*step(.5,mod(float(i),2.)))*(.86+.22*ns(vec2(al*.02,float(i)*9.)));w+=fl*(1.+.35*br)*1.;
    float e=min(w-abs(sd)+(br-.5)*20.,min(al+w*.55+(br-.5)*50.,hd-al+(br-.62)*95.*(1.-.5*g)+fl));
    float dry=smoothstep(.42,1.,al/L)*(1.-sat(fl/60.));e-=dry*step(.66,br)*(br-.60)*420.*step(1.,float(i));
    best=max(best,e);}
   for(int i=0;i<26;i++){float fi=float(i);float t0=h1(fi)*.85;if(T<t0)continue;vec2 c=vec2(150.+h1(fi+5.)*1650.,90.+h1(fi+9.)*880.);best=max(best,(3.+5.*pow(h1(fi+2.),2.))*sat((T-t0)*30.)-length(p-c));}
   vec3 a0=tA(p);float g0=dot(a0,vec3(.3,.59,.11));a0=mix(a0,vec3(g0)*.5,dk*.6)*(1.-.74*dk);
   float in_=smoothstep(-1.5,2.5,best);vec3 k=tB(p);
   k=mix(k*(1.+.25*dk),vec3(.93,.95,.90),smoothstep(8.5,5.,best)*(1.-sat(fl/260.)));
   a0*=1.-.55*exp(-max(-best,0.)/26.)*dk;
   o=vec4(mix(a0,k,in_),1);}`,
};

export async function scenes(gl, { prog, set, full, upload, minify, bmp, mk2d, font, texture, image, wood }) {
  const G = prog(GRID_F, GRID_V), DUST = prog(DUST_F, DUST_V), P = Object.fromEntries(Object.entries(FLAT).map(([k, v]) => [k, prog(HEAD + v)]));
  const none = gl.createVertexArray(), gva = gl.createVertexArray(), NG = 40, pts = [];
  for (let y = 0; y < NG; y++) for (let x = 0; x < NG; x++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) pts.push((x + a) / NG, (y + b) / NG);
  gl.bindVertexArray(gva); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const grid = (A, V, rc, o = {}) => {
    set(G, { A, V, rc, bp: [0, 0, 0, 0], uvr: [0, 0, 1, 1], kind: 0, zoff: 0, jit: [0, 0], q0: [0, 0], q1: [0, 0], q2: [0, 0], q3: [0, 0], M: A, back: [0.6, 0.57, 0.5], edge: [1, 1, 1], rad: 0, useM: 0, mg: 0, dim: 1, lit: 0, foil: 0, bord: 0, alpha: 1, bias: 0, refl: 0, spec: 0, text: 0, two: 0, ...o });
    gl.bindVertexArray(gva); gl.drawArrays(gl.TRIANGLES, 0, pts.length / 2);
  };
  const depth = (on) => { if (on) { gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT); } else gl.disable(gl.DEPTH_TEST); };
  const keep = async (name, n) => image(`/f/${name}/${String(n).padStart(4, "0")}.jpg`);

  // ---------- the WANTED sheet, laid out like the one on the car. Photo window in sheet units: x 95-935, y 350-1023 of 1000 x 1650
  const WIN = [95, 350, 840, 673], SHEET = [1000, 1650];
  function sheet(s, photo) {
    const c = mk2d(SHEET[0] * s, SHEET[1] * s), ink = "#3a2a2c";
    c.scale(s, s); c.fillStyle = "#efeee6"; c.fillRect(0, 0, ...SHEET);
    for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "90,70,40" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.3) * 1000, rnd(i + 0.7) * 1650, 10 + rnd(i + 0.1) * 240, 2 + rnd(i + 0.9) * 60); }
    const line = (t, y, px, w, f = "900", x = 500, col = ink) => { c.font = `${f} ${px}px "Times New Roman"`; const m = c.measureText(t).width; c.save(); c.fillStyle = col; c.translate(x, y); c.scale(w / m, 1); c.textAlign = "center"; c.fillText(t, 0, 0); c.restore(); };
    line("WANTED", 305, 300, 900); c.fillStyle = "#0e1b45"; c.fillRect(...WIN);
    if (photo) c.drawImage(photo, 480 * SC, 190 * SC, 1180 * SC, 945 * SC, ...WIN);
    else for (const g of [-1, 1]) { // the two eyes
      c.save(); c.translate(WIN[0] + 420 + g * 122, WIN[1] + 262); c.rotate(g * -0.16); c.shadowColor = "#cfe0ff"; c.shadowBlur = 26 * s; c.fillStyle = "#fff";
      c.beginPath(); c.moveTo(-g * 60, 12); c.quadraticCurveTo(0, -34, g * 56, -16); c.quadraticCurveTo(g * 46, 26, -g * 60, 12); c.fill(); c.restore();
    }
    line("DEAD OR ALIVE", 1128, 96, 800, "700");
    const g = c.createLinearGradient(130, 0, 900, 0); g.addColorStop(0, "#efeee6"); g.addColorStop(0.35, "#33304a"); g.addColorStop(0.65, "#33304a"); g.addColorStop(1, "#efeee6"); c.fillStyle = g; c.fillRect(110, 1165, 780, 190);
    line("???", 1318, 190, 260, "900", 500, "#efeee6"); line("66,000,000-", 1448, 92, 660, "400", 540); line("MARINE", 1590, 120, 290, "900", 780);
    c.fillStyle = ink; for (let i = 0; i < 4; i++) c.fillRect(150, 1508 + i * 24, 400 - (i % 2) * 40, 9);
    const t = gl.createTexture(); upload(t, c, true); minify(); return t;
  }
  const photos = []; for (const i of [1, 3, 5, 6, 8, 11]) photos.push(await bmp(`/f/setups/${String(i).padStart(4, "0")}.jpg`));
  const small = photos.map((p) => sheet(0.4 * SC, p)), hero = sheet(1.6 * SC, null); photos.forEach((p) => p.close());

  // where a sheet point lands when the photo window sits on the tracked quad q
  function onWindow(q) {
    const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, a = x1 - x2, b = x3 - x2, c = y1 - y2, d = y3 - y2, det = a * d - b * c;
    const g = (sx * d - b * sy) / det, h = (a * sy - sx * c) / det;
    return (X, Y) => { const u = (X - WIN[0]) / WIN[2], v = (Y - WIN[1]) / WIN[3], w = g * u + h * v + 1; return [((x1 - x0 + g * x1) * u + (x3 - x0 + h * x3) * v + x0) / w, ((y1 - y0 + g * y1) * u + (y3 - y0 + h * y3) * v + y0) / w]; };
  }
  const corners = (f) => [f(0, 0), f(SHEET[0], 0), f(SHEET[0], SHEET[1]), f(0, SHEET[1])];
  const FULL = 2.46, fullQ = corners((X, Y) => [960 + (X - 515) * FULL, 540 + (Y - 686) * FULL]);
  const FLY = Array.from({ length: 130 }, (_, i) => ({ t0: 6.55 + 1.25 * Math.pow(rnd(i), 0.8), a: rnd(i + 0.31) * 6.283, r: 620 + 1500 * rnd(i + 0.57), z: 2300 + 1400 * rnd(i + 0.77), s: 0.17 + 0.17 * rnd(i + 0.13), w: [rnd(i + 0.2) * 7 - 3.5, rnd(i + 0.4) * 9 - 4.5, rnd(i + 0.6) * 4 - 2], k: i % small.length }));
  function storm(S, t, jit, quad) {
    full(S.plain, { A: t < 8 ? S.A : S.B, jit });
    depth(true);
    for (const f of FLY) {
      const u = (t - f.t0) / 1.6;
      if (u <= 0 || u > 1.3) continue;
      const a = f.a + 2.4 * u, R = f.r * Math.pow(u, 0.8), z = 900 - f.z * Math.pow(u, 1.55), pos = [-150 + Math.cos(a) * R, -20 + Math.sin(a) * R * 0.72 + 700 * u * u, z];
      if (z < -1560) continue;
      grid(small[f.k], chain(move(...pos), rx(f.w[0] * u + f.a), ry(f.w[1] * u), rz(f.w[2] * u + f.a), scale(f.s * ss(u * 9))), [-500, -825, 1000, 1650], { kind: 1, bp: [0.0021, 0.0032, 9 * u + f.a * 3, 95], lit: 0.7, two: 1, jit });
    }
    if (t < 8.05) {
      const u = inv(6.95, 7.95, t), e = u * u * (0.35 + 0.65 * u), q = 1 - ss(u);
      if (u > 0) {
        const s = Math.exp(mix(Math.log(0.03), Math.log(FULL), e));
        depth(true); grid(hero, chain(move(-150 * q, -20 * q, 0), rz(-0.5 * q), ry(6.283 * (1 - ss(u))), rx(0.5 * Math.sin(Math.PI * u)), scale(s), move(-515, -686, 0)), [0, 0, 1000, 1650], { kind: 1, bp: [0.002, 0.003, 5 * u, 60 * q], lit: 0.7 * ss(q * 4), jit });
      }
    } else {
      const u = inv(8.1, 9.75, t), e = mix(io(u), oq(u), 0.45), to = corners(onWindow(quad)), al = 1 - ss((t - 9.62) / 0.3);
      const arc = Math.sin(Math.PI * e), q = fullQ.map((p, i) => [mix(p[0], to[i][0], e) + 170 * arc, mix(p[1], to[i][1], e) - 120 * arc]);
      if (al > 0) {
        gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        depth(true); grid(hero, scale(1), [0, 0, 1000, 1650], { kind: 3, q0: q[0], q1: q[1], q2: q[2], q3: q[3], alpha: al, jit }); gl.disable(gl.BLEND);
      }
    }
    depth(false);
  }

  // ---------- manga page. Page units: x 0 (spine) to 2700, y 0 to 3800
  const LIVE = [2520, 1417.5], L1 = [90, 1140], L2 = [90, 2292];
  const art = {}; for (const [k, n, f] of [["burn", "burnout-side-night", 190], ["banner", "banner-day", 120], ["want", "wanted-poster", 60], ["swords", "interior-swords", 140], ["cock", "cockpit", 60], ["orbit", "burnout-orbit-night", 70], ["engine", "engine-bay", 60], ["door", "door-open", 60]]) art[k] = await keep(n, f);
  const P0 = [["engine", 90, 90, 2520, 1500, 0.5, 0.5, 1.1], ["door", 90, 1650, 1220, 2060, 0.55, 0.5, 1.2], ["cock", 1370, 1650, 1240, 2060, 0.5, 0.5, 1.1]];
  const P1 = [["burn", 90, 90, 1500, 990, 0.32, 0.55, 1.25], ["want", 1650, 90, 960, 990, 0.52, 0.52, 1.5], ["swords", 90, 2617, 1000, 1093, 0.62, 0.6, 1.3], ["orbit", 1150, 2617, 1460, 1093, 0.5, 0.5, 1.1]];
  const P2 = [["banner", 90, 90, 2520, 1000, 0.42, 0.5, 1.15], ["cock", 90, 1150, 1500, 1082, 0.5, 0.5, 1.15], ["engine", 1650, 1150, 960, 1082, 0.42, 0.5, 1.3]];
  function pageArt(sfx) {
    const s = 0.5 * SC, c = mk2d(2700 * s, 3800 * s); c.scale(s, s); c.fillStyle = "#ece5d4"; c.fillRect(0, 0, 2700, 3800);
    const g = c.createLinearGradient(0, 0, 420, 0); g.addColorStop(0, "rgba(60,45,25,.55)"); g.addColorStop(1, "rgba(60,45,25,0)"); c.fillStyle = g; c.fillRect(0, 0, 420, 3800);
    const t = gl.createTexture(); upload(t, c, true); minify();
    const l = mk2d(2700 * s, 3800 * s); l.scale(s, s); l.textAlign = "center"; l.lineJoin = "round";
    for (const [txt, x, y, px, r] of sfx) { l.save(); l.translate(x, y); l.rotate(r); l.font = `900 ${px}px "Yu Gothic","Meiryo","MS Gothic"`; l.lineWidth = px * 0.16; l.strokeStyle = "#fff"; l.strokeText(txt, 0, 0); l.fillStyle = "#0b0a0c"; l.fillText(txt, 0, 0); l.restore(); }
    const m = gl.createTexture(); upload(m, l, false); minify(); return { t, m };
  }
  const page0 = pageArt([]), page1 = pageArt([["ゴゴゴゴ", 900, 330, 300, -0.12], ["ドン", 2240, 3500, 420, 0.1]]), page2 = pageArt([["ザンッ", 2000, 930, 340, -0.1]]);
  const crop = (w, h, cx, cy, z) => { const a = w / h / (W / H), cw = (a > 1 ? 1 : a) / z, ch = (a > 1 ? 1 / a : 1) / z; return [sat(cx - cw / 2) - Math.max(0, cx + cw / 2 - 1), sat(cy - ch / 2) - Math.max(0, cy + ch / 2 - 1), cw, ch]; };
  function drawPage(pg, panels, V, o, live) {
    grid(pg.t, V, [0, 0, 2700, 3800], { ...o, two: 1 });
    if (o.kind) for (const [k, x, y, w, h, cx, cy, z] of P0) { const q = crop(w, h, cx, cy, z); grid(art[k === "door" ? "orbit" : k], V, [2700 - x - w, y, w, h], { ...o, rad: 0.01, bord: 11, edge: [0.006, 0.005, 0.007], mg: 1, two: 2, uvr: [q[0] + q[2], q[1], -q[2], q[3]] }); }
    const ink = { ...o, two: 3, rad: 0.01, bord: 11, edge: [0.006, 0.005, 0.007] };
    for (const [k, x, y, w, h, cx, cy, z] of panels) grid(art[k], V, [x, y, w, h], { ...ink, mg: 1, uvr: crop(w, h, cx, cy, z) });
    if (live) grid(live.tex, V, [...live.at, ...LIVE], { ...ink, mg: live.mg, bord: 11 * live.frame });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (o.side !== 0) grid(pg.m, V, [0, 0, 2700, 3800], { ...o, text: 1 });
    gl.disable(gl.BLEND);
  }
  function manga(S, u, jit) {
    const a = io(u / 0.42), b = io((u - 0.5) / 0.5), far = a * (1 - b), turn = ss((u - 0.26) / 0.46), near = Math.log(LIVE[0] / W);
    const dist = D * (Math.exp(mix(near, Math.log(3.35), far)) - 1), y1 = L1[1] + LIVE[1] / 2, y2 = L2[1] + LIVE[1] / 2, cx = 1350 - 260 * far, cy = mix(mix(y1, 1900, a), y2, b);
    const V = chain(move(0, 0, dist), rx(-0.42 * far), rz(-0.14 * far + 0.05 * far * Math.sin(u * 6)), move(-cx, -cy, 0));
    depth(false);
    grid(wood, V, [-9000, -8000, 20000, 20000], { uvr: [0, 0, 12, 12], dim: 0.6, jit });
    drawPage(page0, P0, mul(V, move(-2700, 0, 0)), { jit, side: 0, dim: 0.85 });
    if (turn > 0) drawPage(page2, P2, V, { jit, dim: mix(0.4, 1, ss(turn * 1.3)) }, { tex: S.B, at: L2, mg: 1 - ss((u - 0.74) / 0.2), frame: 1 - ss((u - 0.94) / 0.06) });
    if (turn < 1) drawPage(page1, P1, V, { jit, kind: 2, bp: [Math.PI * Math.pow(turn, 1.5), (Math.PI * (Math.pow(turn, 0.72) - Math.pow(turn, 1.5))) / 2700 , 0.5 * Math.sin(Math.PI * turn), 0], lit: 0.55 * ss(turn * 6) }, { tex: S.A, at: L1, mg: ss((u - 0.06) / 0.2), frame: ss(u / 0.06) });
  }

  // ---------- particle tornado
  function tornado(S, u, jit) {
    full(P.stage, { A: u < 0.5 ? S.A : S.B, jit, lo: 1, fl: 0 });
    depth(true); set(DUST, { A: S.A, B: S.B, T: u, jit, cA: S.cA, cB: S.cB }); gl.bindVertexArray(none); gl.drawArrays(gl.POINTS, 0, NX * NY); depth(false);
  }

  // ---------- holographic card: the car stands out of the card, the engine is on its back
  function card(S, u, jit) {
    const k = ss(u / 0.2) * (1 - ss((u - 0.8) / 0.2)), sp = mix(ss((u - 0.1) / 0.8), sat((u - 0.1) / 0.8), 0.15), th = 3 * Math.PI * sp, wob = Math.sin(Math.PI * u);
    full(P.stage, { A: sp < 0.5 ? S.A : S.B, jit, lo: 1.15, fl: 0 });
    const V = chain(move(0, -10 * k, 430 * k), rx(0.20 * wob * Math.cos(th * 0.7)), rz(-0.07 * wob), ry(th)), ix = 270 * k, iy = 110 * k, rc = [-960 + ix, -540 + iy, W - 2 * ix, H - 2 * iy], uvr = [ix / W, iy / H, rc[2] / W, rc[3] / H];
    const look = { jit, uvr, rad: 0.01 + 46 * k, bord: 15 * k, edge: [0.95, 0.72, 0.12], foil: 1.1 * k * ss(u * 5) * (1 - 0.6 * ss((u - 0.6) / 0.2)), spec: 0.9 * k * ss((u - 0.1) * 8) * (1 - ss((u - 0.72) / 0.12)), lit: 0.55 * k }, front = Math.cos(th) > 0;
    depth(true);
    if (front) { grid(S.A, V, rc, look); grid(S.A, V, [-960, -540, W, H], { jit, useM: 1, M: S.M, zoff: -120 * k, lit: 0.3 * k }); }
    else grid(S.B, mul(V, ry(Math.PI)), rc, look);
    depth(false);
  }

  const brush = (S, u, jit) => full(P.brush, { ...S, jit, T: u / 0.66, dk: ss(u / 0.08), fl: 900 * Math.pow(inv(0.66, 1, u), 2.4) });

  // ---------- turntable: the 11 setups and the next shot on a ring, over a glossy floor
  const STEP = Math.PI / 6, RING = 4500;
  function ring(pics, t, jit) {
    const pull = io((t - 100.05) / 1.6) * (1 - io((t - 105) / 1.75)), s = inv(100.7, 105, t), spin = 5 * (0.3 * s + 0.7 * ss(s)), FLOOR = 600;
    full(P.stage, { A: pics[0], jit, lo: 0.8 * pull, fl: 640 });
    const V = chain(move(0, 60 * pull, 4300 * pull), rx(0.30 * pull), move(0, 0, RING)), sel = Math.round(spin);
    for (const mirror of [true, false]) {
      depth(true);
      pics.forEach((A, i) => {
        const a = (i - spin) * STEP, on = Math.max(0, 1 - Math.abs(i - spin) * 1.6), face = Math.cos(a), g = { jit, rad: 0.01 + 40 * pull, bord: (9 + 9 * on) * pull, edge: on > 0.35 ? [0.95, 0.72, 0.12] : [0.35, 0.36, 0.4], two: 1, uvr: face < 0 ? [1, 0, -1, 1] : [0, 0, 1, 1], dim: mix(1, face < 0 ? 0.42 : 0.5 + 0.5 * Math.pow(face, 2), pull) };
        if (mirror && pull < 0.02) return;
        const lift = -46 * on * pull, M = chain(V, ry(-a), move(0, mirror ? 2 * FLOOR - lift : lift, -RING), scale(1, mirror ? -1 : 1, 1));
        grid(A, M, [-960, -540, W, H], mirror ? { ...g, refl: 0.30 * pull, flip: 1 } : g);
      });
    }
    depth(false); return sel;
  }
  return { storm, manga, tornado, card, brush, ring };
}
