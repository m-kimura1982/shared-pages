// 骨粗鬆症_*.svg・COPD_*.svg を描くスクリプト（図/ の中で node _骨と肺を描く.mjs）
import f from 'fs';
let seed=3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const n1=v=>v.toFixed(1);
// 点の集まりから、いちばん近い範囲ごとの多角形を作る
const cells=(pts,x0,y0,x1,y1)=>pts.map((p,i)=>{let g=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]];pts.forEach((q,j)=>{if(i===j||Math.hypot(p[0]-q[0],p[1]-q[1])>130)return;const m=[(p[0]+q[0])/2,(p[1]+q[1])/2],d=[q[0]-p[0],q[1]-p[1]],s=v=>(v[0]-m[0])*d[0]+(v[1]-m[1])*d[1],o=[];g.forEach((a,k)=>{const b=g[(k+1)%g.length],sa=s(a),sb=s(b);if(sa<=0)o.push(a);if(sa*sb<0){const t=sa/(sa-sb);o.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}});g=o});return g});
const grid=(x0,y0,x1,y1,st,j)=>{const o=[];let r=0;for(let y=y0;y<=y1;y+=st*.87,r++)for(let x=x0+(r%2?st/2:0);x<=x1;x+=st)o.push([x+(rnd()-.5)*st*j,y+(rnd()-.5)*st*j]);return o};
const shrink=(g,c,w)=>g.map(v=>{const d=Math.hypot(v[0]-c[0],v[1]-c[1])||1,k=Math.max(.15,(d-w)/d);return [c[0]+(v[0]-c[0])*k,c[1]+(v[1]-c[1])*k]});
const round=g=>{let d='';g.forEach((v,i)=>{const w=g[(i+1)%g.length],m=[(v[0]+w[0])/2,(v[1]+w[1])/2],a=g[(i+g.length-1)%g.length],s=[(a[0]+v[0])/2,(a[1]+v[1])/2];d+=(i?'':`M${n1(s[0])} ${n1(s[1])}`)+`Q${n1(v[0])} ${n1(v[1])} ${n1(m[0])} ${n1(m[1])}`});return d+'Z'};
const area=g=>Math.abs(g.reduce((a,v,i)=>{const w=g[(i+1)%g.length];return a+v[0]*w[1]-w[0]*v[1]},0))/2;
// 隣どうしの穴をつなぐ（壁が壊れて1つになった所）
const joins=(ho,st,gap)=>{const o=[];ho.forEach((a,i)=>ho.forEach((b,j)=>{if(j<=i)return;const d=Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1]);if(d<st*1.25&&rnd()<gap)o.push([a.c,b.c,st*(.3+rnd()*.3)])}));return o};
const holes=(ho,jo,line,fill)=>{const P=w=>jo.map(([a,b,k])=>`<path d="M${n1(a[0])} ${n1(a[1])} L${n1(b[0])} ${n1(b[1])}" stroke="${w?line:fill}" stroke-width="${n1(k+w)}"/>`).join(''),d=ho.map(o=>round(o.g)).join(' ');return P(1.8)+`<path d="${d}" fill="${line}" stroke="${line}" stroke-width="1.8"/>`+P(0)+`<path d="${d}" fill="${fill}"/>`};
const cen=g=>[g.reduce((a,v)=>a+v[0],0)/g.length,g.reduce((a,v)=>a+v[1],0)/g.length];
const svg=(w,h,defs,b)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs>${defs}
<filter id="tx" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".14" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 .45  0 0 0 0 .28  0 0 0 0 .12  0 0 0 1.3 -.6"/></filter></defs>${b}</svg>\n`;
// 椎体（背骨の1つ）を縦に切った断面。左が体の前側
const bone=({st,wall,gap,crush})=>{seed=11;const W=240,H=200;
 const map=([x,y])=>{const t=(x-24)/192,pinch=6*Math.sin(Math.PI*(y-24)/152);let X=x+(x<120?1:-1)*pinch*Math.abs(x-120)/96;let Y=y+4*Math.sin(Math.PI*t)*((100-y)/76);if(crush){const k=.62+.38*Math.min(1,Math.max(0,t))**1.1;Y=176-(176-Y)*k;if(x<70)X-=(70-x)*.12*Math.sin(Math.PI*(y-24)/152)*1.6}return [X,Y]};
 const edge=(m)=>{const p=[];const a=24+m,b=216-m,c=24+m,d=176-m;for(let i=0;i<=12;i++)p.push([a+(b-a)*i/12,c]);for(let i=1;i<=10;i++)p.push([b,c+(d-c)*i/10]);for(let i=1;i<=12;i++)p.push([b-(b-a)*i/12,d]);for(let i=1;i<10;i++)p.push([a,d-(d-c)*i/10]);return p};
 const sh=crush||wall<3?4.5:8,out=round(edge(0).map(map)),inn=round(edge(sh).map(map));
 const pts=grid(30,28,212,174,st,.55),cs=cells(pts,24+sh,24+sh,216-sh,176-sh);let h='';
 const ho=cs.map(g=>{const c=cen(g);return {c,g:shrink(g,c,wall*(.75+rnd()*.5))}}).filter(o=>o.g.length>2&&area(o.g)>st*st*.13);
 h=holes(ho.map(o=>({g:o.g.map(map)})),joins(ho,st,gap||0).map(([a,b,k])=>[map(a),map(b),k]),'#5f2a18','#92432f');
 let cr='';if(crush)cr=`<path d="M${map([24,70]).map(n1).join(' ')} L${map([44,80]).map(n1).join(' ')} L${map([58,66]).map(n1).join(' ')} L${map([84,86]).map(n1).join(' ')} L${map([104,74]).map(n1).join(' ')}" fill="none" stroke="#2b1208" stroke-width="3" stroke-linejoin="round"/>`;
 return svg(W,H,`<radialGradient id="ma" gradientUnits="userSpaceOnUse" cx="110" cy="80" r="140"><stop offset="0" stop-color="#a5503a"/><stop offset="1" stop-color="#743021"/></radialGradient><linearGradient id="bo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbf1da"/><stop offset=".6" stop-color="#ecd9b2"/><stop offset="1" stop-color="#d3b98a"/></linearGradient><clipPath id="o"><path d="${out}"/></clipPath><clipPath id="i"><path d="${inn}"/></clipPath>`,
 `<path d="${out}" fill="url(#bo)" stroke="#a98a56" stroke-width="1.6"/><g clip-path="url(#i)">${h}</g><g clip-path="url(#o)"><rect width="${W}" height="${H}" filter="url(#tx)" opacity=".5"/></g>${cr}`)};
