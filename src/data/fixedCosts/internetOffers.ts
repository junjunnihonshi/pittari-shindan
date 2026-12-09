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
  /** スマホとのセット割に関係する携帯会社。その携帯会社を選んだ人には優先して表示する */
  setCarriers?: OfferCarrier[]
  /** true なら、setCarriers の携帯会社を選んだ人にだけ表示する（セット割の条件が合う人向けの案件） */
  carrierOnly?: boolean
  /** 提供地域が限られる案件。その地域を選んだ人にだけ表示する */
  regions?: OfferRegion[]
  /** 通信量が少ない使い方（Web・SNS中心）の人に優先して表示する */
  lowCapacity?: boolean
  /** 引越しの予定がある人に優先して表示する（契約条件の確認を促す） */
  movingFriendly?: boolean
  /** true なら結果カード（最大2件）の選定には使わず、条件が合うときに「その他の比較候補」として別に表示する */
  extraCandidate?: boolean
}

/** 結果画面で任意に選ぶ条件（診断の判定には使わない。計測にも送らない） */
export type OfferCarrier = 'au' | 'softbank'
export type OfferRegion = 'kyushu'
export interface OfferConditions {
  carrier?: OfferCarrier
  region?: OfferRegion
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
    supportedTypes: ['balanced-fiber'],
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
    setCarriers: ['au'],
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
  {
    id: 'au-hikari',
    name: 'auひかり',
    supportedTypes: ['speed-fiber', 'balanced-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+51L8AA+348K+3H3676" rel="nofollow">★★★キャッシュバック還元が早いauひかりサイトはここ！★★★</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIH3G+51L8AA+348K+3H3676" alt="">`,
    enabled: true,
    priority: 47,
    description: '光回線の候補です。提供エリアや建物条件、auスマホ・UQ mobileとのセット割の条件、最新の料金・特典はリンク先で確認してください。',
    labels: ['光回線', 'au・UQ mobile利用者向け'],
    points: ['auスマホ・UQ mobileを使っている方', 'スマホとのセット割の条件も確認したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・セット割の条件',
    },
    requiresConstruction: true,
    portable: false,
    setCarriers: ['au'],
    carrierOnly: true,
  },
  {
    id: 'nifty',
    name: '@nifty光',
    supportedTypes: ['balanced-fiber', 'cost-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+AWY41E+348K+25GX8I" rel="nofollow">nifty光申込で高額キャッシュバック！</a>
<img border="0" width="1" height="1" src="https://www17.a8.net/0.gif?a8mat=4BIH3G+AWY41E+348K+25GX8I" alt="">`,
    enabled: true,
    priority: 43,
    description: '光回線の候補です。月額料金や工事条件、auスマホ・UQ mobileとのセット割の条件、最新の特典はリンク先で確認してください。',
    labels: ['光回線', 'au・UQ mobile利用者向け'],
    points: ['auスマホ・UQ mobileを使っている方', '料金とセット割の条件をあわせて確認したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・月額料金・セット割の条件',
    },
    requiresConstruction: true,
    portable: false,
    setCarriers: ['au'],
    carrierOnly: true,
  },
  {
    id: 'bbiq',
    name: 'BBIQ',
    supportedTypes: ['speed-fiber', 'balanced-fiber', 'cost-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+D15LGY+348K+2Z68LU" rel="nofollow">BBIQに新規申込すると現金キャッシュバック30,000円</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIH3G+D15LGY+348K+2Z68LU" alt="">`,
    enabled: true,
    priority: 46,
    description:
      '九州7県（福岡・佐賀・長崎・熊本・大分・宮崎・鹿児島）の一部地域が提供対象の光回線の候補です。お住まいが対象か、建物条件、最新の料金・特典はリンク先で確認してください。',
    labels: ['光回線', '九州7県の一部地域'],
    points: ['九州にお住まいの方', '地域の光回線も比較したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア（九州7県の一部地域）・月額料金・工事条件',
    },
    requiresConstruction: true,
    portable: false,
    regions: ['kyushu'],
  },
  {
    id: 'softbank-hikari',
    name: 'SoftBank光',
    supportedTypes: ['speed-fiber', 'balanced-fiber', 'cost-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+1Y965U+3NMM+61Z82" rel="nofollow">【最短1ヵ月キャッシュバック！】SoftBank光キャンペーン</a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BIH3G+1Y965U+3NMM+61Z82" alt="">`,
    enabled: true,
    priority: 44,
    description: '光回線の候補です。提供エリアや工事条件、SoftBank・Y!mobileとのセット割の条件、最新の料金・特典はリンク先で確認してください。',
    labels: ['光回線', 'SoftBank・Y!mobile利用者向け'],
    points: ['SoftBank・Y!mobileのスマホを使っている方', 'スマホとのセット割の条件も確認したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・セット割の条件',
    },
    requiresConstruction: true,
    portable: false,
    setCarriers: ['softbank'],
    carrierOnly: true,
  },
  {
    id: 'mec',
    name: 'BB.excite光 MEC',
    supportedTypes: ['cost-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+3ITCMQ+7JY+2NCKJ6" rel="nofollow">【BB.excite光 MEC】初期・工事費無料のインターネット光回線光回線（IPv6 IPoE）</a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIH3G+3ITCMQ+7JY+2NCKJ6" alt="">`,
    enabled: true,
    priority: 42,
    description: '光回線の候補です。月額料金や工事費、契約条件、提供エリアをリンク先で確認してください。',
    labels: ['光回線', '料金重視'],
    points: ['毎月の料金を重視したい方', '光回線の料金を比較したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・料金・工事費',
    },
    requiresConstruction: true,
    portable: false,
  },
  {
    id: 'otegaru',
    name: 'おてがる光',
    supportedTypes: ['cost-fiber'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+2Z61O2+4SHG+5YJRM" rel="nofollow">複雑な条件なし！契約期間しばりなし光回線【おてがる光】</a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BIH3G+2Z61O2+4SHG+5YJRM" alt="">`,
    enabled: true,
    priority: 41,
    description: '光回線の候補です。月額料金や契約期間、解約時の条件、提供エリアをリンク先で確認してください。',
    labels: ['光回線', '料金重視'],
    points: ['毎月の料金を重視したい方', '引越しの予定があり、契約条件も確認したい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・料金・契約期間',
    },
    requiresConstruction: true,
    portable: false,
    movingFriendly: true,
  },
  {
    id: 'biglobe-wimax',
    name: 'BIGLOBE WiMAX +5G',
    supportedTypes: ['mobile-wifi', 'home-router'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+18NJ5E+B4+2BKM6Q" rel="nofollow">WiMAX +5GをはじめるならBIGLOBE</a>
<img border="0" width="1" height="1" src="https://www10.a8.net/0.gif?a8mat=4BIH3G+18NJ5E+B4+2BKM6Q" alt="">`,
    enabled: true,
    priority: 48,
    description: '工事をせずに利用できる通信サービスの候補です。利用可能エリアや端末、通信条件をリンク先で確認してください。',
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
    id: 'monster-mobile',
    name: 'MONSTER MOBILE',
    supportedTypes: ['mobile-wifi'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+4KX3CI+348K+3YW8WI" rel="nofollow">モンスターモバイル</a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BIH3G+4KX3CI+348K+3YW8WI" alt="">`,
    enabled: true,
    priority: 30,
    description: '工事をせずに利用できるモバイル通信の候補です。対応端末や通信容量、料金をリンク先で確認してください。',
    labels: ['工事不要', 'モバイル通信'],
    points: ['Web・SNSが中心の方', '外出先でも使いたい方'],
    compare: {
      line: 'モバイル通信',
      construction: '不要',
      usage: '端末・プランによる',
      check: '対応端末・通信容量・料金',
    },
    requiresConstruction: false,
    portable: true,
    lowCapacity: true,
  },
  {
    id: 'freemax',
    name: 'FreeMax+5G',
    supportedTypes: ['home-router', 'mobile-wifi'],
    affiliateHtml: `<a href="https://px.a8.net/svt/ejp?a8mat=4BIH3G+4OHOZ6+3MKA+NTJWY" rel="nofollow">データ容量制限なし！FreeMax+5G</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BIH3G+4OHOZ6+3MKA+NTJWY" alt="">`,
    enabled: true,
    priority: 40,
    description: '工事をせずに利用できる通信サービスの候補です。利用可能エリアや端末、通信条件、契約条件をリンク先で確認してください。',
    labels: ['工事不要', '端末により持ち運び可'],
    points: ['工事なしで始めたい方', '端末をレンタルして使いたい方'],
    compare: {
      line: 'WiMAX',
      construction: '不要',
      usage: '自宅・外出（端末による）',
      check: 'エリア・端末・通信条件・契約条件',
    },
    requiresConstruction: false,
    portable: true,
    // 公式サイトの料金表は「契約期間 縛りなし」「解約金 0円」（2026-12-03 確認）。既存の結果カードの順番を変えないため、引越し予定の優先（movingFriendly）は付けない
    // 結果カード2件とは別の「その他の比較候補」として、診断タイプと回答が合うときだけ表示する
    extraCandidate: true,
  },
  // 2026-12-10 追加。広告コードは bannerCatalog の同じ素材（dti-hikari-002・commufa-002・fon-hikari-002）と同一
  {
    id: 'dti-hikari',
    name: 'DTI光',
    supportedTypes: ['cost-fiber'],
    affiliateHtml: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIML9+FHAIA+1QFI+356XJ6\" rel=\"nofollow\">最低利用期間も違約金もないお得なインターネット回線は「DTI 光」</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www15.a8.net/0.gif?a8mat=4BIML9+FHAIA+1QFI+356XJ6\" alt=\"\">",
    enabled: true,
    priority: 40,
    description:
      '光回線の候補です。利用規約上の最低利用期間はありません（2026年12月確認）。工事費の分割払いの途中で解約すると、残りの工事費をまとめて支払います。提供エリアや月額料金、最新の特典はリンク先で確認してください。',
    labels: ['光回線', '料金重視'],
    points: ['毎月の料金を重視したい方', '契約期間の縛りを避けたい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check: '提供エリア・料金・工事費（最低利用期間はなし。工事費の分割払い中に解約すると残額の支払いあり）',
    },
    requiresConstruction: true,
    portable: false,
    // 最低利用期間がない（利用規約第16条）ため、引越し予定のある人に優先して表示する
    movingFriendly: true,
  },
  {
    id: 'commufa',
    name: 'コミュファ光',
    supportedTypes: ['speed-fiber', 'balanced-fiber', 'cost-fiber'],
    affiliateHtml: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82\" rel=\"nofollow\">超高速インターネットが1年間ずっと月額980円〜！【コミュファ光】</a>\n\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www14.a8.net/0.gif?a8mat=4BIND2+8IM9BM+3SPO+BQPZ82\" alt=\"\">",
    enabled: true,
    priority: 40,
    description:
      '愛知・岐阜・三重・静岡・長野の一部地域が提供対象の光回線の候補です。お住まいが提供エリアか、建物条件、最新の料金・キャンペーンの条件はリンク先で確認してください。',
    labels: ['光回線', '愛知・岐阜・三重・静岡・長野の一部地域限定'],
    points: ['愛知・岐阜・三重・静岡・長野にお住まいの方', '1年目と2年目以降の月額料金を比べて選びたい方'],
    compare: {
      line: '光回線',
      construction: '必要な場合あり',
      usage: '自宅',
      check:
        '提供エリア（愛知・岐阜・三重・静岡・長野の一部地域）。「1年間980円キャンペーン」はホーム1Gの場合、1年目 月額980円・2年目以降 月額5,170円（税込）で、指定のWEBページからの新規申込などが条件です。他社からの乗りかえ特典（光乗りかえキャンペーン2）とは併用できません（2026年12月確認）',
    },
    requiresConstruction: true,
    portable: false,
    // 地域を回答から判定できないため、結果カード（最大2件）には入れず「その他の比較候補」（地域限定の追加候補）として出す
    extraCandidate: true,
  },
  {
    id: 'fon-hikari',
    name: 'Fon光',
    supportedTypes: ['speed-fiber', 'balanced-fiber'],
    affiliateHtml: "<a href=\"https://px.a8.net/svt/ejp?a8mat=4BIND2+AJUKQA+548I+5Z6WY\" rel=\"nofollow\">下り最大2Gbpsの超高速光回線【Fon光】</a>\n<img border=\"0\" width=\"1\" height=\"1\" src=\"https://www17.a8.net/0.gif?a8mat=4BIND2+AJUKQA+548I+5Z6WY\" alt=\"\">",
    enabled: true,
    priority: 39,
    description:
      '一部地域が提供対象の光回線の候補です。広告の「下り最大2Gbps」は技術規格上の最大値（理論値）で、実際の通信速度を示すものではなく、速度の保証もありません。提供エリア、契約期間、最新の料金はリンク先で確認してください。',
    labels: ['光回線', '一部地域限定'],
    points: ['速度を重視して光回線を比較したい方', '提供エリアを確認して選びたい方'],
    compare: {
      line: '光回線',
      construction: '必要',
      usage: '自宅',
      check:
        '提供エリア（2ギガは北海道・関東・東海・関西・福岡・佐賀・広島・岡山の一部地域）。最大速度は理論値で、速度の保証はありません。契約期間・解約時の条件',
    },
    requiresConstruction: true,
    portable: false,
    // 地域を回答から判定できないため、結果カード（最大2件）には入れず「その他の比較候補」（地域限定の追加候補）として出す
    extraCandidate: true,
  },
]

/**
 * 有料広告からの流入専用ページ（/lp/internet/）で表示してよい案件（許可リスト）。
 * リスティング広告 NG の案件（GMO光アクセス・GMOとくとくBB WiMAX）は入れない。新しい案件は確認してから追加する。
 */
export const paidLpOfferIds: readonly string[] = [
  'biglobe',
  'softbank-air',
  'au-hikari',
  'nifty',
  'bbiq',
  'softbank-hikari',
  'mec',
  'otegaru',
  'biglobe-wimax',
  'monster-mobile',
]
export const paidLpOffers = internetOffers.filter((offer) => paidLpOfferIds.includes(offer.id))
