/**
 * ネット回線の案件カードに出す短い文言（表示専用。案件の選定・順番には使わない）。
 * 各案件の既存データ（回線種別・工事・利用場所・確認事項）と矛盾しない範囲で書く。
 * 料金・キャンペーン・速度・順位・「公式」など、確認していない内容や広告主が禁止する表現は書かない。
 */
export interface InternetOfferCopy {
  /** カード上部の短いラベル（適合条件に基づく。比較候補のときは表示しない） */
  label: string
  /** サービス名の下の短い説明 */
  tagline: string
}

/**
 * CTA 直上の案件別の誘導文（表示専用）。各案件の既存データ（説明・セット割・対象地域・通信容量）で確認できる範囲の文言だけ
 */
export const internetOfferInvite: Record<string, string> = {
  biglobe: '自宅のネット環境を見直す',
  'gmo-hikari': '毎月のネット料金を比較',
  'softbank-air': '自宅で使えるかチェック',
  'biglobe-wimax': '自分に合う端末をチェック',
  'gmo-wimax': '工事不要の回線を検討',
  'au-hikari': 'スマホとのセット割の条件を確認',
  bbiq: 'お住まいの地域が対象か確認',
  'softbank-hikari': 'スマホ代も含めて見直す',
  nifty: '月額料金とセット割の条件を確認',
  mec: '月額料金と初期費用をチェック',
  otegaru: '料金と契約期間をチェック',
  'monster-mobile': '自分に合う通信容量を確認',
  freemax: '端末の利用条件を確認',
  'dti-hikari': '料金と工事費の条件をチェック',
  commufa: 'お住まいが提供エリアか確認',
  'fon-hikari': 'お住まいが提供エリアか確認',
}

/**
 * テキスト広告リンクそのものを濃橙のボタンに装飾してよい案件（CSS 装飾の許可は確認済み。個別案件に装飾の禁止条件がないテキスト広告だけ）。
 * 広告 HTML・文言・計測画像は変えない。画像広告や、個別条件が不明な案件は入れない（従来表示のまま）
 */
export const ctaStyleApprovedOfferIds: ReadonlySet<string> = new Set<string>([
  'biglobe',
  'gmo-hikari',
  'gmo-wimax',
  'softbank-air',
  'au-hikari',
  'nifty',
  'bbiq',
  'softbank-hikari',
  'mec',
  'otegaru',
  'biglobe-wimax',
  'monster-mobile',
  'freemax',
])

const fiber = { label: '自宅でのネット利用を見直したい方へ' }

export const internetOfferCopy: Record<string, InternetOfferCopy> = {
  nuro: { ...fiber, tagline: '光回線の提供条件を確認' },
  biglobe: { ...fiber, tagline: '光回線の提供条件を確認' },
  'gmo-hikari': { ...fiber, tagline: '光回線の料金・契約条件を確認' },
  'au-hikari': { ...fiber, label: 'au・UQ mobileを使っている方へ', tagline: '光回線とセット割の条件を確認' },
  nifty: { ...fiber, label: 'au・UQ mobileを使っている方へ', tagline: '光回線とセット割の条件を確認' },
  'softbank-hikari': { ...fiber, label: 'SoftBank・Y!mobileを使っている方へ', tagline: '光回線とセット割の条件を確認' },
  bbiq: { ...fiber, label: '九州にお住まいの方へ', tagline: '九州7県の一部地域が対象の光回線' },
  mec: { ...fiber, tagline: '光回線の料金・工事費を確認' },
  otegaru: { ...fiber, tagline: '光回線の料金・契約期間を確認' },
  'softbank-air': { label: '自宅中心で使いたい方へ', tagline: '回線工事なしで自宅にWi-Fi' },
  'gmo-wimax': { label: '端末の選択肢を確認したい方へ', tagline: '使い方に合わせて端末を選ぶ' },
  'biglobe-wimax': { label: '端末の選択肢を確認したい方へ', tagline: '使い方に合わせて端末を選ぶ' },
  'monster-mobile': {
    label: '外出先でのネット利用を検討している方へ',
    tagline: 'モバイル通信の選択肢',
  },
  freemax: { label: '端末の選択肢を確認したい方へ', tagline: '工事なしで使える端末をレンタル' },
  'dti-hikari': { ...fiber, tagline: '契約期間の縛りがない光回線' },
  commufa: { label: '愛知・岐阜・三重・静岡・長野にお住まいの方へ', tagline: '東海・長野の一部地域が対象の光回線' },
  'fon-hikari': { ...fiber, tagline: '提供エリアが一部地域の光回線' },
}
