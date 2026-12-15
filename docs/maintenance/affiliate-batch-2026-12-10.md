# 提携案件の一括登録（2026-12-10）：5案件・18素材（管理記録）

A8.net の新規提携5案件・18素材（バナー12・テキスト6）の登録と掲載状況の記録です。公開サイトには出しません（docs/ はビルド対象外）。報酬額・EPC・承認率は記録しません。

- 素材はすべて `src/data/banners/bannerCatalog.ts` の `bannerCreatives` に、A8 の広告コードを一文字も変えずに登録（SHA-256 は `scripts/checkFixedCost.ts` で照合）。保留の素材は削除せず `organicEnabled: false` と `holdReason` で管理する。
- 広告専用LP（/lp/internet/）：リスティング広告の出稿条件を確認するまで、5案件すべて OFF（`paidEnabled: false`・`bannerPrograms` の paid: false・`paidLpOfferIds` に入れない）。
- 確認方法：公式・代理店の公開ページと、A8 が配信するバナー画像の目視。アフィリエイトリンク（px.a8.net）のクリック・申込はしていない。

## ID の対応

バナーは既存の命名規則（`<案件>-<A8 素材番号（mid の末尾3桁）>`）に合わせた。テキスト広告は広告コードに素材番号が無いため、入力IDのまま。

| 入力ID | 実装ID | 種類 | 自然検索 | 掲載場所 |
|---|---|---|---|---|
| dti-hikari-001 | dti-hikari-007 | バナー 300×250 | 保留 | — |
| dti-hikari-002 | dti-hikari-002 | テキスト | 掲載 | 診断結果のカード（料金重視の光回線タイプ・引越し予定ありで優先、速度重視の比較候補）・掲載サービス一覧 |
| dti-hikari-003 | dti-hikari-008 | バナー 320×50 | 保留 | — |
| dti-hikari-004 | dti-hikari-004 | テキスト | 掲載 | コラム internet-cancellation-fee-balance・internet-switching-order の本文前半 |
| zoot-native-001 | zoot-native-012 | バナー 300×250 | 保留 | — |
| zoot-native-002 | zoot-native-009 | バナー 728×90 | 保留 | — |
| zoot-native-003 | zoot-native-003 | テキスト | 掲載 | コラム internet-slow-at-night・provider-only-switch（2026-12-10 追加）の本文前半だけ（診断ページには出さない） |
| zoot-native-004 | zoot-native-010 | バナー 336×280 | 保留 | — |
| commufa-001 | commufa-008 | バナー 100×100 | 有効（該当サイズの枠が無く、現状は表示されない） | — |
| commufa-002 | commufa-002 | テキスト | 掲載 | 診断結果の「その他の比較候補」（光回線タイプ）・掲載サービス一覧・コラム private-fiber-vs-hikari-collab の本文前半（2026-12-10 追加。カードと同じ地域・キャンペーン注記） |
| commufa-003 | commufa-009 | バナー 300×250 | 保留 | — |
| commufa-004 | commufa-007 | バナー 468×60 | 保留 | — |
| fon-hikari-001 | fon-hikari-009 | バナー 300×250 | 保留 | — |
| fon-hikari-002 | fon-hikari-002 | テキスト | 掲載 | 診断結果の「その他の比較候補」（速度重視・バランス重視の光回線タイプ）・掲載サービス一覧 |
| fon-hikari-003 | fon-hikari-003 | テキスト | 保留 | — |
| biglobe-aun-001 | biglobe-aun-006 | バナー 300×250 | 保留 | — |
| biglobe-aun-002 | biglobe-aun-004 | バナー 468×60 | 保留 | — |
| biglobe-aun-003 | biglobe-aun-007 | バナー 234×60 | 保留 | — |

案件ID：dti-hikari・commufa・fon-hikari は `internetOffers`（診断の案件）。zoot-native（プロバイダー）と biglobe-aun（既存 BIGLOBE光 biglobe の別申込窓口、serviceGroup biglobe）は `bannerOnlyOffers`（広告カタログだけ）で、診断結果の候補には入らない。

## 保留の理由

| 実装ID | 理由 | 再開に必要な確認 |
|---|---|---|
| dti-hikari-007・008 | 画像の「月額基本料2,900円〜（税込3,190円）〜」が公式（dream.jp/ftth/dti/・/prm/dtihikari/）に無い | 現行料金と一致する素材の支給 |
| zoot-native-012・009・010 | 画像の「混雑しない。遅くならない。」が、公式の「通信速度はベストエフォートであり、品質の保証はありません」と整合しない | 広告主の見解または別素材 |
| commufa-009・007 | 画像の「中部5県でイチバン選ばれている（MM総研・2023年3月末時点）」を公式・代理店サイトで確認できない | 根拠資料の確認 |
| fon-hikari-009 | 画像の月額¥3,980（税抜）・税込¥4,378 は 2026/6/9 までの申込分の旧料金（現在は税込4,928円） | 現行料金の素材 |
| fon-hikari-003 | 「2Gbpsを安く使いたいなら」の比較根拠が公式に無い | 比較根拠 |
| biglobe-aun-006・004・007 | 画像「当社限定 最大50,000円キャッシュバック」と A8 の PR文（最大45,000円）が相違。アウンカンパニーの専用申込窓口を公開ページで特定できない | 専用窓口の特典条件 |

