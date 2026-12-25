/*
 * OTC類似薬 対象品目の一覧表：CSVの読み込み・突き合わせ・Excelの組み立て
 *
 * 読むデータ（どれも先に読み込んでおく）
 *   data-otc2027.js   … 対象医薬品リスト（厚労省の別添1〜3から自動生成。毎年4月の更新で流し直す）
 *   data-otc-groups.js … 成分の系統分け（手で直す。未分類は tools-internal/check-otc-groups.js で出る）
 *   xlsx-mini.js      … Excel を作る部品
 *
 * 毎年のリスト更新で変わりうる文言（基準のリスト名・施行日・全品目共通の「対象外となる場合」）は
 * この先頭の LIST と EXCEPTIONS にまとめてある。
 *
 * ブラウザでは window.OtcList、node では module.exports（検算：tools-internal/test-otc-list.js）。
 */
(function (root) {
  'use strict';

  var LIST = {
    source: '令和8年9月30日事務連絡「一部保険外療養の対象医薬品等について」別添1〜3',
    short: '令和8年9月30日事務連絡',
    start: '2027年3月1日'
  };

  // 全品目に共通する「一部保険外療養の対象外となる場合」（通知では「対象とならない場合」）。
  // 医療機関に渡すExcelと印刷に載るので敬体で書く。出典：ナレッジ/OTC類似薬_対象の薬と料金がかからない場合.html
  // [分類, 対象外となる（特別の料金がかからない）, 対象となる主な例]
  var EXCEPTIONS = [
    ['年齢', '18歳の年度末（18歳になった年度の3月31日）までの患者。処方した日で判断します', ''],
    ['生活保護', '生活保護受給者', ''],
    ['公費', '国の公費負担医療として処方した場合（例：自立支援医療、結核、原爆被爆者の医療）', '地方単独の公費負担医療（ひとり親家庭・重度心身障害者の医療費助成など）。国の公費の対象者でも、その公費の対象外の症状への処方'],
    ['妊婦・授乳婦', '「対象成分の一覧」の「妊婦」「授乳婦」欄が「対象外（―）」の成分を、妊婦（妊娠している可能性がある人を含む）・授乳婦に処方した場合', '欄が「対象（○）」の成分'],
    ['効能・効果', '「対象成分の一覧」の「対象外となる効能・効果」（OTC医薬品にない効能・効果）を目的にした処方', 'それ以外の効能・効果での処方'],
    ['がん患者', 'がんの治療中に、がんやその治療に関連して生じた状態に対して処方した場合（副作用への支持療法、緩和ケアを含む）。白血病・悪性リンパ腫など、診断名に「がん」と付かない悪性腫瘍も含みます', 'がん治療と関係の薄い症状（花粉症・水虫など）や、がん治療に伴わない一般的な症状（便秘・風邪・腰痛など）。治療終了後・経過観察中・再発疑いで精査中の処方。前がん病変や「がん疑い」の段階'],
    ['難病患者', '指定難病（医療費助成の対象かどうかを問いません）と、それに付随して起きた傷病の治療。小児慢性特定疾病（18歳から20歳までの人）も同じです。確認は受給者証・登録者証で行います（2027年度末までは、支給認定しない旨の通知書・臨床調査個人票などでも可。紹介状や診療録の記載は使えません）', '指定難病とそれに付随する傷病以外の治療'],
    ['長期使用（内服薬）', '6か月程度以上にわたって症状の持続・反復と継続使用が確認でき、通年（おおむね50週）で使うことが医療上必要と医師が認めた場合', '使用実績が6か月に満たないうち。半年以内に治療が終わる見込み。頓服。季節性アレルギー性鼻炎など毎年決まった時期だけ使う場合'],
    ['長期使用（外用薬）', 'アトピー性皮膚炎へのヘパリン類似物質・尿素の通年使用、通年性のアレルギー性結膜炎などへの点眼薬の通年使用（どちらも医師の指示で毎日使う場合）。アトピー性皮膚炎のプロアクティブ療法で通年使うステロイド外用薬。鎮痛消炎外用薬と、皮膚保湿剤・皮膚保護剤・角化症治療剤には2028年度末までの経過措置があります（条件は厳格です）', '上記以外のステロイド外用薬、抗真菌外用薬、消毒薬など。症状が出たときだけ使う場合'],
    ['処置等の一環', '侵襲を伴う検査（生検・穿刺など）・処置・手術（歯科を含む）と同じ日に新たに処方した場合で、その検査等が主な原因で生じた症状への疼痛管理や感染予防など（14日分まで）', '処置等の前からあった症状や、けが・病気そのものによる症状への処方（例：捻挫をギプスシーネで固定した患者の、捻挫の痛みへの鎮痛薬）。14日分を超える処方や追加の処方。検査のために前もって処方する薬（大腸内視鏡の前の下剤など）'],
    ['入院', '入院中（退院時を含む）の処方', '入院中の患者が他の医療機関を受診したときの、その医療機関での処方。在宅患者・施設入所者への処方']
  ];
  // 現場で誤解されやすい点（「ご案内」と画面で強調する）
  var PITFALLS = [
    '地方単独の公費負担医療（ひとり親家庭・重度心身障害者の医療費助成など）は対象外になりません。対象外になるのは国の公費負担医療です。',
    '長期使用は、6か月程度以上の使用実績が必要です。季節性アレルギー性鼻炎など毎年決まった時期だけ使う場合や、頓服は対象外になりません。',
    '処置等の一環は、処置等と同じ日に新たに処方した場合で14日分までです。処置等の前からあった症状（捻挫の痛みなど）への処方は対象外になりません。'
  ];
  // 医療機関での対応
  var STEPS = [
    '対象の成分を処方するときは、「対象成分の一覧」と、下の「対象外となる場合」の表で、対象外に当たるかを判断します。',
    '処方箋の「一部保険外療養」欄に、薬ごとに記載します（○＝対象、―＝対象外）。',
    '記載がない場合は、薬局から疑義照会することがあります。'
  ];
  var MARK_OUT = '対象外（―）', MARK_IN = '対象（○）';
  var NONE = '該当なし（どの効能・効果でも対象）';
  var OFF_HEAD = '対象外となる効能・効果\n（OTC医薬品にない効能・効果。この目的で処方すれば対象外）';

  var YJ_RE = /^[0-9]{4}[0-9A-Z]{3}[A-Z][0-9]{3}[0-9A-Z]$/;
  function nfkc(s) { return String(s == null ? '' : s).normalize('NFKC'); }
  function route(d) { return +d.yj.charAt(4) <= 3 ? '内服' : '外用'; }

  // ---- CSV ----
  function decode(buf) {
    var u8 = new Uint8Array(buf);
    if (u8[0] === 0xEF && u8[1] === 0xBB && u8[2] === 0xBF) return new TextDecoder('utf-8').decode(u8.subarray(3));
    try { return new TextDecoder('utf-8', { fatal: true }).decode(u8); }
    catch (e) { return new TextDecoder('shift_jis').decode(u8); }
  }
  function parseCsv(text) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ',') { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(f); rows.push(row); row = []; f = '';
      } else f += c;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (x) { return x.trim() !== ''; }); });
  }

  // 見出しから YJコード・品名・在庫数の列を探す。見出しで見つからなければ、YJコードの形をした値が多い列を使う
  function readCsv(text) {
    var rows = parseCsv(text);
    if (!rows.length) return { error: 'CSVが空です。' };
    var head = rows[0].map(function (h) { return nfkc(h).replace(/\s/g, ''); });
    var find = function (re) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return -1; };
    var yj = find(/^(YJ|YJコード|個別医薬品コード)$/i), name = find(/^(商品名|医薬品名|品名|薬品名)$/), stock = find(/^在庫数$/);
    var body = rows.slice(1);
    if (yj < 0) {
      var best = -1, bestN = 0;
      for (var c = 0; c < (rows[0] || []).length; c++) {
        var n = rows.reduce(function (k, r) { return k + (YJ_RE.test(nfkc(r[c]).trim()) ? 1 : 0); }, 0);
        if (n > bestN) { best = c; bestN = n; }
      }
      if (best < 0) return { error: 'YJコードの列が見つかりません。採用品の一覧か在庫の一覧のCSVを選んでください。' };
      yj = best;
      if (YJ_RE.test(nfkc(rows[0][yj]).trim())) body = rows;   // 見出し行がないCSV
    }
    var seen = {}, items = [];
    body.forEach(function (r) {
      var code = nfkc(r[yj]).trim().toUpperCase();
      if (!code || seen[code]) {
        if (seen[code] && stock >= 0) seen[code].stock += parseFloat(r[stock]) || 0;   // 同じYJが2行あれば在庫は足す
        return;
      }
      var it = { yj: code, name: name >= 0 ? r[name] : '', stock: stock >= 0 ? (parseFloat(r[stock]) || 0) : null };
      seen[code] = it; items.push(it);
    });
    return { items: items, hasStock: stock >= 0, total: items.length };
  }

  // ---- 調剤の記録（在庫変動履歴など） ----
  // 調剤で出した記録だけを品目ごとに数える。必要な列：YJコード・日時・区分（「処方」「調剤」の行を数える）・変動量
  // 戻り値 { byYj: { YJ: { n:回数, q:量, last:'YYYY-MM-DD' } }, from, to, rows }
  function readHistory(text) {
    var rows = parseCsv(text);
    if (rows.length < 2) return { error: 'CSVが空です。' };
    var head = rows[0].map(function (h) { return nfkc(h).replace(/\s/g, ''); });
    var find = function (re) { for (var i = 0; i < head.length; i++) if (re.test(head[i])) return i; return -1; };
    var yj = find(/^(YJ|YJコード|個別医薬品コード)$/i), date = find(/日時|日付|年月日/), kind = find(/^在庫変動区分$|^区分$|^変動区分$/),
      detail = find(/区分詳細/), qty = find(/^在庫変動量$/);
    if (qty < 0) qty = find(/変動量|使用量|調剤量/);
    if (yj < 0 || date < 0 || (kind < 0 && detail < 0)) return { error: '調剤の記録として読めません。YJコード・日時・在庫変動区分の列がある「在庫変動履歴」のCSVを選んでください。' };
    var byYj = {}, from = '', to = '', n = 0;
    rows.slice(1).forEach(function (r) {
      var k = (kind >= 0 ? nfkc(r[kind]) : '') + '/' + (detail >= 0 ? nfkc(r[detail]) : '');
      if (!/処方|調剤/.test(k)) return;
      var code = nfkc(r[yj]).trim().toUpperCase(), d = nfkc(r[date]).trim().slice(0, 10).replace(/\//g, '-');
      if (!code || !/^\d{4}-\d{1,2}-\d{1,2}$/.test(d)) return;
      var x = byYj[code] = byYj[code] || { n: 0, q: 0, last: '' };
      x.n++; x.q += Math.abs(parseFloat(r[qty]) || 0); n++;
      if (d > x.last) x.last = d;
      if (!from || d < from) from = d;
      if (d > to) to = d;
    });
    if (!n) return { error: 'このCSVには調剤の記録（区分が「処方」「調剤」の行）がありません。' };
    return { byYj: byYj, from: from, to: to, rows: n };
  }
  function md(d) { var p = d.split('-'); return +p[1] + '月' + +p[2] + '日'; }
  function period(h) { var p = h.from.split('-'), q = h.to.split('-'); return (p[0] !== q[0] ? p[0] + '年' : '') + md(h.from) + '〜' + (p[0] !== q[0] ? q[0] + '年' : '') + md(h.to); }
  function ingKey(d) { return d.ingredient + '|' + d.yj.slice(0, 3) + '|' + route(d); }

  // ---- 突き合わせ ----
  function data() { return root.OTC_DATA || []; }
  // 品名と規格が同じでメーカーだけ違う品目（局方品のオリブ油・白色ワセリンなど）は、品名にメーカー名を添えて見分ける
  var dupKeys = null;
  function dispName(d) {
    if (!dupKeys) {
      var cnt = {};
      data().forEach(function (x) { var k = x.name + '|' + x.spec; cnt[k] = (cnt[k] || 0) + 1; });
      dupKeys = cnt;
    }
    return dupKeys[d.name + '|' + d.spec] > 1 ? nfkc(d.name) + '（' + (d.maker ? nfkc(d.maker) : 'メーカー名なし') + '）' : nfkc(d.name);
  }
  function index() {
    var byYj = {}, byCode = {};
    data().forEach(function (d) { byYj[d.yj] = d; if (!byCode[d.code]) byCode[d.code] = d; });
    return { byYj: byYj, byCode: byCode };
  }

  // 対象品目を選ぶ。csv が無ければ全品目
  //   opt: { csv, excludeZero, route:'all'|'内服'|'外用', q, hist（調剤の記録）, usedOnly（記録の期間に調剤のない成分を除く） }
  function select(opt) {
    var list;
    if (opt.csv) {
      var ix = index(), used = {};
      list = [];
      opt.csv.items.forEach(function (it) {
        var d = ix.byYj[it.yj] || ix.byCode[it.yj];
        if (!d || used[d.yj]) return;
        if (opt.excludeZero && opt.csv.hasStock && !(it.stock > 0)) return;
        used[d.yj] = 1;
        list.push(d);
      });
    } else list = data().slice();
    if (opt.usedOnly && opt.hist) {
      var used = {};
      data().forEach(function (d) { if (opt.hist.byYj[d.yj]) used[ingKey(d)] = 1; });
      list = list.filter(function (d) { return used[ingKey(d)]; });
    }
    if (opt.route && opt.route !== 'all') list = list.filter(function (d) { return route(d) === opt.route; });
    if (opt.q) {
      var q = nfkc(opt.q).toLowerCase().replace(/\s/g, '');
      list = list.filter(function (d) { return (nfkc(d.name) + nfkc(d.ingredient)).toLowerCase().indexOf(q) >= 0; });
    }
    return list;
  }

  // 系統 → 成分（薬効分類3桁・内服／外用が同じもの）→ 品目 の入れ子にする
  function groupBy(list) {
    var G = root.OTC_GROUPS, map = {};
    list.forEach(function (d) {
      var g = G.of(d), k = d.ingredient + '|' + d.yj.slice(0, 3) + '|' + route(d);
      var grp = map[g] = map[g] || {};
      var ing = grp[k] = grp[k] || { ingredient: d.ingredient, route: route(d), off: d.off || [], preg: !!d.preg, lact: !!d.lact, items: [] };
      ing.items.push(d);
    });
    var coll = typeof Intl !== 'undefined' ? new Intl.Collator('ja') : null;
    var cmp = function (a, b) { return coll ? coll.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); };
    return G.GROUPS.filter(function (g) { return map[g]; }).map(function (g) {
      var ings = Object.keys(map[g]).map(function (k) { return map[g][k]; });
      ings.sort(function (a, b) { return cmp(nfkc(a.ingredient), nfkc(b.ingredient)) || cmp(a.route, b.route); });
      ings.forEach(function (i) { i.items.sort(function (a, b) { return cmp(nfkc(a.name), nfkc(b.name)); }); });
      return { name: g, ingredients: ings };
    });
  }

  // ---- 剤形と主な商品名（品名から取り出す。メーカー違いは1行にまとめて見せるため） ----
  // [品名に含まれる語（正規表現）, 表示する剤形]。上から順に当てるので、長い語・特定の語を先に置く。
  // 「ゲル」は「ナパゲルン」のような商品名の一部と区別するため、後ろに「ン」が続くものを除き、ローション・クリーム・軟膏より後に置く
  var FORM_WORDS = [
    ['ODフィルム', 'OD錠'], ['OD錠', 'OD錠'], ['チュアブル錠', 'チュアブル錠'], ['舌下錠', '舌下錠'], ['腟錠', '腟錠'], ['錠', '錠'],
    ['カプセル', 'カプセル'], ['ドライシロップ', 'ドライシロップ'], ['DS', 'ドライシロップ'], ['シロップ用', 'ドライシロップ'], ['シロップ', 'シロップ'],
    ['細粒', '細粒'], ['顆粒', '顆粒'], ['散', '散'], ['内用液', '内用液'],
    ['テープ', 'テープ'], ['パップ', 'パップ'], ['ハップ', 'パップ'], ['シップ', 'パップ'], ['貼付剤', '貼付剤'],
    ['ゾル', '液'], ['フォーム', 'フォーム'], ['クリーム', 'クリーム'], ['軟膏', '軟膏'], ['ローション', 'ローション'], ['ゲル(?!ン)', 'ゲル'],
    ['噴霧液', 'スプレー'], ['スプレー', 'スプレー'], ['エアゾール', 'スプレー'], ['点眼液', '点眼液'], ['点鼻液', '点鼻液'],
    ['坐剤', '坐剤'], ['坐薬', '坐剤'], ['ガーグル', 'うがい液'], ['うがい液', 'うがい液'], ['外用液', '液'], ['液', '液']
  ].map(function (w) { return [new RegExp(w[0]), w[1]]; });
  var FORM_ORDER = ['錠', 'OD錠', 'チュアブル錠', '舌下錠', 'カプセル', '散', '細粒', '顆粒', '原末', 'ドライシロップ', 'シロップ', '内用液', '液',
    'テープ', 'パップ', '貼付剤', '軟膏', 'クリーム', 'ゲル', 'ローション', 'フォーム', 'スプレー', '点眼液', '点鼻液', 'うがい液', '坐剤', '腟錠'];
  // 規格の末尾から量と単位を取る（「60mg1錠」→1・錠、「10mL」→10・mL、「2.04mg4mL1瓶」→1・瓶）
  function qtyUnit(d) {
    var m = nfkc(d.spec).match(/([0-9.]+)([^0-9.%]+)$/);
    return m ? { q: parseFloat(m[1]) || 1, u: m[2] } : { q: 1, u: '' };
  }
  function formOf(d) {
    var nm = nfkc(d.name).replace(/「[^」]*」/g, '');
    for (var i = 0; i < FORM_WORDS.length; i++) if (FORM_WORDS[i][0].test(nm)) return FORM_WORDS[i][1] === '液' && route(d) === '内服' ? '内用液' : FORM_WORDS[i][1];   // 内服の「〜液」は外用の液と分けて「内用液」
    var u = qtyUnit(d).u;
    if (route(d) === '内服') return u === 'g' ? '原末' : u === 'mL' ? '液' : '';
    return u === 'mL' ? '液' : '';
  }
  // 成分の行に出す剤形（例：「錠・細粒」）。テープかパップがあれば、一般名の「貼付剤」は重ねて出さない
  function forms(ing) {
    var has = {};
    ing.items.forEach(function (d) { var f = formOf(d); if (f) has[f] = 1; });
    if (has['テープ'] || has['パップ']) delete has['貼付剤'];
    return FORM_ORDER.filter(function (f) { return has[f]; }).join('・');
  }
  // 品名から商品名の部分だけを取る（「ロキソニン錠60mg」→ロキソニン、「MS温シップ「タイホウ」」→MS温シップ）
  function stem(d) {
    var nm = nfkc(d.name).replace(/「[^」]*」.*$/, '').replace(/[（(][^）)]*[）)]/g, '').replace(/^[0-9.]+(w\/v|v\/v)?%/i, '').trim();
    var cut = nm.length;
    FORM_WORDS.forEach(function (w) { if (w[0].source === 'シップ') return; var m = nm.match(w[0]); if (m && m.index > 0 && m.index < cut) cut = m.index; });   // 「MS温シップ」の「シップ」は商品名の一部として残す
    var m = nm.match(/[0-9]/); if (m && m.index > 0 && m.index < cut) cut = m.index;
    var s = nm.slice(0, cut).replace(/[\s・]+$/, '');
    return s;
  }
  function brandOk(d, s) { var name = nfkc(d.ingredient); return s && name.indexOf(s) < 0 && s.indexOf(name.slice(0, 4)) < 0; }
  // 主な商品名（3つまで）
  //   採用品のCSVを読み込んでいれば、その成分の採用品の名前を、調剤回数の多い順（記録がなければ薬価の高い順）に出す。
  //   採用品が一般名の品目だけのとき、またはCSVがないときは、対象医薬品リストの「」の付かない品名（先発品など）を薬価の高い順に出す
  var brandCache = null;
  function master(ing) {
    if (!brandCache) {
      brandCache = {};
      data().forEach(function (d) {
        if (/「/.test(nfkc(d.name))) return;
        var s = stem(d);
        if (!brandOk(d, s)) return;
        var b = brandCache[ingKey(d)] = brandCache[ingKey(d)] || {};
        b[s] = Math.max(b[s] || 0, d.a);
      });
    }
    var b = brandCache[ingKey(ing.items[0])] || {};
    return Object.keys(b).sort(function (x, y) { return b[y] - b[x]; }).slice(0, 3);
  }
  function brands(ing, opt) {
    opt = opt || {};
    if (opt.csv) {
      var sc = {}, h = opt.hist && opt.hist.byYj;
      ing.items.forEach(function (d) {
        var s = stem(d);
        if (!brandOk(d, s)) return;
        var v = h ? (h[d.yj] ? h[d.yj].n : 0) * 1000 + d.a : d.a;
        sc[s] = Math.max(sc[s] || 0, v);
      });
      var own = Object.keys(sc).sort(function (x, y) { return sc[y] - sc[x]; }).slice(0, 3);
      if (own.length) return own;
    }
    return master(ing);
  }

  // ---- 料金の目安（この薬だけを処方した場合） ----
  var EPS = 1e-9;
  function round10(x) { return x <= 0 ? 0 : Math.max(10, Math.round((x + EPS) / 10) * 10); }   // calc2027.js の special10 と同じ
  function range(a, b) { a = round10(a); b = round10(b); return a === b ? a + '円' : a + '〜' + b + '円'; }
  function perRange(lo, hi, u) { var f = function (x) { return (Math.round(x * 100) / 100).toString(); }; return '1' + u + 'あたり ' + (Math.abs(lo - hi) < 0.005 ? f(lo) : f(lo) + '〜' + f(hi)) + '円'; }
  // groups（groupBy の結果）から、内服は日数ごと、外用は量ごとの目安を作る
  function fees(groups) {
    var D = root.OTC_DOSE || { DAYS: [], ORAL: {}, TOPICAL: {} }, oral = [], topical = {}, topOrder = [];
    var skip = D.SKIP_GROUPS || [];
    groups.forEach(function (g) { g.ingredients.forEach(function (ing) {
      var label = ingLabel(ing, groups);
      if (skip.indexOf(g.name) >= 0) return;
      if (ing.route === '内服') {
        var dose = D.ORAL[nfkc(ing.ingredient)];
        if (!dose) return;
        var pick = function (arr) { return arr.filter(function (d) { return nfkc(d.spec) === dose.spec; }); };
        var its = pick(ing.items);
        if (!its.length) its = pick(data().filter(function (d) { return d.ingredient === ing.ingredient && route(d) === '内服'; }));
        if (!its.length) return;
        var as = its.map(function (d) { return d.a; }), lo = Math.min.apply(null, as), hi = Math.max.apply(null, as);
        oral.push({ ing: label, dose: dose.label, cells: D.DAYS.map(function (n) { return range(lo * dose.perDay * n, hi * dose.perDay * n); }) });
        return;
      }
      var byU = {};
      ing.items.forEach(function (d) {
        var qu = qtyUnit(d), f = formOf(d), patch = /^(テープ|パップ|貼付剤)$/.test(f);
        // 単位だけで振り分けると、口腔用の貼付剤（錠）が坐剤の表に、g単位のパップ剤が塗り薬の表に入るので、剤形で分ける
        var key = (f === '点眼液' || f === '点鼻液') && qu.u === 'mL' ? '点眼mL' : patch && qu.u === 'g' ? '貼付g' : patch && (qu.u === '錠' || qu.u === '個') ? '貼付錠' : qu.u;
        var t = D.TOPICAL[key];
        if (!t) return;
        var k = t.head, x = byU[k] = byU[k] || { t: t, u: qu.u, per: [], items: [] };
        x.per.push(d.a / qu.q); x.items.push(d);
      });
      Object.keys(byU).forEach(function (k) {
        var x = byU[k], lo = Math.min.apply(null, x.per), hi = Math.max.apply(null, x.per);
        if (hi * x.t.amounts[x.t.amounts.length - 1] < (D.MIN_YEN || 0)) return;   // いちばん多い量でも数十円にならない薬（消毒薬・基剤など）は載せない
        if (!topical[k]) { topical[k] = { head: k, amounts: x.t.amounts, unit: x.t.head.replace(/^.*（(.*)）$/, '$1'), rows: [] }; topOrder.push(k); }
        topical[k].rows.push({ ing: label, forms: forms({ items: x.items }), per: perRange(lo, hi, x.u === '瓶' ? '本' : x.u === '錠' && x.t !== D.TOPICAL['貼付錠'] ? '個' : x.u),
          cells: x.t.amounts.map(function (n) { return range(lo * n, hi * n); }) });
      });
    }); });
    var heads = []; Object.keys(D.TOPICAL).forEach(function (u) { if (heads.indexOf(D.TOPICAL[u].head) < 0) heads.push(D.TOPICAL[u].head); });
    topOrder.sort(function (a, b) { return heads.indexOf(a) - heads.indexOf(b); });
    return { days: D.DAYS, oral: oral, topical: topOrder.map(function (k) { return topical[k]; }) };
  }
  var FEE_NOTES = [
    'あくまで目安です。この薬だけを処方した場合の額で、実際は同じ処方箋の対象薬をすべて合算してから10円単位に丸めます。そのため、この表の金額を足し合わせても実際の額にはなりません。',
    '保険の一部負担金（3割負担など）とは別に、患者が支払う額です。',
    '「20〜30円」のような幅は、同じ成分でも品目（メーカー）ごとに薬価が違うためです。薬価は対象医薬品リストの時点のもので、薬価改定で変わります。',
    '消費税は含めていません。2026年12月25日に閣議決定された税制改正の大綱で非課税とされています。対象外となる場合（18歳の年度末まで・国の公費など）に当たれば、特別の料金はかかりません。'
  ];

  // 同じ成分に内服と外用があるときだけ、成分名に（内服）（外用）を付ける
  // 同じ成分名の行が2つ以上あるときは、（内服）（外用）や（腟）（皮膚）を付けて見分けられるようにする
  function isVaginal(ing) { return ing.items.every(function (d) { return /腟/.test(nfkc(d.name)); }); }
  function ingLabel(ing, groups) {
    var sib = [];
    groups.forEach(function (g) { g.ingredients.forEach(function (i) { if (i !== ing && i.ingredient === ing.ingredient) sib.push(i); }); });
    var tag = [];
    if (sib.some(function (i) { return i.route !== ing.route; })) tag.push(ing.route);
    var same = sib.filter(function (i) { return i.route === ing.route; });
    if (same.length) {
      if (isVaginal(ing)) tag.push('腟');
      else if (same.some(isVaginal)) tag.push('皮膚');
      else tag.push(forms(ing));
    }
    return nfkc(ing.ingredient) + (tag.length ? '（' + tag.join('・') + '）' : '');
  }

  // ---- Excel ----
  function today() { var d = new Date(); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
  var collator = typeof Intl !== 'undefined' ? new Intl.Collator('ja') : null;
  function cmpJa(a, b) { a = nfkc(a); b = nfkc(b); return collator ? collator.compare(a, b) : (a < b ? -1 : a > b ? 1 : 0); }
  function yen(x) { return (Math.round(x * 100) / 100).toFixed(2); }

  // 対象リストにあるが、読み込んだCSVに無い品目（採用していない対象品目）。区分の絞り込みだけ効かせる
  function notAdopted(opt) {
    if (!opt.csv) return [];
    var ix = index(), has = {};
    opt.csv.items.forEach(function (it) { var d = ix.byYj[it.yj] || ix.byCode[it.yj]; if (d) has[d.yj] = 1; });
    return data().filter(function (d) { return !has[d.yj] && (!opt.route || opt.route === 'all' || route(d) === opt.route); });
  }

  // 医療機関に渡すExcel。シートは「ご案内」「対象成分の一覧」「料金の目安」（選んだときだけ）「商品名順の一覧」
  // シートの名前は各シートの題名にそろえる（印刷した紙でも、画面下のタブでも同じ名前で探せるように）
  // opt: { csv, hist, from（作成した薬局名）, withPrice（料金の目安を入れる） }
  function buildBook(list, opt) {
    var groups = groupBy(list);
    var nIng = groups.reduce(function (n, g) { return n + g.ingredients.length; }, 0);
    var scope = opt.usedOnly && opt.hist ? '当薬局で' + period(opt.hist) + 'に調剤した対象の ' + nIng + ' 成分'
      : opt.csv ? '当薬局の採用品のうち対象の ' + nIng + ' 成分' : '対象医薬品リストの全 ' + nIng + ' 成分';
    var meta = LIST.start + '施行／対象医薬品リスト：' + LIST.short + '／' + scope + (opt.from ? '／作成：' + opt.from : '') + '／' + today();
    var mark = function (on) { return { v: on ? MARK_OUT : MARK_IN, s: on ? 'markOut' : 'markIn' }; };
    var sheets = [];
    var blank = function (n, st) { var r = []; for (var i = 0; i < n; i++) r.push({ v: '', s: st }); return r; };

    // 1枚目：ご案内（制度の概要・医療機関での対応・対象外となる場合）
    // 重要度で見た目を分ける：医療機関での対応＝青い囲み、誤解されやすい点＝グレーの囲み、対象外となる場合＝引いて使う表
    var s0 = [], m0 = [], h0 = {};
    var line = function (cell, h) { s0.push([cell]); m0.push('A' + s0.length + ':C' + s0.length); if (h) h0[s0.length] = h; };
    var gap = function () { s0.push([]); h0[s0.length] = 10; };
    line({ v: 'OTC類似薬（一部保険外療養）のご案内', s: 'title' }, 30);
    line({ v: meta, s: 'note' });
    gap();
    line({ v: LIST.start + 'から、対象医薬品リストに載っている医療用医薬品（OTC類似薬）を処方すると、原則として、患者は通常の一部負担金とは別に「特別の料金」（薬価の4分の1）を支払います。これを「一部保険外療養」といいます。ただし、下の「対象外となる場合」に当たるときは、特別の料金はかかりません。' +
      (opt.csv || opt.hist ? '\nこの資料は当薬局で扱う薬から作成しています。ここにない薬も、厚生労働省の「対象医薬品リスト」に載っていれば対象です。' : ''), s: 'lead' });
    gap();
    line({ v: '医療機関での対応', s: 'boxHead' }, 24);
    STEPS.forEach(function (t, i) { line({ v: (i + 1) + '. ' + t, s: 'box' }); });
    gap();
    line({ v: '誤解されやすい点', s: 'gboxHead' }, 24);
    PITFALLS.forEach(function (t) { line({ v: '・' + t, s: 'gbox' }); });
    gap();
    line({ v: '一部保険外療養の対象外となる場合（全品目に共通）', s: 'sec' }, 24);
    s0.push([{ v: '分類', s: 'head' }, { v: '対象外となる（特別の料金がかからない）', s: 'head' }, { v: '対象となる主な例', s: 'head' }]);
    EXCEPTIONS.forEach(function (e) { s0.push([{ v: e[0], s: 'bold' }, { v: e[1], s: 'text' }, { v: e[2] || '―', s: e[2] ? 'text' : 'dash' }]); });
    line({ v: '判断は処方医が行います。詳しい要件は厚生労働省の通知・事務連絡をご確認ください。出典：' + LIST.source + '、「OTC類似薬の保険給付の見直しの実施について」ほか', s: 'note' });
    sheets.push({ name: 'ご案内', cols: [20, 60, 52], rows: s0, merges: m0, landscape: true, onePage: true, heights: h0 });

    // 2枚目：対象成分の一覧（医師向け）。メーカー違いは1行にまとめる
    var s1 = [
      [{ v: 'OTC類似薬（一部保険外療養）の対象成分の一覧', s: 'title' }],
      [{ v: meta, s: 'note' }],
      [{ v: 'この一覧に載せた成分の薬は、原則として一部保険外療養の対象です。次のときは対象外になります。\n　①「対象外となる効能・効果」欄の効能・効果を目的とした処方\n　②「妊婦」欄が「' + MARK_OUT + '」の成分を妊婦に、「授乳婦」欄が「' + MARK_OUT + '」の成分を授乳婦に処方した場合\n　③18歳の年度末まで・生活保護・国の公費・がん・難病・長期使用・処置等の一環・入院中の場合\n　　（条件は「ご案内」の「対象外となる場合」をご参照ください）' +
        '\n\n「妊婦」「授乳婦」欄の見方：' + MARK_IN + '＝妊婦・授乳婦への処方でも特別の料金がかかる／' + MARK_OUT + '＝特別の料金はかからない\n処方箋の○・―は処方ごとに医師が記載するもので、この欄は妊婦・授乳婦に処方したときの扱いを示します。' +
        (opt.usedOnly && opt.hist ? '\n\nこの一覧は当薬局で' + period(opt.hist) + 'に調剤した成分から作成しています。ほかの薬も、対象医薬品リストにあれば同じく対象です。'
          : opt.csv ? '\n\nこの一覧は当薬局の採用品から作成しています。採用していない薬も、対象医薬品リストにあれば同じく対象です。' : ''), s: 'gbox' }],
      [{ v: '成分', s: 'head' }, { v: '剤形', s: 'head' }, { v: '主な商品名', s: 'head' },
        { v: OFF_HEAD, s: 'head' }, { v: '妊婦', s: 'head' }, { v: '授乳婦', s: 'head' }]
    ];
    var merges1 = ['A1:F1', 'A2:F2', 'A3:F3'];
    groups.forEach(function (g) {
      s1.push([{ v: g.name, s: 'group' }].concat(blank(5, 'group'))); merges1.push('A' + s1.length + ':F' + s1.length);
      g.ingredients.forEach(function (ing) {
        s1.push([{ v: ingLabel(ing, groups), s: 'bold' }, { v: forms(ing) || '―', s: 'text' }, { v: brands(ing, opt).join('、') || '―', s: 'text' },
          { v: ing.off.length ? ing.off.join('、') : NONE, s: ing.off.length ? 'text' : 'faint' }, mark(ing.preg), mark(ing.lact)]);
      });
    });
    sheets.push({ name: '対象成分の一覧', cols: [26, 17, 22, 48, 11, 11], rows: s1, merges: merges1, freeze: 4, printTitles: '4:4', landscape: true, heights: { 1: 30 } });

    // 3枚目（選んだときだけ）：料金の目安
    if (opt.withPrice) {
      var F = fees(groups), sf = [
        [{ v: '特別の料金の目安（この薬だけを処方した場合）', s: 'title' }],
        [{ v: '※ ' + FEE_NOTES.join('\n※ '), s: 'gbox' }]
      ], mf = ['A1:G1', 'A2:G2'];
      var hd = function (arr) { sf.push(arr.map(function (h) { return { v: h, s: 'head' }; })); };
      if (F.oral.length) {
        sf.push([{ v: '内服薬（日数ごと）', s: 'group' }].concat(blank(6, 'group'))); mf.push('A' + sf.length + ':G' + sf.length);
        hd(['成分', '計算に使った量（成人の通常用量）'].concat(F.days.map(function (n) { return n + '日分'; })));
        F.oral.forEach(function (r) { sf.push([{ v: r.ing, s: 'bold' }, { v: r.dose, s: 'text' }].concat(r.cells.map(function (c) { return { v: c, s: 'textr' }; }))); });
      }
      F.topical.forEach(function (t) {
        sf.push([{ v: '外用薬：' + t.head, s: 'group' }].concat(blank(6, 'group'))); mf.push('A' + sf.length + ':G' + sf.length);
        hd(['成分', '剤形・1単位あたり'].concat(t.amounts.map(function (n) { return n + t.unit; })));
        t.rows.forEach(function (r) { sf.push([{ v: r.ing, s: 'bold' }, { v: (r.forms ? r.forms + '\n' : '') + r.per, s: 'small' }].concat(r.cells.map(function (c) { return { v: c, s: 'textr' }; }))); });
      });
      sf.push([{ v: '内服は、1日量の決めにくい成分（原末など）を載せていません。計算に使った量は電子添文の成人の通常用量です（幅があるものはよく処方される量）。外用は消毒薬を載せていません。', s: 'note' }]); mf.push('A' + sf.length + ':G' + sf.length);
      sheets.push({ name: '料金の目安', cols: [26, 28, 11, 11, 11, 11, 11], rows: sf, merges: mf, freeze: 2, landscape: true, heights: { 1: 30 } });
    }

    // 4枚目：商品名順の一覧（五十音順・フィルタつき）
    var all = [];
    groups.forEach(function (g) { g.ingredients.forEach(function (ing) { ing.items.forEach(function (d) { all.push({ d: d, ing: ing }); }); }); });
    all.sort(function (x, y) { return cmpJa(x.d.name, y.d.name); });
    var s2 = [
      [{ v: '商品名順の一覧', s: 'title' }],
      [{ v: '品名の五十音順です。Ctrl＋Fで商品名を探せます。「妊婦」「授乳婦」欄は、' + MARK_IN + '＝妊婦・授乳婦への処方でも特別の料金がかかる、' + MARK_OUT + '＝かからない、の意味です。特別の料金の1単位あたりの額は、事務連絡の記載のとおりです。薬価は対象医薬品リストの時点のもので、薬価改定で変わります。', s: 'note' }],
      ['品名', '成分', '規格', '薬価（円）', '特別の料金\n1単位あたり（円）', OFF_HEAD, '妊婦', '授乳婦', 'YJコード'].map(function (h) { return { v: h, s: 'head' }; })
    ];
    all.forEach(function (x) {
      var d = x.d;
      s2.push([{ v: dispName(d), s: 'bold' }, { v: ingLabel(x.ing, groups), s: 'text' }, { v: nfkc(d.spec), s: 'text' },
        { v: d.yakka, s: 'num2' }, { v: d.a, s: 'num2' }, { v: x.ing.off.length ? x.ing.off.join('、') : NONE, s: x.ing.off.length ? 'small' : 'faint' },
        mark(d.preg), mark(d.lact), { v: d.yj, s: 'textc' }]);
    });
    sheets.push({ name: '商品名順の一覧', cols: [32, 24, 16, 9, 11, 40, 11, 11, 14], rows: s2, merges: ['A1:I1', 'A2:I2'], freeze: 3, printTitles: '3:3', filter: 'A3:I' + s2.length, landscape: true, heights: { 1: 30 } });

    return root.XlsxMini.build(sheets);
  }

  // 別のファイル：採用していない対象品目（薬局の控え。医療機関に渡すファイルとは分ける）
  function buildNotAdopted(items, opt) {
    var sheets = [];
    if (items.length) {
      var na = groupBy(items), sn = [
        [{ v: '採用していない対象品目（薬局の控え）', s: 'title' }],
        [{ v: '対象医薬品リストにあり、読み込んだCSV（' + (opt.fileName || '') + '）に無い ' + items.length + ' 品目。' + today() + ' 作成。', s: 'note' }],
        ['系統', '成分', '品名', '規格', '区分', '薬価（円）', 'YJコード'].map(function (h) { return { v: h, s: 'head' }; })
      ];
      na.forEach(function (g) { g.ingredients.forEach(function (ing) { ing.items.forEach(function (d) {
        sn.push([{ v: g.name, s: 'small' }, { v: ingLabel(ing, na), s: 'text' }, { v: dispName(d), s: 'bold' }, { v: nfkc(d.spec), s: 'text' },
          { v: route(d), s: 'textc' }, { v: d.yakka, s: 'num2' }, { v: d.yj, s: 'textc' }]);
      }); }); });
      sheets.push({ name: '採用していない対象品目', cols: [18, 24, 36, 18, 6, 10, 14], rows: sn, merges: ['A1:G1', 'A2:G2'], freeze: 3, printTitles: '3:3', filter: 'A3:G' + sn.length, landscape: true });
    }
    return root.XlsxMini.build(sheets);
  }
  // 別のファイル：対象薬の調剤実績（薬局用）。採用品（CSVがなければ全品目）と、記録の期間に調剤した対象品目を合わせて数える
  //   opt: { csv, hist, route, from（薬局名） }
  function buildUsage(opt) {
    var h = opt.hist, ix = index(), seen = {}, items = [];
    var add = function (d) { if (d && !seen[d.yj] && (!opt.route || opt.route === 'all' || route(d) === opt.route)) { seen[d.yj] = 1; items.push(d); } };
    if (opt.csv) opt.csv.items.forEach(function (it) { add(ix.byYj[it.yj] || ix.byCode[it.yj]); });
    Object.keys(h.byYj).forEach(function (yj) { add(ix.byYj[yj]); });
    if (!opt.csv) data().forEach(add);
    var groups = groupBy(items), ings = [];
    groups.forEach(function (g) { g.ingredients.forEach(function (ing) {
      var rows = ing.items.map(function (d) { return { d: d, u: h.byYj[d.yj] || { n: 0, q: 0, last: '' } }; });
      rows.sort(function (a, b) { return b.u.n - a.u.n || cmpJa(a.d.name, b.d.name); });
      var total = rows.reduce(function (n, r) { return n + r.u.n; }, 0);
      if (!total && !opt.csv) return;   // CSVがないときは、調剤のない成分を出さない（全品目になってしまうため）
      ings.push({ g: g.name, ing: ing, label: ingLabel(ing, groups), rows: rows, total: total });
    }); });
    ings.sort(function (a, b) { return b.total - a.total || cmpJa(a.label, b.label); });
    var per = period(h), who = opt.from ? '　' + opt.from : '';
    var NOTE = '回数は調剤した記録の数で、処方箋の枚数や患者数とは一致しないことがある。18歳の年度末までの子ども（シロップ・ドライシロップの多くなど）や、国の公費・長期使用など対象外になる分も含むので、特別の料金の対象となる件数ではない。';
    var sheets = [];
    var s1 = [
      [{ v: '対象薬の調剤実績（薬局用）' + who, s: 'title' }],
      [{ v: '調剤の記録：' + per + '／対象医薬品リスト：' + LIST.short + '／' + today() + ' 作成', s: 'note' }],
      [{ v: NOTE, s: 'gbox' }],
      ['順位', '成分', '系統', '調剤回数', '最も多い品目', 'ほかの品目（多い順に3つまで）'].map(function (x) { return { v: x, s: 'head' }; })
    ];
    var rank = 0;
    ings.forEach(function (x, i) {
      if (x.total) rank = i + 1;
      var top = x.rows[0], rest = x.rows.slice(1), others = rest.slice(0, 3).map(function (r) { return dispName(r.d) + '（' + (r.u.n ? r.u.n + '回' : '調剤なし') + '）'; });
      if (rest.length > 3) others.push('ほか ' + (rest.length - 3) + ' 品目（シート「品目ごと」）');
      s1.push([{ v: x.total ? rank : '―', s: 'textc' }, { v: x.label, s: 'bold' }, { v: x.g, s: 'small' }, { v: x.total, s: 'numb' },
        { v: top.u.n ? dispName(top.d) + '（' + top.u.n + '回）' : '調剤なし', s: 'text' }, { v: others.join('\n') || '―', s: others.length ? 'small' : 'dash' }]);
    });
    sheets.push({ name: '成分ごと', cols: [6, 26, 18, 9, 34, 46], rows: s1, merges: ['A1:F1', 'A2:F2', 'A3:F3'], freeze: 4, printTitles: '4:4', filter: 'A4:F' + s1.length, landscape: true, heights: { 1: 30 } });

    var s2 = [
      [{ v: '品目ごとの調剤実績（薬局用）' + who, s: 'title' }],
      [{ v: '調剤の記録：' + per + '。' + NOTE + '「採用品にない」は、記録の期間に調剤したが、読み込んだ採用品のCSVに無い品目。', s: 'note' }],
      ['系統', '成分', '品名', '規格', '調剤回数', '調剤量', '最終調剤日', '成分内で', '採用', 'YJコード'].map(function (x) { return { v: x, s: 'head' }; })
    ];
    var adopted = {};
    if (opt.csv) opt.csv.items.forEach(function (it) { var d = ix.byYj[it.yj] || ix.byCode[it.yj]; if (d) adopted[d.yj] = 1; });
    ings.forEach(function (x) { x.rows.forEach(function (r, i) {
      var qu = qtyUnit(r.d);
      s2.push([{ v: x.g, s: 'small' }, { v: x.label, s: 'text' }, { v: dispName(r.d), s: 'bold' }, { v: nfkc(r.d.spec), s: 'text' },
        { v: r.u.n, s: 'num0' }, { v: r.u.n ? (Math.round(r.u.q * 100) / 100) + (qu.u === '瓶' ? '本' : qu.u) : '', s: 'textr' },
        { v: r.u.last ? r.u.last.replace(/-/g, '/') : '調剤なし', s: 'textc' }, { v: r.u.n ? (i === 0 ? '最多' : '') : '調剤なし', s: 'textc' },
        { v: opt.csv ? (adopted[r.d.yj] ? '採用品' : '採用品にない') : '', s: 'textc' }, { v: r.d.yj, s: 'textc' }]);
    }); });
    sheets.push({ name: '品目ごと', cols: [16, 24, 34, 16, 9, 12, 13, 12, 8, 14], rows: s2, merges: ['A1:J1', 'A2:J2'], freeze: 3, printTitles: '3:3', filter: 'A3:J' + s2.length, landscape: true, heights: { 1: 30 } });
    return root.XlsxMini.build(sheets);
  }
  function XlsxMiniCol(i) { return root.XlsxMini.colName(i); }

  var api = { LIST: LIST, EXCEPTIONS: EXCEPTIONS, PITFALLS: PITFALLS, STEPS: STEPS, MARK_OUT: MARK_OUT, MARK_IN: MARK_IN, NONE: NONE, decode: decode, parseCsv: parseCsv, readCsv: readCsv, readHistory: readHistory, period: period, buildUsage: buildUsage, select: select, groupBy: groupBy, ingLabel: ingLabel, buildBook: buildBook, notAdopted: notAdopted, buildNotAdopted: buildNotAdopted, forms: forms, brands: brands, fees: fees, FEE_NOTES: FEE_NOTES, route: route, nfkc: nfkc, dispName: dispName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.OtcList = api;
})(typeof window !== 'undefined' ? window : globalThis);
