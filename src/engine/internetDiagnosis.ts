import {
  internetQuestions,
  internetTypeIds,
  type InternetAnswers,
  type InternetDiagnosisType,
} from '../data/fixedCosts/internetDiagnosis.ts'
import type { InternetOffer } from '../data/fixedCosts/internetOffers.ts'

const MAX_REASONS = 3
const MAX_OFFERS = 2

export function diagnoseInternet(answers: InternetAnswers) {
  const selected = internetQuestions.flatMap((q) => q.options.filter((o) => o.id === answers[q.id]))
  const excluded = new Set(selected.flatMap((o) => o.excludes ?? []))

  const scoreOf = (type: InternetDiagnosisType) => selected.reduce((sum, o) => sum + (o.scores[type] ?? 0), 0)
  // 除外は点数より優先する。点数が同じなら internetTypeIds の並び順（sort は安定ソート）
  const [type] = internetTypeIds.filter((t) => !excluded.has(t)).sort((a, b) => scoreOf(b) - scoreOf(a))

  // 結果のタイプに加点した回答だけを理由にする。タイプを除外した回答（工事できない）は必ず最初に出し、残りは加点の大きい順
  const reasons = selected
    .filter((o) => (o.scores[type] ?? 0) > 0)
    .sort((a, b) => Number(!!b.excludes) - Number(!!a.excludes) || (b.scores[type] ?? 0) - (a.scores[type] ?? 0))
    .flatMap((o) => o.reason ?? [])
    .slice(0, MAX_REASONS)

  return { type, score: scoreOf(type), reasons }
}

/** タイプに合う公開中の案件を、priority の高い順に最大2件返す。広告コードが未登録の案件は enabled でも表示しない */
export function selectInternetOffers(offers: InternetOffer[], type: InternetDiagnosisType): InternetOffer[] {
  return offers
    .filter((o) => o.enabled && o.affiliateHtml !== '' && o.supportedTypes.includes(type))
    .sort((a, b) => b.priority - a.priority)
    .slice(0, MAX_OFFERS)
}
