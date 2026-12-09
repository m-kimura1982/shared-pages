// 疑義解釈の検索ツール（ツール/gigi-search.html）の結果に、
// 「疑義解釈まとめで見る」と関係する加算ページへのリンクを出すための対応表を作る。
//
//   node assets/build-gigi-search-links.js          … 対応表を書き換える
//   node assets/build-gigi-search-links.js --check  … 書き換えずに突き合わせだけ見る
//
// いつ流すか：疑義解釈まとめ2026.html に問を足したとき／検索ツールのデータ（ALL_DATA）を差し替えたとき。
// 突き合わせは no ではなく「その○」＋原文の問の文の重なりで行う（no は版が上がると振り直されるため）。
// 書き込む表も no を持たず、資料名・分類・問番号・質問文の頭で引く（GIGI_SUPPLEMENTS と同じ考え方）。
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const TOOL = path.join(ROOT, 'ツール', 'gigi-search.html');
const MATOME = path.join(ROOT, '改定資料', '疑義解釈まとめ2026.html');
const BEGIN = '// ===== 疑義解釈まとめへのリンク（自動生成） =====';
const END = '// ===== ここまで自動生成 =====';
const CHECK = process.argv.includes('--check');

const norm = s => s.normalize('NFKC').replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^\p{L}\p{N}]/gu, '');
const kaiOf = s => (s.normalize('NFKC').match(/その(\d+)/) || [])[1];

const tool = fs.readFileSync(TOOL, 'utf8');
const dataLine = tool.split('\n').find(l => l.startsWith('const ALL_DATA = ['));
const ALL = JSON.parse(dataLine.slice(dataLine.indexOf('['), dataLine.lastIndexOf(']') + 1));
const r8 = ALL.filter(d => d.nendo.startsWith('令和8')).map(d => ({ d, nq: norm(d.q), kai: kaiOf(d.title) }));

const html = fs.readFileSync(MATOME, 'utf8');
const re = /<div class="qa" id="([^"]+)">([\s\S]*?)<div class="qa-src">([\s\S]*?)<\/div>/g;
const links = [];
const problems = [];
let m;
while ((m = re.exec(html))) {
  const [, id, body, src] = m;
  const kai = kaiOf(src.replace(/<[^>]+>/g, ''));
  const mq = body.match(/<span class="orig-label">問<\/span><div class="otext">([\s\S]*?)<\/div><\/div>/);
  if (!kai || !mq) { problems.push(`${id}：「その○」か原文の問が読めない`); continue; }
  const q = norm(mq[1]);
  const shingles = new Set();
  for (let i = 0; i + 20 <= q.length; i += 5) shingles.add(q.slice(i, i + 20));
  const scored = r8.filter(x => x.kai === kai).map(x => {
    let k = 0; for (const s of shingles) if (x.nq.includes(s)) k++;
    return { x, score: shingles.size ? k / shingles.size : 0 };
  }).sort((a, b) => b.score - a.score);
  if (!scored.length) { problems.push(`${id}：検索ツールに「その${kai}」の問がない`); continue; }
  const ties = scored.filter(s => s.score === scored[0].score);
  // 同じ問が医科・歯科・調剤などに重ねて載っているときは、調剤（なければベア評価料等）を選ぶ
  const pick = ties.find(s => s.x.d.bunrui === '調剤') || ties.find(s => s.x.d.bunrui === 'ベア評価料等') || ties[0];
  // まとめの原文は一部を略していることがあるので 0.3 を下限にする（下回るものは報告）
  if (pick.score < 0.3) { problems.push(`${id}：一致が弱い（${pick.score.toFixed(2)}）`); continue; }
  // 関係ページ：出典行のリンク。まとめと検索ツールはどちらも1段下のフォルダなので、改定資料/ 内の相対だけ直す
  const pages = [...src.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([, href, text]) => ({
    href: href.startsWith('../') ? href : '../改定資料/' + href, text,
  }));
  // 同じ問を重ねて載せている分類（医科など）にも同じリンクを付ける
  for (const s of ties) {
    const d = s.x.d;
    links.push({ title: d.title, bunrui: d.bunrui, mondai: String(d.mondai), qHead: d.q.slice(0, 20), id, pages });
  }
}

console.log(`疑義解釈まとめの問 ${new Set(links.map(l => l.id)).size} 問を検索ツールの ${links.length} 件に対応づけた。`);
if (problems.length) { console.log('対応づけられなかった問：'); problems.forEach(p => console.log('  ' + p)); }
if (CHECK) process.exit(problems.length ? 1 : 0);

const block = BEGIN + '\n'
  + '// node assets/build-gigi-search-links.js が書く。手で直さない。\n'
  + 'const MATOME_LINKS = ' + JSON.stringify(links) + ';\n'
  + END;
const a = tool.indexOf(BEGIN), b = tool.indexOf(END);
if (a < 0 || b < 0) { console.error('gigi-search.html に書き込む目印が見つからない'); process.exit(1); }
const eol = tool.includes('\r\n') ? '\r\n' : '\n';
const out = tool.slice(0, a) + block.replace(/\n/g, eol) + tool.slice(b + END.length);
if (out !== tool) { fs.writeFileSync(TOOL, out); console.log('gigi-search.html を書き換えた。'); }
else console.log('変更なし。');
