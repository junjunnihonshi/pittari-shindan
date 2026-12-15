import type { FixedCostColumn } from '../index.ts'

/**
 * 第30回（支給パック pittari-columns-internet-25-30 の articles/internet-line-selection-guide.md・最終稿。SHA-256 8375c0f32bc9096bd86da2b0629f1c67863b471fd4a139ec97c0d1b8a2a8ac7b）。
 * body は最終稿から先頭の H1 行と実装指示マーカー（[[DIAGNOSIS_CTA_MID]]・[[DIAGNOSIS_CTA_END]] の行）だけを除き、
 * 末尾に articles.json の sources を「### 参考情報」として足したもの。文章は一文字も変えていない（sourceSha256 は変換後の「# タイトル」＋本文）
 */
export const internetLineSelectionGuide: FixedCostColumn = {
  slug: 'internet-line-selection-guide',
  title: 'インターネット回線の選び方完全ガイド｜光回線・ホームルーター・モバイルWi-Fiを比較',
  shortTitle: 'インターネット回線の選び方ガイド',
  description: '光回線・ホームルーター・モバイルWi-Fiの違いから、住まい、利用用途、24カ月総額、契約・乗り換えまで順を追って解説。29記事の関連ガイドも紹介します。',
  category: 'internet',
  status: 'published',
  publishedAt: '2026-12-15',
  image: {
    src: '/images/fixed-cost-columns/internet-line-selection-guide.webp',
    alt: '光回線・ホームルーター・モバイルWi-Fiを示すインターネット回線選び方 完全ガイドの解説図',
    width: 1280,
    height: 670,
    caption: '※イメージです。',
  },
  relatedSlugs: ['single-living-fiber-vs-home-router', 'home-router-vs-mobile-wifi', 'family-four-internet-choice', 'detached-house-fiber-checklist'],
  // 本文の中間の診断への誘導（原稿の [[DIAGNOSIS_CTA_MID]] の位置。本文とは別に持つため sourceSha256 の照合対象外）
  midCta: {
    lead: '住まい・工事の可否・利用目的など8つの質問から、自分に合いやすい回線タイプを確認してみませんか？',
    beforeHeading: '4．月額だけでなく利用期間の総額で比較する',
  },
  // バナー広告の回線タイプ（2026-12-15 指定）
  adLineTypes: ['fiber', 'home-router', 'mobile-wifi'],
  sourceSha256: 'acb7558662552df34d2794eed150b605bedf27d744c64fa2c79b82372e501914',
  body: `自宅のインターネット回線を探すと、光回線、ホームルーター、モバイルWi-Fiなど多くの選択肢が出てきます。料金の安さだけで選びたくなりますが、住まいの設備や普段の使い方に合わなければ、契約後に困ってしまうかもしれません。

このガイドでは、どの回線から比較を始めればよいかを七つの手順で整理します。引っ越し、乗り換え、初めての契約など、気になる項目は詳しい記事も参考にしてください。

## 1．まず三つの回線タイプの違いを知る

光回線は光ケーブルを利用して自宅をインターネットにつなぐ固定回線です。ホームルーターは携帯電話の基地局から電波を受ける機器を、主に自宅に設置して使います。モバイルWi-Fiも携帯電話の電波を利用するものが一般的で、持ち運びを想定した端末が多くあります。

| 比較項目 | 光回線 | ホームルーター | モバイルWi-Fi |
|---|---|---|---|
| 主な利用場所 | 自宅 | 自宅など | 自宅・外出先 |
| 開通工事 | 設備状況による | 通常不要 | 通常不要 |
| 主な初期負担 | 工事費など | 端末代など | 端末代など |
| 移動利用 | 基本的に不可 | 契約・機器による | 持ち運びを想定 |
| 通信の注意点 | 宅内設備・混雑 | 電波・混雑・制限 | 電波・容量・電池 |

※一般的な比較です。提供条件や実際の通信品質は各サービス・建物によって異なります。

迷ったら、まず自宅だけで使うのか、外にも持ち運ぶのかを決めましょう。外出先で少し使うだけならスマホのテザリングで足りることもあります。

関連ガイド：[ホームルーターとモバイルWi-Fiの比較](/columns/fixed-cost/home-router-vs-mobile-wifi/)／[一人暮らしのテザリング](/columns/fixed-cost/single-person-tethering/)／[ホームルーターのデータ無制限と通信制限](/columns/fixed-cost/home-router-unlimited-data-speed-limit/)

## 2．住まいの設備と工事可否を確認する

光回線にしたい場合は、住所の提供エリアと建物の工事可否を確認します。賃貸では管理会社などの許可や既存設備の状態も重要です。光コンセントがある場合も、希望する契約で既存設備が利用できるかを問い合わせましょう。

マンションによっては光配線方式、VDSL方式、LAN配線方式などの違いがあります。備え付けの無料インターネットに不満がある場合、個別契約を急ぐ前に設備と管理会社への確認を行います。戸建てでは引き込み位置、電源、各部屋への配線も考えてください。

関連ガイド：[賃貸の光コンセント](/columns/fixed-cost/rental-hikari-outlet/)／[工事できない賃貸の回線](/columns/fixed-cost/rental-no-fiber-construction/)／[マンション無料インターネットの対策](/columns/fixed-cost/apartment-free-internet-slow/)／[マンションの配線方式](/columns/fixed-cost/apartment-vdsl-vs-fiber/)／[戸建ての光回線選び](/columns/fixed-cost/detached-house-fiber-checklist/)

## 3．普段の用途と同時利用から候補を絞る

動画を見る、在宅勤務をする、オンラインゲームを楽しむなど、必要な通信環境は用途で変わります。特にゲームでは下り速度だけではなく遅延や通信の安定性も重要です。複数人が利用する家庭では、同時に行う通信の内容や時間帯を確認しましょう。

1ギガと10ギガの光回線を比べるときは、宅内機器の対応状況と費用も考慮します。速度プランを上げても、Wi-Fiが部屋に届いていなければ改善しない場合があります。現在の回線が遅い人は、接続方式や宅内機器の確認から始める方法もあります。

関連ガイド：[家族4人の回線選び](/columns/fixed-cost/family-four-internet-choice/)／[オンラインゲームとPing値](/columns/fixed-cost/online-game-ping-internet/)／[1ギガと10ギガ](/columns/fixed-cost/fiber-1g-vs-10g/)／[夜だけ遅くなる原因](/columns/fixed-cost/internet-slow-at-night/)／[ホームルーターの設置場所](/columns/fixed-cost/home-router-window-placement/)／[IPv6接続の確認方法](/columns/fixed-cost/fiber-ipv6-connection-check/)

## 4．月額だけでなく利用期間の総額で比較する

月額料金が安く見えても、初期費用や機器代が高い場合があります。比較では、使う予定の月数分の料金に初期費用、機器費用、必要なオプション、解約時の費用などを加え、確実に適用される割引を差し引いて考えます。

| 架空の契約例 | A | B |
|---|---:|---:|
| 月額 | 4,200円 | 4,700円 |
| 初期費用・機器代 | 30,000円 | 8,000円 |
| 12カ月総額 | 80,400円 | 64,400円 |
| 24カ月総額 | 130,800円 | 120,800円 |
| 48カ月総額 | 231,600円 | 233,600円 |

※架空の税込料金による試算です。割引、追加工事費、オプション、途中解約費用などを含まず、初期費用・機器代は一括払いと仮定しています。実際のサービス料金ではありません。

この例のように利用期間によって安い方が変わる場合があります。キャッシュバックは受取条件と手続きを確認し、受け取れなかった場合も計算しましょう。スマホのセット割も、対象の携帯プランや必要なオプションを含む総額で判断します。

関連ガイド：[一人暮らしの光回線とホームルーター](/columns/fixed-cost/single-living-fiber-vs-home-router/)／[工事費無料の違い](/columns/fixed-cost/hikari-construction-fee-free/)／[解約金と工事費残債](/columns/fixed-cost/internet-cancellation-fee-balance/)／[セット割の確認](/columns/fixed-cost/internet-mobile-bundle-discount/)／[キャッシュバックの確認](/columns/fixed-cost/internet-cashback-checklist/)／[不要なオプション](/columns/fixed-cost/internet-unused-options/)／[ルーターの購入・レンタル](/columns/fixed-cost/wifi-router-rental-vs-buy/)

## 5．引っ越しや乗り換えなら手続きの順番を確認する

すでに利用中の光回線がある場合は、光コラボの事業者変更、転用、新規契約など、どの手続きに該当するか確認します。プロバイダーだけ変更できる契約もあります。独自回線への変更では工事や光回線再利用の条件を確認してください。

引っ越しの場合は、新居での提供状況と現在の契約の移転可否を調べます。開通日と旧回線の停止日、電話番号の引継ぎを確認せずに解約すると、必要なサービスが使えなくなることがあります。

関連ガイド：[解約と契約の順番](/columns/fixed-cost/internet-switching-order/)／[プロバイダーだけの変更](/columns/fixed-cost/provider-only-switch/)／[独自回線と光コラボ](/columns/fixed-cost/private-fiber-vs-hikari-collab/)／[引っ越しが多い人の選び方](/columns/fixed-cost/fiber-for-frequent-moves/)／[固定電話番号の引継ぎ](/columns/fixed-cost/fiber-switch-landline-number/)

## 6．申込条件と契約後の手続きを確認する

同じ回線サービスでも、申し込む窓口によってキャンペーンや対象条件が異なることがあります。利用できるプラン、契約期間、工事費、割引終了後の料金、機器の購入・レンタル、解約時の負担を確認し、申込時の書類を保存しておきましょう。

開通まで時間がかかる場合は、短期の貸出や現在の回線の継続利用も検討します。契約内容に疑問があれば契約先に確認し、初期契約解除などの制度が関係する場合は期限や条件を早めに確認してください。

関連ガイド：[開通までのインターネット](/columns/fixed-cost/internet-before-fiber-installation/)／[初期契約解除制度](/columns/fixed-cost/fiber-initial-contract-cancellation/)／[解約時の機器返却](/columns/fixed-cost/fiber-equipment-return/)

## 7．条件に合う回線を少数に絞ってから申し込む

最初からすべての会社を比較する必要はありません。工事の可否、利用場所、通信量、同時利用、利用予定期間という条件を整理すれば、自分に合いそうな回線タイプを絞り込めます。

固定費ピッタリ診断では、住まいと使い方に関する8つの質問から光回線・ホームルーター・モバイルWi-Fiの候補を確認できます。診断結果は契約や利用可能性を保証するものではありません。候補が見つかったら、事業者の公式情報で提供エリア、見積もり、最新の申込条件を確かめ、自分の生活に合うか判断しましょう。

### 参考情報

- [NTT東日本：フレッツ光の案内](https://flets.com/flets-hikari/index.html)
- [NTT東日本：戸建て向け開通工事の流れ](https://flets.com/navigation/kouji/single_unit.html)
- [UQ WiMAX：ホームルーターの仕組み](https://www.uqwimax.jp/wimax/home/gimon/homerouter/)
- [ドコモ：home 5Gの注意事項](https://www.docomo.ne.jp/home_5g/charge/notice.html)
- [BIGLOBE：IPv6接続サービス](https://support.biglobe.ne.jp/ipv6/)
`,
}
