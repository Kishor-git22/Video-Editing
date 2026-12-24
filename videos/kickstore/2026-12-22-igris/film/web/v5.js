// IGRIS menu 4 for Kishor (not a film). Kept from menu 2: 02 webtoon scroll (opening), 03 smoke swallow (0:08), 07 speed lines
// (0:16), 12 shadow particles (0:32), 15 panels drop in (0:38), 31 webtoon page (end). Kept from menu 3: 01 webtoon scroll cut
// (0:13), 07 counter scroll (0:41), 10 manga page slide (0:44). This menu offers new options (none from menus 1-3) for the five
// joins still open, plus effects and edits, in the v7 WEBTOON style. Silent (item 17 shows its sound edit on screen).
// Render: node render.js film 5 <out.mp4>
const P = 0.42858;
// [id, title, join text, len, t0, t1, A, B]
const SPEC = [
  ["01", "RAIN FREEZE", "0:20 orbit → spoilers", 8, 2.0, 6.0, ["c01", 4.37], ["c14", 0]],
  ["02", "PAGE FLURRY", "0:20 orbit → spoilers", 8, 2.0, 6.0, ["c01", 4.37], ["c14", 0]],
  ["03", "LED FLOOD", "0:35 door logo → LEDs", 8, 1.8, 4.3, ["c07", 1.85], ["c09", 0.2]],
  ["04", "DIAGONAL SCROLL", "0:35 door logo → LEDs", 8, 1.8, 4.3, ["c07", 1.85], ["c09", 0.2]],
  ["05", "PUDDLE DIVE", "0:47 engine → trunk", 8, 2.0, 6.0, ["c05", 4.4], ["c06", 0.15]],
  ["06", "ENGINE HEAT", "0:47 engine → trunk", 8, 2.0, 6.0, ["c05", 4.4], ["c06", 0.15]],
  ["07", "GLASS REFLECTION", "0:51 trunk → cabin", 8, 2.0, 6.0, ["c06", 4.3], ["c08", 0.3]],
  ["08", "RAIN-STREAK WIPE", "0:51 trunk → cabin", 8, 1.5, 6.5, ["c06", 4.3], ["c08", 0.3]],
  ["09", "RUBBER SPRAY", "0:55 cabin → burnout", 8, 2.0, 6.0, ["c08", 5.1], ["c13", 6.88]],
  ["10", "OUT OF THE PANEL", "0:55 cabin → burnout", 8, 1.5, 6.5, ["c08", 5.1], ["c13", 6.88]],
  ["11", "WHEEL + INTERIOR COLOUR", "effect · 0:31", 8, 0, 8, null, "w11"],
  ["12", "NIGHT RAIN", "effect · night shots", 8, 0, 8, null, ["c10", 0.3]],
  ["13", "CHROME LETTERING", "effect · text style", 8, 0, 8, null, ["c02", 0.5]],
  ["14", "VIOLET MANHWA TITLE", "effect · text style", 8, 0, 8, null, ["c16", 0.1]],
  ["15", "HEADLIGHT DOUBLE HIT", "edit · drop 2 headlights", 8, 0, 8, null, "dh"],
  ["16", "STUTTER REPLAY", "edit · burnout before the freeze", 8, 0, 8, null, null],
  ["17", "SILENT BEAT", "edit · cabin (sound, shown on screen)", 8, 0, 8, null, ["c08", 0.3]],
];
let at = 0;
export const ITEMS = SPEC.map(([id, title, join, len, t0, t1, A, B]) => { const s = at; at += len; return { id, title, join, len, t0, t1, A, B, s }; });
export const END = at;
export const MARK = [0, END];
export const MUSIC = { parts: [[0, END]], drops: [] };
export const USE = {};
export const SHOTS = {};
for (const it of ITEMS) {
  const { s, t0, t1, len, A, B } = it;
  const fwdEnd = (c, end) => [c, [[s, end - t1 * P], [s + t1, end]]];
  const fwdStart = (c, st) => [c, [[s + t0, st], [s + len, st + (len - t0) * P]]];
  if (Array.isArray(A)) SHOTS[`a${it.id}`] = fwdEnd(A[0], A[1]);
  if (Array.isArray(B)) SHOTS[`b${it.id}`] = fwdStart(B[0], B[1]);
  if (B === "w11") { SHOTS[`bL${it.id}`] = ["c18", [[s, 0.6], [s + len, 0.6 + len * P]]]; SHOTS[`bR${it.id}`] = ["c15", [[s, 1.5], [s + len, 1.5 + len * P]]]; }
  // the day clip plays reversed (as in v7) but starts one beat earlier in its source, so its lamps fire one beat after the night lamps
  if (B === "dh") { const r0 = 2.95 + P * 0.75; SHOTS[`bL${it.id}`] = ["c10", [[s, 1.0], [s + len, 1.0 + len * P]]]; SHOTS[`bR${it.id}`] = ["c11", [[s, r0], [s + len, r0 - len * P * 0.75]]]; }
}
// stutter replay: the burnout snaps back 6 frames on beats 3, 3.5 and 4, then freezes on beat 6 (item beats -> source second)
const stutter = (l) => { const ll = Math.min(l, 6); let src = 5.6 + ll * P; for (const k of [3, 3.5, 4]) if (ll >= k) src -= 0.1; return src; };
const CX = { c10: [[0.5, 1160], [2.5, 1075], [3.8, 1070]], c11: [[0.2, 1185], [3.4, 990], [3.8, 985]] };
const track = (keys, x) => { if (x <= keys[0][0]) return keys[0].slice(1); for (let i = 0; i < keys.length - 1; i++) if (x <= keys[i + 1][0]) { const [a, ...p] = keys[i], [z, ...q] = keys[i + 1], t = (x - a) / (z - a); return p.map((v, j) => v + (q[j] - v) * t); } return keys[keys.length - 1].slice(1); };
const YELLOW = "#f5c518", INKC = "#0b0a0c", NAVY = "#081030";
// measured on the frames: c18 front wheel x 720 y 735; c15 cabin (through the windscreen) x 700 y 400; c09 sill LED line y 700, x 530-1320
const W11 = { oA: [280, 0], oB: [-750, 0], wheel: [440, 735], cabin: [1450, 400] };

