#!/usr/bin/env node
/**
 * check-meaning.js — 直す前と直した後で、意味が変わったおそれのある文を拾う
 *
 * 推敲や言い換えで、数字・否定・限定（だけ・のみ・以外）・義務や可否の強さ・範囲（以上・未満）
 * が消えたり増えたりした文を並べる。言い回しが変わっただけの文は出さない。
 * 考え方は nanaism/yomiyasu（MIT）の yomiyasu_diff.py の「意味が変わる恐れ」を借り、
 * このサイトのHTMLと制度の文に合わせて node で書き直した。
 *
 * 使い方：
 *   node tools-internal/check-meaning.js                      … コミット前の変更（HEAD との差）があるHTML全部
 *   node tools-internal/check-meaning.js ナレッジ/○○.html     … そのページを HEAD と比べる
 *   node tools-internal/check-meaning.js --base HEAD~3 ○○.html … 比べる版を指定
 *   node tools-internal/check-meaning.js --old 前.txt --new 後.txt … 2つのファイル（外部の推敲案など）を比べる
 *
 * 出すのは「確かめる場所」で、意味が変わったという判定ではない。直しはしない。
 * 原文を引用した箇所の変化も出るので、原文ページでは目で判断する。
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v; };
const base = opt('--base') || 'HEAD';
const oldFile = opt('--old');
const newFile = opt('--new');

// ---------- 本文の取り出し ----------
function toText(src, isHtml) {
  let s = src;
  if (isHtml) {
    s = s.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, '')
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(br|\/p|\/div|\/li|\/tr|\/h[1-6]|\/td|\/th|\/summary|\/dt|\/dd|\/label)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  }
  return s.split(/\n/).flatMap(line => line.split(/(?<=。)/))
    .map(t => t.replace(/\s+/g, ' ').trim()).filter(t => t.length >= 4);
}

// ---------- 意味に効く印 ----------
const z2h = (t) => t.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0)).replace(/，/g, ',');
const KINDS = {
  数字: (t) => (z2h(t).match(/\d[\d,.]*\s*(?:mg|g|mL|kg|%|か月|ヶ月|カ月|週間|時間|日分|日|年|月|回|点|円|枚|錠|包|本|件|人|割|倍|歳|分|剤|種類|品目|か所|号)?/g) || [])
    .map(x => x.replace(/[,\s]/g, '').replace(/[ヶカ]月/, 'か月')),
  否定: (t) => (t.replace(/なければならない|なくてはならない|ないといけない|かもしれない|に限らない|少なく|危なく|足りない/g, '')
    .match(/ない|なく|なかっ|なけれ|ません|なし|せず|ず[、。に]|不要|不可|禁止|対象外|認められない/g) || [])
    .map(x => /^(ない|なく|なかっ|なけれ|ません|なし|せず|ず.)$/.test(x) ? '打ち消し' : x),
  限定: (t) => (t.match(/だけ|のみ|しか|に限[るりら]|限られ|以外|ただし|を除[きく]|に限定|初回|1回まで|１回まで/g) || []),
  強さ: (t) => (t.replace(/できなけれ/g, 'できない').match(/できる|できない|できず|でき[、。]|可能|不可|必要|必須|望ましい|べき|てよい|でよい|てもよい|構わない|差し支えない|原則|必ず|しなければ|ことがある|場合がある|とされ|おそれ|ものとする|努める/g) || []),
  範囲: (t) => (z2h(t).match(/約|およそ|程度|以上|以下|未満|超え|超える|を超|以内|まで|ごと|につき|ずつ/g) || []),
  対象: (t) => (t.match(/がん疼痛|慢性疼痛|患者|家族|医師|薬剤師|薬局|医療機関|処方医|保険医|事務/g) || []),
};

function count(list) { const m = new Map(); for (const x of list) m.set(x, (m.get(x) || 0) + 1); return m; }
function diffKinds(a, b) {
  const out = [];
  for (const [k, f] of Object.entries(KINDS)) {
    const ca = count(f(a)), cb = count(f(b));
    const lost = [], added = [];
    for (const [w, n] of ca) { const d = n - (cb.get(w) || 0); for (let i = 0; i < d; i++) lost.push(w); }
    for (const [w, n] of cb) { const d = n - (ca.get(w) || 0); for (let i = 0; i < d; i++) added.push(w); }
    if (lost.length || added.length) out.push({ k, lost, added });
  }
  return out;
}

// ---------- 文の対応づけ ----------
function lcsOps(a, b) {
  const n = a.length, m = b.length;
  const dp = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
  const hunks = []; let i = 0, j = 0, cur = null;
  const flush = () => { if (cur && (cur.del.length || cur.ins.length)) hunks.push(cur); cur = null; };
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) { flush(); i++; j++; }
    else { cur = cur || { del: [], ins: [] };
      if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) cur.ins.push(b[j++]); else cur.del.push(a[i++]); }
  }
  flush();
  return hunks;
}
function bigrams(t) { const s = new Set(); for (let i = 0; i < t.length - 1; i++) s.add(t.slice(i, i + 2)); return s; }
function sim(a, b) { const A = bigrams(a), B = bigrams(b); let c = 0; for (const x of A) if (B.has(x)) c++; return (2 * c) / (A.size + B.size || 1); }

function compare(oldText, newText) {
  const findings = [];
  for (const h of lcsOps(oldText, newText)) {
    const used = new Set();
    for (const d of h.del) {
      let best = -1, bs = 0;
      h.ins.forEach((s, k) => { if (used.has(k)) return; const v = sim(d, s); if (v > bs) { bs = v; best = k; } });
      if (best >= 0 && bs >= 0.35) {
        used.add(best);
        const ks = diffKinds(d, h.ins[best]);
        if (ks.length) findings.push({ type: '変わった文', before: d, after: h.ins[best], ks });
      } else {
        const ks = diffKinds(d, '');
        if (ks.some(x => x.k !== '対象')) findings.push({ type: '消えた文', before: d, ks });
      }
    }
  }
  return findings;
}

// ---------- 出力 ----------
function report(label, findings) {
  if (!findings.length) return 0;
  console.log(`\n■ ${label}（${findings.length}件）`);
  for (const f of findings) {
    console.log(`  [${f.type}] ${f.ks.map(x => `${x.k}：${x.lost.length ? '消えた「' + x.lost.join('」「') + '」' : ''}${x.lost.length && x.added.length ? '／' : ''}${x.added.length ? '増えた「' + x.added.join('」「') + '」' : ''}`).join('　')}`);
    console.log(`     前：${f.before.slice(0, 160)}`);
    if (f.after) console.log(`     後：${f.after.slice(0, 160)}`);
  }
  return findings.length;
}

function git(...a) { return execFileSync('git', ['-c', 'core.quotepath=false', ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] }); }

let total = 0;
if (oldFile && newFile) {
  const isHtml = (p) => /\.html?$/i.test(p);
  total += report(`${oldFile} → ${newFile}`, compare(toText(fs.readFileSync(oldFile, 'utf8'), isHtml(oldFile)), toText(fs.readFileSync(newFile, 'utf8'), isHtml(newFile))));
} else {
  let files = args;
  // 何も指定しなければ公開ページだけ（draft/・private/・消したファイルは外す）
  if (!files.length) files = git('diff', '--name-only', base, '--', '*.html').split('\n')
    .filter(f => f && !/^(private|draft|tools-internal)\//.test(f) && fs.existsSync(path.join(ROOT, f)));
  for (const f of files) {
    const rel = path.relative(ROOT, path.resolve(f)).replace(/\\/g, '/');
    if (!fs.existsSync(path.join(ROOT, rel))) continue;
    let before = '';
    try { before = git('show', `${base}:${rel}`); } catch { continue; } // 新しいファイルは比べる相手がない
    const after = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    total += report(rel, compare(toText(before, true), toText(after, true)));
  }
}
console.log(total ? `\n確かめる場所 ${total}件。意味が変わっていなければ問題なし（引用した原文の変化も出る）。` : '意味に効く語（数字・否定・限定・強さ・範囲・対象）の変化はなし。');
