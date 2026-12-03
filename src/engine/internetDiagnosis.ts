import {
  internetQuestions,
  internetTypeIds,
  type InternetAnswers,
  type InternetDiagnosisType,
} from '../data/fixedCosts/internetDiagnosis.ts'
import type { InternetOffer, OfferConditions } from '../data/fixedCosts/internetOffers.ts'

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

/** 案件の回線の性質（光回線・自宅用の無線・持ち運べる無線） */
type OfferFamily = 'fiber' | 'home' | 'portable'
const offerFamily = (o: InternetOffer): OfferFamily => (o.requiresConstruction ? 'fiber' : o.portable ? 'portable' : 'home')
const typeFamily: Record<InternetDiagnosisType, OfferFamily> = {
  'speed-fiber': 'fiber',
  'balanced-fiber': 'fiber',
  'cost-fiber': 'fiber',
  'home-router': 'home',
  'mobile-wifi': 'portable',
}
/** 比較候補の近さ（大きいほど近い）。同じ性質 > 自宅用の無線と持ち運べる無線 > 光回線と自宅用の無線 > 光回線と持ち運べる無線 */
const familyAffinity: Record<OfferFamily, Record<OfferFamily, number>> = {
  fiber: { fiber: 3, home: 1, portable: 0 },
  home: { fiber: 1, home: 3, portable: 2 },
  portable: { fiber: 0, home: 2, portable: 3 },
}

/** 回答と明確に合わない案件か（工事できないのに光回線、外でも使いたいのに持ち運べない） */
export function isOfferCompatible(o: InternetOffer, answers: InternetAnswers): boolean {
  if (answers.construction === 'no' && o.requiresConstruction) return false
  if (answers.outside === 'yes' && !o.portable) return false
  return true
}

/** 任意の条件（携帯会社・地域）で表示してよい案件か。セット割・提供地域が限られる案件は、条件が合う人にだけ出す */
export function isOfferEligible(o: InternetOffer, conditions: OfferConditions): boolean {
  if (o.carrierOnly && !(conditions.carrier && o.setCarriers?.includes(conditions.carrier))) return false
  if (o.regions && !(conditions.region && o.regions.includes(conditions.region))) return false
  return true
}

/** 条件に合うほど大きい（携帯会社・地域・少容量・引越し予定）。同じなら priority で並べる */
function offerBoost(o: InternetOffer, answers: InternetAnswers, conditions: OfferConditions): number {
  let boost = 0
  if (conditions.carrier && o.setCarriers?.includes(conditions.carrier)) boost += 2
  if (conditions.region && o.regions?.includes(conditions.region)) boost += 2
  if (o.lowCapacity && answers.usage === 'web') boost += 2
  if (o.movingFriendly && answers.moving !== undefined && answers.moving !== 'none') boost += 1
  return boost
}

export interface InternetOfferGroups {
  /** 診断タイプに合う案件（priority の高い順） */
  matched: InternetOffer[]
  /** 診断タイプ向けの案件が2件に満たないときの比較候補。最適な回線とは断定しない */
  alternatives: InternetOffer[]
}

/**
 * 結果に表示する案件。公開中で、回答と明確に合わないものを除いたうえで、
 * 診断タイプに合う案件を優先し、2件に満たない分を性質の近い案件（比較候補）で補う。合計は最大2件。
 */
export function selectInternetOfferGroups(
  offers: InternetOffer[],
  type: InternetDiagnosisType,
  answers: InternetAnswers,
  conditions: OfferConditions = {},
): InternetOfferGroups {
  const available = offers.filter(
    (o) => !o.extraCandidate && o.enabled && o.affiliateHtml !== '' && isOfferCompatible(o, answers) && isOfferEligible(o, conditions),
  )
  const boost = (o: InternetOffer) => offerBoost(o, answers, conditions)
  const matched = available
    .filter((o) => o.supportedTypes.includes(type))
    .sort((a, b) => boost(b) - boost(a) || b.priority - a.priority)
    .slice(0, MAX_OFFERS)
  const family = typeFamily[type]
  const alternatives = available
    .filter((o) => !o.supportedTypes.includes(type))
    .sort(
      (a, b) =>
        familyAffinity[family][offerFamily(b)] - familyAffinity[family][offerFamily(a)] || boost(b) - boost(a) || b.priority - a.priority,
    )
    .slice(0, MAX_OFFERS - matched.length)
  return { matched, alternatives }
}

/**
 * 「その他の比較候補」：結果カード（最大2件）とは別に表示する案件。結果カードの選定には影響しない。
 * 公開中で、診断タイプに合い、回答と明確に合わないものではなく、任意の条件にも合う案件だけ（priority の高い順）
 */
export function selectExtraOffers(
  offers: InternetOffer[],
  type: InternetDiagnosisType,
  answers: InternetAnswers,
  conditions: OfferConditions = {},
): InternetOffer[] {
  return offers
    .filter((o) => o.extraCandidate && o.enabled && o.affiliateHtml !== '' && o.supportedTypes.includes(type))
    .filter((o) => isOfferCompatible(o, answers) && isOfferEligible(o, conditions))
    .sort((a, b) => b.priority - a.priority)
}
