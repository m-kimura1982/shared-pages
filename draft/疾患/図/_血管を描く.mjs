// 冠動脈疾患_*.svg・脂質異常症_*.svg（冠動脈の縦の断面）を描くスクリプト（図/ の中で node _血管を描く.mjs）
import f from 'fs';
let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const W=320,T=36,B=124,M=(T+B)/2; // 内腔の上端・下端
const bump=(x,c,w)=>{const u=Math.abs(x-c)/w;return u>=1?0:(1+Math.cos(Math.PI*u))/2};
const line=(fn,a=0,b=W,st=4)=>{let d='';for(let x=a;x<=b;x+=st)d+=(d?'L':'M')+x+' '+fn(x).toFixed(1)+' ';return d};
const plaque=(side,c,w,h,id,rup)=>{if(!h)return '';const base=side<0?T:B,y=x=>base-side*h*bump(x,c,w)**.8,yc=x=>base-side*h*.74*bump(x,c,w*.78);
 let o=`<path d="${line(y,c-w,c+w,3)}L${c+w} ${base}Z" fill="url(#cap)"/><clipPath id="${id}"><path d="${line(yc,c-w*.78,c+w*.78,3)}Z"/></clipPath><path d="${line(yc,c-w*.78,c+w*.78,3)}Z" fill="url(#lip)" stroke="#c99a3c" stroke-width=".7"/><g clip-path="url(#${id})">`;
 for(let i=0;i<46;i++){const x=c-w*.75+rnd()*w*1.5,yy=base-side*rnd()*h*.72,r=1+rnd()*2.6;o+=`<circle cx="${x.toFixed(1)}" cy="${yy.toFixed(1)}" r="${r.toFixed(1)}" fill="${rnd()>.4?'#fff0b8':'#c98f2e'}" opacity=".6"/>`}
 for(let i=0;i<9;i++){const x=c-w*.5+rnd()*w,yy=base-side*(.15+rnd()*.5)*h;o+=`<path d="M${x.toFixed(1)} ${yy.toFixed(1)} l${(5+rnd()*7).toFixed(1)} ${(rnd()*6-3).toFixed(1)}" stroke="#fffbe8" stroke-width="1.1" opacity=".85"/>`}
 return o+`</g><path d="${line(y,c-w,c+w,3)}" fill="none" stroke="#a5463d" stroke-width="1.4"/>`};
// プラークの被膜が破れた所
const crack=h=>`<path d="M150 ${T+h+3} L153 ${T+h*.62} L149 ${T+h*.4} L158 ${T+h*.22} L164 ${T+h*.42} L171 ${T+h*.35} L169 ${T+h*.66} L175 ${T+h+3} Q162 ${T+h+8} 150 ${T+h+3}Z" fill="#4a0d10" stroke="#7f1b20" stroke-width="1"/>`;
const cell=(x,y,r,a)=>`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})"><ellipse rx="${r}" ry="${(r*.62).toFixed(1)}" fill="url(#rb)"/><ellipse rx="${(r*.45).toFixed(1)}" ry="${(r*.24).toFixed(1)}" fill="#8f1a1c" opacity=".55"/></g>`;
const clot=(cx,cy,rx,ry)=>{let d='';const n=18;const p=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI,k=.9+rnd()*.16;p.push([cx+rx*k*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.75,cy+ry*Math.min(1,k)*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.75])}
 for(let i=0;i<n;i++){const q=p[i],r=p[(i+1)%n],m=[(q[0]+r[0])/2,(q[1]+r[1])/2];d+=i?`Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`:`M${m[0].toFixed(1)} ${m[1].toFixed(1)}`}
 d+=`Q${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)} ${((p[0][0]+p[1][0])/2).toFixed(1)} ${((p[0][1]+p[1][1])/2).toFixed(1)}Z`;
 let o=`<clipPath id="cl"><path d="${d}"/></clipPath><path d="${d}" fill="url(#cg)" stroke="#2f0709" stroke-width="1"/><g clip-path="url(#cl)">`;
 for(let i=0;i<46;i++)o+=`<ellipse cx="${(cx-rx+rnd()*2*rx).toFixed(1)}" cy="${(cy-ry+rnd()*2*ry).toFixed(1)}" rx="4.6" ry="3" transform="rotate(${(rnd()*180).toFixed(0)} ${cx} ${cy})" fill="${rnd()>.5?'#8a2327':'#4a0d10'}" opacity=".6"/>`;
 for(let i=0;i<16;i++){const x=cx-rx+rnd()*2*rx,y=cy-ry+rnd()*2*ry;o+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)} q${(rnd()*30-15).toFixed(1)} ${(rnd()*20-10).toFixed(1)} ${(rnd()*56-28).toFixed(1)} ${(rnd()*36-18).toFixed(1)}" fill="none" stroke="#e8c9b8" stroke-width=".8" opacity=".55"/>`}
 return o+'</g>'};