## 掲載した素材の根拠（2026-12-10 確認）

- DTI光（dti-hikari-002・004「最低利用期間も違約金もなし」）：利用規約 https://dream.jp/agreement/ftth_dti.html 第16条「本サービスには、最低利用期間はありません」。規約に契約解除料の規定なし。広告主は DTI 自身で、成果条件は WEB 申込（代理店経由の別条件ではない）。工事費の分割残額（第31条第5項：解約時に残期間分を一括）は契約解除料とは別のため、カード・注記に明記。https://dream.jp/prm/dtihikari/ の「事業者変更について」の契約解除料の注記は、規約上の最低利用期間が無いため本申込経路には当たらないと判断。
- ZOOT NATIVE（zoot-native-003）：https://www.interlink.or.jp/service/zootnative/ ・price・rule・https://www.interlink.or.jp/taiken.md?view 。月額1,100円（税込）、フレッツ光の料金は別、DS-Lite対応ルーター（または HGW＋月110円）が必要、無料体験はサービス開始日の翌月末日まで（最大2ヶ月）で退会しなければ継続（有料）、ベストエフォート。注記に明記。
- コミュファ光（commufa-002「1年間ずっと月額980円〜」・commufa-008）：A8 指定の代理店サイト https://commufa.shinseikatsu-portal.jp/campaign/980campaign.html （株式会社新生活ポータル）。ホーム1G 1年目980円・2年目以降5,170円（税込）、指定WEBページからの新規申込・スタート割対象メニューが条件、光乗りかえキャンペーン2とは併用不可。乗りかえ時の解除料等の全額還元（明細書の提出等が条件）・新規の初期費用0円（契約事務手数料・光電話工事費・番号ポータビリティ工事費）も同サイトで確認。カードに提供エリア（愛知・岐阜・三重・静岡・長野の一部地域）と条件を明記。
- Fon光（fon-hikari-002「下り最大2Gbps」）：https://fon.ne.jp/fon-hikari/faq ・/area 。技術規格上の最大値で実使用速度ではない、速度保障なし。2ギガの提供は北海道・関東・東海・関西・福岡・佐賀・広島・岡山の一部地域。カードに一部地域限定・最大速度は理論値・提供エリアの確認を明記。

## 既存の結果への影響

DTI光の追加で、全18,432通り（回答4,608×任意条件4）のうち 542通りで結果カードが変わる：速度重視・引越し予定ありの比較候補 otegaru+biglobe → otegaru+dti-hikari（429通り）、料金重視・引越し予定ありの otegaru+gmo-hikari → otegaru+dti-hikari（113通り）。コミュファ光・Fon光は「その他の比較候補」だけで、結果カードは変わらない（checkFixedCost で確認）。

## ネット回線コラム第13〜15回の広告（2026-12-10）

| 記事 | 掲載したテキスト広告 | 判断 |
|---|---|---|
| provider-only-switch（第13回） | zoot-native-003 | 本文が ZOOT NATIVE をフレッツ光向け IPoE 接続サービスの例として扱う記事。既存の注記（回線料金別・DS-Lite対応機器・無料体験後は有料・速度保証なし）をそのまま表示 |
| fiber-for-frequent-moves（第14回） | なし（dti-hikari-004 は掲載しない） | 広告文「最低利用期間も違約金もなし」に対し、公式ご注意事項の「最低利用期間内に解約した場合の契約解除料（他の光コラボへの事業者変更）」の例外を確認できていない。転居・短期解約を扱う記事では読者に直接関係するため、既存記事の注記を変えずに例外を表示できない以上、掲載しない。既存の広告選定（回線タイプ 全般）だけで公開 |
| private-fiber-vs-hikari-collab（第15回） | commufa-002 | 案件カードの compare.check と同じ提供エリア・1年間980円キャンペーン条件（ホーム1G 1年目980円・2年目以降5,170円 税込、指定WEBページからの新規申込、光乗りかえキャンペーン2と併用不可）を注記に表示。本文前半のテキスト枠は1記事1つのため fon-hikari-002 は追加しない |

### A8 提出対象URL（追加分）

