import type { InternetDiagnosisType } from './internetDiagnosis.ts'

/**
 * ネット回線の提携案件。
 * 公開するには、実際の広告リンクを affiliateUrl に入れて enabled を true にする（どちらか一方だけでは表示されない）。
 * 成果報酬額は登録せず、表示する案件や順番の判定にも使わない。
 */
export type InternetOffer = {
  id: string
  name: string
  supportedTypes: InternetDiagnosisType[]
  affiliateUrl: string
  enabled: boolean
  /** 大きいほど先に表示する（同じ値なら登録順）。おすすめ順位ではない */
  priority: number
  /** 画面に表示する説明 */
  description: string
}

export const internetOffers: InternetOffer[] = [
  {
    id: 'nuro',
    name: 'NURO光',
    supportedTypes: ['speed-fiber', 'balanced-fiber'],
    affiliateUrl: '',
    enabled: false,
    priority: 50,
    description: '光回線の候補です。提供エリアや建物条件、最新の料金・特典は公式サイトで確認してください。',
  },
  {
    id: 'biglobe',
    name: 'BIGLOBE光',
    supportedTypes: ['balanced-fiber', 'cost-fiber'],
    affiliateUrl: '',
    enabled: false,
    priority: 50,
    description: '光回線の候補です。月額料金や工事条件、最新の特典を公式サイトで確認してください。',
  },
  {
    id: 'gmo-hikari',
    name: 'GMO光アクセス',
    supportedTypes: ['cost-fiber', 'balanced-fiber'],
    affiliateUrl: '',
    enabled: false,
    priority: 45,
    description: '光回線の候補です。料金や契約条件、提供エリアを公式サイトで確認してください。',
  },
  {
    id: 'gmo-wimax',
    name: 'GMOとくとくBB WiMAX',
    supportedTypes: ['mobile-wifi', 'home-router'],
    affiliateUrl: '',
    enabled: false,
    priority: 45,
    description:
      '工事をせずに利用できる通信サービスの候補です。利用可能エリアや端末、通信条件を公式サイトで確認してください。',
  },
  {
    id: 'softbank-air',
    name: 'SoftBank Air',
    supportedTypes: ['home-router'],
    affiliateUrl: '',
    enabled: false,
    priority: 50,
    description:
      '自宅で利用する工事不要の通信サービス候補です。利用可能エリア、端末条件、最新料金を公式サイトで確認してください。',
  },
]
