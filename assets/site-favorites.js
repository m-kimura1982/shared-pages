/**
 * お気に入り（localStorage）
 *
 * - 共通ヘッダーの右に「☆ お気に入り」ボタンを出す。押すと登録、もう一度押すと外す
 * - 一覧は お気に入り.html（並べ替え・外す）と、トップの「探す」の欄に出す
 * - 保存はその端末のブラウザの中だけ（ログインなし）。ブラウザのデータを消すと消える
 * - 保険として、お気に入り.html のURLの末尾（#f=…）に一覧を書き込む。
 *   そのページをホーム画面に追加したりブックマークしたりしておけば、
 *   データが消えていても、そこから開いたときに一覧が戻る（お気に入り.html 側の処理）
 * - URLに入れるのはページのパスから作る7文字（site-header.js の shortId と同じ計算）
 *
 * window.SITE_FAVORITES = { get, has, toggle, move, remove, set, encode, decode, onChange }
 */
(function () {
  const KEY = 'site-favorites-v1';
  const MAX = 30;
  const FAV_PAGE = 'お気に入り.html';
  // ☆を出さないページ（トップと一覧ページそのもの）
  const NO_STAR = ['index.html', FAV_PAGE];

  const listeners = [];

  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }
  function save(list) {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.slice(0, MAX)));
    } catch {
      /* noop */
    }
    listeners.forEach((fn) => fn(load()));
  }

  // 登録されていない（改名・削除された）ページは返さない
  function get() {
    const PAGES = window.SITE_PAGES || {};
    return load().filter((f) => PAGES[f]);
  }
  const has = (file) => load().includes(file);
  function toggle(file) {
    const list = load();
    const i = list.indexOf(file);
    if (i === -1) list.push(file);
    else list.splice(i, 1);
    save(list);
    return i === -1;
  }
  function remove(file) {
    save(load().filter((f) => f !== file));
  }
  function move(file, dir) {
    const list = get();
    const i = list.indexOf(file);
    const j = i + dir;
    if (i === -1 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    save(list);
  }
  const set = (list) => save(list);

  // ── URLの末尾に入れる形（7文字の並び）との変換 ──
  const sid = (s) => (window.SITE_SHORT_ID ? window.SITE_SHORT_ID(s) : '');
  function encode(list) {
    return list.map(sid).filter(Boolean).join('.');
  }
  function decode(str) {
    const PAGES = window.SITE_PAGES || {};
    const byId = {};
    Object.keys(PAGES).forEach((f) => (byId[sid(f)] = f));
    return String(str || '')
      .split('.')
      .map((id) => byId[id])
      .filter(Boolean);
  }

  const onChange = (fn) => listeners.push(fn);
  // 別のタブで変えたときも追従する
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) listeners.forEach((fn) => fn(load()));
  });

  // ── お気に入りのボタン（お気に入りのページとトップで使う） ──
  // 2026-12-06 本人・デザイン係と決めた形：
  //  ・アイコン風のタイルはやめ、文字のボタンを2列に並べる。読者は結局ページ名を読むので、
  //    四角い面より、ページ名を削らずに出すほうを優先した（タイルでは長い名前が「…」で切れていた）
  //  ・色は付けない（白地＋細い枠）。サイトの各ページは分類で色分けしていないので、色と結び付く先がない
  //  ・上に分類名を小さく出す（似た名前のページの見分けに）。名前はトップの更新情報の分類ラベルと同じ
  const TILE_LABEL = {
    kasan: '算定項目', checklist: 'チェックリスト', tools: 'ツール', knowledge: 'ナレッジ',
    yakureki: '薬歴', kaitei: '改定資料', jimu: '事務', home: 'サイト',
  };
  const TILE_CSS = `
    .fav-tiles { list-style: none; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
    .fav-tiles[hidden] { display: none; }
    .fav-tiles > li { display: flex; }
    .fav-tile {
      flex: 1; display: flex; flex-direction: column; gap: 1px;
      background: #fff; border: 1px solid #d1d5db; border-radius: 8px;
      padding: 8px 12px 9px; text-decoration: none; color: #222;
      transition: border-color 0.15s, background 0.15s;
    }
    .fav-tile:hover { border-color: #1e5fa8; background: #f7f9fc; }
    .fav-tile-cat { font-size: 11.5px; font-weight: 700; color: #5e6470; line-height: 1.5; }
    .fav-tile-name {
      font-size: 14px; font-weight: 700; line-height: 1.5; word-break: break-all;
      display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
    }
    .fav-tiles.fav-tiles-sm { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
    .fav-tiles-sm .fav-tile { padding: 6px 10px 7px; }
    .fav-tiles-sm .fav-tile-name { font-size: 13.5px; }
    @media (max-width: 640px) {
      .fav-tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; }
      .fav-tile { padding: 7px 10px 8px; }
      .fav-tile-cat { font-size: 11px; }
      .fav-tile-name { font-size: 13.5px; }
    }
  `;
  let tileCssDone = false;
  function tileHtml(file) {
    const PAGES = window.SITE_PAGES || {};
    const info = PAGES[file];
    if (!info) return '';
    if (!tileCssDone) {
      const st = document.createElement('style');
      st.textContent = TILE_CSS;
      document.head.appendChild(st);
      tileCssDone = true;
    }
    const label = TILE_LABEL[info.category] || TILE_LABEL.home;
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    return (
      `<li><a class="fav-tile" href="${encodeURI((window.SITE_ROOT || '') + file)}" title="${esc(info.title)}">` +
      `<span class="fav-tile-cat">${label}</span>` +
      `<span class="fav-tile-name">${esc(info.title)}</span></a></li>`
    );
  }

  window.SITE_FAVORITES = { get, has, toggle, move, remove, set, encode, decode, onChange, tileHtml, KEY, FAV_PAGE };

  // ── 共通ヘッダーの☆ボタン ──
  const css = `
    .sn-fav-btn {
      background: #fff; border: 1px solid #d1d5db; border-radius: 8px;
      padding: 6px 9px; cursor: pointer;
      display: flex; align-items: center; gap: 6px;
      font-family: inherit; font-size: 13px; font-weight: 700; color: #444;
      white-space: nowrap; flex-shrink: 0;
      transition: background 0.15s, border-color 0.15s, color 0.15s;
    }
    .sn-fav-btn:hover { border-color: #1e5fa8; color: #1e5fa8; }
    .sn-fav-btn svg { width: 17px; height: 17px; stroke: currentColor; stroke-width: 2; fill: none; stroke-linejoin: round; }
    .sn-fav-btn[aria-pressed="true"] { background: #e4eef9; border-color: #e4eef9; color: #1e5fa8; }
    .sn-fav-btn[aria-pressed="true"] svg { fill: currentColor; }
    /* ヘッダーは幅1000pxでナビが詰まっているので、文字は出さず☆だけにする（押すと知らせが出る） */
    .sn-fav-btn .sn-fav-label { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
    @media (max-width: 700px) {
      .sn-fav-btn { padding: 7px 9px; }
    }
    @media print { .sn-fav-btn, .sn-fav-toast { display: none !important; } }

    /* 押したあとの知らせ（画面下に数秒） */
    .sn-fav-toast {
      position: fixed; left: 0; right: 0; margin: 0 auto; width: max-content; bottom: 24px; transform: translateY(16px);
      z-index: 200; max-width: calc(100vw - 32px);
      display: flex; align-items: center; gap: 14px;
      background: #222; color: #fff; border-radius: 10px;
      padding: 11px 18px; font-family: "Noto Sans JP", sans-serif; font-size: 14px; font-weight: 500;
      box-shadow: 0 6px 20px rgba(0,0,0,0.18);
      opacity: 0; pointer-events: none; transition: opacity 0.2s, transform 0.2s;
    }
    .sn-fav-toast.sn-show { opacity: 1; transform: translateY(0); pointer-events: auto; }
    .sn-fav-toast a { color: #bcd6f5; font-weight: 700; text-decoration: none; white-space: nowrap; }
    .sn-fav-toast a:hover { text-decoration: underline; }
  `;

  const STAR =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2.8 14.9 8.9 21.5 9.7 16.6 14.2 17.9 20.8 12 17.5 6.1 20.8 7.4 14.2 2.5 9.7 9.1 8.9" /></svg>';

  let toastTimer;
  function toast(added) {
    let el = document.querySelector('.sn-fav-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'sn-fav-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    const url = encodeURI((window.SITE_ROOT || '') + FAV_PAGE);
    el.innerHTML = added
      ? `<span>お気に入りに追加しました</span><a href="${url}">一覧を見る ›</a>`
      : '<span>お気に入りから外しました</span>';
    // 表示を一度外してから付け直す（続けて押したときもアニメーションさせる）
    el.classList.remove('sn-show');
    void el.offsetWidth;
    el.classList.add('sn-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('sn-show'), 3500);
  }

  function buildStar() {
    const PAGES = window.SITE_PAGES;
    const key = window.SITE_PAGE_KEY;
    if (!PAGES || !key || !PAGES[key] || NO_STAR.includes(key)) return;
    const actions = document.querySelector('.sn-actions');
    if (!actions || document.querySelector('.sn-fav-btn')) return;

    const st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sn-fav-btn';
    btn.innerHTML = STAR + '<span class="sn-fav-label">お気に入り</span>';
    const sync = () => {
      const on = has(key);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      const t = on ? 'お気に入りから外す' : 'お気に入りに追加';
      btn.title = t;
      btn.setAttribute('aria-label', t);
    };
    sync();
    onChange(sync);
    btn.addEventListener('click', () => toast(toggle(key)));
    actions.insertBefore(btn, actions.firstChild);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildStar);
  else buildStar();
})();
