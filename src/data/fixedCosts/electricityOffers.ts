import type { ElectricityTypeId } from './electricityDiagnosis.ts'

/** 電気の提携案件。掲載条件を確認できた実在の案件だけを登録する */
export type ElectricityOffer = {
  id: string
  name: string
  description: string
  /** 対象の都道府県名（例: '東京都'）。全国対応なら ['全国'] */
  regions: string[]
  supportedTypes: ElectricityTypeId[]
  /** 空の間は CTA を表示しない */
  affiliateUrl: string
  enabled: boolean
  /** 大きいほど先に表示する */
  priority: number
}

export const electricityOffers: ElectricityOffer[] = []
