// 双極症・インスリン・抗凝固薬・休薬の図を描くスクリプト（図/ の中で node _グラフを描く.mjs）
import f from 'fs';
const F='"Noto Sans JP","Hiragino Sans","Yu Gothic",sans-serif',K='#1d1d1d',B='#1e5fa8',B2='#8db4dd',B3='#c9dcf1',G='#d5d8dd',R='#e0a08f';
const t=(x,y,s,z=13,a='start',c=K)=>`<text fill="${c}" x="${x}" y="${y}" font-size="${z}" text-anchor="${a}">${s}</text>`;
const save=(n,w,h,b)=>f.writeFileSync(n+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" font-family='${F}' font-weight="700" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${b}</svg>\n`);
const curve=(fn,a,b,st=2)=>{let d='';for(let x=a;x<=b;x+=st)d+=(d?'L':'M')+x+' '+fn(x).toFixed(1);return d};
const hump=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
// 双極症の気分の波
{let b='';const row=(y0,name,ws)=>{const m=y0+84,fn=x=>m-ws.reduce((a,[c,w,h])=>a+h*hump(x,c,w),0);
 b+=t(8,y0+16,name,15)+`<rect x="58" y="${m-54}" width="294" height="22" fill="${R}" opacity=".45"/><rect x="58" y="${m-32}" width="294" height="20" fill="#f3d9cf" opacity=".6"/><rect x="58" y="${m+14}" width="294" height="34" fill="${B3}" opacity=".7"/><path d="M58 ${m} H352" stroke="#8a8f98" stroke-width="1" stroke-dasharray="3 4"/>`
 +t(52,m-38,'躁',13,'end')+t(52,m-17,'軽躁',13,'end')+t(52,m+36,'うつ',13,'end')+`<path d="${curve(fn,58,352)}" fill="none" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>`};
 row(0,'双極Ⅰ型',[[112,17,48],[186,26,-38],[300,17,46]]);
 row(142,'双極Ⅱ型',[[104,13,24],[172,32,-40],[262,12,23],[318,24,-34]]);
 row(284,'急速交代型',[[82,8,24],[114,12,-36],[150,8,23],[182,12,-38],[220,8,25],[254,12,-36],[290,8,23],[324,12,-37]]);
 b+=`<path d="M62 426 H348 M62 421 v10 M348 421 v10" stroke="${K}" stroke-width="1.5"/>`+t(205,446,'1年',13,'middle');
 save('双極症_気分の波',360,452,b)}
// リチウムの血中濃度
{const y=v=>300-v*110,x=96,w=74;let b=`<rect x="${x}" y="25" width="${w}" height="275" fill="#eef0f3"/><rect x="${x}" y="${y(1)}" width="${w}" height="55" fill="${B2}"/><rect x="${x}" y="${y(2)}" width="${w}" height="55" fill="#f0cdc2"/><rect x="${x}" y="25" width="${w}" height="55" fill="#d98f7c"/><rect x="${x}" y="25" width="${w}" height="275" fill="none" stroke="${K}" stroke-width="1.5"/>`;
 [0,.5,1,1.5,2].forEach(v=>b+=`<path d="M${x-7} ${y(v)} H${x}" stroke="${K}" stroke-width="1.5"/>`+t(x-12,y(v)+5,v.toFixed(1),15,'end'));
 b+=t(8,16,'mEq/L',13)+t(184,58,'減量または休薬',15)+t(184,104,'中毒が起こりうる',15)+t(184,122,'症状を観察し、必要なら減量',12)+t(184,218,'目標の範囲',15);
 save('双極症_リチウムの血中濃度',360,310,b)}
// インスリンの基礎と追加
{let b='';const X=h=>20+(h-6)*18,meals=[[7,'朝食'],[12,'昼食'],[18,'夕食']];
 const row=(y0,name,sub,draw)=>{const m=y0+122;b+=t(8,y0+17,name,15)+(sub?t(8,y0+35,sub,12.5):'')+draw(m)+`<path d="M20 ${m} H344" stroke="${K}" stroke-width="1.5"/>`+meals.map(([h,n])=>`<path d="M${X(h)} ${m+3} l-5 8 h10Z" fill="${K}"/>`+t(X(h),m+25,n,12.5,'middle')).join('')+t(344,m+25,'翌朝',12.5,'end')};
 const bol=(x,h,hh,w=1)=>{const d=(x-X(h))/18;return d<=0?0:hh*(d/w)**1.4*Math.exp(1.4*(1-d/w))};
 const area=(fn,m,c)=>`<path d="${curve(x=>m-fn(x),20,344)}L344 ${m} L20 ${m}Z" fill="${c}"/>`;
 row(0,'健康な人の分泌','',m=>area(x=>18+meals.reduce((a,[h])=>a+bol(x,h,58),0),m,B2)+area(()=>18,m,B3));
 row(158,'基礎と追加を別々に補う','持効型を1日1回＋超速効型を毎食直前',m=>area(x=>18+meals.reduce((a,[h])=>a+bol(x,h-.15,54,1.2),0),m,B2)+area(()=>18,m,B3));
 row(316,'混合型で両方を補う','朝・夕の1日2回',m=>{const mid=x=>[[7,24],[18,24]].reduce((a,[h,k])=>a+bol(x,h,k,6),0)+bol(x,-6,24,6);return area(x=>mid(x)+[[7],[18]].reduce((a,[h])=>a+bol(x,h-.15,46,1.2),0),m,B2)+area(mid,m,B3)});
 save('インスリン_基礎と追加',360,474,b)}
// 抗凝固薬の用量とCCr
{const X=v=>10+v*4.25,E=350;let b='';const seg=(a,z,y,c,s,s2,tc=K)=>{const x0=X(a),x1=z?X(z):E;b+=`<rect x="${x0}" y="${y}" width="${x1-x0-1.5}" height="40" fill="${c}"/>`+t((x0+x1)/2,y+(s2?17:25),s,s.includes('考慮')?12:13,'middle',tc)+(s2?t((x0+x1)/2,y+33,s2,11,'middle',tc):'')};
 const N='#5f6670',W='#ffffff';let y=54;const nm=s=>{b+=`<rect x="8" y="${y-20}" width="${s.length*14+6}" height="18" fill="#ffffff"/>`+t(10,y-6,s,14)};
 nm('ダビガトラン');seg(0,30,y,N,'禁忌','',W);seg(30,50,y,B2,'110mgを考慮');seg(50,0,y,B3,'150mg 1日2回');y+=70;
 nm('リバーロキサバン');seg(0,15,y,N,'禁忌','',W);seg(15,50,y,B2,'10mg 1日1回');seg(50,0,y,B3,'15mg 1日1回');y+=70;
 nm('エドキサバン');seg(0,15,y,N,'禁忌','',W);seg(15,50,y,B2,'30mg 1日1回');seg(50,0,y,B3,'60mg 1日1回','体重60kg以下は30mg');y+=70;
 nm('アピキサバン');seg(0,15,y,N,'禁忌','',W);seg(15,0,y,'#eef0f3','用量はCCrでは決まらない','年齢・体重・血清Crで決まる');y+=70;
 nm('ワルファリン');seg(0,0,y,'#eef0f3','投与可能（維持透析は原則禁忌）');
 const end=y+40;let l='';[15,30,50].forEach(v=>l+=`<path d="M${X(v)-.7} 26 V${end+6}" stroke="${K}" stroke-width="1.6" stroke-dasharray="4 3"/>`+t(X(v)-.7,19,v,16,'middle'));b=l+b+t(10,19,'CCr',14)+t(350,19,'mL/分',12,'end');
 save('抗凝固薬_CCrと用量',360,end+10,b)}
// 手術から逆算した休薬の日数
{const X=d=>330-d*20;let b='',y=62;const top=36;const rows=[['アスピリン','原則は継続。休薬するなら',7,0],['チカグレロル','',3,5],['クロピドグレル','',5,14],['プラスグレル','',7,14],['ワルファリン','3日前からでよい場合もある',5,0]];
 for(const [n,s,g,d] of rows){b+=t(10,y,n,14)+(s?t(12+n.length*14+6,y,s,11.5):'');if(d)b+=`<rect x="${X(d)}" y="${y+8}" width="${330-X(d)}" height="22" fill="${B3}"/>`+t(X(d)+6,y+24,d+'日',13);b+=`<rect x="${X(g)}" y="${y+8}" width="${330-X(g)}" height="22" fill="${B}"/>`+t(X(g)+6,y+24,g+'日',13,'start','#ffffff');y+=54}
 b+=t(10,y,'DOAC',14)+t(62,y,'腎機能と手術の出血リスクで変わる',11.5)+`<rect x="${X(4)}" y="${y+8}" width="${330-X(4)}" height="22" fill="${B2}"/><rect x="${X(2)}" y="${y+8}" width="${330-X(2)}" height="22" fill="${B}"/>`+t(X(4)+6,y+24,'4日',13)+t(X(2)+4,y+24,'1〜2日',11,'start','#ffffff');y+=36;
 b+=`<path d="M330 ${top-8} V${y}" stroke="${K}" stroke-width="2"/>`+t(352,19,'手術',14,'end');[14,7,5,3].forEach(d=>b+=t(X(d),19,d,13,'middle')+`<path d="M${X(d)} 25 v7" stroke="${K}" stroke-width="1.3"/>`);b+=`<path d="M${X(14.6)} 32 H330" stroke="${K}" stroke-width="1.3"/>`+t(X(14)+12,19,'日前',12);
 save('休薬_手術前の日数',360,y+6,b)}
