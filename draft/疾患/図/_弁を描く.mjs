// 弁膜症_弁_*.svg（大動脈弁を大動脈の側から見た図）を描くスクリプト（図/ の中で node _弁を描く.mjs）
import f from 'fs';
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const C=120,R=82,rad=a=>a*Math.PI/180,P=(a,r)=>[C+r*Math.cos(rad(a)),C+r*Math.sin(rad(a))],s=p=>p.map(v=>v.toFixed(1)).join(' ');
const COM=[30,150,270];
// fu＝弁尖どうしが付いている所の終わり（中心からの割合）、g＝弁尖の先の位置（中心からの割合）
const valve=({fu,g,calc,thin})=>{seed=5;
 const edge=a=>{const b=a+120,A=P(a,R*fu),B=P(b,R*fu),M=P(a+60,R*g);return {A,B,Q:[2*M[0]-(A[0]+B[0])/2,2*M[1]-(A[1]+B[1])/2],M}};
 let cusp='',hole='',lines='',ca='';
 COM.forEach((a,i)=>{const b=a+120,e=edge(a),pa=P(a,R),pb=P(b,R);
  const d=`M${s(pa)} L${s(e.A)} Q${s(e.Q)} ${s(e.B)} L${s(pb)} A${R} ${R} 0 0 0 ${s(pa)}Z`;
  hole+=(i?' L':'M')+s(e.A)+` Q${s(e.Q)} ${s(e.B)}`;
  cusp+=`<clipPath id="k${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${calc?'#d9b9a4':'#eec3b4'}"/>`;
  const c=P(a+60,R*(.5+g*.42));
  cusp+=`<g clip-path="url(#k${i})"><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="74" ry="74" fill="url(#cu)"/>`;
  for(let k=-6;k<=6;k++){const q=P(a+60+k*8.6,R),m=[e.M[0]+(q[0]-e.M[0])*.12+k*.5,e.M[1]+(q[1]-e.M[1])*.12];cusp+=`<path d="M${s(q)} Q${s(P(a+60+k*6.4,R*.62))} ${s(m)}" fill="none" stroke="${k%2?'#b56f60':'#fff3ec'}" stroke-width=".8" opacity="${k%2?.3:.5}"/>`}
  cusp+=`<path d="M${s(pa)} A${R} ${R} 0 0 1 ${s(pb)}" fill="none" stroke="#7a2f29" stroke-width="11" opacity=".4" filter="url(#b3)"/>`;
  if(calc)for(let k=0;k<15;k++){const an=a+18+rnd()*84,r=R*(.26+rnd()*.62),q=P(an,r),z=2.8+rnd()*5.2;cusp+=`<g transform="translate(${s(q)}) rotate(${(rnd()*180).toFixed(0)})"><path d="M${-z} 0 C${-z} ${-z*.9} ${-z*.2} ${-z*1.05} ${z*.3} ${-z*.75} C${z*1.1} ${-z*.6} ${z*1.1} ${z*.4} ${z*.5} ${z*.7} C${-z*.1} ${z} ${-z} ${z*.8} ${-z} 0Z" fill="url(#ca)" stroke="#a8895c" stroke-width=".6"/><ellipse cx="${-z*.2}" cy="${-z*.35}" rx="${z*.35}" ry="${z*.2}" fill="#fffdf4" opacity=".9"/></g>`}
  cusp+='</g>';
  const w=calc?5:thin?2.2:3;
  lines+=`<path d="M${s(e.A)} Q${s(e.Q)} ${s(e.B)}" fill="none" stroke="#8a3f36" stroke-width="${w+1.4}" stroke-linecap="round"/><path d="M${s(e.A)} Q${s(e.Q)} ${s(e.B)}" fill="none" stroke="${calc?'#e9d3b4':'#fbe5da'}" stroke-width="${w}" stroke-linecap="round"/>`;
  if(fu<.9)lines+=`<path d="M${s(pa)} L${s(e.A)}" stroke="#7a2f29" stroke-width="${calc?2.6:2}" stroke-linecap="round" fill="none"/><path d="M${s(P(a+2.2,R))} L${s(fu?P(a+4,R*fu+3):P(a+30,3))}" stroke="#fff0e8" stroke-width="1.5" opacity=".8" fill="none"/>`;});
 return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs>
<radialGradient id="wa" cx=".5" cy=".5" r=".5"><stop offset=".76" stop-color="#8e3630"/><stop offset=".83" stop-color="#d98b7c"/><stop offset=".93" stop-color="#c4685b"/><stop offset="1" stop-color="#e9c98d"/></radialGradient>
<radialGradient id="ho" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#4b0c10"/><stop offset=".7" stop-color="#7f1b20"/><stop offset="1" stop-color="#a02a2c"/></radialGradient>
<radialGradient id="cu" cx=".42" cy=".4" r=".62"><stop offset="0" stop-color="${calc?'#f3e0cb':'#fff1ea'}"/><stop offset=".55" stop-color="${calc?'#ddc0a8':'#f3cfc2'}" stop-opacity=".9"/><stop offset="1" stop-color="${calc?'#b98a74':'#d99a8a'}" stop-opacity="0"/></radialGradient>
<radialGradient id="ca" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#d3b98b"/></radialGradient>
<filter id="b3" x="-.3" y="-.3" width="1.6" height="1.6"><feGaussianBlur stdDeviation="4"/></filter>
<filter id="tx" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".09" numOctaves="3" seed="3"/><feColorMatrix values="0 0 0 0 .35  0 0 0 0 .1  0 0 0 0 .08  0 0 0 1.4 -.62"/></filter>
<clipPath id="rg"><path clip-rule="evenodd" d="M${C-104} ${C} a104 104 0 1 0 208 0 a104 104 0 1 0 -208 0Z M${C-R} ${C} a${R} ${R} 0 1 0 ${2*R} 0 a${R} ${R} 0 1 0 ${-2*R} 0Z"/></clipPath></defs>
<circle cx="${C}" cy="${C}" r="104" fill="url(#wa)" stroke="#b9935a" stroke-width="1"/><g clip-path="url(#rg)"><rect width="240" height="240" filter="url(#tx)" opacity=".5"/></g>
<circle cx="${C}" cy="${C}" r="${R}" fill="url(#ho)"/>${cusp}${g>0?`<path d="${hole}Z" fill="url(#ho)"/>`:''}${lines}
<circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="#6d2320" stroke-width="1.6"/></svg>\n`};
const T={正常_開く:{fu:.97,g:.74},狭窄_開く:{fu:.4,g:.15,calc:1},正常_閉じる:{fu:0,g:0},逆流_閉じる:{fu:.5,g:.17,thin:1}};
for(const [n,o] of Object.entries(T))f.writeFileSync(`弁膜症_弁_${n}.svg`,valve(o));
