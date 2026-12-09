import assert from 'node:assert/strict'
import { paidLpOffers, paidLpOfferIds } from '../src/data/fixedCosts/internetOffers.ts'
import { paidInitialKind, paidKinds, paidMatchesKind, paidPriorities, paidQuickKind, paidVisibleOffers } from '../src/lib/paidInternetCompare.ts'
import type { OfferConditions } from '../src/data/fixedCosts/internetOffers.ts'
import { isOfferEligible } from '../src/engine/internetDiagnosis.ts'
assert.equal(paidInitialKind('?line=fiber&gclid=test'),'fiber')
assert.equal(paidInitialKind('?line=home-router'),'home-router')
assert.equal(paidInitialKind('?line=mobile-wifi'),'mobile-wifi')
for(const query of ['', '?line=bad','?line=fiber&line=home-router','?line=%3Cscript%3E','?other=fiber']) assert.equal(paidInitialKind(query),'all')
const wimax = paidLpOffers.find(o=>o.id==='biglobe-wimax')!
assert.ok(paidMatchesKind(wimax,'home-router') && paidMatchesKind(wimax,'mobile-wifi'))
const conditions: OfferConditions[]=[{}, {carrier:'au'}, {carrier:'softbank'}, {region:'kyushu'}, {carrier:'au',region:'kyushu'}, {carrier:'softbank',region:'kyushu'}]
let tested=0
for(const condition of conditions) for(const kind of paidKinds) for(const priority of paidPriorities) for(const noConstruction of [false,true]){
  const visible=paidVisibleOffers(paidLpOffers,kind,priority,condition,noConstruction)
  assert.equal(new Set(visible.map(o=>o.id)).size,visible.length)
  for(const o of visible){assert.ok(paidLpOfferIds.includes(o.id)); assert.ok(o.enabled && o.affiliateHtml); assert.ok(isOfferEligible(o,condition)); assert.ok(paidMatchesKind(o,kind)); assert.ok(!noConstruction || !o.requiresConstruction);assert.ok(!['gmo-hikari','gmo-wimax','freemax'].includes(o.id))}
  tested++
}
for(const outside of ['yes','no','unknown']) for(const construction of ['yes','no','unknown']) for(const priority of ['all','stability','cost','contract'] as const){
  const kind=paidQuickKind(outside,construction,priority)
  const visible=paidVisibleOffers(paidLpOffers,kind,priority,{},construction==='no')
  assert.ok(visible.length>0,`${outside}/${construction}/${priority}`)
  assert.ok(construction!=='no'||visible.every(o=>!o.requiresConstruction)); assert.ok(outside!=='yes'||visible.every(o=>o.portable)); tested++
}
assert.ok(!paidVisibleOffers(paidLpOffers,'all','all',{}).some(o=>o.carrierOnly||o.regions))
assert.ok(paidVisibleOffers(paidLpOffers,'all','all',{region:'kyushu'}).some(o=>o.id==='bbiq'))
assert.ok(paidVisibleOffers(paidLpOffers,'all','carrier',{carrier:'au'}).some(o=>o.id==='nifty'))
console.log(`CRO V6 logic PASS (${tested} combinations + URL and eligibility checks)`)
