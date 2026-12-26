// tracks the WANTED poster's dark photo window (edges where bright paper meets the dark photo), subpixel, per frame
const {execFileSync}=require("child_process");const fs=require("fs");
const W=1920,H=1080,n=176;const raw=execFileSync("ffmpeg",["-v","error","-i","F:/claude-render/onepiece/f/wanted-poster/%04d.jpg","-f","rawvideo","-pix_fmt","gray","-"],{maxBuffer:W*H*n+1e6});
let c=process.argv[2]?JSON.parse(process.argv[2]):[1060,520];const out=[];
const at=(f,x,y)=>{const xi=Math.floor(x),yi=Math.floor(y),a=x-xi,b=y-yi,o=f*W*H;const g=(X,Y)=>raw[o+Math.min(H-1,Math.max(0,Y))*W+Math.min(W-1,Math.max(0,X))];return (g(xi,yi)*(1-a)+g(xi+1,yi)*a)*(1-b)+(g(xi,yi+1)*(1-a)+g(xi+1,yi+1)*a)*b};
function ray(f,x,y,dx,dy,min,max){const T=120;for(let s=min;s<max;s+=1){if(at(f,x+dx*s,y+dy*s)>T&&at(f,x+dx*(s+3),y+dy*(s+3))>T){let a=s-1,b=s;for(let i=0;i<8;i++){const m=(a+b)/2;at(f,x+dx*m,y+dy*m)>T?b=m:a=m}return [x+dx*b,y+dy*b]}}return null}
function fit(p){// total least squares line, with outlier drop
 for(let k=0;k<3;k++){const mx=p.reduce((s,q)=>s+q[0],0)/p.length,my=p.reduce((s,q)=>s+q[1],0)/p.length;let a=0,b=0,c=0;for(const q of p){a+=(q[0]-mx)**2;b+=(q[0]-mx)*(q[1]-my);c+=(q[1]-my)**2}const th=.5*Math.atan2(2*b,a-c);const d=[Math.cos(th),Math.sin(th)];const r=q=>Math.abs((q[0]-mx)*d[1]-(q[1]-my)*d[0]);var L=[mx,my,d[0],d[1]];const s=p.map(r).sort((x,y)=>x-y)[Math.floor(p.length*.6)]+.3;const q=p.filter(q=>r(q)<=2*s);if(q.length<4)break;p=q}return L}
const X=(a,b)=>{const D=a[2]*b[3]-a[3]*b[2];const t=((b[0]-a[0])*b[3]-(b[1]-a[1])*b[2])/D;return [a[0]+a[2]*t,a[1]+a[3]*t]};
let ang=+(process.argv[3]||0);
for(let f=n-1;f>=0;f--){const u=[Math.cos(ang),Math.sin(ang)],v=[-u[1],u[0]];const S={l:[],r:[],t:[],b:[]};
 for(let k=-60;k<=60;k+=6){let p;const o=k*0.9;p=ray(f,c[0]+v[0]*o,c[1]+v[1]*o,-u[0],-u[1],70,130);p&&S.l.push(p);p=ray(f,c[0]+v[0]*o,c[1]+v[1]*o,u[0],u[1],70,130);p&&S.r.push(p);p=ray(f,c[0]+u[0]*k,c[1]+u[1]*k,-v[0],-v[1],55,120);p&&S.t.push(p);p=ray(f,c[0]+u[0]*k,c[1]+u[1]*k,v[0],v[1],55,120);p&&S.b.push(p)}
 if(Object.values(S).some(s=>s.length<6)){console.log("lost",f+1,Object.values(S).map(s=>s.length).join());break}
 const l=fit(S.l),r=fit(S.r),t=fit(S.t),b=fit(S.b);const q=[X(l,t),X(r,t),X(r,b),X(l,b)];c=[0,1].map(i=>q.reduce((s,p)=>s+p[i],0)/4);ang=Math.atan2(q[1][1]-q[0][1],q[1][0]-q[0][0]);out[f]=q.map(p=>p.map(x=>+x.toFixed(2)))}
fs.writeFileSync("F:/claude-render/onepiece/poster.json",JSON.stringify(out));for(const f of [0,1,20,40,80,110,120,131,132,133,150,170,175])console.log(f+1,JSON.stringify(out[f]));
