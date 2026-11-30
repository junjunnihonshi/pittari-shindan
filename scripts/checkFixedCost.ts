/** 固定費診断（電気代）のロジック確認。npm run check から実行する */
import assert from 'node:assert/strict'
import { electricityQuestions, prefectures, type ElectricityTypeId, type FixedCostAnswers } from '../src/data/fixedCosts/electricityDiagnosis.ts'
import { electricityOffers, type ElectricityOffer } from '../src/data/fixedCosts/electricityOffers.ts'
import { diagnoseElectricity, getPriority, selectElectricityOffers } from '../src/engine/fixedCostDiagnosis.ts'

assert.equal(electricityQuestions.length, 8)
assert.equal(new Set(prefectures).size, 47)
assert.deepEqual(
  electricityQuestions.slice(1).map((q) => q.options.map((o) => o.score)),
  [[0, 1, 1, 2, 2], [0, 1, 2, 3, 4, 1], [1, 0, 1], [0, 1, 2], [2, 0, 0], [0, 0, 0, 0], [2, 0]],
)

assert.deepEqual([0, 3, 4, 7, 8, 13].map(getPriority), ['low', 'low', 'middle', 'middle', 'high', 'high'])

const base: FixedCostAnswers = {
  prefecture: '東京都',
  household: '1',
  monthlyCost: 'under-5000',
  company: 'new',
  daytime: 'rarely',
  allElectric: 'no',
  solarStorage: 'none',
  ev: 'no',
}
const run = (a: FixedCostAnswers) => diagnoseElectricity({ ...base, ...a })

assert.deepEqual(run({}), { score: 0, priority: 'low', type: 'standard', reasons: [] })
const max = run({ household: '5', monthlyCost: 'over-20000', company: 'major', daytime: 'all-day', allElectric: 'yes', ev: 'yes' })
assert.equal(max.score, 13)
assert.equal(max.reasons.length, 3)
assert.deepEqual(run({ household: '4', monthlyCost: '12000-20000', daytime: 'all-day' }).reasons, [
  '毎月の電気代が12,000円以上',
  '4人以上で暮らしている',
  '日中も電気を使う時間が長い',
])

// タイプ判定：下位の条件も同時に満たす回答で、優先順位を確認する
const low: FixedCostAnswers = { solarStorage: 'both', daytime: 'all-day' }
assert.equal(run({ ...low, allElectric: 'yes', ev: 'yes' }).type, 'night-power-heavy')
assert.equal(run({ ...low, allElectric: 'yes' }).type, 'all-electric')
assert.equal(run({ ...low, ev: 'yes' }).type, 'ev-home')
for (const solarStorage of ['solar', 'storage', 'both']) assert.equal(run({ ...low, solarStorage }).type, 'solar-storage')
assert.equal(run({ daytime: 'all-day' }).type, 'daytime-home')
assert.equal(run({ allElectric: 'unknown', daytime: 'half' }).type, 'standard')

// 登録済みの提携案件
assert.deepEqual(electricityOffers.map((o) => o.id), ['enechange', 'looop', 'octopus', 'idemitsu', 'remix'])
for (const o of electricityOffers) {
  assert.ok(!o.enabled || o.affiliateUrl !== '', `${o.id}: enabled にするには affiliateUrl が必要です`)
  for (const p of o.excludedPrefectures ?? []) assert.ok(prefectures.includes(p), `${o.id}: 都道府県名が正しくありません（${p}）`)
}

// 登録済みの案件をすべて公開したと仮定したときの、タイプ・地域ごとの表示（URL は確認用で、画面には出ない）
const published = electricityOffers.map((o) => ({ ...o, enabled: true, affiliateUrl: '#test' }))
const select = (offers: ElectricityOffer[], prefecture: string, type: ElectricityTypeId) => {
  const { direct, comparison } = selectElectricityOffers(offers, prefecture, type)
  return { direct: direct.map((o) => o.id), comparison: comparison?.id }
}
const expected: Record<ElectricityTypeId, { tokyo: string[]; okinawa: string[] }> = {
  standard: { tokyo: ['octopus', 'remix'], okinawa: [] },
  'daytime-home': { tokyo: ['looop', 'octopus'], okinawa: ['looop'] },
  'all-electric': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'night-power-heavy': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'ev-home': { tokyo: ['octopus', 'idemitsu'], okinawa: [] },
  'solar-storage': { tokyo: [], okinawa: [] },
}
const none = { direct: [], comparison: undefined }
for (const [type, { tokyo, okinawa }] of Object.entries(expected) as [ElectricityTypeId, { tokyo: string[]; okinawa: string[] }][]) {
  assert.deepEqual(select(published, '東京都', type), { direct: tokyo, comparison: 'enechange' })
  assert.deepEqual(select(published, '沖縄県', type), { direct: okinawa, comparison: 'enechange' })
  // enabled と affiliateUrl の両方がそろうまで表示しない
  assert.deepEqual(select(published.map((o) => ({ ...o, enabled: false })), '東京都', type), none)
  assert.deepEqual(select(published.map((o) => ({ ...o, affiliateUrl: '' })), '東京都', type), none)
}

// 件数の上限：direct は最大2件、comparison は別枠で最大1件（それぞれ priority の高い順）
const base2 = { ...published[0], supportedTypes: ['standard'] as ElectricityTypeId[] }
assert.deepEqual(
  select(
    [
      { ...base2, id: 'd1', kind: 'direct', priority: 1 },
      { ...base2, id: 'd3', kind: 'direct', priority: 3 },
      { ...base2, id: 'c8', kind: 'comparison', priority: 8 },
      { ...base2, id: 'd2', kind: 'direct', priority: 2 },
      { ...base2, id: 'c9', kind: 'comparison', priority: 9 },
    ],
    '東京都',
    'standard',
  ),
  { direct: ['d3', 'd2'], comparison: 'c9' },
)

console.log('固定費診断（電気代）のロジック確認: OK')
