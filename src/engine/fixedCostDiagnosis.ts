import { electricityQuestions, type ElectricityTypeId, type FixedCostAnswers } from '../data/fixedCosts/electricityDiagnosis.ts'
import type { ElectricityOffer } from '../data/fixedCosts/electricityOffers.ts'

export type PriorityLevel = 'low' | 'middle' | 'high'

export const priorityLabels: Record<PriorityLevel, string> = { low: '低め', middle: 'やや高め', high: '高め' }

const MAX_REASONS = 3
const MAX_OFFERS = 2

export function getPriority(score: number): PriorityLevel {
  if (score >= 8) return 'high'
  return score >= 4 ? 'middle' : 'low'
}

/** 上の条件ほど優先する */
export function getElectricityType(a: FixedCostAnswers): ElectricityTypeId {
  if (a.allElectric === 'yes' && a.ev === 'yes') return 'night-power-heavy'
  if (a.allElectric === 'yes') return 'all-electric'
  if (a.ev === 'yes') return 'ev-home'
  if (a.solarStorage && a.solarStorage !== 'none') return 'solar-storage'
  if (a.daytime === 'all-day') return 'daytime-home'
  return 'standard'
}

export function diagnoseElectricity(answers: FixedCostAnswers) {
  const selected = electricityQuestions.flatMap((q) => q.options.filter((o) => o.id === answers[q.id]))
  const score = selected.reduce((sum, o) => sum + o.score, 0)
  // score が同じ回答は質問順（sort は安定ソート）
  const reasons = [...selected]
    .sort((a, b) => b.score - a.score)
    .flatMap((o) => o.reason ?? [])
    .slice(0, MAX_REASONS)
  return { score, priority: getPriority(score), type: getElectricityType(answers), reasons }
}

/** 地域とタイプの両方に合う、有効な案件だけを priority の高い順に最大2件返す */
export function selectElectricityOffers(
  offers: ElectricityOffer[],
  prefecture: string | undefined,
  type: ElectricityTypeId,
): ElectricityOffer[] {
  return offers
    .filter((o) => o.enabled && o.supportedTypes.includes(type) && o.regions.some((r) => r === '全国' || r === prefecture))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, MAX_OFFERS)
}
