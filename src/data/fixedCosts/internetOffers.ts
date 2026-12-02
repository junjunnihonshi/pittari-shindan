import type { InternetDiagnosisType } from './internetDiagnosis.ts'

/**
 * ネット回線の提携案件。
 * 公開するには、A8.net の広告コードを affiliateHtml に入れて enabled を true にする（どちらか一方だけでは表示されない）。
 * 成果報酬額は登録せず、表示する案件や順番の判定にも使わない。
 */
export type InternetOffer = {
  id: string
  name: string
  supportedTypes: InternetDiagnosisType[]
  /** A8.net が発行した広告コードの全体。リンク・リンク文字列・計測用の画像を含め、一文字も変えずに貼り付ける */
  affiliateHtml: string
  enabled: boolean
  /** 大きいほど先に表示する（同じ値なら登録順）。おすすめ順位ではない */
  priority: number
  /** 画面に表示する説明 */
  description: string
  /** サービス名の上に出す短いラベル */
  labels: string[]
  /** 「こんな方に」に出す、supportedTypes に合う使い方や希望。料金や速度の優劣は書かない */
  points: string[]
  /** 比較表に出す内容。変わりやすい料金や速度の数値は書かない */
  compare: { line: string; construction: string; usage: string; check: string }
  /** 開通に回線工事が必要な場合がある（光回線）。「工事できない」と答えた人には表示しない */
  requiresConstruction: boolean
  /** 外出先へ持ち運んで使える。「外でも使いたい」と答えた人には、持ち運べない案件を表示しない */
  portable: boolean
}

export const internetOffers: InternetOffer[] = [
  {
    id: 'nuro',
    name: 'NURO光',
    supportedTypes: ['speed-fiber', 'balanced-fiber'],
    affiliateHtml: '',
    enabled: false,
    priority: 50,
    description: '光回線の候補です。提供エリアや建物条件、最新の料金・特典はリンク先で確認してください。',
    labels: ['光回線', '速度重視'],
    points: ['速度や安定性を重視したい方', '提供エリアや建物条件を確認して選びたい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・建物条件',
    },
    requiresConstruction: true,
    portable: false,
  },
  {
    id: 'biglobe',
    name: 'BIGLOBE光',
    supportedTypes: ['balanced-fiber', 'cost-fiber'],
    // eslint-disable-next-line no-irregular-whitespace -- A8.net が発行したリンク文字列の全角スペースを、そのまま残すため
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1SBLE+B4+2NC53M" rel="nofollow">【公式】BIGLOBE光　高速・高品質な光回線</a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIGAZ+1SBLE+B4+2NC53M" alt="">`,
    enabled: true,
    priority: 50,
    description: '光回線の候補です。月額料金や工事条件、最新の特典をリンク先で確認してください。',
    labels: ['光回線', 'バランス重視'],
    points: ['料金と安定性のバランスを確認したい方', '光回線を比較したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・月額料金・工事条件',
    },
    requiresConstruction: true,
    portable: false,
  },
  {
    id: 'gmo-hikari',
    name: 'GMO光アクセス',
    supportedTypes: ['cost-fiber', 'balanced-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1ELV76+50+6M7QUQ" rel="nofollow">シンプルに安い速いGMOとくとくBB光！高性能なWi-Fiルーターレンタル無料！</a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIGAZ+1ELV76+50+6M7QUQ" alt="">`,
    enabled: true,
    priority: 45,
    description: '光回線の候補です。料金や契約条件、提供エリアをリンク先で確認してください。',
    labels: ['光回線', '料金重視'],
    points: ['毎月の料金を重視したい方', '光回線をシンプルに比較したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・料金・契約条件',
    },
    requiresConstruction: true,
    portable: false,
  },
  {
    id: 'gmo-wimax',
    name: 'GMOとくとくBB WiMAX',
    supportedTypes: ['mobile-wifi', 'home-router'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+1KK78Y+50+3H4VXE" rel="nofollow">おトクなインターネットは【GMOとくとくBB】</a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIGAZ+1KK78Y+50+3H4VXE" alt="">`,
    enabled: true,
    priority: 45,
    description:
      '工事をせずに利用できる通信サービスの候補です。利用可能エリアや端末、通信条件をリンク先で確認してください。',
    labels: ['工事不要', '端末により持ち運び可'],
    points: ['工事なしで始めたい方', '外出先でも使いたい方'],
    compare: {
      line: 'WiMAX',
      construction: '不要',
      usage: '自宅・外出（端末による）',
      check: 'エリア・端末・通信条件',
    },
    requiresConstruction: false,
    portable: true,
  },
  {
    id: 'softbank-air',
    name: 'SoftBank Air',
    supportedTypes: ['home-router'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIGAZ+28YZ1U+3NMM+HY06A" rel="nofollow">SoftBank Air キャンペーン</a>
<img border="0" width="1" height="1" src="https://www15.a8.net/0.gif?a8mat=4BIGAZ+28YZ1U+3NMM+HY06A" alt="">`,
    enabled: true,
    priority: 50,
    description:
      '自宅で利用する工事不要の通信サービス候補です。利用可能エリア、端末条件、最新料金などはリンク先で確認してください。',
    labels: ['工事不要', '自宅向け'],
    points: ['回線工事を避けたい方', '自宅中心で利用したい方'],
    compare: {
      line: 'ホームルーター',
      construction: '不要',
      usage: '自宅中心',
      check: 'エリア・端末条件',
    },
    requiresConstruction: false,
    portable: false,
  },
]
