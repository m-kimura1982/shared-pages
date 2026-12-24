/**
 * 共通ヘッダー＋パンくずリスト（自動注入）
 *
 * 使い方：
 *   各HTMLの <body> 直後に以下1行を入れるだけ
 *   <script src="assets/site-header.js" defer></script>
 *
 * パンくず・ナビは「サイトルートからの相対パス」で自動判定。
 * 新規ページを追加した時は、このファイルの PAGES に1行足すだけでOK。
 * サブディレクトリのページは 'yakureki/index.html' のようにパス付きキーで登録する
 * （ルートの index.html とは別キーになるので衝突しない）。
 * サブディレクトリ側からの読み込みは <script src="../assets/site-header.js" defer></script>。
 */
(function () {
  // ── サイトルートの自動判定 ──
  // このスクリプト自身の src（…/assets/site-header.js）からルートURLを導出する。
  // ローカル（http://localhost:3000/）でも GitHub Pages（/shared-pages/）でも同じコードで動く。
  const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
  const ROOT = SCRIPT_SRC ? new URL('..', SCRIPT_SRC).href : '';
  const u = (p) => (ROOT ? ROOT + p : p); // サイトルート相対パス → 実URL

  // ── ページごとの所属カテゴリ・表示名 ──
  // category: 'home' | 'kaitei' | 'kasan' | 'checklist' | 'tools' | 'knowledge' | 'yakureki' | 'jimu'
  // 未登録のページはサイト内検索・パンくずに出ない。新規公開時は必ずここに1行足すこと
  const PAGES = {
    // サイト構造
    'index.html': { category: 'home', title: 'ホーム' },
    'updates.html': { category: 'home', title: '更新履歴' },
    'kaitei2026.html': { category: 'kaitei', title: '2026改定資料' },
    '加算まとめ.html': { category: 'kasan', title: '算定項目まとめ' },
    'checklists.html': { category: 'checklist', title: 'チェックリスト' },
    'tools.html': { category: 'tools', title: '実務ツール集' },
    'knowledge.html': { category: 'knowledge', title: '実務ナレッジ集' },
    '事務スタッフ向け.html': { category: 'jimu', title: '事務スタッフ向け' },
    'ページ一覧.html': { category: 'home', title: 'ページ一覧' },
    'お気に入り.html': { category: 'home', title: 'お気に入り' },
    'サイトの使い方.html': { category: 'home', title: 'サイトの使い方' },

    // ツール
    'ツール/gigi-search.html': { category: 'tools', title: '疑義解釈 検索ツール' },
    'ツール/地域支援医薬品供給対応体制加算_届出判定ツール.html': { category: 'tools', title: '地域支援・届出判定ツール' },
    'ツール/服薬管理指導料等を算定する場合における他の薬学管理料の算定の可否.html': { category: 'tools', title: '別表１（１）併算定可否チェック' },
    'ツール/選定療養費計算ツール.html': { category: 'tools', title: '選定療養費 計算ツール' },
    'ツール/OTC販売の掲示物と様式.html': { category: 'tools', title: 'OTC販売の掲示物と様式' },
    'ツール/漢方薬_投薬前の早見表.html': { category: 'tools', title: '漢方薬 投薬前の早見表' },
    'ツール/OTC類似薬_対象品目の一覧表.html': { category: 'tools', title: 'OTC類似薬 対象品目の一覧表' },

    // 実務ナレッジ
    'ナレッジ/変更調剤について.html': { category: 'knowledge', title: '変更調剤について' },
    'ナレッジ/リフィル処方箋.html': { category: 'knowledge', title: 'リフィル処方箋' },
    'ナレッジ/基礎的医薬品追加リストR8_4.html': { category: 'knowledge', title: '基礎的医薬品 追加リスト（R8.4）' },
    'ナレッジ/調剤報酬QA.html': { category: 'knowledge', title: '調剤報酬 社内Q&A' },
    'ナレッジ/OTC類似薬の一部保険外療養.html': { category: 'knowledge', title: 'OTC類似薬の一部保険外療養' },
    'ナレッジ/OTC類似薬_処方箋と窓口対応.html': { category: 'knowledge', title: 'OTC類似薬：処方箋と窓口対応' },
    'ナレッジ/OTC類似薬_対象の薬と料金がかからない場合.html': { category: 'knowledge', title: 'OTC類似薬：対象の薬と、料金がかからない場合' },
    'ナレッジ/OTC類似薬_特別の料金の計算.html': { category: 'knowledge', title: 'OTC類似薬：特別の料金の計算' },
    'ナレッジ/OTC類似薬_これまでの動き.html': { category: 'knowledge', title: 'OTC類似薬：これまでの動き' },
    'ナレッジ/高額療養費と薬局窓口対応.html': { category: 'knowledge', title: '高額療養費と薬局窓口対応' },
    'ナレッジ/高額療養費制度の見直し2026.html': { category: 'knowledge', title: '高額療養費制度の見直し（2026年8月）' },
    'ナレッジ/OTC医薬品の区分と販売ルール.html': { category: 'knowledge', title: 'OTC医薬品の区分と販売ルール' },
    'ナレッジ/薬局の麻薬管理.html': { category: 'knowledge', title: '薬局の麻薬管理' },
    'ナレッジ/麻薬帳簿の書き方.html': { category: 'knowledge', title: '麻薬帳簿の書き方' },
    'ナレッジ/麻薬の年間届の書き方.html': { category: 'knowledge', title: '麻薬の年間届の書き方' },
    'ナレッジ/薬局間の麻薬の譲渡.html': { category: 'knowledge', title: '薬局間の麻薬の譲渡' },

    // 薬歴（2026-07-20公開。サブディレクトリ yakureki/ 配下・パスキーで登録）
    'yakureki/薬歴の書き方_実例解説集.html': { category: 'yakureki', title: '薬歴の実例解説集' },
    'yakureki/index.html': { category: 'yakureki', title: '薬歴マニュアル' },
    'yakureki/基本記載ルール.html': { category: 'yakureki', title: '薬歴の基本記載ルール' },
    'yakureki/個別指導で問われる記載.html': { category: 'yakureki', title: '個別指導で問われる項目と薬歴の残し方' },
    'yakureki/加算別記載一覧.html': { category: 'yakureki', title: '加算別 薬歴記載一覧' },
    'yakureki/居宅療養管理指導_薬歴の記載事項.html': { category: 'yakureki', title: '居宅療養管理指導 薬歴記載事項の原文' },
    'yakureki/乳幼児服薬指導加算.html': { category: 'yakureki', title: '乳幼児服薬指導加算の薬歴記載' },
    'yakureki/ハイリスク薬指導.html': { category: 'yakureki', title: 'ハイリスク薬の薬歴記載方法' },
    'yakureki/ハイリスク_薬歴の書き方.html': { category: 'yakureki', title: 'ハイリスク薬 薬歴記載の考え方', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_血液凝固阻止剤.html': { category: 'yakureki', title: 'ハイリスク薬 血液凝固阻止剤', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_糖尿病用剤.html': { category: 'yakureki', title: 'ハイリスク薬 糖尿病用剤', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_膵臓ホルモン剤.html': { category: 'yakureki', title: 'ハイリスク薬 インスリン製剤', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_抗精神病薬.html': { category: 'yakureki', title: 'ハイリスク薬 抗精神病薬', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_抗うつ薬.html': { category: 'yakureki', title: 'ハイリスク薬 抗うつ薬', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_気分安定薬.html': { category: 'yakureki', title: 'ハイリスク薬 気分安定薬', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/ハイリスク_抗てんかん薬.html': { category: 'yakureki', title: 'ハイリスク薬 抗てんかん薬', parent: 'yakureki/ハイリスク薬指導.html' },
    'yakureki/定型文集.html': { category: 'yakureki', title: '定型文集（申し送り・評価と指導）' },

    // 加算まとめ（恒久ページ。kaitei2026 のカードからもリンクされるが、所属は加算まとめ）
    '加算まとめ/調剤基本料_2026改定.html': { category: 'kasan', title: '調剤基本料' },
    '加算まとめ/地域支援医薬品供給対応体制加算.html': { category: 'kasan', title: '地域支援・医薬品供給対応体制加算' },
    '加算まとめ/連携強化加算.html': { category: 'kasan', title: '連携強化加算' },
    '加算まとめ/在宅薬学総合体制加算2026.html': { category: 'kasan', title: '在宅薬学総合体制加算' },
    '加算まとめ/バイオ後続品調剤体制加算.html': { category: 'kasan', title: 'バイオ後続品調剤体制加算' },
    '加算まとめ/電子的調剤情報連携体制整備加算_2026改定.html': { category: 'kasan', title: '電子的調剤情報連携体制整備加算' },
    '加算まとめ/自家製剤加算・計量混合調剤加算.html': { category: 'kasan', title: '自家製剤加算・計量混合調剤加算' },
    '加算まとめ/無菌製剤処理加算.html': { category: 'kasan', title: '無菌製剤処理加算' },
    '加算まとめ/分割調剤.html': { category: 'kasan', title: '分割調剤' },
    '加算まとめ/小児特定加算.html': { category: 'kasan', title: '小児特定加算' },
    '加算まとめ/手帳の活用実績が少ない保険薬局.html': { category: 'kasan', title: '手帳の活用実績が少ない保険薬局' },
    '加算まとめ/薬剤調製料.html': { category: 'kasan', title: '薬剤調製料' },
    '加算まとめ/時間外加算・休日加算・深夜加算.html': { category: 'kasan', title: '時間外加算・休日加算・深夜加算' },
    '加算まとめ/調剤管理料_2026改定.html': { category: 'kasan', title: '調剤管理料' },
    '加算まとめ/調剤時残薬調整加算.html': { category: 'kasan', title: '調剤時残薬調整加算' },
    '加算まとめ/薬学的有害事象等防止加算.html': { category: 'kasan', title: '薬学的有害事象等防止加算' },
    '加算まとめ/服薬管理指導料.html': { category: 'kasan', title: '服薬管理指導料' },
    '加算まとめ/服薬管理指導料3・4_施設訪問・オンライン.html': { category: 'kasan', title: '服薬管理指導料 3・4（施設訪問・オンライン）' },
    '加算まとめ/特定薬剤管理指導加算1.html': { category: 'kasan', title: '特定薬剤管理指導加算１' },
    '加算まとめ/特定薬剤管理指導加算2.html': { category: 'kasan', title: '特定薬剤管理指導加算２' },
    '加算まとめ/特定薬剤管理指導加算3.html': { category: 'kasan', title: '特定薬剤管理指導加算３' },
    '加算まとめ/吸入薬指導加算2026.html': { category: 'kasan', title: '吸入薬指導加算' },
    '加算まとめ/乳幼児服薬指導加算.html': { category: 'kasan', title: '乳幼児服薬指導加算' },
    '加算まとめ/麻薬管理指導加算.html': { category: 'kasan', title: '麻薬管理指導加算' },
    '加算まとめ/かかりつけ薬剤師フォローアップ加算.html': { category: 'kasan', title: 'かかりつけ薬剤師フォローアップ加算' },
    '加算まとめ/かかりつけ薬剤師訪問加算.html': { category: 'kasan', title: 'かかりつけ薬剤師訪問加算' },
    '加算まとめ/服用薬剤調整支援料１.html': { category: 'kasan', title: '服用薬剤調整支援料１' },
    '加算まとめ/服用薬剤調整支援料２_2026改定.html': { category: 'kasan', title: '服用薬剤調整支援料２' },
    '加算まとめ/調剤後薬剤管理指導料.html': { category: 'kasan', title: '調剤後薬剤管理指導料' },
    '加算まとめ/外来服薬支援料1.html': { category: 'kasan', title: '外来服薬支援料１' },
    '加算まとめ/外来服薬支援料1_算定事例.html': { category: 'kasan', title: '外来服薬支援料１ 算定事例' },
    '加算まとめ/外来服薬支援料2.html': { category: 'kasan', title: '外来服薬支援料２' },
    '加算まとめ/施設連携加算.html': { category: 'kasan', title: '施設連携加算' },
    '加算まとめ/服薬情報等提供料.html': { category: 'kasan', title: '服薬情報等提供料１・２・３' },
    '加算まとめ/在宅患者訪問薬剤管理指導料.html': { category: 'kasan', title: '在宅患者訪問薬剤管理指導料' },
    '加算まとめ/居宅療養管理指導費.html': { category: 'kasan', title: '居宅療養管理指導費（薬局の薬剤師）' },
    '加算まとめ/在宅患者緊急訪問薬剤管理指導料.html': { category: 'kasan', title: '在宅患者緊急訪問薬剤管理指導料' },
    '加算まとめ/夜間・休日・深夜訪問加算.html': { category: 'kasan', title: '夜間・休日・深夜訪問加算' },
    '加算まとめ/在宅患者医療用麻薬持続注射療法加算.html': { category: 'kasan', title: '在宅患者医療用麻薬持続注射療法加算' },
    '加算まとめ/在宅中心静脈栄養法加算.html': { category: 'kasan', title: '在宅中心静脈栄養法加算' },
    '加算まとめ/在宅患者緊急時等共同指導料.html': { category: 'kasan', title: '在宅患者緊急時等共同指導料' },
    '加算まとめ/在宅移行初期管理料.html': { category: 'kasan', title: '在宅移行初期管理料' },
    '加算まとめ/退院時共同指導料.html': { category: 'kasan', title: '退院時共同指導料' },
    '加算まとめ/経管投薬支援料.html': { category: 'kasan', title: '経管投薬支援料' },
    '加算まとめ/在宅協力薬局.html': { category: 'kasan', title: '在宅協力薬局' },
    '加算まとめ/複数名薬剤管理指導訪問料.html': { category: 'kasan', title: '複数名薬剤管理指導訪問料' },
    '加算まとめ/訪問薬剤管理医師同時指導料.html': { category: 'kasan', title: '訪問薬剤管理医師同時指導料' },

    // 算定チェックリスト
    'チェックリスト/選定療養_実務チェックリスト.html': { category: 'checklist', title: '選定療養 算定チェックリスト' },
    'チェックリスト/調剤時残薬調整加算_実務チェックリスト.html': { category: 'checklist', title: '調剤時残薬調整加算 算定チェックリスト' },
    'チェックリスト/薬学的有害事象等防止加算_実務チェックリスト.html': { category: 'checklist', title: '薬学的有害事象等防止加算 算定チェックリスト' },
    'チェックリスト/かかりつけ薬剤師_同意取得後_確認チェックリスト.html': { category: 'checklist', title: 'かかりつけ薬剤師 同意取得後の確認チェックリスト' },
    'チェックリスト/かかりつけ薬剤師フォローアップ加算_実務チェックリスト.html': { category: 'checklist', title: 'かかりつけ薬剤師フォローアップ加算 算定チェックリスト' },
    'チェックリスト/かかりつけ薬剤師訪問加算_実務チェックリスト.html': { category: 'checklist', title: 'かかりつけ薬剤師訪問加算 算定チェックリスト' },
    'チェックリスト/栄養保持を目的とした医薬品_確認チェックリスト.html': { category: 'checklist', title: '栄養保持を目的とした医薬品 確認チェックリスト' },
    'チェックリスト/吸入薬指導加算_実務チェックリスト.html': { category: 'checklist', title: '吸入薬指導加算 算定チェックリスト' },
    'チェックリスト/OTC医薬品_区分ごとの販売チェックリスト.html': { category: 'checklist', title: 'OTC医薬品 区分ごとの販売チェックリスト' },
    // 自己点検リスト
    'チェックリスト/OTC医薬品の販売ルール_自己点検リスト.html': { category: 'checklist', title: 'OTC医薬品の販売ルール 自己点検リスト' },
    'チェックリスト/麻薬の取扱い_自己点検リスト.html': { category: 'checklist', title: '麻薬の取扱い 自己点検リスト' },
    'チェックリスト/リフィル処方箋_実務チェックリスト.html': { category: 'checklist', title: 'リフィル処方箋 対応の流れ' },
    'チェックリスト/薬局間の麻薬の譲渡_実務チェックリスト.html': { category: 'checklist', title: '薬局間の麻薬の譲渡 チェックリスト' },

    // 事務スタッフ向け（個別）
    '事務/事務スタッフ向け_2026調剤報酬改定ポイント整理.html': { category: 'jimu', title: '事務スタッフ向け 改定ポイント整理' },
    '事務/事務スタッフ向け_2026改定サマリ.html': { category: 'jimu', title: '事務スタッフ向け 2026改定サマリ' },
    '事務/入力画面で解説_2026改定後の入力方法.html': { category: 'jimu', title: '入力画面で解説｜2026改定後の入力方法（Pharnes）' },

    // 改定資料(個別)
    '改定資料/調剤基本料フローチャート.html': { category: 'kaitei', title: '調剤基本料フローチャート' },
    '改定資料/調剤ベースアップ評価料.html': { category: 'kaitei', title: '調剤ベースアップ評価料' },
    '改定資料/調剤物価対応料.html': { category: 'kaitei', title: '調剤物価対応料' },
    '改定資料/調剤報酬体系図_2026改定.html': { category: 'kaitei', title: '調剤報酬体系図' },
    '改定資料/調剤報酬改定2026_ダイジェスト.html': { category: 'kaitei', title: '2026改定 ダイジェスト' },
    '改定資料/調剤報酬点数早見表2026.html': { category: 'kaitei', title: '調剤報酬点数早見表' },
    '改定資料/服用薬剤調整支援料２_資格取得ステップ.html': { category: 'kaitei', title: '服用薬剤調整支援料２ 資格取得ステップ' },
    '改定資料/在宅薬学総合体制加算2イ_特例摘要欄ガイド.html': { category: 'kaitei', title: '在宅薬学総合体制加算２イ特例 摘要欄ガイド' },
    '改定資料/門前薬局等立地依存減算.html': { category: 'kaitei', title: '門前薬局等立地依存減算' },
    '改定資料/かかりつけ薬剤師_算定一覧2026.html': { category: 'kaitei', title: 'かかりつけ薬剤師 算定一覧' },
    '改定資料/【簡易版】かかりつけ薬剤師に関わる管理料・加算一覧.html': { category: 'kaitei', title: 'かかりつけ薬剤師 算定一覧（簡易版）' },
    '改定資料/選定療養_概要2026.html': { category: 'kaitei', title: '選定療養 概要' },
    '改定資料/疑義解釈まとめ2026.html': { category: 'kaitei', title: '疑義解釈まとめ（調剤関係）' },
    '改定資料/特掲診療料_施設基準届出_調剤関係2026.html': { category: 'kaitei', title: '特掲診療料 施設基準届出（調剤関係）' },
    '改定資料/別添3_調剤報酬点数表に関する事項2026.html': { category: 'kaitei', title: '別添3 点数表に関する事項' },
    '改定資料/別表Ⅰ_調剤報酬明細書摘要欄記載事項2026.html': { category: 'kaitei', title: '別表Ⅰ 摘要欄記載事項' },
    '改定資料/記載要領_調剤報酬請求書及び明細書2026.html': { category: 'kaitei', title: '記載要領 調剤報酬請求書・明細書' },
    '改定資料/別表Ⅴ_調剤行為名称等の略号一覧2026改定.html': { category: 'kaitei', title: '別表Ⅴ 略号一覧' },
    '改定資料/別表第三_調剤報酬点数表2026.html': { category: 'kaitei', title: '別表第三 調剤報酬点数表' },
    '改定資料/栄養保持を目的とした医薬品の保険給付の適正化.html': { category: 'kaitei', title: '栄養保持を目的とした医薬品の保険給付の適正化' },
  };

  const CATEGORIES = {
    home: { name: 'ホーム', url: 'index.html' },
    kaitei: { name: '2026改定資料', url: 'kaitei2026.html' },
    kasan: { name: '算定項目まとめ', url: '加算まとめ.html' },
    checklist: { name: 'チェックリスト', url: 'checklists.html' },
    tools: { name: '実務ツール集', url: 'tools.html' },
    knowledge: { name: '実務ナレッジ集', url: 'knowledge.html' },
    yakureki: {
      name: '薬歴', url: 'yakureki/index.html',
      // カテゴリの柱：同じカテゴリの個別ページの上に1列で出す（buildPillars）。
      // match に書いたパス（前方一致）のページでは、その柱を「いまいる柱」として青くする。
      // 他のカテゴリも pillars を書けば同じものが出る。
      pillarsLabel: '薬歴マニュアル',
      pillars: [
        { label: '基本記載ルール', url: 'yakureki/基本記載ルール.html' },
        { label: '実例解説集', url: 'yakureki/薬歴の書き方_実例解説集.html' },
        { label: '個別指導', url: 'yakureki/個別指導で問われる記載.html' },
        { label: 'ハイリスク薬', url: 'yakureki/ハイリスク薬指導.html', match: ['yakureki/ハイリスク'] },
        { label: '加算別記載一覧', url: 'yakureki/加算別記載一覧.html', match: ['yakureki/乳幼児服薬指導加算.html', 'yakureki/居宅療養管理指導_薬歴の記載事項.html'] },
        { label: '定型文集', url: 'yakureki/定型文集.html' },
      ],
    },
    jimu: { name: '事務スタッフ向け', url: '事務スタッフ向け.html' },
  };

  // サイト内検索（site-search.js）等から参照
  window.SITE_PAGES = PAGES;
  window.SITE_CATEGORIES = CATEGORIES;
  window.SITE_ROOT = ROOT; // 'http://…/shared-pages/' 形式（末尾スラッシュあり）

  // ── 現在のページ判定（サイトルートからの相対パスをキーにする） ──
  let pageKey;
  const rootPath = ROOT ? new URL(ROOT).pathname : '';
  if (rootPath && location.pathname.startsWith(rootPath)) {
    pageKey = decodeURIComponent(location.pathname.slice(rootPath.length));
  } else {
    // 保険：ルートが導出できない場合は旧来どおりファイル名だけで判定
    pageKey = decodeURIComponent(location.pathname.split('/').pop() || '');
  }
  if (pageKey === '' || pageKey.endsWith('/')) pageKey += 'index.html';
  window.SITE_PAGE_KEY = pageKey;

  const filename = pageKey;
  const pageInfo = PAGES[filename] || { category: null, title: document.title };
  const category = pageInfo.category;
  // トップだけがパンくず不要。更新履歴・ページ一覧（category: 'home'）にも「ホーム ›」を出す
  const isHome = filename === 'index.html';
  const isFavPage = filename === 'お気に入り.html';

  // ── スタイル（スコープ：.sn- prefix で既存CSSと衝突回避） ──
  const css = `
    /* 固定ヘッダーの高さ。sticky な目次や scroll-margin-top を持つページが
       calc(var(--sn-header-h) + 余白) で参照する。
       このスクリプトが読めなかったときは各ページの fallback 値（0px）に戻る。 */
    :root { --sn-header-h: 66px; }
    @media (max-width: 700px) { :root { --sn-header-h: 57px; } }
    /* #id へ飛んだとき、見出しが固定ヘッダーの下に隠れないようにする（確認テストの「詳しく ›」など）。
       :where で詳細度を0にしてあるので、ページ側の scroll-margin-top の指定が優先される */
    :where([id]) { scroll-margin-top: calc(var(--sn-header-h) + 14px); }
    .sn-wrap { display: contents; font-family: "Noto Sans JP", sans-serif; }
    .sn-header {
      background: #ffffff;
      border-bottom: 1px solid #d8dde8;
      padding: 12px 24px;
      position: sticky; top: 0; z-index: 100;
    }
    .sn-header-inner {
      max-width: 1000px; margin: 0 auto;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
    }
    .sn-nav { display: flex; gap: 4px; align-items: center; flex-wrap: wrap; justify-content: flex-end; }
    .sn-nav a {
      font-size: 14px; font-weight: 500; color: #444;
      text-decoration: none; padding: 8px 14px; border-radius: 6px;
      white-space: nowrap;
      transition: background 0.15s, color 0.15s;
    }
    /* 項目が増えても1行に収まるよう、狭めのPC幅では余白を詰める（ラベル内では改行させない） */
    @media (max-width: 1000px) {
      .sn-nav a { padding: 8px 9px; }
      .sn-header-inner { gap: 10px; }
    }
    .sn-nav a:hover { background: #f0f4fa; color: #1e5fa8; }
    .sn-nav a.sn-active { color: #1e5fa8; font-weight: 700; }
    /* お気に入りの一覧は☰メニューの中だけに出す（PCの横並びは幅が足りず折り返すので足さない。2026-12-06） */
    .sn-nav a.sn-nav-fav { display: none; }
    .sn-nav-fav svg { width: 14px; height: 14px; margin-right: 6px; fill: #c99a2e; stroke: #c99a2e; vertical-align: -1px; }
    /* 左端のロゴは 2026-12-16 に外した（社外にも見える公開サイトで、会社のロゴを出す利点がない）。メニューが畳まれるスマホでも検索とメニューを右に寄せる */
    .sn-actions { display: flex; align-items: center; gap: 8px; margin-left: auto; }
    .sn-toggle {
      display: none; background: none; border: none; cursor: pointer;
      width: 36px; height: 36px; padding: 0;
      align-items: center; justify-content: center;
    }
    .sn-toggle svg { width: 22px; height: 22px; stroke: #222; stroke-width: 2; fill: none; stroke-linecap: round; }

    /* 検索ボタン（ヘッダー埋め込み用：FOUC防止のためここで定義） */
    .sn-search-btn {
      background: #e8f0fb; border: 1px solid transparent;
      border-radius: 8px;
      padding: 6px 12px 6px 10px;
      cursor: pointer;
      display: flex; align-items: center; gap: 8px;
      font-family: inherit; font-size: 13px; font-weight: 700;
      color: #1e5fa8;
      transition: background 0.15s, border-color 0.15s;
    }
    .sn-search-btn:hover { background: #d6e4f6; border-color: #1e5fa8; }
    .sn-search-btn svg {
      width: 14px; height: 14px;
      stroke: currentColor; fill: none; stroke-width: 2.2;
      stroke-linecap: round; stroke-linejoin: round;
    }
    .sn-search-btn kbd {
      background: #fff; border: 1px solid #c9d8ee;
      border-radius: 3px; padding: 0 5px;
      font-family: inherit; font-size: 10px; font-weight: 700;
      color: #1e5fa8;
    }
    /* スマホでもラベルは残す（虫眼鏡だけだと押せば検索できると気づかれないため）。
       ナビがハンバーガーに畳まれて横幅が空くので、短いラベルなら収まる */
    @media (max-width: 700px) {
      .sn-search-btn kbd { display: none; }
      .sn-search-btn { padding: 7px 10px; gap: 6px; }
      .sn-search-btn svg { width: 16px; height: 16px; }
      .sn-search-btn span.sn-search-label { font-size: 12px; }
    }

    /* パンくず */
    .sn-crumb {
      max-width: 1000px; margin: 0 auto;
      padding: 16px 24px 20px;
      font-size: 14px; color: #555;
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px;
    }
    .sn-crumb a { color: #1e5fa8; text-decoration: none; }
    .sn-crumb a:hover { text-decoration: underline; }
    .sn-crumb-sep { color: #777; font-size: 14px; font-weight: 700; }
    .sn-crumb-current { color: #555; font-weight: 400; }

    /* カテゴリの柱（パンくずの下の1列）
       いまいる柱は淡い青の地に青文字（塗りの青に白文字は使わない）。
       スマホでは折り返さず横に流す。右端を少し見せて続きがあると分かるようにする。 */
    .sn-pillars { max-width: 1000px; margin: -8px auto 18px; padding: 0 24px; }
    .sn-pillars-inner {
      display: flex; align-items: center; gap: 12px;
      border-top: 0.5px solid #d1d5db; border-bottom: 0.5px solid #d1d5db;
      padding: 8px 0;
    }
    .sn-pillars-label {
      flex-shrink: 0; font-size: 12px; font-weight: 700; color: #5e6470;
      text-decoration: none; letter-spacing: .04em;
    }
    .sn-pillars-label:hover { color: #1e5fa8; }
    .sn-pillars-list { display: flex; flex-wrap: wrap; gap: 6px; }
    .sn-pillars-list a {
      font-size: 13.5px; font-weight: 500; color: #333; text-decoration: none;
      padding: 4px 12px; border-radius: 999px; border: 0.5px solid transparent;
      white-space: nowrap;
    }
    .sn-pillars-list a:hover { background: #f0f4fa; color: #1e5fa8; }
    .sn-pillars-list a.sn-here { background: #e4eef9; color: #1e5fa8; font-weight: 700; }
    @media (max-width: 700px) {
      .sn-pillars { margin: 8px 0 12px; padding: 0 0 0 16px; }
      .sn-pillars-inner { gap: 8px; padding: 6px 0; }
      .sn-pillars-label { display: none; }
      .sn-pillars-list {
        flex-wrap: nowrap; overflow-x: auto; padding-right: 12px;
        scrollbar-width: none; -webkit-overflow-scrolling: touch;
      }
      .sn-pillars-list::-webkit-scrollbar { display: none; }
      .sn-pillars-list a { font-size: 13px; padding: 5px 11px; }
    }
    @media print { .sn-pillars { display: none; } }

    /* 最終更新日（パンくずの続き）
       検索やフォーラムのリンクで個別ページに直接来た人は、いつ時点の内容か分からなかった。
       制度の資料なので、読み始める位置で日付が見えるようにする。
       右端に置くと、タイトル右の点数バッジの真上に並んでバッジの見出しのように見える
       （麻薬管理指導加算・特定薬剤管理指導加算２などで発生）。パンくずの続きに置く。 */
    .sn-crumb-updated {
      font-size: 12px; color: #5e6470; font-weight: 500;
      white-space: nowrap;
    }
    .sn-crumb-updated::before {
      content: "";
      display: inline-block;
      width: 1px; height: 11px;
      background: #ccd2dc;
      margin-right: 9px;
      vertical-align: -1px;
    }
    .sn-crumb-updated[hidden] { display: none; }
    .sn-crumb-updated .sn-upd-date { font-weight: 700; color: #444; }
    @media (max-width: 700px) {
      .sn-crumb-updated { width: 100%; font-size: 11px; }
      .sn-crumb-updated::before { display: none; }

      /* 個別ページ（3段）のパンくずは、スマホでは現在ページ名を出さない。
         真下の H1 と同じ文字列で、長いページ名だと2〜3行に折り返して
         本文が画面から押し出されていた（2026-09-02 の計測で最大117px）。
         最終更新日は同じ行の右端に寄せて1行に収める。 */
      .sn-crumb--page .sn-crumb-current,
      .sn-crumb--page .sn-crumb-sep-last { display: none; }
      .sn-crumb--page .sn-crumb-updated {
        width: auto; margin-left: auto; font-size: 11px;
      }
    }

    /* 同じカテゴリーの他のページ（本文の最後に自動で置く）
       フォーラムから個別ページに直接来る人が大半で、読み終えたあとの行き先がないため */
    .sn-siblings {
      max-width: 1000px; margin: 40px auto 0;
      padding: 22px 24px 8px;
      border-top: 1px solid #d8dde8;
      font-family: "Noto Sans JP", sans-serif;
    }
    .sn-sib-head {
      display: flex; align-items: baseline; gap: 12px; flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .sn-sib-title { font-size: 14px; font-weight: 700; color: #222; }
    .sn-sib-hub { margin-left: auto; font-size: 12px; font-weight: 700; color: #1e5fa8; text-decoration: none; white-space: nowrap; }
    .sn-sib-hub:hover { text-decoration: underline; }
    .sn-sib-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2px 24px; }
    .sn-sib-grid a {
      display: flex; align-items: baseline; gap: 8px;
      padding: 7px 2px; font-size: 13px; line-height: 1.55;
      color: #444; text-decoration: none;
      border-bottom: 0.5px solid #eef0f4;
    }
    .sn-sib-grid a::before { content: "›"; color: #1e5fa8; font-weight: 700; flex-shrink: 0; }
    .sn-sib-grid a:hover { color: #1e5fa8; }
    /* 柱ごとのまとまり（CATEGORIES に pillars があるカテゴリ） */
    .sn-sib-groups { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px 24px; }
    .sn-sib-group { padding-top: 8px; border-top: 2px solid #e4eef9; }
    .sn-sib-group.sn-sib-here { border-top-color: #1e5fa8; }
    .sn-sib-gtitle { display: block; font-size: 13.5px; font-weight: 700; color: #1e5fa8; text-decoration: none; padding: 2px 0 4px; }
    .sn-sib-gtitle:hover { text-decoration: underline; }
    .sn-sib-gitems a {
      display: flex; align-items: baseline; gap: 6px;
      padding: 4px 0; font-size: 12.5px; line-height: 1.5; color: #444; text-decoration: none;
    }
    .sn-sib-gitems a::before { content: "›"; color: #1e5fa8; font-weight: 700; flex-shrink: 0; }
    .sn-sib-gitems a:hover { color: #1e5fa8; }
    .sn-sib-groups + .sn-sib-grid { margin-top: 12px; }

    /* 一覧の開閉（スマホだけ閉じる）。
       PC は details を open のままにし、取っ手（summary）を隠すので今までと同じ見た目。
       スマホでは一覧が45行・約1,500px あり、本文を読み終えた直後に通過させていた。
       スマホの開閉の見た目はサイト共通の assets/fold.css（class="fold-in"）。 */
    details.sn-sib-fold { border: 0; background: none; border-radius: 0; }
    details.sn-sib-fold[open] > .sn-sib-more { display: none; }

    /* モバイル */
    @media (max-width: 700px) {
      .sn-siblings { margin-top: 28px; padding: 18px 16px 4px; }
      .sn-sib-grid { grid-template-columns: 1fr; }
      .sn-sib-groups { grid-template-columns: 1fr; gap: 10px; }
      .sn-sib-hub { margin-left: 0; }
      details.sn-sib-fold { border: 1px solid var(--fold-line, #c9d3df); background: #fff; border-radius: 8px; margin-bottom: 14px; }
      details.sn-sib-fold[open] > .sn-sib-more { display: flex; }
      details.sn-sib-fold > .sn-sib-more { font-size: 13.5px; }
      details.sn-sib-fold > .sn-sib-grid { padding: 6px 13px 8px; }
      .sn-header { padding: 10px 16px; }
      .sn-toggle { display: flex; }
      .sn-nav {
        display: none;
        position: absolute; top: 100%; left: 0; right: 0;
        background: #fff; border-bottom: 1px solid #d8dde8;
        flex-direction: column; gap: 0; padding: 8px 16px 12px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.05);
      }
      .sn-nav.sn-open { display: flex; }
      .sn-nav a { padding: 12px 8px; border-radius: 0; border-bottom: 1px solid #f0f2f5; }
      .sn-nav a:last-child { border-bottom: none; }
      .sn-nav a.sn-nav-fav { display: block; }
      .sn-crumb { padding: 8px 16px 0; }
    }

    /* 印刷時は共通ヘッダー・パンくずを除外（本文だけ印刷） */
    /* 全ページ最下部の免責（buildDisclaimer）。読ませる文字なので --txt-3 相当の濃さ */
    .sn-disclaimer {
      max-width: 1000px; margin: 32px auto 0; padding: 16px 24px 0;
      border-top: 0.5px solid #d1d5db;
      font-family: "Noto Sans JP", sans-serif;
      font-size: 12.5px; line-height: 1.7; color: #5e6470; text-align: center;
    }
    @media (max-width: 700px) {
      .sn-disclaimer { margin-top: 24px; padding: 14px 16px 0; font-size: 12px; }
    }
    @media print {
      .sn-header, .sn-crumb, .sn-siblings, .sn-disclaimer { display: none !important; }
    }

    /* 印刷したときだけ、1枚目の右上にこのページのQRと印刷日（buildPrintQr） */
    .sn-printqr { display: none; }
    @media print {
      .sn-printqr {
        display: flex !important; justify-content: flex-end; align-items: center; gap: 2.5mm;
        margin: 0 0 2mm; break-inside: avoid; break-after: avoid;
        font-family: "Noto Sans JP", sans-serif; color: #444444; line-height: 1.45; text-align: right;
      }
      .sn-printqr-txt { font-size: 8.5pt; }
      .sn-printqr-txt b { display: block; font-weight: 700; }
      .sn-printqr-code { width: 18mm; height: 18mm; flex-shrink: 0; }
      .sn-printqr-code svg { display: block; width: 100%; height: 100%; }
      /* sn-printqr-float：本文を押し下げず、置いた枠の右上に重ねる（タイトルの右の余白など。枠に position:relative が必要） */
      .sn-printqr-float { position: absolute; top: 0; right: 0; }
      .sn-printqr-float .sn-printqr { margin: 0; }
      .sn-printqr-float .sn-printqr-code { width: 16mm; height: 16mm; }
    }
  `;

  // ── HTML 構築 ──
  // 事務スタッフ向け（jimu）はナビに出さない（項目過多回避。トップカード・検索・パンくずで到達できる）
  const navItems = [
    { cat: 'home', label: 'ホーム' },
    { cat: 'kasan', label: '算定項目まとめ' },
    { cat: 'checklist', label: 'チェックリスト' },
    { cat: 'tools', label: 'ツール' },
    { cat: 'knowledge', label: 'ナレッジ' },
    { cat: 'yakureki', label: '薬歴' },
    // 改定資料は見る人が減ったので最後に置く（2026-11-12）。原文・疑義解釈もこの中にある
    { cat: 'kaitei', label: '原文・改定資料' },
  ];

  const navHtml = navItems
    .map(
      (n) =>
        `<a href="${u(CATEGORIES[n.cat].url)}" class="${
          category === n.cat ? 'sn-active' : ''
        }">${n.label}</a>`
    )
    .join('') +
    `<a href="${u('お気に入り.html')}" class="sn-nav-fav${isFavPage ? ' sn-active' : ''}"><svg viewBox="0 0 24 24" width="14" height="14" fill="#c99a2e" stroke="#c99a2e" aria-hidden="true"><polygon points="12 2.8 14.9 8.9 21.5 9.7 16.6 14.2 17.9 20.8 12 17.5 6.1 20.8 7.4 14.2 2.5 9.7 9.1 8.9" /></svg>お気に入り</a>`;

  // パンくず（ホーム以外で表示）
  let crumbHtml = '';
  let showUpdated = false; // 最終更新日は個別ページだけ（ハブは各カードに出ている）
  if (!isHome && category) {
    const cat = CATEGORIES[category];
    // home 直下のページ（更新履歴・ページ一覧）は「ホーム › ページ名」の2段
    const isCategoryLanding = filename === cat.url || category === 'home';
    if (isCategoryLanding) {
      crumbHtml = `
        <nav class="sn-crumb" aria-label="パンくずリスト">
          <a href="${u('index.html')}">ホーム</a>
          <span class="sn-crumb-sep">›</span>
          <span class="sn-crumb-current">${category === 'home' ? pageInfo.title : cat.name}</span>
        </nav>`;
    } else {
      crumbHtml = `
        <nav class="sn-crumb sn-crumb--page" aria-label="パンくずリスト">
          <a href="${u('index.html')}">ホーム</a>
          <span class="sn-crumb-sep">›</span>
          <a href="${u(cat.url)}">${cat.name}</a>${
            // 親ページ（PAGES の parent）があれば1段足す：ホーム › 薬歴 › ハイリスク薬 › 抗うつ薬
            pageInfo.parent && PAGES[pageInfo.parent]
              ? `
          <span class="sn-crumb-sep">›</span>
          <a href="${u(pageInfo.parent)}">${parentLabel(pageInfo.parent)}</a>`
              : ''
          }
          <span class="sn-crumb-sep sn-crumb-sep-last">›</span>
          <span class="sn-crumb-current">${pageInfo.title}</span>
          <span class="sn-crumb-updated" id="sn-updated" hidden></span>
        </nav>`;
      showUpdated = true;
    }
  }

  const headerHtml = `
    <div class="sn-wrap">
      <header class="sn-header">
        <div class="sn-header-inner">
          <nav class="sn-nav" id="sn-nav">${navHtml}</nav>
          <div class="sn-actions">
            <button class="sn-search-btn" id="sn-search-btn" aria-label="サイト内検索">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <span class="sn-search-label">資料を検索</span>
              <kbd>/</kbd>
            </button>
            <button class="sn-toggle" id="sn-toggle" aria-label="メニュー">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
          </div>
        </div>
      </header>
      ${crumbHtml}
      ${pillarsHtml()}
    </div>
  `;

  // パンくずの親の表示名。柱にあれば柱の短い名前（「ハイリスク薬」）、なければページ名
  function parentLabel(file) {
    const cat = CATEGORIES[category];
    const p = cat && cat.pillars && cat.pillars.find((x) => x.url === file);
    return p ? p.label : PAGES[file].title;
  }

  // ── カテゴリの柱（CATEGORIES の pillars）を個別ページの上に1列で出す ──
  // 検索などで途中のページに来た人が、同じカテゴリの他の柱へ1クリックで移れるように（2026-10-13）。
  // カテゴリの入口ページには出さない（入口そのものが柱の一覧なので）。
  function pillarsHtml() {
    const cat = category && CATEGORIES[category];
    if (!cat || !cat.pillars || filename === cat.url) return '';
    const here = (p) => p.url === filename || (p.match || []).some((m) => filename.startsWith(m));
    return `
      <nav class="sn-pillars" aria-label="${cat.pillarsLabel || cat.name}の柱">
        <div class="sn-pillars-inner">
          <a class="sn-pillars-label" href="${u(cat.url)}">${cat.pillarsLabel || cat.name}</a>
          <div class="sn-pillars-list">${cat.pillars
            .map((p) => `<a href="${u(p.url)}"${here(p) ? ' class="sn-here" aria-current="page"' : ''}>${p.label}</a>`)
            .join('')}</div>
        </div>
      </nav>`;
  }

  // ── favicon・ホーム画面用アイコン・マニフェストの自動注入 ──
  // 種類ごとに、ページ側に指定がなければ足す。
  // ICON_V はアイコンを描き直したときに上げる（スマホが古い絵を覚えたままになるのを防ぐ）。
  // index.html・updates.html・404.html は head に直接書いているので、上げたらそちらの ?v= も揃える。
  const ICON_V = '3';
  const iconHref = (f) => u('assets/icons/' + f) + '?v=' + ICON_V;
  const addLink = (attrs) => {
    const link = document.createElement('link');
    Object.entries(attrs).forEach(([k, v]) => link.setAttribute(k, v));
    document.head.appendChild(link);
  };
  if (!document.querySelector('link[rel="icon"]')) {
    addLink({ rel: 'icon', href: iconHref('favicon.ico'), sizes: '32x32' });
    addLink({ rel: 'icon', type: 'image/svg+xml', href: iconHref('favicon.svg') });
    addLink({ rel: 'icon', type: 'image/png', sizes: '32x32', href: iconHref('favicon.png') });
  }
  if (!document.querySelector('link[rel="apple-touch-icon"]')) {
    addLink({ rel: 'apple-touch-icon', sizes: '180x180', href: iconHref('apple-touch-icon.png') });
  }
  if (!document.querySelector('link[rel="manifest"]')) {
    addLink({ rel: 'manifest', href: iconHref('site.webmanifest') });
  }

  // ── 共通・印刷レイアウト（assets/print.css）を全ページへ注入 ──
  // カード／ボックスで組んだページの印刷枚数を減らす。個別ページのインライン
  // @media print より後に読み込まれ、古い印刷指定を上書きする。
  // 除外：① checklist カテゴリ（印刷1枚に個別調整済みのため共通CSSを当てない）
  //       ② <meta name="sn-no-print-css"> を置いたページ（任意で個別に除外）
  const skipPrintCss = category === 'checklist' || document.querySelector('meta[name="sn-no-print-css"]');
  if (!skipPrintCss && !document.querySelector('link[data-sn-print]')) {
    const printCss = document.createElement('link');
    printCss.rel = 'stylesheet';
    printCss.media = 'print';
    printCss.href = u('assets/print.css');
    printCss.setAttribute('data-sn-print', '');
    document.head.appendChild(printCss);
  }

  // ── ページ頭の共通スタイル（assets/page-head.css）を全ページへ注入 ──
  // スマホでタイトル横の点数ブロックを横1行にする。個別ページのインライン
  // <style> より後に読み込まれるので、同じ詳細度ならこちらが勝つ。
  // .score-block を持たないページでは何も起きないので、条件分けはしない。
  if (!document.querySelector('link[data-sn-page-head]')) {
    const headCss = document.createElement('link');
    headCss.rel = 'stylesheet';
    headCss.href = u('assets/page-head.css');
    headCss.setAttribute('data-sn-page-head', '');
    document.head.appendChild(headCss);
  }

  // ── 折りたたみの共通の見た目（assets/fold.css）を全ページへ注入 ──
  // 折りたたみのあるページは <head> で読み込んでいる（読み込みが遅れて一瞬古い見た目になるのを防ぐため）。
  // 書き忘れたページと、このファイルが作る「他のページ」の一覧のために、無ければここで足す。
  if (!document.querySelector('link[href$="assets/fold.css"]')) {
    const foldCss = document.createElement('link');
    foldCss.rel = 'stylesheet';
    foldCss.href = u('assets/fold.css');
    document.head.appendChild(foldCss);
  }

  // ── スマホ幅で横に切れる表を読みやすくする（assets/table-fit.js）──
  // PCと印刷では何もしない。表ごとの指定（data-tf）はファイルの先頭に書いてある。
  if (document.querySelector('table') && !document.querySelector('script[src$="assets/table-fit.js"]')) {
    const tf = document.createElement('script');
    tf.src = u('assets/table-fit.js');
    document.head.appendChild(tf);
  }

  // ── 検索エンジン非掲載（社内専用サイト）：全ページに noindex を注入 ──
  // 既に <meta name="robots"> があるページはスキップ（個別指定を尊重）
  if (!document.querySelector('meta[name="robots"]')) {
    const robots = document.createElement('meta');
    robots.setAttribute('name', 'robots');
    robots.setAttribute('content', 'noindex,nofollow,noarchive');
    document.head.appendChild(robots);
  }

  // ── 注入 ──
  const styleEl = document.createElement('style');
  styleEl.textContent = css;
  document.head.appendChild(styleEl);

  // 既存の body padding-top を打ち消す（個別ページ用）
  const bodyStyleFix = document.createElement('style');
  bodyStyleFix.textContent = `body { padding-top: 0 !important; }`;
  document.head.appendChild(bodyStyleFix);

  const container = document.createElement('div');
  container.innerHTML = headerHtml.trim();
  document.body.insertBefore(container.firstChild, document.body.firstChild);

  // ヘッダーの実際の高さを --sn-header-h に入れる（2026-12-09）。
  // 約700〜900pxの幅ではメニューが2段に折り返して高さが111pxほどになり、
  // CSSの決め打ち（66px）では #見出し へ飛んだとき見出しがヘッダーの裏に隠れていた。
  // 幅を変えたときやフォントの読み込みで高さが変わっても追いかける。
  const snHeader = document.querySelector('.sn-header');
  if (snHeader) {
    const setH = () => {
      const h = Math.round(snHeader.getBoundingClientRect().height);
      if (h > 0) document.documentElement.style.setProperty('--sn-header-h', h + 'px');
    };
    setH();
    if (window.ResizeObserver) new ResizeObserver(setH).observe(snHeader);
    else window.addEventListener('resize', setH);
  }

  // スマホで柱が横に流れるとき、いまいる柱が見える位置まで送っておく
  const pillarHere = document.querySelector('.sn-pillars-list a.sn-here');
  if (pillarHere) {
    const list = pillarHere.parentNode;
    if (list.scrollWidth > list.clientWidth) list.scrollLeft = Math.max(0, pillarHere.offsetLeft - list.offsetLeft - 24);
  }

  // ハンバーガー開閉
  const toggle = document.getElementById('sn-toggle');
  const nav = document.getElementById('sn-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('sn-open'));
  }

  // ── 最終更新日をパンくずの右端に出す ──
  // 日付は page-meta.js（git のコミット日から生成）を使うので、ページ側の記入は要らない。
  // 90日より前は出さない（古い日付だけが目立って、内容が変わっていないだけのページが
  // 使えないものに見えるため）。ハブは各カードに日付が出ているので対象外。
  function renderUpdated() {
    if (!showUpdated) return;
    const slot = document.getElementById('sn-updated');
    const entry = window.__pageMeta && window.__pageMeta[filename];
    if (!slot || !entry || !entry.lastUpdated) return;

    const d = new Date(entry.lastUpdated + 'T00:00:00');
    if (isNaN(d.getTime())) return;
    // チェックリストは、印刷した紙の右下の余白に「○年○月○日版」を出す（2026-11-17）。
    // 店舗の紙が今の版かどうかを、ハブの一覧の日付と見比べて確かめられるように。
    // 余白に出すので本文は1行も押し下げない（1枚に収めたものが2枚にならない）。古い日付でも出す。
    if (category === 'checklist' && !document.getElementById('sn-print-ver')) {
      const ver = `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日版`;
      const st = document.createElement('style');
      st.id = 'sn-print-ver';
      st.textContent = `@media print { @page { @bottom-right { content: "${ver}"; font-family: "Noto Sans JP", sans-serif; font-size: 7pt; color: #444444; } } }`;
      document.head.appendChild(st);
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (Math.floor((today - d) / 86400000) > 90) return;

    slot.innerHTML =
      '最終更新 <span class="sn-upd-date">' +
      `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日` +
      '</span>';
    slot.hidden = false;
  }

  if (showUpdated) {
    if (window.__pageMeta) {
      renderUpdated();
    } else if (!document.querySelector('script[data-page-meta]')) {
      const s = document.createElement('script');
      s.src = u('assets/page-meta.js');
      s.defer = true;
      s.dataset.pageMeta = '1';
      s.onload = renderUpdated;
      document.head.appendChild(s);
    } else {
      // 既にページ側が読み込み中（ハブ用の記述が残っているページ）
      document.addEventListener('DOMContentLoaded', renderUpdated);
    }
  }

  // ── サイト内検索スクリプトを自動ロード ──
  // 見出しの索引（assets/search-index.js・約38KB）はここでは読まない。
  // 検索を初めて開いたときに site-search.js が、探し方の本体（search-core.js）・本文の索引（search-body.js）と一緒に読む（大半のページ表示では使わないため）。
  if (!document.querySelector('script[data-site-search]')) {
    const s = document.createElement('script');
    s.src = u('assets/site-search.js');
    s.defer = true;
    s.dataset.siteSearch = '1';
    document.head.appendChild(s);
  }

  // ── トップへ戻るFABを自動ロード ──
  if (!document.querySelector('script[data-site-fab]')) {
    const s = document.createElement('script');
    s.src = u('assets/site-fab.js');
    s.defer = true;
    s.dataset.siteFab = '1';
    document.head.appendChild(s);
  }

  // ── 最近見たページ（履歴の記録）を自動ロード ──
  if (!document.querySelector('script[data-site-recents]')) {
    const s = document.createElement('script');
    s.src = u('assets/site-recents.js');
    s.defer = true;
    s.dataset.siteRecents = '1';
    document.head.appendChild(s);
  }

  // ── お気に入り（☆ボタンと保存）を自動ロード ──
  // URLに一覧を書き込むときの7文字は shortId と同じ計算を使う（site-favorites.js から呼ぶ）
  window.SITE_SHORT_ID = shortId;
  if (!document.querySelector('script[data-site-favorites]')) {
    const s = document.createElement('script');
    s.src = u('assets/site-favorites.js');
    s.defer = true;
    s.dataset.siteFavorites = '1';
    document.head.appendChild(s);
  }

  // ── 同じカテゴリーの他のページを本文の最後に置く ──
  // フォーラムのリンクから個別ページに直接来る人が大半で、読み終えたあとの
  // 行き先がヘッダーのナビしかなかった（2026-08-06 のアクセス解析で判明）。
  // PAGES から作るので、ページ側の追記は要らない。
  function buildSiblings() {
    if (!category || category === 'home') return;      // トップ・更新履歴・ページ一覧には出さない
    const cat = CATEGORIES[category];
    if (!cat || filename === cat.url) return;          // まとめページ自身には出さない（既に全部並んでいる）
    if (document.querySelector('.sn-siblings')) return;

    const siblings = Object.entries(PAGES).filter(
      ([file, info]) => info.category === category && file !== filename && file !== cat.url
    );
    if (siblings.length < 2) return;

    // 柱（pillars）があるカテゴリは、柱ごとにまとめて出す（2026-10-20）。
    // 薬歴は16ページのうち9ページがハイリスクで、平らに並べると他の柱が埋もれていたため。
    let gridHtml;
    if (cat.pillars) {
      const inPillar = (p, file) => file === p.url || (p.match || []).some((m) => file.startsWith(m));
      const used = new Set();
      const groups = cat.pillars.map((p) => {
        const members = Object.keys(PAGES).filter(
          (file) => PAGES[file].category === category && file !== p.url && file !== cat.url && inPillar(p, file)
        );
        members.forEach((m) => used.add(m));
        used.add(p.url);
        const here = filename === p.url || members.includes(filename);
        return (
          `<div class="sn-sib-group${here ? ' sn-sib-here' : ''}">` +
          `<a class="sn-sib-gtitle" href="${encodeURI(u(p.url))}">${esc((PAGES[p.url] && PAGES[p.url].title) || p.label)}</a>` +
          (members.length
            ? '<div class="sn-sib-gitems">' +
              // 柱の名前で始まる題名は、その部分を落とす（「ハイリスク薬 抗うつ薬」→「抗うつ薬」）
              members
                .map((f) => {
                  const t = PAGES[f].title;
                  const short = t.startsWith(p.label + ' ') ? t.slice(p.label.length + 1) : t;
                  return `<a href="${encodeURI(u(f))}">${esc(short)}</a>`;
                })
                .join('') +
              '</div>'
            : '') +
          '</div>'
        );
      });
      const rest = siblings.filter(([file]) => !used.has(file));
      gridHtml =
        '<div class="sn-sib-groups">' + groups.join('') + '</div>' +
        (rest.length
          ? '<div class="sn-sib-grid">' +
            rest.map(([file, info]) => `<a href="${encodeURI(u(file))}">${esc(info.title)}</a>`).join('') +
            '</div>'
          : '');
    } else {
      gridHtml =
        '<div class="sn-sib-grid">' +
        siblings.map(([file, info]) => `<a href="${encodeURI(u(file))}">${esc(info.title)}</a>`).join('') +
        '</div>';
    }

    const nav = document.createElement('nav');
    nav.className = 'sn-siblings';
    nav.setAttribute('aria-label', '同じカテゴリーのページ');
    // 一覧は details に入れておき、スマホのときだけ閉じる（下の mq 参照）。
    // 既定を open にしておくのは、JSが途中で止まっても今までどおり全部見えるようにするため。
    nav.innerHTML =
      '<div class="sn-sib-head">' +
      `<span class="sn-sib-title">${esc(cat.name)}の他のページ</span>` +
      `<a class="sn-sib-hub" href="${encodeURI(u(cat.url))}">まとめページへ ›</a>` +
      '</div>' +
      '<details class="sn-sib-fold fold-in" open>' +
      `<summary class="sn-sib-more">すべて見る（${siblings.length}）</summary>` +
      gridHtml +
      '</details>';

    // ページ末尾のフッターがあればその手前に置く（フッターより下に出さない）
    const foot = document.querySelector('body > footer, body > .page-foot');
    if (foot) foot.parentNode.insertBefore(nav, foot);
    else document.body.appendChild(nav);

    // スマホ幅では閉じる。幅が変わったら追従する（回転・ウィンドウ幅の変更）
    const fold = nav.querySelector('.sn-sib-fold');
    const mq = window.matchMedia('(max-width: 700px)');
    const sync = () => {
      const want = !mq.matches;
      if (fold.open !== want) fold.open = want;
    };
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else if (mq.addListener) mq.addListener(sync);   // 古いSafari
    window.addEventListener('resize', sync);          // change が来ない環境の保険
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  // ── 全ページの最下部に免責の一文 ──
  // 検索やフォーラムのリンクから資料ページに直接来た人にも、公式の通知ではないことが伝わるように。
  // 以前はトップ・一部のハブにしか書いていなかった（2026-09-11 に119枚中16枚と判明）。
  // ページ本文に同じ文言が既にあるページ（トップ・改定資料一覧・更新履歴）は出さない。
  // 印刷では出さない（1枚に収めてあるチェックリスト等が2枚目に押し出されるため）。
  const DISCLAIMER = '公式の通知・告示ではありません';
  function buildDisclaimer() {
    if (document.querySelector('.sn-disclaimer')) return;
    if (document.body.textContent.indexOf(DISCLAIMER) !== -1) return;
    const p = document.createElement('p');
    p.className = 'sn-disclaimer';
    p.textContent = '※このサイトの資料は情報管理室が独自に作成したものです。' + DISCLAIMER + '。';
    document.body.appendChild(p);
  }

  // ── 印刷したときだけ、1枚目の右上にこのページのQRと印刷日を出す ──
  // 紙で回覧・掲示したあとも、スマホで最新のページを開けるように。
  // QRは assets/vendor/qrcode.js（MIT）でブラウザの中で作る。外部のサービスは使わない。
  // ローカルで開いていても公開URLを載せる。トップと <meta name="sn-no-print-qr"> のページは出さない。
  // 本文の上に1行（約2cm）足すので、1枚に収めてあるチェックリストには自動では出さない。
  // チェックリストは、置き場所をページ側で決めて <div class="sn-printqr-slot"></div> を書いたときだけ出す
  // （改定で刷り直すときに、収まりを確かめてから置く）。
  // QRに入れるのは短いURL（q/ + ページのパスから作る7文字）。日本語のファイル名をそのまま入れると
  // 約270文字になり、16mm角では1マス0.26mmと細かすぎて読み取りにくかったため（2026-10-10）。
  // q/○○○○○○○ は存在しないURLなので 404.html が受け、同じ計算で page-meta.json から探して転送する。
  const PUBLIC_ROOT = 'https://m-kimura1982.github.io/shared-pages/';
  function shortId(s) {
    // FNV-1a（32bit）。404.html の shortId と同じ計算にしておくこと
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('000000' + h.toString(36)).slice(-7);
  }
  function buildPrintQr() {
    if (isHome || document.querySelector('meta[name="sn-no-print-qr"]') || document.querySelector('.sn-printqr')) return;
    const slot = document.querySelector('.sn-printqr-slot');
    if (category === 'checklist' && !slot) return;
    // 未登録のページ（draft/ など）は page-meta.json に載らず転送できないので、今までどおり全文のURL
    const url = PAGES[pageKey] ? PUBLIC_ROOT + 'q/' + shortId(pageKey) : PUBLIC_ROOT + encodeURI(pageKey);
    const box = document.createElement('div');
    box.className = 'sn-printqr';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="sn-printqr-txt"><b>最新の内容はQRから</b><span class="sn-printqr-date"></span></div><div class="sn-printqr-code"></div>';
    // 本文の直前に置く（.page のないページは body の先頭。共通ヘッダーは印刷では消えるので前後は問わない）
    const anchor = document.querySelector('.page');
    if (slot) slot.appendChild(box);
    else if (anchor) anchor.parentNode.insertBefore(box, anchor);
    else document.body.insertBefore(box, document.body.firstChild);

    const setDate = () => {
      const d = new Date();
      box.querySelector('.sn-printqr-date').textContent = d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日 印刷';
    };
    setDate();
    window.addEventListener('beforeprint', setDate);

    const draw = () => {
      const qr = window.qrcode(0, 'M'); // M：汚れ・かすれに少し強い（短いURLなのでマスは粗いまま）
      qr.addData(url);
      qr.make();
      box.querySelector('.sn-printqr-code').innerHTML = qr.createSvgTag({ cellSize: 1, margin: 2, scalable: true });
    };
    if (window.qrcode) { draw(); return; }
    const s = document.createElement('script');
    s.src = u('assets/vendor/qrcode.js');
    s.onload = draw;
    document.head.appendChild(s);
  }

  function buildFoot() {
    buildSiblings();
    buildDisclaimer();
    buildPrintQr();
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildFoot);
  } else {
    buildFoot();
  }
})();
