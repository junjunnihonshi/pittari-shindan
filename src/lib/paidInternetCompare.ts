import type { InternetOffer, OfferConditions } from '../data/fixedCosts/internetOffers.ts'
import { isOfferEligible } from '../engine/internetDiagnosis.ts'

export const paidKinds = ['all', 'fiber', 'home-router', 'mobile-wifi'] as const
export type PaidKind = typeof paidKinds[number]
export const paidPriorities = ['all', 'contract', 'carrier', 'cost', 'stability'] as const
export type PaidPriority = typeof paidPriorities[number]
export function paidInitialKind(search: string): PaidKind {
  const values = new URLSearchParams(search).getAll('line')
  return values.length === 1 && paidKinds.includes(values[0] as PaidKind) ? values[0] as PaidKind : 'all'
}
export function paidMatchesKind(o: InternetOffer, kind: PaidKind): boolean {
  if (kind === 'all') return true
  if (kind === 'fiber') return o.requiresConstruction
  return !o.requiresConstruction && o.supportedTypes.includes(kind) && (kind !== 'mobile-wifi' || o.portable)
}
export function paidQuickKind(outside: string, construction: string, usage: string): PaidKind {
  if (outside === 'yes') return 'mobile-wifi'
  if (construction === 'no') return 'home-router'
  if (construction === 'yes' && usage === 'stability') return 'fiber'
  return 'all'
}
export function paidVisibleOffers(offers: readonly InternetOffer[], kind: PaidKind, priority: PaidPriority, conditions: OfferConditions, noConstruction = false): InternetOffer[] {
  const score = (o: InternetOffer) => {
    const carrier = !!conditions.carrier && !!o.setCarriers?.includes(conditions.carrier)
    if (priority === 'carrier') return Number(carrier)
    if (priority === 'contract') return Number(!!o.movingFriendly)
    if (priority === 'cost') return Number(o.supportedTypes.includes('cost-fiber') || !!o.lowCapacity)
    if (priority === 'stability') return Number(o.requiresConstruction)
    return 0
  }
  return offers.filter(o => o.enabled && !!o.affiliateHtml && isOfferEligible(o, conditions) && paidMatchesKind(o, kind) && (!noConstruction || !o.requiresConstruction))
    .sort((a,b) => score(b)-score(a) || b.priority-a.priority)
}
