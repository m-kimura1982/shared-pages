/* 疾患ページの行き来（先頭の切り替えバー＋末尾の「続けて読む」）と、入口の一覧
   ページを足すときは PAGES に1行足すだけでよい。並び順が「前へ／次へ」の順になる（同じ疾患の中だけ）。
   desc はページの説明の正本。入口（index.html）の一覧も末尾の「続けて読む」もここから作るので、
   ほかの場所に説明文を書かない。
   related は別の疾患のページで、つながりがあるもの（why にどこでつながるかを書く）。
   各ページは <body> の先頭で <script src="shikkan-nav.js" defer></script> を読み、
   先頭に空の <div class="sibs"></div> を置く（中身はここで作る）。
   ついでに table.stack の各セルに列の見出し（data-label）を写す（スマホで1行ずつ積むため。shikkan.css）。 */
(function () {
  var PAGES = [
    { file: '心房細動.html', dz: '心房細動', label: '総論',
      desc: '病型、抗凝固するかどうか（CHADS2）、レートとリズム',
      related: [
        { file: '冠動脈疾患_抗血栓療法.html', why: 'ステント後で抗血小板薬も飲んでいるとき' },
        { file: '弁膜症.html', why: '弁膜症性・機械弁でワルファリンになるとき' },
        { file: '心不全.html', why: '心不全を合併しているとき' },
        { file: '甲状腺の病気.html', why: '心房細動の原因になるバセドウ病' } ] },
    { file: '心房細動_抗不整脈薬.html', dz: '心房細動', label: '抗不整脈薬',
      desc: 'Vaughan Williams分類、器質的心疾患の有無で分かれる再発予防の薬、1日量と頓服、薬局で確認すること',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: '腎機能で量が変わる薬を一覧で' } ] },
    { file: '心房細動_抗凝固薬の用量.html', dz: '心房細動', label: '用量を決める',
      desc: 'CCrの分岐点、4剤の減量基準、INRの目標、高齢・高出血リスク',
      related: [
        { file: '慢性腎臓病_渡すときに見ること.html', why: 'eGFRとCCrの取り違え（小柄な高齢者）' },
        { file: '冠動脈疾患_抗血栓療法.html', why: '抗血小板薬との併用期間（PCI後）' },
        { file: '弁膜症.html', why: '機械弁のINR目標' },
        { file: '腎機能で用量が変わる薬.html', why: 'ほかの薬の腎機能の線と並べて見る' },
        { file: '相互作用の勘所.html', why: 'DOAC 4剤の相互作用を横に並べて' } ] },
    { file: '心房細動_抗凝固薬の注意点.html', dz: '心房細動', label: '投薬時の確認事項',
      desc: '併用禁忌、飲み忘れ・一包化、出血リスク、採血の間隔、中和薬',
      related: [
        { file: '抗血栓薬の休薬.html', why: '抜歯・内視鏡・手術ごとの扱いとガイドラインの日数' },
        { file: '冠動脈疾患_抗血栓療法.html', why: '3剤併用と抗血小板薬の休薬' },
        { file: '弁膜症.html', why: '抜歯とワルファリン' },
        { file: '相互作用の勘所.html', why: 'ワルファリンの食べ物と併用薬、DOACの併用薬の扱い' } ] },

    { file: '心不全.html', dz: '心不全', label: '総論',
      desc: 'ステージとLVEF、治療の全体像、処方を疾患の切り口で読む',
      related: [
        { file: '心房細動.html', why: '心房細動を合併しているとき' },
        { file: '疾患で役割が変わる薬.html', why: '同じ薬がほかの疾患で果たす役割' } ] },
    { file: '心不全_薬物療法.html', dz: '心不全', label: '薬物療法',
      desc: '4本柱の用量と増やし方、上乗せの薬、使わない薬、HFpEF、腎機能',
      related: [
        { file: '心房細動.html', why: 'ベラパミル・ジルチアゼムが出ているとき' },
        { file: '冠動脈疾患.html', why: '原因が虚血性心疾患のとき' },
        { file: '慢性腎臓病_薬物療法.html', why: 'CKDのG4・G5で心不全の薬をどう使うか' } ] },
    { file: '心不全_うっ血と利尿薬.html', dz: '心不全', label: 'うっ血と利尿薬',
      desc: '体重の見方、利尿薬の使い分け、電解質、水分と塩分、入院中の薬の変化、退院直後',
      related: [] },
    { file: '心不全_渡すときに見ること.html', dz: '心不全', label: '投薬時の確認事項',
      desc: '増悪のサイン、注意点が変わる薬、併存症、生活について伝えられること',
      related: [
        { file: '心房細動.html', why: '心房細動を合併しているとき（使えない薬・レートとリズム）' },
        { file: '心房細動_抗凝固薬の注意点.html', why: '抗凝固薬も飲んでいるとき' },
        { file: '糖尿病_薬物療法.html', why: '糖尿病を合併しているとき（選び方・心不全で避ける薬）' } ] },
    { file: '心不全_緩和ケア.html', dz: '心不全', label: '緩和ケアとACP',
      desc: 'ACPの進め方、症状ごとの対処、息切れに使うモルヒネ、最期が近づいたとき',
      related: [
        { file: 'COPD.html', why: '息切れの原因に肺の病気があるとき' },
        { file: '高齢者で注意する薬.html', why: '薬を減らすことを考えるとき' } ] },
    { file: '心不全_心アミロイドーシス.html', dz: '心不全', label: '心アミロイドーシス',
      desc: '手根管症候群などの手がかり、進行を抑える3剤、避ける薬',
      related: [
        { file: '心房細動.html', why: '心房細動を合併しているとき' },
        { file: '相互作用の勘所.html', why: 'ロスバスタチンなどの併用薬' } ] },

    { file: '冠動脈疾患.html', dz: '冠動脈疾患', label: '総論',
      desc: '狭心症とACS、症状の薬と予防の薬、胸痛のない心筋梗塞',
      related: [
        { file: '心不全_薬物療法.html', why: '心筋梗塞のあと心不全になったとき' },
        { file: '心房細動.html', why: '心房細動を合併しているとき' },
        { file: '疾患で役割が変わる薬.html', why: 'β遮断薬・Ca拮抗薬がほかの疾患で果たす役割' } ] },
    { file: '冠動脈疾患_抗血栓療法.html', dz: '冠動脈疾患', label: '抗血栓療法',
      desc: 'DAPTの期間、単剤への移行、心房細動を合併したとき、休薬',
      related: [
        { file: '心房細動_抗凝固薬の用量.html', why: 'DOACの用量' },
        { file: '心房細動_抗凝固薬の注意点.html', why: 'DOACの併用禁忌・飲み忘れ' },
        { file: '弁膜症.html', why: '機械弁のワルファリン' },
        { file: '抗血栓薬の休薬.html', why: '抗凝固薬の休薬・処置ごとの扱い・ヘパリン置換' },
        { file: '相互作用の勘所.html', why: 'チカグレロルの併用禁忌とクロピドグレルの向き' } ] },
    { file: '冠動脈疾患_渡すときに見ること.html', dz: '冠動脈疾患', label: '投薬時の確認事項',
      desc: 'ニトロの使い方とED治療薬、毎回聞くこと、DAPT中に伝えること、処方が減ったときの読み方',
      related: [
        { file: '心房細動_抗凝固薬の注意点.html', why: '受診すべき出血の目安・DOACも飲んでいるとき' },
        { file: '心不全_渡すときに見ること.html', why: '心筋梗塞のあと心不全になったとき' } ] },

    { file: '弁膜症.html', dz: '弁膜症', label: '総論',
      desc: '狭窄と逆流、薬の役割、人工弁の抗血栓療法、抜歯とワルファリン、心房細動を合併したとき、当てはまらない思い込み',
      related: [
        { file: '心房細動.html', why: '弁膜症性の心房細動' },
        { file: '冠動脈疾患_抗血栓療法.html', why: '抗血小板薬も飲んでいるとき' },
        { file: '心不全.html', why: '弁膜症から心不全になったとき' } ] },
    { file: '弁膜症_感染性心内膜炎の予防.html', dz: '弁膜症', label: '感染性心内膜炎の予防',
      desc: '対象と処置、アモキシシリン2g単回、経口セフェム、歯磨き、発熱したとき',
      related: [] },
    { file: '弁膜症_渡すときに見ること.html', dz: '弁膜症', label: '投薬時の確認事項',
      desc: '症状の聞き方、ワルファリンで心房細動と違うところ・妊娠、抜歯・手術・内視鏡、弁膜症の種類で注意点が変わる薬',
      related: [
        { file: '心不全_うっ血と利尿薬.html', why: 'むくみ・体重の聞き方' },
        { file: '心房細動_抗凝固薬の注意点.html', why: 'ワルファリンの併用薬・出血の目安' },
        { file: '抗血栓薬の休薬.html', why: '内視鏡の生検・抗血小板薬の休薬で新しいガイドラインと違うところ' },
        { file: '相互作用の勘所.html', why: 'ワルファリンの食べ物と併用薬' } ] },

    { file: '糖尿病.html', dz: '糖尿病', label: '総論',
      desc: '合併症とレガシー効果、インスリン依存状態、HbA1cの目標と高齢者の下限、処方を3つに分けて読む',
      related: [
        { file: '心不全.html', why: 'SGLT2阻害薬が心不全の薬として処方されているとき' },
        { file: '冠動脈疾患.html', why: '心筋梗塞・狭心症を合併しているとき' },
        { file: '疾患で役割が変わる薬.html', why: 'SGLT2阻害薬・GLP-1受容体作動薬のほかの疾患での役割' } ] },
    { file: '糖尿病_薬物療法.html', dz: '糖尿病', label: '薬物療法',
      desc: '選び方の4段、10系統の性格、低血糖を起こす組み合わせ、eGFRで変わる扱い、併用しない組み合わせ',
      related: [
        { file: '慢性腎臓病_薬物療法.html', why: '糖尿病性腎臓病の降圧薬・SGLT2阻害薬・MRA' },
        { file: '心不全_薬物療法.html', why: 'SGLT2阻害薬（心不全の4本柱）' },
        { file: '心不全_渡すときに見ること.html', why: '心不全で禁忌・注意になる糖尿病の薬' } ] },
    { file: '糖尿病_インスリンと注射薬.html', dz: '糖尿病', label: 'インスリンと注射薬',
      desc: '絶対的適応、基礎と追加、BOTから強化療法への段階、しこりと単位、GLP-1の注射',
      related: [] },
    { file: '糖尿病_渡すときに見ること.html', dz: '糖尿病', label: '投薬時の確認事項',
      desc: '低血糖を起こしやすい人、運転、シックデイの薬ごとの扱い、HbA1cのずれ、血糖に影響する併用薬、高齢者',
      related: [
        { file: '心不全_渡すときに見ること.html', why: '心不全があると見るところが変わる薬' },
        { file: '慢性腎臓病_渡すときに見ること.html', why: '腎臓の側から見たシックデイ（NSAIDs・RA系阻害薬・利尿薬）' } ] },

    { file: '慢性腎臓病.html', dz: '慢性腎臓病', label: '総論',
      desc: '防ぎたいのは透析と心血管疾患、eGFRと蛋白尿の重症度分類、紹介の目安、血圧の目標、処方を3つに分けて読む',
      related: [
        { file: '糖尿病.html', why: '糖尿病性腎臓病のとき' },
        { file: '心不全.html', why: '心不全を合併しているとき' } ] },
    { file: '慢性腎臓病_薬物療法.html', dz: '慢性腎臓病', label: '薬物療法',
      desc: '蛋白尿で分かれる降圧薬、G4・G5のRA系阻害薬、SGLT2阻害薬とMRA、カリウム・貧血・リン・酸の薬',
      related: [
        { file: '心不全_薬物療法.html', why: '心不全の4本柱と腎機能' },
        { file: '糖尿病_薬物療法.html', why: 'eGFRで扱いが変わる糖尿病の薬' },
        { file: '腎機能で用量が変わる薬.html', why: '腎機能で量が変わる薬を一覧で' } ] },
    { file: '慢性腎臓病_吸着薬とHIF-PH阻害薬.html', dz: '慢性腎臓病', label: '吸着薬・HIF-PH阻害薬',
      desc: 'リン吸着薬・カリウム吸着薬の飲むタイミングとほかの薬との間隔、HIF-PH阻害薬と鉄・マグネシウムなどの間隔',
      related: [] },
    { file: '慢性腎臓病_渡すときに見ること.html', dz: '慢性腎臓病', label: '投薬時の確認事項',
      desc: '薬の量に使う腎機能（eGFRとCCr）、シックデイに休む薬、NSAIDsが加わる3剤併用、抗ヘルペス薬',
      related: [
        { file: '心房細動_抗凝固薬の用量.html', why: 'DOACのCCrの分岐点' },
        { file: '糖尿病_渡すときに見ること.html', why: '糖尿病の側のシックデイ' },
        { file: '腎機能で用量が変わる薬.html', why: '薬ごとの線と、他院から急に処方される薬の量' } ] },

    { file: 'アトピー性皮膚炎.html', dz: 'アトピー性皮膚炎', label: '総論',
      desc: '悪循環と経皮感作、皮疹の重症度、寛解導入と寛解維持、処方を3つに分けて読む、当てはまらない思い込み',
      related: [] },
    { file: 'アトピー性皮膚炎_外用薬.html', dz: 'アトピー性皮膚炎', label: '外用薬',
      desc: 'ステロイドの強さと部位、副作用の誤解、タクロリムス・デルゴシチニブ・ジファミラスト、プロアクティブ療法',
      related: [] },
    { file: 'アトピー性皮膚炎_全身療法.html', dz: 'アトピー性皮膚炎', label: '全身療法',
      desc: 'シクロスポリン、JAK阻害薬の内服、生物学的製剤、警告・生ワクチン・妊娠、抗ヒスタミン薬と漢方、妊娠・授乳',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: 'バリシチニブは腎機能で量が変わる' } ] },
    { file: 'アトピー性皮膚炎_渡すときに見ること.html', dz: 'アトピー性皮膚炎', label: '投薬時の確認事項',
      desc: 'FTUと処方量の読み方、保湿と入浴、薬ごとに確認すること、塗り方の見直しと受診の目安、合併しやすい感染症',
      related: [
        { file: '蕁麻疹_渡すときに見ること.html', why: '抗ヒスタミン薬と運転の一覧' } ] },

    { file: '帯状疱疹.html', dz: '帯状疱疹', label: '総論',
      desc: '潜伏感染と再活性化、急性期の痛みとPHN、皮疹の部位と合併症、処方を3つに分けて読む、うつるか、ワクチン、当てはまらない思い込み',
      related: [] },
    { file: '帯状疱疹_薬物療法.html', dz: '帯状疱疹', label: '薬物療法',
      desc: '抗ウイルス薬4剤と腎機能・併用薬、妊娠・授乳、急性期とPHNの痛みの薬、ステロイド、塗り薬',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: 'バラシクロビル・ファムシクロビル・プレガバリン・ミロガバリンの腎機能別の量' },
        { file: '相互作用の勘所.html', why: 'アメナメビルの相互作用の向き' } ] },
    { file: '帯状疱疹_渡すときに見ること.html', dz: '帯状疱疹', label: '投薬時の確認事項',
      desc: '受診を急ぐサイン、処方を受けたときに確かめること、運転、学校・保育所・職場、PHNの薬が続く人',
      related: [
        { file: '慢性腎臓病_渡すときに見ること.html', why: '抗ヘルペス薬の副作用と運転' } ] },

    { file: '蕁麻疹.html', dz: '蕁麻疹', label: '総論',
      desc: '特発性と刺激誘発型、NSAIDsで出る蕁麻疹、血管性浮腫とACE阻害薬、経過と3段の目標、処方の読み方、生活指導、当てはまらない思い込み',
      related: [
        { file: '心不全_薬物療法.html', why: 'サクビトリルバルサルタンと血管性浮腫' } ] },
    { file: '蕁麻疹_薬物療法.html', dz: '蕁麻疹', label: '薬物療法',
      desc: '治療の3段階、抗ヒスタミン薬の用法と増量、補助薬、オマリズマブ・デュピルマブ、ステロイド、減らし方、妊娠・小児',
      related: [
        { file: 'アトピー性皮膚炎_全身療法.html', why: '抗ヒスタミン薬・デュピルマブのアトピー性皮膚炎での扱い' } ] },
    { file: '蕁麻疹_渡すときに見ること.html', dz: '蕁麻疹', label: '投薬時の確認事項',
      desc: '受診を急ぐサイン、処方を受けたときに確かめること、抗ヒスタミン薬と運転の一覧',
      related: [
        { file: 'アトピー性皮膚炎_渡すときに見ること.html', why: 'アトピー性皮膚炎で抗ヒスタミン薬が処方されているとき' } ] },

    { file: '脂質異常症.html', dz: '脂質異常症', label: '総論',
      desc: 'リスク区分と管理目標値、FH、続発性、処方の読み方、当てはまらない思い込み',
      related: [
        { file: '冠動脈疾患.html', why: '二次予防のLDL-C目標（循環器学会のガイドライン）' },
        { file: '糖尿病.html', why: '糖尿病があれば一次予防でも高リスク' },
        { file: '慢性腎臓病.html', why: 'CKDがあれば一次予防でも高リスク' },
        { file: '甲状腺の病気.html', why: 'コレステロールとCKが高くなる甲状腺機能低下症' } ] },
    { file: '脂質異常症_薬物療法.html', dz: '脂質異常症', label: '薬物療法',
      desc: 'スタチン6剤、エゼチミブ・PCSK9阻害薬、TGの薬、フィブラートと腎機能、高齢者・CKD・妊娠',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: 'ロスバスタチンとフィブラートの腎機能の線' },
        { file: '相互作用の勘所.html', why: 'スタチン6剤の相互作用を横に並べて' } ] },
    { file: '脂質異常症_渡すときに見ること.html', dz: '脂質異常症', label: '投薬時の確認事項',
      desc: 'スタチンの筋症状とCK、処方を受けたら確かめること、飲む時間、併用禁忌、妊娠・授乳',
      related: [
        { file: '相互作用の勘所.html', why: 'スタチンの併用禁忌・併用注意の品目ごとの違い' },
        { file: '冠動脈疾患_渡すときに見ること.html', why: '冠動脈疾患でスタチンを服用している人' } ] },

    { file: '高血圧.html', dz: '高血圧', label: '総論',
      desc: '分類と診断、家庭血圧の測り方、降圧目標（2025年版で一本化）と75歳以上の区分、治療の始め方、処方の読み方、当てはまらない思い込み',
      related: [
        { file: '慢性腎臓病.html', why: '蛋白尿の有無で降圧目標と第1選択が変わる' },
        { file: '糖尿病.html', why: '糖尿病があれば高リスク' },
        { file: '疾患で役割が変わる薬.html', why: '同じ降圧薬がほかの疾患で果たす役割' } ] },
    { file: '高血圧_薬物療法.html', dz: '高血圧', label: '薬物療法',
      desc: '主要降圧薬と2剤目以降の薬、積極的適応と禁忌、治療の段階、組み合わせと配合剤、系統ごとの要点、合併症・妊娠、治療抵抗性',
      related: [
        { file: '慢性腎臓病_薬物療法.html', why: 'RA系阻害薬・MRAの使い方と続け方' },
        { file: '心不全_薬物療法.html', why: '心保護薬としてのARB・β遮断薬・MRA・ARNI' },
        { file: '腎機能で用量が変わる薬.html', why: '腎機能で用量が変わる薬の線' } ] },
    { file: '高血圧_渡すときに見ること.html', dz: '高血圧', label: '投薬時の確認事項',
      desc: '家庭血圧の記録の見方、アドヒアランス、薬ごとに確認すること、夏と脱水、血圧を上げる薬、ふらつき・転倒、妊娠、手術・歯科',
      related: [
        { file: '慢性腎臓病_渡すときに見ること.html', why: 'シックデイと脱水' },
        { file: '抗血栓薬の休薬.html', why: '手術・歯科の前の抗血栓薬' },
        { file: '相互作用の勘所.html', why: '作用が重なる組み合わせ' } ] },

    { file: '末梢動脈疾患.html', dz: '末梢動脈疾患', label: '総論',
      desc: '脚の血流が足りなくなる仕組み、間歇性跛行と腰部脊柱管狭窄症の見分け方、ABI、薬の目的、処方の読み方、血行再建後の抗血栓薬、急性下肢虚血、当てはまらない思い込み',
      related: [
        { file: '冠動脈疾患_抗血栓療法.html', why: '抗血小板薬2剤と、抗凝固薬が重なるときの考え方' },
        { file: '抗血栓薬の休薬.html', why: '血行再建後の抗血栓薬と、手術・処置の前の扱い' },
        { file: '糖尿病_渡すときに見ること.html', why: '足の潰瘍と、足を守るための確認' } ] },

    { file: '静脈血栓塞栓症.html', dz: '静脈血栓塞栓症', label: '総論',
      desc: '深部静脈血栓症と肺血栓塞栓症のつながり、血栓ができる3つの要因、診断の流れ、心房細動とは違うDOACの量と期間、処方の読み方、予防、当てはまらない思い込み',
      related: [
        { file: '心房細動_抗凝固薬の用量.html', why: '同じ薬の、心房細動での量と減量基準' },
        { file: '心房細動_抗凝固薬の注意点.html', why: '抗凝固薬の投薬時の確認' },
        { file: '相互作用の勘所.html', why: 'DOAC・ワルファリンの併用薬' } ] },

    { file: '喘息.html', dz: '喘息', label: '総論',
      desc: '発作が起こる仕組み、診断、コントロールの状態の調べ方、治療ステップ、発作の強さと受診の目安、当てはまらない思い込み',
      related: [
        { file: 'COPD.html', why: '喘息との違いと、両方を合併したときの治療' },
        { file: '疾患で役割が変わる薬.html', why: '喘息で避けるβ遮断薬の、ほかの病気での役割' } ] },
    { file: '喘息_薬物療法.html', dz: '喘息', label: '薬物療法',
      desc: '吸入配合薬の規格ごとの違い、シムビコートを発作時に使う方法、テオフィリン、生物学的製剤、NSAIDsで起こる喘息、処方の読み方、投薬時の確認事項',
      related: [
        { file: 'COPD.html', why: '吸入器の選び方と、COPDでの薬の位置づけ' },
        { file: '相互作用の勘所.html', why: 'テオフィリンなどの併用薬' },
        { file: '緑内障.html', why: '喘息の人に使えないβ遮断薬の点眼' } ] },

    { file: 'COPD.html', dz: 'COPD', label: '総論',
      desc: '息切れが起こる仕組み、喘息との違い、診断と病期、LAMA・LABA・ICSの使い分け、吸入器の選び方、処方の読み方、増悪の治療、在宅酸素療法、当てはまらない思い込み',
      related: [
        { file: '疾患で役割が変わる薬.html', why: '心不全とCOPDを合併した人のβ遮断薬' },
        { file: '喘息_薬物療法.html', why: '喘息を合併した人の吸入配合薬' },
        { file: '骨粗鬆症.html', why: 'COPDに合併しやすい骨粗鬆症' },
        { file: '緑内障.html', why: '抗コリン薬の吸入と閉塞隅角緑内障' } ] },

    { file: '骨粗鬆症.html', dz: '骨粗鬆症', label: '総論',
      desc: '骨が弱くなる仕組み、原発性と続発性、骨折の部位と影響、診断と治療開始の基準、薬の働き、処方の読み方、骨折したときの治療、当てはまらない思い込み',
      related: [
        { file: '慢性腎臓病_薬物療法.html', why: '腎機能が低下した人の骨粗鬆症の薬' },
        { file: '高齢者で注意する薬.html', why: 'デノスマブの中止と、ふらつき・転倒につながる薬' },
        { file: '相互作用の勘所.html', why: 'ワルファリンとメナテトレノンの併用禁忌' } ] },

    { file: '骨粗鬆症_薬物療法.html', dz: '骨粗鬆症', label: '薬物療法',
      desc: '骨折の危険度と薬の選び方、薬ごとの用法・投与期間・禁忌、顎骨壊死と抜歯、休薬と切り替え、処方の読み方、投薬時の確認事項',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: '腎機能で使えなくなる薬' },
        { file: '関節リウマチ.html', why: 'ステロイドを長く使う人の骨粗鬆症' } ] },

    { file: '関節リウマチ.html', dz: '関節リウマチ', label: '総論と薬',
      desc: '治療の目標と進め方、メトトレキサートの週1回服用と葉酸、感染症と受診が必要な症状、生物学的製剤とJAK阻害薬、妊娠・手術・ワクチン、処方の読み方、投薬時の確認事項',
      related: [
        { file: '骨粗鬆症_薬物療法.html', why: 'ステロイドによる骨粗鬆症' },
        { file: '帯状疱疹.html', why: 'JAK阻害薬で増える帯状疱疹' },
        { file: '腎機能で用量が変わる薬.html', why: '腎機能で用量が変わる薬の一覧' } ] },

    { file: '甲状腺の病気.html', dz: '甲状腺の病気', label: '総論と薬',
      desc: 'TSHの見方、バセドウ病と機能低下症、抗甲状腺薬の副作用と血液検査、甲状腺クリーゼ、レボチロキシンと併用薬、妊娠・授乳、処方の読み方、投薬時の確認事項',
      related: [
        { file: '心房細動.html', why: 'バセドウ病に合併する心房細動' },
        { file: '脂質異常症.html', why: '機能低下症で上がるコレステロール' },
        { file: '相互作用の勘所.html', why: 'ワルファリンの効き方が変わる組み合わせ' } ] },

    { file: '緑内障.html', dz: '緑内障', label: '総論と薬',
      desc: '開放隅角と閉塞隅角の違い、点眼薬の種類と禁忌、点眼のしかた、抗コリン作用のある薬を使えるか、急性発作の症状、処方の読み方、投薬時の確認事項',
      related: [
        { file: '喘息.html', why: 'β遮断薬の点眼を避ける病気' },
        { file: '高齢者で注意する薬.html', why: '抗コリン作用のある薬' },
        { file: '不眠_薬物療法.html', why: '急性閉塞隅角緑内障に禁忌の睡眠薬' } ] },

    { file: '片頭痛.html', dz: '片頭痛', label: '総論と薬',
      desc: '受診が必要な頭痛、トリプタンの用法と禁忌、薬の使い過ぎで起こる頭痛、予防薬とCGRPの抗体薬、月経・ピル・妊娠、処方の読み方、投薬時の確認事項',
      related: [
        { file: '緑内障.html', why: '頭痛と眼の痛みを伴う急性発作' },
        { file: '相互作用の勘所.html', why: 'CYP3A4を阻害する薬' },
        { file: '慢性疼痛.html', why: 'ほかの痛みの薬の選び方' } ] },

    { file: 'うつ病.html', dz: 'うつ病', label: '総論',
      desc: '双極症・せん妄との違い、重症度と治療、治療の流れ、処方の読み方、当てはまらない思い込み',
      related: [
        { file: '双極症.html', why: 'うつ病と見分けが必要な双極症' },
        { file: '高齢者で注意する薬.html', why: '睡眠薬・抗不安薬と、急に中止しない薬' } ] },
    { file: 'うつ病_薬物療法.html', dz: 'うつ病', label: '薬物療法',
      desc: '抗うつ薬の選び方と用量、抗不安薬・睡眠薬の併用、効果が不十分なとき、相互作用、中止、高齢者・妊娠と授乳',
      related: [
        { file: '高齢者で注意する薬.html', why: '睡眠薬・抗不安薬の高齢者の用量' },
        { file: '相互作用の勘所.html', why: 'DOAC・ワルファリンとSSRI・SNRI' } ] },
    { file: 'うつ病_渡すときに見ること.html', dz: 'うつ病', label: '投薬時の確認事項',
      desc: 'すぐに連絡が必要なサイン、時期ごとの確認、監査、生活、話を聞くとき',
      related: [
        { file: '検査値の読み方.html', why: '低ナトリウム血症' } ] },

    { file: '双極症.html', dz: '双極症', label: '総論',
      desc: '躁・軽躁・うつ・混合状態、うつ病との違い、時期ごとの治療、処方の読み方、当てはまらない思い込み',
      related: [
        { file: 'うつ病.html', why: '双極症と見分けが必要なうつ病の治療' } ] },
    { file: '双極症_薬物療法.html', dz: '双極症', label: '薬物療法',
      desc: 'どの薬がどの時期に効くか、用量と服用時点、リチウムの血中濃度、いつまで続けるか、妊娠と授乳',
      related: [
        { file: 'うつ病_薬物療法.html', why: '抗うつ薬の選び方と相互作用' },
        { file: '腎機能で用量が変わる薬.html', why: '腎機能と薬の量' } ] },
    { file: '双極症_渡すときに見ること.html', dz: '双極症', label: '投薬時の確認事項',
      desc: 'すぐに連絡が必要なサイン、時期ごとの確認、監査、検査、生活のリズム',
      related: [
        { file: '検査値の読み方.html', why: 'リチウムなど定期的な検査が必要な薬' } ] },

    { file: '統合失調症.html', dz: '統合失調症', label: '総論',
      desc: '3つの症状と薬の効き方、治療の流れ、双極症・うつ病との違い、処方の読み方、当てはまらない思い込み',
      related: [
        { file: '双極症.html', why: '抗精神病薬を躁とうつの両方に使う双極症' } ] },
    { file: '統合失調症_薬物療法.html', dz: '統合失調症', label: '薬物療法',
      desc: '薬ごとの用量と服用時点、副作用への対応、持効性注射剤、クロザピン、頓服、妊娠と授乳',
      related: [
        { file: '双極症_薬物療法.html', why: '抗精神病薬を双極症で使うときの用量' } ] },
    { file: '統合失調症_渡すときに見ること.html', dz: '統合失調症', label: '投薬時の確認事項',
      desc: 'すぐに連絡が必要なサイン、時期ごとの確認、監査、飲み残しへの対応、検査と生活',
      related: [
        { file: '高齢者で注意する薬.html', why: '抗コリン作用のある薬の重なり' } ] },

    { file: '不眠.html', dz: '不眠', label: '総論',
      desc: '治療の目標、3つのタイプ、睡眠薬の前に探す原因、治療の流れ、処方の読み方、当てはまらない思い込み',
      related: [
        { file: 'うつ病.html', why: '不眠の原因になるうつ病' } ] },
    { file: '不眠_薬物療法.html', dz: '不眠', label: '薬物療法',
      desc: '睡眠薬の4つの系統、作用時間、用量と食事、減らし方・やめ方、注意が必要な人',
      related: [
        { file: '高齢者で注意する薬.html', why: '高齢者の睡眠薬の量と、併用で変わるところ' } ] },
    { file: '不眠_渡すときに見ること.html', dz: '不眠', label: '投薬時の確認事項',
      desc: '見逃したくないサイン、時期ごとの確認、監査、服用のしかた、生活の工夫',
      related: [
        { file: '相互作用の勘所.html', why: 'CYP3Aを阻害する薬' } ] },

    { file: '認知症.html', dz: '認知症', label: '総論',
      desc: '4つの型の見分け方、治療で改善できる状態、認知機能を下げる薬、中核症状とBPSD、治療と支援、当てはまらない思い込み',
      related: [
        { file: 'パーキンソン病.html', why: '認知症を伴うパーキンソン病と、レビー小体型の動きの症状' },
        { file: '高齢者で注意する薬.html', why: '抗コリン作用がある薬と、睡眠薬' },
        { file: 'うつ病.html', why: 'もの忘れとして現れるうつ病' } ] },
    { file: '認知症_薬物療法.html', dz: '認知症', label: '薬物療法',
      desc: '抗認知症薬の用量と副作用、抗アミロイドβ抗体薬とARIA、BPSDの薬の順番と量、処方の読み方、投薬時の確認事項',
      related: [
        { file: '不眠_薬物療法.html', why: '認知症の人の不眠に使う薬' },
        { file: '統合失調症_薬物療法.html', why: '抗精神病薬の副作用' } ] },

    { file: 'パーキンソン病.html', dz: 'パーキンソン病', label: '総論',
      desc: '症状、薬剤性パーキンソニズム、重症度と助成、治療の3つの時期、ウェアリングオフとジスキネジア、生活、当てはまらない思い込み',
      related: [
        { file: '認知症.html', why: 'レビー小体型認知症との違い' },
        { file: '高齢者で注意する薬.html', why: '転倒とふらつきにつながる薬' } ] },
    { file: 'パーキンソン病_薬物療法.html', dz: 'パーキンソン病', label: '薬物療法',
      desc: '薬の分類と用量、併用禁忌、急な中断と悪性症候群、動き以外の症状の治療、進行したときの治療、処方の読み方、投薬時の確認事項',
      related: [
        { file: 'うつ病_薬物療法.html', why: 'MAO-B阻害薬と併用できない抗うつ薬' },
        { file: '慢性疼痛_薬物療法.html', why: 'MAO-B阻害薬と併用できない鎮痛薬' },
        { file: '緑内障.html', why: '抗コリン薬とレボドパの禁忌' } ] },

    { file: '慢性疼痛.html', dz: '慢性疼痛', label: '総論',
      desc: '急性の痛みとの違い、痛みの3つの成分、腰痛で受診を急ぐサイン、治療の全体像、病気ごとの薬の選び方、当てはまらない思い込み',
      related: [
        { file: '骨粗鬆症.html', why: '腰痛の原因になる圧迫骨折' },
        { file: 'うつ病.html', why: '慢性の痛みに伴う気分の落ち込み' } ] },
    { file: '慢性疼痛_薬物療法.html', dz: '慢性疼痛', label: '薬物療法',
      desc: '神経障害性疼痛の薬の順番、プレガバリンとミロガバリンの腎機能での用量、デュロキセチン、カルバマゼピン、処方の読み方、投薬時の確認事項',
      related: [
        { file: '麻薬_慢性疼痛での使用.html', why: 'オピオイドを使うときの条件と注意' },
        { file: '慢性腎臓病_薬物療法.html', why: '腎機能が低下した人の鎮痛薬' } ] },

    { file: '麻薬_医療用麻薬の一覧.html', dz: '麻薬', label: '医療用麻薬の一覧',
      desc: '慢性疼痛や咳にも使える麻薬、定時の薬とレスキュー、貼付剤のmg数の対応、腎機能が低下しているとき、麻薬ではないオピオイド、処方日数の上限',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: 'ほかの腎排泄の薬の量' },
        { file: '相互作用の勘所.html', why: 'CYP3A4を阻害する薬が追加されたとき' },
        { file: '心不全_緩和ケア.html', why: '心不全の息苦しさに使うモルヒネ' } ] },
    { file: '麻薬_切り替えと換算.html', dz: '麻薬', label: '切り替えと換算',
      desc: '換算の目安、貼付剤の換算表の違い、切り替えるタイミング、レスキューの1回量、増量の幅と間隔、メサペインへの切り替え',
      related: [] },
    { file: '麻薬_副作用と相互作用.html', dz: '麻薬', label: '副作用と相互作用',
      desc: '量が多すぎるときのサイン、便秘・悪心・眠気・せん妄への対応、退薬症候、併用禁忌と併用注意、CYP3A4で変わる3成分',
      related: [
        { file: '相互作用の勘所.html', why: 'ほかの薬も含めた相互作用' },
        { file: '高齢者で注意する薬.html', why: '睡眠薬や抗コリン作用の重なり' } ] },
    { file: '麻薬_慢性疼痛での使用.html', dz: '麻薬', label: '慢性疼痛での使用',
      desc: 'がんの痛みとの違い、使える薬、慢性疼痛の換算表、4週間の判断、確認書と講習、減量とやめ方',
      related: [] },
    { file: '麻薬_変更の記録.html', dz: '麻薬', label: '変更の記録',
      desc: '発売・販売中止・効能追加・制度の変更を新しい順に、電子添文の改訂年月、3か月ごとの確認のしかた',
      related: [] },

    { file: '腎機能で用量が変わる薬.html', dz: '疾患をまたぐ話', label: '腎機能で用量が変わる薬',
      desc: 'eGFRとCCrのどちらを用いるか、抗凝固薬・糖尿病の薬・心腎を守る薬・脂質異常症の薬の基準値、ファモチジン・抗ヘルペス薬・ガバペンチノイド・経口抗菌薬の量',
      related: [
        { file: '慢性腎臓病_渡すときに見ること.html', why: 'eGFRとCCrの当て方の詳しい整理' },
        { file: '心房細動_抗凝固薬の用量.html', why: 'DOACの用量と減量基準' },
        { file: '糖尿病_薬物療法.html', why: 'eGFRで扱いが変わる糖尿病の薬' },
        { file: '脂質異常症_薬物療法.html', why: 'フィブラートと腎機能、スタチンとの併用' } ] },
    { file: '検査値の読み方.html', dz: '疾患をまたぐ話', label: '検査値の読み方',
      desc: '組み合わせで読む検査値（ASTとCK、UNとCr、Caとアルブミンなど）、電子添文が定期的な検査を求めている薬と間隔、検査を待たずに受診してもらう症状',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: 'eGFRとCCrの使い分け' },
        { file: '高齢者で注意する薬.html', why: '症状から疑う薬' },
        { file: '心不全_うっ血と利尿薬.html', why: '利尿薬が動かす検査値' },
        { file: '甲状腺の病気.html', why: 'TSHの見方' } ] },
    { file: '高齢者で注意する薬.html', dz: '疾患をまたぐ話', label: '高齢者で注意する薬',
      desc: '症状から疑う薬、睡眠薬の高齢者の用量と併用禁忌、抗コリン作用の重なり、酸化マグネシウム・PPI・スルピリドなど、急に中止すると症状が出る薬、処方カスケード',
      related: [
        { file: '腎機能で用量が変わる薬.html', why: '腎機能に合わせた量' },
        { file: '高血圧_渡すときに見ること.html', why: '降圧薬とふらつき・転倒' },
        { file: '相互作用の勘所.html', why: '濃度が変わる組み合わせ' },
        { file: '緑内障.html', why: '抗コリン作用のある薬と閉塞隅角緑内障' } ] },
    { file: '疾患で役割が変わる薬.html', dz: '疾患をまたぐ話', label: '疾患で役割が変わる薬',
      desc: 'β遮断薬・Ca拮抗薬・RAS阻害薬・SGLT2阻害薬・MRA・GLP-1受容体作動薬が、高血圧・心不全・冠動脈疾患・心房細動・糖尿病・CKDで果たす役割',
      related: [
        { file: '心不全.html', why: '心不全での役割と処方の読み方' },
        { file: '冠動脈疾患.html', why: '冠動脈疾患での役割（β遮断薬とCa拮抗薬）' },
        { file: '糖尿病.html', why: '糖尿病の薬のもう一つの役割' } ] },
    { file: '抗血栓薬の休薬.html', dz: '疾患をまたぐ話', label: '抗血栓薬の休薬',
      desc: '抜歯・内視鏡・手術の出血リスク、処置ごとの扱い、抗血小板薬・DOAC・ワルファリンの日数（ガイドラインと電子添文）、ヘパリン置換、ガイドラインの食い違い',
      related: [
        { file: '冠動脈疾患_抗血栓療法.html', why: 'DAPTの期間と、ステント後の抗血小板薬の休薬' },
        { file: '心房細動_抗凝固薬の注意点.html', why: 'DOACの電子添文の休薬の目安' },
        { file: '弁膜症.html', why: '機械弁のワルファリンと抜歯' } ] },
    { file: '相互作用の勘所.html', dz: '疾患をまたぐ話', label: '相互作用の勘所',
      desc: '濃度が変わる向き、短期間の処方で加わる「影響する側」の薬、DOAC 4剤の比較、クロピドグレルとアメナメビル、ワルファリンの食べ物と併用薬、スタチン6剤の比較、作用が重なる組み合わせ',
      related: [
        { file: '心房細動_抗凝固薬の注意点.html', why: 'DOACの併用禁忌の薬剤名' },
        { file: '冠動脈疾患_抗血栓療法.html', why: 'クロピドグレルとCYP2C19' },
        { file: '糖尿病_渡すときに見ること.html', why: '血糖を動かす併用薬' },
        { file: '脂質異常症_渡すときに見ること.html', why: 'スタチンの筋症状' } ] }
  ];

  // 確認問題（確認問題.html）がある疾患。問題を足したらここにも足す
  var QUIZ_DZ = ['心不全', '心房細動', '冠動脈疾患', '糖尿病', '慢性腎臓病', '帯状疱疹', '蕁麻疹', '弁膜症', 'アトピー性皮膚炎', '脂質異常症', '高血圧'];

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  // table.stack：列の見出しを各セルへ写す
  function labelStacks() {
    var tables = document.querySelectorAll('table.stack');
    for (var t = 0; t < tables.length; t++) {
      var ths = tables[t].querySelectorAll('thead th'), names = [];
      for (var i = 0; i < ths.length; i++) {
        var th = ths[i].cloneNode(true), own = th.querySelectorAll('.own');
        for (var j = 0; j < own.length; j++) own[j].parentNode.removeChild(own[j]);  /* 「私見」の札は列の名前に入れない */
        names.push(th.textContent.replace(/\s+/g, ''));
      }
      // 2列の表は、列の見出しを札ごとに繰り返さず、上に1回だけ出す（shikkan.css の .two）
      if (names.length === 2) tables[t].classList.add('two');
      // 行をまたぐ右端のセルは、積むと2行目以降で消えるので「上の○○と同じ」を足す（スマホだけに出す）
      [].forEach.call(tables[t].querySelectorAll('tbody td[rowspan]'), function (td) {
        if (td.nextElementSibling) return;
        var tr = td.parentNode, name = tr.children[0].textContent.trim();
        for (var n = 1; n < td.rowSpan; n++) {
          tr = tr.nextElementSibling; if (!tr) break;
          var same = document.createElement('td');
          same.className = 'same'; same.textContent = '上の「' + name + '」と同じ';
          tr.appendChild(same);
        }
      });
      // 値がすべて短い表は、見出しと値を1行に並べる（shikkan.css の .inl）
      var longest = names.map(function () { return 0; });
      [].forEach.call(tables[t].querySelectorAll('tbody tr'), function (tr) {
        var k = 0;
        [].forEach.call(tr.children, function (td) {
          if (k < longest.length) longest[k] = Math.max(longest[k], td.textContent.trim().length, td.querySelector('.bullet') ? 99 : 0);
          k += td.colSpan || 1;
        });
      });
      // 1つでも長い列があれば、札の中の並びをそろえるため横並びにしない
      var allShort = names.length > 2 && names.every(function (nm, i) { return i === 0 || (nm.length <= 8 && longest[i] <= 24); });
      var rows = tables[t].querySelectorAll('tbody tr');
      for (var r = 0; r < rows.length; r++) {
        var col = 0, tds = rows[r].children;
        for (var c = 0; c < tds.length; c++) {
          if (col > 0 && allShort) tds[c].classList.add('inl');
          if (tables[t].classList.contains('skip') && /^[─—]$/.test(tds[c].textContent.trim())) tds[c].classList.add('none');
          if (names[col] && !tds[c].hasAttribute('data-label')) tds[c].setAttribute('data-label', names[col]);
          col += tds[c].colSpan || 1;
        }
      }
    }
  }

  // 入口（index.html）：疾患ごとの枠を PAGES から作る
  function buildIndex(grid) {
    var h = '', cur = null;
    PAGES.forEach(function (p) {
      if (p.dz !== cur) { if (cur) h += '</section>'; cur = p.dz; h += '<section class="dz"><div class="dz-name">' + esc(p.dz) + '</div>'; }
      h += '<a class="dz-row" href="' + encodeURI(p.file) + '"><span class="t">' + esc(p.label) + '</span><span class="d">' + esc(p.desc) + '</span></a>';
    });
    if (cur) h += '</section>';
    grid.innerHTML = h;
  }

  var here = decodeURIComponent(location.pathname.split('/').pop());
  if (here && !/\.html$/.test(here)) here += '.html';   // 拡張子を省くサーバーでも動くように
  var idx = -1;
  for (var i = 0; i < PAGES.length; i++) if (PAGES[i].file === here) idx = i;
  if (idx < 0) {
    var startIndex = function () { labelStacks(); var g = document.getElementById('dz-grid'); if (g) buildIndex(g); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startIndex); else startIndex();
    return;
  }
  var me = PAGES[idx];

  function find(file) { for (var i = 0; i < PAGES.length; i++) if (PAGES[i].file === file) return PAGES[i]; return null; }
  function fullName(p) { return p.label === '総論' ? p.dz + '（総論）' : p.dz + '｜' + p.label; }
  var sibs = PAGES.filter(function (p) { return p.dz === me.dz; });

  function run() {
    labelStacks();
    // 先頭の切り替えバー（同じ疾患のページ）
    var bar = document.querySelector('.sibs');
    if (bar) {
      var h = '<a class="home" href="index.html">疾患の勉強メモ</a><span class="sep">›</span><span class="lab">' + esc(me.dz) + '</span>';
      sibs.forEach(function (p) {
        h += p === me ? '<span class="on">' + esc(p.label) + '</span>'
                      : '<a href="' + encodeURI(p.file) + '">' + esc(p.label) + '</a>';
      });
      bar.innerHTML = h;
    }

    // 末尾の「続けて読む」
    var page = document.querySelector('.page');
    if (!page) return;
    // 前へ／次へは同じ疾患の中だけ（疾患をまたぐと勉強の流れとして意味がないため）
    var prev = PAGES[idx - 1], next = PAGES[idx + 1];
    if (prev && prev.dz !== me.dz) prev = null;
    if (next && next.dz !== me.dz) next = null;
    var h2 = '<div class="card-title">続けて読む</div>';

    if (prev || next) h2 += '<div class="dn-pn">';
    h2 += prev ? '<a class="dn-prev" href="' + encodeURI(prev.file) + '"><span class="k">← 前へ</span><span class="t">' + esc(fullName(prev)) + '</span></a>' : '<span></span>';
    h2 += next ? '<a class="dn-next" href="' + encodeURI(next.file) + '"><span class="k">次へ →</span><span class="t">' + esc(fullName(next)) + '</span><span class="d">' + esc(next.desc) + '</span></a>' : '<span></span>';
    if (prev || next) h2 += '</div>';

    if (sibs.length > 1) {
      h2 += '<div class="dn-h">' + esc(me.dz) + 'のページ</div><div class="dn-list">';
      sibs.forEach(function (p) {
        h2 += p === me
          ? '<div class="dn-row on"><span class="t">' + esc(p.label) + '（このページ）</span></div>'
          : '<a class="dn-row" href="' + encodeURI(p.file) + '"><span class="t">' + esc(p.label) + '</span><span class="d">' + esc(p.desc) + '</span></a>';
      });
      h2 += '</div>';
    }

    if (me.related && me.related.length) {
      h2 += '<div class="dn-h">ほかの疾患でつながるページ</div><div class="dn-list">';
      me.related.forEach(function (r) {
        var p = find(r.file); if (!p) return;
        h2 += '<a class="dn-row" href="' + encodeURI(p.file) + '"><span class="t">' + esc(fullName(p)) + '</span><span class="d">' + esc(r.why) + '</span></a>';
      });
      h2 += '</div>';
    }

    // 確認問題がある疾患は、読み終えたところに入口を出す（問題は data-shikkan-quiz.js）
    if (QUIZ_DZ.indexOf(me.dz) >= 0) {
      h2 += '<div class="dn-h">読み終えたら</div><div class="dn-list"><a class="dn-row" href="確認問題.html"><span class="t">' + esc(me.dz) + 'の確認問題を解く</span><span class="d">5問ずつ。間違えた問題は解き直しで出る</span></a></div>';
    }

    h2 += '<div class="dn-home"><a href="index.html">疾患の勉強メモ（一覧）へ</a></div>';

    var card = document.createElement('div');
    card.className = 'card dz-nav';
    card.setAttribute('data-toc', 'skip');
    card.innerHTML = h2;
    page.appendChild(card);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
