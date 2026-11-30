/** 固定費診断（電気代）のロジック確認。npm run check から実行する */
import assert from 'node:assert/strict'
import { electricityQuestions, prefectures, type FixedCostAnswers } from '../src/data/fixedCosts/electricityDiagnosis.ts'
import type { ElectricityOffer } from '../src/data/fixedCosts/electricityOffers.ts'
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

// 提携案件の絞り込み（確認用のダミー。画面には出ない）
const offer = (id: string, o: Partial<ElectricityOffer> = {}): ElectricityOffer => ({
  id,
  name: id,
  description: '',
  regions: ['全国'],
  supportedTypes: ['standard'],
  affiliateUrl: '',
  enabled: true,
  priority: 0,
  ...o,
})
assert.deepEqual(selectElectricityOffers([], '東京都', 'standard'), [])
assert.deepEqual(
  selectElectricityOffers(
    [
      offer('a', { priority: 1 }),
      offer('b', { priority: 3, regions: ['東京都'] }),
      offer('c', { priority: 2 }),
      offer('disabled', { priority: 9, enabled: false }),
      offer('other-area', { priority: 9, regions: ['大阪府'] }),
      offer('other-type', { priority: 9, supportedTypes: ['ev-home'] }),
    ],
    '東京都',
    'standard',
  ).map((o) => o.id),
  ['b', 'c'],
)

console.log('固定費診断（電気代）のロジック確認: OK')