const stent=(x0,x1,top,bot,open)=>{let o='';const n=open?9:9,st=(x1-x0)/n;for(let k=0;k<2;k++){let d='';for(let i=0;i<=n;i++)d+=(i?'L':'M')+(x0+i*st).toFixed(1)+' '+((i+k)%2?top:bot);o+=`<path d="${d}" fill="none" stroke="#3f454d" stroke-width="${open?4:2.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#c6ccd4" stroke-width="${open?1.8:1}" stroke-linejoin="round"/>`}return o};
const arrow=(x,l,w)=>`<path d="M${x} ${M-w} H${x+l-w*2.2} V${M-w*2.3} L${x+l} ${M} L${x+l-w*2.2} ${M+w*2.3} V${M+w} H${x}Z" fill="#ffffff" opacity=".92" stroke="#7f1b20" stroke-width=".8"/>`;
const vessel=(o)=>{seed=9;const {pt=0,pb=0,w=74,c=160,cl,st,arrows=[]}=o;
 const top=x=>T+pt*bump(x,c,w)**.8,bot=x=>B-pb*bump(x,c,w)**.8;let cells='';
 for(let i=0;i<150;i++){const x=4+rnd()*312,y=T+rnd()*(B-T),a=rnd()*60-30;const lim=8;if(y<top(x)+lim||y>bot(x)-lim)continue;if(cl&&cl.full&&x>cl.x-cl.rx-4)continue;if(cl&&!cl.full&&Math.abs(x-cl.x)<cl.rx+4&&y<cl.y+cl.ry+5)continue;if(x>c+30&&rnd()<(o.few||0))continue;cells+=cell(x,y,6.4,a)}
 let fib='';for(const [b,sg] of [[T,-1],[B,1]])for(let k=0;k<5;k++)fib+=`<path d="${line(x=>b+sg*(4+k*2.7)+Math.sin(x/17+k*1.7)*.8,0,W,8)}" fill="none" stroke="${k%2?'#7d2a26':'#eaa294'}" stroke-width=".9" opacity=".5"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="160" viewBox="0 0 320 160"><defs>
<linearGradient id="lu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f1b20"/><stop offset=".45" stop-color="#cf4a45"/><stop offset=".6" stop-color="#c8433f"/><stop offset="1" stop-color="#741519"/></linearGradient>
<linearGradient id="no" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8f9299"/><stop offset=".5" stop-color="#d9dbdf"/><stop offset="1" stop-color="#868a92"/></linearGradient>
<linearGradient id="w1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a34a40"/><stop offset=".55" stop-color="#cf7668"/><stop offset="1" stop-color="#b75a4e"/></linearGradient>
<linearGradient id="ad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ecd09a"/><stop offset="1" stop-color="#d9b679"/></linearGradient>
<linearGradient id="cap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d3bf"/><stop offset="1" stop-color="#e6b39d"/></linearGradient>
<radialGradient id="lip" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#f6dc86"/><stop offset="1" stop-color="#d9a845"/></radialGradient>
<radialGradient id="rb" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ee7a70"/><stop offset="1" stop-color="#ae2526"/></radialGradient>
<radialGradient id="cg" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#7a1d20"/><stop offset="1" stop-color="#3a080b"/></radialGradient>
<linearGradient id="ba" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa6d0"/><stop offset=".35" stop-color="#dcebf9"/><stop offset="1" stop-color="#6d96c4"/></linearGradient></defs>
<rect x="0" y="12" width="320" height="136" fill="url(#ad)"/><rect x="0" y="19" width="320" height="17" fill="url(#w1)"/><rect x="0" y="124" width="320" height="17" fill="url(#w1)"/>${fib}
<rect x="0" y="${T}" width="320" height="${B-T}" fill="url(#lu)"/>${cl&&cl.full?`<rect x="${cl.x}" y="${T}" width="${W-cl.x}" height="${B-T}" fill="url(#no)"/>`:''}${cells}
${cl?clot(cl.x,cl.y,cl.rx,cl.ry):''}${plaque(-1,c,w,pt,'p1')}${plaque(1,c,w,pb,'p2')}${cl?crack(pt):''}
<path d="M0 ${T} H${pt?c-w:W} M${c+w} ${T} H${W} M0 ${B} H${pb?c-w:W} M${c+w} ${B} H${W}" stroke="#f6d5c8" stroke-width="2" fill="none"/>
${st||''}${arrows.map(a=>arrow(...a)).join('')}</svg>\n`};
const wire=`<path d="M0 ${M} H296" stroke="#2b5f9e" stroke-width="3" stroke-linecap="round"/><path d="M0 ${M-.6} H296" stroke="#9cc2ea" stroke-width="1"/>`;
const F={安定狭心症:{pt:33,pb:31,few:.45,arrows:[[12,58,6],[250,50,3]]},
不安定狭心症:{pt:26,pb:12,cl:{x:163,y:80,rx:39,ry:23},few:.6,arrows:[[12,58,6],[250,50,2.2]]},
心筋梗塞:{pt:26,pb:12,cl:{x:163,y:M,rx:47,ry:44,full:1},arrows:[[12,58,6]]},
ステント1_通す:{pt:31,pb:30,few:.45,st:wire+`<rect x="96" y="${M-7}" width="128" height="14" rx="7" fill="url(#ba)" stroke="#3b6ea8"/>`+stent(100,220,M-8,M+8)},
ステント2_広げる:{pt:9,pb:9,few:1,st:wire+`<rect x="88" y="${T+9}" width="144" height="${B-T-18}" rx="26" fill="url(#ba)" stroke="#3b6ea8" stroke-width="1.2"/>`+stent(100,220,T+9,B-9,1)},
ステント3_残す:{pt:9,pb:9,st:stent(100,220,T+9,B-9,1),arrows:[[16,60,6],[244,60,6]]}};
for(const [n,o] of Object.entries(F))f.writeFileSync(`冠動脈疾患_${n}.svg`,vessel(o));
// 脂質異常症：動脈硬化の進み方
const G={'1_正常':{arrows:[[16,60,6],[244,60,6]]},'2_たまり始める':{pt:18,pb:7,arrows:[[16,60,6],[244,60,6]]},'3_狭くなる':F.安定狭心症,'4_血栓ができる':F.心筋梗塞};
for(const [n,o] of Object.entries(G))f.writeFileSync(`脂質異常症_${n}.svg`,vessel(o));
