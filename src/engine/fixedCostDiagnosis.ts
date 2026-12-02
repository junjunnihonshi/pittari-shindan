import { electricityQuestions, type ElectricityTypeId, type FixedCostAnswers } from '../data/fixedCosts/electricityDiagnosis.ts'
import type { ElectricityOffer } from '../data/fixedCosts/electricityOffers.ts'

export type PriorityLevel = 'low' | 'middle' | 'high'

export const priorityLabels: Record<PriorityLevel, string> = { low: '低め', middle: 'やや高め', high: '高め' }

const MAX_REASONS = 3
const MAX_DIRECT_OFFERS = 2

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

/**
 * 地域とタイプの両方に合う公開中の案件を、priority の高い順に選ぶ。
 * direct（最大2件）と comparison（最大1件）は別枠。URL が未登録の案件は enabled でも表示しない。
 */
export function selectElectricityOffers(
  offers: ElectricityOffer[],
  prefecture: string | undefined,
  type: ElectricityTypeId,
): { direct: ElectricityOffer[]; comparison: ElectricityOffer | undefined } {
  const matched = offers
    .filter(
      (o) =>
        o.enabled &&
        o.affiliateHtml !== '' &&
        !o.excludedPrefectures?.some((p) => p === prefecture) &&
        o.supportedTypes.includes(type),
    )
    .sort((a, b) => b.priority - a.priority)
  return {
    direct: matched.filter((o) => o.kind === 'direct').slice(0, MAX_DIRECT_OFFERS),
    comparison: matched.find((o) => o.kind === 'comparison'),
  }
}