f.writeFileSync('骨粗鬆症_正常.svg',bone({st:21,wall:4.2}));f.writeFileSync('骨粗鬆症_骨粗鬆症.svg',bone({st:29,wall:2.1,gap:.17}));f.writeFileSync('骨粗鬆症_椎体骨折.svg',bone({st:29,wall:2.1,gap:.17,crush:1}));
// 肺胞の断面（丸い視野）
const alv=({st,wall,gap})=>{seed=21;const cs=cells(grid(0,0,240,240,st,.6),-20,-20,260,260);let h='';
 const ho=cs.map(g=>{const c=cen(g);return {c,g:shrink(g,c,wall)}}).filter(o=>o.g.length>2);
 h=holes(ho,joins(ho,st,gap||0),'#a5463d','#fdf4f0');
 let v='';ho.forEach(o=>o.g.forEach(p=>{if(rnd()<(gap?.12:.3))v+=`<circle cx="${n1(p[0])}" cy="${n1(p[1])}" r="1.9" fill="#a02a2c" opacity=".8"/>`}));
 return svg(240,240,`<radialGradient id="al" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#fbeee9"/><stop offset="1" stop-color="#efc9bf"/></radialGradient><clipPath id="c"><circle cx="120" cy="120" r="104"/></clipPath>`,`<g clip-path="url(#c)"><rect width="240" height="240" fill="#d98b7c"/>${h}${v}</g><circle cx="120" cy="120" r="104" fill="none" stroke="#b9776a" stroke-width="2"/>`)};