- https://pittari-shindan-navi.com/columns/fixed-cost/provider-only-switch/ （zoot-native-003）
- https://pittari-shindan-navi.com/columns/fixed-cost/private-fiber-vs-hikari-collab/ （commufa-002）

## ネット回線コラム第16〜18回の広告（2026-12-11）

支給の articles.json は3本とも `offers: []`（記事別の許可リストを追加しない）。記事を指定したテキスト広告（columnSlugs）は追加せず、既存の自動選定（adLineTypes）だけで表示する。保留12素材・広告専用LPの新規5案件 OFF は変更なし。

| 記事 | 回線タイプ | 判断 |
|---|---|---|
| apartment-vdsl-vs-fiber（第16回） | fiber・home-router | 光回線・工事不要回線の既存有効素材。地域限定のコミュファ光 002 は追加しない。本文の65〜80%に使える見出しが無い（該当は最後の見出しだけ）ため、第15回と同じく本文後半の広告なし |
| fiber-1g-vs-10g（第17回） | fiber | 既存の光回線素材（BIGLOBE光・おてがる光）だけ。10ギガ対応をうたう素材は無く、Fon光 002（最大2Gbps）は10ギガの候補として追加しない |
| single-living-fiber-vs-home-router（第18回） | fiber・home-router | 光回線・ホームルーターの既存有効素材を比較文脈で表示。本文の料金例は架空の試算で、広告の案件・料金とは結び付けない |

### A8 提出対象URL（追加分）

なし（2026-12-10 の新規5案件の素材は、第16〜18回には掲載していない）。

## ネット回線コラム第19〜24回の広告（2026-12-14）

支給の articles.json は6本とも `offers: []`（記事別の許可リストを追加しない）。記事を指定したテキスト広告（columnSlugs）は追加せず、既存の自動選定（adLineTypes）だけで表示する。保留12素材・広告専用LPの新規5案件 OFF は変更なし。

| 記事 | 回線タイプ | 判断 |
|---|---|---|
| internet-before-fiber-installation（第19回） | fiber | 開通後に使い続ける光回線の既存有効素材だけ。モバイルWi-Fi・ホームルーターの長期契約の素材を、本文の開通前貸出・短期レンタルと誤認させないため回線タイプに含めない |
| wifi-router-rental-vs-buy（第20回） | fiber | 既存の光回線素材（BIGLOBE光・おてがる光）。ルーターのレンタル料・機器仕様を訴求する素材は無く、個別案件の特典も追加しない |
| fiber-switch-landline-number（第21回） | fiber | 既存の光回線素材。番号継続を保証する素材・文言は追加しない |
| home-router-vs-mobile-wifi（第22回） | home-router・mobile-wifi | 既存のホームルーター・モバイルWi-Fi素材（SoftBank Air・BIGLOBE WiMAX・GMO WiMAX）の画像バナーを原文のまま表示。持ち運び・住所制限を説明する文言は追加しない（本文の住所制限の説明はそのまま） |
| online-game-ping-internet（第23回） | fiber | 既存の光回線素材。Ping値・速度改善を保証する素材・文言は追加しない |
| fiber-initial-contract-cancellation（第24回） | fiber・記事下部のみ | 本文中・左右の広告を出さない（`bodyAds: false`）。自動の位置では本文前半が書面の手続きの段落の間、左右が消費者ホットライン188の見出しの横になるため。広告は関連記事の下の記事下部の枠だけ |

### A8 提出対象URL（追加分）

なし（2026-12-10 の新規5案件の素材は、第19〜24回には掲載していない）。

## ネット回線コラム第25〜30回の広告（2026-12-15）

支給の articles.json は6本とも `offers: []`（記事別の許可リストを追加しない）。記事を指定したテキスト広告（columnSlugs）は追加せず、既存の自動選定（adLineTypes）だけで表示する。ZOOT NATIVE・DTI光・コミュファ光・Fon光の掲載設定、保留12素材・広告専用LPの新規5案件 OFF は変更なし。