export async function build(K) {
  const { sat, mix, inv, io, oe, ss, rnd, chain, move, scale, rx, ry, rz, grid, full, into, MASK, SCR, shot, srcSec, mk2d } = K;
  const AF = new FontFace("AnimeH", "local('Kozuka Gothic Pro H'), local('KozGoPro-Heavy')", { weight: "900" });
  await AF.load(); document.fonts.add(AF);
  const INK = [0.006, 0.005, 0.007], PAPER = [0.62, 0.58, 0.5], FULL = [-960, -540, 1920, 1080];
  const prog = (s) => K.prog(s);
  const MIR = prog(`void main(){vec2 p=P();o=vec4(tA(vec2(R.x-p.x,p.y)),1);}`);
  const SPLIT = prog(`uniform vec2 oA,oB; uniform float cut,g;
   void main(){vec2 p=P();float d=p.x-cut;vec3 k=d<0.?tA(p+oA):tB(p+oB);float e=abs(d);
    k=mix(vec3(.010,.009,.012),k,smoothstep(g,g+1.5,e));k=mix(vec3(.86,.84,.80),k,smoothstep(g-5.,g-3.5,e));o=vec4(k,1);}`);
  // 01 raindrops stop in mid-air; each holds the next shot (refracted, inverted while small), they grow until they cover the frame, then fall
  const RAINFREEZE = prog(`uniform float u,t;
   void main(){vec2 p=P();float g=io(sat(u/.15))*(1.-.4*sat((u-.6)/.4));float fall=sat((u-.55)/.45);fall*=fall;
    float sw=smoothstep(-.08,.08,fbm(p/230.)*.7+io(sat((u-.3)/.3))*1.5-.85);vec3 k=mix(tA(p),tB(p),sw)*(1.-.22*sat(u/.25)*(1.-sw));float best=9.;vec3 dk=k;
    for(int i=-1;i<=1;i++){float col=floor(p.x/110.)+float(i);float F=fall*(1300.+900.*h1(col*3.1+.7));vec2 q=vec2(p.x,p.y-F);
     for(int j=-1;j<=1;j++){vec2 cell=vec2(col,floor(q.y/110.)+float(j));float hh=h2(cell);
      vec2 c=(cell+.2+.6*vec2(h2(cell+3.7),h2(cell+9.1)))*110.;float r=(8.+34.*hh*hh)*g;
      float d=length(q-c)/max(r,1.);
      if(d<1.&&d<best){best=d;vec2 off=(q-c)/max(r,1.);vec2 sp=c+vec2(0.,F)-off*r*1.5;
       vec3 b=tB(sp)*(1.-.25*pow(d,4.));b+=vec3(.55,.7,1.)*smoothstep(.8,1.,d)*.35;b+=vec3(1.)*exp(-length(off-vec2(-.35,-.38))*14.)*.9;dk=b;}}}
    if(best<1.)k=dk;o=vec4(k,1);}`);
  // 03 the sill LED's light pours out along the floor from the right, then drains back into the LED line of the next shot
  const LEDFLOOD = prog(`uniform float u,t;
   float segd(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=sat(dot(pa,ba)/dot(ba,ba));return length(pa-ba*h);}
   void main(){vec2 p=P();float n=fbm(p/140.+vec2(t*.6,0.))*.6+fbm(p/38.-vec2(0.,t))*.25;vec3 led=vec3(.30,.55,1.);
    float iw=.5*abs(u-.5)*2.;float st=fbm(p/vec2(420.,46.)+vec2(t*1.8,0.));float caus=.08+1.6*pow(smoothstep(.35,.85,st),2.)+.5*exp(-abs(fract(p.y/90.+st)-.5)*30.)*st;vec3 k;
    if(u<.5){float r=length((p-vec2(1960.,560.))*vec2(1.,1.6));float front=io(sat(u/.5))*3300.;float e=front*(.8+n*.5)-r;
     vec3 a=tA(p);k=mix(a,a*iw+led*caus,smoothstep(0.,50.,e))+led*exp(-abs(e)/14.)*1.4*step(1.,front);}
    else{float d=segd(p,vec2(530.,700.),vec2(1320.,700.));float rad=(1.-io(sat((u-.5)/.5)))*2400.;float e=rad*(.8+n*.5)-d;
     vec3 b=tB(p);k=mix(b,b*iw+led*caus,smoothstep(0.,50.,e))+led*exp(-abs(e)/14.)*1.4*step(1.,rad)+led*exp(-d/7.)*.8*(1.-u)*2.;}
    o=vec4(k,1);}`);
  // 05 the water line of the wet floor rises up the frame; under water the shot changes; the water drains away down the frame
  const DIVE = prog(`uniform float u,t;
   void main(){vec2 p=P();float L=u<.5?mix(1160.,-120.,io(sat(u/.45))):mix(-120.,1160.,io(sat((u-.55)/.45)));
    float Ly=L+sin(p.x/70.+t*5.)*10.+sin(p.x/23.-t*8.)*4.+(fbm(vec2(p.x/120.,t))-.5)*30.;
    vec3 k;float murk=exp(-pow((u-.5)/.07,2.));vec3 water=vec3(.01,.05,.12);
    if(p.y>Ly){vec2 d=vec2(fbm(p/90.+vec2(0.,t*.8))-.5,fbm(p/90.+vec2(5.,t*.7))-.5)*36.;vec3 c=u<.5?tA(p+d):tB(p+d);
     float dep=sat((p.y-Ly)/600.);c=mix(c*vec3(.55,.8,1.),water,.25+.35*dep);c=mix(c,water*1.3,murk*.8);
     c+=vec3(.2,.45,.7)*pow(fbm(p/90.+vec2(t*.6,-t*.4)),4.)*.35*(1.-murk);
     vec2 q=p+vec2(0.,t*220.);vec2 cell=floor(q/90.);vec2 cc=(cell+.5+.7*(vec2(h2(cell),h2(cell+1.3))-.5))*90.;float rr=3.+9.*h2(cell+2.);float bd=length(q-cc);
     c+=vec3(.7,.85,1.)*smoothstep(rr,rr-1.5,bd)*smoothstep(rr-4.,rr-1.,bd)*.7*step(h2(cell+5.),.06+murk*.22);k=c;}
    else{k=u<.5?tA(p):tB(p);float ref=sat(1.-(Ly-p.y)/50.);k=mix(k,(u<.5?tA(vec2(p.x,2.*Ly-p.y)):tB(vec2(p.x,2.*Ly-p.y)))*vec3(.6,.75,.9),ref*.35);}
    k+=vec3(.7,.85,1.)*exp(-abs(p.y-Ly)/3.)*.9;o=vec4(k,1);}`);
  // 06 heat shimmer rises from the engine bay, warps the frame and carries the next shot up from the bottom
  const HEAT = prog(`uniform float u,t;
   void main(){vec2 p=P();float s=sin(3.14159*u);vec2 fl=p/vec2(70.,110.)+vec2(0.,t*2.2);
    vec2 d=vec2(fbm(fl)-.5,fbm(fl+vec2(7.3,2.1))-.5)*34.*s*(.4+.6*sat(p.y/1080.));
    float n=fbm(p/vec2(160.,260.)+vec2(0.,t*1.4));float th=mix(1.35,-.45,io(u));float v=(p.y/1080.)*.55+n*.7-th;
    vec3 k=mix(tA(p+d),tB(p+d*.8),smoothstep(-.16,.16,v));k+=vec3(.9,.45,.12)*exp(-abs(v)/.08)*.10*s;k*=1.+vec3(.08,.04,.0)*s;o=vec4(k,1);}`);
  // 07 a glossy band sweeps across like light on paint and glass; inside it the cabin shows as a warped reflection, then takes over
  const GLASS = prog(`uniform float u,t;
   void main(){vec2 p=P();float sx=p.x+p.y*.5;float c=mix(-700.,3200.,io(u)),w=mix(60.,1100.,io(u));
    float lead=c+w*.5,tail=c-w*.5;float behind=smoothstep(tail+40.,tail-40.,sx);float band=smoothstep(lead+30.,lead-30.,sx)*(1.-behind);
    float x=sat((sx-tail)/max(w,1.));vec2 par=vec2((1.-u)*240.+(x-.5)*160.*(1.-behind),0.);
    vec3 a=tA(p),b=tB(p+par*(1.-behind*io(u)));vec3 refl=1.-(1.-a*.7)*(1.-b*.9);
    vec3 k=mix(a,refl,band);k=mix(k,b,behind);k+=vec3(.9,.95,1.)*(exp(-abs(sx-lead)/6.)*.8+exp(-abs(sx-lead)/60.)*.12)*step(.001,band+behind)*(1.-sat((u-.85)*6.));
    o=vec4(k,1);}`);
  // 08 the glass mists over; rain runs down it in rivulets that wipe the mist away and leave the next shot; they widen until they meet
  const STREAK = prog(`uniform float u,t;
   void main(){vec2 p=P();float fog=io(sat(u/.3));vec3 a=tA(p);vec3 mist=mix(a,vec3(.42,.47,.55)*(.7+.3*fbm(p/30.))+a*.35,.6*fog);
    float tr=0.,hl=0.;
    for(int i=-3;i<=3;i++){float col=floor(p.x/26.)+float(i);float h=h1(col*1.7+.3);float st=.25+.5*h1(col*3.3+.1);float v=1.+1.2*h1(col*5.1+.2);
     float head=(u-st)*v*2600.-100.;float cx=(col+.5)*26.+sin(p.y/60.+col)*6.*h;float wid=(3.+5.*h)*(1.+8.*sat((u-.6)/.4));
     float dx=abs(p.x-cx);float inT=smoothstep(wid,wid-2.,dx)*step(p.y,head);float bd=length(vec2(p.x-cx,(p.y-head)*.8));
     inT=max(inT,smoothstep(wid*1.6,wid*1.6-2.,bd)*step(-200.,head));tr=max(tr,inT);hl=max(hl,exp(-abs(dx-wid*.8)/2.)*step(p.y,head)*step(.001,head+100.));}
    vec3 b=tB(p+vec2(sin(p.y/9.)*2.*(1.-u),0.));vec3 k=mix(mist,b,tr)+vec3(.8,.9,1.)*hl*.25*(1.-tr*.5)*(1.-sat((u-.8)*5.));
    k=mix(k,b,io(sat((u-.85)/.15)));o=vec4(k,1);}`);
  // 09 tyre-rubber flecks and sparks spray across from the right until the frame is rubber-black, then blow off onto the burnout
  const SPRAY = prog(`uniform float u,t;
   void main(){vec2 p=P();float dens=u<.5?io(sat(u/.5)):1.-io(sat((u-.5)/.5));vec3 base=u<.5?tA(p):tB(p);float cov=0.;vec3 add=vec3(0.);
    for(int L=0;L<3;L++){float fl=float(L);float sz=8.+fl*9.;float sp=2200.+fl*900.;vec2 q=p+vec2(t*sp,t*sp*.18*(fl-1.));
     vec2 cs=vec2(sz*4.,sz);vec2 cell=floor(q/cs);vec2 f=fract(q/cs)-.5-.5*(vec2(h2(cell+5.),h2(cell+7.))-.5);float h=h2(cell+fl*13.);
     float r=(.18+.2*h2(cell+3.))*(.8+.4*fbm(f*6.+cell));float blob=smoothstep(r,r-.08,length(f*vec2(1.,1.6)))*step(h,dens*1.05);
     if(h2(cell+21.)<.006){float sk=smoothstep(.06,0.,abs(f.y))*smoothstep(.5,.1,abs(f.x))*step(h,dens*1.05);add+=vec3(1.,.55,.2)*sk*1.6;}else cov=max(cov,blob);}
    float murk=smoothstep(.55,.85,dens+(fbm(p/200.+vec2(t*2.,0.))-.5)*.3);
    vec3 k=mix(base,vec3(.012,.010,.010),max(cov*.95,murk))+add*(1.-murk*.6);o=vec4(k,1);}`);
  // 10 the cabin tilts into a slanted comic panel on paper; the burnout lands in it and its smoke bursts out through the border
  const OOB = prog(`uniform float u,t,s,a,bo;
   float smk(vec3 x){float mx=max(x.r,max(x.g,x.b)),mn=min(x.r,min(x.g,x.b));return lum(x)*(1.-sat((mx-mn)*1.2));}
   void main(){vec2 p=P();vec2 q=rot(-a)*(p-vec2(960.,540.))/s+vec2(960.,540.);
    float de=min(min(q.x,q.y),min(R.x-q.x,R.y-q.y))*s;vec3 paper=vec3(.80,.77,.71)*(.92+.08*fbm(p/7.));
    vec3 k=de>0.?(u<.42?tA(q):tB(q)):paper;k=mix(k,vec3(.010,.009,.012),smoothstep(1.,-1.,abs(de+5.)-5.)*bo);
    if(u>.45){float gr=io(sat((u-.45)/.25));vec3 b=tB(q);float n=fbm(p/150.+vec2(-t*.6,0.));
     float m=smoothstep(.0,.15,smk(b)*2.2+n*.5-.4)*smoothstep(1000.,700.,q.x)*smoothstep(-460.*gr,-60.*gr,de)*step(de,0.)*gr;k=mix(k,b,m);}
    o=vec4(k,1);}`);
  // 12 rain on a night shot: falling streaks, drops on the lens and small splashes on the wet floor
  const RAIN = prog(`uniform float t;
   void main(){vec2 p=P();vec3 k=tA(p);
    vec2 cell=floor(p/150.);vec2 c=(cell+.2+.6*vec2(h2(cell+1.1),h2(cell+2.3)))*150.;float r=10.+30.*h2(cell+3.7);float d=length(p-c)/r;
    if(d<1.&&h2(cell+4.9)<.4){vec2 off=(p-c)/r;k=tA(c-off*r*1.3)*(1.-.3*pow(d,3.))+vec3(.6,.7,.9)*smoothstep(.75,1.,d)*.25;}
    for(int L=0;L<2;L++){float fl=float(L);vec2 q=rot(.18)*p;q.y-=t*(1800.+fl*900.);vec2 cs=vec2(18.+fl*10.,140.+fl*60.);vec2 ce=floor(q/cs);vec2 f=q/cs-ce;float h=h2(ce+fl*7.);
     k+=vec3(.55,.62,.75)*smoothstep(.07,0.,abs(f.x-.5-(h-.5)*.6))*smoothstep(0.,.3,f.y)*smoothstep(1.,.6,f.y)*step(h2(ce+7.3),.2)*(.25+.15*fl);}
    if(p.y>700.){vec2 sc=floor(p/vec2(90.,40.));float ph=fract(t*2.+h2(sc));vec2 cc=(sc+.5)*vec2(90.,40.);float rr=length((p-cc)*vec2(1.,2.8));
     k+=vec3(.6,.7,.85)*exp(-abs(rr-ph*16.)/1.5)*(1.-ph)*.5*step(h2(sc+9.),.25);}
    o=vec4(k,1);}`);
  const mirrored = (A, T = SCR) => into(T, () => full(MIR, { A }));
  const paper = (() => { const c = mk2d(512, 512); c.fillStyle = "#e9e4da"; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${rnd(i) > 0.5 ? "120,100,70" : "255,255,255"},.05)`; c.fillRect(rnd(i + 0.1) * 512, rnd(i + 0.2) * 512, 3 + rnd(i + 0.3) * 60, 2 + rnd(i + 0.4) * 10); } return K.texture(c.canvas, K.gl.REPEAT); })();
  const paperBg = (V, jit, dim = 0.8) => grid(paper, chain(V, move(0, 0, 2)), [-9000, -9000, 18000, 18000], { uvr: [0, 0, 36, 36], jit, dim });
  async function splitPair(b, L, R, kL, kR) { const A = await shot(kL, b), B = await shot(kR, b), sA = srcSec(kL, b), sB = srcSec(kR, b); return { A, B, oA: [track(CX[L], sA)[0] - 480, 0], oB: [track(CX[R], sB)[0] - 1440, 0] }; }
  const drawSplit = (s, jit) => full(SPLIT, { A: s.A, B: s.B, oA: s.oA, oB: s.oB, cut: 960, g: 10, jit });
  // 02: 28 pages of the next shot blow in from the right and land as a 7 x 4 tiling of the frame
  const PAGES = [];
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 7; cx++) {
    const i = cy * 7 + cx, w = 1920 / 7, h = 270, x0 = -960 + cx * w, y0 = -540 + cy * h;
    PAGES.push({ L: 0.35 + 0.45 * rnd(i * 1.3 + 0.2), c: [x0 + w / 2, y0 + h / 2], rc: [x0, y0, w, h], uvr: [cx / 7, cy / 4, 1 / 7, 1 / 4], o: [2300 + 800 * rnd(i + 0.5), -500 + 1000 * rnd(i + 0.7), -200 + 400 * rnd(i + 0.9)], r: (rnd(i + 0.11) - 0.5) * 5, x: (rnd(i + 0.13) - 0.5) * 4, y: (rnd(i + 0.17) - 0.5) * 3, ph: rnd(i + 0.19) * 6 });
  }
  PAGES.sort((a, b) => a.L - b.L);
  function flurry(A, B, u, t, jit) {
    full("plain", { A, jit });
    for (const pg of PAGES) {
      const f = oe(inv(pg.L - 0.32, pg.L, u)); if (f <= 0) continue;
      const k = 1 - f, [px, py] = pg.c, ox = pg.o[0] * k + Math.sin(k * 6 + pg.ph) * 90 * k, oy = pg.o[1] * k + Math.cos(k * 5 + pg.ph) * 70 * k;
      const V = chain(move(px + ox, py + oy, pg.o[2] * k), rz(pg.r * k), rx(pg.x * k), ry(pg.y * k), move(-px, -py, 0));
      grid(B, V, pg.rc, { uvr: pg.uvr, kind: 1, bp: [0.012, 0.004, t * 6 + pg.ph, 40 * k], back: PAPER, bord: 5 * (1 - inv(0.85, 1, u)), edge: INK, lit: 0.6 * k, jit });
    }
  }
  function diagScroll(A, B, u, jit) {
    const gut = 70, y = io(u) * (1080 + gut), sw = Math.sin(Math.PI * u), V = chain(scale(1 - 0.14 * sw), rz(-0.21 * sw), move(0, -y, 0));
    paperBg(V, jit); grid(A, V, FULL, { bord: 9, edge: INK, jit }); grid(B, chain(V, move(0, 1080 + gut, 0)), FULL, { bord: 9, edge: INK, jit });
  }

  const D_ = {
    "01": (x) => (t, jit) => full(RAINFREEZE, { A: x.A, B: x.B, u: x.u(t), t: t * P, jit }),
    "02": (x) => (t, jit) => flurry(x.A, x.B, x.u(t), t * P, jit),
    "03": (x) => (t, jit) => full(LEDFLOOD, { A: x.A, B: x.B, u: x.u(t), t: t * P, jit }),
    "04": (x) => (t, jit) => diagScroll(x.A, x.B, x.u(t), jit),
    "05": (x) => (t, jit) => { const M = mirrored(x.B); full(DIVE, { A: x.A, B: M, u: x.u(t), t: t * P, jit }); },
    "06": (x) => (t, jit) => { const M = mirrored(x.B); full(HEAT, { A: x.A, B: M, u: x.u(t), t: t * P, jit }); },
    "07": (x) => (t, jit) => { const M = mirrored(x.A); full(GLASS, { A: M, B: x.B, u: x.u(t), t: t * P, jit }); },
    "08": (x) => (t, jit) => { const M = mirrored(x.A); full(STREAK, { A: M, B: x.B, u: x.u(t), t: t * P, jit }); },
    "09": (x) => (t, jit) => full(SPRAY, { A: x.A, B: x.B, u: x.u(t), t: t * P, jit }),
    "10": (x) => (t, jit) => {
      const u = x.u(t), dn = io(inv(0, 0.3, u)), up = io(inv(0.75, 1, u)), s = 1 - 0.28 * dn + 0.28 * up, a = -0.07 * dn * (1 - up);
      full(OOB, { A: x.A, B: x.B, u, t: t * P, s, a, bo: sat((1 - s) / 0.1), jit });
    },
    "11": (x) => (t, jit) => drawSplit(x.S11, jit),
    "12": (x) => (t, jit) => full(RAIN, { A: x.B, t: t * P, jit }),
    "13": (x) => (t, jit) => full("plain", { A: x.B, jit }),
    "14": (x) => (t, jit) => full("plain", { A: x.B, jit }),
    "15": (x) => (t, jit) => drawSplit(x.SB, jit),
    "17": (x) => (t, jit) => full("plain", { A: x.B, jit }),
  };

  async function plan(b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s;
    const ctx = { ...x, u: (t) => inv(x.s + x.t0, x.s + x.t1, t) };
    if (x.id === "16") { const A = await K.tex(`/f/c13/${String(K.frameOf("c13", stutter(l))).padStart(4, "0")}.jpg`); return { n: 1, draw: (t, jit) => full("plain", { A, jit }) }; }
    if (Array.isArray(x.A)) ctx.A = await shot(`a${x.id}`, Math.min(b, x.s + x.t1));
    if (Array.isArray(x.B)) ctx.B = await shot(`b${x.id}`, Math.max(b, x.s + x.t0));
    if (x.B === "w11") ctx.S11 = { A: await shot(`bL${x.id}`, b), B: await shot(`bR${x.id}`, b), oA: W11.oA, oB: W11.oB };
    if (x.B === "dh") ctx.SB = await splitPair(b, "c10", "c11", `bL${x.id}`, `bR${x.id}`);
    const u = ctx.u(b), mirB = Array.isArray(x.B) && x.B[0] === "c06", mirA = Array.isArray(x.A) && x.A[0] === "c06", trans = Array.isArray(x.A);
    if (trans && u <= 0) return { n: 1, draw: (t, jit) => full(mirA ? MIR : "plain", { A: ctx.A, jit }) };
    if (trans && u >= 1) return { n: 1, draw: (t, jit) => full(mirB ? MIR : "plain", { A: ctx.B, jit }) };
    return { n: trans ? 4 : 1, draw: D_[x.id](ctx) };
  }

  // ---------- overlay: item label in the v7 comic style, plus the two text styles and the on-screen notes for 11, 15 and 17
  const afont = (c, px, sp = 0) => { c.font = `900 ${px}px AnimeH`; c.letterSpacing = `${sp}px`; c.textBaseline = "alphabetic"; };
  const tw = (c, text, px, sp = 0) => { afont(c, px, sp); return c.measureText(text).width; };
  function ink(c, text, x, y, px, { fill = "#fff", out = INKC, ow = px * 0.16, sp = 0, align = "left", shear = -0.16 } = {}) { c.save(); c.translate(x, y); c.transform(1, 0, shear, 1, 0, 0); afont(c, px, sp); c.textAlign = align; c.lineJoin = "round"; if (ow) { c.lineWidth = ow; c.strokeStyle = out; c.strokeText(text, 0, 0); } c.fillStyle = fill; c.fillText(text, 0, 0); c.restore(); }
  function slab(c, x, y, w, h, fill, { sk = 14, line = 5, shadow = 9, stroke = INKC } = {}) { const path = () => { c.beginPath(); c.moveTo(x + sk, y); c.lineTo(x + w + sk, y); c.lineTo(x + w - sk, y + h); c.lineTo(x - sk, y + h); c.closePath(); }; if (shadow) { c.save(); c.translate(shadow, shadow); path(); c.fillStyle = INKC; c.fill(); c.restore(); } path(); c.fillStyle = fill; c.fill(); if (line) { c.lineWidth = line; c.strokeStyle = stroke; c.stroke(); } }
  // chrome: the silver-blue of the paint, navy outline, a sheen that runs across (sheen 0-1, or -1 for none)
  const tmp = mk2d();
  function chrome(c, text, x, y, px, { align = "left", sp = 4, sheen = -1, a = 1 } = {}) {
    if (a <= 0) return;
    const t = tmp; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, 1920, 1080);
    t.save(); t.translate(x, y); afont(t, px, sp); t.textAlign = align; t.lineJoin = "round";
    t.lineWidth = px * 0.16; t.strokeStyle = NAVY; t.strokeText(text, 0, 0);
    const g = t.createLinearGradient(0, -px * 0.75, 0, px * 0.05);
    [[0, "#f4f8ff"], [0.42, "#a9c2ee"], [0.5, "#1d2a52"], [0.6, "#5f82c8"], [1, "#e6efff"]].forEach(([o, col]) => g.addColorStop(o, col));
    t.fillStyle = g; t.fillText(text, 0, 0); t.lineWidth = Math.max(1.5, px * 0.02); t.strokeStyle = "rgba(255,255,255,.8)"; t.strokeText(text, 0, 0); t.restore();
    if (sheen >= 0) { t.save(); t.globalCompositeOperation = "source-atop"; const sx = -300 + sheen * 2600, sg = t.createLinearGradient(sx - 160, 0, sx + 160, 320); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,.85)"); sg.addColorStop(1, "rgba(255,255,255,0)"); t.fillStyle = sg; t.fillRect(0, 0, 1920, 1080); t.restore(); }
    c.save(); c.globalAlpha = a; c.drawImage(t.canvas, 0, 0); c.restore();
  }
  // violet manhwa: slanted, the livery's purple-to-blue, white inner line, thick ink outline and a drop block
  function violet(c, text, x, y, px, { sp = 3, a = 1 } = {}) {
    if (a <= 0) return;
    c.save(); c.globalAlpha = a; c.translate(x, y); c.transform(1, 0, -0.18, 1, 0, 0); afont(c, px, sp); c.lineJoin = "round";
    c.save(); c.translate(px * 0.06, px * 0.06); c.lineWidth = px * 0.3; c.strokeStyle = INKC; c.strokeText(text, 0, 0); c.restore();
    c.lineWidth = px * 0.22; c.strokeStyle = INKC; c.strokeText(text, 0, 0); c.lineWidth = px * 0.09; c.strokeStyle = "#fff"; c.strokeText(text, 0, 0);
    const g = c.createLinearGradient(0, -px * 0.75, 0, 0); g.addColorStop(0, "#c08cff"); g.addColorStop(0.5, "#7b3cff"); g.addColorStop(1, "#2f6bff");
    c.fillStyle = g; c.fillText(text, 0, 0); c.restore();
  }
  function arrow(c, x0, y0, x1, y1, p) {
    if (p <= 0) return;
    const xe = x0 + (x1 - x0) * p, ye = y0 + (y1 - y0) * p, ang = Math.atan2(ye - y0, xe - x0);
    const head = () => { c.beginPath(); c.moveTo(xe, ye); c.lineTo(xe - 34 * Math.cos(ang - 0.45), ye - 34 * Math.sin(ang - 0.45)); c.lineTo(xe - 34 * Math.cos(ang + 0.45), ye - 34 * Math.sin(ang + 0.45)); c.closePath(); };
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    c.strokeStyle = NAVY; c.lineWidth = 16; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xe, ye); c.stroke(); head(); c.stroke();
    c.strokeStyle = "#dfe9ff"; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y0); c.lineTo(xe, ye); c.stroke(); head(); c.fillStyle = "#dfe9ff"; c.fill(); c.restore();
  }
  function overlay(c, b) {
    const x = ITEMS.find((it) => b >= it.s && b < it.s + it.len) || ITEMS[ITEMS.length - 1], l = b - x.s;
    const lab = `${x.id} · ${x.title}`, w = tw(c, lab, 34, 2) + 60, X = 1880 - w;
    slab(c, X, 34, w, 58, YELLOW, { sk: 12, line: 5, shadow: 8 }); ink(c, lab, X + 30, 76, 34, { fill: INKC, ow: 0, sp: 2 });
    const jw = tw(c, x.join, 26, 2) + 40; slab(c, 1880 - jw, 104, jw, 42, INKC, { sk: 10, line: 0, shadow: 0 }); ink(c, x.join, 1880 - jw + 20, 135, 26, { fill: "#fff", ow: 0, sp: 2 });
    if (x.id === "11") {
      const a = oe(inv(0.3, 0.9, l)), cap = "WHEEL + INTERIOR COLOUR", cw = tw(c, cap, 56, 4);
      c.save(); c.globalAlpha = a * 0.6; c.fillStyle = "#060a1c"; c.fillRect(960 - cw / 2 - 30, 196, cw + 60, 84); c.restore();
      chrome(c, cap, 960, 262, 56, { align: "center", sheen: inv(1, 3, l), a });
      arrow(c, 780, 290, W11.wheel[0] + 30, W11.wheel[1] - 70, oe(inv(0.7, 1.5, l))); arrow(c, 1150, 290, W11.cabin[0] - 30, W11.cabin[1] - 50, oe(inv(0.9, 1.7, l)));
    }
    if (x.id === "13" || x.id === "14") {
      const a1 = oe(inv(0.3, 1.0, l)), a2 = oe(inv(1.0, 1.7, l)), a3 = oe(inv(1.5, 2.2, l)), dx = (1 - a1) * -60;
      if (x.id === "13") { chrome(c, "IGRIS", 110 + dx, 330, 210, { sp: 14, sheen: inv(1.5, 4, l), a: a1 }); chrome(c, "HEADLIGHT ANIMATION", 116, 450, 62, { a: a2, sheen: inv(2.5, 5, l) }); chrome(c, "WHEEL + INTERIOR COLOUR", 116, 530, 46, { a: a3 }); }
      else { violet(c, "IGRIS", 130 + dx, 330, 210, { sp: 12, a: a1 }); violet(c, "HEADLIGHT ANIMATION", 130, 450, 62, { a: a2 }); violet(c, "WHEEL + INTERIOR COLOUR", 130, 530, 46, { a: a3 }); }
    }
    if (x.id === "15") {
      const s = srcSec(`bL${x.id}`, b), fire = s >= 2.2 ? (s - 2.2) / P : -1;
      if (fire >= 0) chrome(c, "1", 480, 980, 120, { align: "center", a: 1 - inv(1.6, 2.2, fire) });
      if (fire >= 1) chrome(c, "2", 1440, 980, 120, { align: "center", a: 1 - inv(2.6, 3.2, fire) });
    }
    if (x.id === "17") {
      const off = l >= 3 && l < 4, hit = l >= 4 && l < 4.7;
      c.save(); for (let i = 0; i < 28; i++) { const h = off ? 4 : 14 + 70 * Math.abs(Math.sin(l * 7.3 + i * 1.7)) * (0.5 + 0.5 * Math.exp(-((l % 1) * 5))); c.fillStyle = NAVY; c.fillRect(108 + i * 17, 1000 - h - 2, 14, h + 4); c.fillStyle = "#dfe9ff"; c.fillRect(110 + i * 17, 1000 - h, 10, h); } c.restore();
      chrome(c, off ? "SILENCE · ONE BEAT" : hit ? "HIT!" : "MUSIC", 110, 930, 44, { sp: 3 });
    }
    return true;
  }
  return { plan, overlay };
}
