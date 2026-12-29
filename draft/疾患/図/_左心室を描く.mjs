import f from 'fs';
// 心不全_HFrEF・HFmrEF・HFpEF.svg を描くスクリプト（図/ の中で node _左心室を描く.mjs）。
// 左心室の断面。内腔の大きさは回転楕円体の体積比（幅²×長さ）でLVEFに合わせる
const CX=170,Y0=46;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const prof=t=>{const t0=.3;if(t<t0)return 1-.1*((t0-t)/t0)**2;const u=(t-t0)/(1-t0);return Math.pow(Math.max(0,1-u**2.1),.66)};
const pts=(W,L,side,amp=0,ph=0)=>{const a=[];for(let i=0;i<=40;i++){const t=1-(1-i/40)**1.35,w=W*prof(t);const n=amp*Math.sin(Math.PI*Math.min(1,t*1.02))*(Math.sin(t*31+ph)*.6+Math.sin(t*53+ph*2)*.4);a.push([CX+side*(w-n),Y0+L*t])}return a};
const cr=a=>{let d='';for(let i=0;i<a.length-1;i++){const p0=a[i-1]||a[i],p1=a[i],p2=a[i+1],p3=a[i+2]||p2;d+=`C${[p1[0]+(p2[0]-p0[0])/6,p1[1]+(p2[1]-p0[1])/6,p2[0]-(p3[0]-p1[0])/6,p2[1]-(p3[1]-p1[1])/6,p2[0],p2[1]].map(v=>v.toFixed(1)).join(' ')}`}return d};
const shape=(W,L,amp,close=true)=>{const l=pts(W,L,-1,amp,1),r=pts(W,L,1,amp,4).reverse();const a=[...l,...r.slice(1)];return `M${a[0].map(v=>v.toFixed(1)).join(' ')}`+cr(a)+(close?'Z':'')};
export const lv=({W,L,wall,kw,kl})=>{seed=7;
 const Wc=W-wall,Lc=L-wall*.95,Ws=Wc*kw,Ls=Lc*kl;let fib='';
 for(let k=1;k<7;k++){const q=k/7;fib+=`<path d="${shape(W-wall*q,L-wall*.95*q,1.2*q,false)}" fill="none" stroke="${k%2?'#7d2a26':'#e79a8b'}" stroke-width="${k%2?.9:.8}" opacity="${k%2?.34:.42}"/>`}
 // 肉柱
 let tra='';for(let i=0;i<13;i++){const s=i%2?1:-1,t=.5+rnd()*.38,w=Wc*prof(t),x=CX+s*(w-1),y=Y0+Lc*t,l=13+rnd()*13;tra+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(-s*l*.5).toFixed(1)} ${(-3-rnd()*7).toFixed(1)} ${(-s*l).toFixed(1)} ${(4+rnd()*9).toFixed(1)}" fill="none" stroke="#c0594f" stroke-width="${(1.4+rnd()*1.6).toFixed(1)}" stroke-linecap="round" opacity=".5"/>`}
 // 僧帽弁・腱索・乳頭筋
 let val='';for(const s of [-1,1]){
  const hx=CX+s*Wc*.72,tipx=CX+s*Wc*.33,tipy=Y0+Lc*.27,px=CX+s*Wc*.45,py=Y0+Lc*.52,bt=.76,bx=CX+s*(Wc*prof(bt)+3),by=Y0+Lc*bt,b2=.62,cx=CX+s*(Wc*prof(b2)+3),cy=Y0+Lc*b2;
  val+=`<path d="M${bx} ${by} C${bx-s*14} ${by-6} ${px-s*11} ${py+34} ${px-s*6} ${py+4} Q${px} ${py-6} ${px+s*6} ${py+3} C${px+s*9} ${py+20} ${cx-s*8} ${cy+10} ${cx} ${cy+6} Z" fill="url(#pm)" stroke="#6d2320" stroke-width=".8"/>`;
  for(const [a,b] of [[-7,-4],[-3,-1.5],[1,1.5],[5,4]])val+=`<path d="M${tipx+a*s*.8} ${tipy-Math.abs(a)*.5} Q${(tipx+px)/2+a*.6} ${(tipy+py)/2} ${px+b} ${py}" fill="none" stroke="#f3e3d3" stroke-width="1"/>`;
  val+=`<path d="M${hx-s*-5} ${Y0} C${hx-s*2} ${Y0+18} ${tipx+s*9} ${tipy-22} ${tipx+s*3} ${tipy+1} Q${tipx} ${tipy+3} ${tipx-s*5} ${tipy-3} C${tipx-s*1} ${tipy-26} ${hx-s*12} ${Y0+20} ${hx-s*7} ${Y0} Z" fill="url(#lf)" stroke="#b98e78" stroke-width=".8"/>`}
 const sys=shape(Ws,Ls,1.6);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="272" height="270" viewBox="34 34 272 270">
<defs><linearGradient id="mu" x1="0" x2="1"><stop offset="0" stop-color="#8e3630"/><stop offset=".16" stop-color="#c9675b"/><stop offset=".5" stop-color="#b9554b"/><stop offset=".84" stop-color="#c05c51"/><stop offset="1" stop-color="#7c2c28"/></linearGradient>
<radialGradient id="cv" cx=".5" cy=".3" r=".75"><stop offset="0" stop-color="#fdebe6"/><stop offset=".7" stop-color="#f8d8d0"/><stop offset="1" stop-color="#eab9ae"/></radialGradient>
<radialGradient id="bl" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="#a02a2c"/><stop offset=".65" stop-color="#7f1b20"/><stop offset="1" stop-color="#5b1015"/></radialGradient>
<linearGradient id="pm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d98374"/><stop offset="1" stop-color="#a5463d"/></linearGradient>
<linearGradient id="lf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbeee0"/><stop offset="1" stop-color="#e5c9b0"/></linearGradient>
<filter id="tx" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".035 .22" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .3  0 0 0 0 .06  0 0 0 0 .05  0 0 0 1.5 -.62"/></filter>
<filter id="so" x="-.2" y="-.2" width="1.4" height="1.4"><feGaussianBlur stdDeviation="5"/></filter>
<clipPath id="cw"><path d="${shape(W,L,0)}"/></clipPath><clipPath id="cc"><path d="${shape(Wc,Lc,2.6)}"/></clipPath></defs>
<path d="${shape(W+3,L+3,0)}" fill="#e9c98d" stroke="#b9935a" stroke-width=".8"/>
<path d="${shape(W,L,0)}" fill="url(#mu)"/><g clip-path="url(#cw)">${fib}<rect x="30" y="${Y0}" width="280" height="270" filter="url(#tx)" opacity=".55"/></g>
<path d="${shape(Wc,Lc,2.6)}" fill="url(#cv)"/>
<g clip-path="url(#cc)">${tra}<path d="${sys}" fill="url(#bl)"/>${val}<path d="${shape(Wc,Lc,2.6,false)}" fill="none" stroke="#3d0a0c" stroke-width="12" opacity=".14" filter="url(#so)"/></g>
<path d="${shape(Ws,Ls,1.6,false)}" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-dasharray="6 4.5"/>
<path d="${shape(Wc,Lc,2.6,false)}" fill="none" stroke="#8e3630" stroke-width="1.4"/>
${[-1,1].map(s=>`<ellipse cx="${CX+s*(W*.9+Wc*.9)/2}" cy="${Y0}" rx="${(W-Wc)*.45+1.5}" ry="5.5" fill="#dc8d7e" stroke="#8e3630" stroke-width="1"/>`).join('')}
</svg>\n`};
const T={HFrEF:{W:126,L:250,wall:19,kw:.86,kl:.95},HFmrEF:{W:112,L:238,wall:25,kw:.77,kl:.93},HFpEF:{W:110,L:232,wall:38,kw:.68,kl:.88}};
for(const [n,o] of Object.entries(T)){f.writeFileSync(`心不全_${n}.svg`,lv(o));console.log(n,'EF',Math.round((1-o.kw**2*o.kl)*100))}
