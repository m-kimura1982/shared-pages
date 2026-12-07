/*
 * 書式つきの Excel ファイル（.xlsx）をブラウザだけで作る小さな部品
 *
 * ライブラリを使わず、xlsx の中身（XML）を組み立てて無圧縮の zip に詰める。
 * できること：列幅・行の高さ・セルの結合・塗り・罫線・折り返し・ウィンドウ枠の固定・
 *             オートフィルタ・印刷設定（A4横／縦、横1ページに収める、見出し行を毎ページ印刷、ページ番号）
 *
 *   var blob = XlsxMini.build([{ name:'シート名', cols:[20,30], rows:[[{v:'A1', s:'title'}], ...], ... }]);
 *
 * セルは { v: 値, s: スタイル名 } か、値だけ（文字列・数値・null）。スタイル名は STYLES のキー。
 * シートのオプション：
 *   merges:['A1:E1'] / freeze: 4（4行目までを固定） / filter:'A4:K4' / printTitles: '4:4'
 *   landscape:true / onePage:true（1ページに収める） / heights:{ 行番号(1始まり): 高さpt }（無い行は文字数から自動で見積もる）
 */
(function (root) {
  'use strict';

  var FONT = 'BIZ UDPゴシック';
  var NAVY = '1E4E79', GRAY = '5E6470';
  // 名前つきスタイル。font:{b 太字, sz 大きさ, c 文字色}／fill 塗り／border 罫線の型／h・v 配置／wrap 折り返し
  // lh 行間（1行あたりの高さ÷文字の大きさ）。複数行のセルだけに効く。セルに行間の設定はないので、
  //    縦位置を均等割り付けにした変種（名前_lh）を自動で作って行の高さを足す。空き行は小さい字にして半分ほどの高さにする
  // 色は黒・白・グレーと青系だけ（印刷物の決めごと）。罫線は横線を主にして、縦線は薄くする
  var STYLES = {
    normal:  { font: {} },
    title:   { font: { b: 1, sz: 15, c: NAVY }, border: 'title', v: 'center' },
    note:    { font: { sz: 9.5, c: GRAY }, wrap: true, v: 'center' },
    lead:    { font: {}, wrap: true, v: 'center' },
    sec:     { font: { b: 1, sz: 11, c: NAVY }, border: 'sec', v: 'center' },                     // 表の前の小見出し
    box:     { font: {}, fill: 'F0F6FC', border: 'bar', wrap: true, v: 'center', indent: 1, lh: 1.55 },                // 青い囲み（まず読むところ）
    boxHead: { font: { b: 1, sz: 11, c: NAVY }, fill: 'F0F6FC', border: 'bar', v: 'center', indent: 1 },
    gbox:    { font: {}, fill: 'F4F5F7', border: 'gbar', wrap: true, v: 'center', indent: 1, lh: 1.55 },               // グレーの囲み（注意・補足）
    gboxHead:{ font: { b: 1, sz: 11 }, fill: 'F4F5F7', border: 'gbar', v: 'center', indent: 1 },
    head:    { font: { b: 1, sz: 10, c: NAVY }, fill: 'DFE9F6', border: 'head', wrap: true, h: 'center', v: 'center' },
    group:   { font: { b: 1, sz: 11, c: NAVY }, fill: 'EDF2F7', border: 'grid', v: 'center' },
    text:    { font: {}, border: 'grid', wrap: true, v: 'center' },
    bold:    { font: { b: 1 }, border: 'grid', wrap: true, v: 'center' },
    small:   { font: { sz: 9.5, c: '444444' }, border: 'grid', wrap: true, v: 'center' },
    faint:   { font: { c: GRAY }, border: 'grid', wrap: true, v: 'center' },                      // 該当なし など、目立たせない文字
    textc:   { font: {}, border: 'grid', h: 'center', v: 'center' },
    textr:   { font: {}, border: 'grid', wrap: true, h: 'right', v: 'center' },
    center:  { font: { b: 1 }, border: 'grid', h: 'center', v: 'center' },
    // 色はサイトのOTC類似薬のページ・社内会議のスライドとそろえる（料金がかかる＝淡い赤、かからない＝白）
    markOut: { font: { b: 1 }, border: 'grid', h: 'center', v: 'center' },                            // 対象外（―）＝料金がかからない
    markIn:  { font: {}, fill: 'FDEEEA', border: 'grid', h: 'center', v: 'center' },                  // 対象（○）＝料金がかかる
    dash:    { font: { c: GRAY }, border: 'grid', h: 'center', v: 'center' },                         // 空欄の「―」
    num2:    { font: {}, border: 'grid', h: 'right', v: 'center', numFmt: 164 },
    num0:    { font: {}, border: 'grid', h: 'right', v: 'center', numFmt: 3 },
    numb:    { font: { b: 1 }, border: 'grid', h: 'right', v: 'center', numFmt: 3 },
    label:   { font: { b: 1 } }
  };
  Object.keys(STYLES).forEach(function (n) {   // 行間を広げる複数行用の変種
    var st = STYLES[n]; if (!st.lh) return;
    var v = {}; Object.keys(st).forEach(function (k) { v[k] = st[k]; });
    v.v = 'distributed'; STYLES[n + '_lh'] = v;
  });
  var NAMES = Object.keys(STYLES);
  var BLANK_PT = 5;   // 行間を広げたセルの空き行の字の大きさ
  var LINE = 'C9CED6', VLINE = 'E3E6EB';
  var BORDERS = {
    none: '',
    grid: '<left style="thin"><color rgb="FF' + VLINE + '"/></left><right style="thin"><color rgb="FF' + VLINE + '"/></right><top style="thin"><color rgb="FF' + LINE + '"/></top><bottom style="thin"><color rgb="FF' + LINE + '"/></bottom>',
    head: '<left style="thin"><color rgb="FF' + VLINE + '"/></left><right style="thin"><color rgb="FF' + VLINE + '"/></right><top style="thin"><color rgb="FF' + LINE + '"/></top><bottom style="medium"><color rgb="FF' + NAVY + '"/></bottom>',
    title: '<left/><right/><top/><bottom style="medium"><color rgb="FF' + NAVY + '"/></bottom>',
    sec: '<left/><right/><top/><bottom style="thin"><color rgb="FF' + NAVY + '"/></bottom>',
    bar: '<left style="thick"><color rgb="FF' + NAVY + '"/></left><right/><top/><bottom/>',
    gbar: '<left style="thick"><color rgb="FF9AA1AC"/></left><right/><top/><bottom/>'
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  }
  // 行間を広げたセルの中身：文字の行はスタイルの字、改行だけの空き行は小さい字にする
  function richXml(text, st) {
    var ft = st.font || {};
    var rpr = function (sz) { return '<rPr>' + (ft.b ? '<b/>' : '') + '<sz val="' + sz + '"/>' + (ft.c ? '<color rgb="FF' + ft.c + '"/>' : '') + '<rFont val="' + FONT + '"/><family val="3"/><charset val="128"/></rPr>'; };
    return text.split(/(\n+)/).filter(function (p) { return p !== ''; }).map(function (p) {
      return '<r>' + rpr(p.charAt(0) === '\n' ? BLANK_PT : (ft.sz || 10.5)) + '<t xml:space="preserve">' + esc(p) + '</t></r>';
    }).join('');
  }
  function colName(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }

  function stylesXml() {
    var fonts = [], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], borders = [];
    var pick = function (arr, x) { var i = arr.indexOf(x); if (i < 0) { arr.push(x); i = arr.length - 1; } return i; };
    var bkeys = Object.keys(BORDERS);
    bkeys.forEach(function (k) { borders.push(BORDERS[k] ? '<border>' + BORDERS[k] + '<diagonal/></border>' : '<border><left/><right/><top/><bottom/><diagonal/></border>'); });
    var xfs = NAMES.map(function (n) {
      var st = STYLES[n], ft = st.font || {};
      var fi = pick(fonts, '<font>' + (ft.b ? '<b/>' : '') + '<sz val="' + (ft.sz || 10.5) + '"/>' + (ft.c ? '<color rgb="FF' + ft.c + '"/>' : '') + '<name val="' + FONT + '"/><family val="3"/><charset val="128"/></font>');
      var fl = st.fill ? pick(fills, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + st.fill + '"/><bgColor indexed="64"/></patternFill></fill>') : 0;
      var bi = bkeys.indexOf(st.border || 'none');
      var al = (st.wrap || st.h || st.v) ? '<alignment' + (st.h ? ' horizontal="' + st.h + '"' : '') + (st.v ? ' vertical="' + st.v + '"' : '') + (st.wrap ? ' wrapText="1"' : '') + (st.indent ? ' indent="' + st.indent + '"' : '') + '/>' : '';
      return '<xf numFmtId="' + (st.numFmt || 0) + '" fontId="' + fi + '" fillId="' + fl + '" borderId="' + bi + '" xfId="0"' +
        (st.numFmt ? ' applyNumberFormat="1"' : '') + ' applyFont="1"' + (fl ? ' applyFill="1"' : '') + (bi ? ' applyBorder="1"' : '') + (al ? ' applyAlignment="1">' + al + '</xf>' : '/>');
    });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.00"/></numFmts>' +
      '<fonts count="' + fonts.length + '">' + fonts.join('') + '</fonts>' +
      '<fills count="' + fills.length + '">' + fills.join('') + '</fills>' +
      '<borders count="' + borders.length + '">' + borders.join('') + '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="' + xfs.length + '">' + xfs.join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="標準" xfId="0" builtinId="0"/></cellStyles>' +
      '</styleSheet>';
  }

  // 折り返しの行数を見積もる（全角＝2、半角＝1 として列幅で割る）
  // BIZ UDPゴシックはプロポーショナルなので、全角は列幅の約1.3、半角は約0.75として見積もる（Excelで画像にして合わせた）
  function textUnits(s) { var u = 0; for (var i = 0; i < s.length; i++) u += s.charCodeAt(i) > 0xff ? 1.3 : 0.75; return u; }
  function lines(s, width) {
    var w = Math.max(1, width - 0.8);
    return String(s).split('\n').reduce(function (n, seg) { return n + Math.max(1, Math.ceil(textUnits(seg) / w)); }, 0);
  }

  function sheetXml(sh) {
    var cols = sh.cols || [];
    var merged = {}, cover = {};   // 結合セルの左上 → 結合した幅（行の高さの見積もりに使う）／結合で隠れるセル → 左上
    (sh.merges || []).forEach(function (m) {
      var p = m.split(':'), a = p[0].match(/([A-Z]+)(\d+)/), b = p[1].match(/([A-Z]+)(\d+)/);
      var ci = function (s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + s.charCodeAt(i) - 64; return n - 1; };
      var w = 0; for (var c = ci(a[1]); c <= ci(b[1]); c++) w += cols[c] || 9;
      merged[a[1] + a[2]] = w;
      for (var rr = +a[2]; rr <= +b[2]; rr++) for (var cc = ci(a[1]); cc <= ci(b[1]); cc++) if (rr !== +a[2] || cc !== ci(a[1])) cover[colName(cc) + rr] = a[1] + a[2];
    });
    var styleAt = function (ref) { var r = +ref.replace(/[A-Z]+/, ''), c = ref.replace(/\d+/, ''); var row = sh.rows[r - 1] || [], ci = 0; for (var i = 0; i < c.length; i++) ci = ci * 26 + c.charCodeAt(i) - 64; var cell = row[ci - 1]; return cell && typeof cell === 'object' ? cell.s : null; };
    var rowsXml = sh.rows.map(function (row, ri) {
      var r = ri + 1, maxL = 1, fontPt = 10.5, lh = 1.25, ncol = row.length, isHead = row.some(function (c) { return c && c.s === 'head'; });
      Object.keys(cover).forEach(function (ref) { if (+ref.replace(/[A-Z]+/, '') === r) { var c = ref.replace(/\d+/, ''), ci = 0; for (var i = 0; i < c.length; i++) ci = ci * 26 + c.charCodeAt(i) - 64; ncol = Math.max(ncol, ci); } });
      var full = []; for (var k = 0; k < ncol; k++) { var ref0 = colName(k) + r; full.push(row[k] != null ? row[k] : cover[ref0] ? { v: '', s: styleAt(cover[ref0]) } : null); }
      var cells = full.map(function (cell, ci) {
        if (cell == null) return '';
        if (typeof cell !== 'object') cell = { v: cell };
        var ref = colName(ci) + r, s = NAMES.indexOf(cell.s || 'normal');
        if (s < 0) s = 0;
        if (cell.v == null || cell.v === '') return '<c r="' + ref + '" s="' + s + '"/>';
        var st = STYLES[cell.s || 'normal'];
        if (st.font && st.font.sz) fontPt = Math.max(fontPt, st.font.sz);
        // 行間を広げる枠で複数行のときだけ：上下に小さい空き行を足して、枠の端に文字が張り付かないようにする
        if (st.lh && typeof cell.v === 'string' && cell.v.indexOf('\n') >= 0) {
          lh = Math.max(lh, st.lh);
          var tx = '\n' + cell.v + '\n', w = (merged[ref] || cols[ci] || 9) / ((st.font && st.font.sz || 10.5) / 10.5);
          var n = tx.split('\n').reduce(function (a, seg) { return a + (seg === '' ? 0.5 : lines(seg, w)); }, 0);
          maxL = Math.max(maxL, n);
          return '<c r="' + ref + '" s="' + NAMES.indexOf(cell.s + '_lh') + '" t="inlineStr"><is>' + richXml(tx, st) + '</is></c>';
        }
        if (typeof cell.v === 'number') return '<c r="' + ref + '" s="' + s + '"><v>' + cell.v + '</v></c>';
        if (st.wrap) maxL = Math.max(maxL, lines(cell.v, (merged[ref] || cols[ci] || 9) / ((st.font && st.font.sz || 10.5) / 10.5)));
        return '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + esc(cell.v) + '</t></is></c>';
      }).join('');
      // 上下に余白を取る（文字が罫線に張り付かないように）。1行の行は最低21pt
      var ht = (sh.heights && sh.heights[r]) || Math.max(isHead ? 28 : 21, Math.round(maxL * fontPt * lh + (lh > 1.25 ? 10 : 8)));
      return '<row r="' + r + '" ht="' + ht + '" customHeight="1">' + cells + '</row>';
    }).join('');

    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<sheetViews><sheetView workbookViewId="0" showGridLines="0"' + (sh.first ? ' tabSelected="1"' : '') + '>' +
      (sh.freeze ? '<pane ySplit="' + sh.freeze + '" topLeftCell="A' + (sh.freeze + 1) + '" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A' + (sh.freeze + 1) + '" sqref="A' + (sh.freeze + 1) + '"/>' : '') +
      '</sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15"/>' +
      (cols.length ? '<cols>' + cols.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols>' : '') +
      '<sheetData>' + rowsXml + '</sheetData>' +
      (sh.filter ? '<autoFilter ref="' + sh.filter + '"/>' : '') +
      (sh.merges && sh.merges.length ? '<mergeCells count="' + sh.merges.length + '">' + sh.merges.map(function (m) { return '<mergeCell ref="' + m + '"/>'; }).join('') + '</mergeCells>' : '') +
      '<printOptions horizontalCentered="1"/>' +
      '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.55" header="0.25" footer="0.25"/>' +
      '<pageSetup paperSize="9" orientation="' + (sh.landscape ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="' + (sh.onePage ? 1 : 0) + '"/>' +
      '<headerFooter><oddFooter>&amp;C&amp;P / &amp;N ページ</oddFooter></headerFooter>' +
      '</worksheet>';
    return x;
  }

  function workbookXml(sheets) {
    var names = [];
    sheets.forEach(function (sh, i) {
      if (sh.printTitles) names.push('<definedName name="_xlnm.Print_Titles" localSheetId="' + i + '">\'' + esc(sh.name) + '\'!$' + sh.printTitles.replace(':', ':$') + '</definedName>');
      if (sh.filter) {
        var p = sh.filter.replace(/(\d+)/g, '$$$1').replace(/([A-Z]+)/g, '$$$1');
        names.push('<definedName name="_xlnm._FilterDatabase" localSheetId="' + i + '" hidden="1">\'' + esc(sh.name) + '\'!' + p + '</definedName>');
      }
    });
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<bookViews><workbookView activeTab="0"/></bookViews><sheets>' +
      sheets.map(function (sh, i) { return '<sheet name="' + esc(sh.name) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') +
      '</sheets>' + (names.length ? '<definedNames>' + names.join('') + '</definedNames>' : '') + '</workbook>';
  }

  // ---- 無圧縮 zip ----
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    var d = new Date(), dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1),
        dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dosTime, true); h.setUint16(12, dosDate, true); h.setUint32(14, crc, true);
      h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dosTime, true); c.setUint16(14, dosDate, true); c.setUint32(16, crc, true);
      c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true);
      c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true);
      c.setUint32(42, offset, true);
      central.push(new Uint8Array(c.buffer), name);
      offset += 30 + name.length + data.length;
    });
    var cdSize = central.reduce(function (n, a) { return n + a.length; }, 0);
    var e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, cdSize, true); e.setUint32(16, offset, true);
    return parts.concat(central, [new Uint8Array(e.buffer)]);
  }

  function build(sheets) {
    sheets[0].first = true;
    var files = [
      { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', data: workbookXml(sheets) },
      { name: 'xl/_rels/workbook.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
        '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', data: stylesXml() }
    ];
    sheets.forEach(function (s, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: sheetXml(s) }); });
    var parts = zip(files);
    if (typeof Blob !== 'undefined') return new Blob(parts, { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    return parts;   // node での検算用
  }

  var api = { build: build, colName: colName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.XlsxMini = api;
})(this);