f.writeFileSync('COPD_肺胞_正常.svg',alv({st:29,wall:1.6}));f.writeFileSync('COPD_肺胞_COPD.svg',alv({st:47,wall:1.3,gap:.24}));
// 細い気管支の断面
const bro=({r,mucus})=>{seed=31;const C=120,wv=(R,a,k,p=0)=>{let d='';for(let i=0;i<=180;i++){const t=i/90*Math.PI,q=R+a*Math.sin(t*k+p)+a*.4*Math.sin(t*5+1);d+=(i?'L':'M')+n1(C+q*Math.cos(t))+' '+n1(C+q*Math.sin(t))}return d+'Z'};
 let mus='';for(let i=0;i<26;i++){const a=i/26*360+rnd()*6;mus+=`<ellipse cx="${C+88}" cy="${C}" rx="5.5" ry="10.5" transform="rotate(${n1(a)} ${C} ${C})" fill="#b14c43" stroke="#7d2a26" stroke-width=".7"/>`}
 let ep='';const m=Math.round(r*.95);for(let i=0;i<m;i++){const a=i/m*360;ep+=`<g transform="rotate(${n1(a)} ${C} ${C})"><rect x="${C+r}" y="${C-3}" width="12" height="6" rx="2.4" fill="#f3cbbb" stroke="#c07c6b" stroke-width=".6"/><circle cx="${C+r+8.5}" cy="${C}" r="1.7" fill="#8a4a63"/></g>`}
 let inf='';if(mucus)for(let i=0;i<90;i++){const a=rnd()*6.283,q=r+15+rnd()*(62-r+4);inf+=`<circle cx="${n1(C+q*Math.cos(a))}" cy="${n1(C+q*Math.sin(a))}" r="1.8" fill="#7a5a94" opacity=".75"/>`}
 const mu=mucus?`<clipPath id="l"><circle cx="${C}" cy="${C}" r="${r}"/></clipPath><g clip-path="url(#l)"><path d="M70 ${C+4} Q92 ${C+16} 108 ${C+8} T140 ${C+12} T172 ${C+2} V190 H70Z" fill="url(#mu)" stroke="#a9a04e" stroke-width="1"/><ellipse cx="108" cy="${C+19}" rx="7" ry="3" fill="#fffde0" opacity=".8"/><ellipse cx="128" cy="${C+23}" rx="4" ry="2" fill="#fffde0" opacity=".7"/></g>`:'';
 return svg(240,240,`<radialGradient id="wl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#eda99b"/><stop offset=".85" stop-color="${mucus?'#d47566':'#e09a8b'}"/><stop offset="1" stop-color="#c4685b"/></radialGradient><radialGradient id="lm" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e6e2e4"/></radialGradient><linearGradient id="mu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eee9a6"/><stop offset="1" stop-color="#c9bf62"/></linearGradient><clipPath id="w"><path d="${wv(102,1.6,9)}"/></clipPath>`,
 `<path d="${wv(102,1.6,9)}" fill="#efc3b6" stroke="#b9776a" stroke-width="1.4"/>${mus}<circle cx="${C}" cy="${C}" r="82" fill="url(#wl)"/><g clip-path="url(#w)"><rect width="240" height="240" filter="url(#tx)" opacity=".4"/></g>${inf}<circle cx="${C}" cy="${C}" r="${r}" fill="url(#lm)"/>${mu}${ep}`)};
f.writeFileSync('COPD_気管支_正常.svg',bro({r:67}));f.writeFileSync('COPD_気管支_COPD.svg',bro({r:36,mucus:1}));
