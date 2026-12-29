// 隅角の図（開放隅角と閉塞隅角）。node _隅角を描く.mjs で2枚を書き出す
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
const dir=path.dirname(fileURLToPath(import.meta.url));
const flip=s=>`<g>${s}</g><g transform="translate(240 0) scale(-1 1)">${s}</g>`;
function draw(closed){
  const sclera='<path d="M4 236 C2 200 6 168 22 142 L38 152 C26 176 24 204 28 236 Z" fill="#f4f1ee" stroke="#b9b1ac" stroke-width="1.5"/>';
  const iris=closed
    ? '<path d="M34 146 C38 118 52 100 68 104 C82 108 92 122 101 131 C95 136 86 134 78 126 C66 116 56 122 46 152 Z" fill="#a8764f" stroke="#7d5436" stroke-width="1.5"/>'
    : '<path d="M36 149 C52 142 74 136 96 130 C102 132 101 138 96 139 C78 145 62 150 46 156 Z" fill="#a8764f" stroke="#7d5436" stroke-width="1.5"/>';
  const cil='<path d="M36 152 C48 152 60 160 60 169 C58 178 44 184 32 190 C29 176 31 162 36 152 Z" fill="#dd8f82" stroke="#b5665a" stroke-width="1.5"/>';
  const zon='<path d="M58 166 L68 172 M57 172 L68 178" stroke="#b9b1ac" stroke-width="1.5"/>';
  const mesh=`<circle cx="31" cy="140" r="5.5" fill="${closed?'#9aa3ad':'#3f7f5f'}"/>`;
  const ln='fill="none" stroke="#1e5fa8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
  const flow=closed
    ? `<path d="M62 158 C68 146 70 138 68 126" ${ln} stroke-dasharray="5 6"/><path d="M61 133 L68 124 L75 133" ${ln}/>`
    : `<path d="M63 160 C78 148 92 148 106 142 C112 132 108 116 94 112 C76 110 58 120 44 132" ${ln}/><path d="M56 131 L43 133 L48 121" ${ln}/>`;
  const lens=closed?'<ellipse cx="120" cy="170" rx="54" ry="40" fill="url(#ln)" stroke="#a9a48b" stroke-width="1.5"/>':'<ellipse cx="120" cy="174" rx="54" ry="29" fill="url(#ln)" stroke="#a9a48b" stroke-width="1.5"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><linearGradient id="ln" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf9ec"/><stop offset="1" stop-color="#e6e0c4"/></linearGradient></defs>`
  +`<path d="M26 146 C44 78 78 50 120 50 C162 50 196 78 214 146 L206 158 L34 158 Z" fill="#e6f1f9"/>`
  +`<path d="M20 140 C38 66 74 36 120 36 C166 36 202 66 220 140 L206 146 C190 80 160 52 120 52 C80 52 50 80 34 146 Z" fill="#cfe3f0" stroke="#8fb0c6" stroke-width="1.5"/>`
  +flip(sclera+cil+zon)+lens+flip(iris+mesh+flow)+'</svg>';
}
fs.writeFileSync(path.join(dir,'緑内障_開放隅角.svg'),draw(false));
fs.writeFileSync(path.join(dir,'緑内障_閉塞隅角.svg'),draw(true));