| 記事 | 回線タイプ | 判断 |
|---|---|---|
| fiber-equipment-return（第25回） | fiber・記事下部のみ | 機器の返却の解説を優先し、本文中・左右の広告を出さない（`bodyAds: false`）。本文全体が返却対象・返却先・返却期限・問い合わせの手順で、自動の位置では手順の段落の間に入り、返却先の案内と広告を誤認させるおそれがあるため。広告は関連記事の下の記事下部の枠だけ（BIGLOBE光・おてがる光） |
| home-router-unlimited-data-speed-limit（第26回） | home-router | 既存のホームルーター素材（SoftBank Air・BIGLOBE WiMAX・GMO WiMAX）。無制限・速度を保証する文言は追加しない（本文の速度制限の注意書きはそのまま） |
| fiber-ipv6-connection-check（第27回） | fiber | 既存の光回線素材（BIGLOBE光・おてがる光）。速度改善を保証する素材・文言は追加しない。ZOOT NATIVE の掲載許可リストは変更しない（この記事には出さない） |
| family-four-internet-choice（第28回） | fiber・home-router | 光回線・ホームルーターの既存有効素材。本文の料金例は架空の試算で、広告の案件・料金とは結び付けない。本文の65〜80%に使える見出しが無い（24カ月の試算の見出しは64.9%）ため、第15・16回と同じく本文後半の広告なし |
| detached-house-fiber-checklist（第29回） | fiber | 既存の光回線素材。本文の65〜80%に使える見出しが無い（該当は最後の見出しだけ）ため本文後半の広告なし。原稿の中間CTAの位置が本文の39.9%のため、この記事だけ中間CTAの位置の下限を 0.39 とする（checkFixedCost に記録） |
| internet-line-selection-guide（第30回） | fiber・home-router・mobile-wifi | 3タイプの既存有効素材を自動選定で表示。本文の第1〜29回への29リンクはそのまま |

### A8 提出対象URL（追加分）

なし（2026-12-10 の新規5案件の素材は、第25〜30回には掲載していない）。

## 電気代コラム第2〜7回の広告（2026-12-16）

支給の articles.json は6本とも `offers: []`・`bodyAds: false`。電気代の記事にはコラムのバナー広告をもともと出さない（`selectColumnBanners` は電気代カテゴリで枠を返さない。第1回 winter-electricity-bill と同じ）。エネチェンジ・リミックスでんきなど電気代の既存素材は、電気代診断（/diagnosis/electricity/）の掲載のままで、記事には追加しない。ネット回線の素材・掲載許可リスト・保留素材・広告専用LPの設定は変更なし。

| 記事 | 広告 | 判断 |
|---|---|---|
| single-person-electricity-bill（第2回） | なし | 本文の試算は架空（注記あり）。特定社の料金・平均額と結び付けない |
| electricity-bill-breakdown（第3回） | なし | 明細の読み方の解説。架空の試算の注記はそのまま |
| electricity-contract-amperage（第4回） | なし | 契約容量の変更手続きの解説。架空の試算の注記はそのまま |
| new-electricity-provider（第5回） | なし | 乗り換えの比較・市場連動型の注意。架空のプランの注記はそのまま |
| rental-electricity-switch（第6回） | なし | 料金試算なし。一括受電・管理会社への確認の案内の前後に申込を促す広告を置かない |
| all-electric-home-bill（第7回） | なし | 原稿の中間CTAの位置が本文の39.8%のため、第29回と同じくこの記事だけ中間CTAの位置の下限を 0.39 とする（checkFixedCost に記録） |

### A8 提出対象URL（追加分）

なし（第2〜7回には広告を掲載していない）。

## Looopでんき（A8 s00000020901002、2026-12-16 準備・非公開）

提携 2026-12-15。成果条件：広告主新規、Web申込後90日以内の契約・供給開始。否認：キャンセル・紹介コード削除・リスティング違反。報酬額・EPC は表示順位の判定に使わない（コードには登録しない）。

- 推薦条件：電気代診断のタイプが「日中の電力使用が多い家庭（daytime-home）」「EVを自宅充電する家庭（ev-home）」のときだけ（市場連動型のため、電気を使う時間を調整しやすいタイプに限る）。オール電化・夜間使用が多い・太陽光蓄電池・一般には出さない。都道府県では絞らない（公式サイトで除外地域を確認できず、沖縄電力エリアは別に基本料金がかかると記載）
- 全304,560回答パターンの比較（Looop を有効にした場合）：表示 109,980通り（ev-home 101,520・daytime-home 8,460）。エネチェンジ・リミックスでんきの有無と並びは全パターンで変化なし
- 案件カードの文言は指定どおり。特徴（30分ごとに単価変動・アプリで単価確認・解約手数料0円/契約期間の縛りなし）は公式サイトで確認済み。家庭向けプランには基本料金があるため「基本料金0円」とは書かない
- 素材：C0IZM（テキスト）を結果カードに採用予定。CMTGH（728×90）・C2VV5（300×250）は既存枠の条件に合う場合だけバナー候補。COJ6Q（テキスト・即日開通）・C5O69（120×60）は登録のみで非表示
- 保留：A8 の広告コード原文（5素材）が未提供のため `affiliateHtml: ''`・`enabled: false`。ASP 掲載URLの提出・審査条件も未確認。公開表示は OFF

### A8 提出対象URL（予定）

- https://pittari-shindan-navi.com/diagnosis/electricity/ （C0IZM。公開時。提出・審査条件は未確認）
