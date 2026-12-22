/**
 * スマホ幅で表を読みやすくする共通部品（assets/table-fit.js）
 *
 * 画面が640px以下で、横にはみ出す表だけに働く。印刷と、900pxより広い画面では何もしない。
 * 641〜900px（タブレットや、幅を狭めたPC）では、文字が縦に1字ずつ並んでしまう列だけを広げる（mid）。
 * 640px以下での収め方は、表ごとに実際の幅で測って上から順に選ぶ。
 *   1. fit    … 幅の固定（min-width）を外し、短い言葉を折り返さない
 *   2. band   … 左端の見出しを行の上に帯で出し、残りの列に幅を回す（結合セルのある表には使わない）
 *   3. scroll … どちらでも読みにくい表は横に動かすまま。「横に動かせます」の一言を上に出す
 * 列の並びと中身は変えない。
 *
 * 表に付ける指定（<table data-tf="…">）：
 *   scroll … 必ず横に動かす（帳簿や様式など、実物の並びを見せる表）
 *   band   … 1を飛ばして2から試す
 * class="ledger"（帳簿の記入例）と class="stack" は指定がなくても対象から外す。
 */
(function () {
  'use strict';
  if (window.snTableFit) return;
  window.snTableFit = true;

  var mq = window.matchMedia('(max-width:640px)');
  var mid = window.matchMedia('(min-width:641px) and (max-width:900px)');
  var MAX_CELLS = 420;   // これより大きい一覧表は、測らずに横に動かすままにする

  var css = document.createElement('style');
  css.textContent =
    '.tf-hint { display:none; }' +
    '@media screen and (max-width:900px) { .tf-nw { white-space:nowrap !important; } .tf-hint { display:block; margin:0 0 5px; font-size:12px; line-height:1.5; color:var(--txt-3,#666); text-align:right; } }' +
    '@media screen and (max-width:640px) {' +
    ' table.tf-fit, table.tf-band { min-width:0 !important; }' +
    ' .tf-wr { white-space:normal !important; }' +
    ' table.tf-band, table.tf-band > thead, table.tf-band > tbody { display:block; width:100%; }' +
    ' table.tf-band > * > tr { display:grid; grid-template-columns:var(--tf-cols); }' +
    ' table.tf-band > * > tr > * { width:auto !important; min-width:0 !important; padding-left:8px; padding-right:8px; }' +
    ' table.tf-band > tbody > tr > :first-child { grid-column:1 / -1; background:var(--box-gray,#f1f1f1); font-weight:700; text-align:left !important; border-right:none; padding-top:5px; padding-bottom:5px; white-space:normal !important; }' +
    ' table.tf-band > thead > tr > :first-child { grid-column:1 / -1; text-align:left !important; border-right:none; padding-bottom:0; border-bottom:none; }' +
    ' table.tf-band > thead > tr > :first-child:empty { display:none; }' +
    '}' +
    '@media screen and (min-width:641px) and (max-width:900px) {' +
    ' .tf-m-nw { white-space:nowrap !important; }' +
    ' .tf-m-w { min-width:9em !important; }' +
    '}';
  document.head.appendChild(css);

  function wrapperOf(t) {
    for (var e = t.parentElement; e && e !== document.body; e = e.parentElement) {
      if (/(auto|scroll)/.test(getComputedStyle(e).overflowX)) return e;
    }
    return null;
  }
  function over(t, w) { return t.getBoundingClientRect().width - w.clientWidth > 1 || w.scrollWidth - w.clientWidth > 1; }
  function tallest(t) {
    return Math.max.apply(null, [].map.call(t.rows, function (r) { return r.offsetHeight; }));
  }
  function cellsOf(t) { return [].slice.call(t.querySelectorAll('th,td')); }

  // セルの高さは同じ行のほかのセルに引っ張られるので、文字そのものの高さを測る
  function textHeight(c) {
    var r = document.createRange();
    r.selectNodeContents(c);
    return r.getBoundingClientRect().height;
  }
  // 1行に数文字しか入らず、縦に長く伸びたセルがあるか
  function squeezed(cells) { return cells.some(isSqueezed); }
  function isSqueezed(c) {
      var len = c.textContent.trim().length;
      if (len < 2 || !c.offsetWidth) return false;
      var s = getComputedStyle(c);
      var w = c.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      var per = w / parseFloat(s.fontSize);
      if (s.whiteSpace === 'nowrap' || textHeight(c) < parseFloat(s.fontSize) * 4) return false;
      return per < 2.2 || (len > 14 && per < 5.5);
  }
  function clear(t) {
    t.classList.remove('tf-fit', 'tf-band');
    t.style.removeProperty('--tf-cols');
    [].forEach.call(t.querySelectorAll('.tf-nw,.tf-wr,.tf-m-nw,.tf-m-w'), function (c) { c._tfM = false; c.classList.remove('tf-nw', 'tf-wr', 'tf-m-nw', 'tf-m-w'); });
  }
  function good(t, w, cells, before, lim) {
    var h = tallest(t);
    return !over(t, w) && !squeezed(cells) && (h <= 230 || h <= before * lim);
  }
  function tryFit(t, w, cells, before, lim) {
    t.classList.add('tf-fit');
    if (good(t, w, cells, before, lim)) return true;
    cells.forEach(function (c) {
      var n = c.textContent.trim().length;
      if (n > 1 && n <= 6) c.classList.add('tf-nw');
    });
    if (good(t, w, cells, before, lim)) return true;
    // ページ側で折り返しを止めている長めの言葉も、折り返してよいことにする
    cells.forEach(function (c) {
      if (c.textContent.trim().length > 6 && getComputedStyle(c).whiteSpace === 'nowrap') c.classList.add('tf-wr');
    });
    if (good(t, w, cells, before, lim)) return true;
    clear(t);
    return false;
  }
  function tryBand(t, w, cells, before) {
    var rows = [].slice.call(t.rows);
    var n = rows[0].cells.length;
    if (n < 2 || n > 5 || !t.tHead || t.tHead.rows.length !== 1 || t.tFoot || t.caption) return false;
    if (t.querySelector('[rowspan]:not([rowspan="1"]),[colspan]:not([colspan="1"])')) return false;
    if (rows.some(function (r) { return r.cells.length !== n; })) return false;
    // 列の幅は、いちばん長い文に合わせて配る（極端な差は付けない）
    var cols = [];
    for (var i = 1; i < n; i++) {
      var m = Math.max.apply(null, rows.map(function (r) { return r.cells[i].textContent.trim().length; }));
      cols.push('minmax(0,' + Math.pow(Math.min(Math.max(m, 8), 90), 0.4).toFixed(2) + 'fr)');
    }
    t.style.setProperty('--tf-cols', cols.join(' '));
    t.classList.add('tf-band');
    var body = cells.filter(function (c) { return c.cellIndex > 0; });
    // 帯のぶん行が増えるので、中身のセルの高さで比べる
    var h = Math.max.apply(null, body.map(function (c) { return c.offsetHeight; }));
    if (!over(t, w) && !squeezed(body) && (h <= 230 || h <= before * 1.7)) return true;
    clear(t);
    return false;
  }
  // 縦に伸びた列を広げる。広げた結果ほかの列が縮むことがあるので、数回くり返す
  function widen(t, cells) {
    var hit = false;
    for (var i = 0; i < 4; i++) {
      var bad = cells.filter(function (c) { return !c._tfM && isSqueezed(c); });
      if (!bad.length) break;
      hit = true;
      bad.forEach(function (c) { c._tfM = true; c.classList.add(c.textContent.trim().length <= 8 ? 'tf-m-nw' : 'tf-m-w'); });
    }
    return hit;
  }
  // 「45点」や見出しの「点数」のような短い言葉が2行に割れないようにする。
  // それで表がはみ出したり、行が高くなったりするなら元に戻す
  function tidy(t, w) {
    var cells = cellsOf(t);
    if (cells.length > MAX_CELLS) return;
    var add = cells.filter(function (c) {
      return !c.classList.contains('tf-nw') && !c.querySelector('br,wbr') && /^\S{2,5}$/.test(c.textContent.trim());
    });
    if (!add.length) return;
    var h = tallest(t);
    add.forEach(function (c) { c.classList.add('tf-nw'); });
    if (t.getBoundingClientRect().width - w.clientWidth > 1 || tallest(t) > h * 1.25) {
      add.forEach(function (c) { c.classList.remove('tf-nw'); });
    }
  }
  function hint(t, w, on) {
    if (on && !w._tfHint) {
      var near = w.parentElement && w.parentElement.querySelector('.scroll-hint');
      if (near) return;
      var p = document.createElement('p');
      p.className = 'tf-hint no-print';
      p.textContent = '表は横に動かせます →';
      w.parentElement.insertBefore(p, w);
      w._tfHint = p;
    }
    if (w._tfHint) w._tfHint.hidden = !on, w._tfHint.style.display = on ? '' : 'none';
  }

  function run(t, w) {
    if (!w.clientWidth) return;                       // 閉じた折りたたみの中。開いたときにもう一度呼ばれる
    var key = mq.matches || mid.matches ? w.clientWidth : 'pc';
    if (t._tfKey === key) return;
    t._tfKey = key;
    clear(t);
    if (mid.matches) {
      var wide = !w._tfPlain && widen(t, cellsOf(t));
      if (!wide) tidy(t, w);
      t.setAttribute('data-tf-result', wide ? 'mid' : 'as-is');
      hint(t, w, !w._tfPlain && over(t, w));
      return;
    }
    if (!mq.matches) { t.removeAttribute('data-tf-result'); hint(t, w, false); return; }
    if (w._tfPlain || !over(t, w)) {                  // 収まっている表、横に動かす枠のない表
      tidy(t, w);
      t.setAttribute('data-tf-result', 'as-is');
      hint(t, w, false);
      return;
    }
    var cells = cellsOf(t), want = t.getAttribute('data-tf'), res = 'scroll';
    if (want !== 'scroll' && !t.classList.contains('ledger') && cells.length <= MAX_CELLS) {
      var before = tallest(t);
      // 行がかなり高くなる表は、先に帯の形を試してから、それでもだめなら許す
      if (want !== 'band' && tryFit(t, w, cells, before, 1.45)) res = 'fit';
      else if (tryBand(t, w, cells, before)) res = 'band';
      else if (want !== 'band' && tryFit(t, w, cells, before, 1.7)) res = 'fit';
    }
    if (res === 'fit') tidy(t, w);
    t.setAttribute('data-tf-result', res);
    hint(t, w, res === 'scroll');
  }

  function start() {
    var ro = window.ResizeObserver ? new ResizeObserver(function (es) {
      es.forEach(function (e) { (e.target._tfTables || []).forEach(function (t) { run(t, e.target); }); });
    }) : null;
    [].forEach.call(document.querySelectorAll('table'), function (t) {
      if (t.classList.contains('stack') || t.parentElement.closest('table')) return;
      var w = wrapperOf(t);
      if (!w) { w = t.parentElement; w._tfPlain = true; }
      if (!w._tfTables) { w._tfTables = []; if (ro) ro.observe(w); }
      w._tfTables.push(t);
      run(t, w);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
